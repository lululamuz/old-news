// Scene differences between model variants, shared by the explorer and the comparison page.
// The "slice" model brings its own plaza assets (people, trees, benches, a HOP shuttle) and pavers;
// the procedural ones they replace are hidden, never deleted, so switching back is exact.
import * as THREE from "three";

const REPLACED = ["Trees", "Pedestrians", "Benches", "Shrubs", "HopShuttle"];

export async function applyVariant(stage, model, surroundings) {
  let shuttle = surroundings.userData.shuttle;
  if (!model.extra) return { shuttle };
  stage.scene.add(model.extra);
  for (const n of REPLACED) { const o = surroundings.getObjectByName(n); if (o) o.visible = false; }
  shuttle = model.extra.getObjectByName("HopShuttle_Slice") || null;
  // real paving (CC0, colour-normalised) on the model base, 2.4 m per texture repeat
  const ground = surroundings.getObjectByName("ModelBase_stone");
  if (ground) {
    const tl = new THREE.TextureLoader();
    const [map, nor, rough] = await Promise.all(["pavers_diff", "pavers_nor", "pavers_rough"].map((n) => tl.loadAsync(`assets/tex/${n}.jpg`).catch(() => null)));
    if (map) {
      for (const t of [map, nor, rough]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 2.4, 1 / 2.4); t.anisotropy = 8; }
      map.colorSpace = THREE.SRGBColorSpace;
      ground.material = new THREE.MeshStandardMaterial({ map, normalMap: nor || null, roughnessMap: rough || null, roughness: 1, metalness: 0 });
      if (nor) ground.material.normalScale.set(0.6, 0.6);
    }
  }
  return { shuttle };
}
