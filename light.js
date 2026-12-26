/* Through My Lens — "Light" layer. Sits on top of trial4.js and adds three things:
   1. film strips develop from negative to print the first time you reach them
   2. colour, brightness, place (#spectrum): every photo as a small print; scrolling turns them from a colour wheel into a histogram, then a map
   3. the photo viewer: swipe between photos on phones, a loupe to look closer (click, or hold on phones)
   Only the second one follows the scroll, and only while it is on screen. */
(function () {
  "use strict";
  var T = window.TML_HOME; if (!T) return;
  var ALL = T.ALL, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 860px)"), root = document.documentElement;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* sampled from the photos themselves: [main colour, overall brightness 0-1, hue, colourfulness]. A photo that isn't listed shows as grey until it is added here. */
  var LIGHT = {
    "sa-tower.jpg": ["#5a95a4", 0.61, 216, 0.065],
    "sa-jacaranda.jpg": ["#4f352d", 0.38, 38, 0.041],
    "sa-sandton.jpg": ["#76adb3", 0.48, 205, 0.057],
    "sa-glass.jpg": ["#7babad", 0.48, 199, 0.050],
    "sa-madiba.jpg": ["#67ccd6", 0.56, 204, 0.092],
    "sa-fourways.jpg": ["#e8c0bb", 0.49, 26, 0.047],
    "ct-waterfront.jpg": ["#bfe1d2", 0.62, 167, 0.041],
    "ct-wave.jpg": ["#b8d9e4", 0.76, 220, 0.038],
    "ct-promenade.jpg": ["#0f323d", 0.41, 221, 0.044],
    "ct-cableway.jpg": ["#115685", 0.46, 246, 0.099],
    "ct-fog.jpg": ["#61bdb7", 0.55, 189, 0.088],
    "ct-sunrise.jpg": ["#e77263", 0.44, 29, 0.148],
    "ct-aerial.jpg": ["#144248", 0.53, 207, 0.047],
    "ct-lions.jpg": ["#d7c4a9", 0.64, 77, 0.043],
    "ct-shore.jpg": ["#42574b", 0.55, 158, 0.031],
    "ind-gate-1200.jpg": ["#deece0", 0.57, 151, 0.022],
    "ind-minaret.jpg": ["#57220b", 0.39, 42, 0.085],
    "ind-charminar.jpg": ["#95734c", 0.72, 69, 0.070],
    "ind-secretariat.jpg": ["#e2cc9d", 0.61, 86, 0.066],
    "ind-bazaar.jpg": ["#8a6c47", 0.49, 72, 0.064],
    "ind-pigeons.jpg": ["#303030", 0.41, 90, 0.000],
    "kas-peaks.jpg": ["#496688", 0.60, 254, 0.065],
    "kas-summit.jpg": ["#86a6be", 0.75, 241, 0.049],
    "kas-road-1200.jpg": ["#435443", 0.71, 145, 0.034],
    "kas-lake.jpg": ["#e4e3de", 0.79, 93, 0.006],
    "nat-waterfall.jpg": ["#a9b9c2", 0.60, 230, 0.022],
    "nat-mist.jpg": ["#13231d", 0.59, 170, 0.024],
    "nat-clouds.jpg": ["#c9bfb5", 0.54, 70, 0.018],
    "nat-terraces.jpg": ["#3a524c", 0.59, 177, 0.031],
    "nat-dragonfly.jpg": ["#1c4419", 0.41, 142, 0.082],
    "nat-sunset-1400.jpg": ["#d08043", 0.52, 56, 0.125],
    "str-911.jpg": ["#122d1c", 0.38, 155, 0.044],
    "mc-gwagon-1200.jpg": ["#6c6a5d", 0.37, 103, 0.020],
    "mc-heli-1200.jpg": ["#eae0c7", 0.68, 88, 0.034],
    "mc-tracker-1200.jpg": ["#b2b2b2", 0.45, 90, 0.000],
    "work-seagull.jpg": ["#09415d", 0.32, 237, 0.072],
    "work-sunset.jpg": ["#d3702a", 0.40, 51, 0.146],
    "work-plane.jpg": ["#29677a", 0.50, 221, 0.070],
    "work-excavator.jpg": ["#6c2e1a", 0.26, 38, 0.094],
    "work-plant.jpg": ["#5b5030", 0.37, 88, 0.045],
    "mo-ship-1400.jpg": ["#e8e6e1", 0.63, 87, 0.007]
  };
  var info = function (p) { return LIGHT[T.bs(p.src)] || ["#8a857c", 0.5, 0, 0]; };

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

    /* land from 20°W to 100°E and 50°N to 45°S as dots 2.5° apart (Natural Earth, public domain): one row of bits per line of latitude */
    var LAND = "e13wu1of 1k4fnc6pr rm8v5z3z 620obh5a7 5uk2yj30f 5gow5179b 33dvw0mwv 68302x33z 68hqkq9rz oxyx8iwan oxyx903r3 1dvxw6s5bz 1dvxvwsf5z 1dvxwgosqv 1dvxwl7qip 1dvxwlu7lt oxyycsirk oxyyc61hd 3ztd2b11e 1r4x3uv5 1r4ulyip 1r4pm5ts vjxtou8 frox91c frox91c frywuf4 vk9ophc vk1kjcw fq4qj9c fr8owsg fq3hl34 7twjgu8 7romps0 3p6l3pc 0 0 0 0 0".split(" ").map(function (r) { return ("0".repeat(49) + parseInt(r, 36).toString(2)).slice(-49); });

    /* the three orders. Colour: round the wheel from pink to blue, then the near-greys */
    var idx = ALL.map(function (_, i) { return i; });
    var ORD = [
      idx.slice().sort(function (a, b) { var A = info(ALL[a]), Z = info(ALL[b]), ga = A[3] < 0.03, gb = Z[3] < 0.03; if (ga !== gb) return ga ? 1 : -1; return ga ? A[1] - Z[1] : (A[2] - Z[2]) || (A[1] - Z[1]); }),
      idx.slice().sort(function (a, b) { return info(ALL[a])[1] - info(ALL[b])[1]; }),
      [].concat.apply([], on.concat(off).map(function (k) { return of(k).map(function (p) { return p.gi; }); }))
    ];
    var RANK = ORD.map(function (o) { var r = []; o.forEach(function (g, i) { r[g] = i; }); return r; });
    var start = Math.max(0, ORD[0].findIndex(function (g) { return T.bs(ALL[g].src) === "nat-sunset-1400.jpg"; }));

    /* parts */
    var glow = el("div", "lt-glow"), NS = "http://www.w3.org/2000/svg", map = document.createElementNS(NS, "svg"), ax = el("div", "lt-ax", "<u></u><i></i><span>Shadows</span><span>Highlights</span>"), needle = $("i", ax);
    map.setAttribute("class", "lt-map"); [glow, map, ax].forEach(function (e) { e.setAttribute("aria-hidden", "true"); pin.appendChild(e); });
    var tiles = ALL.map(function (p) { var b = el("button", "lt-i"); b.type = "button"; b.tabIndex = -1; b.dataset.gi = p.gi; b.setAttribute("aria-label", "Open photo: " + p.t); b.style.backgroundColor = "var(--mat-c)"; b.innerHTML = '<img alt="" decoding="async" draggable="false" style="background:' + info(p)[0] + '" />'; pin.appendChild(b); return b; });
    var mid = el("button", "print lt-mid", '<img alt="" decoding="async" draggable="false" class="ld" />'), im = $("img", mid); mid.type = "button"; pin.appendChild(mid);
    var pls = on.concat(off).map(function (k) { var ph = of(k), d = el("div", "lt-pl", "<b></b><span></span>"); d.firstChild.textContent = ph[0].ch; if (!GEO[k]) d.classList.add("nofix"); d.lastChild.textContent = GEO[k] ? GEO[k][2] : ph.length + " frames"; d.setAttribute("aria-hidden", "true"); pin.appendChild(d); return d; });
    pin.appendChild($(".lt-foot", pin));
    var tabs = $$("[data-by]", sec), cap = { t: $("#ltT"), p: $("#ltP"), x: $("#ltX") }, wheel = {}, hist = {}, route = null, routeL = 1;

    var size = function () {
      W = pin.clientWidth; H = pin.clientHeight; if (!W) return; B = tiles[0].offsetWidth;
      var mob = phone.matches && H > W, low = H < 560, edge = parseFloat(getComputedStyle($(".lt-foot", pin)).left) || 16, y0 = mob ? 62 : 74, y1 = H - (mob ? 128 : low ? 74 : clamp(H * 0.15, 96, 140)), cx = W / 2, cy = (y0 + y1) / 2, i, g;
      P = [[], [], []];
      /* 1. wheel: two rings, so neighbours in colour sit side by side */
      var R = Math.min((y1 - y0) / 2, W / 2 - (mob ? 10 : edge)), step = Math.PI * 2 / N, f = 2 * step / 1.04, s = R * f / (1 + 0.5 * f + 1.1 * f), r1 = R - s / 2, r2 = r1 - s * 1.1;
      wheel = { cx: cx, cy: cy, step: step, s: s, r: r2 - s / 2 };
      ORD[0].forEach(function (g2, j) { P[0][g2] = { a: j * step, r: j % 2 ? r2 : r1, s: s }; });
      /* 2. histogram: one column per step of brightness, exactly like the one on the back of the camera */
      var nb = bn = mob ? 9 : 14, lo = 0.25, hi = 0.8, bins = []; for (i = 0; i < nb; i++) bins.push([]);
      ORD[1].forEach(function (g2) { bins[clamp(Math.floor((info(ALL[g2])[1] - lo) / (hi - lo) * nb), 0, nb - 1)].push(g2); });
      var m = Math.max.apply(0, bins.map(function (b) { return b.length; })), hs = Math.min((W - 2 * edge) / nb, (y1 - y0 - 44) / m, mob ? 60 : 118), hx = (W - hs * nb) / 2, hb = Math.min(y1 - 34, cy + m * hs / 2 + 10);
      hist = { x: hx, w: hs * nb, y: hb }; bins.forEach(function (b, c) { b.forEach(function (g2, k) { P[1][g2] = { x: hx + (c + 0.5) * hs, y: hb - 10 - (k + 0.5) * hs, s: hs * 0.94, c: c }; }); });
      ax.style.width = hist.w + "px"; ax.style.transform = "translate3d(" + hx + "px," + hb + "px,0)";
      /* 3. map: latitude and longitude to scale, prints gathered beside each place */
      var ts = mob ? clamp(Math.min(W * 0.086, H * 0.046), 24, 58) : clamp(Math.min(W * 0.05, H * 0.08), 22, 96), gp = mob || low ? 11 : 20, lh = mob || low ? 34 : 54;
      var mx0 = mob ? W * 0.2 : W * 0.215, mw = mob ? W * 0.62 : W * 0.32, my0 = y0 + (mob ? lh + ts * 0.5 : lh + ts * 0.3), mh = y1 - my0 - (mob ? lh + ts * 3.5 + 16 : ts * 1.1), Y = function (lat) { return my0 + (34.1 - lat) / 68 * mh; }, X = function (lon) { return mx0 + (lon - 18.4) / 60.1 * mw; };
      var pts = {}, put = function (k, x, y, cols) { of(k).forEach(function (p, n) { P[2][p.gi] = { x: x + (n % cols + 0.5) * ts * 1.06, y: y + (Math.floor(n / cols) + 0.5) * ts * 1.06, s: ts }; }); lab(k, x + 1, y - lh); };
      var lab = function (k, x, y) { pls[on.concat(off).indexOf(k)].style.transform = "translate3d(" + x.toFixed(0) + "px," + y.toFixed(0) + "px,0)"; };
      on.forEach(function (k) {
        var x = X(GEO[k][1]), y = Y(GEO[k][0]), n = of(k).length, c = n > 4 ? 3 : 4, w = c * ts * 1.06; pts[k] = [x, y];
        if (k === "capetown") mob ? put(k, 16, y + lh + 14, 3) : put(k, x - gp - w, y - ts * 2, 3);
        else if (k === "johannesburg") put(k, x + gp, y - ts * (mob ? 1.4 : 1.2), 3);
        else put(k, mob || k === "kashmir" ? x - gp - w : x + gp, y - ts * 0.5, c);   /* the two in India sit on opposite sides of their pins, so they never collide */
      });
      var ox = mob ? W * 0.5 : W * 0.755, oy = mob ? Y(-33.9) + 14 : y0 + (y1 - y0) * (low ? 0 : 0.2), row = (y1 - oy) / Math.max(1, off.length);
      off.forEach(function (k, n) { var ph = of(k), y = oy + n * row, w = (W - (mob ? 14 : edge) - ox) / 6, q = Math.min(w * 0.95, mob ? ts * 0.9 : ts, row - (mob ? 26 : lh) - 8); w = Math.min(w, q * 1.06); lab(k, ox + 1, y); ph.forEach(function (p, z) { P[2][p.gi] = { x: ox + (z % 6 + 0.5) * w, y: y + (mob || low ? 22 : lh) + q / 2, s: q }; }); });
      map.setAttribute("viewBox", "0 0 " + W + " " + H); var o = on.map(function (k) { return pts[k]; }), d = ""; o.forEach(function (q, n) { if (!n) { d = "M" + q[0] + " " + q[1]; return; } var z = o[n - 1], bx = (z[0] + q[0]) / 2, by = (z[1] + q[1]) / 2, L = Math.hypot(q[0] - z[0], q[1] - z[1]); d += " Q" + (bx - L * 0.16) + " " + (by - L * 0.16) + " " + q[0] + " " + q[1]; });
      var dots = ""; LAND.forEach(function (r, n) { for (var c = 0; c < 49; c++) if (r[c] === "1") { var px = X(-20 + c * 2.5), py = Y(50 - n * 2.5); if (px > 4 && px < (mob ? W - 4 : W * 0.68)) dots += "M" + px.toFixed(1) + " " + py.toFixed(1) + "h0"; } });
      var yq = Y(0), xe = mob ? W : W * 0.66;
      map.innerHTML = '<path class="d" d="' + dots + '" stroke-width="' + (mw / 60.1 * (mob ? 1.15 : 1.05)).toFixed(1) + '"/><line class="g" x1="0" x2="' + xe + '" y1="' + yq + '" y2="' + yq + '"/><text x="' + X(56).toFixed(0) + '" y="' + (yq - 7) + '">Equator</text><path class="r" d="' + d + '"/>' + o.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (mob ? 3.5 : 5) + '"/>'; }).join("");
      route = $(".r", map); routeL = route ? route.getTotalLength() : 1; if (route) route.style.strokeDasharray = routeL;
      ps = -1; shown = ""; req();
    };

    /* caption, tabs, centre photo */
    var caption = function (g, m) {
      var key = g + "/" + m; if (key === shown) return; shown = key; var p = ALL[g], f = info(p);
      cap.t.textContent = p.t; cap.p.textContent = p.ch; cap.x.textContent = m === 0 ? f[0].toUpperCase() : m === 1 ? Math.round(f[1] * 100) + "% bright" : GEO[p.chId] ? GEO[p.chId][2] : ""; cap.x.style.visibility = cap.x.textContent ? "" : "hidden"; sec.style.setProperty("--now", f[0]);
      if (m === 0) { mid.dataset.gi = g; mid.setAttribute("aria-label", "Open photo: " + p.t); mid.style.setProperty("--ar", ar(p)); mid.style.setProperty("--ph", Math.min(wheel.r * 1.42, wheel.r * 1.62 / ar(p) + 0).toFixed(0) + "px"); im.style.backgroundColor = f[0]; im.removeAttribute("srcset"); im.src = thumb(p); im.alt = p.alt || p.t;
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
        s *= 1 + u * (m === 0 ? 0.24 : 0.5); if (m === 0 && u > 0 && t1 === 0) { x += Math.sin(a) * u * w.s * 0.1; y -= Math.cos(a) * u * w.s * 0.1; }
        tiles[g].style.transform = "translate3d(" + (x - B / 2).toFixed(1) + "px," + (y - B / 2).toFixed(1) + "px,0) rotate(" + ro.toFixed(2) + "deg) scale(" + (s / B).toFixed(4) + ")"; var z = u > 0.04 ? "5" : ""; if (tiles[g]._z !== z) { tiles[g]._z = z; tiles[g].style.zIndex = z; }
        var o = c01(eo * 4).toFixed(2); if (tiles[g]._o !== o) { tiles[g]._o = o; tiles[g].style.opacity = o; }
      }
      var mo = c01(e * 3 - 2) * c01(1 - t1 * 3.2), ms = 0.9 + 0.1 * mo; mid.style.opacity = mo.toFixed(3); mid.style.visibility = mo > 0.01 ? "visible" : "hidden"; mid.style.transform = "translate3d(" + wheel.cx.toFixed(1) + "px," + wheel.cy.toFixed(1) + "px,0) translate(-50%,-50%) scale(" + ms.toFixed(4) + ")";
      glow.style.opacity = (0.3 * e * (1 - t1)).toFixed(3);
      ax.style.opacity = (c01(t1 * 2.4 - 1.4) * c01(1 - t2 * 3)).toFixed(3); needle.style.transform = "translate3d(" + ((P[1][act].c + 0.5) / bn * hist.w).toFixed(1) + "px,0,0)";
      var mp = c01(t2 * 2 - 0.9); map.style.opacity = mp.toFixed(3); if (route) route.style.strokeDashoffset = (routeL * (1 - ease(c01((p - 0.7) / 0.16)))).toFixed(1); pls.forEach(function (d, n) { d.style.opacity = c01(t2 * 3 - 1.9 - n * 0.05).toFixed(3); });
    };
    var more = false, seen = false, last = 0;
    var loop = function (t) {
      raf = 0; if (!P[0] || !P[0].length || !seen) return; var r = sec.getBoundingClientRect(), run = r.height - H, dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; more = false;
      var p = reduce || run < 40 ? [0.12, 0.52, 0.99][pick] : c01(-r.top / run), e = reduce ? 1 : c01((H * 0.82 - r.top) / (H * 0.95));
      if (ps < 0 || phone.matches || reduce) ps = p; else { ps += (p - ps) * (1 - Math.exp(-dt * 9)); if (Math.abs(p - ps) > 0.0003) more = true; else ps = p; }
      draw(ps, e); if (more) req();
    };
    var req = function () { if (!raf) raf = requestAnimationFrame(loop); };

    addEventListener("scroll", function () { if (seen) req(); }, { passive: true });
    tiles.forEach(function (b, g) { b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hov = g; req(); } }); b.addEventListener("pointerleave", function () { if (hov === g) { hov = -1; req(); } }); });
    tabs.forEach(function (b, i) { b.addEventListener("click", function () { hov = -1; if (reduce) { pick = i; req(); return; } var r = sec.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - H) * [0.14, 0.53, 0.9][i], behavior: "smooth" }); }); });
    mid.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); hov = ORD[0][(RANK[0][act] + d + N) % N]; req(); });
    mid.addEventListener("blur", function () { hov = -1; req(); });
    new ResizeObserver(size).observe(pin);
    /* nothing downloads until the section is close */
    var near = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; near.disconnect(); tiles.forEach(function (b, g) { var i2 = b.firstChild; i2.src = thumb(ALL[g]); }); }, { rootMargin: "160% 0px" }); near.observe(sec);
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) { last = performance.now(); req(); } }, { rootMargin: "10% 0px" }).observe(sec);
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
