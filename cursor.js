/* Viewfinder cursor — one cursor for every page (home, Full Gallery, Scene).
   Self-contained: it adds its own elements and styles, so a page only needs
   <script src="cursor.js"></script>.
   States: diamond (default) · square frame over any photo · tight spin over links/buttons ·
   shutter squeeze on click · hidden over text fields (the normal text caret shows) ·
   hidden when the mouse leaves the window, the tab is switched, or a touchscreen is used.
   Re-checks what's under it while you scroll or while things move under a still mouse
   (spiral, marquees, lightbox opening), so its state is never stale.
   macOS puts its own arrow back whenever the mouse has been outside the page, and Chrome and Safari then believe theirs is still hidden
   and never hide it again. So on the way in, and now and then while the mouse moves, the element under it is given another invisible
   cursor for a moment: a changed cursor is one the browser has to set again.
   Touch-only devices and reduced-motion users keep their normal cursor. */
/* Photos and films can be opened and enjoyed as usual, but not saved with a right click, a drag to the desktop or a long press. Links, text and everything else keep their normal menus. */
(function () {
  "use strict";
  var P = "img, canvas, video, picture, .print, [data-gi], .sg-card, .mg-card, .sc-item, .lb-fig, .lp", hit = function (e) { return e.target && e.target.closest && e.target.closest(P); };
  document.addEventListener("contextmenu", function (e) { if (hit(e)) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if (hit(e)) e.preventDefault(); });
  var st = document.createElement("style"); st.textContent = "img,canvas,video,[data-gi]{-webkit-touch-callout:none;-webkit-user-drag:none}"; document.head.appendChild(st);
})();
(function () {
  "use strict";
  if (window.__vfCursor || window.__vfLoaded) return;
  window.__vfLoaded = true;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduce) return;          /* normal system cursor (and any page fallback) stays */
  window.__vfCursor = true;             /* tells app.js not to start its older cursor */

  var PHOTO = "button[data-gi], .sg-card, .mg-card, .sc-item, .lb-fig .print, .ct-vf";
  var LINK = "a[href], button, [role=button], label, select, summary, input[type=checkbox], input[type=radio], input[type=range], input[type=submit], input[type=button]";
  var TEXT = "input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=button]), textarea, [contenteditable=''], [contenteditable=true]";

  var css = [
    "html.vf-on, html.vf-on * { cursor: none !important; }",
    "html.vf-on input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=button]), html.vf-on textarea, html.vf-on [contenteditable=''], html.vf-on [contenteditable=true] { cursor: text !important; }",
    ".vf-cur { position: fixed; left: 0; top: 0; z-index: 2147483646; width: 0; height: 0; pointer-events: none; color: #fff; mix-blend-mode: difference; opacity: 0; transition: opacity .25s; }",
    ".vf-cur.live { opacity: 1; }",
    ".vf-cur:not(.live) { visibility: hidden; transition: opacity .25s, visibility 0s .25s; }",
    ".vf-cur.mv { mix-blend-mode: normal; }",   /* while the page scrolls: blending would redraw the whole screen every frame */
    ".vf-cur.txt, .vf-dot.txt { opacity: 0 !important; }",
    ".vf-box { position: absolute; left: -44px; top: -44px; width: 88px; height: 88px; --rot: 45deg; --sc: .36; transform: rotate(var(--rot)) scale(calc(var(--sc) * var(--pr, 1))); transition: transform .6s cubic-bezier(.16,1,.3,1); }",
    ".vf-box b { position: absolute; width: 20px; height: 20px; border: 0 solid currentColor; }",
    ".vf-box b:nth-child(1) { left: 0; top: 0; border-width: 3px 0 0 3px; }",
    ".vf-box b:nth-child(2) { right: 0; top: 0; border-width: 3px 3px 0 0; }",
    ".vf-box b:nth-child(3) { left: 0; bottom: 0; border-width: 0 0 3px 3px; }",
    ".vf-box b:nth-child(4) { right: 0; bottom: 0; border-width: 0 3px 3px 0; }",
    ".vf-cur.on .vf-box { --rot: 0deg; --sc: .66; }",
    ".vf-cur.lk .vf-box { --rot: 135deg; --sc: .24; }",
    ".vf-cur.dn .vf-box { --pr: .78; transition-duration: .18s; }",
    ".vf-dot { position: fixed; left: -3px; top: -3px; z-index: 2147483647; width: 6px; height: 6px; border-radius: 50%; background: var(--accent, #d0702e); pointer-events: none; opacity: 0; transition: opacity .25s; }",
    ".vf-dot.live { opacity: 1; }",
    ".vf-dot::after { content: ''; position: absolute; inset: -5px; border: 1px solid var(--accent, #d0702e); border-radius: 50%; transform: scale(0); opacity: 0; transition: transform .5s cubic-bezier(.16,1,.3,1), opacity .3s; }",
    ".vf-dot.on::after { transform: scale(1); opacity: 1; }",
    "@media (hover: none), (pointer: coarse) { .vf-cur, .vf-dot { display: none; } }"
  ].join("\n");

  var root = document.documentElement, cur, dot, live = false, mode = "", x = -100, y = -100, fx = -100, fy = -100, raf = 0, last = 0, poll = 0, mvT = 0, moved = 0, away = 0, due = [], held = null, next = 0;
  var CLEAR = "url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAEklEQVR42mNgGAWjYBSMAggAAAQQAAGvRYgsAAAAAElFTkSuQmCC) 0 0, none";

  /* hide the system arrow again: see the top of this file */
  function drop() { if (!held) return; held.el.style.removeProperty("cursor"); if (held.was) held.el.style.setProperty("cursor", held.was); if (!held.el.getAttribute("style")) held.el.removeAttribute("style"); held = null; }
  function again() { var t = performance.now(); due = [0, t + 90, t + 300, t + 800]; }
  function rehide(el, t) {
    if (held) { drop(); return; }
    if (t > next) { due.push(t); }
    if (!due.length || t < due[0] || !el || !el.style || mode === "txt") return;
    due.shift(); next = t + 2500; held = { el: el, was: el.style.cursor }; el.style.setProperty("cursor", CLEAR, "important");
  }

  function build() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    cur = document.createElement("div"); cur.className = "vf-cur"; cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<span class="vf-box"><b></b><b></b><b></b><b></b></span>';
    dot = document.createElement("div"); dot.className = "vf-dot"; dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(cur); document.body.appendChild(dot);
  }
  function classify(el) {
    if (!el || el.nodeType !== 1 || !el.closest) return "";
    if (el.closest(TEXT)) return "txt";
    if (el.closest(PHOTO)) return "on";
    if (el.closest(LINK)) return "lk";
    return "";
  }
  function setMode(m) {
    if (m === mode) return; mode = m;
    cur.classList.toggle("on", m === "on"); cur.classList.toggle("lk", m === "lk"); cur.classList.toggle("txt", m === "txt");
    dot.classList.toggle("on", m === "on"); dot.classList.toggle("txt", m === "txt");
  }
  function recheck() {
    if (!live) return;
    if (performance.now() - moved > 350 && !root.matches(":hover")) { if (++away > 1) { hide(); return; } } else away = 0;     /* a very quick exit does not always say goodbye */
    if (held && performance.now() - moved > 120) drop();
    setMode(classify(document.elementFromPoint(x, y)));
  }
  function show() {
    if (live) return; live = true; away = 0; fx = x; fy = y; again();
    root.classList.add("vf-on"); cur.classList.add("live"); dot.classList.add("live");
    clearInterval(poll); poll = setInterval(recheck, 200);   /* things move under a still mouse */
  }
  function hide() {
    drop(); if (!live) return; live = false;
    cur.classList.remove("live", "dn"); dot.classList.remove("live"); clearInterval(poll);
  }
  function loop(t) {
    var dt = Math.min(0.05, Math.max(0.001, ((t - (last || t - 16)) / 1000))); last = t;
    var k = 1 - Math.exp(-dt * 16);
    fx += (x - fx) * k; fy += (y - fy) * k;
    cur.style.transform = "translate3d(" + fx.toFixed(1) + "px," + fy.toFixed(1) + "px,0)";
    if (Math.abs(x - fx) + Math.abs(y - fy) > 0.15) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  function init() {
    build();
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") { hide(); root.classList.remove("vf-on"); return; }
      x = e.clientX; y = e.clientY; moved = performance.now(); show();
      dot.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      setMode(classify(e.target)); rehide(e.target, moved); kick();
    }, { passive: true });
    window.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") { hide(); root.classList.remove("vf-on"); } else cur.classList.add("dn"); }, { passive: true });
    ["pointerup", "pointercancel", "dragend", "contextmenu", "blur"].forEach(function (ev) { window.addEventListener(ev, function () { cur.classList.remove("dn"); }); });
    window.addEventListener("click", function () { requestAnimationFrame(recheck); setTimeout(recheck, 400); }, true);
    window.addEventListener("keyup", function () { requestAnimationFrame(recheck); });
    window.addEventListener("scroll", function () { if (!live) return; if (!mvT) cur.classList.add("mv"); clearTimeout(mvT); mvT = setTimeout(function () { mvT = 0; cur.classList.remove("mv"); }, 180); requestAnimationFrame(recheck); }, { passive: true, capture: true });
    window.addEventListener("wheel", function () { if (live) requestAnimationFrame(recheck); }, { passive: true });
    document.addEventListener("mouseout", function (e) { if (!e.relatedTarget) hide(); });
    root.addEventListener("pointerleave", hide); root.addEventListener("mouseleave", hide);
    root.addEventListener("mouseenter", again); window.addEventListener("focus", again); window.addEventListener("pageshow", again);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", function () { if (document.hidden) hide(); });
  }
  if (document.body) init(); else document.addEventListener("DOMContentLoaded", init);
})();
