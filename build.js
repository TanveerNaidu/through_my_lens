/* The opening film: the camera builds itself, turns to face the visitor, and the page goes into its lens. The blades snap shut inside it, the title slides in, in the dark; then the title goes and the shutter opens on the hero.
   It plays once, by itself: the loader's orange bar rises, opens into a frame, and the sensor lights up inside it. A scroll, a swipe or Skip goes straight to the lens. Afterwards it is removed and its memory given back. */
(function () {
  "use strict";
  var root = document.documentElement, hero = document.getElementById("hero"), bd = document.getElementById("build");
  if (!hero || !bd) return;
  var pin = hero.querySelector(".hero-pin"), film = bd.querySelector(".bd-film"), v = bd.querySelector("video"), snd = bd.querySelector(".bd-snd"), skip = bd.querySelector(".bd-skip"), go = bd.querySelector(".bd-go");
  // Not for someone who asked for less motion, came back from the gallery, followed a link to a chapter, or just turned the phone.
  var no = matchMedia("(prefers-reduced-motion: reduce)").matches || location.hash.length > 1;
  try { var nav = performance.getEntriesByType("navigation")[0]; if (document.referrer && new URL(document.referrer).origin === location.origin && nav && nav.type !== "reload") no = true; } catch (e) {}
  try { var S = sessionStorage; if (S.getItem("tmlTurn") || S.getItem("tmlLite") === "1" || (S.getItem("tmlAt") && !S.getItem("tmlLeft"))) no = true; } catch (e) {}
  if (no) { bd.remove(); return; }

  var tall = matchMedia("(max-aspect-ratio:1/1)").matches, VW = tall ? 720 : 1600, VH = tall ? 1480 : 900;
  var SNAP = 23.08, CUT = 23.88, HIT = 24.00, HIT2 = 24.14, up = 26.23;      // seconds, the same as in the sound: just before the blades shut, the dark, the two lines of the title start to rise, the title goes and the shutter opens
  var CHIP = tall ? .161 : .47;                                         // the sensor in the first picture, as a share of its height
  var T = window.TML_BUILD = { shut: true }, state = "wait", since = 0, out0 = 0, fr = null, intro = document.getElementById("intro");
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  pin.classList.add("shut"); root.classList.add("film-on");
  v.muted = true; v.defaultMuted = true; v.preload = "auto"; v.poster = bd.dataset[tall ? "posterP" : "posterW"]; // Large and Retina screens get the film at 2560 x 1440, unless the connection says it could not keep up.
  var net = navigator.connection || {}, sharp = !tall && innerWidth * (window.devicePixelRatio || 1) > 1700 && !net.saveData && !(net.downlink && net.downlink < 6);
  v.src = bd.dataset[tall ? "p" : sharp ? "h" : "w"]; v.load();

  function start() { if (state !== "wait") return; state = "open"; since = performance.now(); frame(); requestAnimationFrame(step); }
  // From the loader to the sensor: the full bar leaves the bottom edge, draws in to the middle, and opens into the sensor's outline.
  function frame() {
    var bar = document.querySelector(".pre-bar"), f = film.getBoundingClientRect(), b = bar && bar.getBoundingClientRect();
    if (!intro || !b || !b.width || !document.body.animate) { state = "play"; play(); return; }
    var h = CHIP * VH * Math.max(f.width / VW, f.height / VH), w = h * 23.5 / 15.6, x = f.left + (f.width - w) / 2, y = f.top + (f.height - h) / 2;
    fr = document.createElement("div"); fr.className = "bd-fr"; fr.setAttribute("aria-hidden", "true"); fr.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px"; fr.innerHTML = "<i></i><i></i><b></b><b></b>"; document.body.appendChild(fr); bar.style.visibility = "hidden";
    var e = fr.children, mid = h / 2 - 1, from = b.top - y, wide = b.width / w, A = .56, ease = "cubic-bezier(.7,0,.2,1)", open = "cubic-bezier(.16,1,.3,1)", D = 1150;
    [0, 1].forEach(function (k) {
      e[k].animate([{ transform: "translateY(" + from + "px) scale(" + wide + ",1.5)", easing: ease }, { transform: "translateY(" + mid + "px) scale(1,1)", offset: A, easing: open }, { transform: "translateY(" + (k ? h - 2 : 0) + "px) scale(1,1)" }], { duration: D, fill: "both" });
      e[k + 2].animate([{ transform: "scaleY(0)" }, { transform: "scaleY(0)", offset: A, easing: open }, { transform: "scaleY(1)" }], { duration: D, fill: "both" });
    });
    setTimeout(function () { if (state === "open") { state = "play"; play(); } }, D * .72);
  }
  function unframe(ms) { if (intro) intro.style.display = "none"; if (!fr) return; var x = fr; fr = null; x.style.transition = "opacity " + ms + "ms"; x.style.opacity = 0; setTimeout(function () { x.remove(); }, ms + 40); }
  // Sound is on from the start, unless this visitor has turned it off before. Most browsers refuse sound until the page has been touched: then the film plays without it, the button says so, and the first tap, click or key brings it in.
  var ask = true, tried = false, word = snd.lastChild, coarse = matchMedia("(pointer: coarse)").matches; try { ask = localStorage.getItem("tmlSnd") !== "0"; } catch (e) {}
  function sound(on) { v.muted = !on; v.volume = 1; snd.setAttribute("aria-pressed", String(on)); var hint = ask && !on && tried; snd.classList.toggle("hint", hint); word.textContent = hint ? (coarse ? "Tap for sound" : "Click for sound") : "Sound"; }
  function play() {
    if (ask && !tried) { tried = true; sound(true); }
    var p = v.play(); if (p) p.then(function () { bd.classList.remove("tap"); }, function () { if (state === "end") return; if (!v.muted) { sound(false); play(); } else bd.classList.add("tap"); });   // a phone saving power waits for a tap
  }
  function touched(e) { if (e.type === "keydown" && /^(Escape|Tab|Shift|Meta|Control|Alt|ArrowDown|PageDown|End| )$/.test(e.key)) return; if (!ask || !v.muted || state !== "play" || v.currentTime >= SNAP || inUi(e)) return; sound(true); if (v.paused) play(); }
  ["pointerup", "touchend", "click", "keydown"].forEach(function (n) { addEventListener(n, touched, { capture: true, passive: true }); });
  if (document.body.classList.contains("ready")) start();
  else { var mo = new MutationObserver(function () { if (document.body.classList.contains("ready")) { mo.disconnect(); start(); } }); mo.observe(document.body, { attributes: true, attributeFilter: ["class"] }); }

  function open() { if (T.shut) { T.shut = false; pin.classList.remove("shut"); document.dispatchEvent(new Event("tml:build")); } }
  // The page is free again just before the shutter opens: that work is done while the title stands still, so that nothing hesitates once the blades move.
  function free() { if (free.d) return; free.d = 1; open(); off(); root.classList.remove("film-on", "film-cut"); bd.style.pointerEvents = "none"; }
  function finish() {
    if (state === "end") return; state = "end"; free(); unframe(200);
    v.pause(); v.removeAttribute("src"); v.load(); bd.remove(); if (ir) { ir.end(); ir = null; } window.TML_BUILD = null; document.dispatchEvent(new Event("tml:build"));
  }
  // Someone who wants to go on gets the shutter and the title at once, and a shorter look at it.
  function leave() {
    if (state === "wait" || state === "leave" || state === "end" || v.currentTime >= SNAP) return;
    unframe(200); up = CUT + 1.9; var at = SNAP, ok = false; for (var i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= at && v.buffered.end(i) >= at + 1) ok = true;
    state = "leave"; bd.classList.add("over"); v.style.transition = "opacity .16s"; v.style.opacity = 0;
    if (ok && !bd.classList.contains("tap")) setTimeout(function () { v.currentTime = at; v.style.opacity = 1; if (v.paused) play(); }, 160); else { bd.classList.remove("tap"); v.pause(); out0 = performance.now() + 160; }
  }

  // ---- the ending, drawn from the clock alone, so that it always meets the sound
  var ttl = null, run = null;
  function clock(now) { return out0 ? CUT + Math.max(0, now - out0) / 1000 : own(now); }
  // From the shutter on the ending keeps its own time, held to the sound while that plays: a phone may pause a film nobody can see any more.
  function own(now) { var c = v.currentTime; if (c < CUT && !run) return c; if (!run) run = { n: now, t: c }; var t = run.t + (now - run.n) / 1000, d = c - t; if (!v.paused && Math.abs(d) < .3) run.t += d * .08; return t; }
  // The words of the hero's own title, in the same place, with the loader's little gap between the lines.
  function title() {
    var o = film.getBoundingClientRect(), W = o.width, H = o.height; ttl = document.createElement("div"); ttl.className = "bd-ttl"; ttl.setAttribute("aria-hidden", "true");
    document.querySelectorAll("#heroWord span").forEach(function (el, i) {
      var b = el.getBoundingClientRect(), c = getComputedStyle(el), d = document.createElement("div"); d.innerHTML = "<span>" + (i ? "My <em>Lens</em>" : "Through") + "</span>";
      d.style.cssText = "left:" + (b.left - o.left) + "px;top:" + (b.top - o.top + (i ? .05 : -.05) * b.height / .84) + "px;height:" + b.height + "px;font:" + c.fontWeight + " " + parseFloat(c.fontSize) * b.width / el.offsetWidth + "px/" + b.height + "px " + c.fontFamily + ";letter-spacing:" + (parseFloat(c.letterSpacing) || 0) * b.width / el.offsetWidth + "px";
      ttl.appendChild(d);
    });
    film.appendChild(ttl);
  }
  function ending(t) {
    if (!ending.on) { ending.on = 1; root.classList.add("film-cut"); bd.classList.add("over"); open(); }
    if (t >= CUT + .15) v.style.opacity = .01;
    if (t < HIT - .05) return;
    if (!ttl) title();
    [HIT, HIT2].forEach(function (T, i) { var k = clamp((t - T) / 1.15, 0, 1), e = 1 - Math.pow(1 - k, 5); ttl.children[i].firstChild.style.transform = "translate3d(0," + (135 * (1 - e)).toFixed(2) + "%,0)"; });      // each line slides up out of its own edge, as in the loader, and settles slowly
    if (t > up - .32) { free(); if (!cv) iris(0, 0); }
    if (t < up) return;
    // The title leaves the way it came, and the light finds the blades in front of it.
    [0, .07].forEach(function (w, i) { var k = clamp((t - up - w) / .4, 0, 1); if (k) ttl.children[i].firstChild.style.transform = "translate3d(0," + (-125 * k * k * k).toFixed(2) + "%,0)"; });
    iris(clamp((t - up - .06) / .34, 0, 1), clamp((t - up - .30) / 1.18, 0, 1));
    if (t > up + .3 && !ending.go) { ending.go = 1; pin.classList.add("reveal"); setTimeout(function () { pin.classList.remove("reveal"); }, 3200); }
  }
  // Nine blades, like the ones in the camera. Each edge of the opening runs on outwards as the edge of a blade, so the blades always meet. lit: how far the light has come up on them, open: 0 shut, 1 gone past the corners.
  var cv = null, cx = null, cw = 0, ch = 0, ir;
  // The shutter: nine thin black blades, each turning on its own pin, worked out for every point of the screen. Each lies over the one before it, all the way round, as in a real lens.
  function irisGL() {
    var c = document.createElement("canvas"), g = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }); if (!g) return null;
    var FS = "precision highp float;uniform vec2 res;uniform float lit,open,vel;uniform vec3 day;const float N=9.,TAU=6.2831853,RP=1.32,R1=1.,R2=2.3;" +
      "float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
      "vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}" +
      "vec2 loc(vec2 b,vec2 t){vec2 d=b-vec2(RP,0.);return vec2(RP+t.x*d.x+t.y*d.y,t.x*d.y-t.y*d.x);}" +                                   // the point as the blade sees it, before it turned on its pin
      "const vec2 ST=vec2(.76604444,.64278761);vec2 nx(vec2 b){return vec2(ST.x*b.x+ST.y*b.y,ST.x*b.y-ST.y*b.x);}vec2 blade(vec2 p,float i){float a=i*TAU/N,c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}" +
      "float sd(vec2 q){float r=length(q);return max(max(R1-r,r-R2),dot(q,vec2(-.5390,-.8423))-r*.7038);}" +
      "float ang(float o){float e=o*o*o*(o*(o*6.-15.)+10.);return 2.*asin(clamp((R1-mix(-.0012,.99,e))/(2.*RP),0.,1.));}" +
      "void main(){float e=open*open*open*(open*(open*6.-15.)+10.),S=mix(.82,1.16,pow(e,1.4)),px=2./(length(res)*S);vec2 p=(gl_FragCoord.xy*2.-res)/(length(res)*S);p=rot(p,.32*e+.4);float th=ang(open),R=length(p);" +
      // which blade is on top here: one that covers the point while the next one round does not
      "vec2 t=vec2(cos(th),sin(th)),b=p;float free=0.,top=-1.,best=1e9,near=1e9,alt=0.,alt2=0.,near2=1e9,hole=1e9,d=sd(loc(b,t));for(float i=0.;i<9.;i++){vec2 q=loc(b,t);b=nx(b);float d2=sd(loc(b,t)),l=length(q);hole=min(hole,d);if(d<near){near=d;alt=i;}if(d<0.&&l<near2){near2=l;alt2=i;}if(d<0.&&d2>=0.&&l<best){best=l;top=i;}d=d2;}" +
      // how much of the moment the point was covered: this is the blur of the moving edge
      "float cov=smoothstep(px,-px,hole);if(vel>.0005&&hole>-.01&&hole<.16){cov=0.;for(float k=0.;k<4.;k++){float a2=ang(clamp(open-vel*(k/3.),0.,1.)),m=1e9;vec2 t2=vec2(cos(a2),sin(a2));b=p;for(float i=0.;i<9.;i++){m=min(m,sd(loc(b,t2)));b=nx(b);}cov+=.25*smoothstep(px,-px,m);}}" +
      "vec3 col=vec3(0.);vec2 lp=rot(vec2(-.62,.72),.32*e+.4);" +
      "if(top<0.){top=hole>0.?alt:alt2;free=1.;}" +
      "{vec2 q=loc(blade(p,top),t);float r=length(q),w=(r-R1)/.66,turn=th+top*TAU/N;vec2 rad=rot(q/r,turn),tan2=vec2(-rad.y,rad.x);" +
      // matt black: soft light from the upper left, a little different on each blade because each leans on its neighbour. No streaks and no hot spots
      "float df=.5+.5*dot(normalize(rad*.8+tan2*.5),normalize(lp));col=vec3(.034,.033,.032)*(.50+.62*df)*(1.-.30*w)*(.985+.03*h1(gl_FragCoord.xy));" +
      // the shadow the next blade lays on this one: tight where they touch, wide where it stands off
      "float q3=sd(loc(blade(p+lp*.020,mod(top+1.,N)),t));if(free>.5)q3=.05;float sh=1.-.66*exp(-max(q3,0.)/.034)-.30*exp(-max(q3,0.)/.16);col*=clamp(sh,.08,1.);" +
      // the cut edge: a hair lighter than the blade
      "float ed=r-R1,el=.5+.5*dot(-rad,normalize(lp)),line=smoothstep(px*2.,0.,abs(ed-px*.9));col+=line*(vec3(1.,.97,.94)*(.012+.045*el)+day*.05*smoothstep(.02,.3,open));" +
      "float spill=exp(-max(ed,0.)/.10)*smoothstep(.03,.4,open);col+=day*spill*.010;}" +
      // the barrel round them: a plain black step, and its own shadow on the blades
      "float rr=R-.955;col*=mix(.16,1.,smoothstep(0.,-.16,rr));if(rr>0.)col=vec3(.010)+vec3(1.,.97,.94)*.03*smoothstep(px*3.,0.,abs(rr-.004));" +
      "float ringA=smoothstep(-px,px,rr);cov=max(cov,ringA);float a=cov;" +
      // the blades stand in front of the picture, so the opening is a little darker round its edge
      "float dim=(1.-cov)*.55*exp(-max(hole,0.)/.05)*(1.-smoothstep(.7,1.,open));" +
      "col=col/(col+.62)*1.42;col=pow(max(col,0.),vec3(1./2.2))*1.0;col=col*col*(3.-2.*col)*.55+col*.45;col=max(col-.05,0.)*lit;col+=(h1(gl_FragCoord.xy)-.5)*.012*lit;" +
      "gl_FragColor=vec4(col*a,clamp(a+dim,0.,1.));}";
    function sh(t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }
    var P = g.createProgram(), f = sh(g.FRAGMENT_SHADER, FS); g.attachShader(P, sh(g.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); g.attachShader(P, f); g.linkProgram(P);   // compiled in the background, long before it is needed
    return { c: c, g: g, U: null, last: 0, bad: function () { if (!g.getProgramParameter(P, g.LINK_STATUS)) { if (window.console) console.warn(g.getShaderInfoLog(f)); return true; } return g.isContextLost(); },
      size: function (w, h) { c.width = w; c.height = h; g.viewport(0, 0, w, h); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); var a = g.getAttribLocation(P, "p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); this.U = {}; ["res", "lit", "open", "vel", "day"].forEach(function (k) { this.U[k] = g.getUniformLocation(P, k); }, this); g.uniform2f(this.U.res, w, h); g.uniform3fv(this.U.day, day()); },
      draw: function (lit, open) { var U = this.U; g.uniform1f(U.lit, lit); g.uniform1f(U.open, open); g.uniform1f(U.vel, Math.min(.03, Math.max(0, open - this.last) * .8)); this.last = open; g.drawArrays(g.TRIANGLES, 0, 3); },
      end: function () { var x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } };
  }
  // the light that comes through the opening is the light of the photo behind it
  function day() { try { var im = document.querySelector(".hero-bg img"), c = document.createElement("canvas"), x = c.getContext("2d"), d; c.width = c.height = 4; x.drawImage(im, 0, 0, 4, 4); d = x.getImageData(0, 0, 4, 4).data; var r = 0, g = 0, b = 0, i; for (i = 0; i < 64; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } var m = Math.max(r, g, b, 1); return [.35 + .65 * r / m, .35 + .65 * g / m, .35 + .65 * b / m]; } catch (e) { return [1, .93, .86]; } }
  function iris(lit, open) {
    if (!cv) { if (ir === undefined) try { ir = irisGL(); } catch (e) { ir = null; } if (ir && ir.bad()) ir = null; cv = ir ? ir.c : document.createElement("canvas"); cv.className = "bd-iris"; cv.setAttribute("aria-hidden", "true"); film.insertBefore(cv, ttl); v.style.visibility = "hidden"; var q = Math.min(window.devicePixelRatio || 1, film.offsetWidth > 1100 ? 1.25 : 1.5); cw = cv.width = Math.round(film.offsetWidth * q); ch = cv.height = Math.round(film.offsetHeight * q); if (ir) ir.size(cw, ch); else cx = cv.getContext("2d"); film.style.background = "none"; }
    if (ir) { ir.draw(lit, open); return; }
    var N = 9, e = open < .5 ? 4 * open * open * open : 1 - Math.pow(-2 * open + 2, 3) / 2, far = Math.hypot(cw, ch), R = e * far * .5 / Math.cos(Math.PI / N) * 1.04, th = -.35 - 1.15 * e, X = cw / 2, Y = ch / 2, i, p = [], a, m = function (g) { return Math.round(g * lit); };
    cx.clearRect(0, 0, cw, ch); if (open >= 1) return;
    for (i = 0; i <= N + 1; i++) { a = th + i * 2 * Math.PI / N; p.push([X + Math.cos(a) * R, Y + Math.sin(a) * R, Math.cos(a + Math.PI / 2 + Math.PI / N), Math.sin(a + Math.PI / 2 + Math.PI / N)]); }
    for (i = 0; i < N; i++) {
      var A = p[i], B = p[i + 1], x = B[0], y = B[1], g = cx.createRadialGradient(X, Y, R, X, Y, R + far * .5), k = .5 + .5 * Math.cos(th + i * 2 * Math.PI / N + 2.2), t0 = 15 + 30 * k, t1 = 7 + 9 * k;
      g.addColorStop(0, "rgb(" + m(t0) + "," + m(t0 * .97) + "," + m(t0 * .95) + ")"); g.addColorStop(.55, "rgb(" + m(t1) + "," + m(t1 * .96) + "," + m(t1 * .94) + ")"); g.addColorStop(1, "rgb(" + m(4) + "," + m(4) + "," + m(4) + ")");
      cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + A[2] * far * 1.6, y + A[3] * far * 1.6); cx.lineTo(x + B[2] * far * 1.6, y + B[3] * far * 1.6); cx.closePath(); cx.fillStyle = g; cx.fill(); cx.strokeStyle = g; cx.lineWidth = 1.2; cx.stroke();
    }
    // the bright line where each blade ends, and the shadow it lays on the next
    for (i = 0; i < N; i++) {
      var C = p[i], D = p[i + 1], ex = C[0] + C[2] * far * 1.4, ey = C[1] + C[3] * far * 1.4, w = cw / film.offsetWidth, l = cx.createLinearGradient(C[0], C[1], C[0] + C[2] * far * .6, C[1] + C[3] * far * .6);
      l.addColorStop(0, "rgba(255,238,222," + (.5 * lit).toFixed(3) + ")"); l.addColorStop(.35, "rgba(255,238,222," + (.16 * lit).toFixed(3) + ")"); l.addColorStop(1, "rgba(255,238,222,0)");
      cx.beginPath(); cx.moveTo(C[0], C[1]); cx.lineTo(ex, ey); cx.strokeStyle = l; cx.lineWidth = 1.3 * w; cx.stroke();
    }
  }
  function step(now) {
    if (state === "end") return;
    var t = clock(now); if (fr && t > .16) unframe(520);
    if (ir === undefined && t > 1.5) { try { ir = irisGL(); } catch (e) { ir = null; } }
    if (t >= CUT) ending(t);
    if (t >= up + 1.52) return finish();
    if (!out0 && (v.error || (state === "play" && v.readyState < 2 && now - since > 9000))) { unframe(200); state = "leave"; bd.classList.add("over"); out0 = now; }                // the film can't come: the title still does
    requestAnimationFrame(step);
  }

  // While it plays, the page stays put: a scroll means "go on".
  var y0 = null, ears = [["wheel", function (e) { hold(e); if (e.deltaY > 4) leave(); }], ["touchstart", function (e) { y0 = e.touches[0].clientY; if (!inUi(e)) e.stopImmediatePropagation(); if (bd.classList.contains("tap") && !inUi(e)) play(); }], ["touchmove", function (e) { hold(e); if (y0 !== null && y0 - e.touches[0].clientY > 24) leave(); }],
    ["keydown", function (e) { if (/^(ArrowDown|PageDown|End| |Escape)$/.test(e.key) && !(e.target.closest && e.target.closest("button,a"))) { hold(e); leave(); } }],
    ["click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) setTimeout(finish, 340); }]];
  function inUi(e) { return e.target.closest && e.target.closest(".bd-ui,.nav,a"); }
  function hold(e) { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
  ears.forEach(function (x) { addEventListener(x[0], x[1], { capture: true, passive: false }); });
  function off() { if (off.d) return; off.d = 1; ears.forEach(function (x) { removeEventListener(x[0], x[1], { capture: true }); }); ["pointerup", "touchend", "click", "keydown"].forEach(function (n) { removeEventListener(n, touched, { capture: true }); }); document.removeEventListener("visibilitychange", seen); }
  function seen() { if (document.hidden) { if (state === "play" && !run) v.pause(); return; } if ( !out0 && state !== "end" && v.paused && state !== "wait") play(); }
  document.addEventListener("visibilitychange", seen);
  skip.addEventListener("click", leave);
  go.addEventListener("click", play);
  snd.addEventListener("click", function () {
    ask = v.muted; tried = true; sound(ask); if (v.paused) play();
    try { localStorage.setItem("tmlSnd", ask ? "1" : "0"); } catch (e) {} document.dispatchEvent(new CustomEvent("tml:sound", { detail: ask }));   // one choice for the whole site
  });
})();
