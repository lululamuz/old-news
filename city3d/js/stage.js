// The studio: renderer, camera, controls, lighting, environment and post-processing.
// Lighting is tuned for an exhibition model at dusk: a soft low key light with real shadows,
// warm interiors that glow from inside, a neutral studio environment for gentle reflections.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export async function createStage(canvas, config) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, config.quality.maxPixelRatio));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf1f65b);
  scene.fog = new THREE.Fog(0xe2e0da, 520, 1150);

  // a neutral studio environment for reflections in glass and metal
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const v = config.views.overview;
  const camera = new THREE.PerspectiveCamera(v.fov, canvas.clientWidth / canvas.clientHeight, 0.5, 1600);
  camera.position.fromArray(v.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.fromArray(v.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = true;
  controls.zoomSpeed = 0.8;
  controls.rotateSpeed = 0.55;
  controls.panSpeed = 0.7;
  controls.update();

  // light: a sky/ground fill, a warm low sun with soft shadows, a cool fill from the other side
  const hemi = new THREE.HemisphereLight(0xfff0dc, 0x7a6c5a, 0.75);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd6a8, 2.9);
  sun.position.set(-48, 62, 54);
  sun.castShadow = true;
  sun.shadow.mapSize.set(config.quality.shadowMapSize, config.quality.shadowMapSize);
  const sc = sun.shadow.camera;
  const E = config.quality.shadowExtent || 60;
  sc.left = -E; sc.right = E; sc.top = E; sc.bottom = -E; sc.near = 10; sc.far = 600;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 4;
  sun.target.position.set(0, 0, 0);
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xd9e4ff, 0.45);
  fill.position.set(60, 30, -20);
  scene.add(fill);

  // post: ambient occlusion pass if available (falls back to direct rendering, never breaks the page)
  let composer = null, ao = null;
  async function enableAO(on) {
    if (!on) { composer = null; return false; }
    try {
      const [{ EffectComposer }, { RenderPass }, { GTAOPass }, { OutputPass }] = await Promise.all([
        import("three/addons/postprocessing/EffectComposer.js"),
        import("three/addons/postprocessing/RenderPass.js"),
        import("three/addons/postprocessing/GTAOPass.js"),
        import("three/addons/postprocessing/OutputPass.js")
      ]);
      const size = renderer.getDrawingBufferSize(new THREE.Vector2());
      const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
      const c = new EffectComposer(renderer, rt);
      c.addPass(new RenderPass(scene, camera));
      ao = new GTAOPass(scene, camera, size.x, size.y);
      if (ao.updateGtaoMaterial) ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.2, scale: 1.1, samples: 12 });
      if (ao.updatePdMaterial) ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
      ao.blendIntensity = 0.85;
      c.addPass(ao);
      c.addPass(new OutputPass());
      c.setSize(canvas.clientWidth, canvas.clientHeight);
      composer = c;
      return true;
    } catch (err) {
      console.warn("[OLD NEWS 3D] ambient occlusion unavailable, rendering without it", err);
      composer = null;
      return false;
    }
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (composer) composer.setSize(w, h);
  }
  window.addEventListener("resize", resize);

  function render() { if (composer) composer.render(); else renderer.render(scene, camera); }

  return { renderer, scene, camera, controls, sun, hemi, enableAO, render, resize };
}
