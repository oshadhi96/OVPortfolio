/* Oshi Vanodhya — home page
   Generates the doodle road + 25 journey stops, horizontal scroll,
   trip meter, reveals, and the soundtrack toggle. */

(() => {
  "use strict";

  /* ── journey data ─────────────────────────── */
  /* `year` is never shown — it only sets how far apart two stops sit, so the
     road breathes with real time instead of ticking like a metronome. Years
     taken from the tag where the tag states one; the rest are approximate and
     safe to correct — nothing but spacing moves. The list stays in Oshi's
     narrative order, so a year that steps backwards just means "no gap". */
  const STOPS = [
    { year: 1997, icons: ["lanka", "tea", "sigiriya"],      title: "Born in Sri Lanka", hero: true,                    tag: "island · tea · Sigiriya" },
    { year: 2001, icons: ["pencil", "books"],               title: "Went to Musaeus College",              tag: "school days" },
    { year: 2002, icons: ["shower", "cassette", "guitar"],  title: "Bathroom singing",                     tag: "BnS · Umaria · Ed Sheeran on repeat" },
    { year: 2002, icons: ["desktop"],                       title: "First desktop computer",               tag: "2002" },
    { year: 2006, icons: ["paint", "lotus", "sesath"],      title: "Painting patterns",                    tag: "traditional Sri Lankan art era" },
    { year: 2010, icons: ["merlion"],                       title: "Singapore",                            tag: "first stamp in the passport" },
    { year: 2011, icons: ["towers"],                        title: "Malaysia",                             tag: "twin towers, big dreams" },
    { year: 2012, icons: ["temple"],                        title: "Thailand",                             tag: "temples & tuk-tuks" },
    { year: 2014, icons: ["clipboard"],                     title: "Secretary, ICT Society",               tag: "first leadership gig" },
    { year: 2015, icons: ["hands"],                         title: "Social Workers’ Club",                 tag: "active committee member" },
    { year: 2016, icons: ["scroll"],                        title: "Edexcel London A/Ls",                  tag: "commerce" },
    { year: 2017, icons: ["briefcase"],                     title: "Industrial Trainee, Virtusa", hero: true,          tag: "2017 · global IT consulting" },
    { year: 2018, icons: ["laptop"],                        title: "Started freelancing",                  tag: "first clients!" },
    { year: 2019, icons: ["gradcap"],                       title: "BSc. Business Information Technology", tag: "degree unlocked" },
    { year: 2019, icons: ["pentool"],                       title: "Associate UI/UX Designer, Rootcode", hero: true,   tag: "2019 · startup design agency" },
    { year: 2019, icons: ["camera"],                        title: "Travel photography",                   tag: "@travel.with.creativity",
      href: "https://www.instagram.com/travel.with.creativity/" },
    { year: 2020, icons: ["wireframe"],                     title: "UI/UX Designer, Rootcode",             tag: "2020" },
    { year: 2020, icons: ["trophy"],                        title: "Awards!",                              tag: "a few shiny things" },
    { year: 2021, icons: ["opera"],                         title: "Independent Contractor, HiAcuity", hero: true,     tag: "2021 · Australia" },
    { year: 2022, icons: ["gears"],                         title: "UX Designer, IFS",                     tag: "2022 · global enterprise" },
    { year: 2022, icons: ["mic"],                           title: "First speaking session",               tag: "2022 · university undergrads" },
    { year: 2023, icons: ["rocket"],                        title: "Senior UX Designer, IFS", hero: true,              tag: "2023" },
    { year: 2023, icons: ["book"],                          title: "Grad Cert, Digital Product Design",    tag: "RMIT University · online" },
    { year: 2024, icons: ["tram"],                          title: "Trip to Melbourne",                    tag: "2024" },
    { year: 2024, icons: ["micai"],                         title: "First talk abroad — on AI",            tag: "2024 · Melbourne" },
    { year: 2026, icons: ["beach"],                         title: "Career break in Perth",                tag: "2026 · breathing in WA" },
    { year: 2026, icons: ["home"],                          title: "Senior Product Designer, Homey", hero: true,       tag: "2026" },
    { year: 2026, icons: ["books", "laptop"],               title: "Studies continue at RMIT",             tag: "now · open for consulting" },
  ];

  const N = STOPS.length;
  const SEG = 380;          // nominal stop pitch — the keyboard step, and the
                            // unit the decoration x-positions below are tuned in
  const PAD = 520;          // road lead-in / lead-out
  const H = 600;            // world height
  const MID = H / 2;
  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ── where each stop sits ─────────────────────
     Equal spacing made 28 years tick past like a metronome. The gap now grows
     with the years between two stops, but only by a damped amount: linear time
     would fling 1997→2010 halfway across the world and then stack a dozen
     2019-26 stops on top of each other. sqrt keeps a long gap visibly long and
     a same-year pair visibly tight, inside a range the layout can hold — a card
     is 232px wide, so GAP_MIN never lets two neighbours touch. */
  /* GAP_MIN keeps same-side neighbours from touching (a minor card is 186px
     wide, a hero 240px). Everything else that wants roadside room — props,
     year marks — goes through the measuring pass further down, which drops
     whatever the tightened spacing leaves no room for. */
  const GAP_MIN = 280, GAP_MAX = 480, GAP_PER_YEAR = 95;
  const gapAfter = (i) => {
    const dy = Math.max(0, STOPS[i + 1].year - STOPS[i].year);
    return Math.min(GAP_MAX, GAP_MIN + GAP_PER_YEAR * Math.sqrt(dy));
  };
  const X = [PAD];
  for (let i = 0; i < N - 1; i++) X.push(X[i] + gapAfter(i));
  const W = X[N - 1] + PAD;

  /* Road centreline. Two sines of unrelated wavelength instead of one, so the
     curve never repeats a shape the eye can predict — a single sine is exactly
     what reads as a diagram. The third term is the pen hand. */
  const roadY = (x) =>
    MID
    + 64 * Math.sin((x * 2 * Math.PI) / 1850)
    + 26 * Math.sin((x * 2 * Math.PI) / 790 + 1.1)
    + 4 * Math.sin(x / 53);

  /* Half-width of the drawn road. It used to be a 52px lilac band; it is now a
     single ink line, and everything that clears the road — cards, stamps,
     shoulder props — measures its gap from here. */
  const ROAD_R = 5;

  /* the ink boil. The wobble itself is baked into #wiggle and always on;
     only the re-seeding is motion, so this is all that reduced-motion drops. */
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.querySelectorAll("#wiggle animate").forEach((a) => a.beginElement());

  const world = document.getElementById("world");
  const scroller = document.getElementById("scroller");
  if (!world || !scroller) return;     /* not the home page — nothing to draw */

  /* The road is the heaviest thing on the page: six tiled SVGs whose paths are
     sampled every 24px, 28 cards, 11 stamps, the props and the year marks —
     roughly 450 nodes, none of which are anywhere near the first screen.
     Building them during load costs layout time nobody sees. So the whole
     build waits until the section is within a couple of screens, which on a
     normal read is long before it matters and never at all for a visitor who
     turns back at the hero.

     Everything below is unchanged; it just runs later. */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries, obs) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      build();
    }, { rootMargin: "150% 0px" });
    io.observe(scroller);
  } else {
    build();
  }

  function build() {
  /* The road is a map drawn at desktop scale: a 232px card and a 150px stamp
     swallow a phone screen. CSS owns the zoom (--road-scale on .road-world),
     which keeps the composition identical and simply renders it smaller;
     these two custom properties are what it scales. */
  world.style.setProperty("--world-w", W + "px");
  world.style.setProperty("--world-h", H + "px");

  /* Screen pixels and world pixels are no longer the same unit. Measured from
     what the browser actually rendered rather than read off --road-scale: a
     browser without `zoom` support ignores the property entirely, and trusting
     the declared value there would skew the ink-on point and the marker by the
     scale factor. Cached, and refreshed when the viewport changes. */
  let roadScale = 1;
  const readRoadScale = () => {
    const shown = world.getBoundingClientRect().width;
    roadScale = shown > 0 ? shown / W : 1;
  };
  readRoadScale();
  addEventListener("resize", readRoadScale, { passive: true });

  /* ── chapters ─────────────────────────────────
     Four ghosted names across the sky. They give 28 stops a structure the eye
     can rest on — the single biggest reason the stripped-back line read as
     plain — and they cost no ink: just the hand font, huge and nearly paper-
     coloured. Appended before the road tiles so everything paints over them. */
  [
    [0, 4, "the island years"],
    [5, 7, "first stamps"],
    [8, 17, "the craft years"],
    [18, 27, "Australia"],
  ].forEach(([a, b, label]) => {
    const el = document.createElement("span");
    el.className = "chapter-ghost";
    el.textContent = label;
    el.style.left = ((X[a] + X[b]) / 2) + "px";
    el.setAttribute("aria-hidden", "true");
    world.appendChild(el);
  });

  /* ── the road, tiled ──────────────────────────
     One giant SVG would exceed GPU texture limits on 2x displays
     (the whole frame stops painting), so the road is drawn as a
     row of ~2000px SVG tiles, each with its own slice of the path. */
  /* ── the ground ───────────────────────────────
     What made the old section read as a slide-deck roadmap was the tarmac;
     what made the stripped version read as plain was the bare paper. So the
     ink line is now the top edge of land: a soft wash fills everything below
     it, and its colour drifts with the journey — leaf-green around Sri Lanka,
     drying to sand by the time the line reaches Western Australia. A fainter
     lilac ridge behind gives the land depth without adding any ink. */
  /* One flat plane under the line — geometric, but in the site's own
     lilac-tinted paper so the section stays purple like everything else. */
  const PALETTE = [[0, [242, 239, 250]], [1, [242, 239, 250]]];
  const colAt = (t) => {
    let a = PALETTE[0], b = PALETTE[PALETTE.length - 1];
    for (let i = 0; i < PALETTE.length - 1; i++)
      if (t >= PALETTE[i][0] && t <= PALETTE[i + 1][0]) { a = PALETTE[i]; b = PALETTE[i + 1]; }
    const k = (t - a[0]) / (b[0] - a[0] || 1);
    return "rgb(" + a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k)).join(",") + ")";
  };
  const ridgeY = (x) =>
    MID - 96 + 50 * Math.sin(x / 1500 + 2.1) + 18 * Math.sin(x / 640);

  const TILE = 2000;
  /* Each tile registers its "inked" overlay here with an x → arc-length map,
     so scrolling can draw the travelled stretch of road tile by tile. */
  const trace = [];
  const roadLayer = document.createDocumentFragment();
  for (let x0 = 0; x0 < W; x0 += TILE) {
    const x1 = Math.min(W, x0 + TILE);
    const svg = document.createElementNS(SVG_NS, "svg");
    const tw = x1 - x0;
    svg.setAttribute("class", "road");
    svg.setAttribute("width", tw);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${tw} ${H}`);
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = `position:absolute;top:0;left:${x0}px`;

    // sample a little past both edges so strokes join seamlessly; keep a
    // cumulative arc-length table so the ink-on effect can stop exactly at
    // the traveller's x even though the path is curved
    const pts = [];
    let d = "", cum = 0, px = 0, py = 0;
    for (let x = x0 - 48; x <= x1 + 48; x += 24) {
      const lx = x - x0, ly = roadY(x);
      if (!d) d = `M ${lx.toFixed(1)} ${ly.toFixed(1)}`;
      else { cum += Math.hypot(lx - px, ly - py); d += ` L ${lx.toFixed(1)} ${ly.toFixed(1)}`; }
      pts.push([x, cum]);
      px = lx; py = ly;
    }
    let dr = `M ${(-48).toFixed(1)} ${ridgeY(x0 - 48).toFixed(1)}`;
    for (let x = x0 - 24; x <= x1 + 48; x += 24)
      dr += ` L ${(x - x0).toFixed(1)} ${ridgeY(x).toFixed(1)}`;

    /* each tile owns a slice of one continuous horizontal gradient, so the
       land changes colour over 12,000px with no visible seams */
    const gid = `ground-${x0}`;
    const defs = document.createElementNS(SVG_NS, "defs");
    const grad = document.createElementNS(SVG_NS, "linearGradient");
    grad.setAttribute("id", gid);
    [[0, colAt(x0 / W)], [1, colAt(x1 / W)]].forEach(([o, c]) => {
      const s = document.createElementNS(SVG_NS, "stop");
      s.setAttribute("offset", o);
      s.setAttribute("stop-color", c);
      grad.appendChild(s);
    });
    defs.appendChild(grad);
    svg.appendChild(defs);

    const ground = (dd, fill) => {
      const p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", `${dd} L ${tw + 48} ${H + 8} L -48 ${H + 8} Z`);
      p.setAttribute("fill", fill);
      return p;
    };

    /* One line, not a road. The lilac tarmac with a dashed centre stripe was
       the thing that read as a slide-deck roadmap; what is left is the same
       ink the doodles are drawn in. The faint wider stroke underneath is not a
       second road — it is the ghost of a pencil line under the pen, and it is
       what keeps a 2.5px stroke from looking thin and mean at this scale. */
    const pathOf = (dd, stroke, width, opacity) => {
      const p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", dd);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", stroke);
      p.setAttribute("stroke-width", width);
      p.setAttribute("stroke-linecap", "round");
      if (opacity) p.setAttribute("opacity", opacity);
      return p;
    };
    svg.append(
      ground(d, `url(#${gid})`)    // the land itself — one flat plane
    );
    /* The road ahead is a dotted route, like an itinerary on a map; the road
       behind inks in solid as you travel. The solid stroke is revealed with
       the classic dash-offset draw-on, driven from the scroll handler. */
    const plan = pathOf(d, "#6D4AFF", 3, .3);
    plan.setAttribute("stroke-dasharray", "0.5 11");
    const inked = pathOf(d, "#6D4AFF", 3.5);
    inked.setAttribute("stroke-dasharray", `${cum} ${cum}`);
    inked.style.strokeDashoffset = cum;
    svg.append(plan, inked);
    trace.push({ el: inked, pts, L: cum });
    roadLayer.appendChild(svg);
  }
  world.appendChild(roadLayer);

  /* decorations: each one is its own small positioned svg */
  const deco = (id, x, y, w, h) => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "prop");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = `position:absolute;left:${x}px;top:${y}px;overflow:visible`;
    const u = document.createElementNS(SVG_NS, "use");
    u.setAttribute("href", "#" + id);
    u.setAttribute("width", w);
    u.setAttribute("height", h);
    svg.appendChild(u);
    world.appendChild(svg);
  };

  const gapMid = (i) => (X[i] + X[i + 1]) / 2;
  const cardBelow = (i) => roadY(X[i]) <= MID;   // card hangs under the line here

  /* postage stamps pinned along the route (opposite side of the card).
     One frame recipe — .photo-stamp / .doodle-stamp only differ in what
     sits inside; the styling lives together in styles.css. */
  const stampX = (stopNo, dx) => X[stopNo - 1] + dx;

  /* small drawn icons hung off the stamp corners — [symbol, corner, colour],
     corner one of tl / tr / bl / br. Same sprite as everything else, so they
     wiggle and weigh the same as the stop icons. */
  const marksLayer = (marks = []) => !marks.length ? "" :
    `<span class="stamp-icons" aria-hidden="true">${marks
      .map(([ic, at, c]) => `<i class="${at}" style="color:${c}"><svg viewBox="0 0 24 24"><use href="#i-${ic}"/></svg></i>`).join("")}</span>`;

  const pinStamp = (kind, stopNo, x, tilt, total, wd, inner) => {
    /* Keep the stamp inside its own gap. The dx offsets were tuned for the
       old fixed 380px pitch; with time-based spacing the next stop can sit
       much closer, so the x is clamped to clear the next card (worst case a
       240px hero, half of which is 120) rather than trusting the offset. */
    const nx = stopNo < N ? X[stopNo] : W - PAD + 300;
    x = Math.max(X[stopNo - 1] + 40, Math.min(x, nx - 126 - wd));
    /* The card hangs below the line here → the stamp goes up top, and vice
       versa. The side has to be read off the *stop*, not off the line under
       the stamp: near a crest the line crosses the midline between stop and
       stamp and the two disagree — which is how a stamp once landed on its
       own card. */
    const y = cardBelow(stopNo - 1)
      ? Math.max(6, roadY(x) - ROAD_R - 16 - total)
      : Math.min(H - total - 6, roadY(x) + ROAD_R + 16);
    const el = document.createElement("figure");
    el.className = kind;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.transform = `rotate(${tilt}deg)`;
    el.innerHTML = inner;
    world.appendChild(el);
  };

  const stampAt = (stopNo, img, caption, alt, tilt, w = 150, h = 110, dx = 150, marks) =>
    pinStamp("photo-stamp", stopNo, stampX(stopNo, dx), tilt, h + 46, w + 18, `
      <img src="public/img/${img}" alt="${alt}" width="${w}" height="${h}" loading="lazy">
      <figcaption>${caption}</figcaption>${marksLayer(marks)}`);

  /* doodle stamps fill the gaps in the passport — countries the road crosses
     that no photograph is pinned to. The figcaption carries the meaning, so
     the drawing itself is hidden from screen readers. */
  const doodleStampAt = (stopNo, icon, caption, tilt, dx = 150, s = 88, marks) =>
    pinStamp("doodle-stamp", stopNo, stampX(stopNo, dx), tilt, s + 46, s + 18, `
      <svg viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><use href="#i-${icon}"/></svg>
      <figcaption>${caption}</figcaption>${marksLayer(marks)}`);
  stampAt(1, "stamp-srilanka.jpg", "SRI LANKA",
    "Sigiriya rock fortress rising above green jungle", -4, 150, 110, 150,
    [["palmtree","tl","#2FB463"],["sun","br","#E8A93C"]]);
  stampAt(4, "stamp-paint-2002.webp", "UNTITLED · PAINT",
    "Classic Windows Paint showing the Bliss green-hill wallpaper", 3, 132, 124, 150,
    [["paint","tr","#FF7A59"],["micai","bl","#E8A93C"]]);
  stampAt(5, "stamp-traditional-art.jpg", "KANDYAN ART",
    "Traditional Sri Lankan painting of a decorated elephant and its keeper under a lotus sun", -3, 118, 150, 95,
    [["lotus","tl","#FF7A59"],["micai","br","#E8A93C"]]);
  stampAt(6, "stamp-singapore.jpg", "SINGAPORE",
    "The Merlion fountain at Marina Bay, Singapore", 3, 150, 110, 150,
    [["merlion","tr","#6D4AFF"],["beach","bl","#2EC4B6"]]);
  stampAt(21, "stamp-panel-21.jpg", "ON STAGE · 2022",
    "Oshi seated on stage among fellow panelists during a discussion", -2, 118, 150, 95,
    [["mic","tl","#6D4AFF"],["star","br","#E8A93C"]]);
  stampAt(23, "stamp-after-23.jpg", "MEANWHILE · OUTDOORS",
    "Oshi smiling in a blue cap and sunglasses on a sunny bushland trail", 2, 118, 150, 100,
    [["trees","tr","#2FB463"],["sun","bl","#E8A93C"]]);
  stampAt(24, "stamp-oceanroad.jpg", "GREAT OCEAN RD",
    "The Twelve Apostles sea stacks on the Great Ocean Road", -3, 150, 110, 150,
    [["beach","tl","#2EC4B6"],["camera","br","#6D4AFF"]]);
  stampAt(26, "stamp-perth.jpg", "PERTH · WA",
    "Cottesloe Beach in Perth, Western Australia", 4, 150, 110, 150,
    [["sun","tr","#E8A93C"],["beach","bl","#2EC4B6"]]);

  doodleStampAt(7, "towers", "MALAYSIA", 3, 150, 88,
    [["star","tl","#E8A93C"],["planeland","br","#6D4AFF"]]);
  doodleStampAt(8, "temple", "THAILAND", -3, 150, 88,
    [["lotus","tr","#FF7A59"],["sun","bl","#E8A93C"]]);
  doodleStampAt(19, "opera", "AUSTRALIA · 2021", 2, 150, 88,
    [["sun","tl","#E8A93C"],["beach","br","#2EC4B6"]]);

  deco("d-flag", W - PAD + 170, roadY(W - PAD + 170) - 90, 96, 96);

  const tbc = document.createElement("p");
  tbc.className = "tbc";
  tbc.textContent = "to be continued…";
  tbc.style.left = (W - PAD + 150) + "px";
  tbc.style.top = (roadY(W - PAD + 150) + 40) + "px";

  /* ── milestone stops ──────────────────────── */
  const list = document.createElement("ol");
  list.style.cssText = "position:absolute;inset:0;margin:0;padding:0";
  const GAP = 34;           // line-to-card gap
  const frag = document.createDocumentFragment();
  const dotEls = [];   // [element, world x] — flipped to .passed once travelled

  STOPS.forEach((s, i) => {
    const x = X[i];
    const y = roadY(x);
    const below = y <= MID;   // road is high → card sits below, and vice versa

    const li = document.createElement("li");
    li.className = `stop ${below ? "below" : "above"} hue${i % 4}${s.hero ? " is-hero" : ""}`;
    li.style.left = x + "px";
    if (below) li.style.top = (y + GAP) + "px";
    else li.style.bottom = (H - y + GAP) + "px";
    const inner = `
      <span class="icons" aria-hidden="true">${s.icons.map((ic) =>
        `<svg><use href="#i-${ic}"/></svg>`).join("")}</span>
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <h3>${s.title}</h3>
      <p class="tag">${s.tag}</p>`;
    li.innerHTML = s.href
      ? `<a href="${s.href}" target="_blank" rel="noopener noreferrer"
           aria-label="${s.title} — ${s.tag} (opens in a new tab)">${inner}</a>`
      : inner;

    const dot = document.createElement("span");
    dot.className = "road-dot";
    dot.style.left = x + "px";
    dot.style.top = y + "px";
    dotEls.push([dot, x]);

    const conn = document.createElement("span");
    conn.className = "connector";
    conn.style.left = x + "px";
    conn.style.top = (below ? y + 10 : y - GAP + 6) + "px";
    conn.style.height = (GAP - 16) + "px";

    frag.append(dot, conn, li);
  });
  list.appendChild(frag);
  list.appendChild(tbc);
  world.appendChild(list);

  /* ── scenery & year marks ─────────────────────
     Placed last, and only into space that is provably empty.

     Earlier versions picked positions by hand and then re-picked them every
     time a stop moved — widen one gap and a palm lands on a postcard. So this
     pass measures what is already on the road (cards and stamps, the two
     things a visitor came to read) and refuses to put anything on top of them.
     A prop that cannot find room is dropped rather than drawn: a missing palm
     is invisible, a palm across a photograph is not. */

  const pad = (r, m) => ({ l: r.l - m, r: r.r + m, t: r.t - m, b: r.b + m });

  /* Card and stamp boxes, derived from the geometry rather than read back with
     getBoundingClientRect — the cards are mid-fade at this point and carry a
     transform, so their measured rects are not where they settle. offsetHeight
     is transform-independent, which is the part that cannot be predicted. */
  const taken = [];
  world.querySelectorAll(".stop").forEach((el, i) => {
    const y = roadY(X[i]), h = el.offsetHeight, hw = el.offsetWidth / 2;
    const t = cardBelow(i) ? y + GAP : y - GAP - h;
    taken.push({ l: X[i] - hw, r: X[i] + hw, t, b: t + h });
  });
  world.querySelectorAll(".photo-stamp, .doodle-stamp").forEach((el) => {
    const l = parseFloat(el.style.left), t = parseFloat(el.style.top);
    // the tilt and the corner emoji both overhang the frame
    taken.push(pad({ l, r: l + el.offsetWidth, t, b: t + el.offsetHeight }, 18));
  });

  const free = (r) => !taken.some((o) =>
    r.l < o.r && o.l < r.r && r.t < o.b && o.t < r.b);

  /* props stand on the shoulder the neighbouring card left free */
  const shoulder = (id, i, w, h, gap = 10) => {
    const x = gapMid(i), y = roadY(x);
    /* An up-side prop stands ON the line — its base sinks 6px past it, like a
       tree on a ridge. The old road was a 52px band, so hovering 15px above
       its centreline still landed on tarmac; above a 2.5px line the same
       offset left every tree floating in mid-air. */
    const t = cardBelow(i) ? y - h + 6 : y + ROAD_R + gap;
    const box = { l: x - w / 2, r: x + w / 2, t, b: t + h };
    if (!free(box)) return false;
    taken.push(box);
    deco(id, x - w / 2, t, w, h);
    return true;
  };

  /* Try each candidate gap in turn and stop at the first that has room, so the
     planting thins out where the road is busy instead of disappearing. */
  const plant = (id, gaps, w, h, want) => {
    let placed = 0;
    for (const i of gaps) {
      if (placed >= want) break;
      if (shoulder(id, i, w, h)) placed++;
    }
    if (placed < want) console.warn(`[journey] only ${placed}/${want} ${id} found room`);
  };

  // poles planted on the line (symbol is 120 tall; foot 6px past the ink)
  deco("d-sign-start", PAD - 230, roadY(PAD - 230) - 114, 96, 120);
  // palms while the road is still in Sri Lanka, gums once it reaches Australia
  plant("d-palm", [1, 9, 12, 15, 8, 10, 11], 72, 72, 3);
  plant("d-gum", [19, 24, 21, 26, 22], 72, 72, 3);
  // kangaroo sign where the road arrives in Australia (stop 19, HiAcuity)
  shoulder("d-roo", 17, 84, 84, 6);

  /* Year marks. The gaps are proportional to time now, which is only worth
     doing if a visitor can see it — without these the spacing reads as
     arbitrary. One goes at the midpoint of the gap before the first stop of
     each new year, on the card side of the line where the 34px channel is
     otherwise empty. Any that cannot clear a card or stamp is dropped. */
  const shortYear = (y) => "\u2019" + String(y).slice(2);
  const yearMark = (x, label, down) => {
    const y = roadY(x);
    // measured from the rendered marks: ~24 wide, ~19 tall including the tick
    if (!free({ l: x - 14, r: x + 14, t: down ? y : y - 19, b: down ? y + 19 : y })) return;
    const el = document.createElement("span");
    el.className = "year-mark" + (down ? " down" : "");
    el.textContent = label;
    el.style.left = x + "px";
    el.style.top = (y + (down ? ROAD_R : -ROAD_R)) + "px";
    el.setAttribute("aria-hidden", "true");
    world.appendChild(el);
  };

  yearMark(PAD - 96, shortYear(STOPS[0].year), !cardBelow(0));
  for (let i = 1; i < N; i++)
    if (STOPS[i].year > STOPS[i - 1].year)
      yearMark(gapMid(i - 1), shortYear(STOPS[i].year), cardBelow(i - 1));

  /* the pen tip: a marker that rides the road at the ink-on point */
  const marker = document.createElement("span");
  marker.className = "road-marker";
  marker.setAttribute("aria-hidden", "true");
  world.appendChild(marker);

  /* dev hook: /?x=3000&y=800 jumps the road / page for screenshots */
  const q = new URLSearchParams(location.search);
  if (q.has("hide")) q.get("hide").split(",").forEach((sel) =>
    document.querySelectorAll(sel).forEach((el) => { el.style.display = "none"; }));
  if (q.has("x")) scroller.scrollLeft = +q.get("x");
  if (q.has("y")) setTimeout(() => window.scrollTo({ top: +q.get("y"), behavior: "instant" }), 50);

  /* ── reveal on scroll ─────────────────────── */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)),
    { root: scroller, threshold: 0.25 }
  );
  world.querySelectorAll(".stop").forEach((el) => io.observe(el));

  /* ── wheel → horizontal ───────────────────── */
  // The road's crest: its highest point in the world. Vertical scrolling only
  // converts to road travel once the page has brought this crest into view —
  // before that (e.g. hovering the stamps while the section is still low),
  // the page keeps scrolling normally.
  let crest = Infinity;
  for (let x = 0; x <= W; x += 40) crest = Math.min(crest, roadY(x));
  crest -= 26; // top edge of the road band

  scroller.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // native horizontal
    const crestOnScreen = scroller.getBoundingClientRect().top + crest * roadScale;
    if (crestOnScreen > window.innerHeight * 0.55) return; // road not in place yet
    const max = scroller.scrollWidth - scroller.clientWidth;
    const atStart = scroller.scrollLeft <= 0 && e.deltaY < 0;
    const atEnd = scroller.scrollLeft >= max - 1 && e.deltaY > 0;
    if (atStart || atEnd) return; // let the page keep scrolling
    e.preventDefault();
    scroller.scrollLeft += e.deltaY;
  }, { passive: false });

  /* ── drag to pan ──────────────────────────── */
  let dragging = false, startX = 0, startLeft = 0, dragged = 0;
  scroller.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return; // touch scrolls natively
    dragging = true;
    dragged = 0;
    startX = e.clientX;
    startLeft = scroller.scrollLeft;
    scroller.classList.add("dragging");
    scroller.setPointerCapture(e.pointerId);
  });
  scroller.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dragged = Math.max(dragged, Math.abs(e.clientX - startX));
    scroller.scrollLeft = startLeft - (e.clientX - startX);
  });
  // a drag that ends on a linked stop shouldn't open the link
  scroller.addEventListener("click", (e) => {
    if (dragged > 6) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  const endDrag = () => { dragging = false; scroller.classList.remove("dragging"); };
  scroller.addEventListener("pointerup", endDrag);
  scroller.addEventListener("pointercancel", endDrag);

  /* keyboard */
  scroller.addEventListener("keydown", (e) => {
    const step = SEG * roadScale;
    if (e.key === "ArrowRight") { scroller.scrollLeft += step; e.preventDefault(); }
    if (e.key === "ArrowLeft")  { scroller.scrollLeft -= step; e.preventDefault(); }
  });

  /* ── trip meter ───────────────────────────── */
  const kmLabel = document.getElementById("kmLabel");
  const tripFill = document.getElementById("tripFill");
  /* arc length of tile `t` at world-x T, from its sample table */
  const lenAt = (t, T) => {
    const p = t.pts;
    if (T <= p[0][0]) return 0;
    if (T >= p[p.length - 1][0]) return t.L;
    let i = 1;
    while (p[i][0] < T) i++;
    const [xa, la] = p[i - 1], [xb, lb] = p[i];
    return la + (lb - la) * (T - xa) / (xb - xa);
  };

  const updateMeter = () => {
    const max = scroller.scrollWidth - scroller.clientWidth;
    const t = max > 0 ? scroller.scrollLeft / max : 0;
    const km = Math.min(N, Math.max(1, Math.round(t * (N - 1)) + 1));
    kmLabel.textContent = `km ${String(km).padStart(2, "0")} / ${N}`;
    tripFill.style.width = (t * 100).toFixed(1) + "%";

    /* ink the road up to a point just shy of mid-view, flip the stops that
       are now behind the traveller, and park the pen tip on the line */
    const T = Math.min(W - PAD + 230,
      Math.max(PAD - 280,
        (scroller.scrollLeft + scroller.clientWidth * 0.45) / roadScale));
    for (const tr of trace)
      tr.el.style.strokeDashoffset = Math.max(0, tr.L - lenAt(tr, T));
    dotEls.forEach(([el, x]) => el.classList.toggle("passed", x <= T));
    marker.style.transform =
      `translate(${T}px, ${roadY(T)}px) translate(-50%, -50%)`;
  };
  /* Driven by a rAF watcher rather than the scroll event: programmatic
     scrolls (the ?x= dev hook, scripted jumps, some automation contexts)
     don't reliably dispatch scroll events, and the road must ink itself no
     matter how it was moved. One numeric compare per frame when idle. */
  let lastLeft = -1;
  (function watchScroll() {
    if (scroller.scrollLeft !== lastLeft) {
      lastLeft = scroller.scrollLeft;
      updateMeter();
    }
    requestAnimationFrame(watchScroll);
  })();
  }   /* end build() */
})();

/* ═══════════ collapsed nav menu ═══════════
   Runs on every page, and only matters below 640px where the CSS collapses the
   four links into a panel. Above that the button is `display: none`, so it
   cannot be clicked or focused and this module simply never fires.

   The open state lives in one place, `aria-expanded` on the button, and the
   class on the header is derived from it. That way the thing screen readers
   announce and the thing the CSS paints can never disagree. */
(() => {
  "use strict";

  const btn = document.getElementById("navToggle");
  const bar = document.querySelector(".nav");
  if (!btn || !bar) return;

  const panel = document.getElementById("navLinks");
  const DESKTOP = window.matchMedia("(min-width: 641px)");

  const isOpen = () => btn.getAttribute("aria-expanded") === "true";

  const setOpen = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    bar.classList.toggle("menu-open", open);
  };

  /* Closing usually means the visitor is moving on, so focus only comes back to
     the button when they dismissed the menu deliberately (Escape). Pulling it
     back after a link click would fight the navigation. */
  const close = (refocus) => {
    if (!isOpen()) return;
    setOpen(false);
    if (refocus) btn.focus();
  };

  btn.addEventListener("click", () => setOpen(!isOpen()));

  /* Tapping a link closes the panel. Needed for the same-page anchors (#work,
     #contact), which scroll without a page load and would otherwise leave the
     menu sitting open over the destination. */
  panel?.addEventListener("click", (e) => {
    if (e.target.closest("a")) close(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close(true);
  });

  /* Anywhere outside the pill dismisses it. `pointerdown` rather than `click`
     so the panel is gone before the tap lands on whatever is underneath. */
  document.addEventListener("pointerdown", (e) => {
    if (isOpen() && !bar.contains(e.target)) close(false);
  });

  /* Rotating a phone to landscape can cross the breakpoint, which puts the
     links back in the pill and strands the open state on a button that is no
     longer rendered. */
  const onDesktop = () => { if (DESKTOP.matches) close(false); };
  DESKTOP.addEventListener
    ? DESKTOP.addEventListener("change", onDesktop)
    : DESKTOP.addListener(onDesktop);
})();

/* ═══════════ soundtrack ═══════════
   Lives on its own so every page can carry the nav pill: the road module
   above bails out when there is no #world, and an exception there would
   otherwise take the rest of this file down with it.

   Nothing is fetched until the button is pressed — no YouTube script, no
   cookies, no player — so the embed costs a visitor who never asks for music
   exactly nothing.

   On failure the button says which kind of failure it was. That matters:
   YouTube reports "owner has disabled embedding" (101/150) with the same
   silence as a dropped connection, and the two need completely different
   fixes — one needs a different track, the other needs a retry. */
(() => {
  "use strict";

  const btn = document.getElementById("musicBtn");
  if (!btn) return;

  const label = btn.querySelector(".music-label");

  /* swap this for any video whose owner permits embedding. Plenty of official
     music uploads do not — if the button starts reporting "can't embed this
     track", that is what has happened, and only a different id fixes it. */
  const TRACK = "p-ZvHDaR72Q";

  const SAY = {
    idle: "play the soundtrack",
    playing: "pause the soundtrack",
    loading: "tuning in\u2026",
    blocked: "can\u2019t embed this track",
    offline: "music unavailable offline",
    error: "music unavailable \u00b7 tap to retry",
    /* a resumed track that the browser refused to autoplay: the music was on
       when they left the last page, so "play" would misread the situation */
    resume: "resume the soundtrack"
  };

  let player = null, ready = false, wanted = false, blocked = false, timer = 0;
  /* declared up here because save() reads it, and save() is defined below but
     can be called by a player event before the duck section is reached */
  let ducked = false;

  /* ── carrying the track across a page load ──
     Every link here is a full navigation, so the player is destroyed and
     rebuilt. Position and intent go in sessionStorage: per tab, and gone when
     the tab closes, so music never starts by itself on a fresh visit.

     The saved position is stamped with the time it was saved, and the gap is
     added back on the next page. Picking up at the exact second we left would
     replay whatever played during the navigation. */
  const STORE = "oshi:soundtrack";
  let resumeAt = 0;          /* seconds to start from, 0 = from the top */
  let resuming = false;      /* this load is a continuation, not a fresh press */

  const save = () => {
    /* A page where nobody touched the music has nothing to say about it.
       Writing "not playing" from here would erase the state an earlier page
       set, and every navigation fires pagehide — so the silence matters. */
    if (!player && !wanted) return;
    try {
      let playing, t;
      if (player && ready) {
        /* ducked counts as playing: the music was theirs, a film took
           priority, and leaving that page should give it back */
        playing = player.getPlayerState() === YT.PlayerState.PLAYING || ducked;
        t = playing ? player.getCurrentTime() : 0;
      } else {
        /* still fetching the API or still seeking. The intent is to play, and
           navigating mid-load should not drop it. */
        playing = true;
        t = resumeAt;
      }
      sessionStorage.setItem(STORE, JSON.stringify({ playing, t, at: Date.now() }));
    } catch (_) { /* private mode, storage full: continuity is optional */ }
  };

  const restore = () => {
    try {
      const s = JSON.parse(sessionStorage.getItem(STORE) || "null");
      if (!s || !s.playing) return 0;
      return Math.max(0, (s.t || 0) + (Date.now() - s.at) / 1000);
    } catch (_) { return 0; }
  };

  const setState = (playing) => {
    btn.classList.toggle("playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    label.textContent = playing ? SAY.playing : SAY.idle;
  };

  /* a transient failure must not kill the button for the rest of the visit —
     only an un-embeddable track is permanent */
  const giveUp = (message, permanent) => {
    clearTimeout(timer);
    blocked = permanent;
    ready = false;
    wanted = false;
    player = null;
    label.textContent = message;
    btn.setAttribute("aria-pressed", "false");
    btn.classList.remove("playing");
  };

  const build = () => {
    const host = document.createElement("div");
    host.id = "yt-player";
    host.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:200px;height:113px";
    document.body.appendChild(host);

    player = new YT.Player("yt-player", {
      videoId: TRACK,
      playerVars: {
        autoplay: 0, controls: 0, loop: 1, playlist: TRACK,
        /* `start` is honoured before the first frame, so a resumed track opens
           at the right place instead of starting over and jumping */
        start: Math.floor(resumeAt) || 0,
      },
      events: {
        onReady: () => {
          clearTimeout(timer);
          ready = true;
          player.setVolume(45);
          if (resumeAt) {
            /* the gap added for navigation can run past the end of a short
               track; the player loops, so wrap rather than clamp */
            const dur = player.getDuration();
            if (dur > 0) player.seekTo(resumeAt % dur, true);
          }
          if (wanted) {
            player.playVideo();
            /* A resumed track has no click behind it. Browsers may refuse,
               and refuse silently: nothing throws, the state simply never
               reaches PLAYING. Check, and if it did not start, say so rather
               than leaving a button that claims to be playing. */
            if (resuming) {
              setTimeout(() => {
                if (!player || player.getPlayerState() === YT.PlayerState.PLAYING) return;
                wanted = false;
                label.textContent = SAY.resume;
              }, 2500);
            }
          }
        },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING) { resuming = false; setState(true); }
          if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) setState(false);
          save();                       /* so the next page knows the intent */
        },
        onError: (e) => {
          /* 101 and 150 are the same thing: the owner does not allow the video
             to play outside YouTube. 100 means it is gone. None are retryable. */
          const permanent = e.data === 101 || e.data === 150 || e.data === 100;
          console.warn(`[soundtrack] YouTube error ${e.data} for video ${TRACK}` +
            (permanent ? " \u2014 this video cannot be embedded; use a different id" : ""));
          giveUp(permanent ? SAY.blocked : SAY.error, permanent);
        }
      }
    });
  };

  const loadAPI = () => {
    if (window.YT && window.YT.Player) { build(); return; }
    if (document.getElementById("yt-api")) return;   /* already on its way */

    const tag = document.createElement("script");
    tag.id = "yt-api";
    tag.src = "https://www.youtube.com/iframe_api";
    tag.onerror = () => {
      tag.remove();                                  /* so a retry can try again */
      giveUp(SAY.offline, false);
    };
    document.head.appendChild(tag);

    /* generous: a cold YouTube player on a slow connection is not instant */
    timer = setTimeout(() => {
      if (!ready) {
        document.getElementById("yt-api")?.remove();
        giveUp(SAY.error, false);
      }
    }, 15000);

    window.onYouTubeIframeAPIReady = build;
  };

  btn.addEventListener("click", () => {
    if (blocked) return;                             /* nothing a click can fix */

    /* pressing the button is a decision: it outranks whatever a film on the
       page wanted, and stops the duck from undoing it a moment later */
    ducked = false;
    resuming = false;

    if (!ready) {
      wanted = !wanted;
      label.textContent = wanted ? SAY.loading : SAY.idle;
      if (wanted) loadAPI(); else save();
      return;
    }

    /* called inside the click, so the gesture carries into the player */
    if (player.getPlayerState() === YT.PlayerState.PLAYING) player.pauseVideo();
    else player.playVideo();
  });

  /* ── stepping aside for anything else with sound ──
     The case studies carry clips with native controls, so a reader can unmute
     any of them, not only the one film that ships unmuted. Rather than name
     that film, ask the page directly: is any media element actually making
     noise right now? Two things playing at once is the failure to avoid, and
     that question catches every way of reaching it.

     Media events do not bubble, so these listen in the capture phase, where
     an ancestor still sees them. */
  const somethingElseIsAudible = () =>
    [...document.querySelectorAll("video, audio")].some(
      (m) => !m.paused && !m.ended && !m.muted && m.volume > 0);

  const duck = () => {
    if (!player || !ready) return;
    const other = somethingElseIsAudible();
    const playing = player.getPlayerState() === YT.PlayerState.PLAYING;

    if (other && playing) {
      ducked = true;                  /* remember it was ours to give back */
      player.pauseVideo();
    } else if (!other && ducked) {
      ducked = false;
      player.playVideo();             /* the film finished: music returns */
    }
  };

  ["play", "playing", "pause", "ended", "volumechange"].forEach((ev) =>
    document.addEventListener(ev, duck, true));

  /* ── keep the saved position fresh ──
     pagehide covers ordinary navigation and the back/forward cache, where
     unload is unreliable. The interval is for everything else: a crash, a
     force quit, a tab the OS discards. */
  addEventListener("pagehide", save);
  setInterval(() => { if (player && ready) save(); }, 5000);

  /* ── pick the track back up ──
     Only ever after a press on an earlier page in this tab: restore() returns
     0 unless the stored state says the music was playing. */
  resumeAt = restore();
  if (resumeAt > 0) {
    wanted = true;
    resuming = true;
    label.textContent = SAY.loading;
    loadAPI();
  }
})();


/* ═══════════ hero colour field ═══════════
   To tweak: change COUNT and PALETTE.
   Builds the ovals and gives each a unique randomised drift via the Web
   Animations API. Random sizes + durations + negative start offsets keep them
   unsynced, so the field never visibly loops. */
(() => {
  const COUNT   = 6;
  const PALETTE = ["#C4A7FF", "#A6C8FF", "#D6C4FF", "#9BD6FF", "#B3AEFF", "#BFE2FF"];

  const field = document.querySelector(".hero-field");
  if (!field) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (min, max) => min + Math.random() * (max - min);

  for (let i = 0; i < COUNT; i++) {
    const blob = document.createElement("span");
    blob.className = "hero-blob";

    // ellipse: width and height differ. Starting left is spread evenly across
    // the field (one oval per column, jittered) so colour reaches both edges
    // instead of clumping in the middle.
    blob.style.width  = rand(46, 78) + "vw";
    blob.style.height = rand(32, 58) + "vw";
    blob.style.left   = (i / COUNT) * 118 - 26 + rand(-8, 8) + "%";
    blob.style.top    = rand(-24, 58) + "%";
    blob.style.color  = PALETTE[i % PALETTE.length];
    field.appendChild(blob);

    if (reduce) continue;   // reduced motion: place the ovals, don't animate

    // a looping path: identical start/end frames (seamless), random middle
    // frames for translate + rotate + scale so the oval breathes as it travels
    const keyframes = [{ transform: "translate(0,0) rotate(0deg) scale(1)" }];
    for (let s = 0; s < 3; s++) {
      keyframes.push({
        transform: `translate(${rand(-34, 34)}vw, ${rand(-16, 22)}vh) ` +
                   `rotate(${rand(-45, 45)}deg) scale(${rand(0.85, 1.3)})`,
      });
    }
    keyframes.push({ transform: "translate(0,0) rotate(0deg) scale(1)" });

    blob.animate(keyframes, {
      duration: rand(24000, 44000),   // 24–44s per loop
      delay: -rand(0, 24000),         // negative offset → already mid-drift, desynced
      iterations: Infinity,
      easing: "ease-in-out",
    });
  }
})();

/* ═══════════ skills marquee ═══════════
   The strip needs two identical copies side by side: the track slides exactly
   one copy's width and restarts, so the seam never shows. Duration is derived
   from the measured width at a fixed px/sec, keeping the scroll speed even
   across window sizes. Cloning here (rather than in the HTML) means the strip
   degrades to a plain static list if this script never runs. */
(() => {
  const SPEED = 55;                    /* px per second */

  const strip = document.getElementById("skillsStrip");
  if (!strip) return;
  const track = strip.querySelector(".skills-track");
  const list  = track.querySelector(".skills-list");

  const copy = list.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");   // screen readers hear the list once
  track.appendChild(copy);
  track.classList.add("is-looped");

  /* one copy's width decides how long a full pass takes */
  const setDuration = () => {
    const w = list.getBoundingClientRect().width;
    if (w) track.style.setProperty("--dur", (w / SPEED).toFixed(2) + "s");
  };
  setDuration();
  addEventListener("resize", setDuration);
  if (document.fonts?.ready) document.fonts.ready.then(setDuration);
})();

/* ═══════════ ask-Oshi bot ═══════════
   Chips and the input feed the same handler. The first question is met with an
   intro line, then the question goes up as a dark bubble and a keyword-matched
   answer types itself out word by word to read like a live assistant.
   Answers live in ANSWERS — plain data, easy to edit. No network, no model:
   it is a scripted bot, and the note under the form says so. */
(() => {
  const hero  = document.getElementById("hero");
  const log   = document.getElementById("chatLog");
  const form  = document.getElementById("askForm");
  const input = document.getElementById("askInput");
  const send  = document.getElementById("askSend");
  if (!hero || !log || !form) return;

  const AVATAR = "public/img/oshi-avatar.png";

  /* said once, before the answer to the very first question */
  const INTRO = "I’m Oshi Vanodhya, based in Sri Lanka. "
              + "I design and ship product UX end to end.";

  /* keys are matched against the question, first hit wins */
  const ANSWERS = [
    {
      /* whole message only, so "who are you working with?" and "are you
         AI-focused?" still reach the answers further down */
      match: /\bwho (are|r) (you|u)[\s?!.]*$|\bare you (a |an )?(real|human|person|bot|robot|ai|chatgpt)( person| human)?[\s?!.]*$/i,
      text: "I'm Oshi's bot. Same photo, far fewer opinions about spacing. The real "
          + "Oshi is a lead product design consultant with 8 years of work behind "
          + "products used by 3.5M+ people. Ask me about services, industries or "
          + "availability and I'll do my best impression.",
    },
    {
      /* ahead of services, so "which industries do you offer services in"
         gets the list. Industry names count too, so "do you do fintech?"
         lands here. AI is left out because it has its own answer below. */
      match: /industr|\bsectors?\b|\bverticals?\b|virtual consult|sustainab|fitness|\bhealth|gamif|construction|insurance|e-?commerce|fintech|banking/i,
      text: "I've worked across Virtual Consultations, AI, Sustainability, Fitness, "
          + "Health, Gamification, Construction, Education, Insurance, E-commerce, "
          + "Fintech and Open Banking.",
    },
    {
      /* before the rest, so a services question is never swallowed by a later key —
         none of the patterns below can match these words anyway, but the
         order is what guarantees it */
      match: /service|offer|help with|what do you help|capabilit|what can you do/i,
      text: "I help with Design Engineering, Design Systems, Strategy, Product Discovery, "
          + "Competitive and market analysis, Product Vision, AI product strategy, "
          + "Roadmap prioritization, Product Design, Websites and Analytics. Most "
          + "engagements pull three or four of those together — tell me what you're "
          + "building and I'll say which ones it actually needs.",
    },
    {
      match: /\bship|process|how do you work\b|workflow/i,
      text: "Small and often. I design in Figma, then ship the React/TypeScript myself "
          + "via Claude Code. Zero translation loss because there's no handoff. "
          + "Eight years of startup and enterprise delivery taught me that "
          + "shipped beats perfect. If you'd like to keep talking, leave an email, LinkedIn "
          + "or Instagram handle and I'll get back to you.",
    },
    {
      match: /designer|what kind|about you\b|who are you|background/i,
      text: "Lead product design consultant, 8 years, AI-forward enterprise and consumer "
          + "products used by 3.5M+ people. Born in Sri Lanka. Now studying with RMIT and "
          + "consulting for Australia, Europe, APAC, Sri Lanka.",
    },
    {
      match: /availab|hiring|\bhire\b|open to|freelance|consult|contract/i,
      text: "Open to consulting and full time roles across Australia, Europe and APAC, "
          + "including Product Designer and Forward Deployed Design Engineer roles. I'm in "
          + "Colombo (IST) and study with RMIT alongside client work. Email "
          + "oshadhi.ux@gmail.com and I'll usually reply before the kettle boils.",
    },
    {
      match: /\bwork\b|project|portfolio|case stud/i,
      text: "Scroll down to the work section. Homey, IFS, HiAcuity, Rootcode and Virtusa "
          + "are all there. Full case studies aren't public yet, so ask me for the deck.",
    },
    {
      match: /\bwhere\b|perth|based\b|location|sri lanka/i,
      text: "Perth, Western Australia. Born and raised in Sri Lanka, with stops in "
          + "Singapore, Malaysia, Thailand and Melbourne along the way. The road section "
          + "below walks the whole thing.",
    },
    {
      match: /\bai\b|\bllm/i,
      text: "Most of my recent work is AI-adjacent: making model-driven features "
          + "something people can read and trust. I gave my first talk abroad on it in "
          + "Melbourne in 2024.",
    },

    /* ── small talk ── last on purpose: "hi, what services do you offer?" and
       "stupid question, but where are you based?" should get the real answer */
    {
      match: /^\W*(hi+|hello+|hey+|hiya|howdy|yo|hola|ayubowan|g'?day|good (morning|afternoon|evening))( there| oshi| bot| again| everyone)?\W*$/i,
      text: "Hello! Good to have you here. Looking for a designer, checking out my work, "
          + "or just being polite to a bot? All three are welcome. Pick a question below "
          + "or type your own.",
    },
    {
      match: /\bhow (are|r) (you|u)\b|how'?s it going|what'?s up\b|\bwassup\b/i,
      text: "Doing well, thanks. I live in a text box and nobody has asked me to make the "
          + "logo bigger today. What can I help you with?",
    },
    {
      match: /\bstupid\b|\bdumb\b|\bidiot|\bmoron|\buseless\b|\brubbish\b|\bsucks?\b|\bhate you\b/i,
      text: "Fair. I'm a very small bot with a very short script. The real Oshi is much "
          + "sharper and takes feedback well, so send it to oshadhi.ux@gmail.com. Or give "
          + "me one more chance with a question below.",
    },
    {
      match: /\bcrazy\b|\binsane\b|\bmad\b|\bnuts\b|\bbonkers\b/i,
      text: "A little, yes. You have to be, to design a thing and then build it too. If you "
          + "have a crazy idea of your own, those are the fun ones. Tell me about it at "
          + "oshadhi.ux@gmail.com.",
    },
    {
      match: /\bthanks?\b|\bthank you\b|\bthx\b|\bcheers\b/i,
      text: "Anytime. If you think of something else, I'll be right here. I don't get out much.",
    },
    {
      match: /^\W*(good ?)?(bye+|night|see (you|ya)|later)( bye| oshi| bot| later)?\W*$/i,
      text: "Bye! Thanks for stopping by. If you want to talk to the human next time, "
          + "it's oshadhi.ux@gmail.com.",
    },
  ];

  /* No match. Taken in turn, so two misses in a row never get the same joke.
     Each one still says plainly that the bot doesn't know, and where to go. */
  const FALLBACKS = [
    "I don't know that one. I checked all my notes, which took no time because there "
    + "aren't many. Email oshadhi.ux@gmail.com and the real Oshi will answer, or try a "
    + "question below.",
    "You've found the edge of my brain. It was closer than either of us hoped. Oshi will "
    + "know, so ask at oshadhi.ux@gmail.com, or pick a question below.",
    "Good question, wrong bot. I could make something up, but that's how bots get a bad "
    + "name. Try oshadhi.ux@gmail.com for a proper answer.",
    "That one isn't in my script, and I'm terrible at improv. Send it to "
    + "oshadhi.ux@gmail.com, or try a question below where I know all my lines.",
  ];
  let misses = 0;
  const nextFallback = () => FALLBACKS[misses++ % FALLBACKS.length];

  /* typewriter cadence: a strike per character, with the pause a typist takes
     at punctuation — a beat at a comma, a longer one at the end of a sentence */
  const CHAR_DELAY   = 16;            /* ms per character */
  const PAUSE_CLAUSE = 90;            /* extra, after , ; : */
  const PAUSE_STOP   = 260;           /* extra, after . ! ? */

  const pauseAfter = (word) =>
    /[.!?]["')\]]?$/.test(word) ? PAUSE_STOP
    : /[,;:]["')\]]?$/.test(word) ? PAUSE_CLAUSE
    : 0;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait   = (ms) => new Promise((r) => setTimeout(r, ms));

  /* keeps the newest line in view, and tells CSS whether to fade the top edge */
  const scrollLog = () => {
    log.scrollTop = log.scrollHeight;
    log.dataset.scrolled = String(log.scrollTop > 4);
  };
  log.addEventListener("scroll", () => {
    log.dataset.scrolled = String(log.scrollTop > 4);
  });

  /* one message row; bot messages carry the avatar, yours don't */
  function row(who) {
    const el = document.createElement("div");
    el.className = "msg from-" + who;
    if (who === "bot") {
      const img = document.createElement("img");
      img.className = "msg-avatar";
      img.src = AVATAR;
      img.alt = "Oshi";
      img.width = 40;
      img.height = 40;
      el.appendChild(img);
    }
    const b = document.createElement("div");
    b.className = "bubble";
    el.appendChild(b);
    log.appendChild(el);
    scrollLog();
    return b;
  }

  /* three-dot indicator, removed when the answer starts */
  function showTyping() {
    const b = row("bot");
    b.className = "bubble typing";
    b.innerHTML = "<i></i><i></i><i></i>";
    scrollLog();
    return b.parentElement;
  }

  /* an email anywhere in a word, with any surrounding punctuation split off */
  const EMAIL = /^(\W*)([\w.!#$%&'*+/=?^`{|}~-]+@[\w-]+(?:\.[\w-]+)+)(\W*)$/;

  /* one word, wrapped so it can fade in on its own; emails become mailto links */
  function wordNode(word) {
    const span = document.createElement("span");
    span.className = "w";
    const m = word.match(EMAIL);
    if (!m) {
      span.textContent = word;
      return span;
    }
    if (m[1]) span.append(m[1]);
    const a = document.createElement("a");
    a.href = "mailto:" + m[2];
    a.textContent = m[2];
    span.appendChild(a);
    if (m[3]) span.append(m[3]);
    return span;
  }

  /* Collects the text nodes inside a finished word node, in order. The node is
     built whole first so a mailto link keeps its structure; typing then just
     refills these text nodes, so an email types out like any other word and is
     still a real link when it lands. */
  function textNodes(span) {
    const out = [];
    (function walk(n) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) out.push(c);
        else walk(c);
      }
    })(span);
    return out;
  }

  /* Types a bubble out letter by letter, or lays it down whole when instant.

     The reveal is driven by elapsed time on requestAnimationFrame, not by one
     timer per character. That matters here: the hero sits on a heavily blurred,
     blend-mode background, so each repaint is expensive, and a per-character
     timer chain simply stretches — the message ends up many times slower than
     CHAR_DELAY implies. Advancing by how much time has actually passed means a
     slow frame emits several characters at once and the message still takes the
     duration it should. It also caps DOM writes at one per frame. */
  async function typeOut(el, text, { instant = false } = {}) {
    const words = text.split(" ");
    const animate = !instant && !reduce;
    if (animate) el.classList.add("writing");

    /* build the finished message first */
    const segs = [];
    words.forEach((word, i) => {
      if (i) el.append(" ");
      const span = wordNode(word);
      el.appendChild(span);
      const nodes = textNodes(span).filter((n) => n.data.length);
      nodes.forEach((node, k) => segs.push({
        node,
        full: node.data,
        pause: k === nodes.length - 1 ? pauseAfter(word) : 0,
      }));
    });

    if (!animate) { el.classList.remove("writing"); scrollLog(); return; }

    for (const seg of segs) seg.node.data = "";   /* then blank it */

    await new Promise((done) => {
      let si = 0, ci = 0, credit = 0, hold = 0, last = performance.now();
      const step = (now) => {
        /* clamped: rAF halts while the tab is hidden, so returning to it would
           otherwise hand us one huge dt and dump the rest of the message at
           once. Clamping resumes the typing instead. */
        const dt = Math.min(now - last, 100);
        last = now;

        if (hold > 0) { hold -= dt; requestAnimationFrame(step); return; }

        credit += dt;
        let due = Math.floor(credit / CHAR_DELAY);
        if (due > 0) {
          credit -= due * CHAR_DELAY;
          while (due-- > 0 && si < segs.length) {
            const seg = segs[si];
            seg.node.data = seg.full.slice(0, ++ci);
            if (ci >= seg.full.length) {
              hold = seg.pause;
              si++; ci = 0;
              if (hold) break;
            }
          }
          scrollLog();
        }
        if (si < segs.length) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });

    el.classList.remove("writing");
  }

  const chips = document.querySelectorAll(".chip[data-ask]");
  const lockChips = (locked) => chips.forEach((c) =>
    c.setAttribute("aria-disabled", String(locked)));

  let greeted = false;
  let busy = false;

  async function ask(question) {
    if (busy) return;
    busy = true;
    lockChips(true);
    hero.classList.add("chatting");     // folds the title away

    if (!greeted) {                     // intro, once, before the first answer
      greeted = true;
      const dots = showTyping();
      await wait(400);
      dots.remove();
      await typeOut(row("bot"), INTRO, { instant: true });   // fixed line, no type effect
      await wait(280);
    }

    row("you").textContent = question;
    scrollLog();

    const dots = showTyping();
    await wait(620);
    dots.remove();

    const hit = ANSWERS.find((a) => a.match.test(question));
    logQuestion(question, !!hit);          /* fire and forget; never blocks */
    await typeOut(row("bot"), hit ? hit.text : nextFallback());

    busy = false;
    lockChips(false);
  }

  /* ── question log ──────────────────────────
     Every question a visitor types goes to a Supabase KV table so Oshi can
     see what people actually want to know — especially the ones that fall
     through to FALLBACKS, which are the gaps in ANSWERS.

     Written with a plain fetch rather than supabase-js: this is one INSERT,
     and the library is ~40KB for something that is four lines of REST.

     SUPABASE_ANON_KEY is the publishable key, and it is meant to be public —
     the protection is the row-level policy on the table, which allows INSERT
     and nothing else. The service-role key must never appear here: it
     bypasses RLS entirely and this file ships to every visitor.
     The table and its policies live in kv_store.sql, kept outside this
     repo (../oshi-home-supabase/) so the schema is never published. */
  const SUPABASE_URL = "https://aygfwclukjrydgfizthp.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_CJ_yGcZg-hymfEBUZbgxyQ_hto_KeOZ";          /* <- paste the anon/publishable key */
  const KV_TABLE = "kv_store_6068deca";

  const logQuestion = (question, answered) => {
    if (!SUPABASE_ANON_KEY) return;      /* unconfigured: stay silent */
    const q = question.trim().slice(0, 500);
    if (!q) return;

    const row = {
      key: `ask:${new Date().toISOString()}:${Math.random().toString(36).slice(2, 8)}`,
      value: {
        q,
        answered,                        /* false = a gap in ANSWERS */
        page: location.pathname,
        /* host only — never the full referring URL, which can carry
           search terms and other things that are not ours to keep */
        ref: document.referrer ? new URL(document.referrer).host : null,
        at: Date.now(),
      },
    };

    /* keepalive so the write survives the visitor navigating away mid-request;
       every failure is swallowed, because a broken log must never be something
       the person typing a question finds out about */
    fetch(`${SUPABASE_URL}/rest/v1/${KV_TABLE}`, {
      method: "POST",
      keepalive: true,
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
      },
      body: JSON.stringify(row),
    }).catch(() => {});
  };

  /* chips: either jump to a section or ask their question */
  document.querySelectorAll(".chip[data-ask], .chip[data-scroll]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const target = chip.dataset.scroll;
      if (target) {
        document.querySelector(target)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      ask(chip.dataset.ask);
    });
  });

  /* free-text questions */
  input.addEventListener("input", () => {
    send.classList.toggle("ready", input.value.trim().length > 0);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || busy) return;
    ask(q);
    input.value = "";
    send.classList.remove("ready");
  });
})();

/* ═══════════ case-study deck ═══════════
   Decides which of three behaviours the deck gets, and swaps between them
   when the viewport or the motion preference changes.

     desktop        GSAP ScrollTrigger — handed off to case-deck.js, which is
                    only fetched once we know it will be used
     under 900px    the deck is flat CSS-side, so one fade-in per card instead
     reduced motion nothing at all

   The sticky deck in the stylesheet is the floor under all of this: case-deck.js
   only switches the grid to [data-deck="throw"] once GSAP has actually loaded
   and the viewport is tall enough, so a failed import — or a short screen —
   costs the animation and nothing else. */
(() => {
  const cards = [...document.querySelectorAll(".case-card")];
  if (!cards.length) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const flat = matchMedia("(max-width: 900px)");
  /* the pinned deck needs room to sit between the nav and the fold. this
     mirrors the query inside case-deck.js, but checking it here as well is
     what keeps ~110KB of GSAP off a short laptop that could never use it. */
  const tall = matchMedia("(min-height: 700px)");

  /* ── phone: one fade per card, the first time it comes into view ── */
  const grid = cards[0].parentElement;
  let fader = null;
  const startFade = () => {
    if (fader) return;
    grid.dataset.deck = "fade";        /* unlocks the hidden start state in CSS */
    fader = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        fader.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    cards.forEach((c) => fader.observe(c));
  };
  const stopFade = () => {
    /* only ever clear our own value — case-deck.js parks "throw" on the same
       attribute, and it must survive a mode check that was not about fading */
    if (grid.dataset.deck === "fade") delete grid.dataset.deck;
    fader?.disconnect();
    fader = null;
    cards.forEach((c) => c.classList.remove("is-in"));
  };

  /* ── desktop: GSAP drives --r and --p; see case-deck.js ── */
  let stopDeck = null;

  /* leftovers from an earlier version of the deck that animated these; the
     stylesheet still reads them with resting defaults, so clearing them is all
     a mode swap needs to do */
  const clearVars = () => cards.forEach((c) => {
    const inner = c.querySelector(".case-inner");
    inner?.style.removeProperty("--p");
    inner?.style.removeProperty("--r");
  });

  /* ── swap behaviour when the viewport or the motion preference changes ── */
  let mode = null;
  const apply = () => {
    /* "none" is also where a short desktop lands: nothing to run, and the
       sticky deck in the stylesheet is already the right thing to fall back to */
    const want = reduce.matches ? "none"
               : flat.matches ? "fade"
               : tall.matches ? "stack" : "none";
    if (want === mode) return;

    stopFade();
    stopDeck?.();
    stopDeck = null;
    clearVars();
    mode = want;

    if (want === "fade") startFade();
    if (want === "stack") {
      import("./case-deck.js?v=3")
        .then((mod) => {
          /* the viewport may have moved on while that was in flight */
          if (mode === "stack") stopDeck = mod.initCaseDeck(cards);
        })
        .catch(() => { /* no GSAP: the deck still stacks, it just sits still */ });
    }
  };

  reduce.addEventListener("change", apply);
  flat.addEventListener("change", apply);
  tall.addEventListener("change", apply);
  apply();
})();

/* ═══════════ case-study video ═══════════
   The clips are several megabytes each, so nothing is fetched until a card is
   actually on screen: the markup carries preload="none" and a poster, and this
   plays only while the card is in view and pauses the moment it leaves. That
   keeps the work section cheap for someone who never scrolls that far.

   Autoplay needs the video muted — it is, in the markup — and a person can
   stop any clip with the button over the media, which is what WCAG 2.2.2 asks
   for. Under prefers-reduced-motion nothing starts on its own; the poster
   stands in and the button is the way to start it. */
(() => {
  /* Two shapes of clip: the work cards, which carry a custom toggle button
     over the media, and the case-study pages, which use the browser's own
     controls. Both behave the same way, so the only difference below is
     whether there is a button to keep in sync. */
  /* .cs-strip li is each campaign clip: a figure can hold several videos, and
     querySelector would only ever find the first, so the strip items are
     collected as their own containers. */
  const figures = [...document.querySelectorAll(
    ".case-media.has-video, .cs-strip li, .cs-figure")]
    .filter((f) => f.querySelector("video"))
    /* a .cs-figure wrapping a strip is covered by its own items */
    .filter((f, _, all) => !all.some((o) => o !== f && f.contains(o)));
  if (!figures.length) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const clips = figures.map((fig) => ({
    video: fig.querySelector("video"),
    sound: fig.querySelector("video").dataset.sound !== undefined,
    button: fig.querySelector(".case-video-toggle"),   /* null on a case page */
    onScreen: false,
    /* set once someone presses play or pause; from then on their choice wins
       over the scroll position, so a clip they stopped does not restart */
    chosen: null,
  }));

  const label = (c) =>
    (c.button.getAttribute("aria-label") || "").replace(/^(Play|Pause) /, "");

  /* A clip marked data-sound carries audio that is the point of it, so it is
     never silently muted to win an autoplay race. Browsers only grant unmuted
     autoplay once a site has media engagement, so on a first visit the attempt
     usually fails and the poster and controls stay up; pressing play is a
     gesture, which is always allowed, and that is when the sound arrives.

     Its visibility rule is stricter than a muted clip's. A muted loop may keep
     running after the reader scrolls past, because nobody can tell. A film with
     a score may not: audio from something you can no longer see is the worst
     thing a page can do. So onScreen is a hard condition for sound, and the
     reader's own pause still wins over everything. */
  const sync = (c) => {
    const wants = c.sound
      ? (c.onScreen && c.chosen !== false && !reduce.matches)
      : (c.chosen ?? (c.onScreen && !reduce.matches));
    if (wants) {
      /* play() rejects if the browser blocks autoplay; fall back to the poster
         rather than leaving the button claiming it is playing */
      c.video.play().then(
        () => paint(c, true),
        () => paint(c, false)
      );
    } else {
      c.video.pause();
      paint(c, false);
    }
  };

  const paint = (c, playing) => {
    if (!c.button) return;              /* native controls paint themselves */
    c.button.dataset.playing = String(playing);
    c.button.setAttribute("aria-label", (playing ? "Pause " : "Play ") + label(c));
  };

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      const c = clips.find((x) => x.video.parentElement === e.target);
      if (!c) return;
      c.onScreen = e.isIntersecting;
      sync(c);
    }),
    { threshold: 0.35 }
  );
  figures.forEach((f) => io.observe(f));

  clips.forEach((c) => {
    if (c.button) {
      c.button.addEventListener("click", (e) => {
        e.preventDefault();               /* never follow the card's link */
        c.chosen = c.video.paused;
        sync(c);
      });
      return;
    }
    /* Native controls: the same rule, read off the player instead of a button.
       Pausing by hand has to stick, or scrolling away and back would override
       a deliberate choice. `chosen` is only set for a real gesture, so the
       pause this module issues on scroll-out does not count as one. */
    /* belt and braces: whatever happens, a sound clip plays with its sound */
    if (c.sound) c.video.addEventListener("play", () => { c.video.muted = false; });
    c.video.addEventListener("play", () => { if (c.byUser) c.chosen = true; });
    c.video.addEventListener("pause", () => { if (c.byUser) c.chosen = false; });
    ["pointerdown", "keydown"].forEach((ev) =>
      c.video.addEventListener(ev, () => {
        c.byUser = true;
        setTimeout(() => { c.byUser = false; }, 300);
      })
    );
  });

  /* if the preference flips mid-visit, honour it for anyone who has not chosen */
  reduce.addEventListener("change", () => clips.forEach(sync));
})();

/* ═══════════ glass word ═══════════
   Upgrades "memorable" in the hero headline with a block of refracting glass
   (glass-word.js). Strictly an enhancement: the module and three.js are only
   fetched once we know the browser can use them and the hero is on screen,
   and if anything goes wrong the untouched headline is already there. */
(function () {
  const em = document.querySelector("#heroTitle em");
  if (!em) return;

  /* Runs on phones too, down to 480px. The module is still lazy — nothing is
     fetched until the browser proves it has WebGL and the main thread goes
     idle — and glass-word.js already stops the render pass when the hero
     scrolls away, the tab is hidden, or the reader asks for reduced motion.
     Below 480px the word is too small for the refraction to read, so the
     plain headline is the better answer there. */
  if (!window.matchMedia("(min-width: 360px)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;

  /* a throwaway context is far cheaper than finding out after a 1MB download */
  let webgl = false;
  try {
    webgl = !!document.createElement("canvas").getContext("webgl2");
  } catch (err) { /* blocked or unsupported — leave the headline alone */ }
  if (!webgl) return;

  const boot = () => {
    import("./glass-word.js?v=7")
      .then((mod) => mod.initGlassWord(em))
      .catch(() => { /* offline, blocked, or no import maps: nothing to do */ });
  };

  /* let the fonts, the hero art and the first paint have the main thread */
  if ("requestIdleCallback" in window) requestIdleCallback(boot, { timeout: 2500 });
  else setTimeout(boot, 1200);
})();

/* ═══════════ journal filters ═══════════
   Two independent groups on journal.html — topic and format. A card shows
   when it matches both; "All" clears its own group. Progressive enhancement:
   the pills are inert markup until this runs, so with JS off every session
   stays on the page rather than none of them. */
(() => {
  "use strict";

  const grid = document.getElementById("jrGrid");
  if (!grid) return;

  const cards = [...grid.querySelectorAll(".jr-card")];
  const pills = [...document.querySelectorAll(".jr-pill")];
  const count = document.getElementById("jrCount");
  const empty = document.getElementById("jrEmpty");
  if (!cards.length || !pills.length) return;

  const picked = { topic: "All", format: "All" };

  const apply = () => {
    let shown = 0;
    cards.forEach((card) => {
      const ok = (picked.topic === "All" || card.dataset.topic === picked.topic)
              && (picked.format === "All" || card.dataset.format === picked.format);
      card.hidden = !ok;
      if (ok) shown++;
    });

    empty.hidden = shown > 0;

    /* the count is a live region, so it is the only announcement a filter
       press makes — it has to read as a whole sentence on its own */
    const all = picked.topic === "All" && picked.format === "All";
    const bits = [
      picked.format === "All" ? "sessions" : picked.format.toLowerCase() + (shown === 1 ? "" : "s"),
      picked.topic === "All" ? "" : "in " + picked.topic
    ].filter(Boolean).join(" ");
    count.textContent = all
      ? `Showing all ${shown} sessions`
      : `Showing ${shown} ${bits}`;
  };

  pills.forEach((pill) => {
    const kind = "topic" in pill.dataset ? "topic" : "format";
    pill.addEventListener("click", () => {
      picked[kind] = pill.dataset[kind];
      /* only repaint this pill's own group */
      pills.filter((p) => kind in p.dataset).forEach((p) => {
        const on = p === pill;
        p.classList.toggle("is-on", on);
        p.setAttribute("aria-pressed", String(on));
      });
      apply();
    });
  });

  apply();
})();

/* ═══════════ testimonial dialogs ═══════════
   The long notes ship as <details> so they work with no JS at all. The trouble
   is the wall: it is a CSS multi-column, and columns rebalance the entire flow
   whenever any item changes height — expanding a note in place shoves the card
   you just clicked hundreds of pixels up the page and throws unrelated notes
   into other columns.

   So where dialogs are available, the <details> is swapped for a button that
   opens the full testimonial over the top. The wall never reflows, and a
   six-paragraph note gets a proper reading surface instead of a 2000px column.
   <dialog> brings the focus trap, Esc, and focus restore with it. */
(() => {
  "use strict";

  const folded = [...document.querySelectorAll(".note-rest")];
  if (!folded.length || typeof HTMLDialogElement === "undefined") return;

  folded.forEach((details) => {
    const card = details.closest(".note-card");
    const name = card.querySelector(".note-name")?.textContent.trim() || "this note";

    /* the dialog shows the whole card, with the folded tail unwrapped back
       into the quote so it reads as one piece */
    const full = card.cloneNode(true);
    const quote = full.querySelector(".note-quote");
    const tail = full.querySelector(".note-rest");
    tail.querySelectorAll("p").forEach((p) => quote.appendChild(p));
    tail.remove();

    const dialog = document.createElement("dialog");
    dialog.className = "note-dialog";
    dialog.setAttribute("aria-label", `Testimonial from ${name}`);

    const close = document.createElement("button");
    close.type = "button";
    close.className = "note-close";
    close.setAttribute("aria-label", "Close");
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    dialog.append(close, full);
    document.body.appendChild(dialog);

    const open = document.createElement("button");
    open.type = "button";
    open.className = "note-more";
    open.innerHTML = `Read more<span class="sr-only"> of ${name}&#8217;s note</span>`;

    details.replaceWith(open);

    open.addEventListener("click", () => dialog.showModal());
    close.addEventListener("click", () => dialog.close());
    /* click-outside-to-close, which <dialog> does not give us */
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  });
})();

/* ═══════════ the scrapbook spiral ═══════════
   Scroll inside .spiral-track becomes travel along the helix. Every blade's
   seat on the cylinder is static CSS computed from --i; this only moves the
   parent, so the per-frame cost is one transform no matter how many
   photographs there are.

   Driven from JS rather than `animation-timeline: scroll()` so it behaves the
   same in every browser — scroll-driven animations are still uneven across
   Safari and Firefox. The maths is the same either way: progress through the
   sticky run maps to one rotation and one lift.

   The section starts in its flat-grid fallback and only becomes a helix once
   this runs, so a visitor without JS still gets the pictures. */
(() => {
  const section = document.getElementById("spiral");
  const track   = document.getElementById("spiralTrack");
  const helix   = document.getElementById("spiralHelix");
  if (!section || !track || !helix) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const blades = helix.children.length;
  if (!blades) return;

  /* the last blade has to reach the front, so the sweep is one step short */
  const spans = blades - 1;

  const num = (name, fallback) => {
    const v = parseFloat(getComputedStyle(section).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };

  /* A blade steps down by --step-y of its own height, and its height is 3/4
     of --card via the 4/3 ratio. Both are read from the stylesheet rather
     than hard-coded here: they change at the breakpoints, and a copy of the
     number in JS would silently drift from the one doing the layout. */
  let slide = 45, rise = 47;
  const readVars = () => {
    slide = num("--slide-deg", 45);
    rise  = num("--card", 150) * 0.75 * (num("--step-y", 42) / 100);
  };

  let ticking = false;
  const draw = () => {
    ticking = false;
    const r = track.getBoundingClientRect();
    const travel = r.height - window.innerHeight;
    /* 0 as the stage pins, 1 as it releases */
    const p = travel > 0 ? Math.min(1, Math.max(0, -r.top / travel)) : 0;
    helix.style.setProperty("--rot", (-p * spans * slide).toFixed(2) + "deg");
    helix.style.setProperty("--lift", (-p * spans * rise).toFixed(1) + "px");
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(draw);
  };

  const enable = () => {
    readVars();
    section.classList.add("is-live");
    draw();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { readVars(); draw(); }, { passive: true });
  };

  if (!reduce.matches) enable();
  reduce.addEventListener?.("change", (e) => {
    if (e.matches) section.classList.remove("is-live");
    else enable();
  });
})();
