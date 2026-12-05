/* Boot order matters: shape → portrait (hit-test) → dots → saying overlay → pager. */
(function (NS) {
  NS.burstShape.install();
  NS.gaze.setup();
  NS.dots.setup();
  NS.saying.setup();
  NS.pager.setup();
})(window.OLDNEWS);
