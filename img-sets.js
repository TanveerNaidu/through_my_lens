/* Generated: resized WebP variants for every photo (Lanczos, q80). Pages build srcset from this
   so a phone downloads a ~100KB file instead of a multi-megabyte original. */
(function () {
  "use strict";
  var S = {"sa-tower.jpg":["sa-tower",[480,960,1600,2400],null,0,1.5],"sa-jacaranda.jpg":["sa-jacaranda",[480,960,1125],null,0,0.5625],"sa-sandton.jpg":["sa-sandton",[480,960,1600,2400],null,0,0.6586],"sa-glass.jpg":["sa-glass",[480,960,1600,2400],null,0,0.6667],"sa-madiba.jpg":["sa-madiba",[480,960,1600,2400],null,0,0.6667],"sa-fourways.jpg":["sa-fourways",[480,960,1600,2400],null,0,1.5],"ct-waterfront.jpg":["ct-waterfront",[480,960],"ct-waterfront.jpg",1600,1.4995],"ct-wave.jpg":["ct-wave",[480,960,1125],null,0,0.5625],"ct-promenade.jpg":["ct-promenade",[480,960],"ct-promenade.jpg",1600,1.4995],"ct-cableway.jpg":["ct-cableway",[480,960,1081],null,0,0.6756],"ct-fog.jpg":["ct-fog",[480,960,1067],null,0,0.6669],"ct-sunrise.jpg":["ct-sunrise",[480,960],"ct-sunrise.jpg",1600,1.4995],"ct-aerial.jpg":["ct-aerial",[480,960],"ct-aerial.jpg",1600,1.4995],"ct-lions.jpg":["ct-lions",[480,960],"ct-lions.jpg",1600,1.4995],"ct-shore.jpg":["ct-shore",[480,960,1181],null,0,0.7381],"ind-minaret.jpg":["ind-minaret",[480,960,1600],null,0,1.5004],"ind-charminar.jpg":["ind-charminar",[480,960,1333],null,0,0.6665],"ind-secretariat.jpg":["ind-secretariat",[480,960,1600],null,0,1.5004],"ind-bazaar.jpg":["ind-bazaar",[480,960,1600],null,0,1.5004],"ind-pigeons.jpg":["ind-pigeons",[480,960,1600,2400],null,0,1.5],"kas-peaks.jpg":["kas-peaks",[480,960,1600],null,0,1.3333],"kas-lake.jpg":["kas-lake",[480,960,1125],null,0,0.5625],"nat-waterfall.jpg":["nat-waterfall",[480,960,1600],null,0,1.5004],"nat-mist.jpg":["nat-mist",[480,960,1600,2400],null,0,0.6667],"nat-clouds.jpg":["nat-clouds",[480,960,1600,2400],null,0,1.5],"nat-terraces.jpg":["nat-terraces",[480,960,1333],null,0,0.6665],"nat-dragonfly.jpg":["nat-dragonfly",[480,960,1600,2400],null,0,0.7271],"str-911.jpg":["str-911",[480,960,1600,2400],null,0,0.6667],"work-seagull.jpg":["work-seagull",[480,960,1600],null,0,0.61],"work-sunset.jpg":["work-sunset",[480,960,1600,2400],null,0,0.6667],"work-plane.jpg":["work-plane",[480,960,1600],null,0,0.5673],"work-excavator.jpg":["work-excavator",[480,960,1600,2400],null,0,0.6667],"work-plant.jpg":["work-plant",[480,960,1600,2400],null,0,0.6667],"hero.png":["hero",[480,960,1600],"hero.png",1774,2.0],"mo-ship-1400.jpg":["mo-ship",[800,1400,2000],null,0,0.6667],"nat-sunset-1400.jpg":["nat-sunset",[800,1400,2000],null,0,0.6657],"kas-summit.jpg":["kas-summit",[1000,1800,2800],null,0,1.7778],"ind-gate-1200.jpg":["ind-gate",[800,1200,1717],null,0,0.6667],"kas-road-1200.jpg":["kas-road",[800,1200,1800],null,0,0.75],"mc-gwagon-1200.jpg":["mc-gwagon",[800,1200,1685],null,0,0.6667],"mc-heli-1200.jpg":["mc-heli",[800,1200,1717],null,0,0.6667],"mc-tracker-1200.jpg":["mc-tracker",[800,1200,1717],null,0,0.6667]};
  window.TML_SS = function (src) {
    var k = String(src || "").split("?")[0].split("/").pop(), e = S[k];
    if (!e) return "";
    var a = e[1].map(function (w) { return e[0] + "-" + w + ".webp " + w + "w"; });
    if (e[2]) a.push(e[2] + " " + e[3] + "w");
    return a.join(", ");
  };
  window.TML_AR = function (src) {
    var k = String(src || "").split("?")[0].split("/").pop(), e = S[k];
    return e && e[4] ? e[4] : 0;
  };
  window.TML_THUMB = function (src) {
    var k = String(src || "").split("?")[0].split("/").pop(), e = S[k];
    return e ? e[0] + "-" + e[1][0] + ".webp" : src;
  };
})();
