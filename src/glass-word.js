/* ═══════════ glass word ═══════════
   A block of refracting glass that drifts across the word "memorable" in the
   hero headline.

   How it works, because the trick is not obvious:

   MeshPhysicalMaterial's `transmission` only bends light coming from things
   that are *inside the WebGL scene*. It cannot refract the DOM sitting behind
   a transparent canvas. So for the glass to actually distort the word, the
   word has to be in the scene — it is redrawn onto a 2D canvas (same font,
   same size, same tracking as the DOM copy) and hung on a plane behind the
   glass.

   That plane also has to be opaque: three.js builds the refraction backdrop
   from the opaque render list only, and skips transparent objects entirely.
   Leaving it transparent is what makes glass look like milk — three then
   clears the refraction buffer to half-alpha white, and that veil is in
   every pixel of the glass, no material setting can take it back out.

   So the plane is fully opaque: the hero's own colour field, sampled off the
   page, with the word painted onto it. The trick that keeps it from showing
   as a pale rectangle over the real hero is that it renders *only into the
   refraction buffer* — colorWrite is switched on solely when a render target
   is bound. On the page itself the canvas stays completely transparent apart
   from the glass, and every word you actually read is the untouched DOM text
   underneath.

   Nothing here touches the markup. The real <em> stays exactly where it was,
   fully selectable and readable to a screen reader — the opaque canvas simply
   paints over it. If any of this fails to boot, the untouched headline is
   still sitting underneath.

   To tweak: PAD (how much room the glass gets), GLASS (the material), and the
   drift/tumble speeds in frame(). */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/* The hero's colour field where the headline sits, sampled off the rendered
   page. Only ever seen *through* the glass — this is the refraction backdrop
   and is never painted onto the page itself. Re-sample if the hero palette
   changes, or the glass will carry the old colour inside it. */
const FIELD = { light: "#F5F6F9", deep: "#E9ECF8" };

/* room around the word for the glass to move in, as a fraction of its font
   size. the canvas is fully transparent, so this can be generous — it only
   decides how far the glass is allowed to roam. lopsided on purpose: the
   glass is lifted to overflow upward into the hero's padding rather than
   downward onto the next line of the headline */
const PAD = { x: 0.62, top: 0.90, bottom: 0.32 };

const GLASS = {
  radius: 0.50,   /* knot size as a fraction of the word's height */
  depth: 0.75,    /* how far the word sits behind it, ditto */
  lift: 0.34,     /* how far above the word's middle it rides, ditto. it is
                     taller than the line it sits on, and the room upward is
                     empty hero padding while the room downward is "through" —
                     and now that the glass is opaque, dipping into that word
                     truncates its ascenders outright rather than veiling them */
  drift: 0.16,    /* rad/s of the horizontal sweep */
  tumble: 0.13    /* rad/s of the slowest rotation axis */
};

export async function initGlassWord(em) {
  const h1 = em.closest("h1");
  if (!h1) return;

  const word = em.textContent.trim();
  if (!word) return;

  /* the canvas copy has to be drawn in the real font, not the fallback */
  if (document.fonts && document.fonts.ready) await document.fonts.ready;

  /* On a phone the knot covers a far larger share of the headline than it
     does on a desktop, so the same glass reads as a solid lump sitting on the
     word. `small` tunes it lighter: thinner glass bends the letters less and
     milder dispersion drops the colour fringing, which together is what
     "more transparent" actually looks like. The canvas is also faded a touch
     in CSS — only the knot is painted to it, so that fades the glass alone. */
  const small = window.matchMedia("(max-width: 700px)").matches;

  /* The knot reads small against a phone headline, so it grows ~30%. The
     stage has to grow with it or the extra size is clipped off: the canvas
     is the only thing the render can paint into. The knot rides above the
     word's middle, so the top padding carries most of the increase. */
  const RADIUS = small ? 0.64 : GLASS.radius;
  const pads = small ? { x: 0.74, top: 1.20, bottom: 0.34 } : PAD;

  /* Phones ship DPR 3; the canvas is only as wide as one word, but the
     transmission pass renders a scene texture every frame, so trim the
     ceiling on small screens where the extra samples buy nothing visible. */
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);

  /* ── the stage: a canvas pinned over the word, inside the h1 ── */
  const canvas = document.createElement("canvas");
  canvas.className = "glass-stage";
  canvas.setAttribute("aria-hidden", "true");

  /* ── the backdrop texture: paper, with the word painted back onto it ── */
  const tc = document.createElement("canvas");
  const tx = tc.getContext("2d");

  /* The word can be wrapped at the instant we first look — a narrow screen, a
     font still settling, a device mid-rotation. Returning here meant the
     effect never appeared at all on phones, even once the layout settled. So
     wait for a single-line measurement instead, and give up only if one never
     arrives. (reflow() already handles wrapping that happens later.) */
  let box = measure();
  if (!box) box = await new Promise((resolve) => {
    let settled = false;
    const done = (v) => {
      if (settled) return;
      settled = true;
      ro.disconnect();
      clearTimeout(timer);
      resolve(v);
    };
    const ro = new ResizeObserver(() => { const m = measure(); if (m) done(m); });
    ro.observe(h1);
    const timer = setTimeout(() => done(null), 6000);
  });
  if (!box) return;                    /* never settled on one line — stand down */

  let renderer, scene, camera, plane, glass, texture, envRT;
  try {
    build();
  } catch (err) {
    return;                            /* no context, no effect, no harm */
  }

  h1.appendChild(canvas);
  layout();
  renderer.render(scene, camera);
  canvas.classList.add("is-lit");

  /* ── geometry ── */

  function measure() {
    /* one rect means the word sits on a single line; more means it broke
       across two, and the effect has nothing sensible to sit on */
    const rects = em.getClientRects();
    if (rects.length !== 1) return null;

    const r = rects[0];
    const host = h1.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(em).fontSize);
    const px = fs * pads.x, pt = fs * pads.top, pb = fs * pads.bottom;

    return {
      fs,
      left: r.left - host.left - px,
      top: r.top - host.top - pt,
      width: r.width + px * 2,
      height: r.height + pt + pb,
      wordX: px,                       /* the word's box, inside the stage */
      wordY: pt,
      wordW: r.width,
      wordH: r.height,
      /* the padding is lopsided, so the word's middle is not the canvas's
         middle — this is the offset between them, in world units (y up) */
      midY: (pb - pt) / 2
    };
  }

  function paint() {
    tc.width = Math.round(box.width * dpr);
    tc.height = Math.round(box.height * dpr);
    tx.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* opaque, or there is no refraction backdrop — see the note up top. the
       gradient runs the way the hero's own field does, lighter to the top
       right, so what shows inside the glass matches its surroundings */
    const field = tx.createLinearGradient(box.width, 0, 0, box.height);
    field.addColorStop(0, FIELD.light);
    field.addColorStop(1, FIELD.deep);
    tx.fillStyle = field;
    tx.fillRect(0, 0, box.width, box.height);

    const cs = getComputedStyle(em);
    tx.font = `${cs.fontStyle} ${cs.fontWeight} ${box.fs}px ${cs.fontFamily}`;
    if ("letterSpacing" in tx) {
      tx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    }
    tx.fillStyle = cs.color;
    tx.textAlign = "left";
    tx.textBaseline = "alphabetic";

    const m = tx.measureText(word);
    const ascent = m.fontBoundingBoxAscent || m.actualBoundingBoxAscent || box.fs * 0.8;

    /* Bricolage Grotesque ships no italic, so both the DOM and the canvas are
       slanting it synthetically — and they disagree by a hair, as they do
       about trailing letter-spacing. Squeeze the drawn word onto the exact
       width the DOM copy occupies so the words either side still line up. */
    const fit = m.width > 0 ? box.wordW / m.width : 1;

    tx.save();
    tx.translate(box.wordX, box.wordY + ascent);
    tx.scale(fit, 1);
    tx.fillText(word, 0, 0);
    tx.restore();

    if (texture) texture.needsUpdate = true;
  }

  function build() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(dpr);
    renderer.setClearAlpha(0);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(20, 1, 1, 4000);

    /* a small room, blurred, is all the reflections this needs */
    const pmrem = new THREE.PMREMGenerator(renderer);
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();                   /* the texture outlives the generator */

    paint();
    texture = new THREE.CanvasTexture(tc);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    plane = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, depthWrite: false })
    );
    /* The whole backdrop lives only in the refraction buffer — the one pass
       where a render target is bound. That is what lets it be opaque enough
       to refract properly while the canvas over the page stays clear. */
    plane.onBeforeRender = (r) => {
      plane.material.colorWrite = r.getRenderTarget() !== null;
    };
    scene.add(plane);

    glass = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1, 0.30, 320, 44, 2, 3),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0,
        transmission: 1,
        /* now that the backdrop is opaque this can carry real weight: the
           letters behind lens properly instead of just tinting. kept low all
           the same: the glass is opaque now, so whatever it displaces is
           what you read, and too much of this scrambles the word */
        thickness: small ? 0.10 : 0.25,
        ior: small ? 1.35 : 1.5,
        dispersion: small ? 1.2 : 3,
        /* No attenuation tint. Earlier versions needed one to fight the
           half-alpha white veil; with a proper backdrop the glass is clear
           on its own and a tint only makes it look like plastic. */
        /* the faintest thin-film sheen; enough to catch a colour on the rim
           without tipping the whole thing into oil-slick */
        iridescence: small ? 0.07 : 0.15,
        iridescenceIOR: 1.3,
        /* a polished lacquer coat over the glass — this is most of what makes
           it read as expensive rather than as a soap bubble */
        /* a full clearcoat over clear glass reads as glazed porcelain, not
           crystal — enough here for a crisp rim and no more */
        clearcoat: 0.4,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.15,
        toneMapped: false
      })
    );
    scene.add(glass);

    /* RoomEnvironment lights the glass softly and evenly; one hard key from
       the upper left is what puts an actual glint on the edges */
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(-1, 1.4, 1);
    scene.add(key);
  }

  /* size everything in CSS pixels, so one world unit is one pixel and the
     canvas word lands exactly where the DOM word was */
  function layout() {
    canvas.style.left = `${box.left}px`;
    canvas.style.top = `${box.top}px`;
    canvas.style.width = `${box.width}px`;
    canvas.style.height = `${box.height}px`;

    renderer.setSize(box.width, box.height, false);

    /* the glass sits on the framing plane at z = 0, so its on-screen size is
       exactly what we ask for; the backdrop drops behind it and grows to keep
       filling the frame */
    const dist = box.height * 4;
    const gap = box.wordH * GLASS.depth;
    camera.fov = 2 * Math.atan(box.height / 2 / dist) * 180 / Math.PI;
    camera.aspect = box.width / box.height;
    camera.position.z = dist;
    camera.updateProjectionMatrix();

    const spread = (dist + gap) / dist;
    plane.position.z = -gap;
    plane.scale.set(box.width * spread, box.height * spread, 1);

    glass.scale.setScalar(box.wordH * RADIUS);
    glass.position.y = box.midY + box.wordH * GLASS.lift;
  }

  function reflow() {
    const next = measure();
    if (!next) {                       /* wrapped after a resize — stand down */
      canvas.hidden = true;
      return;
    }
    canvas.hidden = false;
    box = next;
    paint();
    layout();
    if (!running) renderer.render(scene, camera);
  }

  /* ── motion ── */

  const pointer = new THREE.Vector2();
  const clock = new THREE.Clock();
  let running = false;

  function frame() {
    const t = clock.getElapsedTime();
    const reach = Math.max(0, (box.wordW - box.wordH * RADIUS * 2.6) / 2);

    glass.position.x = Math.sin(t * GLASS.drift) * reach;
    glass.position.y = box.midY + box.wordH * GLASS.lift
                     + Math.sin(t * 0.23 + 1.1) * box.wordH * 0.04;
    glass.rotation.x = t * GLASS.tumble + pointer.y * 0.25;
    glass.rotation.y = t * GLASS.tumble * 1.45 + pointer.x * 0.3;

    renderer.render(scene, camera);
  }

  function start() {
    if (running || canvas.hidden) return;
    running = true;
    clock.start();
    renderer.setAnimationLoop(frame);
  }

  function stop() {
    if (!running) return;
    running = false;
    renderer.setAnimationLoop(null);
    clock.stop();
  }

  /* the hero scrolls away; there is no reason to keep a refraction pass alive
     for a canvas nobody can see */
  let onScreen = true;
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  }, { threshold: 0 });
  io.observe(h1);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function sync() {
    if (onScreen && !document.hidden && !reduce.matches) start();
    else stop();
  }

  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener("change", () => {
    sync();
    if (reduce.matches) {              /* hold a still pose rather than blank */
      glass.position.set(0, box.midY + box.wordH * GLASS.lift, 0);
      glass.rotation.set(0.6, 0.4, 0);
      renderer.render(scene, camera);
    }
  });

  window.addEventListener("pointermove", (e) => {
    const r = h1.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  }, { passive: true });

  /* the headline is sized in vw, so a window resize changes the word's
     metrics; a ResizeObserver on top of that catches anything that reshapes
     the h1 without the viewport moving */
  let pending = 0;
  const settle = () => {
    clearTimeout(pending);
    pending = setTimeout(reflow, 120);
  };
  window.addEventListener("resize", settle, { passive: true });
  new ResizeObserver(settle).observe(h1);

  sync();
}
