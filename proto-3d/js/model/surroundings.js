// The model's setting: a timber base, stone-paved plaza, the street with a HOP! lane, restrained planting,
// lamp posts, figurines, and pale massing for the neighbours (context, as in an exhibition model).
import * as THREE from "three";
import { Builder, F, leafBall, person, roundedSlab } from "./kit.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { v2Materials, addV2Surroundings } from "./surroundings-v2.js";

export function buildSurroundings(M, { v2 = false } = {}) {
  const root = new THREE.Group();
  root.name = "Surroundings";

  // the model base: timber frame, then the paved ground
  const base = new Builder("ModelBase", M);
  // heights: roundedSlab adds a 0.03 bevel above and below, so a slab of thickness t spans y .. y + t + 0.06.
  // The paved ground's TOP is y = 0 (people, planters and the building stand on it); street layers sit above it
  // in 5–10 mm steps so nothing coincides (no z-fighting at exhibition-model viewing distances).
  base.add(roundedSlab(-46, -30, 44, 34, 1.6, 1.2), "baseWood", 0, -0.14 - 1.66 + 0.06, 0);   // frame top 6 cm proud of the paving
  base.add(roundedSlab(-45.4, -29.4, 43.4, 33.4, 0.08, 0.8), "stone", 0, -0.14, 0);              // paving top = 0.00
  root.add(base.build({ castShadow: false }));

  const g = new Builder("Plaza", M);
  // street. Measured stack (roundedSlab spans y .. y + t + 0.06, so the paving top is exactly 0.000):
  //   paving top 0.000 · asphalt 0.004–0.024 · lane line / dashes 0.026–0.034 · zebra 0.036–0.044 · kerbs 0–0.12
  // Every layer clears the one below by >= 2 mm and markings also use polygonOffset, so nothing z-fights.
  // The asphalt is matte and non-metallic: the old metallic material mirrored the bright studio light and read as paving.
  g.box("stoneEdge", -45.4, 0, 15.2, 88.8, 0.12, 0.3);
  g.box("stoneEdge", -45.4, 0, 23.7, 88.8, 0.12, 0.3);
  g.box("asphalt", -45.4, 0.004, 15.5, 88.8, 0.02, 8.2);
  g.box("markingLime", -45.4, 0.026, 16.0, 88.8, 0.008, 0.12);
  for (let x = -44; x < 43; x += 4) if (x + 2 < -3.4 || x > 3.6) g.box("marking", x, 0.026, 19.55, 2.0, 0.008, 0.12);
  for (let i = 0; i < 7; i++) g.box("marking", -3.0 + i * 0.9, 0.036, 15.6, 0.5, 0.008, 8.0);
  // tactile paving line toward the entrance (accessibility, quietly), on the paving
  g.box("tactile", 2.1, 0.002, 9.4, 0.3, 0.008, 5.8);
  // plaza planters: low, rounded, trimmed (the shrubs and benches are separate nodes so a model variant can replace them)
  const shrubs = new Builder("Shrubs", M), benches = new Builder("Benches", M);
  [[-28, 9, 7.5, 3.2], [-31.5, -6, 4.2, 10], [24, 11, 9, 3.4], [26, -4, 4, 9], [-6.5, 13, 6, 2], [9.5, 13, 6, 2]].forEach(([x, z, w, d], i) => {
    g.add(new RoundedBoxGeometry(w, 0.5, d, 3, 0.25), "concreteWarm", x, 0.25, z);
    g.add(new RoundedBoxGeometry(w - 0.3, 0.06, d - 0.3, 2, 0.12), "grass", x, 0.52, z);
    const n = Math.max(2, Math.round((w + d) / 2.2));
    for (let k = 0; k < n; k++) shrubs.add(leafBall(0.36, i * 11 + k), k % 2 ? "leaf" : "leafLight", x - w / 2 + 0.6 + (k / (n - 1 || 1)) * (w - 1.2), 0.82, z + (((k * 7) % 3) - 1) * d * 0.18);
  });
  // benches on the plaza
  F.bench(benches, -6.5, 0, 11.4, 3.0, 0, "wood"); F.bench(benches, 9.5, 0, 11.4, 3.0, 0, "wood");
  F.bench(benches, 24, 0, 9.0, 3.0, Math.PI, "wood");
  // lamp posts
  for (const [x, z] of [[-14, 13.8], [0, 13.8], [14, 13.8], [28, 13.8], [-30, 13.8]]) {
    g.cyl("metalDark", x, 0, z, 0.06, 0.08, 4.6, 8);
    g.rbox("metalDark", x, 4.6, z, 0.5, 0.1, 0.22, 0.03);
    g.cbox("glowWarm", x, 4.56, z, 0.42, 0.03, 0.16);
  }
  // a wayfinding pillar: bus, cycle, step-free (no words)
  g.rbox("metalDark", -12.5, 0, 12.6, 0.5, 2.4, 0.22, 0.05);
  [2.0, 1.55, 1.1].forEach((h, i) => g.cbox(i === 2 ? "accentBlue" : "white", -12.5, h, 12.72, 0.26, 0.26, 0.01));
  root.add(g.build(), shrubs.build(), benches.build());

  // trees: two cherries, a few deciduous trees, all with slim trunks and tree grates
  const t = new Builder("Trees", M);
  [[-22, 12.5, "blossom"], [18.5, 12.8, "blossom"], [-36, 4, "leaf"], [33, 2, "leafLight"], [-30, 13.2, "leaf"], [31, 13.2, "leafLight"], [-4, -16, "leaf"], [8, -15.5, "blossom"]].forEach(([x, z, m], i) => {
    t.cyl("metalDark", x, 0, z, 0.7, 0.7, 0.04, 20);
    t.cyl("bark", x, 0, z, 0.09, 0.14, 3.4, 8);
    t.add(new THREE.CylinderGeometry(0.03, 0.05, 1.4, 5), "bark", x + 0.3, 3.3, z, 0, 0, -0.6);
    t.add(leafBall(1.5, i * 3 + 1), m, x, 4.6, z);
    t.add(leafBall(1.1, i * 5 + 2), m, x + 0.9, 4.3, z + 0.5);
    t.add(leafBall(1.0, i * 7 + 3), m, x - 0.8, 4.9, z - 0.4);
  });
  root.add(t.build());

  // pedestrians: families, older people with a stick, someone pushing a pram — figurines, no faces
  const p = new Builder("Pedestrians", M);
  [[-8, 0, 10.5], [-7.2, 0, 10.6], [-7.6, 0, 11.4, true], [4.5, 0, 12.2], [5.2, 0, 12.0], [12, 0, 10.8], [16, 0, 12.5], [-16, 0, 11.5], [-19, 0, 13.4],
   [22, 0, 12.6], [-26, 0, 14.0], [27, 0, 8.6, true], [-1.6, 0, 10.4], [0.4, 0, 9.6], [-33, 0, 10], [35, 0, 12]].forEach(([x, y, z, s], i) => person(p, x, y, z, i, !!s));
  p.cyl("metal", 3.8, 0.55, 12.3, 0.02, 0.02, 0.6, 6);                                // a walking stick
  root.add(p.build());

  // neighbours as pale exhibition massing — rounded, layered, quiet
  const ctx = new Builder("ContextMassing", M);
  [[-40, -24, 26, 14, 16.5], [-6, -28, 20, 12, 19.8], [18, -26, 24, 14, 13.2], [33, -6, 9, 16, 9.9], [-44, -4, 7, 18, 9.9]].forEach(([x, z, w, d, h]) => {
    for (let y = 0; y < h; y += 3.3) ctx.add(roundedSlab(x, z, x + w, z + d, 3.0, 2.2), "white", 0, y, 0);
    for (let y = 3.3; y < h; y += 3.3) ctx.add(roundedSlab(x - 0.3, z - 0.3, x + w + 0.3, z + d + 0.3, 0.3, 2.4), "plaster", 0, y - 0.3, 0);
  });
  root.add(ctx.build());

  // a HOP! shuttle (moves along the street, see main.js)
  const hop = new Builder("HopShuttle", M);
  hop.rbox("white", 0, 0.3, 0, 4.6, 2.2, 2.1, 0.55);
  hop.rbox("accentLime", 0, 0.3, 0, 4.66, 0.75, 2.16, 0.3);
  hop.box("glass", -2.0, 1.2, 1.02, 4.0, 1.0, 0.05);
  hop.box("glass", -2.0, 1.2, -1.07, 4.0, 1.0, 0.05);
  hop.box("black", 2.28, 1.1, -0.8, 0.05, 1.1, 1.6);
  for (const x of [-1.5, 1.5]) for (const z of [-0.95, 0.95]) hop.add(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 16), "black", x, 0.36, z, 0, Math.PI / 2);
  const shuttle = hop.build();
  shuttle.position.set(-30, 0, 17.6);
  root.add(shuttle);
  root.userData.shuttle = shuttle;

  // a soft contact shadow under the building, for grounding
  const cs = document.createElement("canvas"); cs.width = cs.height = 256;
  const cx = cs.getContext("2d"), grd = cx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, "rgba(40,32,24,0.42)"); grd.addColorStop(0.55, "rgba(40,32,24,0.18)"); grd.addColorStop(1, "rgba(40,32,24,0)");
  cx.fillStyle = grd; cx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(64, 36), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(-2, 0.006, 0); shadow.renderOrder = 1;
  shadow.name = "ContactShadow";
  root.add(shadow);
  if (v2) {
    // v2 slice: replace only the assets that shape the composition; keep the base, planters and massing
    v2Materials(M);
    for (const n of ["Trees", "Pedestrians", "Benches", "HopShuttle"]) { const o = root.getObjectByName(n); if (o) o.removeFromParent(); }
    const asph = root.getObjectByName("Plaza_asphalt"); if (asph) asph.visible = false;
    root.userData.shuttle = addV2Surroundings(root, M);
  }
  return root;
}
