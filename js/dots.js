/* Polka-dot field with price bursts.
   - Every vertical column is its own looping track; neighbours run in opposite directions.
   - Each track holds the pattern twice, so wrapping by one period is invisible.
   - A column pauses for any reason in its set (hover / focus / open) and resumes from the same spot. */
(function (NS) {
  var cfg = NS.config.dots;
  var root, cover;
  var cols = [];                 // { el, dir, offset, period, paused:Set }
  var last = 0, raf = 0, visible = true;
  var pointer = null;            // last mouse position, for hover checks while dots move
  var hot = null;                // burst currently under the mouse

  function setup() {
    root = document.getElementById("dots");
    cover = document.getElementById("cover");
    build();

    var t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () { if (NS.saying) NS.saying.close(true); build(); }, 160);
    });

    // hover (mouse/pen only): tracked in the frame loop so a burst sliding under a still cursor also reacts
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      pointer = { x: e.clientX, y: e.clientY };
      checkHover();
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { pointer = null; setHot(null); });

    root.addEventListener("click", onClick);
    document.addEventListener("keydown", function (e) { if (e.key === "Tab") refreshTabStops(); }, true);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("focusout", onBlur);

    // stop work while the cover is off screen or the tab is hidden
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start();
    });
    io.observe(cover);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });
    NS.media.reducedMotion.addEventListener("change", start);
    start();
  }

  /* ---------- geometry ---------- */
  function build() {
    var w = cover.clientWidth, h = cover.clientHeight;
    var pitch = Math.round(clamp(w * cfg.pitchVw / 100, cfg.pitchMin, cfg.pitchMax));
    var rowPitch = pitch;
    var rows = Math.ceil(h / rowPitch) + 1;           // dots per period
    var period = rows * rowPitch;
    var n = Math.ceil(w / pitch) + 1;
    var x0 = (w - (n - 1) * pitch) / 2;

    root.style.setProperty("--pitch", pitch + "px");
    root.style.setProperty("--dot", Math.round(pitch * cfg.dotRatio) + "px");
    root.style.setProperty("--burst", Math.round(pitch * cfg.burstRatio) + "px");

    var rand = NS.random.rng(NS.random.sessionSeed());
    var order = shuffle(NS.config.sayings.map(function (_, i) { return i; }), rand);
    var sayingCursor = 0;

    var html = "";
    cols = [];
    for (var c = 0; c < n; c++) {
      // pick the burst rows for this column (≥1 per column so the edges always have some)
      var want = cfg.burstShare * rows;
      var count = Math.max(1, Math.floor(want) + (rand() < want % 1 ? 1 : 0));
      var picks = {};
      var guard = 0;
      while (Object.keys(picks).length < count && guard++ < 50) {
        var r = Math.floor(rand() * rows);
        if (picks[r] !== undefined || picks[r - 1] !== undefined || picks[r + 1] !== undefined) continue;
        picks[r] = { saying: order[sayingCursor++ % order.length], rot: Math.round(rand() * 40 - 20) };
      }

      var stagger = c % 2 ? rowPitch / 2 : 0;
      var inner = "";
      for (var k = -1; k <= rows * 2; k++) {
        var row = ((k % rows) + rows) % rows;
        var y = k * rowPitch + stagger;
        var p = picks[row];
        if (p) {
          // tab stops are handed out at Tab-press time to on-screen copies only (see refreshTabStops)
          inner += '<button type="button" class="burst" tabindex="-1" style="top:' + y + 'px;--rot:' + p.rot + 'deg"' +
            ' data-col="' + c + '" data-saying="' + p.saying + '"' +
            ' aria-label="Read a saying" aria-haspopup="dialog"' +
            '><svg class="burst__shape" viewBox="-100 -100 200 200" aria-hidden="true"><use href="#burst-shape"/></svg></button>';
        } else {
          inner += '<span class="dot" style="top:' + y + 'px"></span>';
        }
      }
      html += '<div class="dots__col" style="left:' + (x0 + c * pitch - pitch / 2) + 'px">' + inner + "</div>";
    }
    root.innerHTML = html;

    var els = root.children;
    for (var i = 0; i < els.length; i++) {
      // start each column at a different phase so the field doesn't look like a slab
      var off = -((i * 0.37 * period) % period);
      cols.push({ el: els[i], dir: i % 2 ? 1 : -1, offset: off, period: period, rowPitch: rowPitch, paused: new Set() });
      place(cols[i]);
    }
    hot = null;
    refreshTabStops();
  }

  /* Only bursts currently inside the cover are keyboard stops, so Tab never lands on an
     off-screen copy (which would make the browser scroll the whole page to reach it). */
  function refreshTabStops() {
    var h = cover.clientHeight, w = cover.clientWidth, list = root.querySelectorAll(".burst");
    for (var i = 0; i < list.length; i++) {
      var b = list[i], col = cols[+b.dataset.col];
      var y = parseFloat(b.style.top) + col.offset, m = col.rowPitch * 0.5;
      var x = col.el.offsetLeft + col.el.offsetWidth / 2;
      var on = y > m && y < h - m && x > 0 && x < w;
      if (b === document.activeElement) continue;
      b.tabIndex = on ? 0 : -1;
    }
  }

  /* ---------- motion ---------- */
  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden || NS.media.reducedMotion.matches) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (var i = 0; i < cols.length; i++) {
      var col = cols[i];
      if (col.paused.size) continue;
      col.offset += col.dir * cfg.speed * dt;
      wrap(col);
      place(col);
    }
    if (pointer) checkHover();
    raf = requestAnimationFrame(tick);
  }

  function wrap(col) {
    while (col.offset < -col.period) col.offset += col.period;
    while (col.offset >= 0) col.offset -= col.period;
  }
  function place(col) { col.el.style.transform = "translate3d(0," + col.offset.toFixed(2) + "px,0)"; }

  function pause(c, why) { if (cols[c]) cols[c].paused.add(why); }
  function resume(c, why) {
    if (!cols[c]) return;
    cols[c].paused.delete(why);
    if (!cols[c].paused.size) last = performance.now(), start();
  }

  /* ---------- hover ---------- */
  function checkHover() {
    var el = document.elementFromPoint(pointer.x, pointer.y);
    var b = el && el.closest ? el.closest(".burst") : null;
    if (b && NS.gaze.coversPoint(pointer.x, pointer.y)) {
      b.classList.add("is-covered");
      b = null;
    } else if (b) {
      b.classList.remove("is-covered");
    }
    setHot(b);
  }

  function setHot(b) {
    if (b === hot) return;
    if (hot) { hot.classList.remove("is-hot"); resume(+hot.dataset.col, "hover"); }
    hot = b;
    if (hot) { hot.classList.add("is-hot"); pause(+hot.dataset.col, "hover"); }
  }

  /* ---------- click / keyboard ---------- */
  function onClick(e) {
    var b = e.target.closest(".burst");
    if (!b) return;
    var keyboard = e.detail === 0;                   // Enter/Space on a focused burst
    if (!keyboard && NS.gaze.coversPoint(e.clientX, e.clientY)) return;
    NS.saying.open(b, keyboard);
  }

  function onFocus(e) {
    var b = e.target.closest(".burst");
    if (!b) return;
    var c = +b.dataset.col;
    pause(c, "focus");
    // a focused burst may be scrolled out of view: jump its column by one period (looks identical)
    var col = cols[c], h = cover.clientHeight, m = col.rowPitch * 0.6;
    var top = parseFloat(b.style.top), y = top + col.offset;
    if (y >= m && y <= h - m) return;
    col.offset += y < m ? col.period : -col.period;
    y = top + col.offset;
    // still outside: nudge the column just enough to bring the burst on screen
    if (y < m) col.offset += m - y;
    else if (y > h - m) col.offset -= y - (h - m);
    place(col);
  }
  function onBlur(e) {
    var b = e.target.closest(".burst");
    if (b) resume(+b.dataset.col, "focus");
  }

  function shuffle(a, rand) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  NS.dots = { setup: setup, pause: pause, resume: resume };
})(window.OLDNEWS);
