import { Suspense, useEffect, useRef, useState } from "react";

/**
 * Mounts a heavy section only once it is near the viewport.
 *
 * Used for sections whose code is far larger than the rest of the page — the
 * skills graph pulls in a whole charting library — so that arriving on the
 * page does not have to parse and execute it before anything can be shown.
 *
 * `minHeight` reserves the space the section will occupy, so the swap does not
 * shift the content below it. Combined with the root margin, the real section
 * is already mounted by the time it scrolls into view.
 */
const ROOT_MARGIN = "600px";

export function DeferredSection({ children, minHeight }) {
  const ref = useRef(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return undefined;

    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setShouldMount(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: ROOT_MARGIN },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount]);

  const placeholder = <div style={{ minHeight }} aria-hidden="true" />;

  return (
    <div ref={ref} style={shouldMount ? undefined : { minHeight }}>
      {shouldMount ? (
        <Suspense fallback={placeholder}>{children}</Suspense>
      ) : null}
    </div>
  );
}
