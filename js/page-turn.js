/* Page corner → page turn. While a turnable page is on screen, a folded corner flutters at the
   bottom right; clicking it swings the sheet over its left edge (the spine) and reveals the next
   page's colour underneath. Reusable: give another page a .note__leaf-style leaf and a target. */
(function (NS) {
  var curl, note, leaf, next;
  var api = { busy: false };

  function setup() {
    curl = document.getElementById("curl");
    note = document.getElementById("page-02");
    leaf = document.getElementById("note-leaf");
    next = document.getElementById("page-03");

    var p = NS.config.pages.next;
    document.documentElement.style.setProperty("--next-bg", p.bg);
    document.documentElement.style.setProperty("--next-ink", p.ink);

    // the corner shows while the note fills most of the screen
    new IntersectionObserver(function (en) {
      var e = en[0];
      curl.hidden = api.busy || !(e.isIntersecting && e.intersectionRect.height > window.innerHeight * 0.6);
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] }).observe(note);
    // and never over the page underneath
    new IntersectionObserver(function (en) {
      if (en[0].intersectionRatio > 0.3) curl.hidden = true;
    }, { threshold: [0.3] }).observe(next);

    curl.addEventListener("click", turn);
    // "So, if you're ready, turn the page!" in the text does the same
    Array.prototype.forEach.call(document.querySelectorAll("[data-turn]"), function (b) { b.addEventListener("click", turn); });
  }

  function land() {
    var root = document.documentElement, prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    next.classList.remove("is-under");
    note.style.marginBottom = "";
    window.scrollTo(0, next.offsetTop);
    note.classList.remove("is-turning");
    leaf.style.transformOrigin = "";
    root.style.scrollBehavior = prev;
    next.focus({ preventScroll: true });
    api.busy = false;
  }

  function turn() {
    if (api.busy) return;
    curl.hidden = true;
    if (NS.media.reducedMotion.matches) { api.busy = true; land(); return; }
    api.busy = true;

    // hinge on the left edge, at the middle of what the reader is looking at
    var y = window.scrollY - note.offsetTop + window.innerHeight / 2;
    leaf.style.transformOrigin = "0 " + y + "px";
    note.style.perspectiveOrigin = (window.innerWidth * 0.5) + "px " + y + "px";

    note.style.marginBottom = next.offsetHeight + "px";   // keep the document height while page 03 is lifted out
    next.classList.add("is-under");
    note.classList.add("is-turning");
    leaf.addEventListener("animationend", function onEnd(e) {
      if (e.target !== leaf) return;
      leaf.removeEventListener("animationend", onEnd);
      land();
    });
  }

  api.setup = setup;
  api.turn = turn;
  NS.pageTurn = api;
})(window.OLDNEWS);
