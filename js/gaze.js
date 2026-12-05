/* The Usher's gaze.
   - Base portrait + two iris sprites share the SVG's 1160×1355 viewBox, so they scale together.
   - Each iris is masked by its own eye aperture and slides under a restored upper lash line.
   - Each eye aims at the pointer from its own position; travel is normalised per side of the
     screen so the lower half is as lively as the upper. Over the chevron the eyes go cross-eyed.
   - Touch, reduced motion or any failed image → the untouched master portrait stays on screen.
   - Also owns portrait hit-testing, so bursts behind opaque pixels don't react. */
(function (NS) {
  var cfg = NS.config.eyes;
  var svg, master, live, irises = [];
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
      loadImage("assets/iris-left.v2.png"),
      loadImage("assets/iris-right.v2.png"),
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
    var chev = document.getElementById("to-next");
    chev.addEventListener("focus", function () { chevronFocus = chev.matches(":focus-visible"); });
    chev.addEventListener("blur", function () { chevronFocus = false; });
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

  /* Each eye aims at the pointer from its own screen position.
     The distance to the pointer is normalised by the room left on THAT side of the eye
     (eyes sit low on the cover, so there is far less room below than above) — every screen
     edge maps to full travel, and diagonals stay diagonal.
     Near the chevron the eyes converge and drop: a deliberate, slightly cross-eyed look. */
  var pointer = null, chevron = null, chevronFocus = false;

  function onMove(e) {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    pointer = { x: e.clientX, y: e.clientY };
  }
  function rest() { pointer = null; }

  function aim(eye, b, s, px, py, vw, vh) {
    var ex = b.left + eye.cx * s, ey = b.top + eye.cy * s;
    var dx = px - ex, dy = py - ey;
    var rx = (dx < 0 ? ex : vw - ex) * cfg.reach;
    var ry = (dy < 0 ? ey : vh - ey) * cfg.reach;
    var nx = dx / Math.max(40, rx), ny = dy / Math.max(40, ry);
    var r = Math.hypot(nx, ny);
    if (r < 1e-4) return { x: 0, y: 0 };
    var k = Math.tanh(r * cfg.gain) / r;
    return { x: nx * k, y: ny * k };
  }

  function frame() {
    if (!running) return;
    var b = svg.getBoundingClientRect(), s = b.width / cfg.width;
    var vw = window.innerWidth, vh = window.innerHeight;
    var p = pointer;
    var c = 0;
    if (!chevron) chevron = document.getElementById("to-next");
    var cr = chevron.getBoundingClientRect();
    var ccx = cr.left + cr.width / 2, ccy = cr.top + cr.height / 2;
    if (chevronFocus && !p) p = { x: ccx, y: ccy };
    if (p) {
      var d = Math.hypot(p.x - ccx, p.y - ccy);
      c = smooth(clamp(1 - (d - 18) / cfg.crossRadius, 0, 1));
    }
    for (var i = 0; i < irises.length; i++) {
      var it = irises[i], eye = it.eye;
      var t = p ? aim(eye, b, s, p.x, p.y, vw, vh) : { x: 0, y: 0 };
      var side = eye.name === "left" ? 1 : -1;               // viewer's left eye turns right, and vice versa
      t.x = t.x * (1 - c) + side * cfg.cross * c;
      t.y = t.y * (1 - c) + 1 * c;
      it.cx = (it.cx || 0) + (t.x - (it.cx || 0)) * 0.16;
      it.cy = (it.cy || 0) + (t.y - (it.cy || 0)) * 0.16;
      var ox = it.cx * eye.maxX;
      var oy = it.cy * (it.cy > 0 ? eye.maxDown : eye.maxUp);
      it.el.setAttribute("transform", "translate(" + ox.toFixed(2) + " " + oy.toFixed(2) + ")");
    }
    raf = requestAnimationFrame(frame);
  }

  function smooth(v) { return v * v * (3 - 2 * v); }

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
