/* Through My Lens: phone edition.
   On narrow screens this file builds its own light page instead of the desktop scroll-scenes:
   native scrolling, swipeable chapters, compositor-only motion and lazy media. trial4.js stands down
   when <html> has the "mob" class (set in the page head). */
(function () {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("mob")) return;
  /* safety net: if anything below fails, hand the page back to the desktop version (trial4.js runs after this file) */
  window.__TML_MOB = true;
  try {

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CH = window.SITE_CHAPTERS || window.T3_CHAPTERS || [];
  const SS = (s) => (window.TML_SS ? window.TML_SS(s) : "");
  const ARof = (s) => (window.TML_AR ? window.TML_AR(s) : 0) || 1.5;
  /* "60vw" on purpose: on a 3x phone that picks the 960px file, sharp enough and a third of the weight */
  const pic = (src, alt, o = {}) => {
    const ss = SS(src);
    return `<img src="${esc(src)}"${ss ? ` srcset="${ss}" sizes="${o.sizes || "60vw"}"` : ""} alt="${esc(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" />`;
  };

  /* always open at the top (no jumping back to wherever the last visit ended) unless a link asks for a section */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const ALL = [];
  const byId = (id) => CH.find((c) => c.id === id);

  /* ---------- page ---------- */
  const hero = `
<section class="m-hero" id="m-top">
  <div class="m-hero-bg"><img src="hero.png" srcset="${SS("hero.png")}" sizes="100vw" alt="Tanveer on the beach with his camera" fetchpriority="high" decoding="async" /></div>
  <div class="m-hero-in">
    <p class="m-eb">Through My Lens</p>
    <h1 class="m-title"><span class="ln"><span>Every frame,</span></span><span class="ln"><span>a <em>question.</em></span></span></h1>
    <p class="m-lede">One lens, two continents. Raw light and honest moments, wherever they show up.</p>
  </div>
  <a class="m-cue" href="#m-index" data-go>Scroll</a>
</section>`;

  const index = `
<section class="m-index" id="m-index">
  <p class="m-eb" data-mr>Index</p>
  <ol>${CH.map((c, k) => `<li data-mr style="--d:${k}"><a href="#m-${c.id}" data-go><span class="n">${pad(k + 1)}</span><span class="t">${esc(c.name)}</span><span class="c">${pad(c.photos.length)}</span></a></li>`).join("")}</ol>
</section>`;

  const chapter = (c, k) => {
    const P = c.photos;
    const coverP = (c.id === "kashmir" && P.find((p) => /kas-summit/.test(p.src))) || P[0];
    const slides = P.map((p, i) => {
      const g = ALL.push(Object.assign({}, p, { ch: c.name })) - 1;
      return `<figure class="m-slide${i ? "" : " on"}" style="--ar:${ARof(p.src)}"><div class="m-fr">
<button class="m-print" type="button" data-gi="${g}" aria-label="Open ${esc(p.t)}">${pic(p.src, p.alt || p.t)}</button>
<figcaption><span class="m-no">${pad(i + 1)} / ${pad(P.length)}</span><h3>${esc(p.t)}</h3>${p.story ? `<p>${esc(p.story)}</p>` : ""}${p.exif ? `<p class="m-exif">${esc(p.exif)}</p>` : ""}</figcaption>
</div></figure>`;
    }).join("");
    return `
<section class="m-ch" id="m-${c.id}">
  <header class="m-cover">
    <div class="m-cover-img">${pic(coverP.src, "")}</div>
    <div class="m-cover-in">
      <p class="m-num" data-mr>${pad(k + 1)} / ${pad(CH.length)}</p>
      <h2 class="m-name" data-mr><span>${esc(c.name)}</span></h2>
      <p class="m-place" data-mr>${esc(c.place)} · ${P.length} frames</p>
    </div>
  </header>
  <div class="m-car" role="region" aria-label="${esc(c.name)}: swipe for more photos">${slides}</div>
  <div class="m-bar" aria-hidden="true"><i></i><span class="m-swipe">Swipe</span></div>
</section>`;
  };

  const ride = `
<section class="m-ride" id="m-ride">
  <div class="m-ride-v">
    <video muted playsinline loop preload="none" poster="sun-poster.jpg" data-src="sun-sm.mp4" aria-label="Riding down a sunlit forest road, seen from the handlebars"></video>
    <video muted playsinline loop preload="none" poster="ride-poster.jpg" data-src="ride-sm.mp4" aria-label="Riding a tree-lined road at dusk"></video>
    <video muted playsinline loop preload="none" poster="bike-poster.jpg" data-src="bike-sm.mp4" aria-label="Riding through dappled shade on a narrow forest road"></video>
  </div>
  <i class="hc"></i><i class="hc"></i><i class="hc"></i><i class="hc"></i>
  <div class="m-ride-hud" aria-hidden="true"><span class="rec"><i></i>Rec <b id="mTc">00:00:00</b></span><span id="mCam">Cam 01 / 03</span></div>
  <h2 class="m-ride-t" data-mr><span>Getting there</span><span>is half of it.</span></h2>
</section>`;

  const eq = `
<section class="m-eq">
  <div class="m-eq-media"><video muted loop playsinline preload="none" poster="feature-bg.jpg" data-src="feature-bg-sm.mp4"></video></div>
  <div class="m-eq-in">
    <p class="m-eb" data-mr>Equipment</p>
    <h2 data-mr>One lens, infinite perspectives.</h2>
    <ul>${["Sony A6700", "Sony 18-135mm f/3.5-5.6", "Sigma 30mm f/1.4", "DJI RS4 Mini"].map((x, i) => `<li data-mr style="--d:${i}">${x}</li>`).join("")}</ul>
  </div>
</section>`;

  const names = CH.map((c) => esc(c.name)).join('<b aria-hidden="true">•</b>');
  const band = `<div class="m-tm" aria-hidden="true"><div class="m-tm-in"><span>${names}<b>•</b></span><span>${names}<b>•</b></span></div></div>`;

  const contact = `
<section class="m-ct" id="m-contact">
  <a class="m-vf" href="gallery.html" aria-label="Enter the Full Gallery">
    <span class="m-vf-win" aria-hidden="true"><img class="on" alt="" decoding="async" /><img alt="" decoding="async" /><i></i><i></i><i></i><i></i><b id="mVfN"></b></span>
    <span class="m-vf-l" aria-hidden="true"><span>Enter the</span> gallery<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg></span>
  </a>
  <a class="m-big" href="https://instagram.com/tanveer_ttn" aria-label="Let's make something, on Instagram"><span>Let's</span><span>make</span><span>something<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></span></a>
  <footer class="m-foot"><span>© Through My Lens</span><a class="ig" href="https://instagram.com/tanveer_ttn">@tanveer_ttn</a><a href="gallery.html">Full Gallery</a><a href="#m-top" data-go>Back to start</a></footer>
</section>`;

  const order = CH.filter((c) => c.id !== "street");
  const street = byId("street");
  let html = hero + index;
  order.forEach((c) => {
    if (c.id === "moments" && street) html += ride + chapter(street, CH.indexOf(street));
    html += chapter(c, CH.indexOf(c));
  });
  if (street && !byId("moments")) html += ride + chapter(street, CH.indexOf(street));
  html += eq + band + contact;

  const main = document.createElement("main");
  main.className = "m";
  main.id = "m";
  main.innerHTML = html;
  const desk = $("main#top");
  desk.parentNode.insertBefore(main, desk);
  desk.remove();   /* drop the desktop scenes entirely so their images, videos and layers never load */

  /* nav: point the existing links at the phone sections */
  const MAP = { "#top": "#m-top", "#index": "#m-index", "#ride": "#m-ride", "#contact": "#m-contact" };
  $$(".nav a[href^='#']").forEach((a) => { const t = MAP[a.getAttribute("href")]; if (t) { a.setAttribute("href", t); a.setAttribute("data-go", ""); } });
  const skip = $(".skip"); if (skip) skip.setAttribute("href", "#m-index");

  /* ---------- smooth section jumps ---------- */
  const go = (sel, smooth = true) => { const t = sel && $(sel); if (!t) return false; const y = sel === "#m-top" ? 0 : t.getBoundingClientRect().top + scrollY - (sel === "#m-index" ? 0 : 56); scrollTo({ top: Math.max(0, y), behavior: smooth && !reduce ? "smooth" : "auto" }); return true; };
  document.addEventListener("click", (e) => { const a = e.target.closest("a[data-go]"); if (!a) return; const h = a.getAttribute("href"); if (h && h[0] === "#") { e.preventDefault(); go(h); history.replaceState(null, "", h === "#m-top" ? location.pathname + location.search : h); } });

  /* ---------- chapter names always fit on one line ---------- */
  const fit = () => $$(".m-name").forEach((h) => { h.style.fontSize = ""; const s = h.firstElementChild, w = h.clientWidth; if (s.scrollWidth > w) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * w / s.scrollWidth * 0.98).toFixed(1) + "px"; });
  fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); addEventListener("resize", fit);

  /* ---------- reveal on scroll ---------- */
  const rv = $$("[data-mr]");
  if (reduce || !("IntersectionObserver" in window)) rv.forEach((el) => el.classList.add("in"));
  else { const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" }); rv.forEach((el) => io.observe(el)); }

  /* ---------- swipe carousels: progress bar + active caption ---------- */
  let swiped = false;
  $$(".m-car").forEach((car) => {
    const slides = $$(".m-slide", car), bar = car.nextElementSibling, n = slides.length;
    let raf = 0, cur = 0;
    const upd = () => {
      raf = 0;
      const mid = car.scrollLeft + car.clientWidth / 2;
      let best = 0, bd = 1e9;
      slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best !== cur) { slides[cur].classList.remove("on"); slides[best].classList.add("on"); cur = best; }
      bar.style.setProperty("--p", ((best + 1) / n).toFixed(3));
      if (!swiped && car.scrollLeft > 20) { swiped = true; root.classList.add("m-swiped"); }
    };
    car.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    upd();
  });

  /* ---------- page progress line ---------- */
  const prog = $("#prog");
  let praf = 0;
  const pupd = () => { praf = 0; if (prog) prog.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4)})`; };
  addEventListener("scroll", () => { if (!praf) praf = requestAnimationFrame(pupd); }, { passive: true });

  /* ---------- ride montage: one clip plays at a time, soft cuts every ~2.6s ---------- */
  const rideEl = $("#m-ride");
  if (rideEl) {
    const vs = $$("video", rideEl), tc = $("#mTc"), cam = $("#mCam");
    let loaded = false, act = 0, timer = 0, t0 = 0, tick = 0;
    const cut = () => {
      const nx = (act + 1) % vs.length, a = vs[act], b = vs[nx];
      b.play().catch(() => {});
      b.classList.add("on"); a.classList.remove("on");
      setTimeout(() => { if (!a.classList.contains("on")) a.pause(); }, 800);
      act = nx; if (cam) cam.textContent = `Cam ${pad(act + 1)} / ${pad(vs.length)}`;
    };
    const start = () => {
      if (!loaded) { loaded = true; vs.forEach((v) => { v.src = v.dataset.src; v.preload = "auto"; }); vs[0].classList.add("on"); }
      vs[act].play().catch(() => {});
      if (reduce) return;
      clearInterval(timer); timer = setInterval(cut, 2600);
      t0 = performance.now(); cancelAnimationFrame(tick);
      const run = (t) => { const s = (t - t0) / 1000; if (tc) tc.textContent = `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}:${pad(Math.floor((s % 1) * 25))}`; tick = requestAnimationFrame(run); };
      tick = requestAnimationFrame(run);
    };
    const stop = () => { clearInterval(timer); cancelAnimationFrame(tick); vs.forEach((v) => v.pause()); };
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold: 0.2 }).observe(rideEl);
  }

  /* ---------- equipment clip ---------- */
  const ev = $(".m-eq video");
  if (ev) new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { if (!ev.src) { ev.src = ev.dataset.src; ev.preload = "auto"; } if (!reduce) ev.play().catch(() => {}); }
    else ev.pause();
  }), { threshold: 0.15 }).observe(ev);

  /* ---------- gallery viewfinder: a new frame every 1.6s while on screen ---------- */
  const vf = $(".m-vf-win");
  if (vf && ALL.length) {
    const ims = $$("img", vf), lab = $("#mVfN"), pool = ALL.slice().sort(() => Math.random() - 0.5);
    const thumb = (p) => (window.TML_THUMB ? window.TML_THUMB(p.src) : p.src);
    let i = 0, f = 0, tm = 0;
    const label = () => { if (lab) lab.textContent = `Frame ${pad(ALL.indexOf(pool[i]) + 1)} / ${ALL.length}`; };
    ims[0].src = thumb(pool[0]); label();
    const step = () => { i = (i + 1) % pool.length; const nx = ims[f ^ 1]; nx.onload = () => { nx.classList.add("on"); ims[f].classList.remove("on"); f ^= 1; label(); }; nx.src = thumb(pool[i]); };
    if (!reduce) new IntersectionObserver((es) => es.forEach((e) => { clearInterval(tm); if (e.isIntersecting) tm = setInterval(step, 1600); }), { threshold: 0.2 }).observe(vf);
  }

  /* ---------- photo viewer (reuses the page's #lb dialog) ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg");
  let cur = 0, last = null, lbT = 0;
  const show = (i) => {
    cur = (i + ALL.length) % ALL.length;
    const p = ALL[cur], pr = lbImg.closest(".print");
    pr.style.setProperty("--ar", ARof(p.src));
    lbImg.removeAttribute("srcset");
    const ss = SS(p.src); if (ss) { lbImg.sizes = "100vw"; lbImg.srcset = ss; }
    lbImg.src = p.src; lbImg.alt = p.alt || p.t;
    $("#lbK").textContent = `${p.ch} · ${pad(cur + 1)} / ${ALL.length}`; $("#lbT").textContent = p.t; $("#lbS").textContent = p.story || ""; $("#lbE").textContent = p.exif || "";
  };
  const open = (i, from) => { clearTimeout(lbT); last = from; show(i); lb.hidden = false; root.classList.add("lock"); requestAnimationFrame(() => lb.classList.add("on")); };
  const close = () => { lb.classList.remove("on"); root.classList.remove("lock"); lbT = setTimeout(() => { lb.hidden = true; }, 300); if (last) last.focus({ preventScroll: true }); };
  if (lb) {
    document.addEventListener("click", (e) => { const b = e.target.closest("button[data-gi]"); if (b) open(+b.dataset.gi, b); });
    $("#lbX").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", () => show(cur - 1));
    $("#lbNext").addEventListener("click", () => show(cur + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    addEventListener("keydown", (e) => { if (lb.hidden) return; if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1); });
    let sx = 0, sy = 0;
    lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) show(cur + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) close();
    }, { passive: true });
  }

  /* ---------- idle drift: only after the visitor has scrolled once, never on first open ---------- */
  if (!reduce) {
    let touched = false, lastIn = performance.now(), dv = 0, acc = 0, dl = 0;
    const wake = () => { lastIn = performance.now(); dv = 0; acc = 0; };
    ["touchstart", "touchmove", "wheel", "pointerdown", "keydown"].forEach((ev) => addEventListener(ev, () => { touched = true; wake(); }, { passive: true }));
    document.addEventListener("visibilitychange", wake);
    const drift = (t) => {
      const dt = Math.min(0.05, (t - (dl || t)) / 1000); dl = t;
      const ok = touched && scrollY > innerHeight * 0.5 && t - lastIn > 10000 && !document.hidden && lb.hidden && scrollY < root.scrollHeight - innerHeight - 2;
      dv += ((ok ? innerHeight * 0.04 : 0) - dv) * Math.min(1, dt * 1.4);
      if (ok || dv > 0.5) { acc += dv * dt; const s = Math.trunc(acc); if (s) { acc -= s; scrollBy(0, s); } } else acc = 0;
      requestAnimationFrame(drift);
    };
    requestAnimationFrame(drift);
  }

  /* ---------- intro: the Through My Lens loader, then the hero ---------- */
  const DESK = { "#index": "#m-index", "#ride": "#m-ride", "#contact": "#m-contact", "#top": "#m-top" };
  const hash = location.hash ? (DESK[location.hash] || (location.hash.startsWith("#m-") ? location.hash : "#m-" + location.hash.slice(1))) : "";
  const landing = hash && hash !== "#m-top" && $(hash) ? hash : "";
  scrollTo(0, 0);
  const ready = () => { document.body.classList.add("ready"); root.classList.remove("lock"); if (landing) go(landing, false); };
  if (reduce) ready();
  else {
    if (!landing) root.classList.add("lock");
    const pc = $("#preCount"), pb = $("#preBar"), t0 = performance.now(), D = 2000;
    const tickP = (t) => { const k = Math.min(1, (t - t0) / D), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; if (pc) pc.textContent = String(Math.round(e * 100)).padStart(2, "0"); if (pb) pb.style.transform = `scaleX(${e})`; if (k < 1) requestAnimationFrame(tickP); };
    requestAnimationFrame(tickP);
    setTimeout(() => { if (pc) pc.textContent = "100"; if (pb) pb.style.transform = "scaleX(1)"; ready(); }, landing ? 300 : 2300);
  }
  addEventListener("pageshow", (e) => { if (e.persisted) { document.body.classList.add("ready"); root.classList.remove("lock"); } });
  } catch (err) {
    console.error("Phone edition failed, falling back to the full site:", err);
    window.__TML_MOB = false;
    root.classList.remove("mob", "lock");
    const m = document.getElementById("m"); if (m && document.querySelector("main#top")) m.remove();
    else if (m) { try { sessionStorage.setItem("tmlNoMob", "1"); } catch (e) {} location.reload(); }   /* desktop scenes already swapped out: reload once into the full site */
  }
})();
