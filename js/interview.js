/* Interview scenes — a modular placeholder. Entering a place from the map lands here: the place's own
   sign as a title card in a cinema frame, then (later) footage, questions and answers.
   The visit is written to Field Records. Answers will use NS.interview.recordChoice(...) the same way. */
(function (NS) {
  var root, current = null;

  function setup() {
    root = document.getElementById("iv");
    root.addEventListener("click", function (e) { if (e.target.closest("[data-iv-back]")) back(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && NS.journey.scene() === "interview") back(); });
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function open(place) {
    current = place;
    var s = place.sign || { text: place.label.toUpperCase(), font: "stretch", color: "#FFFFFF" };
    var bg = place.wall || place.color || "#171313";
    var font = { stretch: "t-stretch", block: "t-block", cut: "t-cut", hand: "t-hand", marker: "t-marker", ink: "t-ink", letter: "t-letter", text: "t-text" }[s.font] || "t-stretch";
    var fx = s.fx === "jitter" ? " fx-jitter" : s.fx === "misreg" ? " fx-misreg" : s.fx === "halftone" ? " fx-halftone" : "";
    root.innerHTML =
      '<div class="iv__frame" style="--iv-bg:' + esc(bg) + ';--iv-ink:' + esc(s.color) + ';--mis-color:' + esc(s.mis || "#FF3022") + '">' +
        '<p class="iv__kicker">INTERVIEW · ' + esc(place.label) + '</p>' +
        '<h2 class="iv__sign ' + font + fx + '">' + esc(s.text) + "</h2>" +
        '<p class="iv__tag">PLACEHOLDER — footage, questions and the conversation for this place come later.</p>' +
      "</div>" +
      '<div class="iv__bar"><button class="booth__btn" type="button" data-iv-back>← Back to the map</button></div>';
    NS.print.apply(root);
    NS.store.record({ type: "visit", place: place.label, placeId: place.id, text: "Visited " + place.label + "." });
    NS.journey.go("interview");
    root.querySelector("[data-iv-back]").focus({ preventScroll: true });
  }

  function back() {
    NS.journey.go("city");
    var g = current && document.querySelector('.bld[data-id="' + current.id + '"], .flat--dogpark');
    if (g && g.focus) g.focus({ preventScroll: true });
  }

  // for the interview scripts to come: every choice / first assumption / answer lands in Field Records
  function recordChoice(type, text) {
    if (!current) return;
    NS.store.record({ type: type, place: current.label, placeId: current.id, text: text });
  }

  NS.interview = { setup: setup, open: open, back: back, recordChoice: recordChoice };
})(window.OLDNEWS);
