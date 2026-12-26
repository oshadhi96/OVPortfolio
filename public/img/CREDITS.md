# Stamp photo credits

All stamp photos are from Wikimedia Commons, licensed CC BY-SA 4.0.
Keep this attribution with the site (linked from the README).

- `img/stamp-srilanka.jpg` — File:Sigiriya Rock Fortress View from Pidurangala Rock.jpg (Wikimedia Commons, CC BY-SA 4.0)
- `img/stamp-singapore.jpg` — File:Merlión, Marina Bay, Singapur, 2023-08-18, DD 45-47 HDR.jpg (Wikimedia Commons, CC BY-SA 4.0)
- `img/stamp-oceanroad.jpg` — File:Princetown (AU), Port Campbell National Park, Twelve Apostles -- 2019 -- 0969.jpg (Wikimedia Commons, CC BY-SA 4.0)
- `img/stamp-perth.jpg` — File:Cottesloe Beach, May 2021 02.jpg (Wikimedia Commons, CC BY-SA 4.0)
- `img/stamp-paint-2002.webp` — supplied by Oshi: nostalgic screenshot of classic
  Windows Paint with the Bliss wallpaper (Microsoft imagery; not under the CC
  licence above — replace if stricter licensing is ever needed)
- `img/stamp-traditional-art.jpg` — supplied by Oshi: traditional Kandyan-style
  painting (watermarked JayaRoo Photography — confirm usage rights before launch)
- `img/stamp-after-23.jpg` — supplied by Oshi: personal photo (web-sized copy)
- `img/stamp-panel-21.jpg` — supplied by Oshi: on-stage panel photo (web-sized
  copy of `stamp after 21-panel-discussion.png`)

## About portrait

- `img/oshi-panel.jpg` — supplied by Oshi: crop of the same on-stage panel photo
  as `stamp-panel-21.jpg`, resized to 1100px and saved at JPEG q78.

## Case-study video (`video/`)

- `video/ifs-ai.mp4` / `video/sustainability.mp4` — supplied by Oshi: screen
  recordings of the IFS.ai developer portal and the sustainability product.
  Re-encoded from 32MB and 43MB masters with `avconvert --preset
  PresetAppleM4V480pSD` (640x480 and 640x360, ~5MB and ~4.6MB). Posters are
  first frames via `qlmanage`, saved at JPEG q72.

## Case-study stills

- `img/case-fitness.jpg` — supplied by Oshi: the fitness product across laptop,
  tablet and phone beside its European market map. Resized from 3642px to 1200px
  and saved at JPEG q80 (95KB, down from a 3.6MB PNG).
- `img/case-consultations.webp` — supplied by Oshi: the consultations app in
  someone's hand. Used as delivered; it was already a 41KB WebP.

## Speaking journal (`img/journal/`)

One image per entry on `journal.html` — event photos, title slides and session
promo cards. All of them are Oshi's own material, carried over from the
speaking page on ux-oshi.me together with the entry text.

Resized to 900px on the long edge and saved as JPEG q78 (21MB of PNGs down to
1.8MB). Two exceptions were already smaller than that and were left alone:

- `18-judging-panel-member.jpg` — 384x480
- `19-design-volunteer-i-program-st-mary-s-anglica.jpg` — 480x337

Both are the most recent entries, so they lead the log while being the two
softest files in it. Worth re-exporting from the originals if they are to hand.

Several images carry other organisations' logos and photographs of other
people — IFS, IEEE, NSBM, St Mary's, Curtin, conference panels. They are
Oshi's own records of sessions she took part in, but the people in them have
not been asked about a portfolio republication.

## Testimonial avatars (`img/testimonials/`)

Photographs of the 13 people who gave the testimonials on `about.html`, carried
over from Oshi's own site at ux-oshi.me together with their words. Ten came from
files on that site; three (Kristy Stewart, Asa Berglind, Wyomi Ranasinghe) were
embedded in its JavaScript bundle as base64 and had to be decoded out of it.

All centre-cropped to square and resized to 192px, saved at JPEG q82 — 116KB for
the set.

A fourteenth person, Champika S., has no photograph on the source site; that
card shows an initial instead.

These are identifiable photographs of real people, published here alongside
quotes attributed to them. They are already public on Oshi's own site, which is
where both the images and the words came from.

## Brand marks (`img/logos/`)

Logos of past clients and employers, used nominatively to indicate who Oshi has
worked with.

Supplied by Oshi from company sources, then prepared for the strip — white
backgrounds keyed out by flood-filling inward from the border (so whites *inside*
a mark survive, e.g. the reversed text in the Emirates NBD lockup), cropped to
the true bounding box, and resized to 96px tall:

- `img/logos/un.png` — UN emblem
- `img/logos/emirates-nbd.png` — reversed (white-on-navy) lockup
- `img/logos/wolters-kluwer.svg` — kept as vector; a `viewBox` was added
- `img/logos/ifs.png`
- `img/logos/virtusa.png`
- `img/logos/brp-systems.png` — source was a white square with heavy padding
- `img/logos/homey.png` — supplied with clean alpha; trimmed and resized only
- `img/logos/fine-shine-furniture.png` — supplied with clean alpha; trimmed and
  resized only. A two-line lockup, so it runs at `--s: 1.35` — matching the
  others on height would render its type at half their size

From Wikimedia Commons, tagged **public domain** (their shapes fall under the
threshold of originality):

- `img/logos/hsbc.svg` — File:HSBC logo (2018).svg
- `img/logos/td.svg` — File:Toronto-Dominion Bank logo.svg (a `viewBox` was added;
  it shipped with `width`/`height` only, which CSS sizing cannot scale from)
- `img/logos/multiplex.svg` — File:Multiplex (company) logo.svg
- `img/logos/gic.svg` — File:Gic-logo.svg

Still set as a wordmark, pending a file: **HiAcuity**.

IFS, Virtusa and Rootcode were dropped from the strip; `img/logos/ifs.png` and
`img/logos/virtusa.png` are kept but unreferenced.

### Before launch

Public domain covers **copyright only** — every mark here is an active
trademark. Using them to state a truthful working relationship is ordinary
nominative use, but several of these companies publish brand guidelines
restricting third-party display.

The **UN emblem** carries a restriction beyond trademark: its use is governed by
UN General Assembly Resolution 92(I) and Article 6ter of the Paris Convention,
and normally requires prior authorisation from the UN. It is included here at
Oshi's direction; confirm the position before launch.
