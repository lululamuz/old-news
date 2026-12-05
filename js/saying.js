/* A burst grows from where it sits into a big readable burst holding one saying.
   Its column stays paused until dismissed (close button, click outside, or Escape). */
(function (NS) {
  var box, inner, text, closeBtn, cover;
  var current = null, returnFocus = false, anim = null;

  function setup() {
    cover = document.getElementById("cover");
    box = document.getElementById("saying");
    inner = box.querySelector(".saying__burst");
    text = document.getElementById("saying-text");
    closeBtn = box.querySelector(".saying__close");

    closeBtn.addEventListener("click", function () { close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && current) close(); });
    // outside click dismisses (a click on another burst then opens that one, via dots.js)
    document.addEventListener("click", function (e) {
      if (!current || inner.contains(e.target)) return;
      if (e.target.closest && e.target.closest(".burst") === current) return;
      close(true);
    }, true);
  }

  function open(burst, viaKeyboard) {
    if (current === burst) return;
    if (current) close(true);

    current = burst;
    returnFocus = !!viaKeyboard;
    var phrase = NS.config.sayings[+burst.dataset.saying] || "";

    var cw = cover.clientWidth, ch = cover.clientHeight;
    var S = Math.round(Math.max(250, Math.min(Math.min(cw, ch) * 0.54, 460, cw - 24)));
    var c = cover.getBoundingClientRect();
    var b = burst.getBoundingClientRect();
    var bx = b.left + b.width / 2 - c.left, by = b.top + b.height / 2 - c.top;
    var left = clamp(bx - S / 2, 12, cw - S - 12);
    var top = clamp(by - S / 2, 12, ch - S - 12);

    var len = phrase.length;
    var fs = S * (len <= 12 ? 0.165 : len <= 18 ? 0.135 : len <= 24 ? 0.115 : 0.1);

    box.style.setProperty("--size", S + "px");
    box.style.setProperty("--fs", fs.toFixed(1) + "px");
    box.style.setProperty("--rot", burst.style.getPropertyValue("--rot") || "0deg");
    box.style.transform = "translate(" + left + "px," + top + "px)";
    text.textContent = phrase;
    box.hidden = false;

    burst.classList.add("is-open");
    burst.setAttribute("aria-expanded", "true");
    NS.dots.pause(+burst.dataset.col, "open");

    // grow out of the burst's own position and size
    var from = "translate(" + (bx - (left + S / 2)) + "px," + (by - (top + S / 2)) + "px) scale(" + (b.width / S).toFixed(3) + ") rotate(-24deg)";
    if (anim) anim.cancel();
    if (!NS.media.reducedMotion.matches) {
      anim = inner.animate(
        [{ transform: from }, { transform: "none" }],
        { duration: 560, easing: "cubic-bezier(.34,1.45,.64,1)" }
      );
    }
    closeBtn.focus({ preventScroll: true });
  }

  function close(instant) {
    if (!current) return;
    var burst = current;
    current = null;

    var finish = function () {
      box.hidden = true;
      burst.classList.remove("is-open");
      burst.removeAttribute("aria-expanded");
      NS.dots.resume(+burst.dataset.col, "open");
      if (returnFocus && burst.isConnected) burst.focus({ preventScroll: true });
    };

    if (anim) anim.cancel();
    if (instant || NS.media.reducedMotion.matches || !burst.isConnected) { anim = null; finish(); return; }

    var c = cover.getBoundingClientRect(), b = burst.getBoundingClientRect(), r = inner.getBoundingClientRect();
    var to = "translate(" + (b.left + b.width / 2 - (r.left + r.width / 2)) + "px," +
             (b.top + b.height / 2 - (r.top + r.height / 2)) + "px) scale(" + (b.width / r.width).toFixed(3) + ") rotate(-24deg)";
    anim = inner.animate([{ transform: "none" }, { transform: to }], { duration: 300, easing: "cubic-bezier(.55,0,.75,.3)" });
    anim.onfinish = function () { anim = null; finish(); };
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  NS.saying = { setup: setup, open: open, close: close };
})(window.OLDNEWS);
