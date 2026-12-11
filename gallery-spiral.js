(function () {
  "use strict";

  /* Every photograph on the site: src, title, scene, home section */
  const PHOTOS = window.TML_PHOTOS || [];
  /* responsive WebP variants (img-sets.js): phones fetch ~100KB files instead of full-size originals */
  const setSS = (img, src, sizes) => { const ss = window.TML_SS ? window.TML_SS(src) : ""; if (ss) { img.sizes = sizes; img.srcset = ss; } };

  const N = PHOTOS.length;
  const STEP = 360 / 8;             /* 8 frames per revolution → 3 turns,
                                       45° apart so frames never overlap */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const world  = document.getElementById("sgWorld");
  const meta   = document.getElementById("sgMeta");
  const elNo   = document.getElementById("sgNo");
  const elTitle= document.getElementById("sgTitle");
  const elCat  = document.getElementById("sgCat");
  const elNow  = document.getElementById("sgNow");
  const elTotal= document.getElementById("sgTotal");
  const hint   = document.getElementById("sgHint");
  const rail   = document.getElementById("sgRail");
  const spacer = document.getElementById("sgSpacer");
  const list   = document.getElementById("sgList");

  elTotal.textContent = String(N).padStart(2, "0");

  /* chapters, in home-page order, straight from the shared photo list (site-data.js) */
  const CATS = [];
  PHOTOS.forEach((p) => { if (CATS.indexOf(p.c) < 0) CATS.push(p.c); });
  if (rail && !rail.children.length) CATS.forEach((c) => { const a = document.createElement("a"); a.href = "#"; a.dataset.cat = c; a.textContent = c; rail.appendChild(a); });

  /* ---- Reduced-motion fallback: plain captioned list ---- */
  if (reduce && !window.matchMedia("(max-width: 700px)").matches) {
    PHOTOS.forEach((p, i) => {
      const f = document.createElement("figure");
      const img = document.createElement("img");
      setSS(img, p.src, "100vw");
      img.src = p.src; img.alt = p.a || p.t; img.loading = "lazy";
      const cap = document.createElement("figcaption");
      cap.textContent = String(i + 1).padStart(2, "0") + " — " + p.t + " · " + p.c;
      f.appendChild(img); f.appendChild(cap);
      list.appendChild(f);
    });
    return;
  }

  /* ---- MOBILE: lightweight 2D scroll gallery -------------------------------
     The helix is a captured/virtual scroll that fights touch devices AND keeps
     every full-size image in a 3D layer — which crashes iOS Safari on memory.
     On phones we render a plain native scroll instead. The frame nearest the
     screen centre scales up; the rest scale down — pure 2D, driven by a single
     IntersectionObserver (no per-frame loop), and off-screen frames are dropped
     from rendering via content-visibility so their images don't stay decoded.
     Desktop is untouched (this branch returns before the helix code runs). ---- */
  if (window.matchMedia("(max-width: 700px)").matches) {
    buildMobileGrid();
    return;
  }

  /* ---- MOBILE (current): the "every frame" contact sheet ----
     Same reading as Scene.html with no chapter picked: a two-column masonry of
     every photograph at its native aspect ratio, captioned, revealed on scroll.
     No heading, no 3D. Tapping a frame opens it full-screen right here (swipe or
     arrows to move through the set) instead of leaving the page. */
  function buildMobileGrid() {
    document.body.classList.add("sg-grid");
    const wrap = document.createElement("main");
    wrap.className = "eg-wrap";
    const flow = document.createElement("div");
    flow.className = "eg-flow";
    wrap.appendChild(flow);
    document.body.appendChild(wrap);

    const ROW = 8, GAP = 8;   /* must match .eg-flow grid-auto-rows / gap */
    const tiles = [];
    PHOTOS.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "eg-item";
      b.setAttribute("aria-label", "Open " + p.t + " — " + p.c);
      const img = document.createElement("img");
      setSS(img, p.src, "50vw");
      img.src = p.src; img.alt = p.a || p.t;
      img.loading = i < 4 ? "eager" : "lazy";
      img.decoding = "async";
      const cap = document.createElement("span");
      cap.className = "eg-cap";
      cap.innerHTML = '<span class="no">/ ' + String(i + 1).padStart(2, "0") + '</span><span class="t"></span>';
      cap.querySelector(".t").textContent = p.t;
      b.appendChild(img); b.appendChild(cap);
      b.addEventListener("click", () => openView(i, b));
      flow.appendChild(b);
      tiles.push({ el: b, img: img, ar: window.TML_AR ? window.TML_AR(p.src) : 0 });
    });

    /* span from the known aspect ratio right away, so unloaded tiles hold their space and lazy-loading works */
    const size = (t) => {
      const w = t.img.naturalWidth, h = t.img.naturalHeight, ar = w && h ? w / h : t.ar;
      if (!ar) return;
      t.el.style.gridRowEnd = "span " + Math.ceil((t.el.clientWidth / ar + GAP) / (ROW + GAP));
    };
    tiles.forEach(size);
    tiles.forEach((t) => { if (t.img.complete && t.img.naturalWidth) size(t); else t.img.addEventListener("load", () => size(t)); });
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => tiles.forEach(size), 120); });

    /* reveal + live counter (the frame crossing the middle of the screen) */
    const rev = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rev.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    const mid = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) elNow.textContent = String(tiles.findIndex((t) => t.el === en.target) + 1).padStart(2, "0"); }), { rootMargin: "-48% 0px -48% 0px" });
    tiles.forEach((t) => { rev.observe(t.el); mid.observe(t.el); });

    /* ---- full-screen viewer ---- */
    const lb = document.createElement("div");
    lb.className = "eg-lb";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML =
      '<button type="button" class="eg-x" aria-label="Close photo">✕</button>' +
      '<figure class="eg-fig"><img alt="" /><figcaption><span class="k"></span><span class="t"></span><span class="m"></span></figcaption></figure>' +
      '<button type="button" class="eg-nav eg-prev" aria-label="Previous photo">←</button>' +
      '<span class="eg-pos"></span>' +
      '<button type="button" class="eg-nav eg-next" aria-label="Next photo">→</button>';
    document.body.appendChild(lb);
    const lImg = lb.querySelector("img"), lK = lb.querySelector(".k"), lT = lb.querySelector("figcaption .t"), lM = lb.querySelector(".m"), lPos = lb.querySelector(".eg-pos");
    let cur = 0, from = null, ht = 0;
    const show = (i) => {
      cur = (i + N) % N;
      const p = PHOTOS[cur];
      lImg.classList.remove("on");
      lImg.onload = () => lImg.classList.add("on");
      lImg.removeAttribute("srcset"); setSS(lImg, p.src, "100vw");
      lImg.src = p.src; lImg.alt = p.a || p.t;
      if (lImg.complete && lImg.naturalWidth) lImg.classList.add("on");
      lK.textContent = p.c; lT.textContent = p.t; lM.textContent = p.m || "";
      lPos.textContent = String(cur + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
    };
    function openView(i, btn) {
      clearTimeout(ht); from = btn; show(i);
      lb.hidden = false; document.body.style.overflow = "hidden";
      requestAnimationFrame(() => lb.classList.add("open"));
    }
    const closeView = () => {
      lb.classList.remove("open"); document.body.style.overflow = "";
      ht = setTimeout(() => { lb.hidden = true; }, 300);
      if (from) from.focus({ preventScroll: true });
    };
    lb.querySelector(".eg-x").addEventListener("click", closeView);
    lb.querySelector(".eg-prev").addEventListener("click", () => show(cur - 1));
    lb.querySelector(".eg-next").addEventListener("click", () => show(cur + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) closeView(); });
    window.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeView(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    });
    let sx = 0, sy = 0;
    lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) show(cur + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) closeView();   /* swipe down to close */
    }, { passive: true });
  }

  function buildMobileScroll() {
    document.body.classList.add("sg-scroll");
    buildBrutalShapes();

    const SCENES = CATS;

    const track = document.createElement("div");
    track.className = "mg-track";
    const items = [];
    PHOTOS.forEach((p, i) => {
      const card = document.createElement("a");
      card.className = "mg-card";
      card.href = "scene.html?cat=" + encodeURIComponent(p.h);
      card.setAttribute("aria-label", p.t + " — " + p.c);
      card.innerHTML =
        '<img class="mg-photo" src="' + p.src + '" alt="' + String(p.a || p.t).replace(/"/g, "&quot;") + '" decoding="async" ' +
          (i < 2 ? 'fetchpriority="high"' : 'loading="lazy"') + ">" +
        '<span class="mg-no">/ ' + String(i + 1).padStart(2, "0") + "</span>" +
        '<div class="mg-cap">' +
          '<span class="cat">' + p.c + "</span>" +
          '<h2 class="t">' + p.t + "</h2>" +
          '<span class="m">' + (p.m || "") + "</span>" +
        "</div>";
      track.appendChild(card);
      items.push(card);
    });
    document.body.appendChild(track);

    /* scene dots */
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "mg-dots";
    SCENES.forEach(() => dotsWrap.appendChild(document.createElement("i")));
    document.body.appendChild(dotsWrap);
    const dots = Array.from(dotsWrap.children);

    /* first-run scroll cue */
    const cue = document.createElement("div");
    cue.className = "mg-cue"; cue.textContent = "Scroll";
    document.body.appendChild(cue);

    let curScene = -1, scrolled = false;

    /* A narrow band across the screen centre. Whichever card overlaps it is the
       "mid" card → scales up, captions bloom in. CSS transitions do the smooth
       grow/shrink, so there is NO JavaScript animation loop running. */
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) { en.target.classList.remove("is-mid"); return; }
        const i = items.indexOf(en.target);
        if (i < 0) return;
        en.target.classList.add("is-mid");
        elNow.textContent = String(i + 1).padStart(2, "0");
        const sc = SCENES.indexOf(PHOTOS[i].c);
        if (sc !== curScene) { curScene = sc; dots.forEach((d, k) => d.classList.toggle("on", k === sc)); }
      });
    }, { rootMargin: "-46% 0px -46% 0px", threshold: 0 });
    items.forEach((c) => io.observe(c));

    window.addEventListener("scroll", () => {
      if (!scrolled && (window.scrollY || window.pageYOffset || 0) > 30) {
        scrolled = true; cue.classList.add("gone");
      }
    }, { passive: true });

    /* fable-style bulge on the 2D list: photos swell inside their frames
       with scroll velocity via a CSS var, easing back when the scroll
       settles. */
    let lastY = window.scrollY || 0, velY = 0, stretching = false;
    function stretchLoop() {
      velY *= 0.88;
      const s = 1 + Math.min(0.14, Math.abs(velY) * 0.0016);
      if (s > 1.004) {
        track.style.setProperty("--vbulge", s.toFixed(3));
        requestAnimationFrame(stretchLoop);
      } else {
        track.style.setProperty("--vbulge", "1");
        stretching = false;
      }
    }
    window.addEventListener("scroll", () => {
      const yNow = window.scrollY || 0;
      velY = velY * 0.7 + (yNow - lastY) * 0.3;
      lastY = yNow;
      if (!stretching) { stretching = true; requestAnimationFrame(stretchLoop); }
    }, { passive: true });
  }

  /* ---- Brutalist scroll-kinetic background (mobile full list only) ----
     A handful of raw geometric blocks — square outline, solid bar, a cross,
     a triangle, a rule — fixed to the viewport behind the photo column.
     Each drifts and spins on its own sine-driven path keyed off scroll
     position, so the motion is continuous and reversible (scroll up, it
     runs backward) rather than a one-shot entrance animation. No 3D, no
     blur: flat fills/outlines only. Skips entirely under reduced motion. */
  function buildBrutalShapes() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const svgNS = "http://www.w3.org/2000/svg";
    const SHAPE_DEFS = {
      "sq":      { vb: "0 0 58 58",   d: "M29,2 C45,2 56,15 56,29 C56,45 45,56 29,56 C13,56 2,45 2,29 C2,13 13,2 29,2 Z", op: 0.55 },
      "bar":     { vb: "0 0 140 14",  d: "M0,7 C35,-4 70,18 105,4 C122,-3 132,10 140,7", op: 0.5 },
      "cross-a": { vb: "0 0 40 10",   d: "M0,5 C10,-2 20,12 30,5 C35,1 38,8 40,5", op: 0.6 },
      "cross-b": { vb: "0 0 10 40",   d: "M5,0 C-2,10 12,20 5,30 C1,35 8,38 5,40", op: 0.6 },
      "tri":     { vb: "0 0 60 20",   d: "M0,20 C15,5 30,25 45,8 C52,1 56,10 60,3", op: 0.5 },
      "rule":    { vb: "0 0 220 16",  d: "M0,8 C30,-6 55,20 85,6 C115,-8 140,20 170,4 C185,-4 200,14 220,8", op: 0.35 },
    };

    const bg = document.createElement("div");
    bg.className = "mg-bg";
    bg.setAttribute("aria-hidden", "true");
    const specs = [
      { cls: "sq",     ax: 5,  ay: 12, freq: 0.0021, rot: 0.05,  baseRot: 6   },
      { cls: "bar",    ax: 9,  ay: 4,  freq: 0.0015, rot: -0.03, baseRot: -3  },
      { cls: "cross-a",ax: 4,  ay: 8,  freq: 0.0032, rot: 0.08,  baseRot: 0   },
      { cls: "cross-b",ax: 4,  ay: 8,  freq: 0.0032, rot: 0.08,  baseRot: 90  },
      { cls: "tri",    ax: 7,  ay: 11, freq: 0.0018, rot: -0.06, baseRot: 32  },
      { cls: "rule",   ax: 13, ay: 3,  freq: 0.0026, rot: 0,     baseRot: 0   },
    ];
    const shapes = specs.map((s) => {
      const def = SHAPE_DEFS[s.cls];
      const el = document.createElementNS(svgNS, "svg");
      el.setAttribute("viewBox", def.vb);
      el.setAttribute("preserveAspectRatio", "none");
      el.classList.add("mg-shape", s.cls);
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", def.d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "rgba(255,255,255," + def.op + ")");
      path.setAttribute("stroke-width", "1");
      path.setAttribute("vector-effect", "non-scaling-stroke");
      path.setAttribute("stroke-linecap", "round");
      el.appendChild(path);
      bg.appendChild(el);
      return Object.assign({ el }, s);
    });
    document.body.appendChild(bg);

    let ticking = false;
    function render() {
      const y = window.scrollY || window.pageYOffset || 0;
      shapes.forEach((s) => {
        const tx = Math.sin(y * s.freq) * s.ax;
        const ty = Math.cos(y * s.freq * 1.3) * s.ay;
        const rot = s.baseRot + ((y * s.rot) % 360);
        s.el.style.transform = "translate(" + tx.toFixed(2) + "vw, " + ty.toFixed(2) + "vh) rotate(" + rot.toFixed(1) + "deg)";
      });
      ticking = false;
    }
    render();
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(render); }
    }, { passive: true });
  }

  /* ---- Build the helix ---- */
  const cards = [];
  const imgs = [];
  PHOTOS.forEach((p, i) => {
    const card = document.createElement("a");
    card.className = "sg-card";
    card.href = "scene.html?cat=" + encodeURIComponent(p.h) + "#" + encodeURIComponent(p.h);   /* hash too: some hosts drop the query on navigation */
    card.setAttribute("aria-label", p.t + " — " + p.c);
    const im = document.createElement("img");
    setSS(im, p.src, "(max-width:1100px) 30vw, 20vw");
    im.src = p.src; im.alt = p.a || p.t;
    im.loading = i < 14 ? "eager" : "lazy";
    im.decoding = "async";
    card.appendChild(im);
    imgs.push(im);
    const no = document.createElement("span");
    no.className = "sg-card-no";
    no.textContent = "/ " + String(i + 1).padStart(2, "0");
    card.appendChild(no);
    card.addEventListener("mouseenter", () => { hoverIdx = i; });
    card.addEventListener("mouseleave", () => { if (hoverIdx === i) hoverIdx = -1; });
    world.appendChild(card);
    cards.push(card);
  });

  /* hover pop: eased per-card scale */
  let hoverIdx = -1;
  const pop = new Array(N).fill(0);
  /* organic bulge — spring-driven swell factor fed by scroll speed */
  let sm = 0, smV = 0;

  /* ---- Geometry (recomputed on resize) ---- */
  let R = 0, ySpace = 0, perItem = 1, mobile = false;
  function layout() {
    const vw = window.innerWidth, vh = window.innerHeight;
    mobile = vw <= 700;
    if (mobile) {
      /* tighter radius so frames stay fully on-screen on a narrow phone */
      R = Math.max(Math.min(vw * 0.30, 220), 110);
      ySpace = Math.max(Math.min(vh * 0.095, 92), 54);
    } else {
      R = Math.max(Math.min(vw * 0.38, 600), 240);        /* spread across view */
      ySpace = Math.max(Math.min(vh * 0.115, 110), 64);   /* dense coil — full helix visible above & below */
    }
    perItem = vh * 0.55;               /* virtual px of input per frame */
  }
  layout();
  let forceDraw = true;   /* request one full draw pass (init / resize) */
  window.addEventListener("resize", () => { layout(); forceDraw = true; });

  /* ---- Infinite virtual scroll: wheel / touch / keys drive an unbounded
     position; the helix wraps modulo N (24 × 45° = 3 exact turns) so you can
     scroll forever in either direction. ---- */
  document.body.classList.add("sg-3d");
  spacer.style.display = "none";
  let f = 0, target = 0, cur = -1, moved = false;

  /* ---- Idle auto-drift: when the user isn't actively scrolling, the spiral
     turns on its own, very slowly. Any input resets the idle timer. ---- */
  const IDLE_MS    = 1400;     /* wait this long after last input before drifting */
  const AUTO_SPEED = 0.0014;   /* frames advanced per animation frame (~1 frame / 12s) */
  let lastInput = performance.now();
  const noteInput = () => { lastInput = performance.now(); };

  window.addEventListener("wheel", (e) => {
    target += e.deltaY / perItem;
    moved = true;
    noteInput();
  }, { passive: true });

  let touchY = null;
  window.addEventListener("touchstart", (e) => {
    if (e.touches.length) touchY = e.touches[0].clientY;
    noteInput();
  }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (touchY === null || !e.touches.length) return;
    e.preventDefault();
    const y = e.touches[0].clientY;
    target += (touchY - y) / (perItem * 0.45);   /* finger-tuned ratio */
    touchY = y;
    moved = true;
    noteInput();
  }, { passive: false });
  window.addEventListener("touchend", () => { touchY = null; noteInput(); });

  const wrap = (d) => d - N * Math.round(d / N);   /* shortest signed distance */

  /* ---- Cursor parallax: the whole spiral leans subtly toward the mouse ---- */
  let mx = 0, my = 0, pmx = 0, pmy = 0;     /* -0.5..0.5 target / eased */
  window.addEventListener("mousemove", (e) => {
    mx = e.clientX / window.innerWidth  - 0.5;
    my = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  /* ---- Scroll → spiral ---- */

  /* Per-element write caches — we only touch the DOM when a value actually
     changes. This is the core smoothness fix: when the spiral is settled the
     loop produces identical strings and performs ZERO style writes, so the
     browser does no recalc/paint. During motion, values are quantized so the
     (expensive) grayscale filter repaints in coarse steps, not every frame. */
  const cT = new Array(N).fill("");
  const cI = new Array(N).fill("");
  const cO = new Array(N).fill("");
  const cF = new Array(N).fill("");
  const cZ = new Array(N).fill(0);
  const cPE = new Array(N).fill("");
  const cFront = new Array(N).fill(false);
  const cHover = new Array(N).fill(false);
  let cWorld = "", cMeta = "";
  const q = (v, s) => Math.round(v / s) * s;   /* quantize to step s */

  function setMeta(i) {
    if (i === cur) return;
    cur = i;
    const p = PHOTOS[i];
    /* fade out, swap, fade back in */
    meta.classList.add("swap");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        elNo.textContent = "( " + String(i + 1).padStart(2, "0") + " )";
        elTitle.textContent = p.t;
        elCat.textContent = p.c;
        meta.classList.remove("swap");
      });
    });
    elNow.textContent = String(i + 1).padStart(2, "0");
    /* highlight scene on the rail */
    const links = rail.querySelectorAll("a");
    links.forEach((a) => a.classList.toggle("on", a.dataset.cat === p.c));
  }

  function render(now) {
    requestAnimationFrame(render);

    /* idle → drift the spiral forward at a slow, constant crawl */
    if (now - lastInput > IDLE_MS) target += AUTO_SPEED;

    const vel = (target - f) * 0.085;              /* this frame's motion  */
    f += vel;
    if (Math.abs(target - f) < 0.0004) f = target;

    /* fable-style organic bulge: an underdamped spring chases scroll
       velocity, so frames swell as motion picks up and settle back with a
       soft, natural overshoot — never a hard linear stretch. */
    const sTgt = Math.min(0.22, Math.abs(vel) * 1.1);
    smV += (sTgt - sm) * 0.16;
    smV *= 0.8;
    sm += smV;
    if (sTgt === 0 && Math.abs(sm) < 0.0008 && Math.abs(smV) < 0.0008) { sm = 0; smV = 0; }

    /* eased cursor parallax — snap to target once it's imperceptibly close so
       the loop can fully settle (otherwise it animates forever by a hair). */
    pmx += (mx - pmx) * 0.06;
    pmy += (my - pmy) * 0.06;
    if (Math.abs(mx - pmx) < 0.0005) pmx = mx;
    if (Math.abs(my - pmy) < 0.0005) pmy = my;

    /* hover pops ease toward 0/1; track whether any are still moving */
    let popActive = false;
    for (let i = 0; i < N; i++) {
      const tgt = hoverIdx === i ? 1 : 0;
      pop[i] += (tgt - pop[i]) * 0.16;
      if (Math.abs(tgt - pop[i]) < 0.002) pop[i] = tgt;
      else popActive = true;
    }

    /* Nothing moving? Skip the entire per-card pass — no compute, no DOM
       writes, no paint. This is what keeps it buttery when settled or idle. */
    const moving = (f !== target) || (pmx !== mx) || (pmy !== my) || popActive || sm !== 0 || smV !== 0;
    if (!moving && !forceDraw) { hint.classList.toggle("gone", moved); return; }
    forceDraw = false;

    /* wrapped position 0..N — the infinite loop anchor */
    const fm = ((f % N) + N) % N;

    /* scroll-velocity distortion — the helix leans into the motion, relaxing
       flat when the scroll settles. */
    const v = Math.max(-1.6, Math.min(1.6, vel * 10));
    const lean = v * 2.2;
    const rot = pmx * 7;                           /* parallax swings the helix */

    const wt =
      "translate(-50%, -50%) rotateX(" + (-3 + pmy * -5 + lean).toFixed(2) + "deg) rotateY(" + rot.toFixed(3) + "deg)";
    if (wt !== cWorld) { world.style.transform = wt; cWorld = wt; }

    for (let i = 0; i < N; i++) {
      const d = wrap(i - fm);                       /* wrapped helix offset */
      const a = (d * STEP + rot) * Math.PI / 180;   /* effective angle      */
      const c = Math.cos(a);                        /* 1 = front, -1 = back */
      const y = d * ySpace;
      /* MOBILE ONLY: scale by depth so the centre frame is large and frames
         shrink as they enter/leave — kills the same-size overlap pile-up.
         PC keeps mScale = 1, so its geometry is byte-for-byte unchanged. */
      const frontness = (c + 1) / 2;               /* 0 = back, 1 = front */
      const mScale = mobile ? (0.42 + 0.58 * frontness) : 1;
      /* bulge is strongest at the screen-centre frame and melts away with
         distance — a radial swell moving through the coil, not a stretch */
      const bell = Math.exp(-(d * d) * 0.35);
      const bulge = Math.max(-0.06, sm) * bell;
      const ps = (1 + pop[i] * 0.12) * mScale * (1 + bulge * 0.3);
      const pz = pop[i] * 46;                       /* and 46px closer     */

      const t =
        "translateY(" + y.toFixed(1) + "px) rotateY(" + (d * STEP).toFixed(2) + "deg) translateZ(" + (R + pz).toFixed(1) + "px) scale(" + ps.toFixed(3) + ")";
      if (t !== cT[i]) { cards[i].style.transform = t; cT[i] = t; }

      /* the photo itself swells inside its frame — the lens-bulge read */
      const iz = "scale(" + (1 + bulge).toFixed(3) + ")";
      if (iz !== cI[i]) { imgs[i].style.transform = iz; cI[i] = iz; }

      /* depth: frames darken + drain to B&W as they recede, colour floods back
         near the front. Quantized so this (expensive) filter only repaints in
         coarse steps instead of on every single frame. */
      const vis = Math.max(0, c);
      const colour = Math.pow(vis, 1.6);
      const o = q(0.78 + 0.22 * vis, 0.02).toFixed(2);
      if (o !== cO[i]) { cards[i].style.opacity = o; cO[i] = o; }
      const fl = "brightness(" + q(0.58 + 0.48 * vis, 0.04).toFixed(2) + ") grayscale(" + q(1 - colour, 0.05).toFixed(2) + ")";
      if (fl !== cF[i]) { cards[i].style.filter = fl; cF[i] = fl; }

      const z = Math.round(100 + c * 100);
      if (z !== cZ[i]) { cards[i].style.zIndex = String(z); cZ[i] = z; }

      const front = Math.abs(d) < 0.5;
      if (front !== cFront[i]) { cards[i].classList.toggle("is-front", front); cFront[i] = front; }
      const hov = hoverIdx === i && c > 0.05;
      if (hov !== cHover[i]) { cards[i].classList.toggle("is-hover", hov); cHover[i] = hov; }
      const pe = c > 0.05 ? "auto" : "none";
      if (pe !== cPE[i]) { cards[i].style.pointerEvents = pe; cPE[i] = pe; }
    }

    /* the meta text drifts a touch opposite the cursor — subtle parallax */
    const mt = (pmx * -14).toFixed(1) + "px " + (pmy * -10).toFixed(1) + "px";
    if (mt !== cMeta) { meta.style.translate = mt; cMeta = mt; }

    setMeta(((Math.round(fm) % N) + N) % N);
    hint.classList.toggle("gone", moved);
  }
  requestAnimationFrame(render);

  /* ---- Scene rail jumps to a category's first photo (shortest way round) ---- */
  rail.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const i = PHOTOS.findIndex((p) => p.c === a.dataset.cat);
      if (i < 0) return;
      const tm = ((target % N) + N) % N;
      target += wrap(i - tm);
      moved = true;
      noteInput();
    });
  });

  /* ---- Keyboard: step one frame ---- */
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      target = Math.round(target) + 1;
      moved = true;
      noteInput();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      target = Math.round(target) - 1;
      moved = true;
      noteInput();
    }
  });
})();