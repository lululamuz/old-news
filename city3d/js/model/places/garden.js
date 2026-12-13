// Community Garden — shared beds between a kindergarten (west) and a residential care home (east).
// Outdoors: no cutaway; the camera simply goes there. Local coordinates, the avenue side at +z.
import * as THREE from "three";
import { Builder, F, leafBall } from "../kit.js";
import { figure } from "../surroundings-v2.js";
import { windowBand, plate } from "./common.js";

export function build(M) {
  const root = new THREE.Group(); root.name = "CommunityGarden";
  const b = new Builder("Garden", M);
  // ground: gravel paths in a simple cross, low timber edging, a gate on each side
  b.box("grass", -18, 0.005, -26, 46, 0.01, 52);
  b.box("gravel", -18, 0.012, -2, 46, 0.012, 3.2); b.box("gravel", 3, 0.012, -26, 3.2, 0.012, 52);
  for (const z of [-26.2, 25.8]) for (let x = -18; x < 28; x += 2.4) b.box("timber", x, 0, z, 2.2, 0.5, 0.08);
  // raised beds: two heights (sit / stand, wheelchair reach), soil and crops
  const beds = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) beds.push([-15 + i * 4.4, -22 + j * 6.5, j === 1 ? 0.9 : 0.5]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) beds.push([9 + i * 4.4, -22 + j * 6.5, j === 0 ? 0.9 : 0.5]);
  beds.forEach(([x, z, h], k) => {
    b.box("timber", x, 0, z, 3.4, h, 1.4); b.box("soilBed", x + 0.08, h, z + 0.08, 3.24, 0.03, 1.24);
    for (let c = 0; c < 4; c++) b.add(leafBall(0.22 + (c % 2) * 0.08, k * 7 + c, 1), c % 2 ? "crop" : "cropDark", x + 0.5 + c * 0.75, h + 0.18, z + 0.7);
  });
  // glasshouse
  const gx = -14, gz = 6;
  b.box("concretePale", gx, 0, gz, 8, 0.35, 5);
  b.box("glass", gx, 0.35, gz, 8, 2.2, 0.04); b.box("glass", gx, 0.35, gz + 4.96, 8, 2.2, 0.04);
  b.box("glass", gx, 0.35, gz, 0.04, 2.2, 5); b.box("glass", gx + 7.96, 0.35, gz, 0.04, 2.2, 5);
  b.add(new THREE.BoxGeometry(8, 0.04, 2.9), "glass", gx + 4, 3.15, gz + 1.2, 0, 0.55, 0);
  b.add(new THREE.BoxGeometry(8, 0.04, 2.9), "glass", gx + 4, 3.15, gz + 3.8, 0, -0.55, 0);
  for (let i = 0; i <= 4; i++) b.box("alu", gx + i * 2 - 0.03, 0.35, gz - 0.02, 0.06, 2.2, 5.04);
  F.table(b, gx + 4, 0.35, gz + 2.5, 6, 1.2, 0, "timber", "alu", 0.9);
  for (let c = 0; c < 6; c++) b.cyl("clay", gx + 1.5 + c, 1.27, gz + 2.5, 0.12, 0.09, 0.18, 10);
  // pergola with a long table under it
  const px = 12, pz = 8;
  for (const [x, z] of [[0, 0], [9, 0], [0, 5], [9, 5]]) b.box("timber", px + x, 0, pz + z, 0.16, 2.7, 0.16);
  for (let k = 0; k < 10; k++) b.box("timber", px - 0.4, 2.7, pz - 0.3 + k * 0.6, 10, 0.08, 0.1);
  F.table(b, px + 4.6, 0, pz + 2.5, 6.5, 1.0, 0, "timber", "timberDark");
  F.bench(b, px + 4.6, 0, pz + 1.6, 6, 0, "timber"); F.bench(b, px + 4.6, 0, pz + 3.4, 6, 0, "timber");
  for (let k = 0; k < 5; k++) b.cyl("ceramic", px + 2 + k * 1.3, 0.76, pz + 2.5, 0.12, 0.1, 0.1, 12);
  // shed, water, compost, a few fruit trees
  b.box("timberDark", 22, 0, 18, 4, 2.4, 3); b.add(new THREE.BoxGeometry(4.4, 0.1, 3.6), "roofGrey", 24, 2.55, 19.5, 0, 0, 0.12);
  b.cyl("accentBlue", 20.8, 0, 19, 0.4, 0.4, 1.0, 16);
  for (let k = 0; k < 3; k++) b.box("timber", -16 + k * 1.6, 0, 20, 1.4, 0.9, 1.2);
  for (const [x, z] of [[-6, 16], [0, 21], [16, -12]]) {
    b.cyl("barkV2", x, 0, z, 0.08, 0.12, 2.2, 8);
    b.add(leafBall(1.1, x + z, 1), "leafV2", x, 2.9, z); b.add(leafBall(0.8, x - z, 1), "leafV2b", x + 0.6, 2.6, z + 0.4);
  }
  for (const [x, z] of [[-2, -4.6], [10, -4.6]]) F.bench(b, x, 0, z, 2.4, 0, "timber");

  // ---- kindergarten (west): two floors, low windows, a fenced playground on the garden side
  const k = new Builder("Kindergarten", M);
  k.slab("facOchre", -46, -18, -22, 8, 3.6, 3.6, 1.2); k.slab("facRose", -46, -18, -22, 8, 7.0, 3.2, 1.2);   // kindergarten: ochre and rose
  k.slab("grass", -46.4, -18.4, -21.6, 8.4, 7.4, 0.4, 1.4);
  windowBand(k, -45, -23, 0.6, 2.2, 8.02, { seed: 61, lit: 0.4, frame: "timber" });
  windowBand(k, -45, -23, 4.2, 2.0, 8.02, { seed: 62, lit: 0.4, frame: "timber" });
  windowBand(k, -17, 7, 0.6, 2.2, -21.98, { face: "x", seed: 63, lit: 0.4, frame: "timber" });
  k.box("playYellow", -36, 0, 8, 4, 0.12, 2.4);
  k.box("sand", -30, 0, 12, 5, 0.12, 4); k.box("timber", -30.2, 0, 11.8, 5.4, 0.3, 0.2);
  k.add(new THREE.BoxGeometry(0.7, 0.06, 3.2), "playRed", -40, 0.9, 13, 0, 0, 0.5); k.box("playBlue", -41.6, 0, 12.4, 1.2, 1.7, 1.2);
  for (const x of [-35.5, -33]) { k.box("metalDark", x, 0, 13, 0.06, 2.2, 0.06); } k.box("metalDark", -35.5, 2.2, 13, 2.6, 0.06, 0.06);
  for (let i = 0; i < 12; i++) k.box("timber", -46 + i * 2, 0, 16.6, 1.6, 1.0, 0.08);
  plate(root, "child", -34, 3.0, 8.06, 0.8, 0, "#c8892a");
  // ---- residential care home (east): three floors, a terrace that opens onto the garden path
  const c = new Builder("CareHome", M);
  for (let f = 0; f < 3; f++) c.slab(f === 0 ? "stoneBase" : "facSage", 30, -26, 50, 22, f * 3.4 + 3.4, 3.4, 1.4);   // care home: sage
  c.slab("roofDeck", 29.6, -26.4, 50.4, 22.4, 10.6, 0.4, 1.6);
  for (let f = 0; f < 3; f++) windowBand(c, -24, 20, 0.7 + f * 3.4, 2.2, 29.98, { face: "x", seed: 70 + f, lit: 0.55 });
  c.slab("timber", 26, -10, 30, 6, 0.25, 0.25, 0.3);
  for (let f = 1; f < 3; f++) { c.box("glassRail", 29.6, f * 3.4, -22, 0.04, 1.0, 40); c.box("alu", 29.55, f * 3.4 + 1.0, -22, 0.08, 0.05, 40); }
  plate(root, "cross", 29.9, 2.6, 10, 0.8, -Math.PI / 2, "#2f6fbe");

  // ---- people: gardeners of all ages, children from next door, a care-home resident on the terrace
  const P = [
    [-13, 0, -20.6, Math.PI, "older", false], [-8.6, 0, -14.1, Math.PI, "older", false], [-4, 0, -20.6, Math.PI, "child", false], [-3, 0, -19.6, Math.PI, "adult", false],
    [10, 0, -14.1, Math.PI, "older", false], [14.6, 0, -7.6, Math.PI, "adult", false], [18.6, 0, -20.6, Math.PI, "older", false], [15, 0, 9.6, 0, "older", true],
    [17.4, 0, 9.6, 0, "adult", true], [16, 0, 11.4, Math.PI, "older", true], [-11, 0.35, 9.4, 0, "older", false], [-30, 0.12, 13.6, 0.6, "child", false],
    [-28.6, 0.12, 14.6, 2.2, "child", false], [27.6, 0.25, -2, -Math.PI / 2, "older", true], [27.4, 0.25, 2, -Math.PI / 2, "older", false], [-2, 0, -4, Math.PI, "older", true]
  ];
  P.forEach(([x, y, z, ry, age, seated], i) => figure(b, x, y, z, ry, { age, seated, seed: 900 + i }));
  root.add(b.build(), k.build(), c.build());
  return {
    root, panels: [], interior: null,
    lights: [],
    views: { focus: { position: [20, 34, 56], target: [0, 0.5, -2] } }
  };
}
