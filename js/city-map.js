/* The living city map. Draws OLDNEWS.cityData as a printed diorama in SVG, then keeps it alive:
   HOP! buses, POP! pods, people, dogs, a boat, birds and clouds. Pan (drag / arrows), zoom (wheel /
   pinch / + −), hover and enter the places listed in config.city.interviews.
   Depth: everything that stands up lives in 100-unit "bands" of the ground plane, drawn north → south,
   so a bus on an avenue disappears behind the buildings in front of it. */
(function (NS) {
  var D = NS.cityData, W = D.world, SVGNS = "http://www.w3.org/2000/svg";
  var INK = "#171313", PAPER = "#EFE6D2";
  var FONT = { stretch: "var(--f-stretch)", block: "var(--f-block)", cut: "var(--f-cut)", hand: "var(--f-hand)",
               marker: "var(--f-marker)", ink: "var(--f-ink)", letter: "var(--f-letter)", text: "var(--f-text)" };
  // rough average glyph width per em, to size signs before fonts load (textLength keeps them in place)
  var WIDTH = { stretch: .4, block: .74, cut: .7, hand: .5, marker: .52, ink: .42, letter: .4, text: .62 };

  var host, svg, world, bands = [], labels = [], cam = { z: 1, tx: 0, ty: 0 }, fitZ = 1, minZ = .3, maxZ = 2.6;
  var movers = [], raf = 0, last = 0, visible = false, built = false, hot = null;
  var rnd = NS.random.rng(2060);

  /* ---------- tiny svg helpers ---------- */
  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function f(n) { return Math.round(n * 10) / 10; }
  // hand-cut rectangles: edges wander a little, like ink on a lino block
  function wob(points, amp, closed) {
    var d = "", r = NS.random.rng(Math.round(points[0][0] * 7 + points[0][1] * 13));
    var pts = [];
    for (var i = 0; i < points.length - (closed ? 0 : 1); i++) {
      var a = points[i], b = points[(i + 1) % points.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var steps = Math.max(1, Math.round(len / 46));
      for (var s = 0; s < steps; s++) {
        var t = s / steps, j = s === 0 ? 0 : amp;
        pts.push([a[0] + (b[0] - a[0]) * t + (r() - .5) * j, a[1] + (b[1] - a[1]) * t + (r() - .5) * j]);
      }
    }
    if (!closed) pts.push(points[points.length - 1]);
    pts.forEach(function (p, i) { d += (i ? "L" : "M") + f(p[0]) + " " + f(p[1]); });
    return d + (closed ? "Z" : "");
  }
  function rect(x, y, w, h, amp) { return wob([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], amp === undefined ? 1.6 : amp, true); }
  function blob(cx, cy, r, seed, lobes) {
    var rr = NS.random.rng(seed), d = "", n = lobes || 9;
    for (var i = 0; i <= n; i++) {
      var a = i / n * Math.PI * 2, k = r * (0.82 + rr() * 0.3);
      var x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k * 0.86;
      d += (i ? "L" : "M") + f(x) + " " + f(y);
    }
    return d + "Z";
  }

  /* ---------- defs: printed textures as SVG patterns ---------- */
  var dotCache = {};
  function dots(color, size, r) {
    var id = "dots-" + color.replace("#", "") + "-" + size;
    if (dotCache[id]) return "url(#" + id + ")";
    var p = el("pattern", { id: id, width: size, height: size, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, svg.querySelector("defs"));
    el("circle", { cx: size / 2, cy: size / 2, r: size * (r || .3), fill: color }, p);
    dotCache[id] = 1;
    return "url(#" + id + ")";
  }
  function defs() {
    var d = el("defs", {}, svg);
    var tx = NS.print.tex;
    [["speck", tx.speck, 200], ["crayon", tx.crayon, 160], ["stipple", tx.stipple, 220]].forEach(function (t) {
      var p = el("pattern", { id: "pt-" + t[0], width: t[2], height: t[2], patternUnits: "userSpaceOnUse" }, d);
      el("image", { href: t[1], width: t[2], height: t[2] }, p);
    });
    var hatch = el("pattern", { id: "pt-hatch", width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(35)" }, d);
    el("rect", { width: 2.2, height: 7, fill: INK }, hatch);
    var stripe = el("pattern", { id: "pt-awning", width: 18, height: 10, patternUnits: "userSpaceOnUse" }, d);
    el("rect", { width: 9, height: 10, fill: "#FFFFFF" }, stripe);
  }

  /* ---------- ground: paper, roads, river, flat places ---------- */
  function ground(g) {
    el("rect", { x: W.x - 400, y: W.y - 400, width: W.w + 800, height: W.h + 800, fill: PAPER }, g);
    el("rect", { x: W.x - 400, y: W.y - 400, width: W.w + 800, height: W.h + 800, fill: "url(#pt-speck)", opacity: .22 }, g);

    // roads: black kerbs first, then the paving, then the paint, so crossings stay clean
    var kerb = el("g", {}, g), pave = el("g", {}, g), paint = el("g", {}, g);
    D.roads.forEach(function (r) {
      el("line", { x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2, stroke: INK, "stroke-width": r.w + 5 }, kerb);
      el("line", { x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2, stroke: "#F8F3E8", "stroke-width": r.w }, pave);
      el("line", { x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2, stroke: INK, "stroke-width": 2, "stroke-dasharray": "16 18", opacity: .55 }, paint);
      if (r.hop) {
        var o = r.w / 2 - 9, hor = r.y1 === r.y2;
        el("line", { x1: r.x1 + (hor ? 0 : o), y1: r.y1 + (hor ? o : 0), x2: r.x2 + (hor ? 0 : o), y2: r.y2 + (hor ? o : 0), stroke: "#E5281E", "stroke-width": 5, opacity: .8 }, paint);
      }
    });

    // river with printed water, and two bridges
    var rp = "M" + D.river.points.map(function (p) { return p.join(" "); }).join(" L");
    el("path", { d: rp, fill: "none", stroke: INK, "stroke-width": D.river.w + 6, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
    el("path", { d: rp, fill: "none", stroke: "#A5BFF5", "stroke-width": D.river.w, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
    el("path", { d: rp, fill: "none", stroke: dots("#FFFFFF", 13, .22), "stroke-width": D.river.w - 20, "stroke-linejoin": "round", "stroke-linecap": "round", class: "water-dots" }, g);
    [1900, 2600].forEach(function (x) {
      var y = riverY(x);
      el("path", { d: rect(x - 40, y - 96, 80, 192, 1), fill: "#F8F3E8", stroke: INK, "stroke-width": 3 }, g);
      el("line", { x1: x - 40, y1: y - 96, x2: x - 40, y2: y + 96, stroke: INK, "stroke-width": 6, "stroke-dasharray": "3 9" }, g);
      el("line", { x1: x + 40, y1: y - 96, x2: x + 40, y2: y + 96, stroke: INK, "stroke-width": 6, "stroke-dasharray": "3 9" }, g);
    });

    D.flats.forEach(function (fl) { flat(g, fl); });

    // the pond and the fountain
    var pd = D.pond;
    el("ellipse", { cx: pd.cx, cy: pd.cy, rx: pd.rx + 3, ry: pd.ry + 3, fill: INK }, g);
    el("ellipse", { cx: pd.cx, cy: pd.cy, rx: pd.rx, ry: pd.ry, fill: "#7FB6F0" }, g);
    el("ellipse", { cx: pd.cx, cy: pd.cy, rx: pd.rx - 10, ry: pd.ry - 8, fill: dots("#FFFFFF", 12, .2), class: "water-dots" }, g);
    var fo = D.fountain;
    el("circle", { cx: fo.cx, cy: fo.cy, r: 58, fill: "#7FB6F0", stroke: INK, "stroke-width": 3 }, g);
    [0, 1, 2].forEach(function (i) { el("circle", { cx: fo.cx, cy: fo.cy, r: 14, fill: "none", stroke: "#FFFFFF", "stroke-width": 3, class: "ripple", style: "animation-delay:" + (-i * 1.1) + "s" }, g); });
  }

  function riverY(x) {
    var p = D.river.points;
    for (var i = 0; i < p.length - 1; i++) {
      if (x >= p[i][0] && x <= p[i + 1][0] || x <= p[i][0] && x >= p[i + 1][0]) {
        var t = (x - p[i][0]) / (p[i + 1][0] - p[i][0]);
        return p[i][1] + (p[i + 1][1] - p[i][1]) * t;
      }
    }
    return p[p.length - 1][1];
  }

  function flat(g, fl) {
    var grp = el("g", { class: "flat flat--" + fl.kind }, g);
    el("path", { d: rect(fl.x, fl.y, fl.w, fl.d, 2.2), fill: fl.color, stroke: INK, "stroke-width": 3 }, grp);
    if (fl.kind === "park" || fl.kind === "dogpark") {
      el("path", { d: rect(fl.x, fl.y, fl.w, fl.d, 0), fill: "url(#pt-crayon)", opacity: .16 }, grp);
    }
    if (fl.kind === "park") {
      // footpaths
      ["M600 1300 C 800 1200, 1000 1420, 1250 1290 S 1500 1180, 1850 1240", "M900 1070 C 880 1200, 960 1450, 900 1560", "M1400 1070 C 1450 1200, 1380 1380, 1470 1560"].forEach(function (d) {
        el("path", { d: d, fill: "none", stroke: "#F3EAD3", "stroke-width": 18, "stroke-linecap": "round" }, grp);
        el("path", { d: d, fill: "none", stroke: INK, "stroke-width": 1.6, "stroke-dasharray": "2 10", "stroke-linecap": "round" }, grp);
      });
    }
    if (fl.kind === "dogpark") {
      el("path", { d: rect(fl.x + 6, fl.y + 6, fl.w - 12, fl.d - 12, 1), fill: "none", stroke: INK, "stroke-width": 4, "stroke-dasharray": "2 7" }, grp);
    }
    if (fl.kind === "court") {
      el("rect", { x: fl.x + 14, y: fl.y + 14, width: fl.w - 28, height: fl.d - 28, fill: "none", stroke: fl.line, "stroke-width": 3 }, grp);
      el("line", { x1: fl.x + fl.w / 2, y1: fl.y + 14, x2: fl.x + fl.w / 2, y2: fl.y + fl.d - 14, stroke: fl.line, "stroke-width": 3 }, grp);
      el("circle", { cx: fl.x + fl.w / 2, cy: fl.y + fl.d / 2, r: 22, fill: "none", stroke: fl.line, "stroke-width": 3 }, grp);
    }
    if (fl.kind === "plaza") {
      for (var x = fl.x + 40; x < fl.x + fl.w; x += 40) el("line", { x1: x, y1: fl.y + 4, x2: x, y2: fl.y + fl.d - 4, stroke: INK, "stroke-width": 1, opacity: .18 }, grp);
    }
    if (fl.kind === "pool") {
      el("rect", { x: fl.x + 10, y: fl.y + 10, width: fl.w - 20, height: fl.d - 20, fill: dots("#FFFFFF", 12, .2), class: "water-dots" }, grp);
      for (var ly = fl.y + 40; ly < fl.y + fl.d - 10; ly += 30) el("line", { x1: fl.x + 12, y1: ly, x2: fl.x + fl.w - 12, y2: ly, stroke: "#FFFFFF", "stroke-width": 3, "stroke-dasharray": "10 8" }, grp);
    }
    if (fl.sign) standingSign(fl, fl.x + fl.w * .5, fl.y + fl.d - 18);
    if (fl.label) label(fl.label, fl.x + fl.w / 2, fl.y + fl.d + 22);
    if (fl.interview) interactive(grp, fl);
  }

  // a sign on two legs, standing in its band
  function standingSign(fl, x, y) {
    var s = fl.sign, fs = 34, wdt = Math.max(110, s.text.length * fs * (WIDTH[s.font] || .6) + 30);
    var g = el("g", { class: "standing" }, band(y));
    el("line", { x1: x - wdt / 2 + 14, y1: y, x2: x - wdt / 2 + 14, y2: y - 40, stroke: INK, "stroke-width": 5 }, g);
    el("line", { x1: x + wdt / 2 - 14, y1: y, x2: x + wdt / 2 - 14, y2: y - 40, stroke: INK, "stroke-width": 5 }, g);
    el("path", { d: rect(x - wdt / 2, y - 98, wdt, 62, 1.4), fill: s.bg, stroke: INK, "stroke-width": 3 }, g);
    signText(g, s.text, s.font, s.color, x, y - 52, fs, wdt - 26, s.fx);
  }

  /* ---------- buildings ---------- */
  function building(b) {
    var g = el("g", { class: "bld", "data-id": b.id }, band(b.y + b.d));
    var fx = b.x, fy = b.y + b.d - b.h, fw = b.w, fh = b.h;

    // cast shadow (hatched, to the south-east)
    var sy0 = b.y + b.d * .5;
    el("path", { d: wob([[b.x + b.w, sy0], [b.x + b.w + b.h * .22, sy0 + b.h * .06], [b.x + b.w + b.h * .22, b.y + b.d + b.h * .08], [b.x + b.w, b.y + b.d]], 1, true), fill: "url(#pt-hatch)", opacity: .5 }, g);

    var body = el("g", { class: "bld__body" }, g);
    // roof, foreshortened: we look at the city from a low angle, so façades lead and roofs recede
    var R = roofBox(b);
    el("path", { d: rect(R.x, R.y, R.w, R.d), fill: b.roof, stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, body);
    el("rect", { x: R.x, y: R.y, width: R.w, height: R.d, fill: "url(#pt-crayon)", opacity: .14 }, body);
    roofExtras(body, b, R);
    // façade
    el("path", { d: rect(fx, fy, fw, fh), fill: b.wall, stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, body);
    el("rect", { x: fx + 2, y: fy + 2, width: fw - 4, height: fh - 4, fill: "url(#pt-speck)", opacity: .35 }, body);

    var signH = 0;
    if (b.sign) signH = signOnFacade(body, b, fx, fy, fw, fh);
    windows(body, b, fx, fy + signH, fw, fh - signH);
    facadeExtras(body, b, fx, fy, fw, fh);
    if (b.board) billboard(body, b);

    label(b.label, b.x + b.w / 2, b.y + b.d + 24 + (b.labelDy || 0));
    if (b.interview || isInterview(b.id)) interactive(g, b);
  }

  function roofBox(b) { var d = Math.max(34, b.d * .5); return { x: b.x, y: b.y + b.d - b.h - d, w: b.w, d: d }; }

  function signOnFacade(g, b, fx, fy, fw, fh) {
    var s = b.sign, fs = Math.min(fh * (s.size || .25), 64);
    var maxW = fw * .86;
    signText(g, s.text, s.font, s.color, fx + fw / 2, fy + 10 + fs * .82, fs, maxW, s.fx, s.mis);
    var used = 14 + fs;
    if (s.small) {
      var t = el("text", { x: fx + fw / 2, y: fy + used + 12, "text-anchor": "middle", fill: s.color, style: "font: 700 13px var(--f-text); letter-spacing: .12em" }, g);
      t.textContent = s.small;
      used += 20;
    }
    return used;
  }

  // one sign, any role, any effect; textLength keeps the composition whatever font arrives
  function signText(g, text, font, color, cx, baseline, fs, maxW, fx, mis) {
    var est = text.length * fs * (WIDTH[font] || .6);
    var len = Math.min(est, maxW);
    var attrs = { x: cx, y: baseline, "text-anchor": "middle", textLength: f(len), lengthAdjust: "spacingAndGlyphs",
                  style: "font-family:" + FONT[font] + ";font-size:" + f(fs) + "px;font-weight:" + (font === "text" ? 800 : 400) };
    if (fx === "jitter") {
      var v = NS.print.jitterValues(text, 1.1);
      attrs.rotate = v.map(function (o) { return f(o.rot); }).join(" ");
    }
    if (fx === "misreg") {
      var m = el("text", Object.assign({}, attrs, { fill: mis || "#FF3022", transform: "translate(" + f(fs * .05) + " " + f(fs * .045) + ")", style: attrs.style + ";mix-blend-mode:multiply" }), g);
      m.textContent = text;
    }
    var fill = fx === "halftone" ? dots(color, Math.max(4, fs / 9), .42) : color;
    var t = el("text", Object.assign(attrs, { fill: fill, class: fx === "neon" ? "neon" : null }), g);
    if (fx === "halftone") { t.setAttribute("stroke", color); t.setAttribute("stroke-width", .8); }
    t.textContent = text;
    return t;
  }

  function windows(g, b, x, y, w, h) {
    var r = NS.random.rng(b.x * 3 + b.y), lit = "#FFD86B", glass = b.trim;
    var top = y + 8, bottom = y + h - (b.win === "shop" ? 52 : 34);
    if (b.win === "grid" || (b.win === "shop" && h > 120) || b.win === "round") {
      var cols = Math.max(1, Math.floor((w - 24) / 30)), cw = (w - 24) / cols;
      for (var yy = top; yy + 20 <= bottom; yy += 34) {
        for (var c = 0; c < cols; c++) {
          var wx = x + 12 + c * cw + (cw - 15) / 2;
          var on = r() < .28;
          if (b.win === "round") el("circle", { cx: wx + 8, cy: yy + 10, r: 8, fill: on ? lit : glass, stroke: INK, "stroke-width": 1.5 }, g);
          else el("rect", { x: f(wx), y: f(yy), width: 15, height: 20, fill: on ? lit : glass, stroke: INK, "stroke-width": 1.2, class: on ? "win-lit" : null, style: on ? "animation-delay:" + f(-r() * 40) + "s" : null }, g);
        }
      }
    }
    if (b.win === "bands") {
      for (var by = top; by + 14 <= bottom; by += 30) el("path", { d: rect(x + 10, by, w - 20, 13, .8), fill: glass, opacity: .85 }, g);
    }
    if (b.win === "arches") {
      var n = Math.max(2, Math.floor((w - 20) / 44)), sp = (w - 20) / n, ah = Math.min(70, (h - 30) * .55);
      for (var i = 0; i < n; i++) {
        var ax = x + 10 + i * sp + sp / 2 - 11, ay = y + h - ah - 14;
        el("path", { d: "M" + ax + " " + (ay + ah) + "V" + (ay + 11) + "A11 11 0 0 1 " + (ax + 22) + " " + (ay + 11) + "V" + (ay + ah) + "Z", fill: glass, stroke: INK, "stroke-width": 1.5, opacity: .9 }, g);
      }
    }
    if (b.win === "shop") {
      el("path", { d: rect(x + 10, y + h - 46, w - 20, 36, 1), fill: glass, opacity: .85, stroke: INK, "stroke-width": 1.5 }, g);
      for (var m = x + 40; m < x + w - 20; m += 34) el("line", { x1: m, y1: y + h - 46, x2: m, y2: y + h - 10, stroke: INK, "stroke-width": 1.2 }, g);
    }
    // a door, always
    el("rect", { x: x + w / 2 - 9, y: y + h - 30, width: 18, height: 30, fill: INK }, g);
  }

  function facadeExtras(g, b, x, y, w, h) {
    var ex = b.extras || [];
    if (ex.indexOf("awning") > -1) {
      var ay = y + h - 58;
      el("path", { d: "M" + (x + 4) + " " + ay + "H" + (x + w - 4) + "L" + (x + w - 12) + " " + (ay + 14) + "H" + (x + 12) + "Z", fill: b.trim, stroke: INK, "stroke-width": 2 }, g);
      el("path", { d: "M" + (x + 4) + " " + ay + "H" + (x + w - 4) + "L" + (x + w - 12) + " " + (ay + 14) + "H" + (x + 12) + "Z", fill: "url(#pt-awning)", opacity: .7 }, g);
    }
    if (ex.indexOf("clock") > -1) {
      var cx = x + w - 30, cy = y + 28;
      el("circle", { cx: cx, cy: cy, r: 16, fill: "#FFFFFF", stroke: INK, "stroke-width": 2.5 }, g);
      el("line", { x1: cx, y1: cy, x2: cx, y2: cy - 10, stroke: INK, "stroke-width": 2, class: "clock-hand", style: "transform-origin:" + cx + "px " + cy + "px" }, g);
      el("line", { x1: cx, y1: cy, x2: cx + 7, y2: cy, stroke: INK, "stroke-width": 2 }, g);
    }
    if (ex.indexOf("bulbs") > -1) {
      for (var bx = x + 12; bx < x + w - 8; bx += 16) {
        el("circle", { cx: bx, cy: y + h - 64, r: 4, fill: "#FFD000", class: "bulb", style: "animation-delay:" + f(((bx - x) / 16 % 3) * -.3) + "s" }, g);
      }
      el("path", { d: rect(x + 16, y + h - 58, w - 32, 22, 1), fill: "#FFFFFF", stroke: INK, "stroke-width": 1.5 }, g);
      var mt = el("text", { x: x + w / 2, y: y + h - 42, "text-anchor": "middle", style: "font: 700 13px var(--f-text); letter-spacing:.14em", fill: INK }, g);
      mt.textContent = "NOW SHOWING · TONIGHT";
    }
    if (ex.indexOf("pole") > -1) {
      el("rect", { x: x + w - 22, y: y + h - 60, width: 10, height: 40, rx: 5, fill: "#FFFFFF", stroke: INK, "stroke-width": 1.5 }, g);
      el("rect", { x: x + w - 22, y: y + h - 60, width: 10, height: 40, rx: 5, fill: dots("#E5281E", 6, .45), class: "pole" }, g);
    }
    if (ex.indexOf("cross") > -1) {
      var col = b.id === "hospital" ? "#C9262A" : "#1E8A4C", px = x + 14, py = y + 12;
      el("path", { d: "M" + (px + 8) + " " + py + "h12v8h8v12h-8v8h-12v-8h-8v-12h8z", fill: col, stroke: INK, "stroke-width": 1.5, class: b.id === "pharmacy" ? "blink" : null }, g);
    }
    if (ex.indexOf("heart") > -1) {
      var hx = x + w - 34, hy = y + 16;
      el("path", { d: "M" + hx + " " + (hy + 8) + "c-6-10 -20-4 -12 8l12 12 12-12c8-12 -6-18 -12-8z", fill: "#FFA8C5", stroke: INK, "stroke-width": 1.5, class: "beat", style: "transform-origin:" + hx + "px " + (hy + 12) + "px" }, g);
    }
  }

  function roofExtras(g, b, R) {
    var ex = b.extras || [], rx = R.x, ry = R.y, rw = R.w, rd = R.d;
    if (ex.indexOf("helipad") > -1) {
      el("circle", { cx: rx + rw * .72, cy: ry + rd / 2, r: Math.min(rd, rw) * .28, fill: "none", stroke: "#FFFFFF", "stroke-width": 5 }, g);
      var h = el("text", { x: rx + rw * .72, y: ry + rd / 2 + 16, "text-anchor": "middle", fill: "#FFFFFF", style: "font: 400 44px var(--f-stretch)" }, g);
      h.textContent = "H";
    }
    if (ex.indexOf("garden") > -1) {
      for (var i = 0; i < 7; i++) el("path", { d: blob(rx + 30 + (i * 53) % (rw - 50), ry + 26 + (i * 37) % (rd - 40), 16, i + 3), fill: ["#3E7A4F", "#6E9A4A", "#2F6B45"][i % 3], stroke: INK, "stroke-width": 1.5 }, g);
    }
    if (ex.indexOf("solar") > -1) {
      for (var sx = rx + 16; sx < rx + rw - 30; sx += 36) el("rect", { x: sx, y: ry + 20, width: 28, height: rd - 40, fill: "#2B3A63", stroke: INK, "stroke-width": 1.5 }, g);
    }
    if (ex.indexOf("water") > -1) {
      var wx = rx + rw - 50, wy = ry + rd / 2;
      el("line", { x1: wx - 10, y1: wy, x2: wx - 10, y2: wy - 30, stroke: INK, "stroke-width": 3 }, g);
      el("line", { x1: wx + 10, y1: wy, x2: wx + 10, y2: wy - 30, stroke: INK, "stroke-width": 3 }, g);
      el("path", { d: rect(wx - 18, wy - 62, 36, 36, 1), fill: "#B7562E", stroke: INK, "stroke-width": 2.5 }, g);
      el("path", { d: "M" + (wx - 20) + " " + (wy - 62) + "L" + wx + " " + (wy - 76) + "L" + (wx + 20) + " " + (wy - 62) + "Z", fill: INK }, g);
    }
    if (ex.indexOf("chimney") > -1) {
      var cx = rx + rw - 40, cy = ry + 30;
      el("path", { d: rect(cx, cy - 30, 18, 34, 1), fill: "#B7562E", stroke: INK, "stroke-width": 2 }, g);
      [0, 1, 2].forEach(function (i) { el("circle", { cx: cx + 9, cy: cy - 40, r: 9, fill: "#FFFFFF", stroke: INK, "stroke-width": 1.5, class: "steam", style: "animation-delay:" + (-i * 1.2) + "s" }, g); });
    }
    if (ex.indexOf("flag") > -1) {
      var fx = rx + rw - 26, fy = ry + rd / 2;
      el("line", { x1: fx, y1: fy, x2: fx, y2: fy - 70, stroke: INK, "stroke-width": 3 }, g);
      el("path", { d: "M" + fx + " " + (fy - 70) + "l40 10 -40 12z", fill: b.trim === "#171313" ? "#FF3022" : b.trim, stroke: INK, "stroke-width": 1.5, class: "flag", style: "transform-origin:" + fx + "px " + (fy - 60) + "px" }, g);
    }
  }

  function billboard(g, b) {
    var bd = b.board, bw = Math.min(b.w * .9, 260), bh = bw * (bd.lines.length > 1 ? .42 : .26);
    var R = roofBox(b), bx = b.x + (b.w - bw) / 2, by = R.y + R.d * .6 - bh - 26;
    el("line", { x1: bx + 24, y1: by + bh, x2: bx + 24, y2: by + bh + 30, stroke: INK, "stroke-width": 4 }, g);
    el("line", { x1: bx + bw - 24, y1: by + bh, x2: bx + bw - 24, y2: by + bh + 30, stroke: INK, "stroke-width": 4 }, g);
    el("path", { d: rect(bx, by, bw, bh, 1.2), fill: bd.bg, stroke: INK, "stroke-width": 3 }, g);
    if (bd.dots) {
      // the poster's red dots, cut across the top and bottom edge like the print
      for (var dx = bx + 6; dx < bx + bw; dx += 22) [by + 8, by + bh / 2, by + bh - 6].forEach(function (yy) { el("circle", { cx: dx, cy: yy, r: 6, fill: bd.dots }, g); });
    }
    var n = bd.lines.length, fs = (bh - 16) / n * .92;
    bd.lines.forEach(function (line, i) {
      signText(g, line, bd.font, bd.color, bx + bw / 2, by + 10 + fs * (i + .86), fs, bw - 18);
    });
  }

  /* ---------- labels: guide captions that stay legible at any zoom ---------- */
  function label(text, x, y) {
    var g = el("g", { class: "map-label", transform: "translate(" + x + " " + y + ")" }, labelLayer);
    var t = el("text", { x: 0, y: 0, "text-anchor": "middle", "dominant-baseline": "middle" }, g);
    t.textContent = text;
    labels.push({ g: g, x: x, y: y });
  }
  var labelLayer;

  /* ---------- interview places ---------- */
  function isInterview(id) { return (NS.config.city.interviews || []).indexOf(id) > -1; }

  function interactive(g, b) {
    if (!isInterview(b.id)) return;
    g.classList.add("is-place");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", b.label + " — go in");
    var top = b.h ? roofBox(b).y - (b.board ? 140 : 26) : b.y - 30, cx = b.x + b.w / 2;
    var s = el("g", { class: "press-sticker", transform: "translate(" + cx + " " + top + ")" }, g);
    var inner = el("g", { class: "press-sticker__spin" }, s);
    el("use", { href: "#burst-shape", transform: "scale(.36)", fill: "#FF007D", stroke: INK, "stroke-width": 4 }, inner);
    var t = el("text", { y: 7, "text-anchor": "middle", fill: "#FFFFFF", style: "font: 400 22px var(--f-stretch); letter-spacing:.03em" }, s);
    t.textContent = "PRESS";
    g.addEventListener("pointerenter", function () { setHot(g); });
    g.addEventListener("pointerleave", function () { setHot(null); });
    g.addEventListener("focus", function () { setHot(g); });
    g.addEventListener("blur", function () { setHot(null); });
    g.addEventListener("click", function () { if (!dragMoved) enter(b); });
    g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(b); } });
  }
  function setHot(g) {
    if (hot) hot.classList.remove("is-hot");
    hot = g;
    if (hot) hot.classList.add("is-hot");
    var tip = document.getElementById("map-tip");
    if (!g) { tip.hidden = true; return; }
    var id = g.dataset.id || "", b = find(id);
    tip.textContent = (b ? b.label : "") + " — step inside";
    tip.hidden = false;
  }
  function find(id) {
    return D.buildings.filter(function (b) { return b.id === id; })[0] || D.flats.filter(function (b) { return b.id === id; })[0];
  }

  function enter(b) {
    if (!b) return;
    var cx = b.x + b.w / 2, cy = b.h ? b.y + b.d - b.h / 2 : b.y + b.d / 2;
    flyTo(cx, cy, Math.min(maxZ, 1.8), 750, function () { NS.interview.open(b); });
  }

  /* ---------- depth bands ---------- */
  function band(y) {
    var i = Math.max(0, Math.min(bands.length - 1, Math.floor((y - W.y) / 100)));
    return bands[i];
  }

  /* ---------- movers ---------- */
  function polyLen(p, loop) {
    var segs = [], total = 0, n = loop ? p.length : p.length - 1;
    for (var i = 0; i < n; i++) {
      var a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ a: a, b: b, l: l, s: total }); total += l;
    }
    return { segs: segs, total: total };
  }
  function at(path, d) {
    var s = path.segs;
    for (var i = 0; i < s.length; i++) if (d <= s[i].s + s[i].l || i === s.length - 1) {
      var t = Math.max(0, Math.min(1, (d - s[i].s) / s[i].l));
      return { x: s[i].a[0] + (s[i].b[0] - s[i].a[0]) * t, y: s[i].a[1] + (s[i].b[1] - s[i].a[1]) * t, dx: s[i].b[0] - s[i].a[0] };
    }
  }
  function mover(node, path, speed, loop, offset, bob) {
    var p = polyLen(path, loop);
    var m = { node: node, p: p, speed: speed, loop: loop, d: (offset || 0) * p.total, dir: 1, bob: bob || 0, band: null, t: rnd() * 10,
              flip: !/hop|pop/.test(node.getAttribute("class") || "") };
    movers.push(m);
    place(m, 0);
    return m;
  }
  function place(m, dt) {
    m.d += m.speed * dt * m.dir;
    if (m.loop) m.d = (m.d % m.p.total + m.p.total) % m.p.total;
    else if (m.d > m.p.total) { m.d = m.p.total; m.dir = -1; }
    else if (m.d < 0) { m.d = 0; m.dir = 1; }
    var q = at(m.p, m.d);
    m.t += dt;
    var face = m.flip && (q.dx * m.dir) < 0 ? -1 : 1;     // people and dogs turn round; lettered vehicles don't
    var hop = m.bob ? -Math.abs(Math.sin(m.t * 9)) * m.bob : 0;
    m.node.setAttribute("transform", "translate(" + f(q.x) + " " + f(q.y + hop) + ") scale(" + face + " 1)");
    var bd = band(q.y);
    if (bd !== m.band) { bd.appendChild(m.node); m.band = bd; }
  }

  function bus() {
    var g = el("g", { class: "hop" });
    el("path", { d: "M-46 -40h82q12 0 12 12v28h-104v-28q0-12 10-12z", fill: "#FFD000", stroke: INK, "stroke-width": 3 }, g);
    el("rect", { x: -40, y: -34, width: 78, height: 13, fill: INK }, g);
    var t = el("text", { x: -4, y: -5, "text-anchor": "middle", fill: "#E5281E", style: "font: 400 17px var(--f-block)" }, g);
    t.textContent = "HOP!";
    el("circle", { cx: -28, cy: 0, r: 7, fill: INK }, g); el("circle", { cx: 26, cy: 0, r: 7, fill: INK }, g);
    return g;
  }
  function pod(color) {
    var g = el("g", { class: "pop" });
    el("path", { d: "M-20 -2v-14q0-12 14-12h12q14 0 14 12v14z", fill: color, stroke: INK, "stroke-width": 2.5 }, g);
    el("path", { d: "M-8 -24h10q8 0 9 8h-19z", fill: "#FFFFFF", stroke: INK, "stroke-width": 1.5 }, g);
    el("circle", { cx: -10, cy: 0, r: 4.5, fill: INK }, g); el("circle", { cx: 10, cy: 0, r: 4.5, fill: INK }, g);
    return g;
  }
  var COATS = ["#E5281E", "#3155FF", "#FFD000", "#6E7A3A", "#FF9DBB", "#171313", "#F26A2E", "#C7E52A", "#A5BFF5", "#FFFFFF"];
  var SKIN = ["#F1C9A5", "#D9A27A", "#A8714A", "#7A4B2D", "#5A3620", "#EBC2A0"];
  function person(i) {
    var r = NS.random.rng(i * 31 + 7), tall = r() < .22 ? 15 : 24 + r() * 6, coat = COATS[i % COATS.length], g = el("g", { class: "walker" });
    el("rect", { x: -5, y: -tall, width: 10, height: tall - 4, rx: 4, fill: coat, stroke: INK, "stroke-width": 1.6 }, g);
    el("line", { x1: -2, y1: -5, x2: -2, y2: 0, stroke: INK, "stroke-width": 2.4 }, g);
    el("line", { x1: 2, y1: -5, x2: 2, y2: 0, stroke: INK, "stroke-width": 2.4 }, g);
    el("circle", { cx: 0, cy: -tall - 5, r: 5.5, fill: SKIN[i % SKIN.length], stroke: INK, "stroke-width": 1.4 }, g);
    if (r() < .45) el("path", { d: "M-6 " + (-tall - 7) + "q6-9 12 0z", fill: r() < .5 ? "#F3F3F3" : INK }, g);   // hair: silver or dark
    if (tall > 20 && r() < .2) el("line", { x1: 7, y1: -tall + 8, x2: 10, y2: 0, stroke: "#B7562E", "stroke-width": 2 }, g);   // a walking stick
    return g;
  }
  function dog(i) {
    var g = el("g", { class: "dog" }), c = ["#FFD000", "#B7562E", "#171313", "#F3EEDC"][i % 4];
    el("ellipse", { cx: 0, cy: -9, rx: 12, ry: 6, fill: c, stroke: INK, "stroke-width": 1.6 }, g);
    el("circle", { cx: 12, cy: -15, r: 5.5, fill: c, stroke: INK, "stroke-width": 1.6 }, g);
    el("path", { d: "M-11 -12q-8-6 -6-12", fill: "none", stroke: INK, "stroke-width": 2, class: "tail" }, g);
    el("line", { x1: -7, y1: -4, x2: -7, y2: 1, stroke: INK, "stroke-width": 2.2 }, g); el("line", { x1: 7, y1: -4, x2: 7, y2: 1, stroke: INK, "stroke-width": 2.2 }, g);
    return g;
  }
  function boat() {
    var g = el("g", { class: "boat" });
    el("path", { d: "M-26 -6h52l-10 12h-32z", fill: "#E94B2F", stroke: INK, "stroke-width": 2 }, g);
    el("line", { x1: 0, y1: -6, x2: 0, y2: -44, stroke: INK, "stroke-width": 2 }, g);
    el("path", { d: "M2 -42l22 32h-22z", fill: "#FFFFFF", stroke: INK, "stroke-width": 2 }, g);
    return g;
  }
  function tree(t) {
    var g = el("g", { class: "tree" }, band(t.y));
    el("ellipse", { cx: t.x + t.r * .3, cy: t.y, rx: t.r * .8, ry: t.r * .25, fill: "url(#pt-hatch)", opacity: .45 }, g);
    el("rect", { x: t.x - 3, y: t.y - t.r * .9, width: 6, height: t.r * .9, fill: "#6B4A2B" }, g);
    var c = ["#3E7A4F", "#5E8F3E", "#2F6B45", "#7FA04A"][Math.round(t.x + t.y) % 4];
    el("path", { d: blob(t.x, t.y - t.r * 1.5, t.r, Math.round(t.x * t.y) % 97), fill: c, stroke: "#1B3B26", "stroke-width": 2.4, class: "canopy", style: "transform-origin:" + t.x + "px " + t.y + "px" }, g);
    el("path", { d: blob(t.x, t.y - t.r * 1.5, t.r * .92, 5), fill: "url(#pt-crayon)", opacity: .22 }, g);
  }

  function life(sky) {
    var M = D.movers;
    for (var i = 0; i < M.hop.count; i++) mover(bus(), M.hop.path, M.hop.speed, true, i / M.hop.count);
    M.pop.forEach(function (p, i) { mover(pod(p.color), p.path, p.speed, false, (i * .37) % 1); });
    M.walkers.forEach(function (w, i) { mover(person(i), w.path, 10 + (i % 4) * 3, !!w.loop, (i * .29) % 1, 1.4); });
    var dg = M.dogs;
    for (var k = 0; k < dg.count; k++) {
      var pts = [];
      for (var a = 0; a < 16; a++) {
        var ang = a / 16 * Math.PI * 2 * (k % 2 ? -1 : 1);
        pts.push([dg.cx + Math.cos(ang) * dg.rx * (0.6 + k * .12), dg.cy + Math.sin(ang) * dg.ry * (0.6 + k * .12)]);
      }
      mover(dog(k), pts, 40 + k * 9, true, k / dg.count, 2.4);
    }
    mover(boat(), M.boat.path, M.boat.speed, false, .2);
    // birds and clouds drift over everything
    for (var bdi = 0; bdi < M.birds; bdi++) {
      var bg = el("g", { class: "bird" }, sky);
      el("path", { d: "M-12 0q6-8 12 0q6-8 12 0", fill: "none", stroke: INK, "stroke-width": 2.4, class: "wing" }, bg);
      movers.push({ node: bg, sky: true, x: -200 - bdi * 400, y: 120 + bdi * 260, vx: 55 + bdi * 12, amp: 18, t: bdi });
    }
    for (var ci = 0; ci < M.clouds; ci++) {
      var cg = el("g", { class: "cloud", opacity: .8 }, sky);
      var cw = 180 + ci * 40;
      el("path", { d: blob(0, 0, cw * .5, ci + 40, 11), fill: "#FFFFFF", stroke: INK, "stroke-width": 2.5 }, cg);
      el("path", { d: blob(cw * .25, -20, cw * .3, ci + 50, 9), fill: "#FFFFFF", stroke: INK, "stroke-width": 2.5 }, cg);
      el("path", { d: blob(0, 8, cw * .46, ci + 60, 11), fill: dots("#A5BFF5", 10, .3), opacity: .7 }, cg);
      movers.push({ node: cg, sky: true, x: ci * 1500 - 300, y: -120 + ci * 1250, vx: 7 + ci * 2, amp: 0, t: 0 });
    }
  }

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden || NS.media.reducedMotion.matches) return;
    var dt = Math.min(.05, (now - last) / 1000);
    last = now;
    movers.forEach(function (m) {
      if (m.sky) {
        m.x += m.vx * dt; m.t += dt;
        if (m.x > W.w + 400) m.x = -400;
        m.node.setAttribute("transform", "translate(" + f(m.x) + " " + f(m.y + Math.sin(m.t * .8) * m.amp) + ")");
      } else place(m, dt);
    });
    raf = requestAnimationFrame(tick);
  }
  function run() { if (!raf && built) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  /* ---------- camera ---------- */
  function vp() { return { w: host.clientWidth, h: host.clientHeight }; }
  function clampCam() {
    var v = vp(), ww = W.w * cam.z, wh = W.h * cam.z;
    cam.tx = ww <= v.w ? (v.w - ww) / 2 - W.x * cam.z : Math.min(-W.x * cam.z, Math.max(v.w - ww - W.x * cam.z, cam.tx));
    cam.ty = wh <= v.h ? (v.h - wh) / 2 - W.y * cam.z : Math.min(-W.y * cam.z, Math.max(v.h - wh - W.y * cam.z, cam.ty));
  }
  var lastLabelZ = 0;
  function apply() {
    clampCam();
    world.setAttribute("transform", "matrix(" + cam.z + " 0 0 " + cam.z + " " + f(cam.tx) + " " + f(cam.ty) + ")");
    if (Math.abs(cam.z - lastLabelZ) > .01) {
      lastLabelZ = cam.z;
      var s = Math.max(1, Math.min(2.6, .82 / cam.z));
      labels.forEach(function (l) { l.g.setAttribute("transform", "translate(" + l.x + " " + l.y + ") scale(" + f(s * 100) / 100 + ")"); });
      host.classList.toggle("is-far", cam.z < fitZ * .9);
    }
  }
  function zoomAt(z, sx, sy) {
    z = Math.max(minZ, Math.min(maxZ, z));
    var wx = (sx - cam.tx) / cam.z, wy = (sy - cam.ty) / cam.z;
    cam.z = z; cam.tx = sx - wx * z; cam.ty = sy - wy * z;
    apply();
  }
  function centerOn(wx, wy, z) {
    var v = vp();
    cam.z = z; cam.tx = v.w / 2 - wx * z; cam.ty = v.h / 2 - wy * z;
    apply();
  }
  function fit() {
    var v = vp();
    fitZ = Math.max(v.w / W.w, v.h / W.h);
    minZ = Math.min(v.w / W.w, v.h / W.h) * .98;
    maxZ = Math.max(2.4, fitZ * 4);
  }
  var flying = 0;
  function flyTo(wx, wy, z, ms, done) {
    var v = vp(), from = { z: cam.z, cx: (v.w / 2 - cam.tx) / cam.z, cy: (v.h / 2 - cam.ty) / cam.z }, t0 = performance.now();
    cancelAnimationFrame(flying);
    if (NS.media.reducedMotion.matches) { centerOn(wx, wy, z); if (done) done(); return; }
    (function step(now) {
      var t = Math.min(1, (now - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      centerOn(from.cx + (wx - from.cx) * e, from.cy + (wy - from.cy) * e, from.z + (z - from.z) * e);
      if (t < 1) flying = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  /* ---------- input ---------- */
  var pointers = {}, dragMoved = false, start = null, vel = { x: 0, y: 0 }, lastMove = 0, glide = 0;
  function input() {
    host.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".map-ctrl, .guide")) return;          // buttons and the guide card keep their clicks
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      cancelAnimationFrame(glide);
      if (Object.keys(pointers).length === 1) { dragMoved = false; start = { x: e.clientX, y: e.clientY, tx: cam.tx, ty: cam.ty }; }
      else start = null;
    });
    host.addEventListener("pointermove", function (e) {
      if (!pointers[e.pointerId]) return;
      var prev = pointers[e.pointerId], ids = Object.keys(pointers);
      if (ids.length === 2) {
        var other = pointers[ids[0] == e.pointerId ? ids[1] : ids[0]];
        var d0 = Math.hypot(prev.x - other.x, prev.y - other.y), d1 = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        var r = host.getBoundingClientRect();
        if (d0 > 0) zoomAt(cam.z * d1 / d0, (e.clientX + other.x) / 2 - r.left, (e.clientY + other.y) / 2 - r.top);
        dragMoved = true;
      } else if (start) {
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.hypot(dx, dy) > 5 && !dragMoved) {
          dragMoved = true;
          host.classList.add("is-dragging");
          try { host.setPointerCapture(e.pointerId); } catch (err) {}   // only once it is really a drag
        }
        if (dragMoved) {
          var now = performance.now(), dtt = Math.max(1, now - lastMove);
          vel = { x: (e.clientX - prev.x) / dtt, y: (e.clientY - prev.y) / dtt };
          lastMove = now;
          cam.tx = start.tx + dx; cam.ty = start.ty + dy; apply();
        }
      }
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    });
    var end = function (e) {
      delete pointers[e.pointerId];
      host.classList.remove("is-dragging");
      if (dragMoved && !Object.keys(pointers).length && !NS.media.reducedMotion.matches && performance.now() - lastMove < 60) {
        // a little momentum: the map is paper sliding on a table
        (function slide() {
          vel.x *= .92; vel.y *= .92;
          cam.tx += vel.x * 16; cam.ty += vel.y * 16; apply();
          if (Math.hypot(vel.x, vel.y) > .02) glide = requestAnimationFrame(slide);
        })();
      }
      setTimeout(function () { dragMoved = false; }, 0);
    };
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
    host.addEventListener("wheel", function (e) {
      e.preventDefault();
      var r = host.getBoundingClientRect();
      zoomAt(cam.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    host.addEventListener("keydown", function (e) {
      if (e.target !== host) return;
      var v = vp(), step = 80;
      if (e.key === "ArrowLeft") cam.tx += step; else if (e.key === "ArrowRight") cam.tx -= step;
      else if (e.key === "ArrowUp") cam.ty += step; else if (e.key === "ArrowDown") cam.ty -= step;
      else if (e.key === "+" || e.key === "=") return zoomAt(cam.z * 1.25, v.w / 2, v.h / 2);
      else if (e.key === "-") return zoomAt(cam.z / 1.25, v.w / 2, v.h / 2);
      else return;
      e.preventDefault(); apply();
    });
    document.getElementById("map-in").addEventListener("click", function () { var v = vp(); zoomAt(cam.z * 1.35, v.w / 2, v.h / 2); });
    document.getElementById("map-out").addEventListener("click", function () { var v = vp(); zoomAt(cam.z / 1.35, v.w / 2, v.h / 2); });
    document.getElementById("map-all").addEventListener("click", function () { flyTo(W.x + W.w / 2, W.y + W.h / 2, minZ, 600); });
    window.addEventListener("resize", function () { if (!built) return; fit(); apply(); });
  }

  /* ---------- build ---------- */
  function build() {
    if (built) return;
    host = document.getElementById("citymap");
    svg = el("svg", { class: "citymap__svg", role: "img", "aria-label": "Illustrated map of the city: streets, homes, shops, schools, a park, a river and people going about their day" }, null);
    host.insertBefore(svg, host.firstChild);
    defs();
    world = el("g", { class: "world" }, svg);
    var groundG = el("g", { class: "ground" }, world);
    var standing = el("g", { class: "standing-layer" }, world);
    for (var i = 0; i < Math.ceil(W.h / 100) + 1; i++) bands.push(el("g", {}, standing));
    labelLayer = el("g", { class: "labels" }, world);
    var sky = el("g", { class: "sky" }, world);

    ground(groundG);
    D.trees.forEach(tree);
    D.buildings.forEach(building);
    life(sky);

    fit();
    centerOn(1550, 900, fitZ * 1.08);
    input();
    built = true;
    run();
  }

  function setup() {
    var scene = document.querySelector(".scene--city");
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) run(); }).observe(scene);
    document.addEventListener("oldnews:scene", function (e) {
      if (e.detail.name === "city") { build(); fit(); apply(); run(); }
    });
    document.addEventListener("visibilitychange", run);
  }

  NS.cityMap = { setup: setup, build: build, flyTo: flyTo, enter: function (id) { enter(find(id)); }, camera: function () { return cam; } };
})(window.OLDNEWS);
