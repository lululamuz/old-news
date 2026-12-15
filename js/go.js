/* GO SEE FOR YOURSELF. — the Usher's instruction, stamped in four different hands, between two strips of
   the Usher's own eyes printed as red halftone (the eyes from the cover, still watching). Then the sheet
   lifts away and the city is underneath. Click / Enter / Skip jumps ahead. */
(function (NS) {
  var go, scene, timers = [], playing = false, eyesDrawn = false;

  function setup() {
    go = document.getElementById("go");
    go.classList.add("go--" + (((NS.config.city || {}).go || {}).look || "red"));
    scene = document.querySelector(".scene--go");
    document.getElementById("go-skip").addEventListener("click", finish);
    go.addEventListener("click", function (e) { if (!e.target.closest(".go__skip")) finish(); });
    document.addEventListener("keydown", function (e) { if (playing && (e.key === "Enter" || e.key === "Escape")) finish(); });
    document.addEventListener("oldnews:scene", function (e) { if (e.detail.name === "go" && !playing) play(true); });
  }

  function later(fn, ms) { timers.push(setTimeout(fn, NS.media.reducedMotion.matches ? 0 : ms)); }

  function play(alreadyThere) {
    playing = true;
    timers.forEach(clearTimeout); timers = [];
    go.className = "go pal-sky-red go--" + (((NS.config.city || {}).go || {}).look || "red");
    scene.classList.remove("is-peeling");
    drawEyes();
    if (!alreadyThere) NS.journey.go("go");
    later(function () { go.classList.add("s1"); }, 250);
    later(function () { go.classList.add("s2"); }, 650);
    later(function () { go.classList.add("s3"); }, 1050);
    later(function () { go.classList.add("s4"); }, 1400);
    later(function () { go.classList.add("s5"); }, 2000);
    later(finish, 4200);
    var fid = NS.cinema && NS.cinema.arrivalFilm(); if (fid) NS.cinema.prime(fid);
    document.getElementById("go-skip").focus({ preventScroll: true });
  }

  // the sheet lifts off and the city is already there underneath
  function finish() {
    if (!playing) return;
    playing = false;
    timers.forEach(clearTimeout); timers = [];
    go.classList.add("s1", "s2", "s3", "s4", "s5");
    scene.classList.add("is-peeling");
    NS.journey.go("city");
    // the first time: the film plays over the city (which loads underneath), then the reader is set down
    // in the city where the film ends
    var fid = NS.cinema && NS.cinema.arrivalFilm();
    if (fid) {
      var f = NS.config.films[fid];
      NS.cinema.play(fid, { onEnd: function () { if (NS.city3d && NS.city3d.arrive) NS.city3d.arrive(f.arrival); } });
    }
    setTimeout(function () { scene.classList.remove("is-peeling"); }, 1300);
    var map = document.querySelector(".scene--city.is-3d") ? null : document.getElementById("citymap");
    if (map) map.focus({ preventScroll: true });
  }

  /* the Usher's eyes, cropped from the portrait and screen-printed black on red */
  function drawEyes() {
    if (eyesDrawn) return;
    var img = new Image();
    img.onload = function () {
      eyesDrawn = true;
      Array.prototype.forEach.call(go.querySelectorAll(".go__eyes canvas"), function (cv, k) { strip(cv, img, k); });
    };
    img.src = "assets/usher-portrait.clean.png";
  }

  function strip(cv, img, k) {
    var h = 96, dpr = Math.min(2, window.devicePixelRatio || 1);
    var cropW = 440, cropH = 120, tileW = Math.round(h * cropW / cropH);
    var tiles = Math.ceil(window.innerWidth / tileW) + 1, W = tiles * tileW * 2;      // ×2 for a seamless loop
    cv.width = W * dpr; cv.height = h * dpr;
    cv.style.width = W + "px"; cv.style.height = h + "px";
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);

    // one halftoned tile
    var t = document.createElement("canvas"); t.width = tileW; t.height = h;
    var tx = t.getContext("2d");
    tx.fillStyle = "#fff"; tx.fillRect(0, 0, tileW, h);
    tx.drawImage(img, 380, 618, cropW, cropH, 0, 0, tileW, h);
    var d = tx.getImageData(0, 0, tileW, h).data;
    // the eyes are printed in the palette's spot colour on its paper (red dots on sky blue)
    var cs = getComputedStyle(go);
    tx.fillStyle = cs.getPropertyValue("--c-bg").trim() || "#9FBFFF"; tx.fillRect(0, 0, tileW, h);
    tx.fillStyle = cs.getPropertyValue("--c-a").trim() || "#FF2E2E";
    var p = 4.2;
    for (var yy = 0; yy < h; yy += p) for (var xx = (yy / p % 2) * p / 2; xx < tileW; xx += p) {
      var i = ((yy | 0) * tileW + (xx | 0)) * 4, L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
      var dark = Math.max(0, Math.min(1, (0.88 - L) * 1.7));
      if (dark < .05) continue;
      tx.beginPath(); tx.arc(xx, yy, p * .62 * Math.sqrt(dark), 0, Math.PI * 2); tx.fill();
    }
    for (var n = 0; n < tiles * 2; n++) x.drawImage(t, n * tileW + (k ? tileW / 2 : 0) - (k ? tileW : 0), 0);
  }

  NS.go = { setup: setup, play: play, finish: finish };
})(window.OLDNEWS);
