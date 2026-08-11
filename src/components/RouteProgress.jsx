import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useAnimationFrame,
} from "motion/react";
import { DURATION, EASE } from "../lib/motion";

// Prefetching removes the wait for most navigations, but not all of them: a
// cold link tapped with no warning on a slow connection still has to fetch its
// chunk. What that case must not do is blank the screen.
//
// The app used to answer every route wait with FullscreenLoader — an opaque
// #020617 panel over the entire viewport. React Router wraps navigations in
// startTransition specifically so the page you are leaving stays on screen
// while the next one loads, and covering it with a full-bleed spinner threw
// that away: the sequence read as page → black → spinner → page. Three cuts
// where there should be none.
//
// A hairline at the top of the viewport says the same thing without hiding
// anything. The outgoing page stays readable, and the incoming one fades in
// over it when it is ready — so a slow navigation degrades into a slightly
// longer transition rather than a different, worse one.
//
// The first-load splash still uses the full-screen loader, which is correct
// there: on first paint there is genuinely nothing behind it to preserve.

// Below this, a navigation is effectively instant and any indicator would read
// as a flicker. Matches the delay the full-screen loader used.
const APPEAR_AFTER_MS = 150;

// The bar creeps toward — never reaching — this, because we cannot know how
// much of the chunk has arrived. Stopping short keeps it honest; the jump to
// 100% happens only when the route has actually resolved.
const CREEP_CEILING = 0.9;

export function RouteProgress({ active }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return undefined;
    }
    const appear = setTimeout(() => setVisible(true), APPEAR_AFTER_MS);
    return () => clearTimeout(appear);
  }, [active]);

  // The frame loop lives in the child, not here, so it exists only while the
  // bar is on screen. Hooks cannot be conditional, so a useAnimationFrame in
  // this component would subscribe to motion's frame loop for the entire life
  // of the app and keep it running on every page even when nothing is
  // animating — a permanent cost to avoid an occasional one.
  return <AnimatePresence>{visible && <Bar />}</AnimatePresence>;
}

function Bar() {
  // A motion value rather than state: this updates every frame while the bar is
  // up, and the whole point of the bar is that it appears when the main thread
  // is already busy fetching and parsing a route chunk. Driving it through
  // React would mean 60 re-renders a second competing with exactly the work the
  // visitor is waiting on. This writes straight to the transform instead.
  const progress = useMotionValue(0);
  const startedAt = useRef(performance.now());

  // Ease toward the ceiling: fast at first, slower the longer it takes, so a
  // long wait still shows movement instead of parking at a fixed width.
  useAnimationFrame(() => {
    const elapsed = (performance.now() - startedAt.current) / 1000;
    progress.set(CREEP_CEILING * (1 - Math.exp(-elapsed / 1.2)));
  });

  return (
    <motion.div
      // Geometry is set inline, not with Tailwind classes. This project
      // ships a precompiled stylesheet, so arbitrary utilities that were
      // not in it at build time — h-[2px], z-[100], origin-left — silently
      // resolve to nothing. Measured, the first version of this bar
      // rendered at height 0: present in the DOM, invisible on screen.
      // WorkPreview carries the same warning about lg:sticky.
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        zIndex: 100,
        pointerEvents: "none",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: DURATION.overlay, ease: EASE }}
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <motion.div
        style={{
          scaleX: progress,
          transformOrigin: "left",
          height: "100%",
          width: "100%",
          background:
            "linear-gradient(90deg, rgb(139,92,246), rgb(129,140,248))",
          boxShadow: "0 0 12px rgba(139,92,246,0.6)",
        }}
      />
    </motion.div>
  );
}
