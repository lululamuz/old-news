/* The 3D city inside page 03. The scene loads only when the reader first reaches the city (it is large),
   sits under the Pocket Bar, writes Field Records through NS.store and hides the docked pass during encounters
   (city3d/js/bridge.js). Without WebGL — or if the city fails to build — the 2D city map stays, as before. */
(function (NS) {
  var wrap, frame, scene, loaded = false, failed = false, ready = false, pending = null;

  function webgl() {
    try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); }
    catch (e) { return false; }
  }
  function setup() {
    wrap = document.getElementById("city3d"); scene = document.querySelector(".scene--city");
    if (!wrap) return;
    frame = wrap.querySelector("iframe");
    if (!webgl() || /[?&]map=2d/.test(location.search)) { failed = true; return; }
    scene.classList.add("is-3d");
    wrap.hidden = false;
    document.addEventListener("oldnews:scene", function (e) { if (e.detail.name === "city") enter(); });

    // inside the map the wheel and trackpad zoom the city, so the page cannot scroll back up by itself:
    // this button (shown while the city is in view, hidden in cinematic moments) and PageUp take the reader back
    var up = document.getElementById("city3d-up");
    if (up) {
      up.addEventListener("click", back);
      document.addEventListener("oldnews:dock", function (e) {
        up.hidden = !(e.detail.show && NS.journey.scene() === "city");
      });
    }
    window.addEventListener("message", function (e) {
      if (e.source !== frame.contentWindow || !e.data) return;
      if (e.data.oldnews === "page-up") back();
      if (e.data.oldnews === "ready") { ready = true; flush(); document.dispatchEvent(new CustomEvent("oldnews:city-ready")); }
    });
    if (NS.journey.scene && NS.journey.scene() === "city") enter();
  }
  function enter() {
    if (failed) return;
    if (!loaded) { frame.src = frame.dataset.src; loaded = true; }
    setTimeout(function () { try { frame.focus({ preventScroll: true }); } catch (e) {} }, 400);
  }
  // back up to the end of the Editor's Note (its signature), just above this page
  function back() {
    var stage = NS.journey.stage();
    window.scrollTo({ top: Math.max(0, stage.offsetTop - window.innerHeight), behavior: NS.media.reducedMotion.matches ? "auto" : "smooth" });
  }

  // called from inside the city when it cannot be built: fall back to the 2D map
  function fail() {
    failed = true;
    if (scene) scene.classList.remove("is-3d");
    if (wrap) wrap.hidden = true;
  }
  // after a film: set the reader down at a place in the city (and mark the city encounter it fulfils)
  function arrive(a) { if (!a) return; pending = a; enter(); flush(); }
  function flush() {
    if (!pending || !ready || !frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ oldnews: "arrive", location: pending.location, completes: pending.completes || [] }, "*");
    pending = null;
    try { frame.focus({ preventScroll: true }); } catch (e) {}
  }
  // FILE YOUR REPORT (the Pocket): back to the city, where the Editor has a word before the ending
  var asking = false;
  function fileReport() {
    window.scrollTo({ top: NS.journey.stage().offsetTop, behavior: "auto" });
    if (NS.journey.go) NS.journey.go("city");
    enter(); asking = true; flushAsk();
  }
  function flushAsk() {
    if (!asking || !ready || !frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ oldnews: "file-report" }, "*"); asking = false;
    try { frame.focus({ preventScroll: true }); } catch (e) {}
  }
  document.addEventListener("oldnews:city-ready", flushAsk);
  NS.city3d = { setup: setup, failed: fail, frame: function () { return frame; }, arrive: arrive, fileReport: fileReport, ready: function () { return ready; } };
})(window.OLDNEWS);
