/* Boot order matters: shape → portrait (hit-test) → dots → saying overlay → pager → Page 02. */
(function (NS) {
  NS.burstShape.install();
  NS.gaze.setup();
  NS.dots.setup();
  NS.saying.setup();
  NS.pager.setup();

  // Page 02 · Editor's Note (stretch first: the reveal splits text inside the stretched boxes)
  NS.stretch.setup();
  NS.focusReveal.setup();
  NS.footnotes.setup();
  NS.annotations.setup();
  NS.pageTurn.setup();
})(window.OLDNEWS);
