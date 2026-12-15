// The city on its own (outside the magazine): the magazine's film player, with the same films, so the
// opening encounter plays here too. Inside the magazine this does nothing — the magazine plays the films.
(function () {
  var inMagazine = false;
  try { inMagazine = window.parent !== window && !!window.parent.OLDNEWS; } catch (e) {}
  if (inMagazine) return;
  var V = "assets/video/guide/";
  var part = function (id, then, forced) {
    return { id: id, src: V + "guide_" + id + "-1280.mp4", srcSmall: V + "guide_" + id + "-1280.mp4", poster: V + "guide_" + id + "-poster.jpg",
      forced: forced ? V + "guide_" + id + ".forced.en.vtt" : null, captions: V + "guide_" + id + ".en.vtt", then: then };
  };
  window.OLDNEWS = {
    config: { films: { "unexpected-guide": {
      title: "The Unexpected Guide", place: "On the avenue", aspect: 3384 / 1440, onArrival: true,
      arrival: { location: "global-kitchen", completes: ["intro"] },
      parts: [
        part("01_encounter", { type: "choice", id: "age", prompt: "Be honest. How old do I look?",
          options: ["Not a day over fifty.", "Seventy-ish?", "Is that a trick question?", "I was actually looking at your earrings."] }, true),
        part("02_invitation", { type: "action", label: "GO WITH HER." }),
        part("03_journey", { type: "end" })
      ] } } },
    media: { reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"), finePointer: window.matchMedia("(hover: hover) and (pointer: fine)") },
    store: { record: function (entry) {
      try { var k = "oldnews.records.v1", l = JSON.parse(localStorage.getItem(k) || "[]"); entry.at = entry.at || new Date().toISOString(); l.push(entry); localStorage.setItem(k, JSON.stringify(l)); } catch (e) {}
    } }
  };
  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "css/cinema.css"; document.head.appendChild(css);
  var st = document.createElement("style");
  st.textContent = ':root{--font-display:"Anton",Impact,sans-serif;--font-text:"DM Sans",system-ui,sans-serif;--font-letter:Georgia,serif}';
  document.head.appendChild(st);
  var s = document.createElement("script"); s.src = "js/cinema.js"; document.head.appendChild(s);
})();
