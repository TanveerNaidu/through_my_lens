/* Through My Lens — home page. Data-driven: add photos or chapters in site-data.js and every layout (and the Full Gallery) adapts. */
(function () {
  if (document.getElementById("m")) return;   /* an older cached page already handed phones to mobile.js: leave it alone */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";   /* always open on the hero, not where the last visit ended */
  /* phones: one screen height for the whole visit. Chrome on iPhone really resizes the page when its address bar slides away, svh and lvh included, and every section here is so many screens tall:
     the page grew by thousands of pixels under the finger and jumped several photos at once. So the CSS asks for var(--s), var(--l) and var(--v) (light.css, trial4.css) and they are set here in pixels, once; only turning the phone changes them. */
  /* who gets the hand-held layout: phones, foldables, and tablets held upright. A tablet or phone on its side gets the wide one, tuned for touch */
  const HAND = "(max-width:860px) and (max-aspect-ratio:3/2),(max-width:1100px) and (orientation:portrait) and (pointer:coarse)", TOUCH = matchMedia("(pointer: coarse)").matches;
  const LOCK = { on: matchMedia(HAND).matches || TOUCH, s: 0, l: 0 };
  LOCK.set = () => {
    const st = document.documentElement.style; ["--s", "--l", "--v"].forEach((k) => st.removeProperty(k));
    const read = (u) => { const d = document.createElement("div"); d.style.cssText = "position:absolute;left:0;top:0;width:1px;height:100" + u + ";visibility:hidden"; document.body.appendChild(d); const h = d.offsetHeight; d.remove(); return h; };
    const ios = /iP(hone|od)/.test(navigator.userAgent), up = innerHeight > innerWidth;
    LOCK.s = Math.min(read("svh") || innerHeight, innerHeight); LOCK.l = Math.max(read("lvh"), innerHeight, ios && up ? screen.height - 50 : 0);   /* scenes are cut a little taller, so they still fill the screen once the bar is gone */
    st.setProperty("--s", LOCK.s / 100 + "px"); st.setProperty("--l", LOCK.l / 100 + "px"); st.setProperty("--v", LOCK.l / 100 + "px");
  };
  if (LOCK.on) LOCK.set();
  /* safety net: if a phone ever closes the page for lack of memory and loads it again, come back to the same spot without the intro, in a lighter version (no films, still closing wall). A normal reload or visit is left alone. */
  let LITE = false, resume = null;
  if (LOCK.on) try {
    const S = sessionStorage, at = JSON.parse(S.getItem("tmlAt") || "null"), left = S.getItem("tmlLeft"); S.removeItem("tmlLeft");
    if (at && !left && Date.now() - at.t < 60000 && at.y > innerHeight) { resume = at; S.setItem("tmlLite", "1"); }
    LITE = S.getItem("tmlLite") === "1"; if (LITE) document.documentElement.classList.add("lite");
    let last = 0; addEventListener("scroll", () => { const n = Date.now(); if (n - last < 400) return; last = n; try { S.setItem("tmlAt", JSON.stringify({ y: Math.round(scrollY), w: innerWidth, s: LOCK.s, t: n })); } catch (e) {} }, { passive: true });
    addEventListener("pagehide", () => { try { S.setItem("tmlLeft", "1"); } catch (e) {} }); addEventListener("pageshow", (e) => { if (e.persisted) S.removeItem("tmlLeft"); });
    document.addEventListener("visibilitychange", () => { try { if (document.hidden) S.setItem("tmlLeft", "1"); else S.removeItem("tmlLeft"); } catch (e) {} });
  } catch (e) {}
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  /* every photo, chapter, title and caption comes from site-data.js — the same list the Full Gallery and Scene pages use */
  const CH = (window.SITE_CHAPTERS || window.T3_CHAPTERS || []).map((c) => ({ ...c, photos: c.photos.map((p) => ({ ...p })) }));
  /* known portrait ratios (w/h) so space is reserved before load; anything else is measured on load */
  const AR = { "kas-summit.jpg": 1.778, "sa-jacaranda.jpg": 0.562, "kas-peaks.jpg": 1.333, "ct-wave.jpg": 0.562, "ct-cableway.jpg": 0.676, "ct-fog.jpg": 0.667, "ct-shore.jpg": 0.738, "kas-lake.jpg": 0.562, "kas-road-1200.jpg": .75, "ind-gate-1200.jpg": .667, "mc-gwagon-1200.jpg": .667, "mc-heli-1200.jpg": .667, "mc-tracker-1200.jpg": .667, "mo-ship-1400.jpg": .667, "nat-sunset-1400.jpg": .666, "sa-sandton.jpg": .659, "sa-glass.jpg": .667, "sa-madiba.jpg": .667, "ind-charminar.jpg": .667, "nat-mist.jpg": .667, "nat-terraces.jpg": .667, "nat-dragonfly.jpg": .727, "str-gridlock.jpg": .667, "str-911.jpg": .667, "str-sunday.jpg": .667, "work-seagull.jpg": .61, "work-sunset.jpg": .667, "work-plane.jpg": .567, "work-excavator.jpg": .667, "work-plant.jpg": .667 };
  const bs = (s) => s.replace(/^t4img\//, "");
  const ALL = [];
  CH.forEach((c) => c.photos.forEach((p) => { p.ch = c.name; p.chId = c.id; p.gi = ALL.length; ALL.push(p); }));
  { const i = CH.findIndex((c) => c.id === "moments"); if (i >= 0) CH.splice(i, 1)[0].photos.forEach((p) => { p.ch = "Single frames"; }); }   /* not a page of its own any more: these photos live in the colour section, the closing wall and the Full Gallery */
  const LAYOUT = { johannesburg: "column", capetown: "wall", india: "depth", nature: "stack", street: "street", moments: "mosaic", kashmir: "duo" }, CYCLE = ["column", "wall", "depth", "stack", "split", "mosaic"], ROWS = { capetown: 1 };
  const ease = (t) => 1 - Math.pow(1 - t, 3), eio = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const zoom = $("#zoom");
  const strip = (c) => { let l = c.photos.slice(0, 6); while (l.length < 5) l = l.concat(c.photos); return l.slice(0, 6).map((p) => `<div class="sp-t" style="flex:${AR[bs(p.src)] || 1.5}"><img src="${p.src}" alt="" loading="lazy" decoding="async" /></div>`).join(""); };
  /* pictures get their size list before they reach the page. (Safari starts on a plain src the moment it sees one, so it used to fetch and unpack every full-size original as well.) */
  const VAR = { "mo-ship-1400.jpg": "mo-ship", "nat-sunset-1400.jpg": "nat-sunset", "kas-summit.jpg": "kas-summit", "ind-gate-1200.jpg": "ind-gate", "kas-road-1200.jpg": "kas-road", "mc-gwagon-1200.jpg": "mc-gwagon", "mc-heli-1200.jpg": "mc-heli", "mc-tracker-1200.jpg": "mc-tracker" }, VW = { "mo-ship": [800, 1400, 2000], "nat-sunset": [800, 1400, 2000], "kas-summit": [1000, 1800, 2800], "ind-gate": [800, 1200, 1717], "kas-road": [800, 1200, 1800], "mc-gwagon": [800, 1200, 1685], "mc-heli": [800, 1200, 1717], "mc-tracker": [800, 1200, 1717] };
  const ssOf = (s) => { const k = VAR[bs(s)]; return k ? VW[k].map((w) => `${k}-${w}.webp ${w}w`).join(", ") : (window.TML_SS ? TML_SS(s) : ""); };
  const sizesOf = (im, el) => { const q = (x) => im.closest(x) || (el && el.closest(x)); return q(".vs-s,.du-bg,.ka-day,.zm-win,.zm-next,.hero-bg") ? "100vw" : q(".ch-strip,.sa-th,.sd-line") ? "(max-width:860px) 150px, 16vw" : q(".fin-wall") ? "(max-width:860px) 30vw, 26vw" : q(".ab-in,.sa-prev,.fp,.ix-side") ? "(max-width:860px) 36vw, 22vw" : "(max-width:860px) 62vw, 50vw"; };
  const applySS = (root, el) => $$("img", root).forEach((im) => { if (im.srcset) return; const v = ssOf(im.getAttribute("src") || ""); if (v) { im.sizes = sizesOf(im, el); im.srcset = v; } });
  const put = (el, html) => { const t = document.createElement("template"); t.innerHTML = html; applySS(t.content, el); el.append(document.importNode(t.content, true)); };
  const img = (p, eager) => `<img src="${p.src}" alt="${esc(p.alt || "")}"${eager ? "" : ' loading="lazy"'} decoding="async" />`;
  const btn = (p) => `<button type="button" class="print" data-gi="${p.gi}" style="--ar:${AR[bs(p.src)] || 1.5}" aria-label="Open photo: ${esc(p.t)}">${img(p)}</button>`;
  const deco = (p, cls, style, eager) => `<div class="print ${cls || ""}" style="--ar:${AR[bs(p.src)] || 1.5};${style || ""}">${img(p, eager)}</div>`;
  const capHTML = `<div class="cap"><p class="cap-k"></p><h3 class="cap-t"></h3><p class="cap-s"></p><p class="cap-x"></p></div>`;

  /* ---------- render ---------- */
  /* Johannesburg, Cape Town and Hyderabad share one pinned scene when they follow each other */
  /* phones: every chapter's photos simply sit in the page and move with the finger, one to one. Nothing is pinned, swapped or snapped, so there is nothing to jump; the way they settle in is pure CSS (light.css, .fl-) */
  const FLOW = matchMedia(HAND).matches;
  const flow = (c) => { const n = c.photos.length, P = c.photos, full = LAYOUT[c.id] === "duo";
    return `${full ? `<div class="fl-bg"><button type="button" data-gi="${P[0].gi}" aria-label="Open photo: ${esc(P[0].t)}"><img src="${P[0].src}" alt="${esc(P[0].alt || "")}" decoding="async" /></button></div>` : ""}${c.id === "india" ? `<div class="fl-bloom" aria-hidden="true">${[2, 1, 0, 3, 4, 5].filter((k) => P[k]).map((k, i) => btn(P[k]).replace("<button ", `<button tabindex="-1" `).replace("--ar:", `--i:${i};--ar:`)).join("")}</div>` : ""}<div class="fl">${P.map((p, i) => `<figure class="fl-i${full && !i ? " fl-first" : ""}">${full && !i ? "" : btn(p)}<figcaption class="fl-cap"><p class="cap-k">${esc(c.name)} — ${i + 1} / ${n}</p><h3 class="cap-t">${esc(p.t)}</h3>${p.story ? `<p class="cap-s">${esc(p.story)}</p>` : ""}${p.exif ? `<p class="cap-x">${esc(p.exif)}</p>` : ""}</figcaption></figure>`).join("")}</div>`; };
  /* wide scenery: an upright phone only ever sees the middle, so it gets just the middle (-m files) and unpacks a third as much */
  const CROP = FLOW && innerWidth / LOCK.l < 0.6; if (CROP) document.documentElement.classList.add("crop");   /* squarer screens (open foldables, tablets) see more of the sides and keep the full width */
  const pic = (k) => CROP ? `<picture><source srcset="${k}-m.webp" />` : "<picture>";
  const JOIN = !!(zoom && CH[2] && CH[0].photos[0].src === "sa-tower.jpg" && CH[1].id === "capetown" && CH[2].id === "india");
  const JK = JOIN && !!CH[3] && CH[3].id === "kashmir" && CH[3].photos[0].src === "kas-peaks.jpg";   /* ...and Kashmir joins on: the camera climbs out of Hyderabad through the cloud */
  const kaScene = (c) => { const im = (k, x) => `${k === "kas-cloud" ? "" : pic(k)}<img ${x || ""} src="${k}.webp" srcset="${k}-sm.webp 1000w, ${k}.webp 1600w" sizes="max(100vw, 134vh)" alt="" loading="lazy" decoding="async" />${k === "kas-cloud" ? "" : "</picture>"}`; return `<div class="hy ka" id="ka" aria-hidden="true"><div class="ka-in" id="kaI"><div class="ka-w">${im("kas-dawn", 'class="ka-dawn"')}</div><div class="hy-clip"><div class="hy-word ka-word" id="kaW">${[...c.name].map((l, i) => `<span style="--d:${Math.abs(i - (c.name.length - 1) / 2) * 80}ms"><b>${esc(l)}</b></span>`).join("")}</div></div><div class="ka-w">${im("kas-ridge")}</div><div class="ka-w ka-day" id="kaD"><img src="${c.photos[0].src}" alt="" loading="lazy" decoding="async" /></div></div><div class="ka-veil" id="kaV"></div><img class="ka-c" id="kaA" src="kas-cloud.webp" alt="" loading="lazy" decoding="async" /><img class="ka-c ka-c2" id="kaB" src="kas-cloud.webp" alt="" loading="lazy" decoding="async" /><div class="sn sn1"><i></i></div><div class="sn sn2"><i></i></div><div class="sn sn3"><i></i></div></div>`; };
  const hyScene = (c) => `<div class="hy" id="hy" aria-hidden="true"><div class="hy-sky" id="hyK"></div>${JK ? `<div class="hy-cold" id="hyC"></div>` : ""}<div class="hy-clip"><div class="hy-word" id="hyW">${[...c.name].map((l, i) => `<span style="--k:${i};--o:${(i * 5) % 9};--t:${[-7, 5, -4, 8, -6, 4, -8, 6, -5][i % 9]}deg"><b>${esc(l)}</b></span>`).join("")}</div></div><div class="hy-land" id="hyL">${JOIN ? `<img class="hy-tail" src="hyd-tail.webp" alt="" loading="lazy" decoding="async" />` : ""}<img src="hyd-skyline.webp" srcset="hyd-skyline-sm.webp 1000w, hyd-skyline.webp 1600w" sizes="(max-width:860px) 175vw, 112vw" alt="" loading="lazy" decoding="async" />${JK ? `<img class="hy-white" id="hyN" src="hyd-snow.webp" srcset="hyd-snow-sm.webp 1000w, hyd-snow.webp 1600w" sizes="(max-width:860px) 175vw, 112vw" alt="" loading="lazy" decoding="async" />` : ""}</div><div class="hy-foot" id="hyG"></div>${JK ? `<div class="hy-frost" id="hyO"></div>` : ""}<div class="hy-shade" id="hyS"></div></div>`;
  $("#ixList").innerHTML = CH.map((c, i) => `<li style="--i:${i};--c:var(--lt-${c.id})"><a href="#${c.id}" data-i="${i}">${esc(c.name)}<span class="ix-meta">${esc(c.place)}</span></a></li>`).join("");
  put($("#ixA"), CH.map((c, i) => deco(c.photos[0], "ix-p" + (i ? "" : " on"))).join(""));
  put($("#ixB"), CH.map((c, i) => deco(c.photos[1] || c.photos[0], "ix-p" + (i ? "" : " on"))).join(""));
  put($("#chapters"), CH.map((c, ci) => {
    const ly0 = LAYOUT[c.id] || CYCLE[ci % CYCLE.length], ly = FLOW && ly0 !== "street" && ly0 !== "mosaic" ? "flow" : ly0, n = c.photos.length, P = c.photos; let body, wrap = "pin";
    if (ly === "street") return `<div id="rideSlot"></div>`;   /* Machines lives inside the ride section: "Getting there" first, then the machines over the videos */
    if (ly === "flow") { wrap = "fl-w"; body = flow(c); }
    else if (ly === "stack") body = `<div class="st-word" aria-hidden="true"><span>${esc(P[0].t)}</span></div><div class="st-pile">${P.map(btn).join("")}</div>${c.id === "nature" ? `<i class="nt-fog" aria-hidden="true"></i>` : ""}${capHTML}`;
    else if (ly === "wall") {
      const rows = n >= 4 && ROWS[c.id] !== 1 ? [P.filter((_, i) => i % 2 === 0), P.filter((_, i) => i % 2 === 1)] : [P];
      body = `<div class="wl-bg" aria-hidden="true"><div class="wl-ghost">${esc(c.name)}</div></div>` + rows.map((r, ri) => `<div class="wl-row${rows.length === 1 ? " solo" : ri ? " r2" : ""}">${r.map((p) => `<figure class="wl-item">${btn(p)}<figcaption><b>${esc(p.t)}</b><span>${esc(p.exif)}</span></figcaption></figure>`).join("")}</div>`).join("");
    } else if (ly === "depth") body = `${c.id === "india" ? "" : `<div class="dp-word" data-fit="100" aria-hidden="true"><span>${esc(c.name)}</span></div>`}<div class="dp-world">${P.map(btn).join("")}</div>${capHTML}`;
    else if (ly === "duo") body = `<div class="du-bg"><button type="button" data-gi="${P[0].gi}" aria-label="Open photo: ${esc(P[0].t)}"><img src="${P[0].src}" alt="${esc(P[0].alt || "")}" decoding="async" /></button></div>${P.slice(1).map((p) => `<div class="du-pr">${btn(p)}</div>`).join("")}<div class="cap cap-du"><p class="cap-k"></p><h3 class="cap-t"></h3><p class="cap-s"></p><p class="cap-x"></p><div class="du-num" aria-hidden="true"></div><div class="du-ticks" aria-hidden="true">${P.map(() => "<i><b></b></i>").join("")}</div></div>`;
    else if (ly === "column") body = `<div class="cl-col">${P.map((p) => `<div class="cl-it">${btn(p)}</div>`).join("")}</div>${capHTML}`;
    else if (ly === "split") body = `<div class="sl-media">${P.map((p, i) => `<button type="button" class="sl-img" data-gi="${p.gi}" aria-label="Open photo: ${esc(p.t)}" style="z-index:${i + 1}">${img(p)}</button>`).join("")}</div><div class="sl-side"><ol class="sl-list" aria-label="${esc(c.name)} photos">${P.map((p, i) => `<li><button type="button" data-go="${i}">${esc(p.t)}</button></li>`).join("")}</ol>${capHTML}</div>`;
    else { wrap = "ms-wrap"; const cols = [[], [], []]; P.forEach((p, i) => cols[i % 3].push(p)); body = `<div class="ms-ghost" aria-hidden="true"><div data-fit="100"><span>${esc(c.name)}</span></div></div><div class="ms-grid">${cols.map((col) => `<div class="ms-col">${col.map((p) => `<figure class="ms-item">${btn(p)}<figcaption><b>${esc(p.t)}</b><span>${esc(p.exif)}</span></figcaption></figure>`).join("")}</div>`).join("")}</div>`; }
    const lead = ci === 0 && zoom;
    const head = lead ? "" : `<header class="ch-head">${c.id === "moments" ? "" : `<div class="ch-strip" aria-hidden="true"><div class="cs-in">${strip(c)}</div></div>`}<h2 class="ch-name" data-fit="100"><span>${esc(c.name)}</span></h2><div class="ch-meta" data-rv=""><p>${esc(c.place)} · ${n} frames</p><p class="ch-intro">${esc(c.intro)}</p></div></header>`;
    /* Nature: the chapter plays over one tall film of fog pouring off a ridge. Its name rises behind the mountains, then the view sinks through the fog as the photos turn. */
    if (c.id === "nature") {
      const nh = `<div class="nt" id="nt" aria-hidden="true"><div class="nt-w" id="ntW"><video id="ntV" muted loop playsinline preload="none" poster="nature-poster.webp" data-src="nature.mp4" data-src-p="nature-p.mp4"></video><div class="nt-word"><span id="ntN">${esc(c.name)}</span></div><img class="nt-ridge" src="nature-ridge.webp" alt="" decoding="async" /></div><div class="nt-shade" id="ntS"></div></div><header class="ch-head nt-head"><div class="ch-strip" aria-hidden="true"><div class="cs-in">${strip(c)}</div></div><h2 class="vh">${esc(c.name)}</h2><p class="nt-meta">${esc(c.place)} · ${n} frames</p></header>`;
      return `<section class="ch ch-nt" id="${c.id}" data-screen-label="${esc(c.name)}">${nh}<div class="ly ly-${ly}" data-ly="${ly}" data-ci="${ci}" style="--n:${n}"><div class="${wrap}">${body}</div></div></section>`;
    }
    /* Hyderabad: opens on the skyline at dusk. The name appears in the sky, drops letter by letter behind the domes, and then the photos fly in over the city. */
    if (c.id === "india") { const joined = JOIN && ci === 2;
      const hh = `${joined ? "" : hyScene(c)}<header class="ch-head hy-head">${joined ? "" : `<div class="ch-strip" aria-hidden="true"><div class="cs-in">${strip(c)}</div></div>`}<h2 class="vh">${esc(c.name)}</h2><p class="hy-meta">${esc(c.place)} · ${n} frames</p></header>`;
      return `<section class="ch ch-hy${joined ? " ch-hj" : ""}" id="${c.id}" data-screen-label="${esc(c.name)}">${hh}<div class="ly ly-${ly}" data-ly="${ly}" data-ci="${ci}" style="--n:${n}"><div class="${wrap}">${body}</div></div></section>${joined && !JK ? "</div>" : ""}`;
    }
    /* Johannesburg: picks up exactly where the zoom ends (The Tower, full screen). The camera tilts up into the clouds, the name appears, the city rises back and the letters drop behind it. */
    if (lead && P[0].src === "sa-tower.jpg") {
      const ss = (k) => `src="${k}.webp" srcset="${k}-sm.webp 1000w, ${k}.webp 1600w" sizes="max(100vw, 150vh)" alt="" loading="lazy" decoding="async"`, sl = (k) => ss(k).replace("1600w\"", `1600w, ${k}-lg.webp 2400w"`), n2 = c.name.length;
      const cc = CH[1] && CH[1].id === "capetown" ? CH[1] : null, hc = JOIN ? CH[2] : null;   /* Cape Town plays on the same pinned scene: the skyline sinks, Table Mountain rises under the same storm */
      const jh = `<div class="hy jo" id="jo" aria-hidden="true"><div class="jo-w jo-sky" id="joK">${pic("jhb-sky")}<img id="joA" ${ss("jhb-sky")} /></picture>${pic("ct-sky")}<img id="joL" ${ss("ct-sky")} /></picture>${cc ? `${pic("ct-morning")}<img id="joMo" ${ss("ct-morning")} /></picture>` : ""}${pic("jhb-sky-dusk")}<img id="joN" ${ss("jhb-sky-dusk")} /></picture></div><div class="jo-dusk" id="joD"></div>${cc ? `<div class="cp-glow" id="ctG"></div>` : ""}${hc ? `<div class="hy-sky" id="joH"></div>` : ""}<div class="hy-clip"><div class="hy-word jo-word" id="joW">${[...c.name].map((l, i) => `<span style="--i:${i};--o:${(i * 5) % n2};--t:${[-7, 5, -4, 8, -6, 4, -8, 6, -5][i % 9]}deg"><b>${esc(l)}</b></span>`).join("")}</div>${cc ? `<div class="hy-word cp-word" id="ctW">${[...cc.name].map((l, i) => l === " " ? `<i></i>` : `<span style="--o:${i};--t:${[5, -4, 7, -5, 0, -6, 4, -7, 5][i % 9]}deg"><b>${esc(l)}</b></span>`).join("")}</div>` : ""}</div><div class="jo-cloud" id="joV"><img src="jhb-cloud.webp" alt="" loading="lazy" decoding="async" /></div>${cc ? `<div class="cp-m" id="ctT"><img id="ctN" src="ct-table.webp" srcset="ct-table-sm.webp 1000w, ct-table.webp 1566w" sizes="(max-width:860px) 240vw, max(104vw, 176vh)" alt="" loading="lazy" decoding="async" /><img id="ctD" src="ct-day.webp" srcset="ct-day-sm.webp 1000w, ct-day.webp 1566w" sizes="(max-width:860px) 240vw, max(104vw, 176vh)" alt="" loading="lazy" decoding="async" /><img class="cp-l" src="ct-lights.webp" alt="" loading="lazy" decoding="async" />${hc ? `<img class="cp-tail" src="ct-tail.webp" alt="" loading="lazy" decoding="async" />` : ""}</div>` : ""}<div class="jo-w jo-city" id="joC">${pic("jhb-city-dusk")}<img ${ss("jhb-city-dusk")} /></picture>${pic("jhb-city")}<img id="joB" ${sl("jhb-city")} /></picture></div><div class="hy-shade" id="joS"></div></div>${hc ? hyScene(hc) : ""}${JK ? kaScene(CH[3]) : ""}`, jo2 = `<header class="ch-head hy-head jo-head"><h2 class="vh">${esc(c.name)}</h2><p class="hy-meta" id="joM">${esc(c.place)} · ${n} frames</p></header>`;
      return `<div class="jc">${jh}<section class="ch ch-lead ch-hy ch-jo" id="${c.id}" data-screen-label="${esc(c.name)}" data-pre="zoom">${jo2}<div class="ly ly-${ly}" data-ly="${ly}" data-ci="${ci}" style="--n:${n}"><div class="${wrap}">${body}</div></div></section>${cc ? "" : "</div>"}`;
    }
    if (JK && ci === 3) return `<section class="ch ch-ka" id="${c.id}" data-screen-label="${esc(c.name)}"><header class="ch-head hy-head ka-head"><h2 class="vh">${esc(c.name)}</h2><p class="hy-meta" id="kaM">${esc(c.place)} · ${n} frames</p></header><div class="ly ly-${ly}" data-ly="${ly}" data-ci="${ci}" style="--n:${n}"><div class="${wrap}">${body}</div></div></section></div>`;
    if (c.id === "capetown" && ci === 1 && zoom && CH[0].photos[0].src === "sa-tower.jpg") return `<section class="ch ch-ct" id="${c.id}" data-screen-label="${esc(c.name)}"><header class="ch-head hy-head cp-head"><h2 class="vh">${esc(c.name)}</h2><p class="hy-meta" id="ctM">${esc(c.place)} · ${n} frames</p></header><div class="ly ly-${ly}" data-ly="${ly}" data-ci="${ci}" style="--n:${n}"><div class="${wrap}">${body}</div></div></section>${JOIN ? "" : "</div>"}`;
    return `<section class="ch${lead ? " ch-lead" : ""}" id="${c.id}" data-screen-label="${esc(c.name)}"${lead ? ' data-pre="zoom"' : ""}>${head}<div class="ly ly-${ly}" data-ly="${ly}" data-ci="${ci}" style="--n:${n}"><div class="${wrap}">${body}</div></div></section>`;
  }).join(""));
  /* Android: Chrome keeps every moving layer as tiles at the phone's full resolution, inside a fixed budget. Johannesburg alone went over it (skies, towers, cloud and shading, all full screen), so blocks of the picture
     dropped out and came back while scrolling. There the scenery is drawn once onto canvases of its own size, which are stretched by the graphics chip and never cut into tiles; soft gradients become tiny canvases. */
  const BIG = !FLOW && !TOUCH && innerWidth * (window.devicePixelRatio || 1) >= 1900;   /* Retina MacBooks and large monitors: four times the pixels, so the same scenes go over the same budget there */
  const DROID = (BIG || (/Android/i.test(navigator.userAgent) && TOUCH)) && !!window.HTMLCanvasElement;
  if (DROID) {
    document.documentElement.classList.add("droid");
    $$("#jo img,#hy img,#ka img").forEach((im) => {
      const pc = im.parentElement.tagName === "PICTURE" ? im.parentElement : null, so = pc && pc.querySelector("source"), c = document.createElement("canvas"), src = im.getAttribute("src"), set = so ? so.getAttribute("srcset") : im.getAttribute("srcset"), sz = im.sizes;
      if (im.id) c.id = im.id; c.className = im.className; c.width = c.height = 1; c.setAttribute("aria-hidden", "true"); if (/^hyd-/.test(src)) c.style.aspectRatio = /tail/.test(src) ? "" : "1600/832";
      c._drop = () => { c._want = false; c.width = c.height = 1; };
      c._load = () => { if (c._want) return; c._want = true; const q = new Image(); q.decoding = "async"; q.onload = () => { if (!c._want) return; const w = q.naturalWidth, h = q.naturalHeight, k = c._k || 1, W = Math.round(w * k), H = Math.round(h * k); c.style.aspectRatio = w + "/" + h; c.width = W; c.height = H; c.getContext("2d").drawImage(q, 0, 0, W, H); c.classList.add("ld"); }; q.onerror = () => { c._want = false; };
        /* the file whose own pixels are closest to what the screen can show; natural size, not the density-corrected one */
        const L = (set || "").split(",").map((x) => x.trim().split(/\s+/)).filter((x) => x[0]), big = L.filter((x) => parseInt(x[1], 10) <= (BIG && im.id === "joB" ? 2400 : 1600)).pop() || L[0]; q.src = big ? big[0] : src; };
      (pc || im).replaceWith(c);
    });
    $$(".hy .hy-sky,.hy .hy-shade,.hy .jo-dusk,.hy .hy-cold,.hy .hy-frost,.hy .hy-foot,.hy .ka-veil").forEach((el) => {
      const m = /^linear-gradient\((.*)\)$/.exec(getComputedStyle(el).backgroundImage); if (!m) return; const parts = m[1].match(/(?:[^,(]|\((?:[^()]|\([^()]*\))*\))+/g).map((x) => x.trim()); let up = false; if (/^to |deg$/.test(parts[0])) { const d0 = parts.shift(); if (d0 === "to top" || d0 === "0deg") up = true; else if (d0 !== "to bottom" && d0 !== "180deg") return; }
      const c = document.createElement("canvas"); c.width = 132; c.height = 256; const x = c.getContext("2d"), g = x.createLinearGradient(0, up ? 256 : 0, 0, up ? 0 : 256); const st = parts.map((q) => { const z = /^(.*?)(?:\s+(-?[\d.]+)%)?$/.exec(q); return [z[1], z[2] == null ? null : +z[2] / 100]; }); if (st[0][1] == null) st[0][1] = 0; if (st[st.length - 1][1] == null) st[st.length - 1][1] = 1;
      st.forEach((q, i) => { if (q[1] == null) { let j = i; while (st[j][1] == null) j++; q[1] = st[i - 1][1] + (st[j][1] - st[i - 1][1]) / (j - i + 1); } });
      try { st.forEach((q) => g.addColorStop(Math.max(0, Math.min(1, q[1])), q[0])); } catch (e) { return; } x.fillStyle = g; x.fillRect(0, 0, 132, 256); c.className = "gr"; el.style.background = "none"; el.append(c);
    });
  }
  { const slot = $("#rideSlot"), ride = $("#ride"); if (slot && ride) slot.replaceWith(ride); }
  if (zoom && CH[0]) { const c = CH[0], p = c.photos[0], mm = (x) => +((x && x.exif || "").match(/(\d+)\s*mm/) || [])[1], f0 = mm(ALL.find((q) => q.src === "ct-aerial.jpg")), f1 = mm(p), LENS = f0 && f1 && f1 > f0 ? [f0, f1, p.exif.split("·").slice(1).map((x) => x.trim()).join(" · ")] : null;   /* the real focal lengths of the aerial just seen and of this photo */
    if (LENS) { zoom.dataset.f0 = f0; zoom.dataset.f1 = f1; }
    put($(".zm-pin", zoom), `<div class="zm-field" id="zmField" aria-hidden="true"><div class="zm-next" id="zmNext"><img src="${p.src}" alt="" decoding="async" /></div>${LENS ? `<div class="zm-af" id="zmAf"><i></i><i></i><i></i><i></i></div>` : ""}<div class="zm-lbl" id="zmLbl"><div>${LENS ? `<p class="zm-mm"><b id="zmMm">${LENS[0]}</b><small>mm</small></p><p class="zm-x">${esc(LENS[2])}</p>` : ""}</div></div></div>${$("#jo") ? "" : `<div class="zm-head" id="zmHead"><h2 class="zm-name" data-fit="100"><span>${esc(c.name)}</span></h2><div class="ch-meta"><p>${esc(c.place)} · ${c.photos.length} frames</p><p class="ch-intro">${esc(c.intro)}</p></div></div>`}`); }
  const bySrc = (s) => ALL.find((p) => bs(p.src) === s);
  /* About: a full bento of photos, numbers and places */
  const p2 = (n) => String(n).padStart(2, "0");
  const abPh = (s, cls) => { const p = bySrc(s); return p ? `<button type="button" class="ab-ph ${cls}" data-gi="${p.gi}" data-rv="" aria-label="Open photo: ${esc(p.t)}"><img src="${p.src}" alt="${esc(p.alt || "")}" loading="lazy" decoding="async" /><span class="ab-tag mono">${esc(p.t)} · ${esc(p.ch)}</span></button>` : `<div class="ab-card ${cls}"></div>`; };
  const mm = ALL.map((p) => +((p.exif || "").match(/(\d+)mm/) || [])[1]).filter(Boolean);
  const abEl = $("#abBento");
  if (abEl) put(abEl, [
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
  ].join(""));
  const names = CH.map((c) => `<span>${esc(c.name)}</span>`).join(""); $("#tm").innerHTML = names + names + names + names;
  const PHONE = matchMedia(HAND).matches;   /* phones: fewer moving image rows = far less memory, no tab reloads */
  const mqRow = (list) => { let h = list.slice(); if (PHONE) { /* only as many prints as it takes to cross the slanted wall once, then the loop repeats them */ const sum = () => h.reduce((a, p) => a + (AR[bs(p.src)] || 1.5), 0), need = 2.35 * innerWidth / (0.325 * Math.min(innerHeight, 1000) - 10); while (h.length > 3 && sum() - (AR[bs(h[h.length - 1].src)] || 1.5) > need) h.pop(); while (h.length && sum() < need) h = h.concat(list.slice(0, 2)); return [...h, ...h].map((p) => deco(p)).join(""); } if (TOUCH) { const sum = () => h.reduce((a, p) => a + (AR[bs(p.src)] || 1.5), 0), need = 1.4 * innerWidth / (0.315 * innerHeight - 10); while (h.length > 4 && sum() - (AR[bs(h[h.length - 1].src)] || 1.5) > need) h.pop(); while (h.length && sum() < need) h = h.concat(list.slice(0, 2)); return [...h, ...h].map((p) => deco(p)).join(""); } while (h.length && h.length < 10) h = h.concat(list); return [...h, ...h].map((p) => deco(p)).join(""); };
  /* closing wall: rows of moving prints, each a different share of the photos, alternating direction and speed (three rows on phones, four on computers) */
  const MQ = PHONE ? 3 : 4, mqs = Array.from({ length: MQ }, (_, k) => ALL.filter((_, i) => i % MQ === k));
  [0, 1, 2, 3].forEach((k) => { const el = $("#mq" + (k + 1)), list = mqs[k]; if (!el) return; if (!list) { el.parentElement.style.display = "none"; return; } if (PHONE) list.splice(11); put(el, mqRow(list)); el.style.setProperty("--dur", Math.max(10, list.length) * [8, 9.5, 8.8, 10][k] + "s"); });

  /* hero field: one print per chapter in turn, scattered in depth */
  const mobQ = matchMedia(HAND);
  /* phones: one fixed screen height. Chrome's address bar slides in and out while you scroll and changes innerHeight;
     using that would nudge every scene and re-measure the page mid-scroll (the jitter and jumps). so SVH is the locked height from the top of this file. */
  let SVH = LOCK.s || innerHeight;
  const VH = () => (LOCK.on ? SVH : innerHeight);
  const fieldEl = $("#field"), FN = Math.min(ALL.length, mobQ.matches ? 9 : 16), picks = [];
  /* hand-picked mix for the opening field (phones show the first 9); anything missing is topped up chapter by chapter */
  const HERO = ["kas-summit.jpg", "mc-heli-1200.jpg", "nat-sunset-1400.jpg", "ind-gate-1200.jpg", "ct-lions.jpg", "mc-tracker-1200.jpg", "sa-jacaranda.jpg", "kas-road-1200.jpg", "mo-ship-1400.jpg", "ct-wave.jpg", "str-911.jpg", "nat-waterfall.jpg", "work-seagull.jpg", "mc-gwagon-1200.jpg", "ct-aerial.jpg", "kas-peaks.jpg"];
  HERO.forEach((s) => { const p = bySrc(s); if (p && picks.length < FN) picks.push(p); });
  for (let r = 0; picks.length < FN && r < 40; r++) for (const c of CH) { const p = c.photos[r]; if (p && picks.length < FN && !picks.includes(p)) picks.push(p); }
  put(fieldEl, picks.map((p, k) => `<div class="fp">${deco(p, "", `--i:${k}`, true)}</div>`).join(""));;
  const field = $$(".fp", fieldEl).map((el, k) => {
    const a = k * 2.39996 + 0.6, rad = 0.19 + 0.31 * Math.sqrt((k + 0.5) / FN);   /* scatter kept inside the screen so no print is cut off */
    let fx = Math.cos(a) * rad * 1.08, fy = Math.sin(a) * rad * 0.84 - 0.04; if (mobQ.matches ? fy > 0.08 : (fx < 0.02 && fy > 0.1)) { fx = mobQ.matches ? fx : -fx + 0.12; fy = -fy * 0.8 - (mobQ.matches ? 0.06 : 0); }
    return { el, x: fx, y: fy, z: 100 - ((k * 37) % 100) * 9, r: ((k * 53) % 13) - 6, s: 0.8 + ((k * 29) % 5) / 10, ph: k * 1.7 };
  });

  /* ---------- sharp, light images: Lanczos-resized WebP variants, picked per screen size and pixel density ---------- */
  /* ---------- images: fade in, learn real ratio ---------- */
  const FIN = { p: 0, m: null, on: null };
  let hyF = false, hyUp = 0, hyA = 0, hyB = 0, joF = 0, joU = 0, joX = 0, hyX = 0, hyD = 0, joH = 0, ctH = 0, ctY = 0, joY0 = 0, jx = 0, jy = 0, ntH = 0;   /* height of the Nature film, re-read after every layout change */
  let mT; const remeasure = () => { clearTimeout(mT); mT = setTimeout(measure, 120); };
  const loaded = (im) => { im.classList.add("ld"); const pr = im.closest(".print"); if (!pr || !im.naturalWidth || pr.closest(".in-pile")) return; const ar = im.naturalWidth / im.naturalHeight; if (Math.abs(ar - (parseFloat(pr.style.getPropertyValue("--ar")) || 1.5)) > 0.02) { pr.style.setProperty("--ar", ar.toFixed(3)); remeasure(); } };
  $$("main img").forEach((im) => { if (im.complete && im.naturalWidth) loaded(im); else { im.addEventListener("load", () => loaded(im), { once: true }); im.addEventListener("error", () => im.classList.add("ld"), { once: true }); } });

  /* ---------- measuring ---------- */
  const LYS = $$(".ly:not(.ly-street):not(.ly-flow)").map((el) => { const type = el.dataset.ly; return { el, type, c: CH[+el.dataset.ci], items: $$(type === "column" ? ".cl-it" : type === "split" ? ".sl-img" : type === "duo" ? ".du-bg button,.du-pr" : ".print", el), rows: $$(".wl-row", el).map((r) => ({ el: r, over: 0 })), ghost: $(".wl-ghost", el), cap: $(".cap", el), nav: $$("[data-go]", el), col: $(".cl-col", el), cols: $$(".ms-col", el), word: $(".st-word span", el), num: $(".du-num", el), ticks: $$(".du-ticks b", el), cs: [], sp: 0, ci: -1 }; });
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
  const _m = measure; measure = function () { _m(); measureStreet(); ntH = 0; hyF = false; joF = 0; FIN.m = null; if (typeof frame === "function") frame.dirty = true; };
  let lastW = innerWidth;
  measure(); addEventListener("resize", () => { if (LOCK.on && innerWidth === lastW) return; lastW = innerWidth; frame.zh = 0; if (LOCK.on || mobQ.matches) LOCK.set(); SVH = LOCK.s || innerHeight; remeasure(); }); addEventListener("load", measure);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) remeasure(); });
  if (window.ResizeObserver) new ResizeObserver(remeasure).observe(document.documentElement);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  /* ---------- captions ---------- */
  function setCap(L, i) {
    if (L.ci === i || !L.cap) return; L.ci = i; L.nav.forEach((b, k) => { b.classList.toggle("on", k === i); if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); const p = L.c.photos[i], k = L.cap.children;
    k[0].textContent = `${L.c.name} — ${i + 1} / ${L.c.photos.length}`; k[1].textContent = p.t; k[2].textContent = p.story || ""; k[3].textContent = p.exif || ""; if (L.word) L.word.textContent = p.t;
    /* Kashmir lockup: the frame number rolls in, the title rises word by word */
    if (L.num) { k[0].textContent = L.c.name;   /* Kashmir: no photo count, just the chapter name */ k[1].innerHTML = esc(p.t).split(" ").map((w, d) => `<span class="w"><span style="--d:${d}">${w}</span></span>`).join(" "); }
    if (!reduce) { if (!L.cap.classList.contains("sw")) L.cap.classList.add("sw"); else if (L.cap.getAnimations) L.cap.getAnimations({ subtree: true }).forEach((a) => { a.cancel(); a.play(); }); else { L.cap.classList.remove("sw"); void L.cap.offsetWidth; L.cap.classList.add("sw"); } }
  }
  LYS.forEach((L) => setCap(L, 0));

  /* ---------- one loop drives everything ---------- */
  const CSS_SCROLL = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  const strips = $$(".cs-in"), zF = $("#zmField"), zN = $("#zmNext"), zL = $("#zmLbl"), zH = $("#zmHead"), zMm = $("#zmMm"), zAf = $("#zmAf"), zCn = $$("i", zAf || document.createElement("i")), zF0 = +zoom?.dataset.f0, zF1 = +zoom?.dataset.f1, zWin = $("#zoomImg"), zA = $("#zmA"), zB = $("#zmB"), eqS = $(".eq"), ctS = $("#contact"),  heroBg = $("#heroBg");
  const hero = $("#hero"), word = $("#heroWord"), copy = $("#heroCopy"), cue = $("#heroCue"), progEl = $("#prog");
  /* headings that lean with the scroll: only the ones on screen are touched, so the rest of the page is never restyled */
  const skEls = $$(".ch-name,.sv-name,.ab-title,.eq-q,.ct-big,.zm-name,.ms-ghost [data-fit],.hero-copy h1");
  { const io = new IntersectionObserver((es) => es.forEach((e) => { e.target._in = e.isIntersecting; }), { rootMargin: "20% 0px" }); skEls.forEach((el) => io.observe(el)); }
  const finPl = $("#finPlane"), finRows = $$(".mq", finPl), finAf = $("#finAf"), finBr = $$("i", finAf), finPin = $("#finPin");
  const finEnd = () => ctS.getBoundingClientRect().bottom + scrollY - innerHeight;
  /* the moving rows only run while the closing screen is near; tabbing into it brings the finished layout up */
  new IntersectionObserver((es) => es.forEach((e) => ctS.classList.toggle("run", e.isIntersecting)), { rootMargin: "60% 0px" }).observe(ctS);
  ctS.addEventListener("focusin", (e) => { if (FIN.p < 0.95 && e.target.matches(":focus-visible")) scrollTo(0, finEnd()); });
  const soft01 = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, KO = 1.05, KS = 1.45, slow = (x) => x > 0 ? x / KS : x,   /* KS: how much further you scroll for the climb from Hyderabad to Kashmir */
     hyC = $("#hyC"), hyN = $("#hyN"), hyO = $("#hyO"), snE = $$(".ka .sn"), SNT = [380, 560, 760], SNK = [0.55, 0.95, 1.5];
  const kaEl = $("#ka"), kaSec = kaEl && $(".ch-ka"), kaLy = kaSec && $(".ly", kaSec), kaI = $("#kaI"), kaD = $("#kaD"), kaV = $("#kaV"), kaA = $("#kaA"), kaB = $("#kaB"), kaM = $("#kaM"), kaCap = kaLy && $(".cap", kaLy), hyCap = $(".ch-hj .cap"), joMo = $("#joMo");
  const hyEl = $("#hy"), hySec = hyEl && $(".ch-hy:not(.ch-jo)"), hyK = $("#hyK"), hyG = $("#hyG"), hyJ = !!$(".ch-hj"), hyLy = hySec && $(".ly", hySec), hyW = $("#hyW"), hyL = $("#hyL"), hyS = $("#hyS"), hyM = $(".ch-hy:not(.ch-jo) .hy-meta");
  const joEl = $("#jo"), joSec = joEl && $(".ch-jo"), joLy = joSec && $(".ly", joSec), joW = $("#joW"), joK = $("#joK"), joC = $("#joC"), joB = $("#joB"), joD = $("#joD"), joS = $("#joS"), joM = $("#joM"), joN = $("#joN"), joA = $("#joA"), joL = $("#joL"), ctD = $("#ctD"), ctNi = $("#ctN"), joAm = $("#joH"), joV = $("#joV"), joCap = joLy && $(".cap", joLy), ctT = $("#ctT"), ctSc = ctT && $(".ch-ct"), ctLy = ctSc && $(".ly", ctSc), ctW = $("#ctW"), ctG = $("#ctG"), ctMt = $("#ctM");
  const ntSec = $("#nt") && $("#nt").parentElement, ntLy = ntSec && $(".ly", ntSec), ntW = $("#ntW"), ntN = $("#ntN"), ntSh = $("#ntS"), ntM = $(".nt-meta");
  const PL = window.TML_PLACES && !reduce && !LITE ? window.TML_PLACES : null, fxH = PL && hyJ && hyL && hyW ? PL.hyderabad(hyL, hyW, FLOW) : null, fxN = PL && ntW ? PL.wild(ntW, $("#ntV")) : null;
  const rdS = $("#ride"), rdWin = $("#rdWin"), rdCopy = $("#rdCopy"), rdIn = $("#rdIn"), rdBig = $("#rdBig"), rdA = $("#rdA"), rdB = $("#rdB"), rdHud = $("#rdHud"), rdTc = $("#rdTc"), rdBar = $("#rdBar");
  const RD = { act: 0, near: false, playing: false, cutAt: 0, cutLen: 1800, ci: 0, t: 0, cut: null };
  let hs = 0, zs = 0, mx = 0, my = 0, pmx = 0, pmy = 0, snap = true, lastT = 0;
  const ixEl = $("#index"), pinEl = $(".hero-pin");
  /* the cursor itself lives in cursor.js (shared by every page); here the mouse only drives the parallax */
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  /* every box is read once per frame, before anything is written, so the browser never has to lay out twice in one frame */
  const RC = new Map(), rect = (el) => { let r = RC.get(el); if (!r) { r = el.getBoundingClientRect(); RC.set(el, r); } return r; };
  const readAll = () => { RC.clear(); [hero, zoom, eqS, ctS, rdS, ntSec, ntLy, hySec, hyLy, joSec, joLy, ctSc, ctLy, kaSec, kaLy].forEach((e) => e && rect(e)); if (ntW && !ntH) ntH = ntW.offsetHeight; LYS.forEach((L) => rect(L.el)); if (!CSS_SCROLL) strips.forEach((s) => rect(s.parentElement));
    if (ST) { [ST.root, ST.sc, ST.sa].forEach((e) => e && rect(e)); ST.rows.forEach(rect); ST.mrows.forEach(rect); ST.prows.forEach(rect); } };
  const prog = (el, vh) => { const r = rect(el); return { p: clamp(-r.top / Math.max(1, r.height - vh)), vis: r.bottom > -vh * 0.3 && r.top < vh * 1.3 }; };
  /* phones: the page's own glide. The finger still holds the page one to one; what changes is the throw. A flick travels most of a screen and settles gently instead of flying past four photos,
     and because scroll and scenes now move in the same frame, they can never be a frame apart. Falls back to the phone's own scrolling if it can't keep up. */
  const GL = (FLOW || TOUCH) && !reduce && "ontouchstart" in window ? (() => {
    let d = null, g = null, off = false, run = 0, lastEnd = 0, slow = 0, n = 0, pt = 0; const lbx = $("#lb"), free = (e) => off || e.touches.length > 1 || lbx.classList.contains("on") || root0.classList.contains("lock"), root0 = document.documentElement, max = () => root0.scrollHeight - innerHeight;
    addEventListener("touchstart", (e) => { const was = !!g; g = null; d = null; if (free(e)) return; const t = e.touches[0]; d = { x: t.clientX, y: t.clientY, c: t.clientY, s: scrollY, m: false, was, h: [[e.timeStamp, t.clientY]] }; }, { passive: true });
    addEventListener("touchmove", (e) => {
      if (!d) return; if (free(e) || !e.cancelable) { d = null; return; } const t = e.touches[0], dy = t.clientY - d.y;
      if (!d.m) { if (scrollY <= 0 && dy > 0) { d = null; return; }   /* pull to refresh stays the browser's */ if (Math.abs(dy) >= 3) { d.m = true; d.y = t.clientY; d.s = scrollY; } }
      e.preventDefault(); d.c = t.clientY; d.h.push([e.timeStamp, t.clientY]); if (d.h.length > 12) d.h.shift();
    }, { passive: false });
    const end = (e) => {
      const q = d; d = null; if (!q) return; if (!q.m) { if (q.was && e.cancelable) e.preventDefault(); return; }   /* a touch that only stops the glide is not a tap on a photo */
      const now = e.timeStamp, h = q.h.filter((p) => now - p[0] < 150); if (h.length < 2 || now - h[h.length - 1][0] > 100) return;
      const v = (h[0][1] - h[h.length - 1][1]) / Math.max(8, h[h.length - 1][0] - h[0][0]); if (Math.abs(v) < 0.08) return;
      const dir = Math.sign(v); run = now - lastEnd < 1300 && dir === GL_dir ? Math.min(run + 1, 2) : 0; GL_dir = dir; lastEnd = now;   /* flick after flick in one direction reaches a little further each time */
      const cap = Math.max(SVH, 560) * [0.72, 0.95, 1.2][run], D = cap * Math.tanh(Math.abs(v) * 380 / cap) * dir, y0 = scrollY; g = { y0, D: clamp(y0 + D, 0, max()) - y0, t0: 0, T: clamp(3 * Math.abs(D) / Math.abs(v), 800, 1250) };
    };
    let GL_dir = 0; addEventListener("touchend", end, { passive: false }); addEventListener("touchcancel", () => { d = null; }); addEventListener("wheel", () => { g = null; }, { passive: true }); addEventListener("click", () => { g = null; });
    return { step(t) {
      if (d && d.m) { const y = clamp(d.s + d.y - d.c, 0, max()); if (Math.abs(y - scrollY) >= 0.5) scrollTo({ top: y, behavior: "instant" }); }
      else if (g) { if (!g.t0) g.t0 = t - 16; const u = Math.min(1, (t - g.t0) / g.T), y = g.y0 + g.D * (1 - Math.pow(1 - u, 3)); scrollTo({ top: y, behavior: "instant" }); if (u >= 1) g = null; }
      if ((d && d.m) || g) { if (pt) { n++; slow += t - pt; } pt = t; if (n >= 90) { if (slow / n > 42) { off = true; g = d = null; } n = slow = 0; } } else pt = 0;
    } };
  })() : null;
  function frame(t) {
    if (GL) GL.step(t);
    const dt = Math.min(0.05, Math.max(0.001, (t - (lastT || t - 16)) / 1000)); lastT = t;
    const mob = mobQ.matches, sy = scrollY;
    /* phones: when nothing scrolled and nothing is mid-animation, do no work at all this frame */
    if (mob && !snap && !frame.dirty && !frame.busy && sy === frame.ly) { if (RD.playing && RD.cut && t - RD.cutAt > RD.cutLen) RD.cut(t); requestAnimationFrame(frame); return; }
    frame.ly = sy; frame.dirty = false; frame.busy = false;
    readAll();
    const vw = innerWidth, vh = VH(), k = reduce || snap || mob ? 1 : 1 - Math.exp(-dt * 6.5), T = reduce || mob ? 0 : t / 1000;
    progEl.style.transform = `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`;
    pmx += (mx - pmx) * 0.06; pmy += (my - pmy) * 0.06;
    if (!reduce && !mob) { const v = (scrollY - (frame.y ?? scrollY)) / dt; frame.y = scrollY; frame.v = (frame.v || 0) + (v - (frame.v || 0)) * 0.12; const sk = clamp(frame.v * -0.0009, -2.2, 2.2).toFixed(2) + "deg", tx = (pmx * 6).toFixed(1) + "px"; if (sk !== frame.sk || tx !== frame.tx) { frame.sk = sk; frame.tx = tx; skEls.forEach((el) => { if (el._in) { el.style.setProperty("--sk", sk); el.style.setProperty("--tx", tx); } }); } }
    const h = prog(hero, vh); if (window.TML_BUILD && TML_BUILD.shut) h.vis = false;   /* the opening film (build.js) covers the hero: nothing behind it needs drawing */ hs += (h.p - hs) * k;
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
    if (!CSS_SCROLL) strips.forEach((s) => { const r = rect(s.parentElement); if (r.bottom < 0 || r.top > vh) return; s.style.transform = `translate3d(${Math.round(-clamp((vh - r.top) / (vh + r.height)) * 0.1 * s.offsetWidth)}px,0,0)`; });
    if (ST) {
      const r0 = rect(ST.root);
      if (r0.bottom > -vh * 0.2 && r0.top < vh * 1.2) {
        if (ST.v === "list" && ST.rows.length) {
          let best = 0, bd = 1e9; ST.rows.forEach((r, i) => { const b = rect(r), d = Math.abs(b.top + b.height / 2 - vh * 0.5); if (d < bd) { bd = d; best = i; } });
          const a = ST.hov >= 0 ? ST.hov : best;
          if (a !== ST.cur) { ST.cur = a; ST.rows.forEach((r, i) => r.classList.toggle("on", i === a)); ST.pimgs.forEach((im, i) => im.classList.toggle("on", i === a)); }
          const rb = rect(ST.rows[a]), tgt = rb.top - rect(ST.sa).top + rb.height / 2;
          ST.y = snap || ST.y == null ? tgt : ST.y + (tgt - ST.y) * k; ST.prev.style.transform = `translate3d(0,${ST.y.toFixed(1)}px,0)`;
        } else if (ST.v === "reel") {
          const q = prog(ST.sc, vh); ST.sp += (q.p - ST.sp) * k; ST.row.style.transform = `translate3d(${(-ST.sp * ST.over).toFixed(1)}px,0,0)`;
        } else if (ST.v === "machines" && ST.mrows.length && !FLOW) {
          /* each machine gets a full screen: the frame rises and straightens as it arrives, its name sweeps through behind it, the one before sinks and darkens */
          ST.mrows.forEach((row, i) => {
            const t = row._t || (row._t = { w: row.querySelector(".mx-word span"), ph: row.querySelector(".mx-ph"), m: row.querySelector(".mx-meta") }), nx = ST.mrows[i + 1], top = rect(row).top;
            if (top > vh) return;
            const cov = nx ? clamp(1 - rect(nx).top / vh) : 0, own = clamp(1 - top / vh), po = ease(own);
            t.ph.style.transform = reduce ? "none" : `translate3d(0,${((1 - po) * 14).toFixed(2)}vh,0) scale(${(0.78 + 0.22 * po - cov * 0.1).toFixed(4)}) rotate(${((1 - po) * (i % 2 ? 4 : -4)).toFixed(2)}deg)`;
            if (!reduce) t.w.style.transform = `translate3d(${((1 - own) * 45 - cov * 45).toFixed(2)}vw,0,0)`;
            t.m.style.opacity = (clamp((own - 0.55) / 0.45) * clamp(1 - cov * 2.5)).toFixed(3);
            /* over the ride videos: the one before fades away instead of going dark, so the footage stays the backdrop */
            const fo = clamp(1 - cov * 1.6).toFixed(3); t.ph.style.opacity = fo; t.w.style.opacity = fo;
          });
        } else if (ST.v === "pile" && ST.prows.length) {
          ST.prows.forEach((row, i) => {
            const t = row._t || (row._t = { tx: row.querySelector(".sp-txt"), f: row.querySelector(".sp-f"), pile: row.querySelector(".sp-pile") }), nx = ST.prows[i + 1];
            const cov = nx ? clamp(1 - rect(nx).top / vh) : 0, own = clamp(1 - rect(row).top / vh);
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
      zs += (zq.p - zs) * Math.max(k, eio(clamp((zq.p - 0.5) / 0.34)));   /* the smoothing lets go before the last step: however fast you scroll, the photo fills the screen before Johannesburg takes its place */ const p = zs, e = ease(clamp(p / 0.26));
      zWin.style.clipPath = e >= 1 ? "none" : `inset(${((1 - e) * 30).toFixed(2)}% ${((1 - e) * 34).toFixed(2)}% round ${((1 - e) * 4).toFixed(1)}px)`;
      zWin.firstElementChild.style.transform = `scale(${(1.1 - e * 0.1 + clamp((p - 0.26) / 0.2) * 0.04).toFixed(4)})`;
      zA.style.transform = `translate3d(${(-e * 18).toFixed(2)}vw,0,0)`; zB.style.transform = `translate3d(${(e * 18).toFixed(2)}vw,0,0)`; zA.parentElement.style.opacity = clamp(1 - (e - 0.35) / 0.3).toFixed(3);
      if (zF) {
        const e2 = eio(clamp((p - 0.32) / 0.16)), lz = eio(clamp((p - 0.42) / 0.18)), e3 = eio(clamp((p - 0.65) / 0.27)), e4 = ease(clamp((p - 0.84) / 0.14));
        zF.style.clipPath = e2 >= 1 ? "none" : `inset(${((1 - e2) * 100).toFixed(2)}% 0 0 0)`;
        const tw = Math.min(vw * (mob ? 0.56 : 0.26), 380, vh * 0.62), th = tw / 1.5, cy = vh * 0.4, iT = (cy - th / 2) * (1 - e3), zh = mob ? (frame.zh || (frame.zh = zF.offsetHeight)) : vh, iB = (zh - cy - th / 2) * (1 - e3), iX = (vw - tw) / 2 * (1 - e3);
        zN.style.clipPath = e3 >= 1 ? "none" : `inset(${iT.toFixed(1)}px ${iX.toFixed(1)}px ${iB.toFixed(1)}px ${iX.toFixed(1)}px round ${((1 - e3) * 2).toFixed(1)}px)`;
        /* the lens: the window first shows the whole view, then zooms in on the tower while the focal length counts up from the last photo's to this one's; the corners lock, and it opens */
        const z0 = zMm ? Math.max(tw / vw, th / (vh * 0.8)) * 1.03 : 1.18; zN.firstElementChild.style.transform = `scale(${(z0 * Math.pow(1.18 / z0, lz) * (1 - e3) + e3).toFixed(4)})`;
        if (zMm) {
          const mmv = String(Math.round(zF0 * Math.pow(zF1 / zF0, lz))); if (zMm.textContent !== mmv) zMm.textContent = mmv;
          const o = 14 + (1 - lz) * 20, L = iX - o, Tp = iT - o, R = vw - iX + o, B = zh - iB + o, lock = lz >= 1 ? "1" : "0"; if (zAf.dataset.ok !== lock) zAf.dataset.ok = lock;
          zCn.forEach((el, i) => { el.style.transform = `translate3d(${(i % 2 ? R - el._w : L).toFixed(1)}px,${(i > 1 ? B - el._w : Tp).toFixed(1)}px,0)`; });
          zAf.style.opacity = (eio(clamp((p - 0.4) / 0.08)) * clamp(1 - e3 * 1.6)).toFixed(3);
        }
        if (zL._top !== (zL._top = Math.round(cy + th / 2 + vh * 0.03))) { zL.style.top = zL._top + "px"; zCn.forEach((el) => { el._w = el.offsetWidth; }); }   /* only changes on resize */ zL.style.opacity = clamp(1 - e3 * 3).toFixed(3);
        zL.firstElementChild.style.transform = `translate3d(0,${((1 - ease(clamp((p - 0.38) / 0.1))) * 110).toFixed(1)}%,0)`;
        if (zH) { zH.style.opacity = e4.toFixed(3); zH.firstElementChild.firstElementChild.style.transform = `translate3d(0,${((1 - e4) * 104).toFixed(1)}%,0)`; zH.style.visibility = e4 > 0 ? "visible" : "hidden"; }
      }
    }
    [eqS].forEach((sec) => { const r = rect(sec); if (r.top > vh || r.bottom < 0) return; const e = reduce ? 1 : ease(clamp((vh - r.top) / (vh * 0.9))); sec.style.clipPath = e >= 1 ? "none" : `inset(0 ${((1 - e) * 7).toFixed(2)}% 0 ${((1 - e) * 7).toFixed(2)}% round ${((1 - e) * 32).toFixed(1)}px)`; });
    /* Johannesburg and Cape Town are one shot on one pinned scene. t counts screens into Johannesburg, c screens into Cape Town (it starts at -1, as the last Johannesburg photo leaves). */
    if (joSec) { const r = rect(joSec), endB = ctLy ? rect(ctLy).bottom : r.bottom, h = hyJ ? -rect(hySec).top / vh : -9, on = r.top <= 1 && endB > (hyJ ? -vh * 0.46 : -vh * 0.2);
      const pan = eio(clamp((h + 0.9) / 1.35)), amb = eio(clamp((h + 0.84) / 0.95)), leave = eio(clamp((h + 0.96) / 0.42));   /* h counts screens into Hyderabad: the ground slides sideways while the sky warms */
      if (hyJ) { const o2 = h > -0.9 && (kaSec ? rect(kaSec).top > vh * (0.42 - KO) * KS : rect(hySec).bottom > -vh * 0.2) ? "1" : "0"; if (hyEl.dataset.on !== o2) hyEl.dataset.on = o2; const fin = h >= 0.452; hyX = (1 - pan) * hyD; if (hyK._f !== fin) { hyK._f = fin; hyK.style.opacity = fin ? "1" : "0"; } const pg = pan.toFixed(3); if (hyG._o !== pg) { hyG._o = pg; hyG.style.opacity = pg; } } if (joEl.dataset.on !== (on ? "1" : "0")) joEl.dataset.on = on ? "1" : "0";   /* takes over from the zoom at the very frame they match */
      if (on || snap || (!joF && r.top < vh * 3)) {   /* measured a little early, so nothing has to be worked out on the frame where the scenes change */
        const op = (el, v) => { v = v < 0.004 ? "0" : v > 0.996 ? "1" : v.toFixed(3); if (el._o !== v) { el._o = v; el.style.opacity = v; el.style.visibility = v === "0" ? "hidden" : ""; } };   /* layers that cannot be seen are not drawn */
        if (!joF) {
          joC.style.left = joC.style.top = joK.style.left = joK.style.top = ""; joH = joC.offsetHeight; joY0 = joC.offsetTop; jx = jy = 0; if (!mob) { const cs = getComputedStyle(joC); jx = parseFloat(cs.left) || 0; jy = parseFloat(cs.top) || 0; joC.style.left = joC.style.top = joK.style.left = joK.style.top = "0"; } const y0 = joY0, H = joH;
          joF = clamp((joW.offsetTop + joW.offsetHeight * 1.02 - (y0 + H * 0.135)) / vh, 0.16, 0.5) * vh;   /* how far to tilt so the name has open sky */
          joW.style.setProperty("--fall", Math.round(y0 + H * 0.88 + vh * 0.03 - joW.offsetTop) + "px");   /* how far a letter drops to be hidden */
          joEl.style.setProperty("--lift", Math.round(-joF * 0.96) + "px");   /* phones: CSS does the rise, so a finger on the screen never waits for script */
          joX = vh * 1.04 - (y0 + H - H * 0.875 * 1.14);   /* how far the skyline sinks to be gone, aerial included */
          if (ctT) { ctH = ctT.offsetHeight; ctY = ctT.offsetTop; if (hyJ) hyD = ctT.offsetLeft + ctT.offsetWidth + ctT.offsetWidth * 0.2 - (hyL.offsetLeft - hyL.offsetWidth / 2); ctW.style.setProperty("--up", Math.round(ctY + ctH * 0.4 - ctW.offsetTop) + "px"); }
        }
        const t = -r.top / vh, lt = rect(joLy).top, run = rect(joLy).height - vh, c = ctSc ? -rect(ctSc).top / vh : -9, cl = ctLy ? rect(ctLy).top / vh : 9;
        const a = eio(clamp((t - 0.03) / 0.74)), b = eio(clamp((vh * 1.3 - lt) / (vh * 0.95))), q = clamp(-lt / run);
        const st = t > 0.4 ? (lt < vh * (mob ? 1.275 : 1.14) ? "fall" : "show") : ""; if (joEl.dataset.s !== st) joEl.dataset.s = st;
        const up = st === "fall" && !mob ? 1 : 0; joU = snap || reduce ? up : joU + (up - joU) * (1 - Math.exp(-dt * 5)); if (Math.abs(up - joU) > 0.002) frame.busy = true; else joU = up;   /* the city comes back up as the letters let go, so they land behind it */
        const sink = eio(clamp((c + 0.96) / 0.66)), rise = ease(clamp((c + 0.7) / 0.82)), lit = eio(clamp((c + 0.92) / 0.6)), dn = clamp(1 - lt / (vh * 0.75)) * (1 - lit), dc = clamp(1 - cl / 0.75) * (1 - leave * 0.8) * 0.66;
        const y = joF * a * (1 - joU * 0.96), z = 1 + a * 0.016 + b * 0.02 + q * 0.1;   /* mouse drift and its margin fade in with the tilt, so the first frame matches the zoom */
        const gone = sink >= 1; if (joC._g !== gone) { joC._g = gone; joC.style.visibility = joW.style.visibility = gone ? "hidden" : ""; }
        if (!gone) joC.style.transform = `translate3d(calc(-50% + ${(jx - pmx * 9 * a).toFixed(2)}px),${(jy + y + sink * joX).toFixed(2)}px,0) scale(${z.toFixed(4)})`;
        joK.style.transform = `translate3d(calc(-50% + ${(jx - pmx * 3 * a).toFixed(2)}px),${(jy + y * 0.86 + sink * vh * 0.1).toFixed(2)}px,0) scale(${(1 + a * 0.01 + b * 0.03).toFixed(4)})`;
        /* one day passing: daylight, then blue as the name shows, then the storm as it falls; Cape Town opens blue again and goes dark as its photos arrive */
        const g = eio(clamp((t - 0.02) / 0.66)), night = eio(clamp((1.3 - cl) / 0.85)) * 0.62, dusk = Math.max(b * (1 - lit), night * 0.98 * (c > -0.3 ? 1 : 0)), blue = g * 0.84 + b * 0.16;
        op(joB, 1 - g * 0.5 - b * 0.5); op(joL, joMo && lit > 0 ? 0 : blue); if (joMo) op(joMo, lit > 0 ? 1 : 0); op(joN, dusk); op(joA, blue >= 1 || dusk >= 1 ? 0 : 1); op(joD, Math.max(g * 0.34 + b * 0.66 - lit * 0.7, night) * (1 - amb));
        /* cloud: gathers around the name, lifts as the city returns, then rolls in over Table Mountain */
        op(joV, Math.max(clamp((t - 0.34) / 0.36) * (1 - b), rise * (1 - dc * 0.6) * (1 - amb)) * 0.8);
        joV.style.transform = `translate3d(0,${(rise > 0 ? ctY + ctH * 0.02 + (1 - rise) * vh * 0.4 : joW.offsetTop + joW.offsetHeight * 0.62 + (1 - a) * vh * 0.2 - b * vh * 0.2).toFixed(1)}px,0)`;
        if (ctT) {
          const sc = c > -0.04 && cl > (mob ? 1.27 : 1.13) ? "up" : ""; if (joEl.dataset.c !== sc) joEl.dataset.c = sc;
          const lt2 = c > -0.05 && cl < (mob ? 1.24 : 1.1) ? "1" : "0"; if (joEl.dataset.l !== lt2) joEl.dataset.l = lt2;
          const hid = rise <= 0; if (ctT._g !== hid) { ctT._g = hid; ctT.style.visibility = hid ? "hidden" : ""; }   /* no mountain, no name: its letters must never be left hanging over Johannesburg */
          op(ctD, 1 - night); op(ctNi, night > 0 ? 1 : 0);
          if (!hid) ctT.style.transform = `translate3d(${(-pmx * 7 - pan * hyD).toFixed(1)}px,${((1 - rise) * ctH * 1.06).toFixed(1)}px,0) scale(${(1 + clamp((c + 0.2) / 6) * 0.1).toFixed(4)})`;
          op(ctG, rise * night * (1 - dc * 0.5) * (1 - amb)); op(ctMt, clamp((c + 0.1) / 0.2) * clamp((cl - 1) / 0.14));
        }
        if (joCap) op(joCap, 1 - clamp((c + 0.97) / 0.3));   /* the caption leaves with its photo */
        if (joAm) { op(joAm, amb); if (ctW) op(ctW, rise > 0 ? 1 - clamp(amb * 2.5) : 0); }
        op(joS, Math.max(dn, dc) * (1 - amb)); op(joM, clamp((t - 0.4) / 0.3) * clamp((lt / vh - 1) / 0.14));
      }
    }
    if (hySec) { const r = rect(hySec); if (r.bottom > -vh * (kaSec ? 0.8 * KS : 0.2) && r.top < vh * 1.2) {
      if (!hyF) { hyF = true; /* computers: the city waits low enough to leave the whole sky to the name, then rises once the letters fall */
        hyA = mob ? vh * 0.17 : clamp((hyW.offsetTop + hyW.offsetHeight * 0.97 - hyL.offsetTop) / vh, 0.17, 0.62) * vh; hyB = mob ? 0 : Math.max(0, vh * 0.16 - hyL.offsetTop);
        hyUp = Math.max(0, vh * 0.08 - (hyL.offsetTop - hyL.offsetHeight * 0.21 + hyB + vh * 0.045));   /* short screens: how far to tilt up so the domes are in the picture when it snows */
        hyW.style.setProperty("--fall", Math.round(hyL.offsetTop + hyL.offsetHeight * 0.74 + hyA - hyW.offsetTop) + "px"); }   /* how far a letter must drop to be hidden behind the lowest roof */
      const lt = rect(hyLy).top, run = rect(hyLy).height - vh, up = eio(clamp((vh * 1.3 - lt) / (vh * 0.95))), q = clamp(-lt / run), dn = clamp(1 - lt / (vh * 0.75));
      const st = r.top < vh * (hyJ ? (mob ? -0.38 : -0.52) : mob ? 0.42 : -0.14) ? (lt < vh * 1.14 ? "fall" : "show") : ""; if (hyEl.dataset.s !== st) hyEl.dataset.s = st;
      hyL.style.transform = `translate3d(calc(-50% + ${(hyX - pmx * 10).toFixed(1)}px),${(hyB + (1 - up) * (hyA - hyB) + q * vh * 0.045).toFixed(1)}px,0) scale(${(1 + up * 0.03 + q * 0.13).toFixed(4)})`;
      /* the last photo leaves, the warmth drains out of the sky, snow settles on the domes while the windows stay lit; then the camera lifts off and the city falls away below */
      const w = kaSec ? slow(-rect(kaSec).top / vh) : -9, cold = eio(clamp((w + 0.95) / 0.72)), white = eio(clamp((w + 0.56) / 0.66)), climb = eio(clamp((w - KO + 0.96) / 0.76));
      if (hyC) {
        if (cold > 0) { hyL.style.transform = `translate3d(calc(-50% + ${(-pmx * 10).toFixed(1)}px),${(hyB + q * vh * 0.045 + cold * hyUp + climb * vh * 1.05).toFixed(1)}px,0) scale(${(1.16 + cold * 0.02 + white * 0.03 - climb * 0.1).toFixed(4)})`; }
        const cs = cold.toFixed(3), ws = white.toFixed(3); if (hyC._o !== cs) { hyC._o = cs; hyC.style.opacity = hyO.style.opacity = cs; } if (hyN._o !== ws) { hyN._o = ws; hyN.style.opacity = ws; hyN.style.visibility = white > 0 ? "visible" : "hidden"; }
        if (hyCap) { const co = w > -0.98 ? clamp(1 - (w + 0.97) / 0.25).toFixed(3) : ""; if (hyCap._o !== co) { hyCap._o = co; hyCap.style.opacity = co; } }
      }
      if (fxH && hyEl.dataset.on !== "0" && w < 0.5) { const ld = hyL.offsetWidth, lh = hyL.offsetHeight, lx = hyL.offsetLeft - ld / 2 + hyX, ly = hyL.offsetTop + hyB + (1 - up) * (hyA - hyB), pin = clamp((-r.top / vh - 0.45) / Math.max(0.5, (r.height - vh) / vh - 0.6));
        if (fxH({ dt, state: cold > 0.02 ? "" : st, x: lx, y: ly, w: ld, h: lh, sun: 1 - eio(clamp(cold * 1.6)), sunX: hyX * 0.8 - pmx * 4, sunY: (pin * 0.3 + up * 0.16 + cold * 0.5) * vh })) frame.busy = true; }
      hyS.style.opacity = (dn * (1 - cold * 0.92)).toFixed(3); hyM.style.opacity = (clamp(1 - dn * 3) * (hyJ ? clamp((-r.top / vh - 0.32) / 0.2) : 1)).toFixed(3);
    } }
    /* Kashmir: up through the cloud, out above the peaks before dawn. The name stands behind the ridge, then the sun comes up into the real photo and the chapter carries straight on from it. */
    if (kaSec) { const w = slow(-rect(kaSec).top / vh), v = w - KO, cl = rect(kaLy).top / vh, on = w > -0.9 && cl > (mob ? -0.6 : -0.02);   /* phones: the scene stays put behind the photo page a little longer, so a quick swipe never uncovers a gap */ const o = on ? "1" : "0"; if (kaEl.dataset.on !== o) kaEl.dataset.on = o;
      const live = cl <= 0.001 ? "1" : "0"; if (kaSec.dataset.live !== live) kaSec.dataset.live = live;   /* the photo pages take over on the frame where both look the same */
      if (kaCap) { const oc = clamp(-cl / 0.1).toFixed(3); if (kaCap._o !== oc) { kaCap._o = oc; kaCap.style.opacity = oc; } }
      if (on) {
        const veil = clamp((v + 0.8) / 0.34) * (1 - eio(clamp((v + 0.4) / 0.46))), up = ease(clamp((v + 0.44) / 0.7)), day = eio(clamp((1.02 - cl) / 0.86));
        const seen = v > -0.46 ? "1" : "0"; if (kaEl.dataset.seen !== seen) kaEl.dataset.seen = seen;
        kaV.style.opacity = veil.toFixed(3);
        const c1 = clamp((v + 0.9) / 0.95), c2 = clamp((v + 0.8) / 0.95), fo = (x) => clamp(x * 6) * clamp((1 - x) * 5);
        kaA.style.transform = `translate3d(0,${((-90 + c1 * 215) * vh / 100).toFixed(1)}px,0)`; kaA.style.opacity = fo(c1).toFixed(3); kaB.style.transform = `translate3d(0,${((-105 + c2 * 240) * vh / 100).toFixed(1)}px,0) scaleX(-1)`; kaB.style.opacity = fo(c2).toFixed(3);
        /* snow: three depths. The falling itself is CSS, so it never waits for script; here it only thickens, and streams past as the camera climbs through it */
        const up2 = eio(clamp((v + 0.96) / 0.76)), rush = Math.sin(Math.PI * clamp((v + 0.96) / 0.9)), sn = eio(clamp((w + 0.84) / 0.6)) * (1 - clamp((v + 0.3) / 0.5) * 0.45) * (1 - eio(clamp((1.2 - cl) / 0.8)));
        snE.forEach((el, i) => { const o2 = sn.toFixed(3); if (el._o !== o2) { el._o = o2; el.style.opacity = o2; el.style.visibility = sn > 0.004 ? "visible" : "hidden"; } el.style.transform = `scaleY(${(1 + rush * (0.5 + i * 0.45)).toFixed(3)}) translate3d(0,${((up2 * vh * SNK[i]) % SNT[i]).toFixed(1)}px,0)`; });
        const drop = mob ? 0.1 : 0.15; kaI.style.transform = `translate3d(0,${((drop * (1 - day) + (1 - up) * 0.16) * vh).toFixed(1)}px,0) scale(${(1.03 + (1 - up) * 0.07).toFixed(4)})`;
        kaD.style.opacity = day.toFixed(3); kaD.style.visibility = day > 0 ? "visible" : "hidden";
        const st = v > -0.03 ? (cl > 0.98 ? "show" : "gone") : ""; if (kaEl.dataset.s !== st) kaEl.dataset.s = st;
        kaM.style.opacity = (clamp((v + 0.1) / 0.2) * clamp((cl - 0.7) / 0.2)).toFixed(3);
      }
    }
    if (ntSec) { const r = rect(ntSec); if (r.bottom > -vh * 0.2 && r.top < vh * 1.2) {
      const lt = rect(ntLy).top, run = rect(ntLy).height - vh, v = Math.min(1, vh / ntH);
      const up = eio(clamp((vh * 0.4 - r.top) / (vh * 0.95))), dn = clamp(1 - lt / (vh * 0.8)), q = clamp((vh * 0.8 - lt) / (vh * 0.8 + run));
      const t0 = Math.max(0, 0.207 - v * 0.17), t1 = Math.max(t0, Math.min(1 - v, 0.6));
      ntW.style.transform = `translate3d(-50%,${(-(t0 + (t1 - t0) * q) * ntH).toFixed(1)}px,0)`;
      ntN.style.transform = `translate3d(${(-pmx * 14).toFixed(1)}px,${(reduce ? 0 : (1 - up + dn * dn) * 185).toFixed(2)}%,0)`;   /* sunrise as you arrive, sunset as the first print comes up */
      if (fxN) fxN({ t0, H: ntH, vh, q });
      ntSh.style.opacity = dn.toFixed(3); if (ntM) ntM.style.opacity = (up * clamp(1 - dn * 3)).toFixed(3);
    } }
    if (rdS && rdIn) { const r = rect(rdS); if (r.bottom > 0 && r.top < vh) {
      /* opens like a film gate: a thin slit appears the moment the section enters, then widens to full screen as it pins */
      const enter = clamp(1 - r.top / vh), p = clamp(-r.top / Math.max(1, r.height - vh));
      /* click-in: once a third of the section is on screen it snaps into place and the gate opens on its own (timed, not scroll-linked) */
      const down = sy > (RD.y ?? sy); RD.y = sy;
      if (enter > 0.3 && !RD.tg) { RD.tg = 1; rdS.classList.add("open"); if (r.top < -vh * 0.5) RD.o = 1;   /* landed mid-section (reload / jump): start fully open */ if (!mob && down && r.top > 2 && r.top < vh * 0.75 && performance.now() > (RD.noSnap || 0)) scrollTo({ top: r.top + scrollY, behavior: reduce ? "auto" : "smooth" }); }
      else if (enter < 0.12 && RD.tg) { RD.tg = 0; rdS.classList.remove("open"); }
      /* two-stage film gate over ~2.6s: a thin slit (a light streak runs through it) → widens to a cinema letterbox and holds → opens to full frame */
      RD.o = reduce ? RD.tg : clamp((RD.o || 0) + (RD.tg ? dt / 2.6 : -dt / 0.9)); if (RD.tg ? RD.o < 1 : RD.o > 0) frame.busy = true;
      const o = RD.o, e1 = reduce ? RD.tg : eio(clamp((o - 0.05) / 0.4)), e2 = reduce ? RD.tg : eio(clamp((o - 0.6) / 0.4)), e = e2;
      const slit = vh * (mob ? 0.06 : 0.07), band = Math.min(vh * 0.62, vw / 2.39), hgt = slit + (band - slit) * e1 + (vh - band) * e2;
      const iT = Math.max(0, (vh - hgt) / 2), iX = vw * 0.12 * (1 - e1);
      rdWin.style.clipPath = e2 >= 1 ? "none" : `inset(${iT.toFixed(1)}px ${iX.toFixed(1)}px)`;
      rdIn.style.transform = `scale(${(1.32 - e1 * 0.17 - e2 * 0.15).toFixed(4)})`;
      const sp = hgt / 2 + (mob ? 30 : 46);
      rdA.style.transform = `translate3d(0,${(-sp * 0.62 * Math.min(1, e1 * 1.4 + 0.25)).toFixed(1)}px,0)`; rdB.style.transform = `translate3d(0,${(sp * 0.62 * Math.min(1, e1 * 1.4 + 0.25)).toFixed(1)}px,0)`;
      rdBig.style.opacity = clamp(1 - (e2 - 0.15) / 0.45).toFixed(3); if (!mob) rdBig.style.letterSpacing = `${(e2 * 0.12).toFixed(3)}em`;   /* letter-spacing re-lays out text: desktop only */
      const hu = clamp((o - 0.86) / 0.14), c = clamp((o - 0.9) / 0.1);
      if (rdHud) rdHud.style.opacity = hu.toFixed(3);
      /* when the machines start rising over the footage: dim it a touch and clear the caption out of their way */
      const m0 = ST && ST.mrows && ST.mrows[0], away = m0 ? clamp((mob ? 1.45 : 1) - rect(m0).top / (vh * (mob ? 0.8 : 0.7))) : 0;
      rdS.style.setProperty("--mxd", (away * 0.32).toFixed(3));
      rdCopy.style.opacity = (c * (1 - away)).toFixed(3); if (reduce) rdCopy.style.setProperty("--rc", (1 - away).toFixed(2)); rdCopy.style.transform = `translate3d(0,${((1 - c) * 30).toFixed(1)}px,0)`;
      rdWin.style.opacity = (1 - clamp((p - 0.88) / 0.12) * 0.85).toFixed(3);
      if (RD.playing) {
        const el = t - RD.cutAt;
        if (el > RD.cutLen && RD.cut) RD.cut(t);
      }
    } }
    /* closing: the wall of moving prints leans back into a slant while four focus corners close in from the edges of the screen. When they reach the headline they lock on and it pops forward (timed in CSS). */
    { const r = rect(ctS); if (r.top < vh * 1.1 && r.bottom > 0) {
      const en = reduce ? 1 : ease(clamp(1 - r.top / vh)), run = r.height - vh, p = reduce || run < 40 ? 1 : clamp(-r.top / (run * 0.88)); FIN.p += (p - FIN.p) * k; const q = FIN.p;
      const a = eio(clamp(q / 0.72)), on = q > 0.56;
      finPl.style.transform = `rotateX(${(a * 26).toFixed(2)}deg) rotate(${(-a * 9).toFixed(2)}deg) scale(${((1.02 + a * 0.4) * (FLOW ? 1 / 0.6 : 1)).toFixed(4)})`;
      finRows.forEach((el, i) => { el.style.transform = `translate3d(${((1 - en) * (i % 2 ? 34 : -34) * (FLOW ? 0.6 : 1) + pmx * (i % 2 ? 0.5 : -0.5)).toFixed(2)}vw,0,0)`; });
      if (!FIN.m) { const P = finPin.getBoundingClientRect(), F = finAf.getBoundingClientRect(), e = mob ? 12 : 24; FIN.m = [P.left + e - F.left, P.top + (mob ? 66 : 74) - F.top, P.right - e - F.right, P.top + vh - e - F.bottom]; }   /* how far each corner is from the edge of the screen */
      if (FIN.on !== on) { FIN.on = on; ctS.classList.toggle("lock-on", on); if (on) finBr.forEach((el) => { el.style.transform = ""; }); }
      if (!on) { const o = 1 - eio(clamp((q - 0.06) / 0.5)) * 0.86, m = FIN.m; finBr.forEach((el, i) => { el.style.transform = `translate3d(${(m[i % 2 ? 2 : 0] * o).toFixed(1)}px,${(m[i > 1 ? 3 : 1] * o).toFixed(1)}px,0)`; }); }
      finAf.style.setProperty("--br", clamp((en - 0.7) / 0.3).toFixed(3));
    } }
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
        const r = rect(L.el), off = r.top + r.height / 2 - vh / 2;
        L.cols.forEach((col, kk) => { col.style.transform = mob || reduce ? "none" : `translate3d(0,${(off * [0, -0.16, 0.08][kk]).toFixed(1)}px,0)`; });
      } else if (L.type === "depth" && L.c.id === "india") {
        /* one photo in the middle, the others open behind it like petals. Every step of the scroll turns the flower a little: the middle one goes back to its place among them and the next comes forward. */
        const pos = L.sp * (n - 1), top = rect(L.el).top, bud = reduce ? 1 : eio(clamp((vh * 0.5 - top) / (vh * 0.62))), T = performance.now() / 1000; setCap(L, clamp(Math.round(pos), 0, n - 1)); if (!reduce && top < vh && rect(L.el).bottom > 0) frame.busy = true;
        L.items.forEach((el, j) => {
          /* every print has a place of its own round the middle one, three each side, and never touches another. Sizes follow the photo's shape, so tall and wide ones carry the same weight */
          const ow = el.offsetWidth || 1, oh = el.offsetHeight || 1, big = Math.min(vw * 0.335 / ow, vh * 0.55 / oh), wee = Math.min(vw * 0.135 / ow, vh * 0.2 / oh);
          const d = Math.abs(j - pos), c = eio(clamp(1 - d)), S = [[0.268, -0.268], [-0.268, 0.258], [0.338, 0], [-0.268, -0.268], [0.268, 0.258], [-0.338, 0]][j % 6], o = bud * (1 - c), br = 1 + 0.01 * Math.sin(T * 0.8 + j * 1.3);
          const x = vw * 0.06 + S[0] * vw * o * br, y = S[1] * vh * o * br + vh * 0.066, s = wee + (big - wee) * Math.max(c, (1 - bud) * 0.12), tilt = S[0] * S[1] * 34 * o + (j % 2 ? 1 : -1) * 0.8;
          el.style.visibility = "visible"; el.style.zIndex = 10 + Math.round(c * 60) + (d < 1.5 ? 1 : 0); el.style.opacity = clamp(bud * 3 + c).toFixed(3);
          el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg) scale(${s.toFixed(4)})`;
          /* the ones waiting take the colour of the evening behind them; the one in the middle, or under the pointer, has its own colours */
          el._h = (el._h || 0) + ((el.matches(":hover,:focus-visible") ? 1 : 0) - (el._h || 0)) * 0.14; const tint = ((1 - c) * (1 - el._h)).toFixed(2); if (el._t !== tint) { el._t = tint; el.style.setProperty("--t", tint); el.classList.toggle("tn", tint > 0); }
        });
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
  /* Notched mouse wheels jump in steps; this turns each step into a short glide. Trackpads and touch are smooth already and are left alone. */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let to = 0, at = 0, on = false, notch = false, lastE = 0, lt = 0;
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const glide = (t) => { if (!on) return; if (Math.abs(scrollY - at) > 3) { on = false; return; }   /* something else moved the page: let go */ const d = Math.min(0.05, (t - lt) / 1000 || 0.016); lt = t; at += (to - at) * (1 - Math.exp(-d * 10)); if (Math.abs(to - at) < 0.6) { at = to; on = false; } scrollTo({ top: at, behavior: "instant" }); at = Math.abs(scrollY - at) < 1.5 ? at : scrollY; if (on) requestAnimationFrame(glide); };
    ["keydown", "pointerdown"].forEach((k) => addEventListener(k, () => { on = false; }, true));
    addEventListener("wheel", (e) => {
      const now = performance.now(), fresh = now - lastE > 220; lastE = now;
      if (fresh) notch = e.deltaMode === 1 || (Math.abs(e.deltaY) >= 90 && Math.abs(e.wheelDeltaY || 0) % 120 === 0);   /* a trackpad gesture always starts with a tiny step */
      if (!notch || e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || mobQ.matches || document.documentElement.classList.contains("lock")) { on = false; return; }
      for (let n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
      e.preventDefault(); const step = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaY; if (!on) { to = at = scrollY; }
      to = Math.max(0, Math.min(max(), to + step)); if (!on) { on = true; lt = now; requestAnimationFrame(glide); }
    }, { passive: false });
  }
  requestAnimationFrame(frame);

  /* ---------- index hover ---------- */
  const ixOn = (i) => $$(".ix-p").forEach((el, k) => el.classList.toggle("on", k % CH.length === i));
  $$("#ixList a").forEach((a) => { const f = () => ixOn(+a.dataset.i); a.addEventListener("pointerenter", f); a.addEventListener("focus", f); });

  /* ---------- warm up each chapter's photos ~1.5 screens before you reach it, so prints never show up blank ---------- */
  const warm = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; $$("img[loading=lazy]", e.target).forEach((im) => { im.loading = "eager"; if (im.decode) im.decode().catch(() => {}); });   /* unpacked off the main thread before they are needed, so none lands mid-scroll */ warm.unobserve(e.target); }), { rootMargin: "150% 0px" });
  $$("#chapters section, #ride, #contact").forEach((s) => warm.observe(s));

  /* the pinned city scenes and the video covers are not on the first screen, so they wait: they load once the page has settled, or the moment you scroll or pick a chapter */
  let woke = false; const KEEP = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  /* phones: a picture is only held while it is within a couple of screens. Its box never changes size, so nothing moves when it is let go or fetched back (from the browser's own cache) */
  const so = (im) => im.previousElementSibling && im.previousElementSibling.tagName === "SOURCE" ? im.previousElementSibling : null, hold = (im) => { if (!im._out) return; im._out = false; const o = so(im); if (o && im._so) o.srcset = im._so; if (im._ss) im.srcset = im._ss; im.src = im._src; }, drop = (im) => { if (im._out || !im.complete || !im.naturalWidth) return; im._out = true; im._src = im.getAttribute("src"); im._ss = im.getAttribute("srcset"); const o = so(im); if (o) { im._so = o.getAttribute("srcset"); o.srcset = KEEP; } im.removeAttribute("srcset"); im.src = KEEP; };
  const SCN = FLOW || DROID ? [[["#jo"], [zoom, joSec, ctSc]], [["#hy"], [ctSc, hySec, kaSec]], [["#ka"], [hySec, kaSec]]].map(([q, near]) => ({ ims: q.flatMap((x) => $$(x + (DROID ? " canvas:not(.gr):not(.fx)" : " img"))), near: near.filter(Boolean), on: new Set() })) : [];
  const scene = (S, v) => S.ims.forEach((im) => { if (im._load) return v ? im._load() : im._drop(); if (!v) return drop(im); hold(im); if (im.loading === "lazy") im.loading = "eager"; if (im.decode) im.decode().catch(() => {}); });
  if (FLOW || DROID) {
    SCN.forEach((S) => { const io = new IntersectionObserver((es) => { es.forEach((e) => S.on[e.isIntersecting ? "add" : "delete"](e.target)); const v = S.on.size > 0; if (v !== S.v) { S.v = v; scene(S, v); } }, { rootMargin: "120% 0px" }); S.near.forEach((e) => io.observe(e)); });
    if (FLOW) { const io = new IntersectionObserver((es) => es.forEach((e) => $$("img", e.target).forEach(e.isIntersecting ? hold : drop)), { rootMargin: "190% 0px" }); $$(".fl-i,.fl-bg,.mx-row,.fin-wall").forEach((e) => io.observe(e)); }
    const ip = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; ip.unobserve(e.target); } }), { rootMargin: "150% 0px" }); $$("video[data-poster]").forEach((v) => ip.observe(v));
  }
  const wake = (tgt) => { if (FLOW || DROID) { if (tgt && tgt.nodeType) SCN.forEach((S) => { if (S.near.includes(tgt)) scene(S, true); }); return; } if (woke) return; woke = true; $$(".jc .hy img[loading=lazy]").forEach((im) => { im.loading = "eager"; if (im.decode) im.decode().catch(() => {}); }); $$("video[data-poster]").forEach((v) => { v.poster = v.dataset.poster; }); };
  addEventListener("load", () => setTimeout(wake, 1600), { once: true }); addEventListener("scroll", wake, { once: true, passive: true });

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
    svEl.textContent = ""; put(svEl, o); ly.dataset.v = sv;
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
      if (e.isIntersecting && !vset && !LITE) { vset = true; const sm = matchMedia(HAND).matches || (navigator.connection && navigator.connection.saveData); vid.src = sm ? vid.dataset.srcSm : vid.dataset.src; vid.preload = "auto"; }
    }), { rootMargin: "100% 0px" }).observe(vid);
    if (!reduce) new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) vid.play().catch(() => {}); else vid.pause(); }), { threshold: 0.1 }).observe(vid);
    /* phones: drop the clip's buffers when it is far away; it reloads (tiny file) if you come back */
    new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting && vset && mobQ.matches) { vset = false; vid.pause(); vid.removeAttribute("src"); vid.load(); } }), { rootMargin: "250% 0px" }).observe(vid);
  }

  /* Nature film: loads when near, plays only while on screen, freed on phones once well past. Data saver keeps the still. */
  const ntV = $("#ntV");
  if (ntV) {
    ntV.muted = true; let nset = false, seen = false; const saver = LITE || !!(navigator.connection && navigator.connection.saveData), go = () => { if (seen && nset && !reduce) ntV.play().catch(() => {}); };
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { if (!nset && !saver && !reduce) { nset = true; ntV.src = mobQ.matches ? ntV.dataset.srcP : ntV.dataset.src; ntV.preload = "auto"; go(); } }
      else if (nset && mobQ.matches) { nset = false; ntV.pause(); ntV.removeAttribute("src"); ntV.load(); }
    }), { rootMargin: "110% 0px" }).observe(ntSec);
    new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) go(); else ntV.pause(); })).observe(ntSec);
    /* some browsers stop a silent film when the tab is left or the battery is low: start it again as soon as they allow it */
    ["visibilitychange", "pointerdown", "keydown", "wheel"].forEach((n) => document.addEventListener(n, () => { if (seen && ntV.paused && !document.hidden) go(); }, { passive: true })); ntV.addEventListener("canplay", go);
  }

  /* ride montage: clips load only when the section is near and are unloaded again once you have moved well past it.
     Portrait phones get full-resolution centre crops (all the pixels that actually show on a tall screen); data saver gets the small cut.
     Phones decode one clip at a time: the next one is seeked and waiting, and only starts at the cut (the 0.6s crossfade hides the start). */
  const rvs = $$(".rd-v");
  if (rvs.length) {
    let set = false, offT = 0; const saver = !!(navigator.connection && navigator.connection.saveData), ph = () => mobQ.matches;
    const pick = (v) => saver ? v.dataset.srcSm : ph() && innerHeight > innerWidth && v.dataset.srcP ? v.dataset.srcP : v.dataset.src;
    const ORDER = rvs.length >= 3 ? [0, 1, 2, 1] : rvs.map((_, i) => i); RD.oi = 0;
    const CUTS = [2.4, 2.0, 2.8, 2.2, 1.9, 2.6, 2.3];
    const nextIdx = () => ORDER[(RD.oi + 1) % ORDER.length], FADE = 0.6;
    const cue = () => { const v = rvs[nextIdx()]; if (!set) return; const len = CUTS[RD.ci % CUTS.length] + FADE + 0.4, d = v.duration || 0, room = Math.max(0, d - len); v._ok = false;
      if (!d) { v.addEventListener("loadedmetadata", cue, { once: true }); return; }
      const go = () => { v._ok = true; if (!ph() && RD.playing) v.play().catch(() => {}); }; try { v.addEventListener("seeked", go, { once: true }); v.currentTime = room * Math.random(); } catch (x) { go(); } };
    RD.cut = (now) => {
      if (rvs.length < 2 || !set) return; const old = rvs[RD.act], v = rvs[nextIdx()];
      if (!v._ok || v.readyState < 3) { RD.cutLen += 250; return; }
      v.play().catch(() => {});
      RD.oi = (RD.oi + 1) % ORDER.length; RD.act = ORDER[RD.oi];
      old.classList.remove("on"); old.classList.add("was"); v.classList.add("on");
      setTimeout(() => { old.classList.remove("was"); if (old !== rvs[RD.act]) old.pause(); cue(); }, FADE * 1000 + 80);
      RD.cutAt = now; RD.cutLen = CUTS[RD.ci++ % CUTS.length] * 1000;
    };
    const load = () => { if (set || LITE) return; set = true; rvs.forEach((v) => { v.src = pick(v); v.preload = "auto"; }); cue(); };
    const unload = () => { if (!set) return; set = false; RD.playing = false; rvs.forEach((v) => { v.pause(); v._ok = false; v.removeAttribute("src"); v.load(); }); };
    new IntersectionObserver((es) => es.forEach((e) => {
      RD.near = e.isIntersecting; clearTimeout(offT);
      if (RD.near) {
        load();
        if (!reduce) { rvs[RD.act].play().catch(() => {}); RD.playing = true; RD.cutAt = performance.now(); }
      } else { rvs.forEach((v) => v.pause()); RD.playing = false; if (ph()) offT = setTimeout(unload, 2500); }   /* phones: free the decoders and buffers once you have moved on */
    }), { rootMargin: "40% 0px" }).observe(rdS);
  }

  /* ---------- in-page links: dip to black, jump, return ---------- */
  const veil = $("#veil");
  const byHash = (h) => { const id = decodeURIComponent((h || "").replace(/^#/, "")); return id ? document.getElementById(id) : null; };
  const goTo = (tgt) => { wake(tgt); RD.noSnap = performance.now() + 2000; /* a menu/index jump must never be caught by the ride section's click-in */ if (tgt === ctS && !mobQ.matches) { scrollTo(0, finEnd()); snap = true; return; } const nm = mobQ.matches && (tgt === ctS ? 1 : tgt === joSec ? 0.86 : ctSc && tgt === ctSc ? 0.12 : tgt === hySec ? 1.15 : kaSec && tgt === kaSec ? 1.8 : ntSec && tgt === ntSec ? 0.58 : 0);
    if (nm) {   /* phones: land exactly on the chapter's name, and stay on it while photos above finish loading and shift the page (until the first touch) */
      const end = performance.now() + 1100; frame.hold = true; snap = true;
      const stop = () => { if (!frame.hold) return; frame.hold = false; removeEventListener("touchstart", stop); removeEventListener("wheel", stop); };
      const keep = () => { if (!frame.hold) return; const y = Math.round(tgt === ctS ? finEnd() : tgt.getBoundingClientRect().top + scrollY + SVH * nm); if (Math.abs(scrollY - y) > 1) { scrollTo(0, y); frame.dirty = true; } if (performance.now() < end) requestAnimationFrame(keep); else stop(); };
      addEventListener("touchstart", stop, { passive: true }); addEventListener("wheel", stop, { passive: true }); keep(); return;
    }
    const pre = tgt.dataset.pre && $("#" + tgt.dataset.pre); if (tgt.dataset.at) { const hh = tgt.closest(".hero"); scrollTo(0, hh.getBoundingClientRect().top + scrollY + +tgt.dataset.at * (hh.offsetHeight - innerHeight)); snap = true; return; } scrollTo(0, tgt.id === "top" ? 0 : pre ? pre.getBoundingClientRect().bottom + scrollY - innerHeight + (tgt === joSec ? Math.round(VH() * 0.86) : 0) : tgt.getBoundingClientRect().top + scrollY + (tgt === hySec && !mobQ.matches ? innerHeight * 1.2   : kaSec && tgt === kaSec ? Math.round(innerHeight * 1.95) : ctSc && tgt === ctSc ? Math.round(VH() * (mobQ.matches ? 0.12 : 0.6)) : ntSec && tgt === ntSec ? Math.round(innerHeight * 0.66) : 0)); snap = true; };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const tgt = byHash(a.getAttribute("href")); if (!tgt) return;
    e.preventDefault(); const go = () => goTo(tgt);
    if (reduce) return go();
    veil.classList.add("on"); setTimeout(() => { go(); setTimeout(() => veil.classList.remove("on"), 80); }, 360);
  });
  /* arriving with a #section in the address (e.g. "← Index" from the Full Gallery): land on it once the layout is measured */
  const landing = byHash(location.hash);
  /* turned on its side, unfolded, or resized in split view: the page is laid out afresh for the new shape and comes back to the same place, without the intro */
  let turned = null; try { const T = JSON.parse(sessionStorage.getItem("tmlTurn") || "null"); sessionStorage.removeItem("tmlTurn"); if (T && Date.now() - T.t < 15000) turned = T; } catch (e) {}
  const PARTS = ["hero", "zoom", "johannesburg", "capetown", "india", "kashmir", "nature", "ride", "spectrum", "contact"].map((id) => document.getElementById(id)).filter(Boolean);
  const back2 = () => { const e = turned && document.getElementById(turned.id); if (e) { const r = e.getBoundingClientRect(); scrollTo({ top: Math.round(r.top + scrollY + turned.f * r.height), behavior: "instant" }); } };
  if (TOUCH) { const w0 = innerWidth; let tT; addEventListener("resize", () => { clearTimeout(tT); if (Math.abs(innerWidth - w0) < 60) return; const y = keepAt; tT = setTimeout(() => { if (Math.abs(innerWidth - w0) < 60) return; try { sessionStorage.setItem("tmlTurn", JSON.stringify({ ...y, t: Date.now() })); } catch (e) {} location.reload(); }, 320); });
    var keepAt = { id: "hero", f: 0 }; setInterval(() => { if (Math.abs(innerWidth - w0) > 2) return; let c = PARTS[0], r = c.getBoundingClientRect(); PARTS.forEach((e) => { const q = e.getBoundingClientRect(); if (q.top <= 4) { c = e; r = q; } }); keepAt = { id: c.id, f: clamp(-r.top / r.height) }; }, 700); }
  if (resume && (resume.w !== innerWidth || Math.abs(resume.s - LOCK.s) > 2)) resume = null;
  if (!landing) scrollTo({ top: resume ? resume.y : 0, behavior: "instant" });
  if (turned && !landing) { back2(); addEventListener("load", () => setTimeout(back2, 80), { once: true }); }
  if (resume) addEventListener("load", () => { if (Math.abs(scrollY - resume.y) > 40 && scrollY < 10) scrollTo({ top: resume.y, behavior: "instant" }); }, { once: true });
  if (landing) addEventListener("load", () => setTimeout(() => goTo(landing), 60), { once: true });

  /* ---------- jump to a photo inside a pinned layout ---------- */
  document.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (!g) return; const el = g.closest(".ly"), n = $$("[data-go]", el).length, r = el.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (n > 1 ? +g.dataset.go / (n - 1) : 0) * (r.height - innerHeight) + 2, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- lightbox ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg"); let cur = 0, last = null, lbT = 0;
  const show = (i) => { cur = (i + ALL.length) % ALL.length; const p = ALL[cur]; lbImg.closest(".print").style.setProperty("--ar", AR[bs(p.src)] || 1.5); lbImg.onload = () => lbImg.closest(".print").style.setProperty("--ar", (lbImg.naturalWidth / lbImg.naturalHeight).toFixed(3)); lbImg.removeAttribute("srcset"); const vs = ssOf(p.src); if (vs) { lbImg.sizes = "(max-width:860px) 90vw, 56vw"; lbImg.srcset = vs; } lbImg.src = p.src; lbImg.alt = p.alt || ""; $("#lbK").textContent = p.ch; $("#lbT").textContent = p.t; $("#lbS").textContent = p.story || ""; $("#lbE").textContent = p.exif || ""; document.dispatchEvent(new Event("tml:show")); };
  const open = (i, from) => { clearTimeout(lbT); last = from; show(i); lb.hidden = false; document.documentElement.classList.add("lock"); requestAnimationFrame(() => lb.classList.add("on")); $("#lbX").focus(); };
  const close = () => { document.dispatchEvent(new Event("tml:close")); lb.classList.remove("on"); document.documentElement.classList.remove("lock"); lbT = setTimeout(() => { lb.hidden = true; }, 300); if (last) last.focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => { const b = e.target.closest("button[data-gi]"); if (b) open(+b.dataset.gi, b); });
  $("#lbX").addEventListener("click", close); $("#lbPrev").addEventListener("click", () => show(cur - 1)); $("#lbNext").addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    else if (e.key === "Tab") { const f = $$("button", lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });

  document.addEventListener("tml:build", () => { frame.dirty = true; });
  /* what light.js needs from this page */
  window.TML_HOME = { ALL, AR, bs, ssOf, show, open, cur: () => cur };

  const root = document.documentElement;

  /* ---------- phones: scrolling is the browser's own, start to finish. No snap points, no script that moves the page. ----------
     Moving parts get their own graphics layer, but only in the sections on screen, so memory stays low; everything well off screen is let go completely (.far), because an iPhone closes a page that holds too much. */
  if (mobQ.matches) { const io = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle("gpu", e.isIntersecting); e.target.classList.toggle("far", !e.isIntersecting); }), { rootMargin: "100% 0px" }); [hero, zoom, ntSec, rdS, eqS, ctS, $("#spectrum"), ...$$(".fl-i")].forEach((e) => e && io.observe(e)); }

  if (FLOW && "IntersectionObserver" in window) { const b = $(".fl-bloom"); if (b) new IntersectionObserver((es) => { const e = es[es.length - 1]; b.classList.toggle("in", e.isIntersecting || e.boundingClientRect.top < 0); }, { rootMargin: "0px 0px -34% 0px" }).observe(b); }
  if (FLOW && !reduce && "IntersectionObserver" in window) { root.classList.add("flj"); const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -9% 0px" }); $$(".fl-i").forEach((el) => io.observe(el)); }

  /* ---------- intro ---------- */
  /* the loader plays on every fresh visit; coming back from the Full Gallery goes straight in */
  let back = false; try { const nav = performance.getEntriesByType("navigation")[0]; back = !!document.referrer && new URL(document.referrer).origin === location.origin && nav && nav.type !== "reload"; } catch (e) {}
  if (resume || turned) back = true;
  if (reduce || back) { if (back) { const it = $("#intro"); if (it) it.style.display = "none"; } document.body.classList.add("ready"); }
  else {
    if (scrollY < 10 && !landing) root.classList.add("lock");
    const pc = $("#preCount"), pb = $("#preBar"), t0 = performance.now(), D = 2100;
    const tick = (t) => { const k = Math.min(1, (t - t0) / D), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; if (pc) pc.textContent = String(Math.round(e * 100)).padStart(2, "0"); if (pb) pb.style.transform = `scaleX(${e})`; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    setTimeout(() => { if (pc) pc.textContent = "100"; if (pb) pb.style.transform = "scaleX(1)"; document.body.classList.add("ready"); root.classList.remove("lock"); }, 2400);
  }
})();
