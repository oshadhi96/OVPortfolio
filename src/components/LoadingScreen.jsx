import { useEffect, useState } from "react";
import { FullscreenLoader } from "./FullscreenLoader";

// The splash used to run on a fixed timer, so it was equally long whether the
// page was ready in 200ms or still fetching. It now waits on the things that
// actually determine whether the page is presentable:
//
//   1. the route has rendered real content (height > 0),
//   2. the webfont has resolved — otherwise headings reflow in the user's face,
//   3. images in the first viewport have settled — otherwise the hero pops in.
//
// A cap keeps a hung font or image from trapping anyone behind the spinner,
// and a short floor stops a very fast load from flashing it.
const SAFETY_CAP_MS = 8000;
const MIN_VISIBLE_MS = 300;
const FADE_MS = 300;

const raf = () => new Promise((resolve) => requestAnimationFrame(resolve));

function afterTimeout(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// PageTransition tags its container with data-page-content. While a lazy route
// is still resolving, that container holds only the fixed-position route
// loader, which contributes no height — so this correctly keeps waiting.
function whenContentPainted(signal) {
  const hasContent = () => {
    const el = document.querySelector("[data-page-content]");
    return !!el && el.getBoundingClientRect().height > 0;
  };

  return new Promise((resolve) => {
    if (hasContent()) return resolve();

    const tick = () => {
      if (signal.cancelled) return resolve();
      if (hasContent()) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function whenFontsReady() {
  return Promise.resolve(document.fonts?.ready).catch(() => undefined);
}

function whenAboveFoldImagesSettled() {
  const pending = [...document.images].filter((img) => {
    if (img.complete) return false;
    const rect = img.getBoundingClientRect();
    // Only what the visitor can actually see on arrival is worth waiting for.
    return rect.width > 0 && rect.top < window.innerHeight && rect.bottom > 0;
  });

  return Promise.all(
    pending.map(
      (img) =>
        new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        }),
    ),
  );
}

export function LoadingScreen({ onComplete }) {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const startedAt = performance.now();
    const signal = { cancelled: false };
    let fadeTimer;
    let completeTimer;
    let settled = false;

    const dismiss = () => {
      if (settled || signal.cancelled) return;
      settled = true;

      const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - startedAt));
      fadeTimer = setTimeout(() => setIsFading(true), wait);
      completeTimer = setTimeout(() => onComplete(), wait + FADE_MS);
    };

    const ready = (async () => {
      await whenContentPainted(signal);
      // Images can only be measured once the content they live in exists.
      await Promise.all([whenFontsReady(), whenAboveFoldImagesSettled()]);
      // Two frames: one to apply styles, one to paint them.
      await raf();
      await raf();
    })();

    Promise.race([ready, afterTimeout(SAFETY_CAP_MS)]).then(dismiss);

    return () => {
      signal.cancelled = true;
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return <FullscreenLoader isFading={isFading} />;
}
