/* The Usher's gaze.
   - Base portrait + two iris sprites share the SVG's 1160×1355 viewBox, so they scale together.
   - Each iris is masked by its own eye aperture and slides under a restored upper lash line.
   - Gaze follows the DIRECTION to the pointer (elliptical, so diagonals read as diagonals);
     up/down travel is asymmetric because the upper lid sits low on this face.
   - Touch, reduced motion or any failed image → the untouched master portrait stays on screen.
   - Also owns portrait hit-testing, so bursts behind opaque pixels don't react. */
(function (NS) {
  var cfg = NS.config.eyes;
  var svg, master, live, irises = [];
  var target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  var running = false, ready = false, raf = 0;

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  function setup() {
    svg = document.getElementById("usher-svg");
    master = document.getElementById("usher-master");
    live = document.getElementById("usher-live");

    cfg.list.forEach(function (eye) {
      var iris = document.getElementById("iris-" + eye.name);
      iris.setAttribute("x", eye.cx - eye.irisSize / 2);
      iris.setAttribute("y", eye.cy - eye.irisSize / 2);
      irises.push({ el: iris, eye: eye });
    });

    Promise.all([
      loadImage("assets/usher-eye-base.v2.png"),
      loadImage("assets/iris-left.png"),
      loadImage("assets/iris-right.png"),
      loadImage("assets/eye-aperture-left.png"),
      loadImage("assets/eye-aperture-right.png"),
      loadImage("assets/eye-lid-left.png"),
      loadImage("assets/eye-lid-right.png")
    ]).then(function () {
      ready = true;
      update();
    }).catch(function () {
      ready = false;           // keep the master portrait
      update();
    });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    window.addEventListener("blur", rest);
    NS.media.reducedMotion.addEventListener("change", update);
    NS.media.finePointer.addEventListener("change", update);

    buildHitMap();
  }

  // live layers only for a real mouse/trackpad and full motion
  function update() {
    var on = ready && NS.media.finePointer.matches && !NS.media.reducedMotion.matches;
    live.setAttribute("visibility", on ? "visible" : "hidden");
    master.setAttribute("visibility", on ? "hidden" : "visible");
    if (on && !running) { running = true; raf = requestAnimationFrame(frame); }
    if (!on && running) { running = false; cancelAnimationFrame(raf); }
  }

  function eyeLine() {
    var b = svg.getBoundingClientRect();
    var s = b.width / cfg.width;
    return { x: b.left + 600 * s, y: b.top + 680 * s, s: s };  // midpoint between the pupils
  }

  function onMove(e) {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    var c = eyeLine();
    // normalise by an ellipse sized to the viewport, keep the direction, saturate softly with distance
    var nx = (e.clientX - c.x) / (window.innerWidth * 0.42);
    var ny = (e.clientY - c.y) / (window.innerHeight * 0.38);
    var r = Math.hypot(nx, ny);
    if (r < 1e-4) { target.x = target.y = 0; return; }
    var k = Math.tanh(r * cfg.gain) / r;
    target.x = nx * k;
    target.y = ny * k;
  }

  function rest() { target.x = 0; target.y = 0; }

  function frame() {
    if (!running) return;
    cur.x += (target.x - cur.x) * 0.14;
    cur.y += (target.y - cur.y) * 0.14;
    for (var i = 0; i < irises.length; i++) {
      var it = irises[i], eye = it.eye;
      var dx = cur.x * eye.maxX;
      var dy = cur.y * (cur.y > 0 ? eye.maxDown : eye.maxUp);
      it.el.setAttribute("transform", "translate(" + dx.toFixed(2) + " " + dy.toFixed(2) + ")");
    }
    raf = requestAnimationFrame(frame);
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- portrait hit-testing ---------- */
  var hit = null; // { w, h, data } alpha map at 1/4 scale

  function buildHitMap() {
    loadImage("assets/usher-portrait.clean.png").then(function (img) {
      var w = Math.round(cfg.width / 4), h = Math.round(cfg.height / 4);
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      var ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      var px = ctx.getImageData(0, 0, w, h).data;   // throws when opened from file:// → fallback shape
      var a = new Uint8Array(w * h);
      for (var i = 0; i < w * h; i++) a[i] = px[i * 4 + 3];
      hit = { w: w, h: h, data: a };
    }).catch(function () { hit = null; });
  }

  // fallback silhouette in source pixels: hair cloud, face, neck
  function inShape(x, y) {
    function ell(cx, cy, rx, ry) { var dx = (x - cx) / rx, dy = (y - cy) / ry; return dx * dx + dy * dy <= 1; }
    return ell(590, 330, 520, 300) || ell(596, 720, 330, 470) || (y > 1000 && x > 330 && x < 860);
  }

  NS.gaze = {
    setup: setup,
    // true when (clientX, clientY) lands on a visibly opaque part of the portrait
    coversPoint: function (clientX, clientY) {
      if (!svg) return false;
      var b = svg.getBoundingClientRect();
      if (clientX < b.left || clientX > b.right || clientY < b.top || clientY > b.bottom) return false;
      var x = (clientX - b.left) / b.width * cfg.width;
      var y = (clientY - b.top) / b.height * cfg.height;
      if (!hit) return inShape(x, y);
      var ix = Math.min(hit.w - 1, Math.floor(x / 4)), iy = Math.min(hit.h - 1, Math.floor(y / 4));
      return hit.data[iy * hit.w + ix] > 110;
    }
  };
})(window.OLDNEWS);
