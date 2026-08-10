import { useEffect, useState } from "react";
import { Loader } from "./ui/Loader";

/**
 * The single loading surface for the app — used both for the first-paint
 * splash and for every lazy route transition, so navigating never swaps
 * between two different-looking spinners.
 *
 * `delay` exists because a spinner that appears for 40ms reads as a glitch.
 * A route whose chunk is already cached resolves faster than the delay, so
 * the loader never mounts at all and the navigation feels instant.
 */
export function FullscreenLoader({ delay = 0, isFading = false }) {
  const [show, setShow] = useState(delay === 0);

  useEffect(() => {
    if (delay === 0) return undefined;
    const timer = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#020617] transition-opacity duration-300 ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <Loader />
    </div>
  );
}
