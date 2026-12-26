/* ═══════════ case-study deck (desktop) ═══════════
   A pinned 3D deck that peels from the front.

   The cards start as a receding stack — card i sits STEP_Y lower and STEP_Z
   further back than the one before it, so `perspective` on the grid draws each
   one slightly smaller. The section then pins, and on scroll the front card
   lifts toward the viewer, tilts, and flies off the top while everything behind
   it advances one slot. The last card is never thrown; it comes forward and
   rests.

   Each card holds still at the front before it throws. The reference this came
   from moves continuously, but these cards carry a title, a description, tags,
   media, stats and a CTA — they need a beat where they are stationary and
   readable, not permanently mid-flight.

   GSAP owns the transform on .case-card here, which is why the reveal and
   compression custom properties (--r / --p) are gone: they animated .case-inner
   instead, and that whole scheme existed to let two effects share one CSS
   transform. Depth now comes from real z, so it is not needed. Both properties
   still have resting defaults in the stylesheet, so .case-inner sits at
   identity — which it must, because it is the positioned ancestor the stretched
   whole-card link resolves against.

   Everything is inside gsap.matchMedia: below 901px wide, or on a viewport too
   short to hold the pinned deck, none of it is built and the sticky fallback in
   the stylesheet stands. app.js only ever calls this on desktop with motion
   allowed. */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger.js";

gsap.registerPlugin(ScrollTrigger);

const STEP_Y = 34;              /* px lower, per slot back */
const STEP_Z = 130;             /* px further away, per slot back */
const HOLD = 0.45;              /* of each card's unit spent stationary */
const THROW = 0.55;             /* the remainder; HOLD + THROW must equal 1 */
const VH_PER_CARD = 0.9;        /* scroll spent per card, in viewport heights */
const THROW_Z = STEP_Z * 1.1;   /* how far toward the viewer a card comes as it goes */
const LIFT = 0.45;              /* fraction of THROW_Z reached during the hold */

/* fixed rather than random: the reference randomised this, but every
   invalidateOnRefresh would re-roll it and the deck would visibly jump */
const TILT = [-7, 6, -9, 4];

/* the deck has to fit between the nav and the bottom of the viewport while
   pinned; below this we leave the sticky deck alone */
const MIN_HEIGHT = 700;

const slotY = (slot) => slot * STEP_Y;
const slotZ = (slot) => slot * -STEP_Z;

export function initCaseDeck(cards) {
  const grid = cards[0].parentElement;
  const n = cards.length;
  const mm = gsap.matchMedia();

  mm.add(`(min-width: 901px) and (min-height: ${MIN_HEIGHT}px)`, () => {
    grid.dataset.deck = "throw";

    /* the cards leave normal flow, so the grid would collapse to nothing.
       measured rather than assumed: they are not all the same height, and the
       type reflows with the viewport */
    const sizeGrid = () => {
      const tallest = Math.max(...cards.map((c) => c.offsetHeight));
      grid.style.height = `${tallest + (n - 1) * STEP_Y}px`;
    };
    sizeGrid();

    cards.forEach((card, i) => gsap.set(card, { y: slotY(i), z: slotZ(i) }));

    /* ── which card is at the front ──
       Marks it so the CSS can switch pointer-events off for the rest. That is
       not cosmetic: .case-cta::after stretches over the whole card, so without
       it a click on the exposed sliver of card 4 fires card 4's mailto while
       the user is plainly looking at card 1.

       Deliberately NOT the `inert` attribute, which was the first thing I
       reached for. inert would also remove the buried cards from the tab
       order, and there would then be no keyboard route to those three links at
       all — a worse failure than the one it fixes. pointer-events leaves focus
       alone, and the focusin handler below turns tabbing into something
       better than it was: focusing a buried card scrolls it to the front. */
    let active = -1;
    const setFront = (idx) => {
      if (idx === active) return;
      active = idx;
      cards.forEach((card, i) => { card.dataset.front = String(i === idx); });
    };
    setFront(0);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: grid,
        pin: true,
        start: "center center",
        end: () => `+=${innerHeight * VH_PER_CARD * n}`,
        scrub: 1,
        invalidateOnRefresh: true,
        onRefreshInit: sizeGrid,
        onUpdate: (self) => setFront(Math.min(n - 1, Math.floor(self.progress * n)))
      }
    });

    /* clears the top of the screen, including the swing the tilt adds and the
       scale-up from coming forward. -innerHeight overshoots and spends a third
       of the throw moving a card nobody can see any more. */
    const exitY = () => -((innerHeight + grid.offsetHeight) / 2 + 120);

    cards.forEach((card, i) => {
      if (i === n - 1) return;          /* the last card is never thrown */

      /* The hold keeps the card stationary so it can be read — but four
         windows of *nothing moving* inside a pinned section reads as a stuck
         page, and people scroll harder to escape it. So the hold is not quite
         still: the card creeps toward the viewer. Imperceptible frame to
         frame, the copy does not shift, and it telegraphs the throw. */
      tl.to(card, {
        z: THROW_Z * LIFT,
        duration: HOLD,
        ease: "sine.in"
      }, i);

      const at = i + HOLD;

      tl.to(card, {
        y: exitY,
        z: THROW_Z,                     /* toward the viewer on the way out */
        rotate: TILT[i % TILT.length],
        duration: THROW,
        ease: "power2.in"               /* accelerates away rather than drifting */
      }, at);

      /* everything behind it moves up one slot at the same moment */
      for (let j = i + 1; j < n; j++) {
        tl.to(cards[j], {
          y: slotY(j - i - 1),
          z: slotZ(j - i - 1),
          duration: THROW,
          ease: "none"
        }, at);
      }
    });

    /* the survivor settles a little closer than its slot would put it */
    tl.to(cards[n - 1], {
      z: STEP_Z * 0.35,
      duration: THROW,
      ease: "none"
    }, (n - 1) + HOLD);

    /* ── tab order follows the deck ──
       Focusing a card that is currently buried scrolls the deck to the point
       where that card is at the front, so the focus ring is never on something
       invisible. rAF lets the browser's own scroll-into-view run first, then
       overrides it. */
    const onFocusIn = (e) => {
      const card = e.target.closest(".case-card");
      if (!card) return;
      const i = cards.indexOf(card);
      const st = tl.scrollTrigger;
      if (i < 0 || !st) return;
      const at = (i + HOLD * 0.5) / tl.totalDuration();
      const y = st.start + at * (st.end - st.start);
      if (Math.abs(scrollY - y) < 40) return;
      requestAnimationFrame(() => scrollTo({ top: y, behavior: "instant" }));
    };
    grid.addEventListener("focusin", onFocusIn);

    return () => {
      grid.removeEventListener("focusin", onFocusIn);
      grid.style.removeProperty("height");
      delete grid.dataset.deck;
      cards.forEach((card) => { delete card.dataset.front; });
    };
  });

  /* the cards carry video and photography; their heights are not final until
     that has landed, and both the grid height and every trigger position
     depend on those heights */
  const refresh = () => ScrollTrigger.refresh();
  addEventListener("load", refresh);

  return () => {
    removeEventListener("load", refresh);
    mm.revert();
  };
}
