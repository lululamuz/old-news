/* Editorial footnotes. A term carries a footnote mark (* † ‡ §); hovering, focusing or tapping it sets
   a small note just below the line, tied to the word by a hairline — closer to a margin gloss than a tooltip. */
(function (NS) {
  var MARKS = ["*", "†", "‡", "§"];
  var leaf, open = null, pinned = false, hideTimer = 0;

  function setup() {
    leaf = document.getElementById("note-leaf");
    var terms = leaf.querySelectorAll(".term");
    for (var i = 0; i < terms.length; i++) {
      var term = terms[i], fn = document.getElementById("fn-" + term.dataset.fn);
      if (!fn) continue;
      var mark = MARKS[i % MARKS.length];
      term.dataset.mark = mark;
      fn.querySelector(".fn__term").dataset.mark = mark;
      term.setAttribute("aria-controls", fn.id);
      term.setAttribute("aria-expanded", "false");
      bind(term, fn);
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) hide(true); });
    document.addEventListener("click", function (e) {
      if (!open) return;
      if (e.target.closest(".term") || e.target.closest(".fn")) return;
      hide(true);
    });
    window.addEventListener("resize", function () { if (open) place(open.term, open.fn); });
  }

  function bind(term, fn) {
    var hoverable = NS.media.finePointer;
    term.addEventListener("mouseenter", function () { if (hoverable.matches && !pinned) show(term, fn); });
    term.addEventListener("mouseleave", function () { if (!pinned) later(fn); });
    fn.addEventListener("mouseenter", function () { if (open && open.fn === fn) clearTimeout(hideTimer); });
    fn.addEventListener("mouseleave", function () { if (!pinned) later(fn); });
    term.addEventListener("focus", function () { if (!pinned) show(term, fn); });
    term.addEventListener("blur", function () { if (!pinned) later(fn); });
    term.addEventListener("click", function () {
      if (open && open.term === term && pinned) { hide(true); return; }
      show(term, fn, true);                // a click/tap keeps it open until dismissed
    });
  }

  // close only the note that was left — never one that has since opened elsewhere
  function later(fn) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { if (open && open.fn === fn) hide(false); }, 220);
  }

  function show(term, fn, pin) {
    clearTimeout(hideTimer);
    if (open && open.fn !== fn) hide(true);
    if (pin) pinned = true;
    fn.hidden = false;
    place(term, fn);
    term.setAttribute("aria-expanded", "true");
    open = { term: term, fn: fn };
    requestAnimationFrame(function () { fn.classList.add("is-on"); });
  }

  function hide(force) {
    if (!open) return;
    if (pinned && !force) return;
    var o = open;
    open = null;
    pinned = false;
    o.term.setAttribute("aria-expanded", "false");
    o.fn.classList.remove("is-on");
    setTimeout(function () {
      if (o.fn.classList.contains("is-on")) return;
      o.fn.hidden = true;
      restore(o.fn);
    }, 260);
  }

  /* Placement, like a gloss: first try the margin beside the term's paragraph (right, then left),
     then the white space under the paragraph, and only then directly under the line.
     A spot is rejected if it would sit on top of any other text block. */
  function place(term, fn) {
    var L = leaf.getBoundingClientRect();
    var rects = term.getClientRects(), r = rects[rects.length - 1] || term.getBoundingClientRect();
    var block = term.closest(".note__grid > *") || term.parentNode;
    var para = term.closest("p") || block;
    restore(fn);
    var B = block.getBoundingClientRect();
    var w = fn.offsetWidth, h = fn.offsetHeight, pad = 16, gap = 28;
    var toLeaf = function (x, y) { return { x: x - L.left, y: y - L.top }; };

    var others = Array.prototype.map.call(
      leaf.querySelectorAll(".note__grid > *"),
      function (el) { return el.contains(term) ? null : el.getBoundingClientRect(); }
    ).filter(Boolean);
    var free = function (x, y) {               // x/y in viewport coords
      if (x < L.left + pad || x + w > L.right - pad) return false;
      for (var i = 0; i < others.length; i++) {
        var o = others[i];
        if (x < o.right + 8 && x + w > o.left - 8 && y < o.bottom + 8 && y + h > o.top - 8) return false;
      }
      return true;
    };

    // margins beside the paragraph, sliding up/down from the term's line to find clear space
    var y0 = r.top - 10, xs = [B.right + gap, B.left - gap - w], pick = null;
    for (var s = 0; s <= 12 && !pick; s++) {
      var dy = (s % 2 ? -1 : 1) * Math.ceil(s / 2) * 24;
      for (var k = 0; k < xs.length && !pick; k++) if (free(xs[k], y0 + dy)) pick = { x: xs[k], y: y0 + dy, tail: false };
    }
    // then the white space under the paragraph
    if (!pick) {
      var bx = Math.max(B.left, Math.min(r.left, B.right - w));
      if (free(bx, B.bottom + 18)) pick = { x: bx, y: B.bottom + 18, tail: false };
    }
    if (!pick && !pinned) {
      // hovering: never shift the page under the pointer — float the note just under the line
      pick = { x: Math.max(L.left + pad, Math.min(r.left, L.right - w - pad)), y: r.bottom + 22, tail: true };
    }
    if (!pick) {
      // opened by click/tap with no free margin: set the note into the column, after the paragraph
      fn.classList.add("is-inline");
      para.parentNode.insertBefore(fn, para.nextSibling);
      fn.style.left = fn.style.top = "";
      relayout();
      return;
    }

    var p = toLeaf(pick.x, pick.y);
    fn.style.left = p.x + "px";
    fn.style.top = p.y + "px";
    fn.style.setProperty("--tail-h", pick.tail ? "18px" : "0px");
    fn.style.setProperty("--tail-x", Math.max(0, Math.min(w - 1, r.left + Math.min(r.width, 40) / 2 - pick.x)) + "px");
  }

  // an inline note goes back to the floating layer when closed
  function restore(fn) {
    if (!fn.classList.contains("is-inline")) return;
    fn.classList.remove("is-inline");
    leaf.querySelector(".fn-layer").appendChild(fn);
    relayout();
  }
  function relayout() {
    if (NS.focusReveal) NS.focusReveal.measure();
    if (NS.annotations) NS.annotations.place();
  }

  NS.footnotes = { setup: setup };
})(window.OLDNEWS);
