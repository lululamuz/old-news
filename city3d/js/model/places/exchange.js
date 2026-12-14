// Exchange Hub — the first floor of a neighbourhood shopping centre. Local coordinates: the street front faces +z.
// Shell 64 × 56 m, three floors around a skylit atrium. The front curtain wall opens in the cutaway.
import * as THREE from "three";
import { Builder, F } from "../kit.js";
import { figure, wheelchairUser } from "../surroundings-v2.js";
import { windowBand, panel } from "./common.js";

const L = [0, 4.4, 8.8, 13.2];
const X0 = -32, X1 = 32, Z0 = -28, Z1 = 28;

export function build(M) {
  const root = new THREE.Group(); root.name = "ExchangeHub";
  const s = new Builder("Exchange_Shell", M);
  // floors with soft edges, atrium void in the middle of the upper floors
  s.slab("stoneBase", X0 - 1, Z0 - 1, X1 + 1, Z1 + 1, 0.15, 0.15, 1.5);
  for (const y of [L[1], L[2]]) {
    s.box("concretePale", X0, y - 0.35, Z0, X1 - X0, 0.35, -10 - Z0);              // back strip
    s.box("concretePale", X0, y - 0.35, 10, X1 - X0, 0.35, Z1 + 1.2 - 10);           // front strip (slab edge proud)
    s.box("concretePale", X0, y - 0.35, -10, -8 - X0, 0.35, 20);
    s.box("concretePale", 8, y - 0.35, -10, X1 - 8, 0.35, 20);
    s.box("glassRail", -8, y, -10, 16, 1.05, 0.04); s.box("glassRail", -8, y, 9.96, 16, 1.05, 0.04);
    s.box("glassRail", -8, y, -10, 0.04, 1.05, 20); s.box("glassRail", 7.96, y, -10, 0.04, 1.05, 20);
  }
  s.slab("grass", X0, Z0, X1, Z1, L[3] + 0.45, 0.45, 1.2);   // a green roof under the floating canopy
  s.box("glass", -8, L[3] + 0.45, -10, 16, 0.9, 20);                                    // skylight over the atrium
  for (let i = 0; i <= 8; i++) s.box("alu", -8 + i * 2, L[3] + 1.3, -10, 0.06, 0.06, 20);

  // sides and back: a glass skin behind tight white vertical fins (the building's modern face)
  const H = L[3] + 0.45;
  s.box("winDay", X0 - 0.2, 0.15, Z0, 0.1, H - 0.15, Z1 - Z0);
  s.box("winDay", X1 + 0.1, 0.15, Z0, 0.1, H - 0.15, Z1 - Z0);
  s.box("winDay", X0, 0.15, Z0 - 0.2, X1 - X0, H - 0.15, 0.1);
  for (let z = Z0 + 0.6; z < Z1; z += 1.6) { s.box("white", X0 - 0.9, 0.15, z, 0.7, H - 0.15, 0.12); s.box("white", X1 + 0.2, 0.15, z, 0.7, H - 0.15, 0.12); }
  for (let x = X0 + 0.6; x < X1; x += 1.6) s.box("white", x, 0.15, Z0 - 0.9, 0.12, H - 0.15, 0.7);
  for (const y of [L[1], L[2]]) {                                                        // slab lines read through the fins
    s.box("white", X0 - 1, y - 0.35, Z0 - 1, 0.8, 0.35, Z1 - Z0 + 1); s.box("white", X1 + 0.2, y - 0.35, Z0 - 1, 0.8, 0.35, Z1 - Z0 + 1);
    s.box("white", X0 - 1, y - 0.35, Z0 - 1, X1 - X0 + 2, 0.35, 0.8);
  }
  for (const x of [-24, -16, 16, 24]) for (const z of [-20, -4, 14]) s.cyl("concretePale", x, 0.15, z, 0.28, 0.28, L[3] - 0.15, 16);

  // a thin floating roof, overhanging all round, with an oval opening over the atrium
  const RT = 17.2, RD = 0.4, O = 4;
  const shape = new THREE.Shape();
  shape.moveTo(X0 - O, Z0 - O); shape.lineTo(X1 + O, Z0 - O); shape.lineTo(X1 + O, Z1 + O); shape.lineTo(X0 - O, Z1 + O); shape.lineTo(X0 - O, Z0 - O);
  const hole = new THREE.Path(); hole.absellipse(0, 0, 11, 14, 0, Math.PI * 2, false, 0); shape.holes.push(hole);
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: RD, bevelEnabled: false, curveSegments: 48 });
  roofGeo.rotateX(Math.PI / 2);                                                         // shape y → world z; extrudes downward
  s.add(roofGeo, "white", 0, RT, 0);
  // slender columns hold it, set out beyond the walls (sparse on the street side, so the cutaway stays open)
  const colAt = [];
  for (const x of [X0 - 2.5, X1 + 2.5]) for (const z of [Z0 - 2, -12, 4, 20]) colAt.push([x, z]);
  for (const x of [-20, 0, 20]) colAt.push([x, Z0 - 2.5]);
  for (const x of [X0 + 2, X1 - 2]) colAt.push([x, Z1 + 2.5]);
  for (const [x, z] of colAt) s.cyl("white", x, 0.15, z, 0.18, 0.18, RT - RD - 0.15, 14);

  // entrance: a wide, thin canopy with a lemon soffit, and a sign tower at the corner
  s.box("white", -16, 4.6, Z1, 32, 0.22, 7);
  s.box("doorYellow", -15.8, 4.5, Z1 + 0.2, 31.6, 0.1, 6.6);
  for (const x of [-12, -4, 4, 12]) s.cyl("lampGlow", x, 4.44, Z1 + 4, 0.16, 0.16, 0.04, 12);
  s.box("white", X1 - 1, 0.15, Z1 + 3.5, 1.6, 13, 1.6);
  s.box("doorYellow", X1 - 1.05, 10.2, Z1 + 3.45, 1.7, 2.6, 1.7);
  s.box("signLight", X1 - 1.06, 6, Z1 + 3.44, 1.72, 3.2, 1.72);
  root.add(s.build());

  // ---- the removable street front: one panel per floor (glass curtain wall, mullions, a sign band at ground)
  const panels = [];
  for (let f = 0; f < 3; f++) {
    panels.push(panel(`Exchange_Front_L${f}`, M, (b) => {
      const y = L[f] + (f === 0 ? 0.15 : 0);
      const h = L[f + 1] - y - 0.35;
      b.box("winDay", X0, y, Z1 - 0.03, X1 - X0, h, 0.05);
      for (let i = 0; i <= 16; i++) b.box("aluDark", X0 + i * 4 - 0.03, y, Z1 - 0.06, 0.06, h, 0.14);
      b.box("white", X0 - 1, y + h, Z1 - 0.2, X1 - X0 + 2, 0.35, 1.2);                   // white slab edge
      b.box("aluDark", X0, y + h - 0.08, Z1 - 0.07, X1 - X0, 0.08, 0.16);
      if (f === 0) { b.box("stoneBase", X0, y, Z1 - 0.1, X1 - X0, 0.5, 0.2); b.box("signLight", -6, 3.4, Z1 + 0.02, 12, 0.32, 0.05); }
      if (f === 1) b.box("timber", X0, y + h - 0.6, Z1 + 0.05, X1 - X0, 0.5, 0.06);       // timber fascia marks the hub floor
    }, [0, -0.4, 9], (2 - f) * 0.08));
  }
  panels.forEach((p) => root.add(p.obj));

  const interior = () => buildInterior(M);
  return {
    root, panels, interior,
    lights: [[0, 6.9, 12, 34, 16], [-18, 6.9, 14, 26, 13], [18, 6.9, 14, 26, 13], [0, 2.6, 14, 26, 15], [0, 11.3, 6, 24, 15]],
    views: {
      focus: { position: [48, 78, 104], target: [0, 6, 0] },
      cutaway: { position: [24, 11, 46], target: [0, 6, 6] }
    }
  };
}

function buildInterior(M) {
  const g = new THREE.Group(); g.name = "Exchange_Interior";
  const b = new Builder("Exchange_In", M);
  // ---- ground floor: shops around the atrium, an escalator
  b.box("tile", X0, 0.15, Z0, X1 - X0, 0.02, Z1 - Z0);
  const shops = [[-30, 12, "grocer"], [-30, -6, "bakery"], [18, 12, "books"], [18, -6, "repair"]];
  for (const [x, z, kind] of shops) {
    b.box("plasterWarm", x, 0.17, z - 0.1, 12, 3.4, 0.12);                                     // back partition
    b.box("timber", x + 1, 0.17, z + 6, 10, 0.95, 0.7);                                         // counter
    F.shelf(b, x + 6, 0.17, z + 0.5, 10, 2.2, 0.4, 0, "timber", kind === "books" ? ["accentBlue", "fabricClay", "white", "accentOrange"] : ["accentGreen", "fabricOat", "white", "accentOrange"]);
    if (kind === "grocer") for (let k = 0; k < 3; k++) b.box("crop", x + 2 + k * 3, 0.17, z + 3, 2.2, 0.8, 1.1);
  }
  // escalator up through the atrium
  b.add(new THREE.BoxGeometry(1.4, 0.3, 8.6), "alu", 0, 2.3, 0, 0, -0.52, 0);
  b.add(new THREE.BoxGeometry(0.1, 1.1, 8.6), "glassRail", -0.75, 2.85, 0, 0, -0.52, 0);
  b.add(new THREE.BoxGeometry(0.1, 1.1, 8.6), "glassRail", 0.75, 2.85, 0, 0, -0.52, 0);
  for (const [x, z] of [[-4, 4], [4, -5]]) F.bench(b, x, 0.17, z, 2.4, 0, "timber");
  F.plant(b, 5, 0.17, 6, 1.4); F.plant(b, -5, 0.17, -6, 1.4);

  // ---- first floor: the Exchange Hub, along the street front
  const y = L[1];
  b.box("woodFloor", X0, y, 10, X1 - X0, 0.02, Z1 - 10);
  b.box("woodFloor", X0, y, -10, -8 - X0, 0.02, 20); b.box("woodFloor", 8, y, -10, X1 - 8, 0.02, 20);
  // creative workshop: sewing tables, fabric, easels
  for (const [x, z] of [[-24, 18], [-24, 23]]) {
    F.table(b, x, y, z, 5, 1.4, 0, "timber", "aluDark");
    for (let k = -2; k <= 2; k += 2) { b.box("white", x + k - 0.25, y + 0.76, z - 0.3, 0.5, 0.28, 0.25); b.box("fabricClay", x + k - 0.4, y + 0.76, z + 0.1, 0.8, 0.02, 0.5); }
  }
  for (const [x, z] of [[-29, 15], [-29, 20]]) { b.box("timber", x, y, z, 0.06, 1.7, 0.06); b.box("white", x - 0.35, y + 1.0, z - 0.05, 0.75, 0.9, 0.04); }
  b.box("fabricSage", -31.4, y, 12, 0.4, 1.8, 6);                                              // fabric rolls on a rack
  // repair station: pegboard wall, a bicycle on a stand, an electronics bench with a lamp
  b.box("plasterWarm", -12, y, 12, 0.12, 3.2, 8);
  b.box("timber", -11.9, y + 1.0, 12.5, 0.04, 1.6, 7); for (let k = 0; k < 6; k++) b.box("metalDark", -11.85, y + 1.2 + (k % 3) * 0.45, 13 + k, 0.08, 0.25, 0.06);
  F.table(b, -9, y, 14, 2.6, 0.9, 0, "timber", "metalDark");
  b.add(new THREE.TorusGeometry(0.34, 0.03, 8, 24), "metalDark", -7.4, y + 0.95, 18, Math.PI / 2);
  b.add(new THREE.TorusGeometry(0.34, 0.03, 8, 24), "metalDark", -6.4, y + 0.95, 18, Math.PI / 2);
  b.add(new THREE.BoxGeometry(1.0, 0.04, 0.04), "accentRed", -6.9, y + 1.15, 18, Math.PI / 2, 0, 0.3);
  b.cyl("metalDark", -6.9, y, 18, 0.03, 0.03, 0.95, 6);
  F.table(b, -9, y, 22, 2.6, 0.9, 0, "white", "metalDark"); b.box("screenDark", -9.4, y + 0.76, 21.8, 0.5, 0.3, 0.3); F.floorLamp(b, -7.6, y, 22.6);
  // life-skills kitchen: an island to learn at
  F.counter(b, 0, y, 18, 6, 1.2, 0, "white", "terrazzo"); F.counter(b, 0, y, 24.6, 6, 0.7, 0, "timber", "terrazzo");
  b.box("black", -1.5, y + 0.91, 24.4, 1.2, 0.01, 0.5);
  for (let k = -2; k <= 2; k += 2) F.stool(b, k, y, 19.2);
  // knowledge exchange: stepped timber seating and a screen
  for (let k = 0; k < 3; k++) b.box("timber", 18 + k * 1.2, y, 12, 9 - k * 1.2, 0.45 * (k + 1), 13 - 0);
  b.box("screenDark", 30.8, y + 1.0, 15, 0.08, 1.6, 2.8);
  // flexible social space by the atrium
  F.sofa(b, -4, y, 12.4, 2.4, 0, "fabricSage"); F.sofa(b, 4, y, 12.4, 2.4, 0, "fabricOat");
  F.roundTable(b, 0, y, 13.2, 0.5, "timber");
  F.plant(b, 10, y, 11, 1.3); F.plant(b, -10.5, y, 26.5, 1.3);
  // back of the first floor: studios behind glass partitions
  b.box("glass", X0, y, -10.5, -8 - X0, 3.2, 0.05); b.box("glass", 8, y, -10.5, X1 - 8, 3.2, 0.05);
  for (const x of [-26, -18, 14, 22]) F.table(b, x, y, -18, 3, 1.2, 0, "white", "aluDark");

  // ---- second floor: food hall under the skylight
  const y2 = L[2];
  b.box("terrazzo", X0, y2, 10, X1 - X0, 0.02, Z1 - 10);
  b.box("terrazzo", X0, y2, -10, -8 - X0, 0.02, 20); b.box("terrazzo", 8, y2, -10, X1 - 8, 0.02, 20);
  for (let k = 0; k < 5; k++) F.counter(b, -24 + k * 11, y2, -22, 8, 0.8, 0, ["timber", "white", "plasterWarm"][k % 3], "terrazzo");
  for (const x of [-24, -16, 14, 22]) for (const z of [14, 20, 25]) { F.table(b, x, y2, z, 2.2, 0.9, 0, "timber"); F.chair(b, x - 0.6, y2, z + 0.7, Math.PI); F.chair(b, x + 0.6, y2, z - 0.7, 0); }

  // ---- people
  // chairs for the people sitting at the workshop and repair tables
  F.chair(b, -22, y, 17.0, 0); F.chair(b, -25.5, y, 24.0, Math.PI); F.chair(b, -20.5, y, 22.2, 0);
  const P = [
    [-22, y, 17.0, 0, "adult", true], [-25.5, y, 24.0, Math.PI, "child", true], [-8.6, y, 14.8, Math.PI, "older", false],
    [-6.6, y, 17.2, 0.4, "adult", false], [0.5, y, 17.0, 0, "adult", false], [0, y, 19.2, Math.PI, "older", true],
    [2, y, 19.2, Math.PI, "adult", true], [20, y + 0.45, 18, Math.PI / 2, "older", true], [21.2, y + 0.9, 20, Math.PI / 2, "adult", true], [29.8, y, 16.5, -Math.PI / 2, "older", false],
    [-4, y, 12.5, 0, "older", true], [4, y, 12.5, 0, "adult", true], [-14, 0.17, 6, 1, "adult", false], [12, 0.17, -2, 2, "older", false], [-26, 0.17, 18.4, 0, "adult", false],
    [-16.6, y2, 14.7, Math.PI, "older", true], [13.4, y2, 20.7, Math.PI, "adult", true], [22.6, y2, 24.3, 0, "child", true]
  ];
  // two people in wheelchairs: at the sewing table (step-free, the table is at wheelchair height) and at the electronics bench
  wheelchairUser(b, -24, y, 17.05, 0, { seed: 340 });
  wheelchairUser(b, -9.2, y, 22.95, Math.PI, { seed: 341, age: "adult" });
  P.forEach(([x, yy, z, ry, age, seated], i) => figure(b, x, yy, z, ry, { age, seated, seed: 300 + i }));
  g.add(b.build());
  return g;
}
