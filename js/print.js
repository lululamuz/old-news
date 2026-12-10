/* Analog print kit: textures generated once on canvas (stipple, grain, crayon), SVG filters,
   letter jitter, screen-print layers and typographic patterns. NS.print.apply(root) processes new DOM. */
(function (NS) {
  var rng = NS.random.rng;
  var tex = {};

  /* ---------- canvas textures → data URLs (also used as SVG patterns by the map) ---------- */
  function noiseTexture(size, coverage, clump, seed) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), r = rng(seed || 7);
    c.width = c.height = size;
    var img = x.createImageData(size, size), d = img.data;
    // clumped stochastic dots: a coarse field modulates fine grain, like ink catching paper fibres
    var coarse = [], cs = 8, cw = Math.ceil(size / cs) + 2;
    for (var i = 0; i < cw * cw; i++) coarse.push(r());
    for (var y = 0; y < size; y++) for (var xx = 0; xx < size; xx++) {
      var cx = Math.floor(xx / cs), cy = Math.floor(y / cs);
      var field = coarse[cy * cw + cx] * clump + (1 - clump);
      var on = r() < coverage * (0.75 + 0.5 * field);
      var k = (y * size + xx) * 4;
      d[k] = d[k + 1] = d[k + 2] = 0;
      d[k + 3] = on ? 255 : 0;
    }
    x.putImageData(img, 0, 0);
    return c.toDataURL("image/png");
  }

  function crayonTexture(size, seed) {
    // short diagonal strokes with gaps: wax dragged across paper tooth
    var c = document.createElement("canvas"), x = c.getContext("2d"), r = rng(seed || 3);
    c.width = c.height = size;
    x.fillStyle = "#000";
    x.fillRect(0, 0, size, size);
    x.globalCompositeOperation = "destination-out";
    for (var i = 0; i < size * 3.2; i++) {
      var px = r() * size, py = r() * size, len = 2 + r() * 9;
      x.globalAlpha = 0.4 + r() * 0.6;
      x.fillRect(px, py, len, 1 + r() * 1.4);
    }
    return c.toDataURL("image/png");
  }

  function textures() {
    tex.stipple = noiseTexture(220, 0.72, 0.6, 11);
    tex.grain = noiseTexture(260, 0.88, 0.4, 23);
    tex.speck = noiseTexture(200, 0.16, 0.9, 5);     // sparse specks, for printed surfaces
    tex.crayon = crayonTexture(160, 9);
    var root = document.documentElement.style;
    root.setProperty("--tx-stipple", "url(" + tex.stipple + ")");
    root.setProperty("--tx-grain", "url(" + tex.grain + ")");
    root.setProperty("--tx-speck", "url(" + tex.speck + ")");
    root.setProperty("--tx-crayon", "url(" + tex.crayon + ")");
  }

  /* ---------- SVG filters ---------- */
  function filters() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.innerHTML =
      '<defs>' +
      // rough, distressed edges
      '<filter id="fx-rough" x="-5%" y="-5%" width="110%" height="110%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="n"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter>' +
      // crayon: broken edges + waxy gaps inside the stroke
      '<filter id="fx-crayon" x="-5%" y="-5%" width="110%" height="110%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2" result="tooth"/>' +
        '<feColorMatrix in="tooth" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.25" result="holes"/>' +
        '<feComposite in="SourceGraphic" in2="holes" operator="in" result="waxy"/>' +
        '<feTurbulence type="turbulence" baseFrequency="0.045" numOctaves="2" seed="8" result="wob"/>' +
        '<feDisplacementMap in="waxy" in2="wob" scale="3.5" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter>' +
      // ink bleed: soften then re-threshold the alpha, so corners round and blot
      '<filter id="fx-bleed" x="-5%" y="-5%" width="110%" height="110%">' +
        '<feGaussianBlur in="SourceGraphic" stdDeviation="1.3" result="b"/>' +
        '<feComponentTransfer in="b"><feFuncA type="linear" slope="9" intercept="-3.2"/></feComponentTransfer>' +
      '</filter>' +
      '</defs>';
    document.body.insertBefore(svg, document.body.firstChild);
  }

  /* ---------- letters ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // per-letter offsets for HTML or SVG; same text → same shapes, every visit
  function jitterValues(text, strength) {
    var r = rng(hash(text)), s = strength || 1, out = [];
    for (var i = 0; i < text.length; i++) {
      out.push({ rot: (r() - 0.5) * 14 * s, dy: (r() - 0.5) * 0.14 * s, scale: 1 + (r() - 0.5) * 0.18 * s });
    }
    return out;
  }

  function jitter(el) {
    if (el.dataset.jittered) return;
    el.dataset.jittered = "1";
    var text = el.textContent, s = parseFloat(el.dataset.jitter || "1");
    var v = jitterValues(text, s);
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var word = null;
    for (var i = 0; i < text.length; i++) {
      if (text[i] === " ") { el.appendChild(document.createTextNode(" ")); word = null; continue; }
      if (!word) { word = document.createElement("span"); word.className = "jw"; el.appendChild(word); }   // words never break apart
      var sp = document.createElement("span");
      sp.className = "jl";
      sp.setAttribute("aria-hidden", "true");
      sp.textContent = text[i];
      sp.style.setProperty("--jr", v[i].rot.toFixed(1) + "deg");
      sp.style.setProperty("--jy", v[i].dy.toFixed(3) + "em");
      sp.style.setProperty("--js", v[i].scale.toFixed(3));
      word.appendChild(sp);
    }
  }

  function pattern(el) {
    if (el.querySelector(".pattern__rows")) return;
    var rows = document.createElement("div"), n = parseInt(el.dataset.patternRows || "14", 10);
    rows.className = "pattern__rows";
    rows.setAttribute("aria-hidden", "true");
    var line = new Array(16).join(el.dataset.pattern + " ");
    for (var i = 0; i < n; i++) {
      var r = document.createElement("div");
      r.className = "pattern__row";
      r.textContent = line;
      rows.appendChild(r);
    }
    el.insertBefore(rows, el.firstChild);
  }

  function apply(root) {
    root = root || document;
    Array.prototype.forEach.call(root.querySelectorAll(".fx-jitter"), jitter);
    Array.prototype.forEach.call(root.querySelectorAll(".fx-screen"), function (el) { el.dataset.print = el.textContent; });
    Array.prototype.forEach.call(root.querySelectorAll("[data-pattern]"), pattern);
  }

  NS.print = {
    setup: function () { textures(); filters(); apply(document); },
    apply: apply,
    jitterValues: jitterValues,
    tex: tex
  };
})(window.OLDNEWS);
