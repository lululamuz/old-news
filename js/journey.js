/* Page 03 scene controller: envelope → letter → briefing → pass → go → city ⇄ interview.
   - go(name) cross-fades scenes and tells everyone (event: oldnews:scene).
   - Cinematic scenes hide the docked press pass; exploration scenes show it.
   - Test any scene directly with a hash: #envelope, #letter, #briefing, #pass, #go, #city. */
(function (NS) {
  var SCENES = ["envelope", "letter", "briefing", "pass", "go", "city", "interview"];
  var CINEMATIC = { envelope: 1, letter: 1, briefing: 1, pass: 1, go: 1, interview: 1 };
  var stage, current = null, inView = false;

  function setup() {
    stage = document.getElementById("page-03");
    new IntersectionObserver(function (en) {
      inView = en[0].intersectionRatio > 0.5;
      announce();
    }, { threshold: [0, 0.5, 1] }).observe(stage);

    var start = NS.store.identity().issued ? "city" : "envelope";
    var fromHash = location.hash.slice(1);
    if (SCENES.indexOf(fromHash) > -1 && fromHash !== "interview") {
      start = fromHash;
      requestAnimationFrame(function () {
        document.documentElement.style.scrollBehavior = "auto";
        window.scrollTo(0, stage.offsetTop);
        document.documentElement.style.scrollBehavior = "";
      });
    }
    go(start, true);
    window.addEventListener("hashchange", function () {
      var h = location.hash.slice(1);
      if (SCENES.indexOf(h) > -1 && h !== "interview") { window.scrollTo(0, stage.offsetTop); go(h); }
    });
  }

  function go(name, initial) {
    if (name === current) return;
    var prev = current;
    current = name;
    stage.dataset.scene = name;
    Array.prototype.forEach.call(stage.querySelectorAll(".scene"), function (s) {
      var on = s.dataset.sceneName === name;
      s.classList.toggle("is-on", on);
      s.toggleAttribute("inert", !on);
    });
    document.dispatchEvent(new CustomEvent("oldnews:scene", { detail: { name: name, prev: prev, initial: !!initial } }));
    announce();
  }

  // the docked pass shows only while the reader is on this page and not in a cinematic moment
  function announce() {
    document.dispatchEvent(new CustomEvent("oldnews:dock", { detail: { show: inView && !CINEMATIC[current] } }));
  }

  NS.journey = {
    setup: setup,
    go: go,
    scene: function () { return current; },
    stage: function () { return stage; },
    setCinematic: function (name, on) { if (on) CINEMATIC[name] = 1; else delete CINEMATIC[name]; announce(); }
  };
})(window.OLDNEWS);
