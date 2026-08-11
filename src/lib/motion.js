// The one place transition motion is defined.
//
// Every page used to invent its own entrance: the About hero slid in from the
// left over 0.6s, Contact slid its two columns in from opposite sides, the
// resume page popped up from scale 0.95, Work faded with motion's default 0.3s
// tween, and most case-study cards had a `delay` but no `duration` at all — so
// they ran on a different curve from the section above them. Navigating around
// the site felt like visiting several different sites.
//
// The home hero is the reference. Its elements rise 20px while a 10px blur
// resolves and opacity comes up, over 0.8s on a custom ease, staggered ~0.1s
// apart. That is the signature every page now shares.
//
// Three tiers, one curve. The curve, the duration and the direction of travel
// are identical across all of them — that is what makes the site read as one
// system. Only the emphasis changes:
//
//   LEAD  page heroes, section headings. Full signature: 20px rise, 10px blur.
//   ITEM  repeated things — cards, grid cells, list rows. Shorter rise, softer
//         blur, and staggered, so a twelve-card grid does not read as one
//         heavy slab of movement.
//   FLAT  wrappers that contain `position: sticky` or `position: fixed`
//         children. Same motion, no blur — see the note on filters below.
//
// On `filter`: motion leaves the resolved value inline when an animation ends,
// and `filter: blur(0px)` is not `filter: none` — it still creates a containing
// block for fixed descendants and a stacking context. That is the same class of
// bug documented in PageTransition.jsx, where a leftover transform on the page
// wrapper mis-anchored sticky case-study headers. So anything hosting a sticky
// or fixed child animates with the FLAT tier, which never touches `filter`.

// The hero's curve. Slow out of the gate, long settle — reads as "arriving"
// rather than "sliding in".
export const EASE = [0.25, 0.4, 0.25, 1];

// Overlays (modals, menus, popovers) are a different motion class: they respond
// to a tap and must feel instant, so they keep the shared curve but not the
// 0.8s settle. Anything that enters on its own gets DURATION.enter.
export const DURATION = {
  enter: 0.8,
  // Opacity deliberately resolves in a bit over half the time the movement
  // takes. Measured before this split, a heading was not fully legible until
  // ~830ms after a navigation, because it spent the whole 0.8s ramping up from
  // transparent — which reads as sluggish however smooth the curve is. Letting
  // opacity lead means the text is readable at ~450ms while the rise and the
  // blur keep settling underneath it. Nothing moves faster; it just stops
  // hiding the content while it moves. This is the single biggest contributor
  // to the entrance feeling fluid rather than slow.
  fade: 0.45,
  overlay: 0.2,
  page: 0.3,
};

// The hero staggers its four elements 0.1s apart. Grids of repeated items use a
// tighter step so a long list finishes in a reasonable time.
export const STAGGER = { lead: 0.1, item: 0.08 };

// Grid items are capped so a twelve-item grid does not spend a second and a
// half trickling in — past this point everything shares the last delay.
const MAX_STAGGER_STEPS = 6;

// Blur is the expensive part of the signature: it repaints the element every
// frame, and these cards already carry `backdrop-blur` and full-bleed images.
// Halving the radius on small screens keeps the motion identical while cutting
// what the GPU has to do per frame — and a 10px blur on phone-sized type is
// proportionally much heavier than the same blur on a desktop headline, so the
// smaller radius is the better-looking choice there regardless.
const isSmallScreen =
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(max-width: 768px)").matches;

const BLUR = {
  lead: isSmallScreen ? 6 : 10,
  item: isSmallScreen ? 4 : 6,
};

const TRAVEL = { lead: 20, item: 16 };

// Shared trigger point for everything that animates on scroll.
//
// `once` is the important part: most of the site was missing it, so cards re-ran
// their entrance every single time they scrolled back into view.
//
// The margin was -10%, which shrinks the observer root and so fires the
// animation only once the element is already a tenth of the way up the screen —
// the visitor watches it appear *after* looking straight at it, which is what
// pop-in is. A positive margin expands the root below the fold instead, so the
// entrance is already in flight as the element crosses the edge and has settled
// by the time it is in the reading zone. The head start is deliberately modest:
// enough to absorb the stagger tail on a grid, not so much that the motion has
// finished before anyone could see it.
export const VIEWPORT = { once: true, margin: "0px 0px 12% 0px" };

const FROM = {
  lead: { opacity: 0, y: TRAVEL.lead, filter: `blur(${BLUR.lead}px)` },
  item: { opacity: 0, y: TRAVEL.item, filter: `blur(${BLUR.item}px)` },
  flat: { opacity: 0, y: TRAVEL.item },
};

const TO = {
  lead: { opacity: 1, y: 0, filter: "blur(0px)" },
  item: { opacity: 1, y: 0, filter: "blur(0px)" },
  flat: { opacity: 1, y: 0 },
};

// Presets are cached by tier and delay so a re-render hands motion the exact
// same object it already has. Different objects holding equal values are
// harmless, but stable identity keeps scroll-triggered elements from being
// re-evaluated on every parent state change.
const cache = new Map();

const preset = (tier, delay, onScroll) => {
  const key = `${tier}:${delay}:${onScroll}`;
  const hit = cache.get(key);
  if (hit) return hit;

  // One curve, two speeds. The movement and the blur take the full 0.8s; the
  // fade is given its own shorter sub-transition so legibility arrives early.
  // The delay is repeated inside the sub-transition because a per-property
  // entry replaces the parent's timing rather than extending it.
  const transition = {
    duration: DURATION.enter,
    ease: EASE,
    delay,
    opacity: { duration: DURATION.fade, ease: EASE, delay },
  };

  const value = onScroll
    ? {
        initial: FROM[tier],
        whileInView: TO[tier],
        viewport: VIEWPORT,
        transition,
      }
    : { initial: FROM[tier], animate: TO[tier], transition };

  cache.set(key, value);
  return value;
};

const step = (index, size) => Math.min(index, MAX_STAGGER_STEPS) * size;

/**
 * Page hero / section heading, animating as soon as it mounts. This is the
 * exact motion the home hero uses. Spread onto the element:
 *
 *   <motion.h1 {...enter(0.1)}>
 *
 * @param {number} delay seconds — use STAGGER.lead multiples to match the hero.
 */
export const enter = (delay = 0) => preset("lead", delay, false);

/** Repeated item animating on mount, staggered by its index in the list. */
export const enterItem = (index = 0, offset = 0) =>
  preset("item", offset + step(index, STAGGER.item), false);

/** Section heading that waits until it is scrolled into view. */
export const reveal = (delay = 0) => preset("lead", delay, true);

/** Repeated item that waits until it is scrolled into view. */
export const revealItem = (index = 0, offset = 0) =>
  preset("item", offset + step(index, STAGGER.item), true);

/**
 * Same motion with no `filter`, for wrappers that contain a `position: sticky`
 * or `position: fixed` child — a resolved `blur(0px)` would become their
 * containing block and mis-anchor them. Pass `{ onScroll: false }` for elements
 * that should animate on mount instead of on scroll.
 */
export const revealFlat = (delay = 0, { onScroll = true } = {}) =>
  preset("flat", delay, onScroll);

/** Staggered sibling of revealFlat, for sticky-hosting repeated items. */
export const revealFlatItem = (index = 0, offset = 0) =>
  preset("flat", offset + step(index, STAGGER.item), true);
