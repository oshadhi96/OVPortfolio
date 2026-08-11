// Why this exists.
//
// Every route except the home page is a lazy chunk. Measured on a throttled
// phone (4x CPU, 3G), clicking a nav link put a full-screen spinner over the
// viewport for between 144ms and 496ms on four of five routes, and the
// destination was not readable for 1.2–1.5s. No easing curve can smooth that
// over: the transition is being interrupted by a loading screen, which is the
// opposite of seamless.
//
// The fix is not to animate the gap better but to remove it. A visitor tells us
// where they are going well before they get there — the pointer lands on the
// link, or a finger touches down, or focus moves to it — and that is enough
// time to have the chunk in memory by the time the click fires. React.lazy then
// resolves from the module cache in a single microtask, `trackRouteImport`
// never stays pending long enough for the loader's 150ms delay to elapse, and
// the navigation is a pure animated entrance with nothing covering it.
//
// Prefetching deliberately bypasses `trackRouteImport`. Warming a chunk must
// never make the app think a navigation is in flight, or hovering a link would
// flash the very loader this is here to prevent.

const loaders = new Map();
const warmed = new Set();

/** Registers a route's chunk loader so it can be warmed ahead of a click. */
export function registerRoute(path, loader) {
  loaders.set(path, loader);
}

/**
 * Pulls a route's chunk into the module cache. Safe to call repeatedly and on
 * unknown paths; a failure here is never surfaced, because this is speculative
 * work and the real navigation will retry and report properly.
 */
export function prefetchRoute(path) {
  if (!path || warmed.has(path)) return;
  const loader = loaders.get(path);
  if (!loader) return;
  warmed.add(path);
  try {
    Promise.resolve(loader()).catch(() => warmed.delete(path));
  } catch {
    warmed.delete(path);
  }
}

// Don't spend someone else's data. Chunk warming is a nicety; on an explicit
// data-saver setting or a genuinely slow connection the bytes are better spent
// on what was actually asked for.
function connectionAllowsPrefetch() {
  const connection =
    typeof navigator === "undefined"
      ? undefined
      : navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!connection) return true;
  if (connection.saveData) return false;
  return !/(^|-)2g$/.test(connection.effectiveType || "");
}

const internalHref = (target) => {
  const link = target instanceof Element ? target.closest("a") : null;
  if (!link) return undefined;
  const href = link.getAttribute("href");
  // Same-document routes only: absolute URLs, hashes and mailto go to the
  // browser, not the router.
  if (!href || !href.startsWith("/")) return undefined;
  return href.split("?")[0].split("#")[0];
};

/**
 * Installs intent-based warming for the whole app. Listeners are delegated from
 * the document so links do not each need wiring, and so links rendered later —
 * inside a lazy route, a modal, the mobile menu — are covered automatically.
 *
 * Three signals, because they cover different visitors:
 *   pointerover  a mouse arriving on the link, typically 200ms+ before a click
 *   touchstart   a finger landing, ~100ms before the tap resolves on mobile,
 *                where the connection is slowest and the win is biggest
 *   focusin      keyboard tabbing, which never produces a hover at all
 */
export function installRoutePrefetching(idleRoutes = []) {
  if (typeof document === "undefined" || !connectionAllowsPrefetch()) {
    return () => {};
  }

  const onIntent = (event) => prefetchRoute(internalHref(event.target));

  document.addEventListener("pointerover", onIntent, { passive: true });
  document.addEventListener("touchstart", onIntent, { passive: true });
  document.addEventListener("focusin", onIntent, { passive: true });

  // A short list of the most likely next destinations, warmed only once the
  // browser is genuinely idle so this never competes with the first paint or
  // with the images the visitor is currently looking at.
  const schedule =
    typeof window.requestIdleCallback === "function"
      ? (fn) => window.requestIdleCallback(fn, { timeout: 4000 })
      : (fn) => window.setTimeout(fn, 2500);

  const idleHandle = schedule(() => idleRoutes.forEach(prefetchRoute));

  return () => {
    document.removeEventListener("pointerover", onIntent);
    document.removeEventListener("touchstart", onIntent);
    document.removeEventListener("focusin", onIntent);
    if (typeof window.cancelIdleCallback === "function") {
      window.cancelIdleCallback(idleHandle);
    } else {
      window.clearTimeout(idleHandle);
    }
  };
}
