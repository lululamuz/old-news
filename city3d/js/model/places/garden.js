// Community Garden — shared beds between a kindergarten (west) and a residential care home (east).
// Outdoors: no cutaway; the camera simply goes there. Local coordinates, the avenue side at +z.
import * as THREE from "three";
import { Builder, F, leafBall, roundedSlab } from "../kit.js";
import { figure, dogWalker } from "../surroundings-v2.js";
import { windowBand, plate } from "./common.js";
import { glassSkin, crossRoof } from "../city/homes.js";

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

  // ---- kindergarten (west): a soft, rounded building: a ground floor with big round corners, three barrel
  // vaults on top in candy colours with half-moon windows, a round tower with a dome, arched windows, a round door
  const k = new Builder("Kindergarten", M);
  k.slab("facOchre", -46, -18, -22, 8, 3.6, 3.6, 5);
  k.slab("kgCream", -46.4, -18.4, -21.6, 8.4, 3.9, 0.3, 5.4);
  const vaultMats = ["facRose", "kgCream", "kgMint"], VR = 3.9;
  [-42, -34, -26].forEach((vx, i) => {
    const vault = new THREE.CylinderGeometry(VR, VR, 24, 32, 1, false, Math.PI / 2, Math.PI);
    k.add(vault, vaultMats[i], vx, 3.9, -5, 0, Math.PI / 2, 0);
    for (const [fzz, ry] of [[7.04, 0], [-17.04, Math.PI]]) {
      k.add(new THREE.CircleGeometry(VR - 0.5, 28, 0, Math.PI), i === 1 ? "winWarm" : "winDay", vx, 3.9, fzz, ry);   // half-moon window
      for (const a of [-0.8, 0, 0.8]) k.add(new THREE.BoxGeometry(0.09, VR - 0.5, 0.06), "timber", vx + Math.sin(a) * (VR - 0.5) / 2 * (ry ? -1 : 1), 3.9 + Math.cos(a) * (VR - 0.5) / 2, fzz + (ry ? -0.03 : 0.03), ry, 0, ry ? a : -a);
    }
  });
  // arched windows: on the playground front and on the garden side
  const arch = (x, z, ry, lit) => {
    const dx = Math.cos(ry), dz = -Math.sin(ry);
    k.add(new THREE.BoxGeometry(1.6, 1.5, 0.05), lit ? "winWarm" : "winDay", x, 1.35, z, ry);
    k.add(new THREE.CircleGeometry(0.8, 18, 0, Math.PI), lit ? "winWarm" : "winDay", x, 2.1, z + 0.001, ry);
    k.add(new THREE.BoxGeometry(1.8, 0.12, 0.2), "kgCream", x, 0.55, z, ry);   // a little sill
  };
  for (const x of [-41, -38, -30, -27]) arch(x, 8.03, 0, x === -38 || x === -27);
  for (const z of [-11, -7, -3, 1]) arch(-21.97, z, Math.PI / 2, z === -7);
  // the round front door under a half-moon canopy
  k.box("doorYellow", -34.9, 0, 7.98, 1.8, 2.0, 0.06); k.add(new THREE.CircleGeometry(0.9, 18, 0, Math.PI), "doorYellow", -34, 2.0, 8.02);
  k.add(new THREE.CylinderGeometry(2.0, 2.0, 0.16, 28, 1, false, -Math.PI / 2, Math.PI), "playYellow", -34, 3.1, 8.02);
  // a round tower with a dome and porthole windows
  k.cyl("kgLilac", -24.6, 0, -15.4, 2.6, 2.6, 9.2, 32);
  k.add(new THREE.SphereGeometry(2.8, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), "facRose", -24.6, 9.2, -15.4);
  k.cyl("kgCream", -24.6, 9.0, -15.4, 2.85, 2.85, 0.25, 32);
  for (const [y, a] of [[5.2, 0.6], [7.2, 1.4], [5.2, 2.2]]) k.add(new THREE.CircleGeometry(0.55, 18), "winWarm", -24.6 + Math.sin(a) * 2.62, y, -15.4 + Math.cos(a) * 2.62, a);

  // ---- the playground in front: soft rubber ground, a path with hopscotch, swings, a slide tower,
  // a climbing dome, a round sandpit with a parasol, a seesaw, spring riders, a bench and a tree
  k.add(roundedSlab(-45.6, 8.9, -22.4, 16.3, 0.06, 2.2), "rubber", 0, 0, 0);
  k.cyl("rubberMint", -29.5, 0, 11.9, 2.4, 2.4, 0.1, 36);
  k.box("concretePale", -35, 0, 8, 2, 0.11, 8.7);
  ["playYellow", "playRed", "playBlue", "playGreen", "playYellow"].forEach((m, i) => k.box(m, -34.35, 0.11, 10 + i * 0.8, 0.7, 0.01, 0.7));
  // swings: two A-frames and a top bar
  for (const x of [-44.9, -41.1]) for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.12, 2.7, 0.12), "playRed", x, 1.28, 11.5 + s * 0.45, 0, s * 0.33, 0);
  k.box("playRed", -45, 2.5, 11.44, 4, 0.12, 0.12);
  for (const [x, m] of [[-43.9, "kgLilac"], [-42.1, "playYellow"]]) {
    for (const dx of [-0.28, 0.28]) k.box("rope", x + dx, 0.6, 11.48, 0.03, 1.9, 0.03);
    k.rbox(m, x, 0.52, 11.5, 0.66, 0.07, 0.3, 0.03);
  }
  // slide tower: posts, a deck, a pointed red roof, steps at the back, a blue slide to the front
  for (const [x, z] of [[-39.8, 9.7], [-38.2, 9.7], [-39.8, 11.3], [-38.2, 11.3]]) k.box("playYellow", x - 0.06, 0, z - 0.06, 0.12, 2.7, 0.12);
  k.box("timber", -39.9, 1.45, 9.6, 1.8, 0.12, 1.8);
  k.add(new THREE.ConeGeometry(1.35, 1.1, 4), "playRed", -39, 3.25, 10.5, Math.PI / 4);
  for (let i = 0; i < 4; i++) k.box("timber", -39.6, 0, 9.55 - (i + 1) * 0.42, 1.2, 1.45 - i * 0.36, 0.42);
  k.add(new THREE.BoxGeometry(0.8, 0.06, 3.1), "playBlue", -39, 0.84, 12.7, 0, 0.48, 0);
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.06, 0.22, 3.1), "playBlue", -39 + s * 0.4, 0.95, 12.7, 0, 0.48, 0);
  // seesaw
  k.cyl("playYellow", -42.5, 0, 15, 0.18, 0.25, 0.45, 12);
  k.add(new THREE.BoxGeometry(3.4, 0.08, 0.32), "kgMint", -42.5, 0.5, 15, 0, 0, 0.16);
  for (const s of [-1, 1]) k.box("playRed", -42.5 + s * 1.35 - 0.03, 0.5 + s * 0.2, 14.98, 0.06, 0.4, 0.06);
  // climbing dome: three arches and a ring
  ["playRed", "playYellow", "playBlue"].forEach((m, i) => k.add(new THREE.TorusGeometry(1.7, 0.055, 6, 36, Math.PI), m, -29.5, 0.08, 11.9, i * Math.PI / 3));
  k.add(new THREE.TorusGeometry(1.36, 0.05, 6, 36), "playGreen", -29.5, 1.1, 11.9, 0, Math.PI / 2, 0);
  // round sandpit with a parasol and buckets
  k.cyl("timber", -25.6, 0, 13.5, 2.2, 2.2, 0.36, 36); k.cyl("sand", -25.6, 0, 13.5, 1.95, 1.95, 0.38, 36);
  k.cyl("metalDark", -24.4, 0, 12.6, 0.04, 0.04, 2.7, 6); k.add(new THREE.ConeGeometry(1.7, 0.55, 10), "playRed", -24.4, 2.9, 12.6);
  k.cyl("playBlue", -27.2, 0.38, 13.0, 0.16, 0.12, 0.22, 10); k.cyl("playYellow", -25.1, 0.38, 14.6, 0.14, 0.11, 0.2, 10);
  // spring riders
  [[-31.4, 15.3, "kgMint"], [-29.2, 15.5, "playYellow"]].forEach(([x, z, m]) => {
    k.cyl("metalDark", x, 0.08, z, 0.07, 0.07, 0.42, 8);
    k.add(new THREE.SphereGeometry(0.34, 14, 10).scale(1.3, 0.9, 0.9), m, x, 0.74, z);
    k.sphere(m, x + 0.42, 1.0, z, 0.22, 12);
  });
  F.bench(k, -23.3, 0.06, 10.6, 2.0, -Math.PI / 2, "timber");
  k.cyl("barkV2", -23.6, 0, 15.2, 0.08, 0.12, 2.3, 8); k.add(leafBall(1.0, 7, 1), "leafV2", -23.6, 3.0, 15.2);
  // a low picket fence round the front, with a gate on the path
  for (let i = 0; i < 12; i++) if (i !== 5 && i !== 6) k.box("timber", -46 + i * 2, 0, 16.6, 1.6, 0.9, 0.08);
  for (let z = 9.2; z < 16.4; z += 2) for (const x of [-46.1, -21.98]) k.box("timber", x, 0, z, 0.08, 0.9, 1.6);
  for (const x of [-35.3, -32.9]) k.cyl("playYellow", x, 0, 16.64, 0.12, 0.12, 1.2, 10);
  plate(root, "child", -37.2, 2.6, 8.06, 0.7, 0, "#c8892a");
  // ---- residential care (east): three floors glazed all round, thin white floor plates, a garden terrace on the
  // garden side, and a big glazed "+" in the middle of the roof
  const c = new Builder("CareHome", M), rr = (() => { let t = 41; return () => ((t = (t * 16807) % 2147483647) / 2147483647); })();
  c.slab("stoneBase", 29.6, -26.4, 50.4, 22.4, 0.3, 0.3, 1.8);
  c.slab("concretePale", 30.4, -25.6, 49.6, 21.6, 0.35, 0.05, 1.2);
  for (const [x, z, w, d] of [[37, -6, 6, 5], [37, 8, 6, 4]]) c.box("frost", x, 0.35, z, w, 10.2, d);   // lift and stair cores, frosted
  for (let f = 0; f < 3; f++) {
    const y = 0.35 + f * 3.5;
    glassSkin(c, 30, -26, 50, 22, 1.4, y, 3.28, rr);
    if (f < 2) c.slab("white", 29.4, -26.6, 50.6, 22.6, y + 3.5, 0.22, 2.0);
    for (let k = 0; k < 4; k++) { F.table(c, 34 + (k % 2) * 10, y, -20 + k * 11, 2.2, 1.0, 0, "timber", "alu"); }
  }
  crossRoof(c, 30, -26, 50, 22, 1.4, 0.35 + 3 * 3.5 - 0.22, 0.6, "white");
  c.slab("timber", 26, -10, 30, 6, 0.25, 0.25, 0.3);                                                       // the garden terrace
  for (let f = 1; f < 3; f++) { c.box("glassRail", 29.2, f * 3.5 + 0.35, -22, 0.04, 1.0, 40); c.box("alu", 29.15, f * 3.5 + 1.35, -22, 0.08, 0.05, 40); }
  plate(root, "cross", 29.3, 2.8, 10, 0.9, -Math.PI / 2, "#2f6fbe");

  // ---- people: gardeners of all ages, children from next door, a care-home resident on the terrace
  const P = [
    [-13, 0, -19.8, Math.PI, "older", false], [-8.6, 0, -13.3, Math.PI, "older", false], [-4, 0, -19.8, Math.PI, "child", false], [-3, 0, -19.6, Math.PI, "adult", false],
    [10, 0, -13.3, Math.PI, "older", false], [14.6, 0, -6.8, Math.PI, "adult", false], [18.6, 0, -19.8, Math.PI, "older", false], [15, 0, 9.6, 0, "older", true],
    [17.4, 0, 9.6, 0, "adult", true], [16, 0, 11.4, Math.PI, "older", true], [-11, 0.35, 9.4, 0, "older", false], [-29.4, 0.1, 14.3, 0.4, "child", false], [-39, 1.57, 10.5, 0, "child", false], [-34.3, 0.11, 12.4, 0, "child", false], [-24.6, 0.38, 13.9, -2.4, "child", false], [-23.3, 0.06, 10.6, -Math.PI / 2, "older", true],
    [-26.5, 0.38, 14.6, 2.2, "child", false], [27.6, 0.25, -2, -Math.PI / 2, "older", true], [27.4, 0.25, 2, -Math.PI / 2, "older", false], [-2, 0, -4, Math.PI, "older", true]
  ];
  P.forEach(([x, y, z, ry, age, seated], i) => figure(b, x, y, z, ry, { age, seated, seed: 900 + i }));
  dogWalker(b, 4.6, 19, Math.PI, 7, 0.02);   // along the gravel path
  root.add(b.build(), k.build(), c.build());
  return {
    root, panels: [], interior: null,
    lights: [],
    views: { focus: { position: [20, 34, 56], target: [0, 0.5, -2] } }
  };
}
