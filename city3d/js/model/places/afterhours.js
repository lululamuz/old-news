// After Hours — a listening bar and a small club behind an understated dark-brick front.
// By day: a quiet box with one deep window slot. After dark: amber light in the slot, a thin neon line, the club's glow.
// Local coordinates, street front at +z. 28 × 22 m, one tall floor with a mezzanine office.
import * as THREE from "three";
import { Builder, F } from "../kit.js";
import { figure } from "../surroundings-v2.js";
import { panel, plate } from "./common.js";

const X0 = -14, X1 = 14, Z0 = -11, Z1 = 11, H = 5.2;

export function build(M) {
  const root = new THREE.Group(); root.name = "AfterHours";
  const s = new Builder("AH_Shell", M);
  s.slab("concretePale", X0 - 0.6, Z0 - 0.6, X1 + 0.6, Z1 + 2.2, 0.12, 0.12, 0.4);
  s.box("brickDark", X0 - 0.35, 0.12, Z0 - 0.35, X1 - X0 + 0.7, H, 0.35);
  s.box("brickDark", X0 - 0.35, 0.12, Z0, 0.35, H, Z1 - Z0); s.box("brickDark", X1, 0.12, Z0, 0.35, H, Z1 - Z0);
  for (let k = 0; k < 9; k++) s.box("concretePale", X0 - 0.36, 0.12 + k * 0.6, Z0 - 0.37, X1 - X0 + 0.72, 0.015, 0.02);   // brick coursing lines, sparse
  const roof = new Builder("AH_RoofPanel", M);
  roof.box("roofGravel", X0 - 0.4, H + 0.12, Z0 - 0.4, X1 - X0 + 0.8, 0.4, Z1 - Z0 + 0.8);
  roof.box("aluDark", X0 - 0.42, H + 0.5, Z0 - 0.42, X1 - X0 + 0.84, 0.08, Z1 - Z0 + 0.84);
  roof.box("metalDark", 6, H + 0.52, -6, 3, 1.2, 2.2);                                          // plant, quiet
  const roofPanel = { obj: roof.build({ cloneMaterials: true }), move: [0, 9, -4], delay: 0.15 };
  root.add(s.build(), roofPanel.obj);
  // the street front: brick with a deep slot window, a recessed door, a small brass plate, a neon line (night only)
  const front = panel("AH_Front", M, (b) => {
    b.box("brickDark", X0 - 0.35, 0.12, Z1, X1 - X0 + 0.7, H, 0.35);
    b.box("winWarm", -9, 1.4, Z1 + 0.05, 12, 0.9, 0.05);                                        // the slot: glows at night
    b.box("concretePale", -9.2, 1.3, Z1 + 0.05, 12.4, 0.1, 0.45);
    b.box("walnut", 6.2, 0.12, Z1 + 0.05, 1.4, 2.5, 0.08);                                       // door
    b.box("brass", 7.9, 1.6, Z1 + 0.36, 0.4, 0.3, 0.02);
    b.box("neonAmber", -9, 2.7, Z1 + 0.37, 12, 0.04, 0.04);                                      // a single neon line
    b.box("neonPink", 5.9, 2.8, Z1 + 0.37, 2.0, 0.04, 0.04);
  }, [0, -0.2, 8], 0);
  root.add(front.obj);
  plate(root, "note", 9.2, 2.2, Z1 + 0.38, 0.5, 0, "#b8964e");
  return {
    root, panels: [roofPanel, front], interior: () => buildInterior(M),
    lights: [[-5, 3.6, 2, 22, 12, 0xffb36b], [7, 3.6, -2, 20, 11, 0xff7ab0], [0, 4.2, -6, 14, 10, 0x8aa0ff]],
    views: { focus: { position: [22, 30, 50], target: [0, 2.6, 0] }, cutaway: { position: [10, 19, 34], target: [0, 1.8, 0] } },
    nightOnly: true
  };
}

function buildInterior(M) {
  const g = new THREE.Group(); g.name = "AH_Interior";
  const b = new Builder("AH_In", M);
  const y = 0.12;
  b.box("woodDark", X0, y, Z0, X1 - X0, 0.03, Z1 - Z0);
  // listening bar (west): long walnut bar, backlit shelf, record wall, two big speakers, low armchairs
  b.box("walnut", -12, y, -4.2, 11, 1.05, 0.7); b.box("brass", -12, y + 1.05, -4.25, 11, 0.04, 0.8);
  b.box("walnut", -12.5, y, -8.6, 11.5, 2.6, 0.4);
  for (let k = 0; k < 3; k++) b.box("neonAmber", -12.4, y + 1.1 + k * 0.6, -8.25, 11.3, 0.02, 0.05);
  for (let k = 0; k < 22; k++) b.box(["accentRed", "fabricOat", "black", "accentBlue"][k % 4], -12.2 + k * 0.5, y + 1.15 + (k % 3) * 0.6, -8.4, 0.08, 0.45, 0.3);
  for (let k = -4; k <= 3; k++) F.stool(b, -6.5 + k * 1.2, y, -3.3);
  F.shelf(b, -13.4, y, 4, 6, 2.4, 0.5, Math.PI / 2, "walnut", ["black", "fabricClay", "accentRed", "fabricOat"]);      // records
  for (const z of [0.5, 7.5]) { b.box("speaker", -13.1, y, z - 0.6, 1.0, 1.9, 1.2); b.cyl("timberDark", -12.55, y + 1.3, z, 0.36, 0.36, 0.06, 20); }
  for (const [x, z, r] of [[-7, 3, 0.4], [-3.5, 5.5, -0.5], [-8, 7.5, 0.9]]) { F.armchair(b, x, y, z, r, "fabricClay"); }
  F.roundTable(b, -5.6, y, 4.6, 0.4, "walnut"); F.floorLamp(b, -9.4, y, 4.4);
  b.box("walnut", 1, y, Z0, 0.2, 3.4, Z1 - Z0 - 4);                                             // the wall to the club, with a doorway gap
  // club (east): dance floor, DJ booth, soft coloured light strips
  b.box("black", 2, y + 0.03, -8, 11, 0.02, 15);
  b.box("speaker", 9, y, -10.4, 3, 1.1, 0.9); b.box("neonPink", 9, y + 1.1, -10.1, 3, 0.03, 0.6);
  for (let k = 0; k < 5; k++) b.box(k % 2 ? "neonBlue" : "neonPink", 2.2 + k * 2.2, H - 0.3, -9, 0.06, 0.06, 16);
  for (const [x, z] of [[2.5, -9.8], [12.6, -9.8]]) b.box("speaker", x - 0.4, y, z - 0.4, 0.8, 1.6, 0.8);
  b.box("walnut", 2, y, 7.4, 11, 1.05, 0.5);                                                    // a ledge for glasses
  const P = [
    [-9.5, y, -3.3, Math.PI, "older", true], [-7.1, y, -3.3, Math.PI, "adult", true], [-4.7, y, -3.3, Math.PI, "older", true], [-8, y, -5.4, 0, "adult", false],
    [-7, y, 3, 0.4, "older", true], [-3.5, y, 5.5, -0.5, "adult", true], [-11.6, y, 4, Math.PI / 2, "older", false],
    [5, y, -4, 0.3, "adult", false], [6.5, y, -2.4, 2.5, "older", false], [8.2, y, -5, 1.2, "adult", false], [10, y, -2.8, -2.2, "older", false],
    [7, y, 0.2, 3, "adult", false], [9.4, y, -9.4, 0, "adult", false], [4, y, 6.6, Math.PI, "older", false]
  ];
  P.forEach(([x, yy, z, ry, age, seated], i) => figure(b, x, yy, z, ry, { age, seated, seed: 700 + i }));
  g.add(b.build());
  return g;
}
