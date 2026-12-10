/* Photo treatments, computed locally on canvas from one captured portrait (480×600):
   B&W (high-contrast editorial) · BLUE INK (electric blue/white duotone) ·
   PINK PRINT (black halftone screen on hot pink) · AS YOU ARE (untouched). */
(function (NS) {
  var BLUE = [0x31, 0x55, 0xFF], PINK = [0xFF, 0x00, 0x7D];

  var LOOKS = [
    { id: "bw",   label: "B&W" },
    { id: "blue", label: "BLUE INK" },
    { id: "pink", label: "PINK PRINT" },
    { id: "raw",  label: "AS YOU ARE" }
  ];

  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  // cover-crop any image/video frame to the pass's 4:5 portrait
  function capture(src, mirror) {
    var size = NS.config.pass.photoSize, c = canvas(size.w, size.h), ctx = c.getContext("2d");
    var sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
    var scale = Math.max(size.w / sw, size.h / sh), dw = sw * scale, dh = sh * scale;
    ctx.fillStyle = "#fff";                      // transparent uploads print on white, not black
    ctx.fillRect(0, 0, size.w, size.h);
    ctx.save();
    if (mirror) { ctx.translate(size.w, 0); ctx.scale(-1, 1); }
    ctx.drawImage(src, (size.w - dw) / 2, (size.h - dh) / 2, dw, dh);
    ctx.restore();
    return c;
  }

  // luminance 0..1 with auto-levels (1st–99th percentile) and an S-curve
  function lumaMap(data, n, gain) {
    var L = new Float32Array(n), hist = new Uint32Array(256);
    for (var i = 0; i < n; i++) {
      var y = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]);
      L[i] = y; hist[y | 0]++;
    }
    var lo = 0, hi = 255, acc = 0;
    for (var k = 0; k < 256; k++) { acc += hist[k]; if (acc > n * 0.01) { lo = k; break; } }
    acc = 0;
    for (k = 255; k >= 0; k--) { acc += hist[k]; if (acc > n * 0.01) { hi = k; break; } }
    var span = Math.max(1, hi - lo);
    for (i = 0; i < n; i++) {
      var v = Math.min(1, Math.max(0, (L[i] - lo) / span));
      // sigmoid contrast around mid-grey
      v = 1 / (1 + Math.exp(-gain * (v - 0.5)));
      L[i] = v;
    }
    // renormalise the sigmoid back to 0..1
    var a = 1 / (1 + Math.exp(gain * 0.5)), b = 1 / (1 + Math.exp(-gain * 0.5));
    for (i = 0; i < n; i++) L[i] = Math.min(1, Math.max(0, (L[i] - a) / (b - a)));
    return L;
  }

  function render(look, src) {
    var w = src.width, h = src.height, out = canvas(w, h), ctx = out.getContext("2d");
    if (look === "raw") { ctx.drawImage(src, 0, 0); return out; }
    var img = src.getContext("2d").getImageData(0, 0, w, h), d = img.data, n = w * h;

    if (look === "bw") {
      var L = lumaMap(d, n, 7.5);
      for (var i = 0; i < n; i++) {
        var v = Math.max(0, Math.min(255, L[i] * 255 + (Math.random() - 0.5) * 14));   // a little film grain
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
      }
      ctx.putImageData(img, 0, 0);
      return out;
    }

    if (look === "blue") {
      L = lumaMap(d, n, 6.5);
      for (i = 0; i < n; i++) {
        var t = Math.pow(L[i], 1.75);         // 0 → full electric blue, 1 → paper white (midtones lean blue)
        d[i * 4]     = BLUE[0] + (255 - BLUE[0]) * t;
        d[i * 4 + 1] = BLUE[1] + (255 - BLUE[1]) * t;
        d[i * 4 + 2] = BLUE[2] + (255 - BLUE[2]) * t;
      }
      ctx.putImageData(img, 0, 0);
      return out;
    }

    if (look === "pink") {
      // black halftone dots on a 45° screen, sized by darkness, printed on hot pink
      L = lumaMap(d, n, 6);
      ctx.fillStyle = "rgb(" + PINK.join(",") + ")";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#000";
      var pitch = Math.max(6, Math.round(w / 64)), ang = Math.PI / 4, ca = Math.cos(ang), sa = Math.sin(ang);
      var R = Math.hypot(w, h);
      for (var gy = -R; gy < R; gy += pitch) {
        for (var gx = -R; gx < R; gx += pitch) {
          var x = gx * ca - gy * sa + w / 2, y = gx * sa + gy * ca + h / 2;
          if (x < -pitch || y < -pitch || x > w + pitch || y > h + pitch) continue;
          var sx = Math.min(w - 1, Math.max(0, x | 0)), sy = Math.min(h - 1, Math.max(0, y | 0));
          var dark = 1 - L[sy * w + sx];
          if (dark < 0.04) continue;
          var r = pitch * 0.74 * Math.sqrt(dark);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return out;
    }
    return out;
  }

  // the default avatar: an anonymous reporter silhouette, so the treatments still have something to print
  function avatar() {
    var size = NS.config.pass.photoSize, c = canvas(size.w, size.h), x = c.getContext("2d"), w = size.w, h = size.h;
    var g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#f2f2f2"); g.addColorStop(1, "#bdbdbd");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = "#1a1a1a";
    x.beginPath(); x.arc(w / 2, h * 0.4, w * 0.2, 0, Math.PI * 2); x.fill();               // head
    x.beginPath(); x.ellipse(w / 2, h * 0.98, w * 0.42, h * 0.3, 0, Math.PI, 0); x.fill();  // shoulders
    x.fillStyle = "#555";
    x.font = "400 " + Math.round(w * 0.2) + "px Anton, Impact, sans-serif";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = "#f2f2f2";
    x.fillText("?", w / 2, h * 0.41);
    return c;
  }

  function fromDataURL(url) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () { resolve(capture(im, false)); };
      im.onerror = reject;
      im.src = url;
    });
  }

  NS.treatments = { LOOKS: LOOKS, capture: capture, render: render, avatar: avatar, fromDataURL: fromDataURL };
})(window.OLDNEWS);
