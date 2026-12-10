/* Photo booth. Camera only after the reader explicitly asks for it; upload / default avatar / skip always
   available. Everything stays in the browser. The stream stops on capture and whenever the booth closes. */
(function (NS) {
  var T = NS.treatments;
  var booth, video, canvas, empty, msg, count, flash, parts, looksEl;
  var stream = null, original = null, look = "bw", renders = {}, onDone = null, returnFocus = null;

  function setup() {
    booth = document.getElementById("booth");
    video = document.getElementById("booth-video");
    canvas = document.getElementById("booth-canvas");
    empty = document.getElementById("booth-empty");
    msg = document.getElementById("booth-msg");
    count = document.getElementById("booth-count");
    flash = document.getElementById("booth-flash");
    looksEl = document.getElementById("booth-looks");
    parts = { start: document.getElementById("booth-start"), live: document.getElementById("booth-live"), pick: document.getElementById("booth-pick") };

    booth.addEventListener("click", function (e) {
      var act = e.target.closest("[data-act]");
      if (act) action(act.dataset.act);
      if (e.target.closest("[data-booth-close]") || e.target === booth) close();
    });
    document.getElementById("booth-file").addEventListener("change", upload);
    booth.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      if (e.key === "Tab") trap(e);
    });
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", function () { if (document.hidden && stream) { stop(); state("start"); say("The camera was paused while you were away. Start it again whenever you like.", false); } });
  }

  function open(current, done) {
    onDone = done;
    returnFocus = document.activeElement;
    booth.hidden = false;
    if (current && current.original) {
      original = current.original; look = current.look || "bw";
      showPick();
    } else {
      original = null;
      state("start");
      say("Your photo never leaves this device. Everything happens in your browser, and nothing is uploaded.", false);
    }
    var target = original ? booth.querySelector(".look[aria-checked='true']") : booth.querySelector("[data-act='camera']");
    if (target) target.focus();
  }

  function close() {
    stop();
    booth.hidden = true;
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
  }

  function state(name) {
    Object.keys(parts).forEach(function (k) { parts[k].hidden = k !== name; });
    video.hidden = name !== "live";
    canvas.hidden = name !== "pick";
    empty.hidden = name !== "start";
  }
  function say(text, warn) { msg.textContent = text; msg.classList.toggle("is-warn", !!warn); }

  function action(a) {
    if (a === "camera") startCamera();
    else if (a === "capture") shoot();
    else if (a === "back") { stop(); state("start"); }
    else if (a === "upload") document.getElementById("booth-file").click();
    else if (a === "avatar") { original = T.avatar(); look = "raw"; showPick(); }
    else if (a === "skip") { stop(); finish(null); }
    else if (a === "retake") { stop(); original = null; state("start"); say("Try again — camera, upload or avatar.", false); }
    else if (a === "use") finish(original);
  }

  /* ---------- camera ---------- */
  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) {
      say("This browser (or this page’s frame) doesn’t allow camera access. You can upload a photo or use the avatar instead.", true);
      return;
    }
    say("Your browser will now ask to use the camera. The picture stays on this device.", false);
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
      .then(function (s) {
        stream = s;
        video.srcObject = s;
        return video.play();
      })
      .then(function () {
        state("live");
        say("Find your light. The photo is taken after a 3-second countdown.", false);
        booth.querySelector("[data-act='capture']").focus();
      })
      .catch(function (err) {
        stop();
        var n = err && err.name;
        say(n === "NotAllowedError" || n === "SecurityError"
          ? "Camera permission was declined — that’s fine. Upload a photo, use the avatar, or skip."
          : n === "NotFoundError" || n === "OverconstrainedError"
            ? "No camera was found on this device. Upload a photo, use the avatar, or skip."
            : n === "NotReadableError"
              ? "The camera is busy in another app. Close it there and try again, or upload a photo."
              : "The camera couldn’t start here. Upload a photo, use the avatar, or skip.", true);
      });
  }

  function shoot() {
    var btn = booth.querySelector("[data-act='capture']");
    btn.disabled = true;
    var n = NS.media.reducedMotion.matches ? 0 : 3;
    (function tickDown() {
      if (n > 0) { count.textContent = n--; setTimeout(tickDown, 800); return; }
      count.textContent = "";
      original = T.capture(video, true);       // mirrored, to match the preview the reader just saw
      flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on");
      stop();
      btn.disabled = false;
      look = "bw";
      showPick();
    })();
  }

  function stop() {
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null;
    video.srcObject = null;
  }

  /* ---------- upload ---------- */
  function upload(e) {
    var f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!/^image\//.test(f.type)) { say("That file isn’t an image. Try a JPG or PNG.", true); return; }
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () { original = T.capture(im, false); URL.revokeObjectURL(url); look = "bw"; showPick(); };
    im.onerror = function () { URL.revokeObjectURL(url); say("That image couldn’t be opened. Try another one.", true); };
    im.src = url;
  }

  /* ---------- the four prints ---------- */
  function showPick() {
    stop();
    state("pick");
    say("Same photo, four prints. Switch as often as you like.", false);
    renders = {};
    T.LOOKS.forEach(function (l) { renders[l.id] = T.render(l.id, original); });
    looksEl.innerHTML = "";
    T.LOOKS.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "look";
      b.setAttribute("role", "radio");
      b.dataset.look = l.id;
      var th = document.createElement("canvas");
      th.width = 120; th.height = 150;
      th.getContext("2d").drawImage(renders[l.id], 0, 0, 120, 150);
      var s = document.createElement("span");
      s.textContent = l.label;
      b.appendChild(th); b.appendChild(s);
      b.addEventListener("click", function () { choose(l.id); });
      b.addEventListener("keydown", function (e) {
        var i = T.LOOKS.findIndex(function (x) { return x.id === look; });
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); choose(T.LOOKS[(i + 1) % 4].id, true); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); choose(T.LOOKS[(i + 3) % 4].id, true); }
      });
      looksEl.appendChild(b);
    });
    choose(look);
  }

  function choose(id, focus) {
    look = id;
    canvas.width = original.width; canvas.height = original.height;
    canvas.getContext("2d").drawImage(renders[id], 0, 0);
    Array.prototype.forEach.call(looksEl.children, function (b) {
      var on = b.dataset.look === id;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
  }

  function finish(orig) {
    var cb = onDone;
    close();
    if (cb) cb(orig ? { original: orig, look: look } : null);
  }

  function trap(e) {
    var f = Array.prototype.filter.call(booth.querySelectorAll("button:not([tabindex='-1'])"), function (x) { return x.offsetParent !== null && !x.disabled; });
    if (!f.length) return;
    var first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  }

  NS.photobooth = { setup: setup, open: open, close: close };
})(window.OLDNEWS);
