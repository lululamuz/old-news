/* Editor's Note: one smooth line that connects every block of text in reading order. The blocks sit on
   white paper boxes (css/note.css), so the line passes underneath them and is only seen in the gaps.
   It grows as the reader scrolls down and draws back when they scroll up (its tip follows a point a little
   below the middle of the screen). Small printed shapes wait on it, only in open space, never touching text:
   they pop in when the line reaches them and go again when it retracts. Rebuilt on resize. */
(function (NS) {
  var cfg = NS.config.note.line || {};
  var shapesG_mask;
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
    var sparks = "";
    [[-16, -14, 0], [17, -12, .25], [-14, 14, .5], [16, 15, .75], [0, -22, .4]].forEach(function (k) {
      sparks += '<path class="note-line__spark" style="--tx:' + k[0] + 'px;--ty:' + k[1] + 'px;--d:' + k[2] + 's" d="M0-5 C.6-1.2 1.2-.6 5 0 C1.2.6.6 1.2 0 5 C-.6 1.2-1.2.6-5 0 C-1.2-.6-.6-1.2 0-5Z"/>';
    });
    svg.innerHTML = '<path class="note-line__path"/><g class="note-line__shapes"></g>' +
      '<defs><filter id="note-line-feather" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3.5"/></filter>' +
      '<mask id="note-line-mask" maskUnits="userSpaceOnUse"><rect class="note-line__mask-bg" fill="#fff"/><g class="note-line__mask-ink" fill="#000" filter="url(#note-line-feather)"></g></mask></defs>' +
      '<g class="note-line__tip"><circle class="note-line__dot" r="5"/>' + sparks + '<path class="note-line__heart" d="M0 11 C-5 7 -15 1 -15 -6 C-15 -11.5 -11 -15 -6.5 -15 C-3.5 -15 -1.2 -13 0 -10 C1.2 -13 3.5 -15 6.5 -15 C11 -15 15 -11.5 15 -6 C15 1 5 7 0 11Z"/></g>';
    wrapText();
    note.insertBefore(svg, note.firstChild);
    path = svg.querySelector(".note-line__path");
    path.setAttribute("mask", "url(#note-line-mask)");
    shapesG_mask = svg.querySelector(".note-line__mask-ink");
    tip = svg.querySelector(".note-line__tip");
    shapesG = svg.querySelector(".note-line__shapes");

    build();
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(build, 200); });
    document.addEventListener("oldnews:layout", function () { clearTimeout(t); t = setTimeout(build, 200); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // white paper only right behind the words: every line of text is wrapped in an inline .ink-paper span
  function wrapText() {
    var list = note.querySelectorAll("p, li, h3, h4, blockquote, figcaption");
    Array.prototype.forEach.call(list, function (el) {
      if (el.closest(".disp, .fn-layer, .sr-only, .ink-paper") || el.querySelector("p, li, h3, h4, blockquote")) return;
      if (!el.textContent.trim()) return;
      var w = document.createElement("span");
      w.className = "ink-paper";
      while (el.firstChild) w.appendChild(el.firstChild);
      el.appendChild(w);
    });
  }

  // a seeded random, so the line keeps its shape between rebuilds
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  // every block of text on the page: the line runs underneath them (they sit on white "paper" boxes)
  var BLOCKS = ".note__head, .disp, .lede, .col, .aside, .nowork, .nest-word, .signoff";
  function blockRects() {
    var nr = note.getBoundingClientRect();
    return Array.prototype.filter.call(note.querySelectorAll(BLOCKS), function (el) {
      return el.offsetParent && !el.parentElement.closest(".col, .aside, .lede");
    }).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, l: r.left - nr.left, r: r.right - nr.left, t: r.top - nr.top, b: r.bottom - nr.top };
    }).filter(function (b) { return b.r - b.l > 4 && b.b - b.t > 4; });
  }

  function build() {
    var f = function (n) { return n.toFixed(1); };
    var nr = note.getBoundingClientRect(), W = nr.width, H = note.scrollHeight;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.style.height = H + "px";
    var rand = rng(cfg.seed || 2060);
    var halo = cfg.halo || 12;

    // reading order (document order): one smooth curve through the middle of every block. The blocks sit on
    // white paper, so the curve is only seen in the open space between them, going from one into the next.
    var rects = blockRects();
    // through the middle of a paragraph (hidden between its lines); but a one- or two-line block is passed
    // just underneath, like an underline, so the line never runs along a sentence and gets cut off by it
    var pts = rects.map(function (b) {
      var short = b.b - b.t < (cfg.shortBlock || 70) && !b.el.classList.contains("disp");
      return { x: (b.l + b.r) / 2, y: short ? b.b + 18 : (b.t + b.b) / 2 };
    });
    // ... and on to the editor's signature: the line ends just after "Na Zhuomalamu", where the heart lands
    var sig = note.querySelector(".signoff__name .ink-paper") || note.querySelector(".signoff__name");
    if (sig) {
      var sr = sig.getBoundingClientRect();
      if (pts.length) pts.pop();                         // the sign-off block itself is replaced by the name
      pts.push({ x: Math.min(W - 16, sr.right - nr.left + 46), y: sr.top - nr.top - 18 });   // come in from the right
      pts.push({ x: sr.right - nr.left + 32, y: sr.top - nr.top + sr.height * 0.5 });
    }
    pts = pts.filter(function (p, i) { return i === 0 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > 30; });
    if (pts.length < 2) { path.setAttribute("d", ""); samples = []; return; }
    path.setAttribute("d", centripetal(pts));

    // sample the path once: length ↔ height on the page
    total = path.getTotalLength();
    samples = [];
    var maxY = 0, pathPts = [];
    for (var s = 0; s <= total; s += 6) {
      var p = path.getPointAtLength(s);
      pathPts.push({ s: s, x: p.x, y: p.y });
      maxY = Math.max(maxY, p.y);
      samples.push({ s: s, y: maxY });
    }
    path.style.strokeDasharray = total + " " + total;

    // the line passes under the words: every line of text is cut out of it (an SVG mask), nothing is painted
    // over the page. Each line's cut-out reaches halfway to the next line, so the line never shows between them.
    var bg = svg.querySelector(".note-line__mask-bg");
    bg.setAttribute("width", W); bg.setAttribute("height", H);
    var cut = "";
    Array.prototype.forEach.call(note.querySelectorAll(".ink-paper"), function (el) {
      var lh = parseFloat(getComputedStyle(el).lineHeight) || 0;
      var tight = !!el.closest(".signoff");               // the sign-off: cut out just the ink, not the script's tall box
      // every piece of text inside, including big inline words (a footnote term like "Empty nesters.")
      var range = document.createRange(); range.selectNodeContents(el);
      Array.prototype.forEach.call(range.getClientRects(), function (r) {
        if (r.width < 1 || r.height < 1) return;
        var extra = (tight ? -r.height * 0.18 : Math.max(3, (lh - r.height) / 2 + 2)) + 5, side = 9;   // +5/9: room for the soft edge outside the ink
        cut += '<rect x="' + f(r.left - nr.left - side) + '" y="' + f(r.top - nr.top - extra) + '" width="' + f(r.width + side * 2) + '" height="' + f(r.height + extra * 2) + '" rx="4"/>';
      });
    });
    shapesG_mask.innerHTML = cut;

    // shapes only where the line is out in the open, never touching a word or a letter
    var ink = [];
    Array.prototype.forEach.call(note.querySelectorAll(".ink-paper, .r-ch, .disp__inner, .note__head, hr"), function (el) {
      Array.prototype.forEach.call(el.getClientRects(), function (r) {
        ink.push({ l: r.left - nr.left, r: r.right - nr.left, t: r.top - nr.top, b: r.bottom - nr.top });
      });
    });
    function clear(x, y, r) {
      for (var i = 0; i < ink.length; i++) {
        var b = ink[i], m = r + 14;
        if (x > b.l - m && x < b.r + m && y > b.t - m && y < b.b + m) return false;
      }
      return x > r + 4 && x < W - r - 4;
    }
    shapesG.innerHTML = ""; marks = [];
    var every = cfg.shapeEvery || 420, lastAt = -1e9;
    for (var k = 0; k < pathPts.length; k++) {
      var q = pathPts[k], size = 16 + rand() * 12;
      if (q.s - lastAt < every || !clear(q.x, q.y, size / 2)) continue;
      if (rand() > (cfg.shapeChance || 0.55)) { lastAt = q.s - every * 0.5; continue; }
      lastAt = q.s;
      var name = NAMES[Math.floor(rand() * NAMES.length)];
      var g = document.createElementNS(NS_SVG, "g");
      g.setAttribute("class", "note-line__shape");
      g.setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ")");
      g.innerHTML = '<g class="note-line__pop" style="--rot:' + Math.floor(rand() * 360) + 'deg;color:' + INKS[Math.floor(rand() * INKS.length)] +
        '"><g transform="scale(' + (size / 200).toFixed(3) + ')" fill="currentColor">' + SHAPES[name] + "</g></g>";
      shapesG.appendChild(g);
      marks.push({ at: q.s, el: g, on: false });
    }

    shown = Math.min(shown, total);
    onScroll();
    if (NS.media.reducedMotion.matches) { shown = target = total; paint(); }
  }

  // centripetal Catmull-Rom through the points (no overshoot, no loops), as cubic Béziers
  function centripetal(p) {
    var f = function (n) { return n.toFixed(1); }, d = "M" + f(p[0].x) + " " + f(p[0].y);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      var d1 = Math.sqrt(Math.hypot(p1.x - p0.x, p1.y - p0.y)) || 1e-4,
          d2 = Math.sqrt(Math.hypot(p2.x - p1.x, p2.y - p1.y)) || 1e-4,
          d3 = Math.sqrt(Math.hypot(p3.x - p2.x, p3.y - p2.y)) || 1e-4;
      var b1x = (d1 * d1 * p2.x - d2 * d2 * p0.x + (2 * d1 * d1 + 3 * d1 * d2 + d2 * d2) * p1.x) / (3 * d1 * (d1 + d2));
      var b1y = (d1 * d1 * p2.y - d2 * d2 * p0.y + (2 * d1 * d1 + 3 * d1 * d2 + d2 * d2) * p1.y) / (3 * d1 * (d1 + d2));
      var b2x = (d3 * d3 * p1.x - d2 * d2 * p3.x + (2 * d3 * d3 + 3 * d3 * d2 + d2 * d2) * p2.x) / (3 * d3 * (d3 + d2));
      var b2y = (d3 * d3 * p1.y - d2 * d2 * p3.y + (2 * d3 * d3 + 3 * d3 * d2 + d2 * d2) * p2.y) / (3 * d3 * (d3 + d2));
      if (i === 0) { b1x = p1.x + (p2.x - p1.x) / 3; b1y = p1.y + (p2.y - p1.y) / 3; }
      if (i === p.length - 2) { b2x = p2.x - (p2.x - p1.x) / 3; b2y = p2.y - (p2.y - p1.y) / 3; }
      d += " C" + f(b1x) + " " + f(b1y) + " " + f(b2x) + " " + f(b2y) + " " + f(p2.x) + " " + f(p2.y);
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
    // the page snaps on before the tip could reach the bottom: once the signature is fully in view, finish
    var sig = note.querySelector(".signoff__name");
    if (sig) { var r = sig.getBoundingClientRect(); if (r.bottom < window.innerHeight - 12 && r.top > 0) target = total; }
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
    tip.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ")");
    tip.style.opacity = shown > 2 && !maskedAt(p) ? 1 : 0;
    tip.classList.toggle("is-home", shown >= total - 3);   // arrived at the signature: wiggle and sparkle
    for (var i = 0; i < marks.length; i++) {
      var on = shown >= marks[i].at;
      if (on !== marks[i].on) { marks[i].on = on; marks[i].el.classList.toggle("is-on", on); }
    }
  }

  // the dot hides while it is under a word, like the line
  function maskedAt(p) {
    var rs = shapesG_mask.children;
    for (var i = 0; i < rs.length; i++) {
      var x = +rs[i].getAttribute("x"), y = +rs[i].getAttribute("y");
      if (p.x > x && p.x < x + +rs[i].getAttribute("width") && p.y > y && p.y < y + +rs[i].getAttribute("height")) return true;
    }
    return false;
  }

  NS.scrollLine = { setup: setup, rebuild: build };
})(window.OLDNEWS);
