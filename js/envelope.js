/* The envelope: idle float → click the seal → it breaks → flap opens → letter rises → letter unfolds
   to full size (FLIP from the letter's top edge in the pocket) → accept stamps it → briefing. */
(function (NS) {
  var env, seal, letter, accept, busy = false;

  function setup() {
    env = document.getElementById("env");
    seal = document.getElementById("seal");
    letter = document.getElementById("letter");
    accept = document.getElementById("accept");
    seal.addEventListener("click", open);
    accept.addEventListener("click", acceptIt);
    document.addEventListener("oldnews:scene", function (e) {
      if (e.detail.name === "envelope") reset();
      if (e.detail.name === "letter" && e.detail.initial) letter.classList.remove("is-accepted");
    });
  }

  function reset() {
    busy = false;
    env.className = "env";
    letter.classList.remove("is-accepted");
    document.getElementById("env-hint").hidden = false;
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, NS.media.reducedMotion.matches ? 0 : ms); }); }

  function open() {
    if (busy) return;
    busy = true;
    document.getElementById("env-hint").hidden = true;
    env.classList.add("is-broken");
    wait(380).then(function () {
      env.classList.add("is-open");
      return wait(460);
    }).then(function () {
      env.classList.add("is-behind");                 // flap is past upright: letter can pass in front
      return wait(420);
    }).then(function () {
      env.classList.add("is-out");
      return wait(950);
    }).then(unfold);
  }

  // the small letter in the pocket becomes the full letter: FLIP from its rectangle
  function unfold() {
    var from = env.querySelector(".env__letter").getBoundingClientRect();
    NS.journey.go("letter");
    var to = letter.getBoundingClientRect();
    env.classList.add("is-gone");
    if (!NS.media.reducedMotion.matches) {
      var s = from.width / to.width;
      letter.animate([
        { transformOrigin: "0 0", transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + s + ")" },
        { transformOrigin: "0 0", transform: "none" }
      ], { duration: 820, easing: "cubic-bezier(.22, 1, .36, 1)" });
    }
    letter.scrollTop = 0;
    letter.focus({ preventScroll: true });
  }

  function acceptIt() {
    if (letter.classList.contains("is-accepted")) return;
    letter.classList.add("is-accepted");
    wait(1100).then(function () {
      NS.journey.go("briefing");
      NS.briefing.start(true);
    });
  }

  NS.envelope = { setup: setup, reset: reset };
})(window.OLDNEWS);
