/* Through My Lens — home page. Data-driven: add photos or chapters in site-data.js and every layout (and the Full Gallery) adapts. */
(function () {
  if (document.getElementById("m")) return;   /* an older cached page already handed phones to mobile.js: leave it alone */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";   /* always open on the hero, not where the last visit ended */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  /* every photo, chapter, title and caption comes from site-data.js — the same list the Full Gallery and Scene pages use */
  const CH = (window.SITE_CHAPTERS || window.T3_CHAPTERS || []).map((c) => ({ ...c, photos: c.photos.map((p) => ({ ...p })) }));
  /* known portrait ratios (w/h) so space is reserved before load; anything else is measured on load */
  const AR = { "kas-road-1200.jpg": .75, "ind-gate-1200.jpg": .667, "mc-gwagon-1200.jpg": .667, "mc-heli-1200.jpg": .667, "mc-tracker-1200.jpg": .667, "mo-ship-1400.jpg": .667, "nat-sunset-1400.jpg": .666, "sa-sandton.jpg": .659, "sa-glass.jpg": .667, "sa-madiba.jpg": .667, "ind-charminar.jpg": .667, "nat-mist.jpg": .667, "nat-terraces.jpg": .667, "nat-dragonfly.jpg": .727, "str-gridlock.jpg": .667, "str-911.jpg": .667, "str-sunday.jpg": .667, "work-seagull.jpg": .61, "work-sunset.jpg": .667, "work-plane.jpg": .567, "work-excavator.jpg": .667, "work-plant.jpg": .667 };
  const bs = (s) => s.replace(/^t4img\//, "");
  const ALL = [];
  CH.forEach((c) => c.photos.forEach((p) => { p.ch = c.name; p.gi = ALL.length; ALL.push(p); }));
  const LAYOUT = { johannesburg: "column", capetown: "wall", india: "depth", nature: "stack", street: "street", moments: "mosaic", kashmir: "duo" }, CYCLE = ["column", "wall", "depth", "stack", "split", "mosaic"], ROWS = { capetown: 1 };
  const ease = (t) => 1 - Math.pow(1 - t, 3), eio = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const zoom = $("#zoom");
  const strip = (c) => { let l = c.photos.slice(0, 6); while (l.length < 5) l = l.concat(c.photos); return l.slice(0, 6).map((p) => `<div class="sp-t" style="flex:${AR[bs(p.src)] || 1.5}"><img src="${p.src}" alt="" loading="lazy" decoding="async" /></div>`).join(""); };
  const img = (p, eager) => `<img src="${p.src}" alt="${esc(p.alt || "")}"${eager ? "" : ' loading="lazy"'} decoding="async" />`;
  const btn = (p) => `<button type="button" class="print" data-gi="${p.gi}" style="--ar:${AR[bs(p.src)] || 1.5}" aria-label="Open photo: ${esc(p.t)}">${img(p)}</button>`;
  const deco = (p, cls, style, eager) => `<div class="print ${cls || ""}" style="--ar:${AR[bs(p.src)] || 1.5};${style || ""}">${img(p, eager)}</div>`;
  const capHTML = `<div class="cap"><p class="cap-k"></p><h3 class="cap-t"></h3><p class="cap-s"></p><p class="cap-x"></p></div>`;

  /* ---------- render ---------- */
  $("#ixList").innerHTML = CH.map((c, i) => `<li style="--i:${i}"><a href="#${c.id}" data-i="${i}">${esc(c.name)}<span class="ix-meta">${esc(c.place)}</span></a></li>`).join("");
  $("#ixA").innerHTML = CH.map((c, i) => deco(c.photos[0], "ix-p" + (i ? "" : " on"))).join("");
  $("#ixB").innerHTML = CH.map((c, i) => deco(c.photos[1] || c.photos[0], "ix-p" + (i ? "" : " on"))).join("");
  $("#chapters").innerHTML = CH.map((c, ci) => {
    const ly = LAYOUT[c.id] || CYCLE[ci % CYCLE.length], n = c.photos.length, P = c.photos; let body, wrap = "pin";
    if (ly === "street") return `<div id="rideSlot"></div>`;   /* Machines lives inside the ride section: "Getting there" first, then the machines over the videos */
    if (ly === "stack") body = `<div class="st-word" aria-hidden="true"><span>${esc(P[0].t)}</span></div><div class="st-pile">${P.map(btn).join("")}</div>${capHTML}`;
    else if (ly === "wall") {
      const rows = n >= 4 && ROWS[c.id] !== 1 ? [P.filter((_, i) => i % 2 === 0), P.filter((_, i) => i % 2 === 1)] : [P];
      body = `<div class="wl-bg" aria-hidden="true"><div class="wl-ghost">${esc(c.name)}</div></div>` + rows.map((r, ri) => `<div class="wl-row${rows.length === 1 ? " solo" : ri ? " r2" : ""}">${r.map((p) => `<figure class="wl-item">${btn(p)}<figcaption><b>${esc(p.t)}</b><span>${esc(p.exif)}</span></figcaption></figure>`).join("")}</div>`).join("");
    } else if (ly === "depth") body = `<div class="dp-word" data-fit="100" aria-hidden="true"><span>${esc(c.name)}</span></div><div class="dp-world">${P.map(btn).join("")}</div>${capHTML}`;
    else if (ly === "duo") body = `<div class="du-bg"><button type="button" data-gi="${P[0].gi}" aria-label="Open photo: ${esc(P[0].t)}"><img src="${P[0].src}" alt="${esc(P[0].alt || "")}" decoding="async" /></button></div>${P.slice(1).map((p) => `<div class="du-pr">${btn(p)}</div>`).join("")}<div class="cap cap-du"><p class="cap-k"></p><h3 class="cap-t"></h3><p class="cap-s"></p><p class="cap-x"></p><div class="du-num" aria-hidden="true"></div><div class="du-ticks" aria-hidden="true">${P.map(() => "<i><b></b></i>").join("")}</div></div>`;
    else if (ly === "column") body = `<div class="cl-col">${P.map((p) => `<div class="cl-it">${btn(p)}</div>`).join("")}</div>${capHTML}`;
    else if (ly === "split") body = `<div class="sl-media">${P.map((p, i) => `<button type="button" class="sl-img" data-gi="${p.gi}" aria-label="Open photo: ${esc(p.t)}" style="z-index:${i + 1}">${img(p)}</button>`).join("")}</div><div class="sl-side"><ol class="sl-list" aria-label="${esc(c.name)} photos">${P.map((p, i) => `<li><button type="button" data-go="${i}">${esc(p.t)}</button></li>`).join("")}</ol>${capHTML}</div>`;
    else { wrap = "ms-wrap"; const cols = [[], [], []]; P.forEach((p, i) => cols[i % 3].push(p)); body = `<div class="ms-ghost" aria-hidden="true"><div data-fit="100"><span>${esc(c.name)}</span></div></div><div class="ms-grid">${cols.map((col) => `<div class="ms-col">${col.map((p) => `<figure class="ms-item">${btn(p)}<figcaption><b>${esc(p.t)}</b><span>${esc(p.exif)}</span></figcaption></figure>`).join("")}</div>`).join("")}</div>`; }
    const lead = ci === 0 && zoom;
    const head = lead ? "" : `<header class="ch-head">${c.id === "moments" ? "" : `<div class="ch-strip" aria-hidden="true"><div class="cs-in">${strip(c)}</div></div>`}<h2 class="ch-name" data-fit="100"><span>${esc(c.name)}</span></h2><div class="ch-meta" data-rv=""><p>${esc(c.place)} · ${n} frames</p><p class="ch-intro">${esc(c.intro)}</p></div></header>`;
    return `<section class="ch${lead ? " ch-lead" : ""}" id="${c.id}" data-screen-label="${esc(c.name)}"${lead ? ' data-pre="zoom"' : ""}>${head}<div class="ly ly-${ly}" data-ly="${ly}" data-ci="${ci}" style="--n:${n}"><div class="${wrap}">${body}</div></div></section>`;
  }).join("");
  { const slot = $("#rideSlot"), ride = $("#ride"); if (slot && ride) slot.replaceWith(ride); }
  if (zoom && CH[0]) { const c = CH[0], p = c.photos[0]; $(".zm-pin", zoom).insertAdjacentHTML("beforeend", `<div class="zm-field" id="zmField" aria-hidden="true"><div class="zm-next" id="zmNext"><img src="${p.src}" alt="" decoding="async" /></div><p class="zm-lbl" id="zmLbl"><span>${esc(c.name)}</span></p></div><div class="zm-head" id="zmHead"><h2 class="zm-name" data-fit="100"><span>${esc(c.name)}</span></h2><div class="ch-meta"><p>${esc(c.place)} · ${c.photos.length} frames</p><p class="ch-intro">${esc(c.intro)}</p></div></div>`); }
  const bySrc = (s) => ALL.find((p) => bs(p.src) === s);
  /* About: a full bento of photos, numbers and places */
  const p2 = (n) => String(n).padStart(2, "0");
  const abPh = (s, cls) => { const p = bySrc(s); return p ? `<button type="button" class="ab-ph ${cls}" data-gi="${p.gi}" data-rv="" aria-label="Open photo: ${esc(p.t)}"><img src="${p.src}" alt="${esc(p.alt || "")}" loading="lazy" decoding="async" /><span class="ab-tag mono">${esc(p.t)} · ${esc(p.ch)}</span></button>` : `<div class="ab-card ${cls}"></div>`; };
  const mm = ALL.map((p) => +((p.exif || "").match(/(\d+)mm/) || [])[1]).filter(Boolean);
  const abEl = $("#abBento");
  if (abEl) abEl.innerHTML = [
    abPh("work-sunset.jpg", "b-a"),
    `<div class="ab-card b-bio" data-rv=""><p class="mono ab-lbl">About</p><p class="ab-bio">Camera in hand, mostly lost in the details. Chasing raw light and honest moments.</p><p class="mono ab-sub">New drops all the time</p></div>`,
    abPh("work-seagull.jpg", "b-c"),
    `<div class="ab-card b-stat" data-rv=""><b class="ab-num">${ALL.length}</b><span class="mono">Frames on this site</span></div>`,
    abPh("nat-dragonfly.jpg", "b-d"),
    abPh("ct-lions.jpg", "b-e"),
    `<div class="ab-card b-places" data-rv=""><p class="mono ab-lbl">${CH.length} chapters</p><ol>${CH.map((c) => `<li><a href="#${c.id}"><span>${esc(c.name)}</span><span class="mono">${p2(c.photos.length)}</span></a></li>`).join("")}</ol></div>`,
    `<div class="ab-card b-range" data-rv=""><b class="ab-num">${mm.length ? Math.min(...mm) + "–" + Math.max(...mm) + "mm" : "2"}</b><span class="mono">${mm.length ? "Focal range" : "Continents"}</span></div>`,
    `<div class="ab-card b-tags" data-rv=""><p class="mono ab-lbl">Into</p><ul>${["Golden hour chaser", "Long lens", "Street", "Always learning", "No two frames alike", "Two continents"].map((t) => `<li>${t}</li>`).join("")}</ul></div>`,
    `<a class="ab-card b-ig" data-rv="" href="https://instagram.com/tanveer_ttn"><span class="mono">Follow along</span><b>@tanveer_ttn</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"></path></svg></a>`
  ].join("");
  const names = CH.map((c) => `<span>${esc(c.name)}</span>`).join(""); $("#tm").innerHTML = names + names + names + names;
  const third = (k) => ALL.filter((_, i) => i % 3 === k), floorRow = (l) => { let hh = []; while (hh.length < 14) hh = hh.concat(l); return [...hh, ...hh].map((p) => `<img src="${p.src}" alt="" loading="lazy" decoding="async" />`).join(""); };
  const PHONE = matchMedia("(max-width: 860px)").matches;   /* phones: fewer moving image rows = far less memory, no tab reloads */
  [0, 1, 2].forEach((k) => { if (PHONE && k === 2) return; $("#row" + (k + 1)).innerHTML = floorRow(third(k)); });
  const mqRow = (list) => { let h = list.slice(); while (h.length && h.length < 10) h = h.concat(list); return [...h, ...h].map((p) => deco(p)).join(""); };
  /* three rows of prints above "Let's make something", each a different third of the photos, alternating direction and speed */
  const mqs = [ALL.filter((_, i) => i % 3 === 0), ALL.filter((_, i) => i % 3 === 1).reverse(), ALL.filter((_, i) => i % 3 === 2)];
  mqs.forEach((list, k) => { const el = $("#mq" + (k + 1)); if (!el) return; if (PHONE && k > 0) { el.parentElement.style.display = "none"; return; } el.innerHTML = mqRow(list); el.style.setProperty("--dur", Math.max(10, list.length) * [9, 10, 8][k] + "s"); });

  /* hero field: one print per chapter in turn, scattered in depth */
  const mobQ = matchMedia("(max-width: 860px)");
  /* phones: one fixed screen height. Chrome's address bar slides in and out while you scroll and changes innerHeight;
     using that would nudge every scene and re-measure the page mid-scroll (the jitter and jumps). 100svh never changes. */
  const svhProbe = document.createElement("div"); svhProbe.style.cssText = "position:absolute;left:0;top:0;width:1px;height:100svh;visibility:hidden;pointer-events:none"; document.body.appendChild(svhProbe);
  let SVH = svhProbe.offsetHeight || innerHeight;
  const VH = () => (mobQ.matches ? SVH : innerHeight);
  const fieldEl = $("#field"), FN = Math.min(ALL.length, mobQ.matches ? 9 : 16), picks = [];
  /* hand-picked mix for the opening field (phones show the first 9); anything missing is topped up chapter by chapter */
  const HERO = ["kas-summit.jpg", "mc-heli-1200.jpg", "nat-sunset-1400.jpg", "ind-gate-1200.jpg", "ct-lions.jpg", "mc-tracker-1200.jpg", "sa-jacaranda.jpg", "kas-road-1200.jpg", "mo-ship-1400.jpg", "ct-wave.jpg", "str-911.jpg", "nat-waterfall.jpg", "work-seagull.jpg", "mc-gwagon-1200.jpg", "ct-aerial.jpg", "kas-peaks.jpg"];
  HERO.forEach((s) => { const p = bySrc(s); if (p && picks.length < FN) picks.push(p); });
  for (let r = 0; picks.length < FN && r < 40; r++) for (const c of CH) { const p = c.photos[r]; if (p && picks.length < FN && !picks.includes(p)) picks.push(p); }
  fieldEl.innerHTML = picks.map((p, k) => `<div class="fp">${deco(p, "", `--i:${k}`, true)}</div>`).join("");
  const field = $$(".fp", fieldEl).map((el, k) => {
    const a = k * 2.39996 + 0.6, rad = 0.19 + 0.31 * Math.sqrt((k + 0.5) / FN);   /* scatter kept inside the screen so no print is cut off */
    let fx = Math.cos(a) * rad * 1.08, fy = Math.sin(a) * rad * 0.84 - 0.04; if (mobQ.matches ? fy > 0.08 : (fx < 0.02 && fy > 0.1)) { fx = mobQ.matches ? fx : -fx + 0.12; fy = -fy * 0.8 - (mobQ.matches ? 0.06 : 0); }
    return { el, x: fx, y: fy, z: 100 - ((k * 37) % 100) * 9, r: ((k * 53) % 13) - 6, s: 0.8 + ((k * 29) % 5) / 10, ph: k * 1.7 };
  });

  /* ---------- sharp, light images: Lanczos-resized WebP variants, picked per screen size and pixel density ---------- */
  const VAR = { "mo-ship-1400.jpg": "mo-ship", "nat-sunset-1400.jpg": "nat-sunset", "kas-summit.jpg": "kas-summit", "ind-gate-1200.jpg": "ind-gate", "kas-road-1200.jpg": "kas-road", "mc-gwagon-1200.jpg": "mc-gwagon", "mc-heli-1200.jpg": "mc-heli", "mc-tracker-1200.jpg": "mc-tracker" }, VW = { "mo-ship": [800, 1400, 2000], "nat-sunset": [800, 1400, 2000], "kas-summit": [1000, 1800, 2800], "ind-gate": [800, 1200, 1717], "kas-road": [800, 1200, 1800], "mc-gwagon": [800, 1200, 1685], "mc-heli": [800, 1200, 1717], "mc-tracker": [800, 1200, 1717] };
  const ssOf = (s) => { const k = VAR[bs(s)]; return k ? VW[k].map((w) => `${k}-${w}.webp ${w}w`).join(", ") : (window.TML_SS ? TML_SS(s) : ""); };
  const sizesOf = (im) => im.closest(".vs-s,.du-bg,.zm-win,.zm-next,.hero-bg") ? "100vw" : im.closest(".ch-strip,.mq,.ct-row,.sa-th,.sd-line") ? "(max-width:860px) 150px, 16vw" : im.closest(".ab-in,.sa-prev,.fp,.ix-side") ? "(max-width:860px) 36vw, 22vw" : "(max-width:860px) 62vw, 50vw";
  const applySS = (root) => $$("img", root).forEach((im) => { if (im.srcset) return; const v = ssOf(im.getAttribute("src") || ""); if (v) { im.sizes = sizesOf(im); im.srcset = v; } });
  applySS(document);
  /* ---------- images: fade in, learn real ratio ---------- */
  let mT; const remeasure = () => { clearTimeout(mT); mT = setTimeout(measure, 120); };
  const loaded = (im) => { im.classList.add("ld"); const pr = im.closest(".print"); if (!pr || !im.naturalWidth || pr.closest(".in-pile")) return; const ar = im.naturalWidth / im.naturalHeight; if (Math.abs(ar - (parseFloat(pr.style.getPropertyValue("--ar")) || 1.5)) > 0.02) { pr.style.setProperty("--ar", ar.toFixed(3)); remeasure(); } };
  $$("main img").forEach((im) => { if (im.complete && im.naturalWidth) loaded(im); else { im.addEventListener("load", () => loaded(im), { once: true }); im.addEventListener("error", () => im.classList.add("ld"), { once: true }); } });

  /* ---------- measuring ---------- */
  const LYS = $$(".ly:not(.ly-street)").map((el) => { const type = el.dataset.ly; return { el, type, c: CH[+el.dataset.ci], items: $$(type === "column" ? ".cl-it" : type === "split" ? ".sl-img" : type === "duo" ? ".du-bg button,.du-pr" : ".print", el), rows: $$(".wl-row", el).map((r) => ({ el: r, over: 0 })), ghost: $(".wl-ghost", el), cap: $(".cap", el), nav: $$("[data-go]", el), col: $(".cl-col", el), cols: $$(".ms-col", el), word: $(".st-word span", el), num: $(".du-num", el), ticks: $$(".du-ticks b", el), cs: [], sp: 0, ci: -1 }; });
  var measure = function () {
    const vw = innerWidth, vh = innerHeight; if (!vw || !vh) return;
    $$("[data-fit]").forEach((el) => { const s = el.firstElementChild; el.style.fontSize = "100px"; const w = s.offsetWidth, av = el.clientWidth * (+el.dataset.fit || 100) / 100; if (w) el.style.fontSize = Math.min(100 * av / w, vw * 0.3, vh * 0.42).toFixed(1) + "px"; });
    LYS.forEach((L) => { if (L.type === "column") L.cs = L.items.map((it) => it.offsetTop + it.offsetHeight / 2); });
    LYS.forEach((L) => {
      if (L.type !== "wall") return; const two = L.rows.length > 1, base = two ? 30 : 56, top = two ? 36 : 62; let ph = base, mx = 0;
      const run = () => { mx = 0; L.rows.forEach((r) => { r.el.style.setProperty("--ph", ph + "svh"); r.over = Math.max(0, r.el.offsetLeft + r.el.offsetWidth - vw); mx = Math.max(mx, r.over); }); };
      L.el.classList.remove("fit"); run();
      const pin = $(".pin", L.el), tall = () => pin.scrollHeight > pin.clientHeight + 1;
      while (mx < vw * 0.25 && ph < top && !tall()) { ph += 2; run(); }
      while (tall() && ph > 12) { ph -= 2; run(); }
      if (mx < 4) { L.el.classList.add("fit"); L.rows.forEach((r) => { r.over = 0; }); mx = 0; }
      L.el.style.height = `calc(100svh + ${Math.round(mx)}px)`;
    });
  }
  let ST = null;
  const measureStreet = () => { if (!ST || ST.v !== "reel") return; ST.over = Math.max(0, ST.row.scrollWidth - innerWidth); if (ST.over < 4) ST.row.style.marginInline = "auto"; else ST.row.style.marginInline = ""; ST.sc.style.height = `calc(100svh + ${Math.round(ST.over)}px)`; };
  const _m = measure; measure = function () { _m(); measureStreet(); };
  let lastW = innerWidth;
  measure(); addEventListener("resize", () => { if (mobQ.matches && innerWidth === lastW) return; lastW = innerWidth; SVH = svhProbe.offsetHeight || innerHeight; remeasure(); }); addEventListener("load", measure);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) remeasure(); });
  if (window.ResizeObserver) new ResizeObserver(remeasure).observe(document.documentElement);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  /* ---------- captions ---------- */
  function setCap(L, i) {
    if (L.ci === i || !L.cap) return; L.ci = i; L.nav.forEach((b, k) => { b.classList.toggle("on", k === i); if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); const p = L.c.photos[i], k = L.cap.children;
    k[0].textContent = `${L.c.name} — ${i + 1} / ${L.c.photos.length}`; k[1].textContent = p.t; k[2].textContent = p.story || ""; k[3].textContent = p.exif || ""; if (L.word) L.word.textContent = p.t;
    /* Kashmir lockup: the frame number rolls in, the title rises word by word */
    if (L.num) { k[0].textContent = L.c.name;   /* Kashmir: no photo count, just the chapter name */ k[1].innerHTML = esc(p.t).split(" ").map((w, d) => `<span class="w"><span style="--d:${d}">${w}</span></span>`).join(" "); }
    if (!reduce) { L.cap.classList.remove("sw"); void L.cap.offsetWidth; L.cap.classList.add("sw"); }
  }
  LYS.forEach((L) => setCap(L, 0));

  /* ---------- one loop drives everything ---------- */
  const CSS_SCROLL = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  const strips = $$(".cs-in"), zF = $("#zmField"), zN = $("#zmNext"), zL = $("#zmLbl"), zH = $("#zmHead"), zWin = $("#zoomImg"), zA = $("#zmA"), zB = $("#zmB"), eqS = $(".eq"), ctS = $("#contact"), plane = $("#ctPlane"), heroBg = $("#heroBg");
  const hero = $("#hero"), word = $("#heroWord"), copy = $("#heroCopy"), cue = $("#heroCue"), progEl = $("#prog");
  const root0x = document.documentElement;
  const rdS = $("#ride"), rdWin = $("#rdWin"), rdCopy = $("#rdCopy"), rdIn = $("#rdIn"), rdBig = $("#rdBig"), rdA = $("#rdA"), rdB = $("#rdB"), rdHud = $("#rdHud"), rdTc = $("#rdTc"), rdBar = $("#rdBar");
  const RD = { act: 0, near: false, playing: false, cutAt: 0, cutLen: 1800, ci: 0, t: 0, cut: null };
  let hs = 0, zs = 0, mx = 0, my = 0, pmx = 0, pmy = 0, snap = true, lastT = 0;
  const ixEl = $("#index"), pinEl = $(".hero-pin");
  /* the cursor itself lives in cursor.js (shared by every page); here the mouse only drives the parallax */
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const prog = (el, vh) => { const r = el.getBoundingClientRect(); return { p: clamp(-r.top / Math.max(1, r.height - vh)), vis: r.bottom > -vh * 0.3 && r.top < vh * 1.3 }; };
  function frame(t) {
    const dt = Math.min(0.05, Math.max(0.001, (t - (lastT || t - 16)) / 1000)); lastT = t;
    const vw = innerWidth, vh = VH(), mob = mobQ.matches, k = reduce || snap || mob ? 1 : 1 - Math.exp(-dt * 6.5), T = reduce ? 0 : t / 1000;
    progEl.style.transform = `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`;
    pmx += (mx - pmx) * 0.06; pmy += (my - pmy) * 0.06;
    if (!reduce) { const v = (scrollY - (frame.y ?? scrollY)) / dt; frame.y = scrollY; frame.v = (frame.v || 0) + (v - (frame.v || 0)) * 0.12; root0x.style.setProperty("--sk", clamp(frame.v * -0.0009, -2.2, 2.2).toFixed(3) + "deg"); root0x.style.setProperty("--tx", (pmx * 6).toFixed(2) + "px"); }
    const h = prog(hero, vh); hs += (h.p - hs) * k;
    if (h.vis) {
      const zo = mob ? clamp(hs / 0.5) * 1550 : ease(clamp(hs / 0.7)) * 2100   /* phones: photos fly past at an even pace, no empty stretch before the index */, ie = eio(clamp((hs - (mob ? 0.46 : 0.58)) / 0.3));
      ixEl.style.opacity = ie.toFixed(3); ixEl.style.visibility = ie > 0.02 ? "visible" : "hidden"; ixEl.style.setProperty("--e", ie.toFixed(3));
      pinEl.style.setProperty("--sh", clamp(1 - ie * 1.5).toFixed(3));
      field.forEach((f) => {
        const z = f.z + zo, o = clamp(1 - (z - 220) / 380);
        if (o <= 0) { f.el.style.visibility = "hidden"; return; }
        const depth = (f.z + 900) / 1000, x = f.x * vw - pmx * 46 * depth + Math.sin(T * 0.35 + f.ph) * 7, y = f.y * vh - pmy * 34 * depth + Math.cos(T * 0.28 + f.ph) * 9;
        f.el.style.visibility = "visible"; f.el.style.opacity = o.toFixed(3); f.el.style.zIndex = Math.round(z + 1000);
        f.el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotate(${f.r}deg) scale(${f.s})`;
      });
      heroBg.style.transform = `scale(${(1.14 - hs * 0.14).toFixed(4)})`; heroBg.style.opacity = clamp(1 - hs / 0.62).toFixed(3);
      word.style.opacity = clamp(1 - hs / 0.5).toFixed(3); word.style.transform = `scale(${(1 + hs * 0.4).toFixed(4)})`;
      copy.style.opacity = cue.style.opacity = clamp(1 - hs * 5).toFixed(3); copy.style.transform = `translate3d(0,${(-hs * 160).toFixed(1)}px,0)`;
    }
    /* film strips: browsers with scroll-driven CSS animation run them on the compositor (no jitter); others get whole-pixel steps */
    if (!CSS_SCROLL) strips.forEach((s) => { const r = s.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; s.style.transform = `translate3d(${Math.round(-clamp((vh - r.top) / (vh + r.height)) * 0.1 * s.offsetWidth)}px,0,0)`; });
    if (ST) {
      const r0 = ST.root.getBoundingClientRect();
      if (r0.bottom > -vh * 0.2 && r0.top < vh * 1.2) {
        if (ST.v === "list" && ST.rows.length) {
          let best = 0, bd = 1e9; ST.rows.forEach((r, i) => { const b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh * 0.5); if (d < bd) { bd = d; best = i; } });
          const a = ST.hov >= 0 ? ST.hov : best;
          if (a !== ST.cur) { ST.cur = a; ST.rows.forEach((r, i) => r.classList.toggle("on", i === a)); ST.pimgs.forEach((im, i) => im.classList.toggle("on", i === a)); }
          const rb = ST.rows[a].getBoundingClientRect(), tgt = rb.top - ST.sa.getBoundingClientRect().top + rb.height / 2;
          ST.y = snap || ST.y == null ? tgt : ST.y + (tgt - ST.y) * k; ST.prev.style.transform = `translate3d(0,${ST.y.toFixed(1)}px,0)`;
        } else if (ST.v === "reel") {
          const q = prog(ST.sc, vh); ST.sp += (q.p - ST.sp) * k; ST.row.style.transform = `translate3d(${(-ST.sp * ST.over).toFixed(1)}px,0,0)`;
        } else if (ST.v === "machines" && ST.mrows.length) {
          /* each machine gets a full screen: the frame rises and straightens as it arrives, its name sweeps through behind it, the one before sinks and darkens */
          ST.mrows.forEach((row, i) => {
            const t = row._t || (row._t = { w: row.querySelector(".mx-word span"), ph: row.querySelector(".mx-ph"), m: row.querySelector(".mx-meta") }), nx = ST.mrows[i + 1], top = row.getBoundingClientRect().top;
            if (top > vh) return;
            const cov = nx ? clamp(1 - nx.getBoundingClientRect().top / vh) : 0, own = clamp(1 - top / vh), po = ease(own);
            t.ph.style.transform = reduce ? "none" : `translate3d(0,${((1 - po) * 14).toFixed(2)}vh,0) scale(${(0.78 + 0.22 * po - cov * 0.1).toFixed(4)}) rotate(${((1 - po) * (i % 2 ? 4 : -4)).toFixed(2)}deg)`;
            if (!reduce) t.w.style.transform = `translate3d(${((1 - own) * 45 - cov * 45).toFixed(2)}vw,0,0)`;
            t.m.style.opacity = (clamp((own - 0.55) / 0.45) * clamp(1 - cov * 2.5)).toFixed(3);
            /* over the ride videos: the one before fades away instead of going dark, so the footage stays the backdrop */
            const fo = clamp(1 - cov * 1.6).toFixed(3); t.ph.style.opacity = fo; t.w.style.opacity = fo;
          });
        } else if (ST.v === "pile" && ST.prows.length) {
          ST.prows.forEach((row, i) => {
            const t = row._t || (row._t = { tx: row.querySelector(".sp-txt"), f: row.querySelector(".sp-f"), pile: row.querySelector(".sp-pile") }), nx = ST.prows[i + 1];
            const cov = nx ? clamp(1 - nx.getBoundingClientRect().top / vh) : 0, own = clamp(1 - row.getBoundingClientRect().top / vh);
            t.tx.style.opacity = (clamp(1 - cov * 2.2) * clamp(own * 1.6 - 0.5)).toFixed(3);
            t.tx.style.transform = `translate3d(0,${((1 - own) * 60 - cov * 40).toFixed(1)}px,0)`;
            t.pile.style.opacity = clamp(1 - (cov - 0.25) / 0.4).toFixed(3);
            t.pile.style.transform = `scale(${(1 - cov * 0.08).toFixed(4)})`;
            if (!reduce) { const po = ease(clamp((own - 0.15) / 0.75)); t.f.style.setProperty("--r", ((1 - po) * 7 + (i % 2 ? 1.2 : -1.2)).toFixed(2) + "deg"); t.f.style.setProperty("--s", (0.72 + po * 0.28).toFixed(4)); t.f.style.opacity = clamp(po * 2.5).toFixed(3); }
          });
        } else if (ST.v === "grid" && ST.word) {
          ST.word.style.transform = `translate3d(0,${clamp((r0.bottom - vh) / vh, -1, 1) * 18}%,0)`;
        }
      }
    }
    const zq = prog(zoom, vh);
    if (zq.vis) {
      zs += (zq.p - zs) * k; const p = zs, e = ease(clamp(p / 0.26));
      zWin.style.clipPath = e >= 1 ? "none" : `inset(${((1 - e) * 30).toFixed(2)}% ${((1 - e) * 34).toFixed(2)}% round ${((1 - e) * 4).toFixed(1)}px)`;
      zWin.firstElementChild.style.transform = `scale(${(1.1 - e * 0.1 + clamp((p - 0.26) / 0.2) * 0.04).toFixed(4)})`;
      zA.style.transform = `translate3d(${(-e * 18).toFixed(2)}vw,0,0)`; zB.style.transform = `translate3d(${(e * 18).toFixed(2)}vw,0,0)`; zA.parentElement.style.opacity = clamp(1 - (e - 0.35) / 0.3).toFixed(3);
      if (zF) {
        const e2 = eio(clamp((p - 0.32) / 0.16)), e3 = eio(clamp((p - 0.56) / 0.28)), e4 = ease(clamp((p - 0.84) / 0.14));
        zF.style.clipPath = e2 >= 1 ? "none" : `inset(${((1 - e2) * 100).toFixed(2)}% 0 0 0)`;
        const tw = Math.min(vw * (mob ? 0.56 : 0.26), 380), th = tw / 1.5, cy = vh * 0.4, iT = (cy - th / 2) * (1 - e3), iB = (vh - cy - th / 2) * (1 - e3), iX = (vw - tw) / 2 * (1 - e3);
        zN.style.clipPath = e3 >= 1 ? "none" : `inset(${iT.toFixed(1)}px ${iX.toFixed(1)}px ${iB.toFixed(1)}px ${iX.toFixed(1)}px round ${((1 - e3) * 2).toFixed(1)}px)`;
        zN.firstElementChild.style.transform = `scale(${(1.18 - e3 * 0.18).toFixed(4)})`;
        zL.style.top = (cy + th / 2 + vh * 0.03).toFixed(1) + "px"; zL.style.opacity = clamp(1 - e3 * 3).toFixed(3);
        zL.firstElementChild.style.transform = `translate3d(0,${((1 - eio(clamp((p - 0.4) / 0.14))) * 110).toFixed(1)}%,0)`;
        zH.style.opacity = e4.toFixed(3); zH.firstElementChild.firstElementChild.style.transform = `translate3d(0,${((1 - e4) * 104).toFixed(1)}%,0)`; zH.style.visibility = e4 > 0 ? "visible" : "hidden";
      }
    }
    [eqS, ctS].forEach((sec) => { const r = sec.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return; const e = reduce ? 1 : ease(clamp((vh - r.top) / (vh * 0.9))); sec.style.clipPath = e >= 1 ? "none" : `inset(0 ${((1 - e) * 7).toFixed(2)}% 0 ${((1 - e) * 7).toFixed(2)}% round ${((1 - e) * 32).toFixed(1)}px)`; });
    if (rdS && rdIn) { const r = rdS.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) {
      /* opens like a film gate: a thin slit appears the moment the section enters, then widens to full screen as it pins */
      const enter = clamp(1 - r.top / vh), p = clamp(-r.top / Math.max(1, r.height - vh));
      /* click-in: once a third of the section is on screen it snaps into place and the gate opens on its own (timed, not scroll-linked) */
      const down = scrollY > (RD.y ?? scrollY); RD.y = scrollY;
      if (enter > 0.3 && !RD.tg) { RD.tg = 1; rdS.classList.add("open"); if (r.top < -vh * 0.5) RD.o = 1;   /* landed mid-section (reload / jump): start fully open */ if (!mob && down && r.top > 2 && r.top < vh * 0.75 && performance.now() > (RD.noSnap || 0)) scrollTo({ top: r.top + scrollY, behavior: reduce ? "auto" : "smooth" }); }
      else if (enter < 0.12 && RD.tg) { RD.tg = 0; rdS.classList.remove("open"); }
      /* two-stage film gate over ~2.6s: a thin slit (a light streak runs through it) → widens to a cinema letterbox and holds → opens to full frame */
      RD.o = reduce ? RD.tg : clamp((RD.o || 0) + (RD.tg ? dt / 2.6 : -dt / 0.9));
      const o = RD.o, e1 = reduce ? RD.tg : eio(clamp((o - 0.05) / 0.4)), e2 = reduce ? RD.tg : eio(clamp((o - 0.6) / 0.4)), e = e2;
      const slit = vh * (mob ? 0.06 : 0.07), band = Math.min(vh * 0.62, vw / 2.39), hgt = slit + (band - slit) * e1 + (vh - band) * e2;
      const iT = Math.max(0, (vh - hgt) / 2), iX = vw * 0.12 * (1 - e1);
      rdWin.style.clipPath = e2 >= 1 ? "none" : `inset(${iT.toFixed(1)}px ${iX.toFixed(1)}px)`;
      rdIn.style.transform = `scale(${(1.32 - e1 * 0.17 - e2 * 0.15).toFixed(4)})`;
      const sp = hgt / 2 + (mob ? 30 : 46);
      rdA.style.transform = `translate3d(0,${(-sp * 0.62 * Math.min(1, e1 * 1.4 + 0.25)).toFixed(1)}px,0)`; rdB.style.transform = `translate3d(0,${(sp * 0.62 * Math.min(1, e1 * 1.4 + 0.25)).toFixed(1)}px,0)`;
      rdBig.style.opacity = clamp(1 - (e2 - 0.15) / 0.45).toFixed(3); rdBig.style.letterSpacing = `${(e2 * 0.12).toFixed(3)}em`;
      const hu = clamp((o - 0.86) / 0.14), c = clamp((o - 0.9) / 0.1);
      rdHud.style.opacity = hu.toFixed(3);
      /* when the machines start rising over the footage: dim it a touch and clear the caption out of their way */
      const m0 = ST && ST.mrows && ST.mrows[0], away = m0 ? clamp(1 - m0.getBoundingClientRect().top / (vh * 0.7)) : 0;
      rdS.style.setProperty("--mxd", (away * 0.32).toFixed(3));
      rdCopy.style.opacity = (c * (1 - away)).toFixed(3); rdCopy.style.transform = `translate3d(0,${((1 - c) * 30).toFixed(1)}px,0)`;
      rdWin.style.opacity = (1 - clamp((p - 0.88) / 0.12) * 0.85).toFixed(3);
      if (RD.playing) {
        RD.t += dt; const f = Math.floor(RD.t * 30), s = Math.floor(RD.t), z = (n) => String(n).padStart(2, "0");
        rdTc.textContent = `${z(Math.floor(s / 3600))}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}:${z(f % 30)}`;
        const el = t - RD.cutAt; if (rdBar) rdBar.style.transform = `scaleX(${clamp(el / RD.cutLen).toFixed(4)})`;
        if (el > RD.cutLen && RD.cut) RD.cut(t);
      }
    } }
    const cr = ctS.getBoundingClientRect(); if (cr.top < vh * 1.3) plane.style.transform = `rotateX(${(64 - clamp((vh - cr.top) / vh) * 20).toFixed(2)}deg) translateZ(-120px)`;
    LYS.forEach((L) => {
      const q = prog(L.el, vh); L.sp += (q.p - L.sp) * k; if (L.type === "duo") document.body.classList.toggle("clean", q.p > 0 && q.p < 1); if (!q.vis) return;
      const n = L.items.length;
      if (L.type === "stack") {
        const pos = L.sp * (n - 1); setCap(L, clamp(Math.round(pos), 0, n - 1));
        /* the current photo's title sweeps left → right behind the pile, fading at either end, like the Machines words */
        if (L.word && !reduce) { const seg = clamp(pos - Math.round(pos) + 0.5); L.word.style.transform = `translate3d(${(-38 + seg * 76).toFixed(2)}vw,0,0)`; L.word.style.opacity = (1 - Math.pow(Math.abs(seg * 2 - 1), 4)).toFixed(3); }
        L.items.forEach((el, j) => {
          const d = j - pos, rj = (((j * 47) % 9) - 4) * 1.3;
          if (d < 0) { const u = clamp(-d), e = u * u * (3 - 2 * u), o = clamp(1 - (u - 0.45) * 2.2); el.style.visibility = o <= 0 ? "hidden" : "visible"; el.style.opacity = o.toFixed(3); el.style.transform = `translate(-50%,-50%) translate3d(${(-e * vw * (mob ? 0.9 : 0.5)).toFixed(1)}px,${(-e * vh * 0.22).toFixed(1)}px,0) rotate(${(-e * 22).toFixed(2)}deg)`; }
          else { const kk = Math.min(d, 3); el.style.visibility = d > 3.6 ? "hidden" : "visible"; el.style.opacity = 1; el.style.transform = `translate(-50%,-50%) translate3d(${(kk * 12).toFixed(1)}px,${(kk * 9).toFixed(1)}px,0) rotate(${(rj * clamp(d)).toFixed(2)}deg) scale(${(1 - kk * 0.035).toFixed(4)})`; }
          el.style.zIndex = n - j;
        });
      } else if (L.type === "wall") {
        L.rows.forEach((r) => { r.el.style.transform = `translate3d(${(-L.sp * r.over).toFixed(1)}px,0,0)`; });
        if (L.ghost) L.ghost.style.transform = `translate3d(${(-55 + L.sp * 45).toFixed(2)}%,-50%,0)`;
      } else if (L.type === "column") {
        const cs = L.cs; if (!cs.length) return;
        const pos = L.sp * (n - 1), f = clamp(Math.floor(pos), 0, n - 1), g = Math.min(n - 1, f + 1), cy = cs[f] + (cs[g] - cs[f]) * clamp(pos - f);
        L.col.style.transform = `translate3d(-50%,${(vh * (mob ? 0.4 : 0.5) - cy).toFixed(1)}px,0)`; setCap(L, clamp(Math.round(pos), 0, n - 1));
        L.items.forEach((it, jj) => { const a = Math.min(1, Math.abs((cs[jj] - cy) / (vh * 0.7)));
          it.style.transform = reduce ? "none" : `scale(${(1 - a * 0.06).toFixed(4)})`; it.style.opacity = (1 - a * 0.55).toFixed(3); });
      } else if (L.type === "split") {
        const pos = L.sp * (n - 1); setCap(L, clamp(Math.round(pos), 0, n - 1));
        L.items.forEach((el, jj) => { const r = jj === 0 ? 1 : eio(clamp(pos - (jj - 1))); el.style.clipPath = r >= 1 ? "none" : `inset(0 ${((1 - r) * 100).toFixed(2)}% 0 0)`; el.firstElementChild.style.transform = `scale(${(1.12 - 0.12 * r).toFixed(4)})`; });
      } else if (L.type === "duo") {
        const pos = L.sp * (n - 1); setCap(L, clamp(Math.round(pos), 0, n - 1));
        L.items[0].firstElementChild.style.transform = reduce ? "none" : `scale(${(1.03 - L.sp * 0.03).toFixed(4)})`;
        if (L.ticks) L.ticks.forEach((b, j) => { b.style.transform = `scaleX(${clamp(pos - j + 1).toFixed(3)})`; });   /* progress ticks fill continuously as you scroll */
        /* each print rises in; when the next one arrives it slips back (smaller, sideways, fading) so they never pile up */
        L.items.slice(1).forEach((el, jj) => { const r = eio(clamp(pos - jj)), gone = eio(clamp(pos - jj - 1)); el.style.transform = `translate3d(${(-gone * 9).toFixed(2)}vw,${((1 - r) * vh * 1.1).toFixed(1)}px,0) translateY(-50%) rotate(${((1 - r) * 8 + (jj % 2 ? -2 : 2) - gone * 4).toFixed(2)}deg) scale(${(1 - gone * 0.14).toFixed(4)})`; el.style.opacity = (1 - gone * 0.9).toFixed(3); });
      } else if (L.type === "mosaic") {
        const r = L.el.getBoundingClientRect(), off = r.top + r.height / 2 - vh / 2;
        L.cols.forEach((col, kk) => { col.style.transform = mob || reduce ? "none" : `translate3d(0,${(off * [0, -0.16, 0.08][kk]).toFixed(1)}px,0)`; });
      } else {
        const D = 1100, zc = L.sp * (n - 1) * D; setCap(L, clamp(Math.round(L.sp * (n - 1)), 0, n - 1));
        L.items.forEach((el, j) => {
          const z = -j * D + zc, side = j % 2 ? 1 : -1, far = clamp((z + 2.7 * D) / (0.9 * D)), near = clamp(1 - (z - 60) / 380), o = far * near * (1 - clamp(-z / (3 * D)) * 0.55);
          if (o <= 0.01) { el.style.visibility = "hidden"; return; }
          const x = side * vw * (mob ? 0.05 : 0.17) + side * Math.max(0, z) * 0.7, y = (((j * 37) % 5) - 2) * vh * 0.018;
          el.style.visibility = "visible"; el.style.opacity = o.toFixed(3); el.style.zIndex = 1000 - j;
          el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotate(${((((j * 53) % 7) - 3) * 0.7).toFixed(2)}deg)`;
        });
      }
    });
    snap = false; requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- index hover ---------- */
  const ixOn = (i) => $$(".ix-p").forEach((el, k) => el.classList.toggle("on", k % CH.length === i));
  $$("#ixList a").forEach((a) => { const f = () => ixOn(+a.dataset.i); a.addEventListener("pointerenter", f); a.addEventListener("focus", f); });

  /* ---------- warm up each chapter's photos ~1.5 screens before you reach it, so prints never show up blank ---------- */
  const warm = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; $$("img[loading=lazy]", e.target).forEach((im) => { im.loading = "eager"; }); warm.unobserve(e.target); }), { rootMargin: "150% 0px" });
  $$("#chapters > section, #ride, .band, #contact").forEach((s) => warm.observe(s));

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
  $$("[data-rv],.ch-name").forEach((el) => io.observe(el));
  /* ---------- Street: four rec5-style takes, switchable ---------- */
  const SC = CH.find((c) => c.id === "street"), svEl = $("#sv"), SVS = ["pile", "list", "grid", "reel", "lines"], pad = (i) => String(i).padStart(2, "0");
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let sv = "machines";
  const svH = (c) => `<header class="sv-h"><h2 class="sv-name">${esc(c.name)}</h2><p class="mono">${esc(c.intro)} ${esc(c.place)} — ${c.photos.length} frames, shot on foot.</p></header>`;
  const arS = (p) => `aspect-ratio:${AR[bs(p.src)] || 1.5}`;
  function renderStreet() {
    if (!SC || !svEl) return; const P = SC.photos, ly = svEl.parentElement; let o = "";
    if (sv === "machines") o = `<h2 class="vh">${esc(SC.name)}</h2><div class="mx" id="${SC.id}">${P.map((p, i) => `<div class="mx-row"><div class="mx-word" aria-hidden="true"><span>${esc(p.w || p.t)}</span></div><button type="button" class="mx-ph" data-gi="${p.gi}" aria-label="Open photo: ${esc(p.t)}"><img src="${p.src}" alt="${esc(p.alt || "")}" ${i ? 'loading="lazy" ' : ""}decoding="async" /></button><div class="mx-meta"><p class="mono mx-k">${pad(i + 1)} / ${pad(P.length)}</p><h3 class="mx-t">${esc(p.t)}</h3>${p.exif ? `<p class="mono mx-x">${esc(p.exif)}</p>` : ""}</div></div>`).join("")}</div>`;
    else if (sv === "pile") o = `${svH(SC)}<div class="sp">${P.map((p, i) => { const b1 = P[(i + P.length - 1) % P.length], b2 = P[(i + P.length - 2) % P.length], ar = (q) => AR[bs(q.src)] || 1.5; return `<div class="sp-row"><div class="sp-pile"><button type="button" class="print sp-f" data-gi="${p.gi}" style="--ar:${ar(p)};--r:${i % 2 ? 1.2 : -1.2}deg" aria-label="Open photo: ${esc(p.t)}">${img(p)}</button></div><div class="sp-txt"><p class="mono sp-k">${pad(i + 1)} / ${pad(P.length)}${p.exif ? " · " + esc(p.exif.split(" · ")[0]) : ""}</p><h3 class="sp-t">${esc(p.t)}</h3><p class="sp-s">${esc(p.story || "")}</p></div></div>`; }).join("")}</div>`;
    else if (sv === "list") o = `${svH(SC)}<div class="sa"><div class="sa-prev" aria-hidden="true">${P.map((p) => `<img src="${p.src}" alt="" style="${arS(p)}" loading="lazy" decoding="async" />`).join("")}</div><ol class="sa-list">${P.map((p, i) => `<li><button type="button" class="sa-row" data-gi="${p.gi}" aria-label="Open photo: ${esc(p.t)}"><span class="mono sa-n">${pad(i + 1)}</span><span class="sa-t">${esc(p.t)}</span><span class="mono sa-s">${esc(p.story || "")}<br />${esc(p.exif || "")}</span><span class="sa-th"><img src="${p.src}" alt="" style="${arS(p)}" loading="lazy" decoding="async" /></span></button></li>`).join("")}</ol></div>`;
    else if (sv === "grid") o = `${svH(SC)}<div class="sb-grid">${P.map((p, i) => `<button type="button" class="sb-cell" data-gi="${p.gi}" aria-label="Open photo: ${esc(p.t)}"><span class="sb-img"><img src="${p.src}" alt="${esc(p.alt || "")}" loading="lazy" decoding="async" /></span><span class="sb-cap mono"><span>${pad(i + 1)} — ${esc(p.t)}</span><span>${esc((p.exif || "").split(" · ")[0])}</span></span></button>`).join("")}<div class="sb-cell sb-info mono"><span>The everyday, noticed.</span><span>Tap any frame to open it.</span></div></div><div class="sb-word" aria-hidden="true"><div data-fit="100"><span>${esc(SC.name.toLowerCase())}</span></div></div>`;
    else if (sv === "reel") o = `<div class="sc"><div class="sc-pin">${svH(SC)}<div class="sc-row">${P.map((p, i) => `<figure class="sc-it"><button type="button" data-gi="${p.gi}" aria-label="Open photo: ${esc(p.t)}"><img src="${p.src}" alt="${esc(p.alt || "")}" style="${arS(p)}" decoding="async" /></button><figcaption class="mono"><span>${pad(i + 1)}</span><span>${esc(p.t)}</span><span>${esc(p.exif || "")}</span></figcaption></figure>`).join("")}</div></div></div>`;
    else o = `${svH(SC)}<div class="sd">${P.map((p, i) => `<div class="sd-line" data-rv=""><button type="button" data-gi="${p.gi}" aria-label="Open photo: ${esc(p.t)}"><img src="${p.src}" alt="${esc(p.alt || "")}" style="${arS(p)}" loading="lazy" decoding="async" /></button><span class="sd-t">${esc(p.t)}</span><span class="sd-m mono">${pad(i + 1)}<br />${esc(p.exif || "")}</span></div>`).join("")}</div>`;
    svEl.innerHTML = o; ly.dataset.v = sv; applySS(svEl);
    $$("img", svEl).forEach((im) => { const done = () => { im.classList.add("ld"); remeasure(); }; if (im.complete && im.naturalWidth) done(); else { im.addEventListener("load", done, { once: true }); im.addEventListener("error", done, { once: true }); } });
    $$("[data-rv]", svEl).forEach((el) => io.observe(el));
    ST = { v: sv, root: ly, rows: $$(".sa-row", svEl), sa: $(".sa", svEl), prev: $(".sa-prev", svEl), pimgs: $$(".sa-prev img", svEl), cur: -1, hov: -1, y: null, sc: $(".sc", svEl), row: $(".sc-row", svEl), over: 0, sp: 0, word: $(".sb-word", svEl), prows: $$(".sp-row", svEl), mrows: $$(".mx-row", svEl) };
    ST.rows.forEach((r, i) => { r.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") ST.hov = i; }); r.addEventListener("focus", () => { ST.hov = i; }); r.addEventListener("blur", () => { ST.hov = -1; }); });
    if (ST.sa) ST.sa.addEventListener("pointerleave", () => { ST.hov = -1; });
    measure(); snap = true;
  }
  renderStreet();
  /* review switcher: Street take + typeface */
  const root0 = document.documentElement; let ft = ls("t4-font") === "archivo" ? "archivo" : "rec"; root0.dataset.font = ft;
  const sw = document.createElement("div"); sw.className = "vsw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Design options");
  sw.innerHTML = `<span>Street</span>${SVS.map((v, i) => `<button type="button" data-sv="${v}" title="${v}">${"ABCDE"[i]}</button>`).join("")}<i></i><span>Type</span><button type="button" data-ft="rec">Rec5</button><button type="button" data-ft="archivo">Archivo</button>`;
  const syncSw = () => { $$("[data-sv]", sw).forEach((b) => b.setAttribute("aria-pressed", b.dataset.sv === sv)); $$("[data-ft]", sw).forEach((b) => b.setAttribute("aria-pressed", b.dataset.ft === ft)); };
  sw.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sv) { sv = b.dataset.sv; ls("t4-street-v2", sv); renderStreet(); } else { ft = b.dataset.ft; ls("t4-font", ft); root0.dataset.font = ft; setTimeout(measure, 60); if (document.fonts) document.fonts.ready.then(measure); } syncSw(); });
  syncSw();
  /* ---------- Trial 3 text effects: line-mask reveal with blur, label wipes (replay both ways) ---------- */
  const splitEls = $$("[data-split]");
  splitEls.forEach((el) => { el.dataset.txt = el.textContent.trim(); el.setAttribute("aria-label", el.dataset.txt); });
  const resplit = () => splitEls.forEach((el) => {
    el.innerHTML = el.dataset.txt.split(/\s+/).map((w) => `<span class="wd">${esc(w)}</span>`).join(" ");
    const lines = []; let top = null; $$(".wd", el).forEach((w) => { if (top === null || Math.abs(w.offsetTop - top) > 4) { lines.push([]); top = w.offsetTop; } lines[lines.length - 1].push(w.textContent); });
    el.innerHTML = lines.map((l, i) => `<span class="lm" aria-hidden="true"><span class="li" style="--i:${i}">${esc(l.join(" "))}</span></span>`).join("");
  });
  resplit(); if (document.fonts) document.fonts.ready.then(resplit);
  let rsT; addEventListener("resize", () => { clearTimeout(rsT); rsT = setTimeout(resplit, 200); });
  $$(".eq-list li").forEach((li, i) => { li.setAttribute("data-wipe", ""); li.style.setProperty("--i", i + 1); li.innerHTML = `<span class="wp">${li.innerHTML}</span>`; });
  const io2 = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)), { threshold: 0.1 });
  $$("[data-split],[data-wipe]").forEach((el) => io2.observe(el));
  const vid = $("#eqVid");
  /* equipment clip: nothing downloads until it is near; phones and data-saver get the 540p cut (~0.7MB instead of 3MB) */
  if (vid) {
    let vset = false;
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !vset) { vset = true; const sm = matchMedia("(max-width: 860px)").matches || (navigator.connection && navigator.connection.saveData); vid.src = sm ? vid.dataset.srcSm : vid.dataset.src; vid.preload = "auto"; }
    }), { rootMargin: "100% 0px" }).observe(vid);
    if (!reduce) new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) vid.play().catch(() => {}); else vid.pause(); }), { threshold: 0.1 }).observe(vid);
  }

  /* ride clip: loads only when near, smaller file on phones or data saver */
  /* montage: every clip keeps rolling in the background, and the frame hard-cuts between them every 1.2–2.3s (no seeking, so cuts are instant) */
  const rvs = $$(".rd-v");
  if (rvs.length) {
    let set = false; const small = innerWidth < 900 || (navigator.connection && navigator.connection.saveData);
    const ORDER = rvs.length >= 3 ? [0, 1, 2, 1] : rvs.map((_, i) => i); RD.oi = 0;
    const CUTS = [2.4, 2.0, 2.8, 2.2, 1.9, 2.6, 2.3], rdCam = $("#rdCam"), rdName = $("#rdName"), rdFps = $("#rdFps"), rdFlash = $("#rdFlash");
    const label = () => { const v = rvs[RD.act]; if (rdCam) rdCam.textContent = "CAM " + String(RD.act + 1).padStart(2, "0"); if (rdName) rdName.textContent = v.dataset.name || ""; if (rdFps) rdFps.textContent = v.dataset.fps || ""; };
    /* strict cycle sunlit → dusk → green tunnel → dusk → … (never the same clip twice in a row, look-alike forest clips always split).
       The next clip is cued ~2s ahead: hidden, seeked to a spot with enough footage left that it can't loop mid-shot, and already rolling.
       If it isn't ready at cut time the current shot simply holds a little longer — the order is never skipped. */
    const nextIdx = () => ORDER[(RD.oi + 1) % ORDER.length], FADE = 0.6;
    const cue = () => { const v = rvs[nextIdx()], len = CUTS[RD.ci % CUTS.length] + FADE + 0.4, d = v.duration || 0, room = Math.max(0, d - len); v._ok = false; const go = () => { v._ok = true; v.play().catch(() => {}); }; try { v.addEventListener("seeked", go, { once: true }); v.currentTime = room * Math.random(); } catch (x) { go(); } if (!d) v.addEventListener("loadedmetadata", () => cue(), { once: true }); };
    RD.cut = (now) => {
      if (rvs.length < 2) return; const old = rvs[RD.act], v = rvs[nextIdx()];
      if (!v._ok || v.readyState < 3) { RD.cutLen += 250; return; }
      RD.oi = (RD.oi + 1) % ORDER.length; RD.act = ORDER[RD.oi];
      old.classList.remove("on"); old.classList.add("was"); v.classList.add("on"); label();
      setTimeout(() => { old.classList.remove("was"); if (old !== rvs[RD.act]) old.pause(); cue(); }, FADE * 1000 + 80);
      RD.cutAt = now; RD.cutLen = CUTS[RD.ci++ % CUTS.length] * 1000;
    };
    label();
    new IntersectionObserver((es) => es.forEach((e) => {
      RD.near = e.isIntersecting;
      if (RD.near) {
        if (!set) { set = true; rvs.forEach((v) => { v.src = small ? v.dataset.srcSm : v.dataset.src; v.preload = "auto"; }); cue(); }
        if (!reduce) { rvs[RD.act].play().catch(() => {}); const nv = rvs[nextIdx()]; if (nv._ok) nv.play().catch(() => {}); RD.playing = true; RD.cutAt = performance.now(); }
      } else { rvs.forEach((v) => v.pause()); RD.playing = false; }
    }), { rootMargin: "40% 0px" }).observe(rdS);
  }

  /* ---------- in-page links: dip to black, jump, return ---------- */
  const veil = $("#veil");
  const byHash = (h) => { const id = decodeURIComponent((h || "").replace(/^#/, "")); return id ? document.getElementById(id) : null; };
  const goTo = (tgt) => { RD.noSnap = performance.now() + 2000; /* a menu/index jump must never be caught by the ride section's click-in */ const pre = tgt.dataset.pre && $("#" + tgt.dataset.pre); if (tgt.dataset.at) { const hh = tgt.closest(".hero"); scrollTo(0, hh.getBoundingClientRect().top + scrollY + +tgt.dataset.at * (hh.offsetHeight - innerHeight)); snap = true; return; } scrollTo(0, tgt.id === "top" ? 0 : pre ? pre.getBoundingClientRect().bottom + scrollY - innerHeight : tgt.getBoundingClientRect().top + scrollY); snap = true; };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const tgt = byHash(a.getAttribute("href")); if (!tgt) return;
    e.preventDefault(); const go = () => goTo(tgt);
    if (reduce) return go();
    veil.classList.add("on"); setTimeout(() => { go(); setTimeout(() => veil.classList.remove("on"), 80); }, 360);
  });
  /* arriving with a #section in the address (e.g. "← Index" from the Full Gallery): land on it once the layout is measured */
  const landing = byHash(location.hash);
  if (!landing) scrollTo(0, 0);
  if (landing) addEventListener("load", () => setTimeout(() => goTo(landing), 60), { once: true });

  /* ---------- jump to a photo inside a pinned layout ---------- */
  document.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (!g) return; const el = g.closest(".ly"), n = $$("[data-go]", el).length, r = el.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (n > 1 ? +g.dataset.go / (n - 1) : 0) * (r.height - innerHeight) + 2, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- closing frame: a viewfinder flicking through every photo, a doorway to the Full Gallery ---------- */
  const ctEnd = $("#ctEnd");
  if (ctEnd && ALL.length) {
    const ims = $$(".ct-vf img", ctEnd), ctN = $("#ctN"), pool = ALL.slice();
    const light = (p) => { const k = VAR[bs(p.src)]; return k ? `${k}-${VW[k][0]}.webp` : (window.TML_THUMB ? TML_THUMB(p.src) : p.src); };
    for (let i = pool.length - 1; i > 0; i--) { const j = (i * 7919) % (i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; }   /* fixed shuffle so chapters mix */
    let ci = 0, fl = 0, tm = 0;
    const label = () => { if (ctN) ctN.textContent = `Frame ${String(pool[ci].gi + 1).padStart(2, "0")} / ${ALL.length} · ${pool[ci].ch}`; };
    ims[0].src = light(pool[0]); label();
    const step = () => { ci = (ci + 1) % pool.length; const nx = ims[fl ^ 1], p = pool[ci]; nx.onload = () => { nx.classList.add("on"); ims[fl].classList.remove("on"); fl ^= 1; label(); }; nx.src = light(p); };
    if (!reduce) new IntersectionObserver((es) => es.forEach((e) => { clearInterval(tm); if (e.isIntersecting) tm = setInterval(step, 1500); }), { threshold: 0.2 }).observe(ctEnd);
  }

  /* ---------- lightbox ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg"); let cur = 0, last = null, lbT = 0;
  const show = (i) => { cur = (i + ALL.length) % ALL.length; const p = ALL[cur]; lbImg.closest(".print").style.setProperty("--ar", AR[bs(p.src)] || 1.5); lbImg.onload = () => lbImg.closest(".print").style.setProperty("--ar", (lbImg.naturalWidth / lbImg.naturalHeight).toFixed(3)); lbImg.removeAttribute("srcset"); const vs = ssOf(p.src); if (vs) { lbImg.sizes = "(max-width:860px) 90vw, 56vw"; lbImg.srcset = vs; } lbImg.src = p.src; lbImg.alt = p.alt || ""; $("#lbK").textContent = p.ch; $("#lbT").textContent = p.t; $("#lbS").textContent = p.story || ""; $("#lbE").textContent = p.exif || ""; };
  const open = (i, from) => { clearTimeout(lbT); last = from; show(i); lb.hidden = false; document.documentElement.classList.add("lock"); requestAnimationFrame(() => lb.classList.add("on")); $("#lbX").focus(); };
  const close = () => { lb.classList.remove("on"); document.documentElement.classList.remove("lock"); lbT = setTimeout(() => { lb.hidden = true; }, 300); if (last) last.focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => { const b = e.target.closest("button[data-gi]"); if (b) open(+b.dataset.gi, b); });
  $("#lbX").addEventListener("click", close); $("#lbPrev").addEventListener("click", () => show(cur - 1)); $("#lbNext").addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    else if (e.key === "Tab") { const f = $$("button", lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });

  const root = document.documentElement;

  /* ---------- phones: chapters turn like pages ----------
     Inside a chapter one swipe = one photo, eased in over ~0.65s (the finger drags it a little so it feels attached).
     A fast fling from outside is caught at the chapter's first (or last) photo instead of flying past several.
     At a chapter's first/last photo, swiping outward scrolls normally, so you can always leave. Nothing moves by itself. */
  if (mobQ.matches && !reduce) {
    root.style.overflowAnchor = "none";
    let fromG = null, idleT = 0, G = [], anim = 0, pg = null, sy = 0, sx = 0, s0 = 0, idx = 0, decided = false, down = false, lastY = scrollY, vT = 0, vY = 0, vel = 0;
    const build = () => {
      const vh = SVH, g = [], abs = (el) => el.getBoundingClientRect().top + scrollY;
      const H = $("#hero"); if (H) g.push([0, Math.round((H.offsetHeight - vh) * 0.97)]);
      const Z = $("#zoom"); if (Z && Z.offsetHeight > vh) { const zt = abs(Z), zr = Z.offsetHeight - vh; g.push([0, 0.5, 1].map((f) => Math.round(zt + zr * f))); }   /* second look: open, then hand over to the first chapter */
      LYS.forEach((L) => {
        if (L.type === "mosaic") return;
        const n = L.type === "wall" ? $$(".print", L.el).length || L.items.length : L.items.length, top = abs(L.el), run = L.el.offsetHeight - vh;
        if (n > 1 && run > 0) g.push(Array.from({ length: n }, (_, i) => Math.round(top + run * i / (n - 1))));
      });
      const mx = $(".mx"), rows = mx ? $$(".mx-row", mx) : [];
      if (rows.length > 1) { const top = abs(mx), h = rows[0].offsetHeight; g.push(rows.map((_, i) => Math.round(top + i * h))); }
      G = g.sort((a, b) => a[0] - b[0]);
    };
    const near = (T, y) => { let b = 0; T.forEach((t, i) => { if (Math.abs(t - y) < Math.abs(T[b] - y)) b = i; }); return b; };
    const stop = () => { cancelAnimationFrame(anim); anim = 0; };
    const glide = (to, dur) => {
      stop(); const from = scrollY, d = to - from, t0 = performance.now(); if (Math.abs(d) < 1) return;
      dur = dur || Math.max(560, Math.min(1100, 480 + Math.abs(d) / SVH * 130));   /* longer moves (the zoom) take a little longer */
      const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); scrollTo(0, from + d * e); if (k < 1) anim = requestAnimationFrame(step); else anim = 0; };
      anim = requestAnimationFrame(step);
    };
    const groupAt = (y) => G.find((T) => y >= T[0] - 2 && y <= T[T.length - 1] + 2) || null;
    addEventListener("load", build); setTimeout(build, 600); addEventListener("resize", () => setTimeout(build, 200));
    addEventListener("touchstart", (e) => {
      if (!lb.hidden || root.classList.contains("lock") || e.touches.length > 1) { pg = null; return; }
      stop(); build(); down = true;
      const y = scrollY; pg = groupAt(y); fromG = pg; s0 = y; decided = false;
      if (pg) { idx = near(pg, y); sy = e.touches[0].clientY; sx = e.touches[0].clientX; s0 = y; vT = performance.now(); vY = sy; vel = 0; }
    }, { passive: true });
    addEventListener("touchmove", (e) => {
      if (!pg) return;
      const cy = e.touches[0].clientY, dy = sy - cy, dx = sx - e.touches[0].clientX;
      if (!decided) {
        if (Math.abs(dy) < 3 && Math.abs(dx) < 3) { if (e.cancelable) e.preventDefault(); return; }
        if (Math.abs(dx) > Math.abs(dy) * 1.4) { pg = null; return; }   /* sideways: leave it to the page */
        const atStartUp = idx === 0 && dy < 0 && Math.abs(s0 - pg[0]) < 4, atEndDown = idx === pg.length - 1 && dy > 0 && Math.abs(s0 - pg[pg.length - 1]) < 4;
        if (atStartUp || atEndDown) { pg = null; return; }   /* leaving the chapter: normal scrolling */
        decided = true;
      }
      if (e.cancelable) e.preventDefault();
      const lo = pg[Math.max(0, idx - 1)], hi = pg[Math.min(pg.length - 1, idx + 1)];
      scrollTo(0, Math.max(lo, Math.min(hi, s0 + dy * 0.45)));
      const now = performance.now(); if (now - vT > 0) { vel = (vY - cy) / (now - vT); vT = now; vY = cy; }
    }, { passive: false });
    const end = () => {
      down = false;
      if (pg && decided) {
        const dy = scrollY - s0, flick = Math.abs(vel) > 0.35 ? Math.sign(vel) : 0, dir = flick || (Math.abs(dy) > 28 ? Math.sign(dy) : 0);
        const to = Math.max(0, Math.min(pg.length - 1, idx + dir)); glide(pg[to]);
      } else if (!anim) {
        /* a free drag that already crossed into a chapter: stop right there (before any fling) and ease onto its first/last photo */
        const y = scrollY, T = groupAt(y);
        if (T && T !== fromG) { fromG = T; glide(y >= s0 ? T[0] : T[T.length - 1]); }
        else { clearTimeout(idleT); idleT = setTimeout(onIdle, 160); }
      }
      pg = null; decided = false;
    };
    addEventListener("touchend", end, { passive: true }); addEventListener("touchcancel", end, { passive: true });
    /* catch momentum: a fling that crosses into a chapter stops on its first photo (or last, going up) */
    /* once a free scroll comes to rest inside a chapter, ease onto a photo: the first one if you arrived from above
       (the last if from below), otherwise the nearest */
    const onIdle = () => {
      if (down || anim || !lb.hidden || performance.now() < (RD.noSnap || 0)) return;
      const y = scrollY, T = groupAt(y); if (!T) { fromG = null; return; }
      const to = T !== fromG ? (y >= s0 ? T[0] : T[T.length - 1]) : T[near(T, y)];
      fromG = T; if (Math.abs(to - y) > 2) glide(to);
    };
    addEventListener("scroll", () => {
      const y = scrollY, py = lastY; lastY = y;
      if (!down && !anim) { clearTimeout(idleT); idleT = setTimeout(onIdle, 130); }
      if (down || anim || performance.now() < (RD.noSnap || 0) || Math.abs(y - py) > SVH * 0.6) return;
      for (const T of G) {
        if (py < T[0] - 2 && y > T[0] + 2) { scrollTo(0, T[0]); lastY = T[0]; return; }
        const L = T[T.length - 1]; if (py > L + 2 && y < L - 2) { scrollTo(0, L); lastY = L; return; }
      }
    }, { passive: true });
  }

  /* ---------- intro ---------- */
  if (reduce) document.body.classList.add("ready");
  else {
    if (scrollY < 10 && !landing) root.classList.add("lock");
    const pc = $("#preCount"), pb = $("#preBar"), t0 = performance.now(), D = 2100;
    const tick = (t) => { const k = Math.min(1, (t - t0) / D), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; if (pc) pc.textContent = String(Math.round(e * 100)).padStart(2, "0"); if (pb) pb.style.transform = `scaleX(${e})`; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    setTimeout(() => { if (pc) pc.textContent = "100"; if (pb) pb.style.transform = "scaleX(1)"; document.body.classList.add("ready"); root.classList.remove("lock"); }, 2400);
  }
})();
