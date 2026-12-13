// Where the model comes from — the only file that knows. Everything else asks for components by name.
//   procedural → js/model/residence.js builds it in code
//   glb        → a Blender export; nodes are found by the component names in config (or config.model.nameMap)
// Both return the same shape: { root, components: { Name: Object3D }, missing: [names] }.
import * as THREE from "three";
import { buildResidence } from "./residence.js";

export async function loadResidence(config, M, onProgress) {
  const names = config.components;
  let root, source = config.model.source, info = {};
  let extra = null;
  if (source !== "procedural") {
    try {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const t0 = performance.now();
      const gltf = await loadGltf(GLTFLoader, config.model.urls[source] || config.model.glbUrl, onProgress);
      // a Blender export arrives as Scene > IntegratedResidence > components
      root = gltf.scene.getObjectByName("IntegratedResidence") || gltf.scene;
      extra = gltf.scene.getObjectByName("Surroundings_Slice") || null;   // plaza assets that come with the slice
      if (extra) { extra.removeFromParent(); extra.traverse((o) => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } }); prepareGlbMaterials(extra); }
      if (root.parent) root.removeFromParent();
      root.name = "IntegratedResidence";
      root.traverse((o) => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
      prepareGlbMaterials(root);
      info.loadMs = Math.round(performance.now() - t0);
    } catch (err) {
      console.warn("[OLD NEWS 3D] GLB could not be loaded, falling back to the procedural model", err);
      info.fallback = String(err && err.message || err);
      source = "procedural";
    }
  }
  if (source === "procedural") root = buildResidence(M);

  const components = {}, missing = [];
  for (const n of names) {
    const node = root.getObjectByName(config.model.nameMap[n] || n);
    if (node) components[n] = node; else missing.push(n);
  }
  // panels that fade must not share materials with the rest of the building (GLB exports usually do)
  for (const n of Object.keys(config.cutaway)) {
    if (!components[n] || source === "procedural") continue;
    components[n].traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); });
  }
  if (source !== "procedural") {
    // runtime metadata the procedural model carries but a GLB does not: the lift car and interior lights
    const car = root.getObjectByName("Elevator_Car");
    if (car && components.Elevator) {
      car.userData.levels = config.elevatorLevels.slice();
      components.Elevator.userData.car = car;
    }
    for (const [comp, x, y, z, intensity, distance, color] of config.interiorLights) {
      if (!components[comp]) continue;
      const light = new THREE.PointLight(color, intensity * 1.8, distance * 1.25, 2);
      light.position.set(x, y, z);
      light.name = comp + "_Light";
      components[comp].add(light);
    }
  }
  if (missing.length) console.warn("[OLD NEWS 3D] components not found in model:", missing.join(", "));
  // remember where every component sits at rest, so the cutaway can always return exactly
  for (const n of Object.keys(components)) components[n].traverse((o) => { o.userData.rest = o.position.clone(); });
  let meshes = 0, tris = 0;
  root.traverse((o) => { if (o.isMesh) { meshes++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  Object.assign(info, { source, meshes, triangles: Math.round(tris), found: Object.keys(components).length });
  console.info("[OLD NEWS 3D] model", info, missing.length ? { missing } : "all components found");
  return { root, components, missing, source, info, extra };
}

// A .glb loads directly. The artifact host cannot serve .glb, so the same file also ships as glTF JSON with
// its buffer embedded; that is rebuilt into a GLB in memory here (no data: URL fetches, which a strict CSP blocks).
async function loadGltf(GLTFLoader, url, onProgress) {
  const loader = new GLTFLoader();
  if (!/\.json$/i.test(url)) return loader.loadAsync(url, (e) => onProgress && e.total && onProgress(e.loaded / e.total));
  const res = await fetch(url);
  if (!res.ok) throw new Error(`model file ${res.status}`);
  const json = await res.json();
  let bin = new Uint8Array(0);
  const uri = json.buffers && json.buffers[0] && json.buffers[0].uri;
  if (uri && uri.startsWith("data:")) {
    const raw = atob(uri.slice(uri.indexOf(",") + 1));
    bin = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
    delete json.buffers[0].uri;
  }
  const enc = new TextEncoder().encode(JSON.stringify(json));
  const jsonLen = Math.ceil(enc.length / 4) * 4, binLen = Math.ceil(bin.length / 4) * 4;
  const total = 12 + 8 + jsonLen + (bin.length ? 8 + binLen : 0);
  const out = new ArrayBuffer(total), dv = new DataView(out), u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jsonLen, true); dv.setUint32(16, 0x4e4f534a, true);
  u8.fill(0x20, 20, 20 + jsonLen); u8.set(enc, 20);
  if (bin.length) { const o = 20 + jsonLen; dv.setUint32(o, binLen, true); dv.setUint32(o + 4, 0x004e4942, true); u8.set(bin, o + 8); }
  if (onProgress) onProgress(1);
  return loader.parseAsync(out, url.replace(/[^/]*$/, ""));
}

// GLB materials from Blender: let glass stay see-through and lamps glow; everything else untouched
function prepareGlbMaterials(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    m.envMapIntensity = 0.7;
    if (/dark glass/i.test(m.name)) { m.transparent = true; m.opacity = 0.88; m.envMapIntensity = 1.4; o.castShadow = false; }
    else if (/glass/i.test(m.name)) { m.transparent = true; m.opacity = Math.min(m.opacity, 0.3); m.depthWrite = false; m.side = THREE.DoubleSide; m.envMapIntensity = 1.5; o.castShadow = false; }
    if (/contact shadow/i.test(m.name)) {   // pre-computed soft contact shadows (decals) — never cast or receive light shadows
      m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
      o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2;
    }
    if (/curtain/i.test(m.name)) { m.side = THREE.DoubleSide; }
    if (/lamp|glow|diffuser|washi|downlight|headlight|cross/i.test(m.name)) { o.castShadow = false; }
    for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap"]) if (m[k]) m[k].anisotropy = 8;
    if (m.normalMap) m.normalScale.set(0.8, 0.8);
    // baked AO arrives as vertex colours (COLOR_0): keep the contact shading, lift the floor of it slightly
    const col = o.geometry.attributes.color;
    if (col && !o.geometry.userData.aoSoftened) {
      for (let i = 0; i < col.count; i++) for (let c = 0; c < col.itemSize && c < 3; c++) col.setComponent(i, c, 0.22 + 0.78 * col.getComponent(i, c));
      col.needsUpdate = true; o.geometry.userData.aoSoftened = true;
    }
  });
}

// facades that open are made of panels; each panel needs its own material instance to fade independently
export function panelsOf(component) {
  const list = [];
  component.children.forEach((c) => list.push(c));
  return list.length ? list : [component];
}

export function setOpacity(object, k) {
  object.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (m.userData.baseOpacity === undefined) { m.userData.baseOpacity = m.opacity; m.userData.baseTransparent = m.transparent; }
      m.opacity = m.userData.baseOpacity * k;
      const t = m.userData.baseTransparent || k < 0.999;
      if (t !== m.transparent) { m.transparent = t; m.needsUpdate = true; }
      m.depthWrite = !t;
    }
    o.visible = k > 0.01;
    o.castShadow = k > 0.98 && !(o.material.userData.baseTransparent);
  });
}

export const vec = (a) => new THREE.Vector3(a[0], a[1], a[2]);
