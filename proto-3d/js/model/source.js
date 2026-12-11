// Where the model comes from — the only file that knows. Everything else asks for components by name.
//   procedural → js/model/residence.js builds it in code
//   glb        → a Blender export; nodes are found by the component names in config (or config.model.nameMap)
// Both return the same shape: { root, components: { Name: Object3D }, missing: [names] }.
import * as THREE from "three";
import { buildResidence } from "./residence.js";

export async function loadResidence(config, M, onProgress) {
  const names = config.components;
  let root;
  if (config.model.source === "glb") {
    const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
    const gltf = await new GLTFLoader().loadAsync(config.model.glbUrl, (e) => onProgress && e.total && onProgress(e.loaded / e.total));
    root = gltf.scene;
    root.name = "IntegratedResidence";
    root.traverse((o) => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
    prepareGlbMaterials(root);
  } else {
    root = buildResidence(M);
  }

  const components = {}, missing = [];
  for (const n of names) {
    const node = root.getObjectByName(config.model.nameMap[n] || n);
    if (node) components[n] = node; else missing.push(n);
  }
  // panels that fade must not share materials with the rest of the building (GLB exports usually do)
  for (const n of Object.keys(config.cutaway)) {
    if (!components[n] || config.model.source !== "glb") continue;
    components[n].traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); });
  }
  if (missing.length) console.warn("[OLD NEWS 3D] components not found in model:", missing.join(", "));
  // remember where every component sits at rest, so the cutaway can always return exactly
  for (const n of Object.keys(components)) components[n].traverse((o) => { o.userData.rest = o.position.clone(); });
  return { root, components, missing };
}

// GLB materials from Blender: let glass stay see-through and lamps glow; everything else untouched
function prepareGlbMaterials(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (/glass/i.test(m.name)) { m.transparent = true; m.opacity = Math.min(m.opacity, 0.3); m.depthWrite = false; }
    if (/lamp|glow|light/i.test(m.name) && m.emissive) m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.5);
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
