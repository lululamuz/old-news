/* Page-to-page movement. Native scrolling (wheel, trackpad, touch, keys) stays in charge;
   the chevron is a shortcut to the next page. New pages just become new <section class="page">. */
(function (NS) {
  function setup() {
    var btn = document.getElementById("to-next");
    var next = document.getElementById("page-02");
    btn.addEventListener("click", function () {
      next.scrollIntoView({ behavior: NS.media.reducedMotion.matches ? "auto" : "smooth", block: "start" });
      next.focus({ preventScroll: true });
    });
  }
  NS.pager = { setup: setup };
})(window.OLDNEWS);
