import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { useLocation } from "react-router-dom";
import { DURATION, EASE } from "../lib/motion";

// This used to animate `y` on a wrapper around the entire page, then strip the
// transform by hand in onAnimationComplete "to restore sticky positioning".
// That workaround existed because a transform on this wrapper becomes the
// containing block for every `position: fixed` descendant and re-bases every
// `position: sticky` one — and it did not reliably work: measured right after
// a navigation, the wrapper was still holding transforms such as
// matrix(1,0,0,1,0,0.0387). A residual sub-pixel transform is enough to keep
// the containing block, so sticky case-study headers and the projects card
// stack stayed mis-anchored until something else forced a repaint. Those are
// exactly the sections where the glitches appeared.
//
// Fading only removes the entire class of problem: opacity creates a stacking
// context but never a containing block, so sticky and fixed keep working
// throughout the transition, and there is nothing to clean up afterwards. This
// is also why the wrapper never gets a `filter` — a resolved `blur(0px)` is not
// `none`, and would re-create exactly the containing block described above.
//
// The exit animation is gone too. With AnimatePresence mode="wait" every
// navigation spent ~300ms animating the old page out before the new one could
// even start, on top of any route chunk fetch — which is most of what made
// moving between pages feel sluggish.
//
// So the wrapper only clears the way. The transition a visitor actually sees is
// the arriving page's own content rising and unblurring on the shared curve —
// the same motion the home hero uses — which each page composes from
// src/lib/motion.js. The wrapper fade is deliberately shorter than that entrance
// so it has resolved before the content finishes arriving, instead of reading as
// a second, competing fade layered on top.
const FADE_SECONDS = DURATION.page;

export function PageTransition({ children }) {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      // Remounts on navigation, so the fade replays for each page.
      key={location.pathname}
      // LoadingScreen watches this element to know when the route has actually
      // rendered something, rather than guessing with a timer.
      data-page-content
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : FADE_SECONDS, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
