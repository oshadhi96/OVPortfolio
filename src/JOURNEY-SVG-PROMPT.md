# Prompt — “Design a detailed SVG journey road map”

Copy everything below the line into a design/codegen tool (Claude, Figma Make,
an illustrator brief, etc.). It carries the full 28-stop journey, the road
geometry, the palette, and the output rules the current page already follows.

---

## Role

You are an illustrator-engineer. Produce a **single hand-doodled SVG road map**
that tells one person's life journey — Sri Lanka to Perth — as a winding road
you travel left → right, with a numbered milestone card at every stop.

## The deliverable

- One SVG, coordinate space **11680 × 620** (world units = px at 1×).
  Landscape, read horizontally; the viewer scrolls sideways.
- Everything vector: no rasterised text, no external fonts baked as images.
- Stroke-based doodle language — imperfect, hand-drawn line quality, not flat
  corporate iconography. Think ballpoint sketch redrawn cleanly.
- **Do not emit one monolithic SVG larger than ~2000px wide per element** if
  this is going into a browser: split the road into ~2000px-wide tiles laid
  side by side. A single 11680px-wide SVG blows past GPU texture limits on 2×
  retina displays and the whole frame stops painting.

## Art direction

| Token | Value | Use |
|---|---|---|
| paper | `#FBFAF8` | background, near-white warm paper |
| ink | `#332D45` | titles, primary line work |
| ink-soft | `#6E677F` | captions, secondary strokes |
| iris | `#6D4AFF` | accent, road centre line, numbers |
| iris-deep | `#4B32C3` | hover / emphasis |
| lilac | `#EDE8FC` | road tarmac fill |
| lilac-edge | `#DCD3F7` | road soft outer edge |
| sun | `#FFC838` | sun, highlights |
| green | `#2FB463` | grass, foliage |

Type: display = **Bricolage Grotesque**, body = **Instrument Sans**,
handwritten annotations = **Caveat**.

Airy, generous whitespace, low-saturation background with the iris accent
carrying all the energy.

## Road geometry

The centreline is a lazy sine with a hand wobble:

```
H   = 620            // world height
MID = 310            // H / 2
SEG = 380            // px between stops
PAD = 520            // lead-in / lead-out before stop 1 and after stop 28
W   = PAD*2 + 28*SEG = 11680

roadY(x) = MID + 80 * sin( (x * 2π) / (SEG * 2.6) ) + 5 * sin(x / 53)
```

Draw the road as three stacked strokes on that same path:

1. soft edge — `#DCD3F7`, width **52**, round caps
2. tarmac — `#EDE8FC`, width **44**, round caps
3. centre line — `#6D4AFF`, width **3**, dash `16 14`

Stop *n* sits at `x = PAD + (n-1)*SEG + SEG/2`. Its card hangs **below** the
road when `roadY(x) <= MID` (road is riding high) and **above** it otherwise,
with a 46px gap from the tarmac. Alternating sides is what makes the map read
as a walk rather than a timeline.

## Milestone card

Each stop is one card containing, in order:

- up to **three doodle icons** side by side, drawn in line style
- a two-digit **number** (`01` … `28`) in iris
- a **title** in display type
- a **tag** line in soft ink, lowercase, conversational

Rotate the accent hue slightly per card in a 4-step cycle so the row of cards
shimmers instead of marching.

## The 28 stages

| # | x | road y | card side | Title | Tag | Doodle icons |
|---|---|---|---|---|---|---|
| 01 | 710 | 235 | below | Born in Sri Lanka | island · tea · Sigiriya | island outline, teacup, Sigiriya rock |
| 02 | 1090 | 363 | above | Went to Musaeus College | school days | pencil, stacked books |
| 03 | 1470 | 319 | above | Bathroom singing | BnS · Umaria · Ed Sheeran on repeat | showerhead, cassette tape, guitar |
| 04 | 1850 | 251 | below | First desktop computer | 2002 | CRT desktop |
| 05 | 2230 | 385 | above | Painting patterns | traditional Sri Lankan art era | paint palette, lotus, sesath (ceremonial fan) |
| 06 | 2610 | 244 | below | Singapore | first stamp in the passport | Merlion |
| 07 | 2990 | 323 | above | Malaysia | twin towers, big dreams | Petronas twin towers |
| 08 | 3370 | 356 | above | Thailand | temples & tuk-tuks | Thai temple |
| 09 | 3750 | 238 | below | Secretary, ICT Society | first leadership gig | clipboard |
| 10 | 4130 | 385 | above | Social Workers’ Club | active committee member | clasped hands |
| 11 | 4510 | 277 | below | Edexcel London A/Ls | commerce | rolled scroll |
| 12 | 4890 | 280 | below | Industrial Trainee, Virtusa | 2017 · global IT consulting | briefcase |
| 13 | 5270 | 375 | above | Started freelancing | first clients! | laptop |
| 14 | 5650 | 231 | below | BSc. Business Information Technology | degree unlocked | graduation cap |
| 15 | 6030 | 361 | above | Associate UI/UX Designer, Rootcode | 2019 · startup design agency | pen tool |
| 16 | 6410 | 321 | above | Travel photography | @travel.with.creativity (links out to Instagram) | camera |
| 17 | 6790 | 256 | below | UI/UX Designer, Rootcode | 2020 | wireframe |
| 18 | 7170 | 389 | above | Awards! | a few shiny things | trophy |
| 19 | 7550 | 243 | below | Independent Contractor, HiAcuity | 2021 · Australia | Sydney Opera House |
| 20 | 7930 | 319 | above | UX Designer, IFS | 2022 · global enterprise | gears |
| 21 | 8310 | 351 | above | First speaking session | 2022 · university undergrads | microphone |
| 22 | 8690 | 236 | below | Senior UX Designer, IFS | 2023 | rocket |
| 23 | 9070 | 387 | above | Grad Cert, Digital Product Design | RMIT University · online | open book |
| 24 | 9450 | 282 | below | Trip to Melbourne | 2024 | Melbourne tram |
| 25 | 9830 | 284 | below | First talk abroad — on AI | 2024 · Melbourne | microphone + AI spark |
| 26 | 10210 | 375 | above | Career break in Perth | 2026 · breathing in WA | beach umbrella |
| 27 | 10590 | 227 | below | Senior Product Designer, Homey | 2026 | house |
| 28 | 10970 | 357 | above | Studies continue at RMIT | now · open for consulting | books + laptop |

Narrative arc to honour visually: **island childhood (01–05) → first passport
stamps across Asia (06–08) → student leadership and study (09–11, 14) → the
design career compounding (12–13, 15, 17, 20, 22) → creative life running
alongside it (03, 05, 16, 18) → the move south to Australia (19, 24–25) →
landing and re-starting in Perth (26–28).** The road should feel like it warms
up and opens out as it heads right.

## Photo postage stamps

Seven photos pinned along the route as tilted postage stamps — white frame,
perforated edge, caption in small caps underneath. Each sits on the **opposite
side of the road from its card**, hugging the tarmac edge so it never overlaps.

| After stop | Caption | Image | Tilt |
|---|---|---|---|
| 01 | SRI LANKA | Sigiriya rock fortress above green jungle | −4° |
| 04 | UNTITLED · PAINT | Windows Paint with the Bliss green-hill wallpaper | +3° |
| 05 | KANDYAN ART | traditional painting: decorated elephant and keeper under a lotus sun | −3° |
| 06 | SINGAPORE | the Merlion fountain at Marina Bay | +3° |
| 21 | ON STAGE · 2022 | seated on stage among fellow panelists | −2° |
| 23 | MEANWHILE · OUTDOORS | blue cap and sunglasses on a sunny bushland trail | +2° |
| 24 | GREAT OCEAN RD | the Twelve Apostles sea stacks | −3° |
| 26 | PERTH · WA | Cottesloe Beach, Western Australia | +4° |

## Roadside decorations

- a **sun** top-left of the whole map (≈ x 150, y 46, 74×74)
- a **“start” signpost** just before stop 01, planted beside the road
- **grass tufts and flower clumps** — 16 of them, spaced across the full width,
  alternating above and below the road, hugging the shoulder
- **clouds** drifting along the top edge at roughly x 1700, 4200, 6100, 8600, 10900
- a **kangaroo crossing sign** where the road enters Australia (at stop 19)
- a **finish flag** past stop 28, with a handwritten **“to be continued…”**
  in Caveat trailing off the end of the road

## Output rules

1. Semantic and accessible: the stops are an ordered list (`<ol>`/`<li>` or
   `role="list"`), each with its number and title readable to a screen reader.
   Decorations and the road itself are `aria-hidden="true"`.
2. Icons defined once as `<symbol id="i-…">` in a sprite, instanced with
   `<use href="#i-…">` — never duplicated inline 28 times.
3. No text as paths; keep it selectable.
4. Respect `prefers-reduced-motion` for any reveal or drift animation.
5. Everything self-contained — no external assets except the eight photos.

## If you are asked for variants

Keep the geometry formula, the palette, and the 28 stages fixed. Vary only the
doodle language, the card shape, and the decoration set — the map has to stay
recognisably the same journey.
