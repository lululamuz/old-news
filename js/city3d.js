/* The 3D city inside page 03. The scene loads only when the reader first reaches the city (it is large),
   sits under the Pocket Bar, writes Field Records through NS.store and hides the docked pass during encounters
   (city3d/js/bridge.js). Without WebGL — or if the city fails to build — the 2D city map stays, as before. */
(function (NS) {
  var wrap, frame, scene, loaded = false, failed = false;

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
    if (NS.journey.scene && NS.journey.scene() === "city") enter();
  }
  function enter() {
    if (failed) return;
    if (!loaded) { frame.src = frame.dataset.src; loaded = true; }
    setTimeout(function () { try { frame.focus({ preventScroll: true }); } catch (e) {} }, 400);
  }
  // called from inside the city when it cannot be built: fall back to the 2D map
  function fail() {
    failed = true;
    if (scene) scene.classList.remove("is-3d");
    if (wrap) wrap.hidden = true;
  }
  NS.city3d = { setup: setup, failed: fail, frame: function () { return frame; } };
})(window.OLDNEWS);
