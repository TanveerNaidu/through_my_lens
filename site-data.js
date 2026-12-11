/* Through My Lens — the one list of every photo on the live site.
   The home page (index.html), the Full Gallery and the Scene pages all read from here,
   so adding, removing or renaming a photo here changes it everywhere at once.
   Builds on trial3-data.js (Trial 3's original list stays untouched). */
(function () {
  "use strict";
  var CH = (window.T3_CHAPTERS || []).map(function (c) { return Object.assign({}, c, { photos: c.photos.slice() }); });
  var find = function (id) { return CH.find(function (c) { return c.id === id; }); };
  var add = function (id, p, at) { var c = find(id); if (c && !c.photos.some(function (q) { return q.src === p.src; })) c.photos.splice(at == null ? c.photos.length : at, 0, p); };

  /* ---- additions since Trial 3 ---- */
  add("johannesburg", { src: "sa-jacaranda.jpg", t: "Jacaranda Season", exif: "", alt: "A tunnel of purple jacaranda trees arching over a Johannesburg street" }, 1);
  add("capetown", { src: "ct-wave.jpg", t: "Offshore", exif: "", alt: "A green wave curling as offshore wind blows spray off its crest" }, 1);
  add("india", { src: "ind-gate-1200.jpg", t: "Old City", exif: "", alt: "Charminar's minarets rising above a crowded bazaar street in Hyderabad's old city" }, 0);
  add("nature", { src: "nat-waterfall.jpg", t: "Scale", exif: "", alt: "A person standing at the foot of a wide waterfall" }, 0);
  add("nature", { src: "nat-sunset-1400.jpg", t: "Last Light", exif: "202mm · f/6.3 · 1/500s · ISO100", alt: "The sun setting through orange haze over the sea, two ships on the horizon" });
  add("moments", { src: "mo-ship-1400.jpg", t: "Run Aground", exif: "", alt: "A grounded cargo ship on the shore, the sea fading into haze behind it" });

  /* Street became Machines: only the 911 stayed */
  var st = find("street");
  if (st) {
    var k911 = st.photos.find(function (p) { return p.src === "str-911.jpg"; });
    st.name = "Machines"; st.place = "Wheels, wings & rotors"; st.intro = "Things with engines, given room.";
    st.photos = [
      k911 && Object.assign({}, k911, { w: "911" }),
      { src: "mc-gwagon-1200.jpg", t: "G-Class", w: "G-Class", exif: "", alt: "A dark Mercedes-AMG G-Class parked beneath a glass office skybridge" },
      { src: "mc-heli-1200.jpg", t: "Lift Off", w: "Lift off", exif: "", alt: "A white helicopter, ZS-RTG, lifting off at golden hour over the harbour, a parked helicopter's rotor in the foreground" },
      { src: "mc-tracker-1200.jpg", t: "Tracker 400", w: "Tracker", exif: "", alt: "A Triumph Tracker 400 parked on a coastal road with a helmet on the seat, in black and white" }
    ].filter(Boolean);
  }

  /* Kashmir, straight after Hyderabad */
  if (!find("kashmir")) {
    var ki = CH.findIndex(function (c) { return c.id === "india"; });
    CH.splice(ki < 0 ? CH.length : ki + 1, 0, { id: "kashmir", name: "Kashmir", place: "The mountains and the lake", intro: "Snow-dusted summits, endless ridgelines, and fog over the lake.", photos: [
      { src: "kas-peaks.jpg", t: "The Ridgelines", exif: "", alt: "Snow-covered mountain ranges under a dark band of cloud, seen from the air" },
      { src: "kas-summit.jpg", t: "First Snow", exif: "", alt: "A rocky, snow-dusted summit with pines on its ridge, disappearing into cloud" },
      { src: "kas-road-1200.jpg", t: "Snowfall", exif: "", alt: "A mountain road curving through fresh snow beneath tall pines, snow still falling" },
      { src: "kas-lake.jpg", t: "Dal Lake, Fog", exif: "", alt: "Shikara boats on Dal Lake disappearing into fog" }
    ] });
  }

  /* ---- captions: a few words each, the photo does the talking ("" = title only) ---- */
  var CAP = {
    "sa-tower.jpg": "Sun on glass, storm behind.", "sa-jacaranda.jpg": "Spring turns the street purple.", "sa-sandton.jpg": "The richest square mile.",
    "sa-glass.jpg": "Looking straight up.", "sa-madiba.jpg": "Shot from below.", "sa-fourways.jpg": "Streetlights on, sky still burning.",
    "ct-waterfront.jpg": "Table Mountain at first light.", "ct-wave.jpg": "Offshore wind, green water.", "ct-promenade.jpg": "Lights on before dark.",
    "ct-cableway.jpg": "Small car, big cliff.", "ct-fog.jpg": "Ten minutes of fog.", "ct-sunrise.jpg": "Two minutes of crimson.",
    "ct-aerial.jpg": "Mountain, suburb, ocean.", "ct-lions.jpg": "Two brothers, unbothered.", "ct-shore.jpg": "Waves become lines.",
    "ind-gate-1200.jpg": "Charminar above the bazaar.", "ind-minaret.jpg": "Peeking through the stalls.", "ind-charminar.jpg": "Four centuries, dead centre.",
    "ind-secretariat.jpg": "Lit up at dusk.", "ind-bazaar.jpg": "Every corner full.", "ind-pigeons.jpg": "The morning ritual.",
    "kas-peaks.jpg": "Flying in over the Himalaya.", "kas-summit.jpg": "Summit lost in cloud.", "kas-road-1200.jpg": "Fresh snow on the pass.", "kas-lake.jpg": "Shikaras fading into fog.",
    "nat-waterfall.jpg": "For scale.", "nat-mist.jpg": "A treeline dissolving.", "nat-clouds.jpg": "A village above the clouds.",
    "nat-terraces.jpg": "A hand-built hillside.", "nat-dragonfly.jpg": "It finally stayed.", "nat-sunset-1400.jpg": "Two ships on the horizon.",
    "str-911.jpg": "", "mc-gwagon-1200.jpg": "", "mc-heli-1200.jpg": "", "mc-tracker-1200.jpg": "",
    "work-seagull.jpg": "Frozen at 1/2000s.", "work-sunset.jpg": "A stranger's silhouette.", "work-plane.jpg": "Always looking up.",
    "work-excavator.jpg": "Steel on red earth.", "work-plant.jpg": "Holding its own.", "mo-ship-1400.jpg": "The sea keeps coming."
  };
  /* lighter copies of the heaviest originals */
  var LIGHT = { "ind-bazaar.jpg": 1, "ind-charminar.jpg": 1, "ind-minaret.jpg": 1, "ind-secretariat.jpg": 1, "nat-terraces.jpg": 1 };

  CH.forEach(function (c) {
    c.photos = c.photos.map(function (p) {
      var q = Object.assign({}, p);
      q.story = Object.prototype.hasOwnProperty.call(CAP, p.src) ? CAP[p.src] : "";
      if (LIGHT[p.src]) q.src = p.src;
      return q;
    });
  });

  window.SITE_CHAPTERS = CH;
  /* the same photos in the Full Gallery / Scene format: t title, c chapter name, h chapter id, m caption, a alt */
  window.TML_PHOTOS = [];
  CH.forEach(function (c) { c.photos.forEach(function (p) { window.TML_PHOTOS.push({ src: p.src, t: p.t, c: c.name, h: c.id, m: p.story || p.exif || "", a: p.alt || p.t }); }); });
})();
