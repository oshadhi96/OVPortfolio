# Oshi Vanodhya — portfolio home page

A single, hand-doodled home page: airy near-white paper, iris-purple accent, and a
10,700-pixel hand-inked landscape you scroll sideways to walk Oshi's journey
from Sri Lanka to Perth in 28 doodle stops — the line is the top edge of land
whose colour drifts from leaf-green to WA sand, with photo postage stamps
(Sigiriya, the Merlion, the Twelve Apostles, Cottesloe Beach) pinned along
the route. Stamp photos are CC BY-SA from Wikimedia Commons — attribution
in [public/img/CREDITS.md](public/img/CREDITS.md). Journey icons are
[Lucide](https://lucide.dev) (ISC license), inlined into the sprite.

## Run it

Any static server works:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Files

## Layout

```
index.html / about.html / journal.html   entry points, served from the root
src/      styles.css, app.js, glass-word.js, case-deck.js
public/   img/, fonts/, video/
```

HTML references code as `src/…` and assets as `public/…`, so the site runs
straight off the project root with no build step. The arrangement is Vite's,
so adding a bundler later needs no file moves.

| File | What it is |
|---|---|
| `index.html` | Page markup + the SVG doodle sprite (stop icons + roadside decorations) |
| `public/img/icons/` | Chip and send-button arrows, exported from the Figma design |
| `src/styles.css` | All styling. Design tokens live in `:root` at the top |
| `src/app.js` | Generates the road SVG + milestone cards from the `STOPS` data array; scroll, drag, keyboard, trip meter, reveals, and the YouTube soundtrack toggle |
| `src/glass-word.js` | ES module: the refracting glass over "memorable" in the headline. Lazily imported by `src/app.js`, never loaded otherwise |
| `src/case-deck.js` | ES module: GSAP ScrollTrigger reveal + compression for the case-study deck. Desktop only, lazily imported |
| `journal.html` | The speaking journal — hero, topics, and the filterable log of every session |
| `about.html` | The About page — the About panel, what drives her, the skills curve, testimonials, and Now |
| `public/img/testimonials/` | 13 testimonial avatars, square-cropped to 192px |
| `public/img/journal/` | One photo or title slide per journal entry |
| `public/fonts/` | Self-hosted woff2 fonts (Bricolage Grotesque, Instrument Sans, Caveat) |
| `public/video/` | Case-study screen recordings and their poster frames |

## Editing the journey

Every stop is one entry in the `STOPS` array at the top of `src/app.js` —
`{ year, icons: [...], title, tag, href? }`. A stop can show up to three doodles
side by side; `href` makes the whole card a link (used for Travel photography →
Instagram). Icons are `<symbol id="i-…">` doodles in the sprite at the
top of `index.html`; add a symbol and reference its name to add a stop.

`year` is never displayed. It sets how far the next stop sits down the road, so
the spacing carries real time instead of ticking evenly — `GAP_MIN`,
`GAP_MAX` and `GAP_PER_YEAR` below the array control how strongly. Years are
taken from the tag where the tag states one and estimated otherwise; correcting
an estimate moves nothing but spacing. Cards come in two sizes — stops marked
`hero: true` render larger — and `GAP_MIN` only has to keep same-side
neighbours apart; the scenery pass drops any prop a tight gap leaves no room
for. Four chapter names ("the island years" … "Australia") are ghosted into
the sky from the list in `src/app.js`.

Scenery and year marks are placed last, in a pass that measures the cards and
stamps already on the road and refuses any position that overlaps one. A prop
that cannot find room is dropped and a warning is logged, so adding a stop can
thin the planting but can never land a palm on a photograph.

## Glass word

A block of glass drifts across the word *memorable* in the hero headline,
bending the letters behind it. `src/glass-word.js` (three.js, `MeshPhysicalMaterial`
with `transmission`), pinned over the `<em>` by a canvas inside the `<h1>`.

**It never touches the markup.** The real `<em>` stays where it is — selectable,
readable to a screen reader, and still the element under the pointer — and the
canvas is transparent everywhere except the glass itself. If the module never
loads, the headline is already correct.

The trick worth knowing: `transmission` can only refract things *inside* the
WebGL scene, never the DOM behind a transparent canvas. So the word is redrawn
onto a 2D canvas in the same font, size and tracking, and hung on a plane behind
the glass. That plane also has to be **opaque**, because three builds its
refraction buffer from the opaque render list only and skips transparent objects
— hence `alphaTest` rather than `transparent: true`, plus `alphaToCoverage` to
keep the letter edges smooth. The plane is then switched off in the main pass
(`colorWrite` is only true when a render target is bound), so it exists purely
inside the refraction buffer and what you actually read is the DOM text.

Painting that plane with the paper colour instead is the obvious approach and it
looks wrong: a pale rectangle sits on the hero's colour field with nowhere to
feather out, because the headline runs at line-height 1.04. Leaving it
transparent is worse: three then clears the refraction buffer to half-alpha
white, and that veil ends up in every pixel of the glass. No material setting
takes it back out — it is why early versions looked like milk, and why they
needed an `attenuationColor` tint to fight it.

So the plane is genuinely opaque, painted with the hero's own colour field
(`FIELD`, sampled off the rendered page) and the word on top. It stays invisible
because it renders **only into the refraction buffer** — `colorWrite` is true
solely when a render target is bound. On the page the canvas is clear apart from
the glass; inside the glass there is a real, solid backdrop to bend.

Two consequences worth knowing. The glass is now fully opaque, so whatever it
covers is *replaced* by what it refracts rather than veiled — which is why
`thickness` stays low (too much and the word scrambles) and why `GLASS.lift`
matters more than it looks: dipping into the line below truncates that line's
ascenders outright. And `FIELD` is a hardcoded sample, so it does not track the
hero's slow hue drift; re-sample it if the hero palette changes.

The glass is taller than the line it sits on, so `GLASS.lift` rides it above the
word's middle and `PAD` is deliberately lopsided — it overflows upward into the
hero's empty padding instead of downward onto "through" on the next line.

Everything is sized in CSS pixels (one world unit is one pixel, the camera is
framed to match), so the drawn word lands exactly on the DOM word. Canvas and
CSS disagree slightly about trailing letter-spacing and about how to fake an
oblique — Bricolage Grotesque ships no italic — so the drawn word is squeezed
onto the exact width the DOM copy measures.

To tune: `PAD` (how much room the glass gets), `GLASS` (size, depth, drift and
tumble speeds), and the material in `build()`. Bump the `?v=` on the `import()`
in `src/app.js` after editing, the same as the other cache busters.

**It is deliberately picky about when it runs.** `src/app.js` checks for a desktop
viewport (901px and up), no `prefers-reduced-motion`, and a working WebGL2
context *before* importing anything — three.js is ~264KB brotli from jsDelivr,
and there is no reason to spend it on a phone. The import map that resolves
`three` lives in `index.html`; vendor those two files locally if the site ever
needs to work offline. Once running, the render loop stops whenever the hero
scrolls out of view or the tab is hidden.

## Case studies

Four `.case-card`s open the work section. Each is a full-width tinted card with
the media given the long side, the numbers under it, and the CTA opposite:

```html
<li class="case-card" style="--tint:#CBEBFC; --i:0">
  <article class="case-inner">
    <div class="case-copy">…index, h3, description, tags…</div>
    <figure class="case-media has-video"><video …><source …></video>…</figure>
    <dl class="case-stats"><div><dt>label</dt><dd>value</dd></div></dl>
    <a class="case-cta" href="#">View case study …</a>
  </article>
</li>
```

Two custom properties do the work. `--tint` is the card colour — the four are
`#FFE3CD`, `#DBF0D5`, `#CBEBFC`, `#E9E0EC`. `--i` is the stack index, which sets
the sticky top offset (`--stack-top + --i * --stack-step`) and the `z-index`.

`.case-inner` is a four-area grid — `"copy media" / "cta stats"` — so the media
occupies the top-right cell at 58% of the card width and the stats sit directly
beneath it, baseline-aligned with the CTA. On a phone the areas restack to
`"media" "copy" "stats" "cta"`, media first.

The CTAs open a `mailto:` with the project name as the subject, matching the
"ask me for the deck" line under the role cards — the write-ups are not public
yet. Repoint them at real URLs when they are.

**The whole card is clickable**, via a stretched link: `.case-cta::after` is
blown up to `inset: 0` over `.case-inner`. The CTA stays the only anchor in the
card, so a screen reader gets one link named "Request the case study" rather
than a link labelled with the entire card's text, which is what wrapping the
article in an `<a>` would produce.

Two things this depends on:

- `.case-cta` must stay **unpositioned**. `inset` resolves against the nearest
  positioned ancestor, which needs to be `.case-inner`; giving the CTA
  `position: relative` would shrink the hit area back to the button.
- the overlay needs `z-index: 1` to sit above `.case-media`, which is positioned.

The trade-off is that the overlay covers the copy, so text selection inside a
card is awkward. On a card whose whole job is to be clicked, that is the right
side to err on. Hover and focus are handled on `.case-inner` so the button
lights up from anywhere on the card and keyboard focus rings the whole card.

### The deck

Two behaviours share the same four cards, and which one runs is decided at
runtime.

**The fallback — sticky.** Every card is `position: sticky` with a stepped `top`,
so each pins under the nav and the next slides over it. Pure CSS, no JS. This is
what shows under 900px, under reduced motion, on a viewport too short for the
pinned version, and any time GSAP fails to load.

**Desktop — a pinned 3D throw** (`src/case-deck.js`). The grid gets a `perspective`
and the cards come out of flow into a receding stack: card *i* sits `STEP_Y`
lower and `STEP_Z` further back than the one before, so each renders slightly
smaller. z-index runs **backwards** — card 01 is nearest the viewer, because it
is the first to leave. The section pins, and on scroll the front card lifts
toward you, tilts and flies off the top while everything behind advances one
slot. The last card is never thrown.

`src/case-deck.js` sets `data-deck="throw"` on the grid only *after* GSAP resolves and
its own `matchMedia` accepts the viewport, so every CSS rule for this mode is
scoped behind that attribute and the sticky deck is what remains if anything
goes wrong.

| Mode | When | Behaviour |
|---|---|---|
| `stack` | ≥901px **and** ≥700px tall | pinned 3D throw; `src/case-deck.js` imported |
| `fade` | ≤900px | cards flow normally; one `IntersectionObserver` fade-in each |
| `none` | reduced motion, **or** a short desktop | nothing runs; the sticky deck stands |

GSAP is ~110KB brotli, so the height check lives in **both** `src/app.js` and
`src/case-deck.js`: the one in `src/app.js` is what keeps the download off a laptop that
could never use it.

#### Things that are load-bearing

**Each card holds still before it throws.** The reference this came from moves
continuously. These cards carry a title, description, tags, media, stats and a
CTA — they need a beat where they are stationary and readable. But four windows
of *nothing moving* inside a pinned section reads as a stuck page, so the hold is
not quite still: the front card creeps toward the viewer across it
(`LIFT`). Imperceptible frame to frame, the copy never shifts, and it telegraphs
the throw.

**Only the front card is interactive.** `.case-cta::after` stretches the link
over the whole card, so without
`.case-card:not([data-front="true"]) { pointer-events: none }` a click on the
sliver of card 4 peeking out below fires *card 4's* mailto while the reader is
looking at card 1. `src/case-deck.js` maintains `data-front` from the timeline.

**Not `inert`.** That was the first instinct for the same problem and it is
worse: it would take the buried cards out of the tab order too, leaving no
keyboard route to those three links at all. `pointer-events` does not affect
focus, and a `focusin` handler scrolls a focused card to the front — so tab order
follows the deck instead of fighting it.

**`perspective` goes on the grid, never on a card.** `.case-inner` must stay the
nearest positioned ancestor or `.case-cta::after` resolves against something else
and the whole-card click target silently moves.

**`.case-inner`'s transform is switched off in throw mode.** The card carries the
motion now; leaving the old two-property transform in place would cost a second
composited layer per card to render an identity matrix.

**The grid is given an explicit height from JS.** The cards leave normal flow, so
it would otherwise collapse; and they are not all the same height, so it is
measured (`max`), not assumed.

**`TILT` is a fixed array, not `Math.random()`.** Every `invalidateOnRefresh`
would re-roll a random tilt and the deck would visibly jump on resize.

### Video

The clips are several megabytes each, so nothing is fetched until a card is on
screen: the markup carries `preload="none"` plus a poster, and the
`case-study video` module in `src/app.js` plays a clip only while its card is in
view and pauses it the moment it leaves. Scrolling past the work section costs
nothing if you never reach it.

Each clip has a pause button over the media. That is not decoration — WCAG 2.2.2
requires a way to stop anything that moves for more than five seconds, and these
run 21s and 28s. It sits at `z-index: 2`, above the card's stretched link at
`z-index: 1`, so pressing it pauses rather than following the card. Once pressed,
that choice sticks: a clip someone stopped will not restart itself when scrolled
back into view.

Under `prefers-reduced-motion` nothing starts on its own — the poster stands in
and the button is always visible as the way to start it.

The cards used to show drawn mockups behind a `placeholder` badge. Those are
gone now that every card has real media — the four `#c-…` sprite symbols, the
badge rule, and the `.mk`/`.ma`/`.mw`/… palette that only they used were all
removed with them, taking about 7KB off the HTML and CSS.

## About page

`about.html` — `about → what drives me → core skills → kind words → now`. The
About panel and the Now strip moved here off the home page; everything else is
new. It reuses the home page's nav, footer, tokens and section rhythm, and adds
no JS at all: every interactive part is either CSS or a native element.

### The page hero

Every inner page opens the same way: eyebrow, a display-font `h1` with an
italic-iris `<em>` accent, then a muted lede. That is `.page-hero` /
`.page-lede` / `.page-facts` in `src/styles.css` — deliberately **not** named after
either page, because both `journal.html` and `about.html` render from the one
definition. If you add a third page, use these rather than copying the values.

The About page originally opened with `.hand-title`, which is the *section*
heading language used for the home page's h2s. That read as a section, not a
page, and did not match the journal at all. The facts row is optional furniture
— the journal has one because it has something countable; About does not.

### The About panel

`.about-panel` is a lilac panel holding two inner cards: the portrait on the
left, the short version of the story on the right, and `More about me`
underneath. The social bar floats over the bottom of the portrait. It sits
inside `.page-hero` on this page, under the title and lede, so the page needs no
second heading. `More about me` points at the section below rather than at the
road, which stayed on the home page.

The card's heading is "The short version" rather than a greeting, because the
page title is already one — two hellos in a row read badly.

The photo (`img/oshi-panel.jpg`) is deliberately a working shot rather than a
headshot — on stage, mid-sentence, captioned `ON STAGE · 2022` — because "gets
asked to speak" is a credential a headshot cannot carry. It is a crop of
`img/stamp after 21-panel-discussion.png`, resized to 1100px and saved at JPEG
q78 (192KB, down from a 2.7MB PNG).

### The skills curve

Eight skills on a 0–2 scale, plotted as an area chart. **It is a plain
hand-authored SVG** — the monotone-cubic path was computed once from the values
and pasted in as literal coordinates, so the page carries no charting library.
Changing a value means recomputing the path, not editing it by hand.

The two dashed reference lines are the point of the chart: above the upper one
is "I've done enough to lead", below the lower one is "I know enough to hang".
UX Design and UI Design are the only two above the lead line, and they are the
only ticks drawn in iris.

The curve alone is not readable content, so it is `role="img"` with a real
`<title>`/`<desc>` and is backed by an `.sr-only` list of all eight
skill-and-level pairs. It is wider than a phone, so it scrolls inside its own
`overflow-x` box rather than squashing.

### Kind words

Fourteen testimonials as notes pinned to a board.

CSS multi-column does the masonry — which is what lets notes of wildly
different length sit together without JS. The punched holes are a two-layer
`mask` with `mask-composite: subtract`; where that is unsupported the layers
simply add up to a solid card, so nothing breaks. The ruling is a
`repeating-linear-gradient` on the quote itself rather than on the card, which
is what keeps it aligned — one `--row` drives both the gradient and the
`line-height`, so the handwriting sits on the lines.

The four long testimonials fold their tail into a `<details>` in the markup, so
with no JS nothing is truncated and the tail is still reachable.

**But expanding one in place is a trap here, and the fix is the reason
`src/app.js` has a `testimonial dialogs` module.** The wall is a CSS multi-column,
and columns rebalance the *entire* flow whenever any item changes height. Open
a note in place and the card you just clicked leaps hundreds of pixels up the
page while unrelated notes teleport into other columns — measured at 386px of
jump and two cards changing column. So where dialogs are available the
`<details>` is swapped for a button that opens the full note over the top. The
wall never reflows, and a six-paragraph testimonial gets a proper reading
surface instead of a 2000px column item. `<dialog>` brings the focus trap, Esc
and focus restore with it.

One trap inside that trap: the global `* { margin: 0 }` reset at the top of
`src/styles.css` wipes the `margin: auto` a modal `<dialog>` uses to centre itself,
pinning it to the top-left corner. `.note-dialog` puts it back.

If the wall ever stops needing to expand, plain CSS columns are fine again —
the problem is only ever items that change height.

**Quotes are verbatim, typos and all** — they are other people's words. Two
known source typos are reproduced deliberately (`her her ability`,
`intuituve`). The one thing corrected is a clear misspelling in a *job title*
(`Business Analysy` → `Analyst`), which is a factual field rather than a quote.

The data carries no rating, no date and no company field, so the cards show
none — the reference design's stars and date line would have had to be invented.
One person has no avatar on the source site either; that card falls back to an
initial in a lilac circle. Country flags are emoji inside the author names, so
they render from the system font — fine on macOS and iOS, letter-pairs on some
Windows setups.

## Role cards

Five `.work-card`s under "Where I've worked", in reverse-chronological order.

One of them — HiAcuity — carries `.is-featured` and a `.work-badge`. The
Australian contract work is the direct answer to a local founder asking whether
this designer understands Australian problems, and it was buried mid-sentence on
the third of five cards.

It is **featured, not reordered**. A work history reads reverse-chronological,
and shuffling a 2021 role in front of a 2026 one to make a point looks like
hiding something. The tint and the badge carry the emphasis instead, so the
grid keeps its expected read.

The badge is sentence case with no tracking on purpose: uppercase wrapped to two
lines in a 280px grid column and turned the pill into a block.

## Brand marquee

The full-bleed strip at the foot of the hero lists the client engagements and
employers behind the work. `src/app.js` clones the list once and derives `--dur`
from the measured width, so the speed is constant however long the list gets;
the strip pauses on hover and holds still under `prefers-reduced-motion`.

Item spacing is `margin-right` on every `<li>`, **not** a flex `gap` — the two
cloned copies sit flush against each other, so a `gap` would leave no space at
the seam and the loop would visibly stutter once per pass.

### Adding a logo

Each entry carries a `.wordmark`, and optionally an `<img class="brand-mark">`
before it. Where a mark is present its wordmark drops to screen-reader-only;
where it is absent the wordmark shows. That is what lets logos be added one at a
time without the strip ever looking half-built.

```html
<li><img class="brand-mark" style="--s:1.0; --o:.72" src="img/logos/hsbc.svg"
         alt="" width="316" height="85" decoding="async">
    <span class="wordmark">HSBC</span></li>
```

`width`/`height` are the file's own dimensions and reserve the right box before
the SVG loads — without them the marquee measures a wrong width and picks a
wrong duration. The two dials are tuned by eye, because equal height and equal
opacity do not give equal weight:

| Dial | What it fixes |
|---|---|
| `--s` | a near-square mark (TD) reads far heavier than a long one (Multiplex) at the same height |
| `--o` | a mark set in a heavier face than the type around it needs pulling back |

Marks are greyscaled at rest and return to full colour when the strip is
hovered — which is also when it stops scrolling, so there is something to look
at. Greyscale rather than `brightness(0)`: flattening to a silhouette destroys
any mark whose name is knocked out of a solid shape, and TD becomes a blank
square.

Ten of the eleven are real logo files; **HiAcuity** is the last wordmark,
pending a file. See `img/CREDITS.md` for sources, the preparation each
file went through, and the trademark position to confirm before launch.

Raster sources are keyed and trimmed before use: white backgrounds are removed
by flood-filling inward from the border — never a global "remove all white",
which punches holes through any mark whose text is knocked out of a solid shape
— then cropped to the true bounding box and resized to 96px tall. Trimming
matters as much as keying: the Emirates NBD source was 447x447 of mostly
padding, and an untrimmed logo renders tiny inside a box sized for whitespace.

## Speaking journal

`journal.html` — 19 talks, panels and workshops, newest first. Content and
images came across from the speaking page on ux-oshi.me; the entries were
extracted from that site's `SpeakingJournalPage` chunk, so the set is complete
rather than just the first page of its paginator.

The page reuses the home page's `<head>`, nav, footer and tokens wholesale —
only its own furniture is in the `speaking journal` block at the bottom of
`src/styles.css`. Three sections: the hero, the topics menu (so an organiser sees
what she'll actually talk about before wading through the log), and the log
itself.

**The topics menu runs in two tiers**, which is the whole of its hierarchy.
Four talk-shaped titles go in `.jr-topic-lead` — filled lilac panels, numbered,
display type, locked to a 2x2 grid so a fourth item is never orphaned on its
own row. Three broad themes sit under them in `.jr-topic-list` as outlined
pills, lighter than the panels above by design. Then the CTA. Flat is the thing
to avoid here: seven identically weighted pills gave the eye nowhere to land,
and made the specific titles read as tags. **Which topics lead is a judgement
call** — move an item between the two lists to change it, and renumber.

**Entries are sorted by real date**, not by the order they were listed at the
source, which had a few out of sequence.

**Filtering** is the `journal filters` module in `src/app.js`. Two independent
groups, topic and format; a card shows when it matches both, and "All" clears
its own group. It is progressive enhancement — the pills are inert markup until
the module runs, so with JS off every session stays on the page rather than
none of them. The count line is a live region, so it is the only announcement a
filter press makes and has to read as a whole sentence: "Showing 3 panels in
Leadership".

**Adding an entry**: copy an `<li class="jr-card">` block. `data-topic` and
`data-format` drive the filters and must match a pill's label exactly — a new
value needs a new pill adding by hand. Card images are cropped to 16:10 by CSS
and biased upward (`object-position: 50% 38%`), since faces and slide titles
both tend to sit high in the frame; source images are any shape and get resized
to 900px on the long edge.

**Five entries have no "Read more"** — their links were `#` placeholders at the
source, so the link is simply omitted rather than rendered dead.

## Page order

The home page runs `hero → work → journey → footer`, and the order is
load-bearing. The audience is hiring people who look at a lot of portfolios and
decide fast, so it front-loads evidence and saves the delight for the
already-convinced:

1. **hero** — `.hero-intro` carries the positioning line, which is also the
   answer to "why hire a designer when I can use AI myself". It folds away with
   the h1 once a conversation starts. The brand marquee below it carries the
   client and employer names.
2. **work** — the proof, before the biography.
3. **journey** — the 10,700px road. It is the best thing on the page and the
   most expensive in attention, so it sits after every decision-relevant
   section rather than in front of them.

**About and Now used to sit between work and journey.** They now open and close
`about.html` instead — see below. The road deliberately stayed on the home page:
it is the thing worth scrolling for, and it is what the home page has instead of
a biography.

## Vertical rhythm

Every section carries `padding-block: var(--section-pad)` and no vertical
margin, so the gap between any two sections is always twice that token. The hero
adds 60px on top to clear the fixed nav. Change `--section-pad` in `:root` to
retune the whole page.

Horizontally every section is `max-width: 1060px` with `padding: 0 28px`, giving
one 1004px measure down the whole page. The case deck and the about panel both
used to break out wider than that and read as misaligned against everything
else; they now sit in the same column.

## Stamps

Stamps are pinned along the route on the shoulder opposite the milestone card.
One frame recipe, two fillings — `pinStamp()` in `src/app.js` does the placement and
`.photo-stamp` / `.doodle-stamp` in `src/styles.css` share every rule that matters:
white frame, dashed iris perforation, small-caps caption, tilt, soft shadow.

- `stampAt(stop, file, caption, alt, tilt, w, h, dx)` — a photograph.
- `doodleStampAt(stop, icon, caption, tilt, dx, size)` — a sprite doodle on a
  lilac panel, which gives line art the visual mass a photo has. These fill the
  gaps in the passport: countries the road crosses with no photo pinned to them
  (Malaysia, Thailand, Australia).

Both helpers take a last `deco` argument — `[[emoji, corner, colour], …]` with corner
one of `tl` `tr` `bl` `br` — which hangs emoji off the stamp's corners, overlapping
the perforation. They are set in **Noto Emoji**, a monochrome face, which is the
point: monochrome glyphs take `color`, so the marks sit in the site palette instead
of dragging in the system's glossy full-colour set. `fonts/notoemoji_subset.woff2`
is 9KB because Google Fonts was asked for only the 18 glyphs actually used
(`&text=…`); adding a new emoji means re-fetching the subset and widening the
`unicode-range` in `fonts/fonts.css`. Bump the `?v=` on the `fonts.css` link when
you do, or browsers will keep the old face.

The perforated edge is drawn on `::before`, not as the figure's own border, so the
`#wiggle` filter can wobble the ink without smearing the photograph inside it —
the filter goes on drawn marks only (edge, doodle, emoji), never on a photo.
`#wiggle` is a `feTurbulence` + `feDisplacementMap` pair. The wobble itself is
baked in and always on; the `<animate>` that re-seeds it 8x a second is what makes
the ink *boil*, and `src/app.js` starts it unless the visitor asked for reduced motion.
That re-rasterises every filtered element on each tick — roughly 25 of them — on a
page whose road already had to be tiled to stay in budget. If it ever feels heavy,
drop the `beginElement()` call at the top of `src/app.js` and the stamps keep their
hand-drawn wobble without the movement.

New stamp positions have to dodge the roadside props, which use the same free
shoulder.

Roadside scenery (palms, gum trees, bushes, pebbles, lamps, signposts, a bench,
butterflies, gulls, a balloon) is placed by `shoulder(id, x, w, h, gap, up)`, which
hangs a `d-…` sprite off the tarmac edge at world-x. It defaults to the shoulder the
nearest milestone card is *not* using — cards are 232px wide, so pass `up` yourself
only when you want a prop on the card side, and keep it under the 46px road-to-card
gap. Positions also have to dodge the photo stamps, which sit on the free shoulder.

The road is drawn as a row of ~2000px SVG tiles — one giant SVG exceeds GPU
texture limits on retina displays and blanks the page. Keep the tiling if you
restyle it.

## Music

The nav's "play the soundtrack" button lazy-loads the YouTube IFrame API and
plays an off-screen player (video `p-ZvHDaR72Q`), looping, at 45% volume. If the
API can't load (offline), the button degrades to "music unavailable".

## Dev hooks

Query params used for screenshot testing, harmless in production:
`?x=3000` sets the road's horizontal scroll, `?y=800` the page scroll,
`?hide=.hero` hides elements.

## Ask-Oshi bot

The hero is a scripted chat, not a model. Chips and the free-text input both call
`ask()` at the bottom of `src/app.js`: the hero title folds away (`.hero.chatting`),
the very first question is preceded by the `INTRO` line, the question renders as a
dark bubble, and a keyword-matched reply lands after a ~620ms typing beat. Replies
are written out a word at a time (`typeWords`; pace is `WORD_DELAY`, each word
wrapped in a `.w` span that fades and unblurs in over 0.5s) to read like a live
assistant; `prefers-reduced-motion` shows them at once. Email addresses in any
answer are turned into `mailto:` links automatically. Bot messages carry
`img/oshi-avatar.png`. The log hides its scrollbar and fades its top edge once
scrolled (`[data-scrolled]`).

Answers are the `ANSWERS` array — a regex plus text, first match wins, `FALLBACK`
when nothing hits. Edit that array to change what the bot says; no network calls
are involved, and the note under the form tells visitors it's a bot.

The "see my work" chip uses `data-scroll="#work"` instead of `data-ask`, so it
smooth-scrolls to the work section rather than replying.

## Nav routes

Three pages, plain relative links, no router — so the site still works opened
from a folder or dropped on any static host.

| From | Work | About Me | Speaking Journal |
|---|---|---|---|
| `index.html` | `#work` | `about.html` | `journal.html` |
| `about.html` | `index.html#work` | *current* | `journal.html` |
| `journal.html` | `index.html#work` | `about.html` | *current* |

The current page is marked with `aria-current="page"`, which reuses the bottom
border the nav links already keep transparent for their hover state. Contact
lives in the footer postcard on every page.

Until `about.html` existed the home page pointed "Work" and "About Me" at
`/work` and `/about` — absolute paths with nothing behind them. Both were dead
links; so was the logo's `href="/"` when opened from a folder. All three are
fixed.
