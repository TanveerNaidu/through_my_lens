/* Through My Lens — "Light" layer. Sits on top of trial4.js and adds three things:
   1. film strips develop from negative to print the first time you reach them
   2. colour, brightness, place (#spectrum): every photo as a small print; scrolling turns them from a colour wheel into a histogram, then a map
   3. the photo viewer: swipe between photos on phones, a loupe to look closer (click, or hold on phones)
   Only the second one follows the scroll, and only while it is on screen. */
(function () {
  "use strict";
  var T = window.TML_HOME; if (!T) return;
  var ALL = T.ALL, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width:860px) and (max-aspect-ratio:3/2),(max-width:1100px) and (orientation:portrait) and (pointer:coarse)"), root = document.documentElement;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* sampled from the photos themselves: [its strongest colour, overall brightness 0-1, where that colour sits on the colour wheel in degrees, what you would call it,
     and the five colours it is made of with how much of each]. A photo that isn't listed shows as grey until it is added here. */
  var LIGHT = {
    "sa-tower.jpg": ["#4e8695", 0.61, 216, "teal", "0b3841 22 386c76 7 5893a2 22 82aeb9 25 b2c7cc 23"],
    "sa-jacaranda.jpg": ["#71493b", 0.38, 40, "red", "150a07 18 3c261f 28 60443c 28 85685f 20 c1a69a 6"],
    "sa-sandton.jpg": ["#518b93", 0.48, 207, "teal", "091e1e 25 153d3a 23 40695f 18 74a8ad 15 acced2 19"],
    "sa-glass.jpg": ["#4e8893", 0.48, 211, "teal", "091313 29 234041 21 4e7572 17 78a7a9 18 c8e4e4 16"],
    "sa-madiba.jpg": ["#4ec6d4", 0.56, 206, "teal", "161711 24 45352d 19 906f52 10 78c9cf 29 ede0c6 18"],
    "sa-fourways.jpg": ["#eec2ba", 0.49, 30, "pink", "08111f 28 202b37 20 676b72 11 b19c9f 19 e8c0bb 22"],
    "ct-waterfront.jpg": ["#588b82", 0.62, 183, "teal", "15312b 14 38544a 18 4f786e 19 6d9990 16 bfe1d2 34"],
    "ct-wave.jpg": ["#618aa7", 0.76, 240, "blue", "315666 14 69838e 14 a6aba5 12 b9d8e3 29 e6e5d0 30"],
    "ct-promenade.jpg": ["#385e71", 0.41, 230, "blue", "032029 25 163842 20 3c5655 19 5f6c62 18 77919a 19"],
    "ct-cableway.jpg": ["#0c5283", 0.46, 246, "blue", "15313f 29 1a5785 17 525950 27 838276 24 d3d8db 3"],
    "ct-fog.jpg": ["#55b0aa", 0.55, 190, "teal", "083332 20 24524e 17 487c74 16 4f9e97 19 62bdb6 28"],
    "ct-sunrise.jpg": ["#d06961", 0.44, 26, "red", "0d0e0f 13 3c3640 17 366072 41 7b4953 17 d47d70 13"],
    "ct-aerial.jpg": ["#427e8f", 0.53, 217, "teal", "04242d 18 1c454a 24 537277 25 80acb8 18 d2e7ee 15"],
    "ct-lions.jpg": ["#897248", 0.64, 82, "gold", "343a14 24 5a4c1a 14 926e43 4 c3b69f 14 d7c4a9 44"],
    "ct-shore.jpg": ["#3a6551", 0.55, 162, "green", "121515 14 3f4f44 23 6c7164 21 99998c 20 c7c5bc 22"],
    "ind-gate-1200.jpg": ["#977a54", 0.57, 74, "gold", "0a1810 25 2f392a 14 68614d 13 a4947c 11 ddebe0 37"],
    "ind-minaret.jpg": ["#8b3720", 0.39, 36, "red", "0a1607 41 1d3024 23 6c351d 8 9f835d 9 c5d8c2 19"],
    "ind-charminar.jpg": ["#c2a47c", 0.72, 75, "gold", "1b1c0c 8 5c462b 13 8c6a45 22 c29c6e 8 fef0c9 49"],
    "ind-secretariat.jpg": ["#d7c292", 0.61, 87, "gold", "1c1c12 12 3b3825 20 666042 13 c5b281 20 e1cb9c 36"],
    "ind-bazaar.jpg": ["#926e44", 0.49, 70, "gold", "171908 26 453822 24 785e3d 17 af8f65 13 f2e8d0 20"],
    "ind-pigeons.jpg": ["#4b4b4b", 0.41, 90, "grey", "191919 23 353535 29 565656 21 7f7f7f 20 b1b1b1 7"],
    "kas-peaks.jpg": ["#3b5c81", 0.60, 252, "blue", "0a2540 5 305274 27 5a7395 35 8a9bb9 15 f1f1ed 19"],
    "kas-summit.jpg": ["#7195af", 0.75, 241, "blue", "4d748e 12 6e90a8 15 8cabc2 22 aac5d9 24 c8dceb 27"],
    "kas-road-1200.jpg": ["#263e2d", 0.71, 153, "green", "243c2b 16 546558 14 829695 16 c0d2d8 23 e4eef1 31"],
    "kas-lake.jpg": ["#bfbab7", 0.79, 359, "grey", "443338 4 776d6e 8 a59f9c 28 cfccc7 21 e4e3de 39"],
    "nat-waterfall.jpg": ["#788389", 0.60, 233, "grey", "272b2d 18 475156 22 72838c 15 a0b2ba 24 d1dadf 21"],
    "nat-mist.jpg": ["#758078", 0.59, 164, "grey", "14231e 28 30443d 14 697b6f 9 a9afa3 16 e3e4de 32"],
    "nat-clouds.jpg": ["#71706c", 0.54, 74, "grey", "090b0c 10 313636 26 626361 14 9e9893 24 c5bcb2 26"],
    "nat-terraces.jpg": ["#214851", 0.59, 213, "teal", "18373c 21 475b51 26 77826f 20 9fb0ac 16 f8fcfd 18"],
    "nat-dragonfly.jpg": ["#4e7526", 0.41, 132, "green", "0f2f15 28 1d451a 31 3d6121 19 69842b 14 a8b467 8"],
    "nat-sunset-1400.jpg": ["#df8d44", 0.52, 59, "orange", "283425 19 514630 27 8f5834 12 c67840 24 ec9d4e 18"],
    "str-911.jpg": ["#132d1a", 0.38, 150, "green", "021808 27 132d1d 31 444c38 18 8b8b6b 15 d6d3b1 9"],
    "mc-gwagon-1200.jpg": ["#3c4139", 0.37, 175, "grey", "0d1712 42 393832 27 686659 17 969a8b 7 c4c8b8 7"],
    "mc-heli-1200.jpg": ["#bdaf92", 0.68, 86, "gold", "130e05 15 423423 14 87785c 6 cfc3a5 21 eae0c8 45"],
    "mc-tracker-1200.jpg": ["#555555", 0.45, 90, "grey", "030303 16 1d1d1d 21 3f3f3f 18 878787 18 b1b1b1 28"],
    "work-seagull.jpg": ["#0b4561", 0.32, 237, "blue", "0d1e2a 24 0b2a3d 15 083c57 30 104965 31 a1acaa 0"],
    "work-sunset.jpg": ["#c97847", 0.40, 50, "orange", "0c0809 12 262727 28 3c4d58 28 6c696d 19 c79979 13"],
    "work-plane.jpg": ["#1b5e72", 0.50, 222, "teal", "075164 18 286679 58 4a7782 12 6f8f8f 8 9dafa3 5"],
    "work-excavator.jpg": ["#662816", 0.26, 37, "red", "0b0305 21 1e0e0d 20 421a10 25 5e2717 24 793a22 10"],
    "work-plant.jpg": ["#4f5217", 0.37, 112, "green", "15120f 28 30281d 24 4e432a 16 6f634b 14 908a7d 19"],
    "mo-ship-1400.jpg": ["#838b8a", 0.63, 135, "grey", "0a1619 22 303c38 8 677577 13 a0adaf 16 e4e2de 40"]
  };
  var info = function (p) { return LIGHT[T.bs(p.src)] || ["#8a857c", 0.5, 0, "grey", "8a857c 100"]; };

  /* ---------- 1. film strips develop ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    root.classList.add("neg");
    var dev = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("dev"); dev.unobserve(e.target); } }); }, { threshold: 0.4 });
    $$(".ch-strip").forEach(function (s) { dev.observe(s); });
  }

  /* ---------- 2. colour, brightness, place ---------- */
  var sec = $("#spectrum"), pin = sec && $(".lt-pin", sec);
  if (pin) (function () {
    var bn = 14, N = ALL.length, W = 0, H = 0, B = 96, P = [], ps = -1, raf = 0, hov = -1, act = -1, mode = 0, shown = "", sharp = 0, pick = 0;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, out = function (t) { return 1 - Math.pow(1 - t, 3); }, c01 = function (v) { return clamp(v, 0, 1); }, mix = function (a, b, t) { return a + (b - a) * t; };
    var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
    var thumb = function (p) { return window.TML_THUMB ? TML_THUMB(p.src) : p.src; }, ar = function (p) { return T.AR[T.bs(p.src)] || (window.TML_AR && TML_AR(p.src)) || 1.5; };

    /* where each chapter was photographed; a chapter that isn't one place goes in the list beside the map */
    var GEO = { johannesburg: [-26.2, 28.0, "26.2°S 28.0°E"], capetown: [-33.9, 18.4, "33.9°S 18.4°E"], india: [17.4, 78.5, "17.4°N 78.5°E"], kashmir: [34.1, 74.8, "34.1°N 74.8°E"] };
    var ids = []; ALL.forEach(function (p) { if (ids.indexOf(p.chId) < 0) ids.push(p.chId); });
    var on = ids.filter(function (k) { return GEO[k]; }), off = ids.filter(function (k) { return !GEO[k]; });
    var of = function (k) { return ALL.filter(function (p) { return p.chId === k; }); };

    /* land from 110°W to 180°E and 62.5°N to 55°S as dots 2.5° apart (Natural Earth, public domain): one row of bits per line of latitude */
    var LAND = "ff1440e00001f7ffffffffffffffe0 fe03a0000001f0ffffffffffffc600 fe03f0000030e7fffffffffff01c00 fff7f800007007ffffffffffe01800 fff7fc00005bfffffffffffffc1000 ffffc4000007fffffffffffffc0000 ffff6200001ffffffffffffff40000 fffff000000fbf3e7fffffffe40000 ffff0000007c4f073fffffff8c0000 fffe000000780dff3ffffff7080000 fffc0000007025ff3ffffff1080000 fffc0000003f825ffffffff1700000 fff00000007fc43ffffffff8000000 ffb00000007fffff7ffffff8000000 fc10000001ffffdf3ffffff8000000 7800000001ffffdfa1fffff0000000 3808000003ffffeff0ffffc0000000 3cc6000003ffffe7f03e3e80000000 0f80000003fffff7e03c3e00000000 01e0000003fffffb80380f00000000 0020000003fffffc00380f02000000 0023f00001ffffff80100200000000 0007f80001ffffff00080806000000 0003ff000051ffff00001430000000 0007ff000000fffe00000c70000000 000fff000000fffc00000ce8000000 0007ffe00000fff800000668180000 000ffffc00007ff00000020c1e0000 0007fffe00003ff0000001c00e0000 0007fffc00003ff000000008008000 0003fff800003ff800000000640000 0003fff800007ff980000003e60000 0000fff800007ff300000007f60000 0000fff000003fc30000000fff0000 0000fff000003fe30000003fff8000 0000ff8000003fc20000003fffc000 0000ff8000001fc00000003fffc000 0000ff0000001f800000001fffc000 0000ff0000000f000000001e3f8000 0000f80000000000000000101f8000 0001fc000000000000000000070020 0001f0000000000000000000000020 0001e0000000000000000000010040 0001c0000000000000000000000180 0001c0000000000000000000000000 000380000000000000000000000000 000180000000000000000000000000 0000c0000000000000000000000000".split(" ").map(function (r) { return r.replace(/./g, function (h) { return ("000" + parseInt(h, 16).toString(2)).slice(-4); }); });

    /* the three orders. Colour: by the name you would give it, round the wheel from pink to blue. Nothing here is purple, so the greys close the circle */
    var idx = ALL.map(function (_, i) { return i; });
    var FAM = ["pink", "red", "orange", "gold", "green", "teal", "blue", "grey"], many = {}; ALL.forEach(function (p) { var f = info(p)[3]; many[f] = (many[f] || 0) + 1; });
    var ORD = [
      idx.slice().sort(function (a, b) { var A = info(ALL[a]), Z = info(ALL[b]), fa = FAM.indexOf(A[3]), fb = FAM.indexOf(Z[3]); return fa - fb || (A[3] === "grey" ? A[1] - Z[1] : A[2] - Z[2]); }),
      idx.slice().sort(function (a, b) { return info(ALL[a])[1] - info(ALL[b])[1]; }),
      [].concat.apply([], on.concat(off).map(function (k) { return of(k).map(function (p) { return p.gi; }); }))
    ];
    var RANK = ORD.map(function (o) { var r = []; o.forEach(function (g, i) { r[g] = i; }); return r; });
    var start = Math.max(0, ORD[0].findIndex(function (g) { return T.bs(ALL[g].src) === "nat-sunset-1400.jpg"; }));

    /* parts */
    var glow = el("div", "lt-glow"), NS = "http://www.w3.org/2000/svg", map = document.createElementNS(NS, "svg"), mapR = document.createElementNS(NS, "svg"), ax = el("div", "lt-ax", "<u></u><i></i><span>Shadows</span><span>Highlights</span>"), needle = $("i", ax);
    map.setAttribute("class", "lt-map"); mapR.setAttribute("class", "lt-map"); var ring = document.createElementNS(NS, "svg"), pal = el("div", "lt-pal", "<i></i><i></i><i></i><i></i><i></i>"), bars = $$("i", pal), pop = null; ring.setAttribute("class", "lt-ring");
    [glow, map, mapR, ring, ax, pal].forEach(function (e) { e.setAttribute("aria-hidden", "true"); pin.appendChild(e); });
    var small = phone.matches, KEYS = Object.keys(LIGHT);
    var tiles = ALL.map(function (p) { var b = el("button", "lt-i"); b.type = "button"; b.tabIndex = -1; b.dataset.gi = p.gi; b.setAttribute("aria-label", "Open photo: " + p.t); b.style.setProperty("--c", info(p)[0]); var si = small ? KEYS.indexOf(T.bs(p.src)) : -1;   /* phones: all the small prints are one picture (lt-prints.webp, 7 across, same order as LIGHT); a photo that isn't on it uses its own */
      b.innerHTML = si < 0 ? '<img alt="" decoding="async" draggable="false" />' : '<i class="lt-s" style="background-position:' + (si % 7) / 6 * 100 + "% " + Math.floor(si / 7) / 5 * 100 + '%"></i>'; pin.appendChild(b); return b; });
    var mid = el("button", "print lt-mid", '<img alt="" decoding="async" draggable="false" class="ld" />'), im = $("img", mid); mid.type = "button"; pin.appendChild(mid);
    var pls = on.concat(off).map(function (k) { var ph = of(k), d = el("div", "lt-pl", "<b></b><span></span>"); d.firstChild.textContent = ph[0].ch; if (!GEO[k]) d.classList.add("nofix"); d.lastChild.textContent = GEO[k] ? GEO[k][2] : ph.length + " frames"; d.dataset.k = k; d.setAttribute("aria-hidden", "true"); pin.appendChild(d); return d; });
    pin.appendChild($(".lt-foot", pin));
    var tabs = $$("[data-by]", sec), cap = { t: $("#ltT"), p: $("#ltP"), x: $("#ltX") }, wheel = {}, hist = {}, route = null, routeL = 1;

    var size = function () {
      RR = null; W = pin.clientWidth; H = pin.clientHeight; if (!W) return; B = tiles[0].offsetWidth;
      var mob = phone.matches && H > W, low = H < 560, edge = parseFloat(getComputedStyle($(".lt-foot", pin)).left) || 16, y0 = mob ? 62 : 74, y1 = H - (mob ? 128 : low ? 74 : clamp(H * 0.15, 106, 140)), cx = W / 2, cy = (y0 + y1) / 2, i, g;
      P = [[], [], []];
      /* 1. wheel: two rings, so neighbours in colour sit side by side */
      var R = Math.min((y1 - y0) / 2, W / 2 - (mob ? 10 : edge)), step = Math.PI * 2 / N, f = 2 * step / 1.04, s = R * f / (1 + 0.48 * f + 0.5 * f + 1.1 * f), r1 = R - s * 0.98, r2 = r1 - s * 1.1;
      wheel = { cx: cx, cy: cy, step: step, s: s, r: r2 - s / 2, R: R, up: mob || low ? 9 : 15 };
      ORD[0].forEach(function (g2, j) { P[0][g2] = { a: (j + (N % 2 ? (j === 0 ? 0.3 : j === N - 1 ? -0.3 : 0) : 0)) * step, r: j % 2 ? r2 : r1, s: s }; });
      /* round the outside, the colours themselves: one block for each photo */
      var arc = function (a0, a1, ri, ro) { var q = function (a, r) { return (R + 20 + Math.sin(a) * r).toFixed(1) + " " + (R + 20 - Math.cos(a) * r).toFixed(1); }; return "M" + q(a0, ri) + "L" + q(a0, ro) + "A" + ro + " " + ro + " 0 0 1 " + q(a1, ro) + "L" + q(a1, ri) + "A" + ri + " " + ri + " 0 0 0 " + q(a0, ri) + "Z"; }, bi = R - s * 0.32, D = 2 * R + 40;
      ring.setAttribute("viewBox", "0 0 " + D + " " + D); ring.style.width = ring.style.height = D + "px"; ring.style.left = cx - D / 2 + "px"; ring.style.top = cy - D / 2 + "px";
      ring.innerHTML = ORD[0].map(function (g2, j) { return '<path fill="' + info(ALL[g2])[0] + '" d="' + arc((j - 0.5) * step, (j + 0.505) * step, bi, R) + '"/>'; }).join("") + '<path class="on" d="' + arc(-0.5 * step, 0.5 * step, bi - 1, R + Math.min(14, s * 0.26)) + '"/>'; pop = ring.lastChild;
      /* 2. histogram: one column per step of brightness, exactly like the one on the back of the camera */
      var nb = bn = mob ? 9 : 14, lo = 0.25, hi = 0.8, bins = []; for (i = 0; i < nb; i++) bins.push([]);
      ORD[1].forEach(function (g2) { bins[clamp(Math.floor((info(ALL[g2])[1] - lo) / (hi - lo) * nb), 0, nb - 1)].push(g2); });
      var m = Math.max.apply(0, bins.map(function (b) { return b.length; })), hs = Math.min((W - 2 * edge) / nb, (y1 - y0 - 44) / m, mob ? 60 : 118), hx = (W - hs * nb) / 2, hb = Math.min(y1 - 34, cy + m * hs / 2 + 10);
      hist = { x: hx, w: hs * nb, y: hb }; bins.forEach(function (b, c) { b.forEach(function (g2, k) { P[1][g2] = { x: hx + (c + 0.5) * hs, y: hb - 10 - (k + 0.5) * hs, s: hs * 0.94, c: c }; }); });
      ax.style.width = hist.w + "px"; ax.style.transform = "translate3d(" + hx + "px," + hb + "px,0)";
      /* 3. map. The four places are pinned to scale; each one's prints sit in open sea or empty land beside its pin, joined by a thin line. The sets with no single place get their own row underneath */
      for (var tight = 0; tight < 2; tight++) {   /* second go, closer together and without the coordinates, only where the first doesn't fit */
      var ts = mob ? clamp(Math.min((W - 32) * 0.094, H * 0.044) * (tight ? 0.86 : 1), 24, 70) : clamp(Math.min(W * 0.052, H * 0.084), 24, 104), u = ts * 1.06, lh = tight ? (mob ? 24 : low ? 22 : 32) : mob ? 40 : low ? 24 : 54, gp = mob ? 16 : low ? 18 : 34, sep = tight ? (mob ? 11 : low ? 7 : 14) : mob ? 20 : low ? 10 : 28;
      var oc = mob ? 3 : 6, ow = mob ? (W - 32) / 3 : 0, oq = mob ? Math.min(ts, (ow - 12) / 3 / 1.06) : ts * 0.84, ou = oq * 1.06, olh = mob ? 25 : low ? 22 : 34, oh = olh + ou * (mob ? 2 : 1), oy = y1 - oh, x0 = mob ? 16 : edge;
      var my = oy - (tight ? (mob ? 14 : 16) : mob ? 26 : low ? 14 : 44), mt = y0 + (mob || low ? 4 : 14), pin0 = mt + lh + ts * 0.5, mh = my - pin0 - ts * (mob ? 1.5 : 0.9), mw = Math.min(mh * 0.93, W * (mob ? 0.66 : 0.4)), mx0 = mob ? W * 0.16 : W * 0.5 - mw * 0.62 - ts * 0.4;
      var Y = function (lat) { return pin0 + (34.1 - lat) / 68 * mh; }, X = function (lon) { return mx0 + (lon - 18.4) / 60.1 * mw; }, pts = {}, box = {};
      var lab = function (k, x, y) { pls[on.concat(off).indexOf(k)].style.transform = "translate3d(" + x.toFixed(0) + "px," + y.toFixed(0) + "px,0)"; };
      on.forEach(function (k) {
        var n = of(k).length, c = k === "kashmir" ? 4 : k === "capetown" ? (mob ? 5 : 3) : k === "johannesburg" ? 6 : low && !mob ? 6 : 3, w = Math.min(c, n) * u, h = lh + Math.ceil(n / c) * u, x = X(GEO[k][1]), y = Y(GEO[k][0]); pts[k] = [x, y];
        var left = mob ? k === "kashmir" : k === "capetown";
        box[k] = { c: c, w: w, h: h, x: left ? x - gp - w : mob && k === "india" ? Math.min(x - ts, W - 16 - w) : mob && k === "capetown" ? X(28) + gp : Math.min(x + gp + (k === "johannesburg" ? ts * 0.5 : 0), W - x0 - w), y: mob && k === "india" ? y + 14 : y - lh - (h - lh) / 2 };
      });
      /* whatever shares a side is spaced out evenly, top to bottom, and stays between the menu and the row underneath */
      var col = ["kashmir", "india", "johannesburg", "capetown"].filter(function (k) { return box[k] && (mob || k !== "capetown"); }), lowY = mt; col.forEach(function (k) { var b = box[k]; b.y = Math.max(b.y, lowY); lowY = b.y + b.h + (mob && k === "kashmir" ? -99 : sep); });
      var top = my; col.slice().reverse().forEach(function (k) { var b = box[k]; b.y = Math.min(b.y, top - b.h); top = b.y - sep; });
      if (!col.length || (box[col[0]].y >= mt - (mob || low ? 1 : 16) && (!mob || !box.india || box.india.y > pts.india[1] + 9))) break; }
      pin.classList.toggle("tight", tight > 0);
      if (box.capetown && !mob) box.capetown.y = Math.min(box.capetown.y, my - box.capetown.h);
      var lead = "", keep = [];
      on.forEach(function (k) {
        var b = box[k], q = pts[k], tx = clamp(q[0], b.x, b.x + b.w), ty = clamp(q[1], b.y + lh, b.y + b.h); lab(k, b.x + 1, b.y); keep.push(b);
        of(k).forEach(function (p, n) { P[2][p.gi] = { x: b.x + (n % b.c + 0.5) * u, y: b.y + lh + (Math.floor(n / b.c) + 0.5) * u, s: ts }; });
        if (!(mob && k === "india")) lead += "M" + q[0].toFixed(1) + " " + q[1].toFixed(1) + "L" + tx.toFixed(1) + " " + ty.toFixed(1);
      });
      var tot = 0, wid = off.map(function (k) { var w = Math.min(oc, of(k).length) * ou; tot += w; return w; }), gap = off.length > 1 ? (W - 2 * x0 - tot) / (off.length - 1) : 0, ox = x0;
      off.forEach(function (k, n) { if (mob) ox = x0 + n * ow; lab(k, ox + 1, oy); of(k).forEach(function (p, z) { P[2][p.gi] = { x: ox + (z % oc + 0.5) * ou, y: oy + olh + (Math.floor(z / oc) + 0.5) * ou, s: oq }; }); ox += wid[n] + gap; });
      map.setAttribute("viewBox", "0 0 " + W + " " + H); mapR.setAttribute("viewBox", "0 0 " + W + " " + H); var o = on.map(function (k) { return pts[k]; }), d = ""; o.forEach(function (q, n) { if (!n) { d = "M" + q[0] + " " + q[1]; return; } var z = o[n - 1], L = Math.hypot(q[0] - z[0], q[1] - z[1]) * (n === 2 ? 0.27 : 0.14); d += " Q" + ((z[0] + q[0]) / 2 - L) + " " + ((z[1] + q[1]) / 2 - L) + " " + q[0] + " " + q[1]; });
      /* land, leaving clear space around every set of prints */
      var dots = "", cl = mob || low ? 9 : 16; LAND.forEach(function (r, n) { var py = Y(62.5 - n * 2.5); if (py < 48 || py > my + 6) return; for (var c = 0; c < 117; c++) if (r[c] === "1") { var px = X(-110 + c * 2.5); if (px < 4 || px > W - 4) continue; if (keep.some(function (b) { return px > b.x - cl && px < b.x + b.w + cl && py > b.y - cl && py < b.y + b.h + cl; })) continue; dots += "M" + px.toFixed(1) + " " + py.toFixed(1) + "h0"; } });
      var yq = Y(0);
      map.innerHTML = '<defs><linearGradient id="ltF" gradientUnits="userSpaceOnUse" x1="0" x2="' + W + '" y1="0" y2="0"><stop offset="0" stop-color="var(--ink)" stop-opacity="' + (mob ? 0.7 : 0) + '"/><stop offset=".2" stop-color="var(--ink)"/><stop offset=".8" stop-color="var(--ink)"/><stop offset="1" stop-color="var(--ink)" stop-opacity="' + (mob ? 0.7 : 0) + '"/></linearGradient></defs><path class="d" d="' + dots + '" stroke-width="' + (mw / 60.1 * 1.05).toFixed(1) + '"/><path class="ld" d="' + lead + '"/>';
      mapR.innerHTML = '<path class="r" d="' + d + '"/>' + o.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (mob || low ? 4 : 6) + '"/>'; }).join("");
      route = $(".r", mapR); routeL = route ? route.getTotalLength() : 1; if (route) route.style.strokeDasharray = routeL;
      ps = -1; shown = ""; req();
    };

    /* caption, tabs, centre photo */
    var caption = function (g, m) {
      var key = g + "/" + m; if (key === shown) return; shown = key; var p = ALL[g], f = info(p);
      cap.t.textContent = p.t; cap.p.textContent = p.ch; cap.x.textContent = m === 0 ? f[3].charAt(0).toUpperCase() + f[3].slice(1) + ", " + many[f[3]] + " of " + N : m === 1 ? Math.round(f[1] * 100) + "% bright" : GEO[p.chId] ? GEO[p.chId][2] : ""; cap.x.style.visibility = cap.x.textContent ? "" : "hidden"; [glow, cap.x].forEach(function (e) { e.style.setProperty("--now", f[0]); });
      if (m === 0) { mid.dataset.gi = g; mid.setAttribute("aria-label", "Open photo: " + p.t); mid.style.setProperty("--ar", ar(p)); var ph = Math.min(wheel.r * 1.3, wheel.r * 1.5 / ar(p)); mid.style.setProperty("--ph", ph.toFixed(0) + "px"); pop.setAttribute("transform", "rotate(" + (RANK[0][g] * 360 / N) + " " + (wheel.R + 20) + " " + (wheel.R + 20) + ")"); pop.setAttribute("fill", f[0]);
        pal.style.width = (ph * ar(p) + 12).toFixed(0) + "px"; pal.style.top = (wheel.cy - wheel.up + ph / 2 + wheel.up * 1.05).toFixed(0) + "px"; f[4].split(" ").forEach(function (v, n) { if (n % 2) bars[n >> 1].style.flexGrow = v; else bars[n >> 1].style.backgroundColor = "#" + v; }); im.style.backgroundColor = f[0]; im.removeAttribute("srcset"); im.src = thumb(p); im.alt = p.alt || p.t;
        clearTimeout(sharp); sharp = setTimeout(function () { var ss = T.ssOf(p.src); if (!ss || +mid.dataset.gi !== g) return; var q = new Image(); q.sizes = "30vw"; q.srcset = ss; q.onload = function () { if (+mid.dataset.gi === g) { im.sizes = "30vw"; im.srcset = ss; } }; }, 260); }
    };
    var setMode = function (m) { if (m === mode && sec.dataset.m === String(m)) return; mode = m; sec.dataset.m = m; tabs.forEach(function (b, i) { b.setAttribute("aria-pressed", i === m); }); };

    /* one frame. p: 0 to 1 through the section; e: the opening, as it arrives */
    var draw = function (p, e) {
      var t1 = c01((p - 0.3) / 0.13), t2 = c01((p - 0.63) / 0.13), spin = -(start * wheel.step) - c01(p / 0.36) * Math.PI * 1.35, m = p < 0.365 ? 0 : p < 0.695 ? 1 : 2;
      setMode(m);
      if (m === 0) act = ORD[0][((Math.round(-spin / wheel.step) % N) + N) % N]; else if (m === 1) act = ORD[1][clamp(Math.floor(c01((p - 0.4) / 0.24) * N), 0, N - 1)]; else act = ORD[2][clamp(Math.floor(c01((p - 0.75) / 0.23) * N), 0, N - 1)];
      if (hov >= 0) act = hov; act = ALL[act].gi;
      if (e > 0.02) caption(act, m);
      for (var g = 0; g < N; g++) {
        var w = P[0][g], h = P[1][g], q = P[2][g], a = w.a + spin, eo = out(c01(e * 1.6 - RANK[0][g] / N * 0.6)), r = w.r * (0.12 + 0.88 * eo), x = wheel.cx + Math.sin(a) * r, y = wheel.cy - Math.cos(a) * r, s = w.s * (0.3 + 0.7 * eo), ro = a * 180 / Math.PI; ro = ((ro + 180) % 360 + 360) % 360 - 180;
        if (t1 > 0) { var k = ease(c01(t1 * 1.55 - RANK[1][g] / N * 0.55)); x = mix(x, h.x, k); y = mix(y, h.y, k); s = mix(s, h.s, k); ro *= 1 - k; }
        if (t2 > 0) { var k2 = ease(c01(t2 * 1.55 - RANK[2][g] / N * 0.55)); x = mix(x, q.x, k2); y = mix(y, q.y, k2); s = mix(s, q.s, k2); }
        var up = g === act ? 1 : 0, u = tiles[g]._u = (tiles[g]._u || 0) + (up - (tiles[g]._u || 0)) * (reduce ? 1 : 0.24); if (Math.abs(up - u) > 0.01) more = true;
        s *= 1 + u * [0.24, 0.5, 0.3][m]; if (m === 0 && u > 0 && t1 === 0) { x += Math.sin(a) * u * w.s * 0.1; y -= Math.cos(a) * u * w.s * 0.1; }
        tiles[g].style.transform = "translate3d(" + (x - B / 2).toFixed(1) + "px," + (y - B / 2).toFixed(1) + "px,0) rotate(" + ro.toFixed(2) + "deg) scale(" + (s / B).toFixed(4) + ")"; var z = u > 0.04 ? "5" : ""; if (tiles[g]._z !== z) { tiles[g]._z = z; tiles[g].style.zIndex = z; }
        var o = c01(eo * 4).toFixed(2); if (tiles[g]._o !== o) { tiles[g]._o = o; tiles[g].style.opacity = o; }
      }
      var mo = c01(e * 3 - 2) * c01(1 - t1 * 3.2), ms = 0.9 + 0.1 * mo; mid.style.opacity = mo.toFixed(3); mid.style.visibility = mo > 0.01 ? "visible" : "hidden"; mid.style.transform = "translate3d(" + wheel.cx.toFixed(1) + "px," + (wheel.cy - wheel.up).toFixed(1) + "px,0) translate(-50%,-50%) scale(" + ms.toFixed(4) + ")";
      glow.style.opacity = (0.5 * e * (1 - t1)).toFixed(3); 
      /* the colours turn into their photos one after another, round the wheel, never more than two in one frame */
      if (dev < N && e > 0.7) { for (var dn = 0; dn < (reduce ? N : 2) && dev < N && e >= Math.min(1, 0.7 + dev / N * 0.3); dn++) tiles[ORD[0][(start + dev++) % N]].classList.add("dev"); if (dev < N && e >= 1) more = true; }
      pal.style.opacity = mo.toFixed(3); pal.style.transform = "translate3d(" + wheel.cx.toFixed(1) + "px,0,0) translateX(-50%)";
      var ro2 = c01(e * 1.5 - 0.35) * c01(1 - t1 * 3); ring.style.opacity = ro2.toFixed(3); ring.style.visibility = ro2 > 0.01 ? "visible" : "hidden"; ring.style.transform = "rotate(" + (spin * 180 / Math.PI).toFixed(3) + "deg) scale(" + (0.9 + 0.1 * out(c01(e))).toFixed(4) + ")";
      ax.style.opacity = (c01(t1 * 2.4 - 1.4) * c01(1 - t2 * 3)).toFixed(3); needle.style.transform = "translate3d(" + ((P[1][act].c + 0.5) / bn * hist.w).toFixed(1) + "px,0,0)";
      var mp = c01(t2 * 2 - 0.9).toFixed(3); if (map._o !== mp) { map._o = mp; map.style.opacity = mapR.style.opacity = mp; map.style.visibility = mapR.style.visibility = +mp ? "visible" : "hidden"; } pls.forEach(function (d) { d.classList.toggle("on", m === 2 && d.dataset.k === ALL[act].chId); }); if (route) { var ro3 = (routeL * (1 - ease(c01((p - 0.7) / 0.16)))).toFixed(1); if (route._d !== ro3) { route._d = ro3; route.style.strokeDashoffset = ro3; } } pls.forEach(function (d, n) { d.style.opacity = c01(t2 * 3 - 1.9 - n * 0.05).toFixed(3); });
    };
    var RR = null, dev = 0, more = false, seen = false, last = 0;
    var loop = function (t) {
      raf = 0; if (!P[0] || !P[0].length || !seen) return; var r = RR || (RR = sec.getBoundingClientRect()), run = r.height - H, dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; more = false;
      var p = reduce || run < 40 ? [0.12, 0.52, 0.99][pick] : c01(-r.top / run), e = reduce ? 1 : c01((H * 0.82 - r.top) / (H * 0.95));
      if (ps < 0 || phone.matches || reduce) ps = p; else { ps += (p - ps) * (1 - Math.exp(-dt * 9)); if (Math.abs(p - ps) > 0.0003) more = true; else ps = p; }
      draw(ps, e); if (more) req();
    };
    var req = function () { if (!raf) raf = requestAnimationFrame(loop); };

    addEventListener("scroll", function () { if (seen) { RR = sec.getBoundingClientRect(); req(); } }, { passive: true });   /* read here, before anything is written, so the browser never lays out twice in a frame */
    tiles.forEach(function (b, g) { b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hov = g; req(); } }); b.addEventListener("pointerleave", function () { if (hov === g) { hov = -1; req(); } }); });
    tabs.forEach(function (b, i) { b.addEventListener("click", function () { hov = -1; if (reduce) { pick = i; req(); return; } var r = sec.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - H) * [0.14, 0.53, 0.9][i], behavior: "smooth" }); }); });
    mid.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); hov = ORD[0][(RANK[0][act] + d + N) % N]; req(); });
    mid.addEventListener("blur", function () { hov = -1; req(); });
    new ResizeObserver(size).observe(pin);
    /* nothing downloads until the section is close */
    var near = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; near.disconnect(); tiles.forEach(function (b, g) { var i2 = b.firstChild; if (i2.tagName !== "IMG") { i2.style.backgroundImage = "url(lt-prints.webp)"; return; } i2.src = thumb(ALL[g]); if (i2.decode) i2.decode().catch(function () {}); }); }, { rootMargin: "160% 0px" }); near.observe(sec);
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) { RR = null; last = performance.now(); req(); } }, { rootMargin: "10% 0px" }).observe(sec);
  })();

  /* ---------- 3. the viewer ---------- */
  var lb = $("#lb"), fig = $(".lb-fig", lb), pr = $(".lb-fig .print", lb), pic = $("#lbImg");
  if (!lb || !pr) return;
  var lp = document.createElement("div"); lp.className = "lp"; lp.setAttribute("aria-hidden", "true"); lb.appendChild(lp);
  var hint = document.createElement("p"); hint.className = "cap-x lb-hint"; hint.textContent = matchMedia("(hover: hover)").matches ? "Click the photo to look closer" : "Swipe, or hold to zoom"; $("figcaption", fig).appendChild(hint);
  var on = false, Z = 2.6;
  var big = function () { var l = (T.ssOf(ALL[T.cur()].src) || "").split(",").map(function (s) { return s.trim().split(" "); }).filter(function (s) { return s[1]; }), cap2 = phone.matches ? 1700 : 1e9, ok = l.filter(function (s) { return parseInt(s[1], 10) <= cap2; }); return ok.length ? ok[ok.length - 1][0] : ALL[T.cur()].src; };
  var loupe = function (v) { on = v; lp.classList.toggle("on", v); root.classList.toggle("lp-on", v); if (v) { lp.style.backgroundImage = 'url("' + big() + '"), url("' + (pic.currentSrc || pic.src) + '")'; hint.classList.add("gone"); } };
  var place = function (cx, cy, lift) {
    var r = pic.getBoundingClientRect(), x = clamp(cx - r.left, 0, r.width), y = clamp(cy - r.top, 0, r.height), s = lp.offsetWidth / 2, h = lb.getBoundingClientRect();
    lp.style.transform = "translate3d(" + (r.left + x - h.left - s) + "px," + (r.top + y - h.top + lb.scrollTop - s - (lift || 0)) + "px,0)";
    lp.style.backgroundSize = r.width * Z + "px " + r.height * Z + "px"; lp.style.backgroundPosition = (s - x * Z) + "px " + (s - y * Z) + "px";
  };
  document.addEventListener("tml:show", function () { loupe(false); var p = ALL[T.cur()], ch = p.chId; lb.style.setProperty("--glow", info(p)[0]); if (ch) lb.style.setProperty("--accent", "var(--lt-" + ch + ")"); });
  document.addEventListener("tml:close", function () { loupe(false); });
  var touched = 0;
  pr.addEventListener("click", function (e) { if (Date.now() - touched < 800) return; loupe(!on); if (on) place(e.clientX, e.clientY); });
  lb.addEventListener("pointermove", function (e) { if (on && e.pointerType === "mouse") place(e.clientX, e.clientY); });

  var t0 = null, hold = 0;
  var slide = function (x, o, ms) { pr.style.transition = ms ? "transform " + ms + "ms cubic-bezier(.22,1,.36,1),opacity " + ms + "ms" : "none"; pr.style.transform = x ? "translate3d(" + x + "px,0,0)" : ""; pr.style.opacity = o; };
  var end = function () { clearTimeout(hold); if (on) loupe(false); };
  lb.addEventListener("touchstart", function (e) {
    touched = Date.now(); if (e.touches.length > 1 || e.target.closest("button")) { t0 = null; clearTimeout(hold); return; }
    var t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY, dx: 0, dir: "" };
    if (pr.contains(e.target)) hold = setTimeout(function () { if (t0 && !t0.dir) { t0.dir = "loupe"; loupe(true); place(t0.x, t0.y, 90); } }, 260);
  }, { passive: true });
  lb.addEventListener("touchmove", function (e) {
    if (!t0) return; var t = e.touches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y;
    if (t0.dir === "loupe") { e.preventDefault(); place(t.clientX, t.clientY, 90); return; }
    if (!t0.dir && (Math.abs(dx) > 9 || Math.abs(dy) > 9)) { clearTimeout(hold); t0.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y"; }
    if (t0.dir === "x") { e.preventDefault(); t0.dx = dx; slide(dx, 1 - Math.min(0.5, Math.abs(dx) / 500)); }
  }, { passive: false });
  lb.addEventListener("touchend", function () {
    touched = Date.now(); var s = t0; t0 = null; end(); if (!s || s.dir !== "x") return;
    if (Math.abs(s.dx) < 45) { slide(0, 1, 260); return; }
    var d = s.dx < 0 ? 1 : -1; if (reduce) { slide(0, 1); T.show(T.cur() + d); return; }
    slide(-d * innerWidth * 0.7, 0, 170); setTimeout(function () { T.show(T.cur() + d); slide(d * 90, 0); void pr.offsetWidth; slide(0, 1, 380); }, 170);
  });
  lb.addEventListener("touchcancel", function () { t0 = null; end(); slide(0, 1, 200); });
  pr.addEventListener("contextmenu", function (e) { if (Date.now() - touched < 1500) e.preventDefault(); });
})();
