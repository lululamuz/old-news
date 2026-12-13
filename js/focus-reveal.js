/* "A second look" — the reader's cursor (or finger) is a focus circle.
   Words inside it sharpen and stay sharp; key words then drift to blue; outlined display letters
   fill with solid blue. At 70% the rest comes into focus by itself, then the page is "clear"
   (event: oldnews:note-clear) and the handwritten layer may appear. */
(function (NS) {
  var cfg = NS.config.note;
  var note, items = [], cells = {}, CELL = 120;
  var done = 0, total = 0, finished = false, auto = false;
  var mouse = null, inView = false;

  function setup() {
    note = document.getElementById("page-02");
    paintGrain();
    splitWords();
    splitLetters();

    measure();
    document.addEventListener("oldnews:layout", measure);
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(measure, 160); });

    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }).observe(note);

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      mouse = { x: e.clientX, y: e.clientY };
      focusAt(e.clientX, e.clientY, cfg.focusRadius);
    }, { passive: true });
    window.addEventListener("scroll", function () {
      if (mouse) focusAt(mouse.x, mouse.y, cfg.focusRadius);
    }, { passive: true });
    // touch: the finger is the focus, while tapping or dragging (the page still scrolls normally)
    var touch = function (e) {
      for (var i = 0; i < e.touches.length; i++) focusAt(e.touches[i].clientX, e.touches[i].clientY, cfg.touchRadius);
    };
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });

    var btn = document.getElementById("reveal-all");
    btn.addEventListener("click", function () { revealRest(null, true); });

    // keyboard readers: whatever gets focus inside the note becomes clear around it
    note.addEventListener("focusin", function (e) {
      var r = e.target.getBoundingClientRect();
      if (e.target !== note) focusAt(r.left + r.width / 2, r.top + r.height / 2, cfg.focusRadius * 1.6);
    });

    if (NS.media.reducedMotion.matches) revealRest(null, true, true);
  }

  /* ---------- building ---------- */
  function paintGrain() {
    var c = document.createElement("canvas"), n = 56;
    c.width = c.height = n;
    var ctx = c.getContext("2d"), img = ctx.createImageData(n, n);
    for (var i = 0; i < n * n; i++) {
      var on = Math.random() < 0.62;
      img.data[i * 4 + 3] = on ? 120 + Math.random() * 135 : Math.random() * 40;
    }
    ctx.putImageData(img, 0, 0);
    note.style.setProperty("--grain", "url(" + c.toDataURL() + ")");
  }

  function textNodes(root) {
    var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    while (w.nextNode()) if (w.currentNode.nodeValue.trim()) out.push(w.currentNode);
    return out;
  }

  function splitWords() {
    var blocks = note.querySelectorAll("[data-reveal]");
    for (var b = 0; b < blocks.length; b++) {
      var nodes = textNodes(blocks[b]);
      for (var i = 0; i < nodes.length; i++) {
        var parts = nodes[i].nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
        for (var p = 0; p < parts.length; p++) {
          if (!parts[p]) continue;
          if (/^\s+$/.test(parts[p])) { frag.appendChild(document.createTextNode(parts[p])); continue; }
          var s = document.createElement("span");
          s.className = "r-w";
          s.textContent = parts[p];
          frag.appendChild(s);
          items.push({ el: s, kind: "w" });
        }
        nodes[i].parentNode.replaceChild(frag, nodes[i]);
      }
    }
  }

  function splitLetters() {
    var blocks = note.querySelectorAll("[data-display]");
    for (var b = 0; b < blocks.length; b++) {
      var inner = blocks[b].querySelector(".disp__inner") || blocks[b];
      var text = inner.textContent;
      var sr = document.createElement("span");          // what assistive tech reads
      sr.className = "sr-only";
      sr.textContent = text;
      inner.setAttribute("aria-hidden", "true");
      inner.textContent = "";
      var words = text.split(/(\s+)/);
      for (var w = 0; w < words.length; w++) {
        if (/^\s+$/.test(words[w])) { inner.appendChild(document.createTextNode(" ")); continue; }
        var ws = document.createElement("span");
        ws.style.whiteSpace = "nowrap";
        for (var k = 0; k < words[w].length; k++) {
          var ch = document.createElement("span");
          ch.className = "r-ch";
          ch.textContent = words[w][k];
          dealPattern(ch, blocks[b]);
          ws.appendChild(ch);
          items.push({ el: ch, kind: "ch" });
        }
        inner.appendChild(ws);
      }
      blocks[b].insertBefore(sr, inner);
    }
    total = items.length;
  }

  /* ---------- patterns and stickers ---------- */
  var PATTERNS = ["solid", "dots", "stripes", "rings", "check", "solid", "dots"];
  // seeded, so every letter keeps the same pattern on every visit (change cfg.patternSeed for another set)
  var lastPat = "", seed = cfg.patternSeed || 2060;
  function srand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function dealPattern(ch, block) {
    var p;
    do { p = PATTERNS[Math.floor(srand() * PATTERNS.length)]; } while (p === lastPat);
    lastPat = p;
    ch.dataset.pat = p;
    ch.style.setProperty("--tilt", (srand() * 16 - 8).toFixed(1) + "deg");

  }

  var stickerLayer, stickers = 0;
  var SHAPES = {
    burst: '<use href="#burst-shape"/>',
    dot: '<circle r="90"/>',
    star: '<path d="M0-100 C12-24 24-12 100 0 C24 12 12 24 0 100 C-12 24-24 12-100 0 C-24-12-12-24 0-100Z"/>',
    ring: '<circle r="78"/>',
    half: '<path d="M-95 10 A95 95 0 0 1 95 10Z"/>'
  };
  var SHAPE_NAMES = Object.keys(SHAPES);
  var STICKER_INKS = ["#FF007D", "#3155FF", "#F1F65B", "#FF2E2E", "#9FBFFF"];
  function sticker(it) {
    if (stickers >= (cfg.maxStickers || 18) || Math.random() >= (cfg.stickerChance === undefined ? 0.16 : cfg.stickerChance)) return;
    if (!stickerLayer) {
      stickerLayer = document.createElement("div");
      stickerLayer.className = "note-stickers";
      stickerLayer.setAttribute("aria-hidden", "true");
      note.appendChild(stickerLayer);
    }
    stickers++;
    var r = it.el.getBoundingClientRect(), nr = note.getBoundingClientRect();
    var name = SHAPE_NAMES[Math.floor(Math.random() * SHAPE_NAMES.length)];
    var el = document.createElement("span");
    el.className = "sticker sticker--" + name;
    var size = r.height * (0.18 + Math.random() * 0.2);
    // sit on a corner of the letter, half on it, half off
    var cx = r.left - nr.left + (Math.random() < .5 ? r.width * 0.15 : r.width * 0.85);
    var cy = r.top - nr.top + (Math.random() < .5 ? r.height * 0.22 : r.height * 0.8);
    el.style.cssText = "left:" + cx.toFixed(0) + "px;top:" + cy.toFixed(0) + "px;--s:" + size.toFixed(0) + "px;--c:" +
      STICKER_INKS[Math.floor(Math.random() * STICKER_INKS.length)] + ";--r0:" + (Math.random() * 360).toFixed(0) + "deg;--spin:" +
      (18 + Math.random() * 20).toFixed(0) + "s;--dir:" + (Math.random() < .5 ? "360deg" : "-360deg");
    el.innerHTML = '<svg viewBox="-100 -100 200 200">' + SHAPES[name] + "</svg>";
    stickerLayer.appendChild(el);
  }

  // document-space centres, bucketed into a coarse grid for quick lookups
  function measure() {
    cells = {};
    var sx = window.scrollX, sy = window.scrollY;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], r = it.el.getBoundingClientRect();
      it.x = r.left + r.width / 2 + sx;
      it.y = r.top + r.height / 2 + sy;
      it.h = r.height;
      var key = Math.floor(it.x / CELL) + ":" + Math.floor(it.y / CELL);
      (cells[key] || (cells[key] = [])).push(it);
    }
  }

  /* ---------- revealing ---------- */
  function focusAt(cx, cy, radius) {
    if (finished || !inView || NS.pageTurn && NS.pageTurn.busy) return;
    var x = cx + window.scrollX, y = cy + window.scrollY;
    var gx0 = Math.floor((x - radius) / CELL), gx1 = Math.floor((x + radius) / CELL);
    var gy0 = Math.floor((y - radius) / CELL), gy1 = Math.floor((y + radius) / CELL);
    for (var gx = gx0; gx <= gx1; gx++) for (var gy = gy0; gy <= gy1; gy++) {
      var list = cells[gx + ":" + gy];
      if (!list) continue;
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (it.on) continue;
        // display letters are big: let the circle catch them a little earlier
        var rr = it.kind === "ch" ? radius + it.h * 0.25 : radius;
        var dx = it.x - x, dy = it.y - y;
        if (dx * dx + dy * dy <= rr * rr) light(it);
      }
    }
    if (!auto && done / total >= cfg.autoRevealAt) revealRest({ x: x, y: y });
  }

  function light(it) {
    if (it.on) return;
    it.on = true;
    it.el.classList.add(it.kind === "ch" ? "is-filled" : "is-clear");
    if (it.kind === "ch") sticker(it);
    done++;
    if (done >= total) finish();
  }

  // the rest sharpens in a wave travelling out from the reader's last focus point (or top-down)
  function revealRest(from, fromButton, instant) {
    if (auto) return;
    auto = true;
    var rest = items.filter(function (it) { return !it.on; });
    if (instant) { rest.forEach(light); return; }
    var ox = from ? from.x : 0, oy = from ? from.y : (fromButton ? note.offsetTop : 0);
    rest.forEach(function (it) {
      it.d = from ? Math.hypot(it.x - ox, it.y - oy) : (it.y - oy);
    });
    rest.sort(function (a, b) { return a.d - b.d; });
    var span = fromButton ? 900 : 1700, start = performance.now(), maxD = rest.length ? Math.max(1, rest[rest.length - 1].d) : 1, idx = 0;
    (function step(now) {
      var t = (now - start) / span;
      while (idx < rest.length && rest[idx].d / maxD <= t) light(rest[idx++]);
      if (idx < rest.length) requestAnimationFrame(step);
    })(start);
  }

  function finish() {
    if (finished) return;
    finished = true;
    note.classList.add("is-clear");
    var btn = document.getElementById("reveal-all");
    if (btn && btn === document.activeElement) note.focus({ preventScroll: true });
    if (btn) btn.hidden = true;
    // let the last words settle before the editor's hand appears
    setTimeout(function () { document.dispatchEvent(new CustomEvent("oldnews:note-clear")); }, 1400);
  }

  NS.focusReveal = { setup: setup, measure: measure, progress: function () { return total ? done / total : 0; } };
})(window.OLDNEWS);
