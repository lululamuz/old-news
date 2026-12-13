/* Editor's Note: a curvy guide line that runs down the page, swinging out to the side of each paragraph.
   It grows as the reader scrolls down and draws back when they scroll up (its tip follows a point a little
   below the middle of the screen). Now and then it curls into a loop, and small printed shapes wait
   along it: they pop in when the line reaches them and go again when it retracts. Rebuilt on resize. */
(function (NS) {
  var cfg = NS.config.note.line || {};
  var note, svg, path, tip, shapesG, samples = [], total = 0, shown = 0, target = 0, raf = 0, marks = [];
  var NS_SVG = "http://www.w3.org/2000/svg";
  var SHAPES = {
    burst: '<use href="#burst-shape"/>',
    dot: '<circle r="90"/>',
    star: '<path d="M0-100 C12-24 24-12 100 0 C24 12 12 24 0 100 C-12 24-24 12-100 0 C-24-12-12-24 0-100Z"/>',
    ring: '<circle r="74" fill="none" stroke="currentColor" stroke-width="24"/>',
    half: '<path d="M-95 10 A95 95 0 0 1 95 10Z"/>'
  };
  var NAMES = ["burst", "star", "dot", "ring", "half"];
  var INKS = ["#FF007D", "#3155FF", "#F1F65B", "#FF2E2E", "#9FBFFF"];

  function setup() {
    // drawn on the page's sheet (it has its own paper and turns with the page)
    note = document.getElementById("note-leaf") || document.getElementById("page-02");
    if (!note) return;
    svg = document.createElementNS(NS_SVG, "svg");
    svg.setAttribute("class", "note-line");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path class="note-line__path"/><g class="note-line__shapes"></g><circle class="note-line__tip" r="5"/>';
    note.insertBefore(svg, note.firstChild);
    path = svg.querySelector(".note-line__path");
    tip = svg.querySelector(".note-line__tip");
    shapesG = svg.querySelector(".note-line__shapes");

    build();
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(build, 200); });
    document.addEventListener("oldnews:layout", function () { clearTimeout(t); t = setTimeout(build, 200); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // a seeded random, so the line keeps its shape between rebuilds
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  function build() {
    var nr = note.getBoundingClientRect(), W = nr.width, H = note.scrollHeight;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.style.height = H + "px";
    var rand = rng(cfg.seed || 2060);
    var pad = parseFloat(getComputedStyle(note).paddingLeft) || 40;
    var edge = Math.max(18, pad * 0.5);                  // never closer to the paper's edge than this
    var side = Math.max(14, Math.min(46, W * 0.03));

    // one point beside each block of body text, on whichever side of the page the block sits
    var blocks = Array.prototype.filter.call(note.querySelectorAll(".lede, .col, .aside, .nowork, .signoff"), function (el) {
      return !el.parentElement.closest(".col, .aside") && el.offsetParent;
    }).map(function (el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - nr.left, r: r.right - nr.left, t: r.top - nr.top, b: r.bottom - nr.top };
    }).filter(function (b) { return b.b - b.t > 8; }).sort(function (a, b) { return a.t - b.t; });

    var pts = [{ x: W * 0.5, y: 0 }];
    blocks.forEach(function (b, i) {
      var left = (b.l + b.r) / 2 < W / 2;
      var x = left ? Math.max(edge, b.l - side) : Math.min(W - edge, b.r + side);
      var y = b.t + Math.min(60, (b.b - b.t) * 0.35);
      var prev = pts[pts.length - 1];
      if (y - prev.y < 40) return;                       // blocks side by side: one point is enough
      // now and then the line curls once on its way across
      if (i > 0 && rand() < (cfg.loops === undefined ? 0.34 : cfg.loops) && y - prev.y > 160) {
        var mx = Math.min(W - edge - 50, Math.max(edge + 50, (prev.x + x) / 2 + (rand() - .5) * W * 0.2)), my = (prev.y + y) / 2, r = 26 + rand() * 18, dir = rand() < .5 ? 1 : -1;
        pts.push({ x: mx - r * dir, y: my - r * .2 }, { x: mx, y: my - r }, { x: mx + r * dir, y: my - r * .1 }, { x: mx, y: my + r * .7 }, { x: mx - r * 1.3 * dir, y: my + r * .4 });
      }
      pts.push({ x: x, y: y });
    });
    pts.push({ x: W * 0.5, y: H - 20 });
    path.setAttribute("d", catmull(pts));

    // sample the path once: length ↔ height on the page
    total = path.getTotalLength();
    samples = [];
    var step = 6, maxY = 0;
    for (var s = 0; s <= total; s += step) {
      var p = path.getPointAtLength(s);
      maxY = Math.max(maxY, p.y);                        // loops go up and down; keep the height monotonic
      samples.push({ s: s, y: maxY });
    }
    path.style.strokeDasharray = total + " " + total;

    // shapes waiting along the line
    shapesG.innerHTML = ""; marks = [];
    var every = cfg.shapeEvery || 520;
    for (var at = every * 0.6; at < total - 60; at += every * (0.75 + rand() * 0.5)) {
      var q = path.getPointAtLength(at), q2 = path.getPointAtLength(Math.min(total, at + 2));
      var nx = -(q2.y - q.y), ny = q2.x - q.x, nl = Math.hypot(nx, ny) || 1, off = (rand() < .5 ? -1 : 1) * (16 + rand() * 12);
      var name = NAMES[Math.floor(rand() * NAMES.length)], size = 14 + rand() * 14;
      var g = document.createElementNS(NS_SVG, "g");
      g.setAttribute("class", "note-line__shape");
      g.setAttribute("transform", "translate(" + (q.x + nx / nl * off).toFixed(1) + " " + (q.y + ny / nl * off).toFixed(1) + ")");
      g.innerHTML = '<g class="note-line__pop" style="--rot:' + Math.floor(rand() * 360) + 'deg;color:' + INKS[Math.floor(rand() * INKS.length)] +
        '"><g transform="scale(' + (size / 100).toFixed(3) + ')" fill="currentColor">' + SHAPES[name] + "</g></g>";
      shapesG.appendChild(g);
      marks.push({ at: at, el: g, on: false });
    }

    shown = Math.min(shown, total);
    onScroll();
    if (NS.media.reducedMotion.matches) { shown = target = total; paint(); }
  }

  // Catmull-Rom through the points, as cubic Béziers
  function catmull(p) {
    var d = "M" + p[0].x.toFixed(1) + " " + p[0].y.toFixed(1);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2, k = 1 / 6;
      d += " C" + (p1.x + (p2.x - p0.x) * k).toFixed(1) + " " + (p1.y + (p2.y - p0.y) * k).toFixed(1) + " " +
        (p2.x - (p3.x - p1.x) * k).toFixed(1) + " " + (p2.y - (p3.y - p1.y) * k).toFixed(1) + " " + p2.x.toFixed(1) + " " + p2.y.toFixed(1);
    }
    return d;
  }

  function lengthAtY(y) {
    if (!samples.length || y <= 0) return 0;
    var lo = 0, hi = samples.length - 1;
    if (y >= samples[hi].y) return total;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (samples[m].y < y) lo = m; else hi = m; }
    return samples[hi].s;
  }

  function onScroll() {
    if (!samples.length) return;
    var nr = note.getBoundingClientRect();
    target = lengthAtY(window.innerHeight * (cfg.follow || 0.62) - nr.top);
    if (!raf) raf = requestAnimationFrame(loop);
  }

  // the tip eases after the scroll, so the line glides rather than jumps
  function loop() {
    raf = 0;
    shown += (target - shown) * 0.16;
    if (Math.abs(target - shown) < 0.5) shown = target;
    paint();
    if (shown !== target) raf = requestAnimationFrame(loop);
  }

  function paint() {
    path.style.strokeDashoffset = (total - shown).toFixed(1);
    var p = path.getPointAtLength(Math.max(0, shown));
    tip.setAttribute("cx", p.x.toFixed(1)); tip.setAttribute("cy", p.y.toFixed(1));
    tip.style.opacity = shown > 2 && shown < total - 2 ? 1 : 0;
    for (var i = 0; i < marks.length; i++) {
      var on = shown >= marks[i].at;
      if (on !== marks[i].on) { marks[i].on = on; marks[i].el.classList.toggle("is-on", on); }
    }
  }

  NS.scrollLine = { setup: setup, rebuild: build };
})(window.OLDNEWS);
