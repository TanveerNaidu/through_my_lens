/* Hyderabad and The Wild: what moves in the air.
   Hyderabad: the pigeons go up from behind the domes, bring the name in letter by letter, and take it away with them.
   The Wild: on wide screens the moving mist of the film lies below the picture, so it is lifted into view until you scroll down to it.
   trial4.js calls these from its own frame, so nothing here runs while a scene is off screen. */
(function () {
  "use strict";
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, soft = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const DOMES = [[.045, .42], [.17, .37], [.26, .31], [.35, .47], [.45, .41], [.59, .1], [.7, .29], [.86, .6], [.95, .6]];
  const make = (cls, w, h) => { const c = document.createElement("canvas"); c.className = cls; c.setAttribute("aria-hidden", "true"); if (w) { c.width = w; c.height = h; } return c; };
  const fit = (c, cap) => { const w = c.clientWidth, h = c.clientHeight, q = Math.min(cap, devicePixelRatio || 1), W = Math.round(w * q), H = Math.round(h * q); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c._new = true; } c._w = w; c._h = h; c._q = q; return c.getContext("2d"); };

  /* one bird: two wings and a small body, added to a path that is filled once for the whole flock */
  function bird(g, x, y, s, flap, tilt) {
    const c = Math.cos(tilt), n = Math.sin(tilt), up = Math.sin(flap), P = (a, b) => [x + (a * c - b * n) * s, y + (a * n + b * c) * s], span = .72 + .28 * Math.abs(Math.cos(flap)), tip = -up * .62;
    let a = P(-span, tip), b = P(-.42 * span, -.2 - up * .2), d = P(0, 0); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], d[0], d[1]);
    a = P(span, tip); b = P(.42 * span, -.2 - up * .2); g.quadraticCurveTo(b[0], b[1], a[0], a[1]);
    b = P(.34 * span, .02 - up * .06); d = P(0, .24); g.quadraticCurveTo(b[0], b[1], d[0], d[1]);
    a = P(-span, tip); b = P(-.34 * span, .02 - up * .06); g.quadraticCurveTo(b[0], b[1], a[0], a[1]);
  }

  /* ---------- Hyderabad ---------- */
  function hyderabad(land, word, phone) {
    const cv = make("fx fx-hy"); land.before(cv); const sun = document.createElement("div"); sun.className = "hy-sun"; word.parentElement.before(sun);
    const N = phone ? 56 : 140, L = Math.max(1, word.children.length), B = Array.from({ length: N }, (_, i) => ({ j: i % L, dl: rnd() * .5, dome: DOMES[rnd() * DOMES.length | 0], ox: (rnd() - .5) * .05, oy: rnd() * .04, sx: rnd(), sy: rnd(), cx: (rnd() - .5) * .5, ph: rnd() * TAU, r: .35 + rnd() * .65, v: .5 + rnd() * .35, s: .55 + rnd() * .75, f: rnd() * TAU, lift: rnd(), px: 0, py: 0, t: 0 }));
    let t = 0, T = -1, X = -1, slot = null, key = "", held = 0, tick = 0;
    return (o) => {
      sun.style.transform = `translate3d(${(o.sunX).toFixed(1)}px,${(o.sunY).toFixed(1)}px,0)`; sun.style.opacity = o.sun.toFixed(3); sun.style.visibility = o.sun > .004 ? "" : "hidden";
      const s = o.state; if (s === "show" && (T < 0 || X >= 0)) { T = 0; X = -1; } if (s === "fall" && X < 0 && T >= 0) X = 0; if (s === "") { if (T >= 0 && X < 0) X = .6; }
      if (phone && T >= 0 && X <= 3) { held += o.dt; if (tick++ & 1) return true; o.dt = held; held = 0; }
      const g = fit(cv, phone ? 1.25 : 1.5), w = cv._w, h = cv._h, q = cv._q; if (T < 0 || X > 3) { if (cv._on) { cv._on = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } if (X > 3) T = X = -1; return false; }
      cv._on = true; const dt = o.dt; t += dt; T += dt; if (X >= 0) X += dt; const k = w + "x" + h; if (k !== key) { key = k; slot = [...word.children].map((e) => ({ x: word.offsetLeft + e.offsetLeft, y: word.offsetTop + e.offsetTop, w: e.offsetWidth, h: e.offsetHeight })); }
      g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h); const U = Math.min(h, w * 1.15) / 100;
      const mx = w * (.5 + .2 * Math.sin(t * .23)), my = h * (.3 + .05 * Math.sin(t * .31));
      for (let layer = 0; layer < 2; layer++) {
        g.beginPath();
        for (const b of B) {
          if ((b.s > .95) !== !!layer) continue; const z = slot[b.j], arr = .28 + b.j * .13, go = clamp((T - b.dl * .6) / (arr + .62)), e = 1 - Math.pow(1 - go, 2.2); if (go <= 0) continue;
          const x0 = o.x + (b.dome[0] + b.ox) * o.w, y0 = o.y + (b.dome[1] + b.oy) * o.h + U * 3, x1 = z.x + b.sx * z.w, y1 = z.y + (.12 + b.sy * .7) * z.h, xc = (x0 + x1) / 2 + b.cx * w * .5, yc = Math.min(y0, y1) - h * .06;
          let x = (1 - e) * (1 - e) * x0 + 2 * e * (1 - e) * xc + e * e * x1, y = (1 - e) * (1 - e) * y0 + 2 * e * (1 - e) * yc + e * e * y1;
          /* then the flock finds itself, and turns together over the domes */
          const m = soft((T - arr - .75) / 2.6), an = b.ph + t * b.v * .9, fold = 1 + .45 * Math.sin(t * .5 + b.ph * 2); if (m > 0) { const rx = w * (phone ? .42 : .3) * b.r * fold, ry = h * .13 * b.r, X1 = mx + Math.cos(an) * rx, Y1 = my + Math.sin(an) * ry + Math.sin(an * 2 + b.ph) * h * .035; x += (X1 - x) * m; y += (Y1 - y) * m; }
          if (X >= 0) { const p = Math.max(0, X - b.lift * .5), a = Math.pow(p, 1.8); x += (b.cx * 1.6 + (x / w - .5)) * w * .5 * a; y -= h * (.5 + b.lift * .5) * a; }
          const vx = x - b.px, vy = y - b.py; b.px = x; b.py = y; b.t += (clamp(vx / (Math.abs(vy) + Math.abs(vx) + .01), -1, 1) * .55 - b.t) * .12; const busy = X >= 0 || m < .6; b.f += dt * (busy ? 21 : 11 + 4 * Math.sin(b.ph + t));
          if (y < -30 || y > h + 30) continue; bird(g, x, y, U * b.s * (phone ? 1.25 : 1.12) * (.75 + .25 * go), b.f, b.t);
        }
        g.fillStyle = layer ? "rgba(22,10,4,.96)" : "rgba(48,24,10,.8)"; g.fill();
      }
      return true;
    };
  }

  /* ---------- The Wild ---------- */
  function wild(box, film) {
    const Y = .455, S = .4, c = make("fx fx-nt", 1080, 768); c.style.top = Y * 100 + "%"; c.style.height = S * 100 + "%"; box.append(c); const g = c.getContext("2d"); let m = null, last = -1;
    film.playbackRate = film.defaultPlaybackRate = 1.35;   /* the mist was filmed slowly */
    return (o) => {
      const gap = Math.max(0, (Y + .035 - o.t0) * o.H - o.vh * .66), k = gap * (1 - soft(o.q / .5)), on = k > .5 && film.readyState > 1; if (c._v !== on) { c._v = on; c.style.visibility = on ? "visible" : "hidden"; } if (!on) return;
      c.style.transform = `translate3d(0,${(-k).toFixed(1)}px,0)`; if (film.currentTime === last) return; last = film.currentTime;
      if (!m) { m = g.createLinearGradient(0, 0, 0, 768); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(.06, "rgba(0,0,0,.12)"); m.addColorStop(.17, "rgba(0,0,0,1)"); }
      g.globalCompositeOperation = "copy"; g.drawImage(film, 0, film.videoHeight * Y, film.videoWidth, film.videoHeight * S, 0, 0, 1080, 768); g.globalCompositeOperation = "destination-in"; g.fillStyle = m; g.fillRect(0, 0, 1080, 768);
    };
  }
  window.TML_PLACES = { hyderabad, wild };
})();
