// Boot: studio → materials → building (procedural or GLB) → surroundings → cutaway → director → UI → loop.
import * as THREE from "three";
import { config } from "./config.js";
import { createStage } from "./stage.js";
import { makeMaterials } from "./materials.js";
import { loadResidence, setOpacity } from "./model/source.js";
import { buildSurroundings } from "./model/surroundings.js";
import { Cutaway } from "./cutaway.js";
import { Director } from "./director.js";
import { UI } from "./ui.js";
import { applyVariant } from "./variant.js";

const status = document.getElementById("loading-status");
const say = (t) => { if (status) status.textContent = t; };

const params = new URLSearchParams(location.search);
if (["glb", "procedural", "slice"].includes(params.get("model"))) config.model.source = params.get("model");
const LABEL = { procedural: "Procedural", glb: "Blender v1", slice: "Blender slice" };
const NEXT = { procedural: "glb", glb: "slice", slice: "procedural" };

async function boot() {
  if (params.has("compare")) { const { runCompare } = await import("./compare.js"); return runCompare(); }
  try { await document.fonts.load("600 64px 'DM Sans'"); } catch (e) {}
  say("Setting up the studio…");
  const canvas = document.getElementById("stage");
  const stage = await createStage(canvas, config);

  say("Mixing concrete, cutting timber…");
  const M = makeMaterials(stage.renderer);

  say("Building the residence…");
  const model = await loadResidence(config, M, (k) => say(`Loading model… ${Math.round(k * 100)}%`));
  stage.scene.add(model.root);
  const surroundings = buildSurroundings(M, { v2: model.source === "slice" });
  stage.scene.add(surroundings);

  const variant = await applyVariant(stage, model, surroundings);
  const cutaway = new Cutaway(model.components, config);
  // pre-compile the transparent shader variants used while the façades fade, so the first opening doesn't stall
  for (const it of cutaway.items) setOpacity(it.p, 0.99);
  stage.renderer.compile(stage.scene, stage.camera);
  for (const it of cutaway.items) setOpacity(it.p, 1);
  const director = new Director(stage, config);
  // first frame: the overview station, framed for this window
  { const v = config.views.overview, t = new THREE.Vector3(...v.target); stage.camera.position.fromArray(v.position).sub(t).multiplyScalar(director.frameFactor()).add(t); director.applyLimits({ ...v.limits, maxDistance: v.limits.maxDistance * director.frameFactor() }); }
  const ui = new UI({ stage, director, cutaway, model, config });

  // ambient occlusion: on by default when it loads; the switch in the corner turns it off
  const aoBtn = document.getElementById("toggle-ao");
  let aoOn = config.quality.ambientOcclusion && await stage.enableAO(true);
  aoBtn.setAttribute("aria-pressed", aoOn ? "true" : "false");
  aoBtn.textContent = aoOn ? "Soft shadows: on" : "Soft shadows: off";
  aoBtn.addEventListener("click", async () => {
    aoOn = !aoOn && await stage.enableAO(true);
    if (!aoOn) await stage.enableAO(false);
    aoBtn.setAttribute("aria-pressed", aoOn ? "true" : "false");
    aoBtn.textContent = aoOn ? "Soft shadows: on" : "Soft shadows: off";
  });

  // compare models under the same camera and light: reload the same station with the other source
  const modelBtn = document.getElementById("toggle-model");
  modelBtn.textContent = "Model: " + LABEL[model.source];
  document.getElementById("model-info").textContent =
    LABEL[model.source] + ` · ${model.info.meshes} meshes · ${Math.round(model.info.triangles / 1000)}k tris` +
    (model.components.Elevator && model.components.Elevator.userData.car ? " · lift connected" : " · lift missing") +
    (model.info.fallback ? " · GLB failed (" + model.info.fallback.slice(0, 80) + "), showing procedural" : "");
  modelBtn.addEventListener("click", () => {
    const q = new URLSearchParams(location.search);
    q.set("model", NEXT[model.source]);
    const st = director.state === "cinema" ? "location" : director.state;
    q.set("view", st);
    if (director.location) q.set("loc", director.location); else q.delete("loc");
    location.search = q.toString();
  });
  document.getElementById("compare").addEventListener("click", () => { location.search = "?compare=1"; });
  const startView = params.get("view"), startLoc = params.get("loc");
  if (startView === "building" || startView === "cutaway") {
    director.stack = startView === "cutaway" ? [{ state: "overview" }, { state: "building" }] : [{ state: "overview" }];
    director.go(startView, null, { push: false });
  } else if (startView === "location" && config.locations.some((l) => l.id === startLoc)) {
    director.stack = [{ state: "overview" }, { state: "building" }, { state: "cutaway" }];
    director.go("location", startLoc, { push: false });
  }

  // small signs of life: the lift travels between floors, a HOP! shuttle passes by
  const car = model.components.Elevator && model.components.Elevator.userData.car;
  const shuttle = variant.shuttle;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let liftFrom = 0, liftTo = 3, liftT = 0, liftWait = 2;

  const bounds = new THREE.Box3(new THREE.Vector3(-42, 0, -30), new THREE.Vector3(42, 30, 30));
  const clock = new THREE.Clock();
  let frameNo = 0, dbg = null, fpsAcc = 60;
  if (/debug/.test(location.search + location.hash)) { dbg = document.createElement('pre'); dbg.style.cssText = 'position:fixed;left:8px;top:90px;z-index:50;font:11px monospace;background:#fff;padding:4px;margin:0'; document.body.appendChild(dbg); }
  document.body.classList.add("is-ready");

  stage.renderer.setAnimationLoop(() => {
    const dt = Math.min(0.25, clock.getDelta()), now = performance.now();
    fpsAcc = fpsAcc * 0.95 + (dt > 0 ? 1 / dt : 60) * 0.05;
    director.update(now);
    cutaway.update(dt);
    if (!director.flight) { stage.controls.update(); stage.controls.target.clamp(bounds.min, bounds.max); }

    if (!reduced && car && car.userData.levels) {
      const L = car.userData.levels;
      if (liftWait > 0) liftWait -= dt;
      else {
        liftT = Math.min(1, liftT + dt / (0.9 * Math.abs(liftTo - liftFrom) + 0.6));
        const e = liftT < 0.5 ? 2 * liftT * liftT : 1 - Math.pow(-2 * liftT + 2, 2) / 2;
        car.position.y = L[liftFrom] + (L[liftTo] - L[liftFrom]) * e;
        if (liftT >= 1) { liftFrom = liftTo; liftTo = (liftTo + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length; liftT = 0; liftWait = 2.5; }
      }
    }
    if (!reduced && shuttle) { shuttle.position.x += dt * 3.2; if (shuttle.position.x > 40) shuttle.position.x = -40; }

    ui.placeLabels();
    if (dbg && (frameNo++ % 15 === 0)) { const it = cutaway.items[0]; let m0 = null; it.p.traverse((o) => { if (o.isMesh && !m0) m0 = o; }); dbg.textContent = `fps=${fpsAcc.toFixed(0)} ${director.state} k=${cutaway.k.toFixed(2)}→${cutaway.target} items=${cutaway.items.length} p0=${it.p.name} z=${it.p.position.z.toFixed(2)} vis=${m0 && m0.visible} op=${m0 && m0.material.opacity.toFixed(2)} flight=${!!director.flight}`; }
    stage.render();
  });

  // handy for testing and for the GLB workflow
  window.OLDNEWS3D = { stage, model, director, cutaway, ui, config, THREE };
}

boot().catch((err) => {
  console.error(err);
  say("The model couldn’t be built in this browser: " + (err && err.message ? err.message : err));
  document.body.classList.add("is-error");
});
