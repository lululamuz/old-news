/* Boot order matters: shape → portrait (hit-test) → dots → saying overlay → pager → Page 02. */
(function (NS) {
  NS.burstShape.install();
  NS.print.setup();          // textures + filters first: later modules draw with them
  NS.gaze.setup();
  NS.dots.setup();
  NS.saying.setup();
  NS.pager.setup();

  // Page 02 · Editor's Note (stretch first: the reveal splits text inside the stretched boxes)
  NS.stretch.setup();
  NS.focusReveal.setup();
  NS.scrollLine.setup();
  NS.footnotes.setup();
  NS.annotations.setup();
  NS.pageTurn.setup();

  // Page 03 · the assignment
  NS.lining.setup();
  NS.envelope.setup();
  NS.briefing.setup();
  NS.photobooth.setup();
  NS.pass.setup();
  NS.pocket.setup();
  NS.go.setup();
  NS.cityMap.setup();
  NS.interview.setup();
  NS.journey.setup();        // last: picks the opening scene and announces it to everyone above
  NS.city3d.setup();
  NS.printLab.setup();
})(window.OLDNEWS);
