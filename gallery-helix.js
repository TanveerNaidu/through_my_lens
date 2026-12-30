/* Full gallery: every photograph as a print on one slow helix. Drawn with WebGL.
   Each print has a place on the helix and a firm spring that carries it there; the paper is stiff and gives only a little.
   Scroll, drag, swipe or use the arrow keys to turn it; a tap opens a photo where it is. The chapters along the bottom are shortcuts. */
(() => {
"use strict";
/* phones get every photograph on one page instead: two columns, numbered, tap to open and swipe through. Nothing of the helix runs there */
if (matchMedia("(max-width:700px),(max-height:500px) and (pointer:coarse)").matches) { grid(); return; }
function grid() {
    const PHOTOS = window.TML_PHOTOS || [], N = PHOTOS.length, elNow = document.getElementById("sgNow"); document.getElementById("tot").textContent = N;
    const setSS = (img, src, sizes) => { const ss = window.TML_SS ? window.TML_SS(src) : ""; if (ss) { img.sizes = sizes; img.srcset = ss; } };
    document.documentElement.classList.add("sg-grid");
    const wrap = document.createElement("main");
    wrap.className = "eg-wrap";
    const flow = document.createElement("div");
    flow.className = "eg-flow";
    wrap.appendChild(flow);
    document.body.appendChild(wrap);

    const ROW = 8, GAP = 8;   /* must match .eg-flow in gallery.html */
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
      lb.hidden = false; document.documentElement.style.overflow = "hidden";
      requestAnimationFrame(() => lb.classList.add("open"));
    }
    const closeView = () => {
      lb.classList.remove("open"); document.documentElement.style.overflow = "";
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
const $ = (s) => document.getElementById(s), canvas = $("c"), gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
/* an old browser without WebGL 2 gets the photographs as a plain page */
if (!gl) { const m = document.createElement("main"); m.className = "plain"; window.TML_PHOTOS.forEach((p) => { const f = document.createElement("figure"), i = new Image(), c = document.createElement("figcaption"); i.src = p.src; i.alt = p.a || p.t; i.loading = "lazy"; c.textContent = p.t + ", " + p.c; f.append(i, c); m.append(f); }); document.body.classList.add("flat"); document.body.append(m); return; }
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const { sin, cos, abs, min, max, PI, sqrt, exp, floor, round, hypot } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const hash = (n) => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };

/* ---------- small vector and rotation helpers: a rotation is a quaternion [x, y, z, w] ---------- */
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const turn = (x, y, z, a) => { const s = sin(a / 2); return [x * s, y * s, z * s, cos(a / 2)]; };
const euler = (yaw, pitch = 0, roll = 0) => qmul(turn(0, 1, 0, yaw), qmul(turn(1, 0, 0, pitch), turn(0, 0, 1, roll)));
const rot = (q, v) => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
const back = (q, v) => rot([-q[0], -q[1], -q[2], q[3]], v);
const nlerp = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, r = a.map((v, i) => v + (s * b[i] - v) * t), l = hypot(...r) || 1; return r.map((v) => v / l); };
/* face along f, standing upright */
const face = (x, y, z, roll = 0) => euler(Math.atan2(x, z), -Math.asin(clamp(y / (hypot(x, y, z) || 1), -1, 1)), roll);

/* ---------- the view ---------- */
const FOV = 36 * PI / 180, EYE = 6.6; let W = 1, H = 1, hw = 1, hh = 1, tall = 0, ratio = 1;      /* hw, hh: half the width and height that can be seen at the middle of the scene */

/* ---------- the helix. d: how far a print is from the front one (0 is the front), t: seconds ---------- */
const DRIFT = .085, place = (i, d, t, n) => {
  const R = mix(clamp(hw * 1.24, 2.8, 5.4), 1.14, tall), y = -d * mix(.225, .285, tall), a = d * mix(.5, .74, tall), front = exp(-d * d * 1.8), sway = .05 * sin(y * .7 + t * .3);
  /* above and below, prints sink into the ground colour, so the words always stand on a plain surface */
  const lo = mix(-1.05, -.62, tall), up = mix(1.5, 1.9, tall), far = cos(a) * R - R + .5, ys = y * EYE / (EYE - far), edge = max(smooth(lo, lo - .5, ys), smooth(up, up + .5, ys));
  return { p: [sin(a) * R + sway, y, cos(a) * R - R + .5 + .34 * front], q: euler(a, -.035, .018 * sin(t * .4 + i)), s: mix(1.5, .84, tall) * (1 + .07 * front), k: .26 / R, a: smooth(n / 2, n / 2 - 2, abs(d)), fog: max(edge, smooth(.15, -5.5, far) * mix(.3, .3, tall)) };
};

/* ---------- drawing ---------- */
const VS = `#version 300 es
precision highp float; in vec2 a; uniform vec2 size; uniform vec4 q; uniform vec3 pos; uniform vec3 bend; uniform vec3 flut; uniform mat4 vp; uniform float grow; out vec2 k; out vec3 n; out float dz;
vec3 rt(vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main(){ vec2 p = a * (size + grow), h = size * .5; k = p; float c = bend.x, ph = p.x * 2.1 + p.y * 1.3 + flut.y;
  float x = abs(c) < .001 ? p.x : sin(p.x * c) / c, z = abs(c) < .001 ? 0. : (cos(p.x * c) - 1.) / c;                       // rolled round an upright axis
  z -= bend.y * p.y * p.y + bend.z * p.x * p.y;                                                                              // bowed by the air, and twisted
  float loose = .35 + .65 * smoothstep(-1., 1., p.x / h.x * .6 - p.y / h.y * .8); z += flut.x * sin(ph) * loose;             // and never quite still
  vec3 g = vec3(sin(p.x * c) + bend.z * p.y - flut.x * cos(ph) * 2.1 * loose, 2. * bend.y * p.y + bend.z * p.x - flut.x * cos(ph) * 1.3 * loose, 1.);
  n = rt(normalize(g)); vec4 w = vec4(rt(vec3(x, p.y, z)) + pos, 1.); gl_Position = vp * w; dz = w.z; }`;
const FS = `#version 300 es
precision highp float; in vec2 k; in vec3 n; in float dz; uniform vec2 size, crop; uniform sampler2D tx; uniform vec4 look; uniform vec3 tint; uniform float mode, mat, blur; out vec4 o;
const vec3 GROUND = vec3(.0824, .0667, .0588);
void main(){ 
  vec2 h = size * .5, e = h - abs(k); float d = min(e.x, e.y);
  if (mode > .5) { float s = smoothstep(-.34, .2, d) ; o = vec4(vec3(0.), s * s * .42 * look.x * (1. - look.z)); return; }                   // the soft shadow a print lays on those behind it
  float aa = fwidth(d) * .9, edge = smoothstep(-aa * .2, aa, d); if (edge < .01) discard;
  vec3 N = normalize(n) * (gl_FrontFacing ? 1. : -1.); float l = max(0., dot(N, normalize(vec3(-.35, .62, .85)))), sheen = pow(max(0., dot(N, normalize(vec3(.28, .5, 1.05)))), 26.);
  vec3 paper = vec3(.925, .905, .87), c;
  if (gl_FrontFacing) { vec2 u = (k / (h - mat) * .5) * crop + .5; u.y = 1. - u.y; vec3 p = mix(tint, texture(tx, u, blur).rgb, look.y); float in1 = smoothstep(mat - aa, mat + aa, d); c = mix(paper, p, in1); c = c * (.56 + .5 * l) + sheen * .055; }
  else { vec2 u = (k / (h - mat) * .5) * crop + .5; u.y = 1. - u.y; vec3 p = mix(tint, texture(tx, u, 1.2).rgb, look.y); float g1 = dot(p, vec3(.3, .55, .15)), in1 = smoothstep(mat - aa, mat + aa, d); c = mix(paper * .6, mix(vec3(g1), p, .72) * vec3(1., .97, .93) * .8, in1) * (.62 + .5 * l); }     // from behind, the photo shows through the paper
  c = mix(c, GROUND, look.z); o = vec4(c, edge * look.x); }`;

const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
const U = {}; for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name; U[n] = gl.getUniformLocation(pr, n); }
const GX = 22, GY = 14, verts = [], idx = []; for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) verts.push(x / GX - .5, y / GY - .5); for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x; idx.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1); }
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
const texture = (img) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return x; };

/* ---------- state ---------- */
let P = [], N = 0, s = 0, target = 0, time = 0, last = 0, idle = 0, cur = -1, opened = -1, over = -1, mx = 0, my = 0, cx = 0, cy = 0, large = [], at = [.27, .1];
const mod = (a, b) => ((a % b) + b) % b, small = Math.min(screen.width, screen.height) < 700;
const near = (i) => { const d = mod(i - s, N); return d > N / 2 ? d - N : d; };
const cardSize = (p) => { const r = p.r, A = 1.12; return [sqrt(A * r), sqrt(A / r)]; };

function resize() {
  ratio = min(devicePixelRatio || 1, small ? 2 : 1.75); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = round(W * ratio); canvas.height = round(H * ratio); gl.viewport(0, 0, canvas.width, canvas.height);
  hh = Math.tan(FOV / 2) * EYE; hw = hh * W / H; tall = smooth(1.15, .62, W / H);
}
/* one step of a spring that arrives without ringing, or with a touch of it */
const spring = (o, key, v, to, w, z, dt) => { const x = o[key], f = o[v], a = w * w * (to - x) - 2 * z * w * f; o[v] = f + a * dt; o[key] = x + o[v] * dt; };

function step(dt) {
  time += dt; if (opened < 0 && !drag && !calm && performance.now() - idle > 1400) target += DRIFT * dt;
  s += (target - s) * (1 - exp(-dt * (opened >= 0 ? 3.4 : 8)));   /* with a photo open the helix turns slowly enough to be watched */
  mx += (cx - mx) * (1 - exp(-dt * 5)); my += (cy - my) * (1 - exp(-dt * 5));
  const sub = max(1, Math.ceil(dt / .009)), h = dt / sub;
  P.forEach((p, i) => {
    const d = near(i), g = place(i, d, time, N), jump = p.d !== undefined && abs(d - p.d) > N / 2; p.d = d; let { p: to, q, s: sc, k, a, fog } = g;
    if (jump) { [p.x, p.y, p.z] = to; p.vx = p.vy = p.vz = 0; p.q = q; p.a = 0; }
    if (over === i && opened < 0) { to = [to[0], to[1], to[2] + .22]; sc *= 1.03; fog *= .5; }
    if (opened >= 0) {
      if (i === opened) { const [cw, ch] = cardSize(p), z = 2.1, v = (EYE - z) / EYE, fit = min(hw * v * mix(1.06, 1.72, tall) / cw, hh * v * mix(1.42, 1.06, tall) / ch); to = [hw * v * mix(.33, 0, tall), hh * v * mix(-.16, .0, tall), z]; q = euler(mx * .05, my * .04); sc = fit; k = 0; a = 1; fog = 0; }
      else { to = [to[0] * 1.04, to[1] * 1.04, to[2] - .55]; fog = max(fog, .26) + (1 - fog) * .08; }   /* the rest stay in view, a little back and out of focus */
    }
    const o = p.om; for (let j = 0; j < sub; j++) { spring(p, "x", "vx", to[0], o, 1, h); spring(p, "y", "vy", to[1], o, 1, h); spring(p, "z", "vz", to[2], o, 1, h); spring(p, "s", "vs", sc, o, 1, h); }
    p.q = nlerp(p.q, q, 1 - exp(-dt * o * .9)); p.a += (a - p.a) * (1 - exp(-dt * 7)); p.fog += (fog - p.fog) * (1 - exp(-dt * 7)); p.on += ((p.tex ? 1 : 0) - p.on) * (1 - exp(-dt * 6));
    /* stiff paper: it gives a little when the helix is turned fast, and is still again at once */
    const l = back(p.q, [p.vx, p.vy, p.vz]), lim = (v, m) => m * Math.tanh(v / m); spring(p, "k", "vk", k + lim(l[2] * .035, .13), 12, 1, dt); spring(p, "by", "vby", lim(l[2] * .012 + abs(l[1]) * .006, .045), 12, 1, dt);
  });
  const g = [-.03 * (1 - tall), mix(.17, .2, tall)], e = 1 - exp(-dt * 4); at[0] += (g[0] - at[0]) * e; at[1] += (g[1] - at[1]) * e;
  const now = mod(round(s), N); if (opened < 0 && now !== cur) tell(now);
}

function draw() {
  const f = 1 / Math.tan(FOV / 2), n = .1, r = 40, A = W / H, ex = -mx * .5, ey = my * .3, yaw = ex / EYE, pit = -ey / EYE, q = euler(yaw, pit), inv = [-q[0], -q[1], -q[2], q[3]], X = rot(q, [1, 0, 0]), Y = rot(q, [0, 1, 0]), Z = rot(q, [0, 0, 1]), e = [ex, ey, EYE], dot = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
  const V = [X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, dot(X), dot(Y), dot(Z), 1], c = (r + n) / (n - r), dd = 2 * r * n / (n - r), M = new Float32Array(16); for (let i = 0; i < 4; i++) { M[i * 4] = V[i * 4] * f / A; M[i * 4 + 1] = V[i * 4 + 1] * f; M[i * 4 + 2] = V[i * 4 + 2] * c + V[i * 4 + 3] * dd; M[i * 4 + 3] = -V[i * 4 + 2]; M[i * 4] += at[0] * M[i * 4 + 3]; M[i * 4 + 1] += at[1] * M[i * 4 + 3]; }
  gl.uniformMatrix4fv(U.vp, false, M); gl.uniform1i(U.tx, 0); draw.eye = e; draw.q = q;
  const mesh = () => gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  gl.clearColor(.0824, .0667, .0588, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniformMatrix4fv(U.vp, false, M); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
  const order = P.filter((p) => p.a > .01 && p.z < EYE - .3).sort((a, b) => a.z - b.z); draw.order = order;
  for (const p of order) {
    const [w, h] = cardSize(p), sw = w * p.s, shh = h * p.s, m = .024 * (p.i === opened ? .8 : 1);
    gl.uniform2f(U.size, sw, shh); gl.uniform4fv(U.q, p.q); gl.uniform3f(U.pos, p.x, p.y, p.z); gl.uniform3f(U.bend, p.k / max(.6, p.s), p.by, 0); gl.uniform3f(U.flut, 0, 0, 0); gl.uniform4f(U.look, p.a, p.on, p.fog, 0);
    if (p.fog < .8) { gl.depthMask(false); gl.uniform1f(U.mode, 1); gl.uniform1f(U.grow, .5); gl.uniform3f(U.pos, p.x + .03, p.y - .07, p.z - .06); mesh(); gl.depthMask(true); gl.uniform3f(U.pos, p.x, p.y, p.z); }
    gl.uniform1f(U.mode, 0); gl.uniform1f(U.grow, 0); gl.uniform1f(U.mat, m); gl.uniform2f(U.crop, 1, 1); gl.uniform3fv(U.tint, p.rgb); gl.uniform1f(U.blur, p.i === opened ? 0 : min(1.6, p.fog * 2) - .4);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.big || p.mid || p.tex || blank); mesh();
  }
}
const blank = texture(new ImageData(new Uint8ClampedArray([44, 38, 34, 255]), 1, 1));

/* ---------- what is under the pointer ---------- */
function pick(px, py) {
  if (!draw.order) return -1; const d = rot(draw.q, [(px / W * 2 - 1 - at[0]) * hw / EYE, (1 - py / H * 2 - at[1]) * hh / EYE, -1]), e = draw.eye;
  for (const p of [...draw.order].reverse()) { const n = rot(p.q, [0, 0, 1]), q = n[0] * d[0] + n[1] * d[1] + n[2] * d[2], t = ((p.x - e[0]) * n[0] + (p.y - e[1]) * n[1] + (p.z - e[2]) * n[2]) / q; if (!(t > 0) || p.a < .4) continue; const l = back(p.q, [e[0] + d[0] * t - p.x, e[1] + d[1] * t - p.y, e[2] + d[2] * t - p.z]), [w, h] = cardSize(p); if (abs(l[0]) < w * p.s / 2 && abs(l[1]) < h * p.s / 2) return p.i; }
  return -1;
}

/* ---------- words ---------- */
let swapT = 0;
function tell(i) {
  cur = i; const p = P[i], n = $("name"); $("sgNow").textContent = String(i + 1).padStart(2, "0"); clearTimeout(swapT); n.classList.add("swap"); swapT = setTimeout(() => { $("ttl").textContent = p.t; $("sgCat").textContent = p.c; $("line").textContent = p.m; void n.offsetWidth; n.classList.remove("swap"); }, 110);
  const t = $("tabs"); [...t.children].forEach((b) => { const on = b.textContent === p.c; if ((b.getAttribute("aria-current") === "true") === on) return; if (on) { b.setAttribute("aria-current", "true"); t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? "auto" : "smooth" }); } else b.removeAttribute("aria-current"); });
  for (let k = -4; k <= 4; k++) middle(P[mod(i + k, N)]);
}
/* turn to a photo by the shorter way round */
const go = (i) => { let d = mod(i - target, N); if (d > N / 2) d -= N; target += d; idle = performance.now() + 2500; };
const box = $("lb"), say = (n) => document.dispatchEvent(new Event(n));
function open(i) { if (opened < 0) { say("tml:show"); box.hidden = false; } else say("tml:show"); opened = i; go(i); document.body.classList.add("open"); tell(i); sharp(i); }
function close() { if (opened < 0) return; let d = mod(opened - s, N); if (d > N / 2) d -= N; target = s + d; opened = -1; idle = performance.now(); document.body.classList.remove("open"); box.hidden = true; say("tml:close"); }
/* phones show the small pictures; bigger screens get the next size up for the prints near the front */
async function middle(p) { if (small || p.mid || p.wantMid || !p.m2) return; p.wantMid = true; try { p.mid = texture(await load(p.m2)); mids.push(p); if (mids.length > 16) { const o = mids.shift(); gl.deleteTexture(o.mid); o.mid = null; o.wantMid = false; } } catch (e) { p.wantMid = false; } }
const mids = [], load = async (f) => createImageBitmap(await (await fetch(f)).blob());
async function sharp(i) { const p = P[i]; if (p.big || p.wantBig) return; p.wantBig = true; try { const b = await load(p.l); p.big = texture(b); large.push(p); if (large.length > (small ? 3 : 8)) { const o = large.shift(); if (o.i !== opened) { gl.deleteTexture(o.big); o.big = null; o.wantBig = false; } else large.push(o); } } catch (e) { p.wantBig = false; } }

/* ---------- hands ---------- */
let drag = null;
const push = (v) => { target += v; idle = performance.now(); };
addEventListener("wheel", (e) => { e.preventDefault(); if (opened >= 0) { if (performance.now() - (push.t || 0) > 420 && abs(e.deltaY) > 8) { push.t = performance.now(); open(mod(opened + Math.sign(e.deltaY), N)); } return; } push(clamp((abs(e.deltaY) > abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? 30 : 1), -260, 260) * .0036); }, { passive: false });
canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), v: 0 }; canvas.classList.add("hold"); });
canvas.addEventListener("pointermove", (e) => {
  cx = e.clientX / W * 2 - 1; cy = e.clientY / H * 2 - 1;
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y, m = (abs(dx) > abs(dy) ? -dx : -dy) / min(W, H * 1.4) * (tall > .5 ? 5 : 7); drag.x = e.clientX; drag.y = e.clientY; drag.v = mix(drag.v, m, .5); if (opened < 0) push(m); }
  else if (e.pointerType === "mouse") { over = opened < 0 ? pick(e.clientX, e.clientY) : -1; canvas.classList.toggle("sg-card", over >= 0); }
});
const up = (e) => { if (!drag) return; const mv = hypot(e.clientX - drag.x0, e.clientY - drag.y0), dx = e.clientX - drag.x0; canvas.classList.remove("hold"); if (mv < 7 && e.type === "pointerup") { const i = pick(e.clientX, e.clientY); if (opened >= 0) close(); else if (i >= 0) open(i); } else if (opened >= 0) { if (abs(dx) > 40) open(mod(opened + (dx < 0 ? 1 : -1), N)); } else push(clamp(drag.v * 7, -4, 4)); drag = null; };
canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", () => { over = -1; cx = cy = 0; });
addEventListener("keydown", (e) => {
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 4, ArrowLeft: -1, ArrowUp: -1, PageUp: -4 }[e.key];
  if (d) { e.preventDefault(); if (opened >= 0) open(mod(opened + Math.sign(d), N)); else { target = round(target) + d; idle = performance.now(); } } else if (e.key === "Escape") close(); else if ((e.key === "Enter") && e.target === canvas) opened >= 0 ? close() : open(cur);
});
$("x").addEventListener("click", close); 
new ResizeObserver(resize).observe(canvas); resize();

/* ---------- go ---------- */
const frame = (t) => { requestAnimationFrame(frame); if (document.hidden) { last = 0; return; } const dt = min(.05, (t - (last || t - 16)) / 1000); last = t; if (dt <= 0) return; step(dt); draw(); };
const L = window.TML_PHOTOS, sizes = (src) => { const l = (window.TML_SS ? TML_SS(src) : "").split(",").map((x) => x.trim().split(" ")).filter((x) => x[1]).map(([f, w]) => [f, parseInt(w)]).sort((a, b) => a[1] - b[1]), least = (w) => (l.find((x) => x[1] >= w) || l[l.length - 1] || [src])[0]; return { s: least(460), m2: least(900), l: least(small ? 1000 : 1500) }; };
N = L.length; $("tot").textContent = N;
P = L.map((o, i) => { const z = sizes(o.src), r = (window.TML_AR && TML_AR(o.src)) || 1.5, a = near(i) * .65; return { i, t: o.t, c: o.c, m: o.m || "", r, l: z.l, m2: z.m2, small: z.s, rgb: [.17, .15, .135], x: sin(a) * 2.9, y: -near(i) * .3 - 1.6, z: -3.4, vx: 0, vy: 0, vz: 0, s: .7, vs: 0, q: euler(a), k: 0, vk: 0, by: 0, vby: 0, a: 0, fog: 1, on: 0, om: 8.6 + 1.2 * hash(i * 1.37 + 2) }; });
[...new Set(P.map((p) => p.c))].forEach((c) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c; b.addEventListener("click", () => go(P.findIndex((p) => p.c === c))); $("tabs").append(b); });
/* a link such as gallery.html#kashmir starts at that chapter */
{ const h = decodeURIComponent(location.hash.slice(1)), i = L.findIndex((o) => o.h === h); if (i > 0) s = target = i; }
requestAnimationFrame(frame);
const q = P.map((p) => p.i).sort((a, b) => abs(near(a)) - abs(near(b))); let k = 0;
const one = async () => { while (k < q.length) { const p = P[q[k++]]; try { p.tex = texture(await load(p.small)); } catch (e) {} } }; for (let i = 0; i < 6; i++) one();
})();
