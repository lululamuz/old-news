// Bathhouse — a public leisure complex: Japanese sentō architecture, the social life of a Korean jjimjilbang and the
// all-day facilities of a Chinese bathhouse. Local coordinates, street front at +z. 52 × 44 m, two floors.
// Bathers wear robes and towels: this is a building model, not a bathing scene.
import * as THREE from "three";
import { ringSlab, Builder, F, leafBall } from "../kit.js";
import { figure } from "../surroundings-v2.js";
import { windowBand, panel, plate } from "./common.js";

const X0 = -26, X1 = 26, Z0 = -22, Z1 = 22, H1 = 4.6, H2 = 8.6;

export function build(M) {
  const root = new THREE.Group(); root.name = "Bathhouse";
  const s = new Builder("Bath_Shell", M);
  s.slab("stoneBase", X0 - 1.5, Z0 - 1.5, X1 + 1.5, Z1 + 1.5, 0.3, 0.3, 1.2);          // stone plinth
  s.box("concretePale", X0, H1 - 0.3, Z0, X1 - X0, 0.3, 22);              // mezzanine over the back half (z < 0)
  s.box("glassRail", X0, H1, -0.04, X1 - X0, 1.0, 0.04); s.box("timber", X0, H1 + 1.0, -0.06, X1 - X0, 0.06, 0.08);
  // back and side walls: stone below, timber screen above
  s.box("stoneBase", X0 - 0.3, 0.3, Z0 - 0.3, X1 - X0 + 0.6, H1 - 0.3, 0.3);
  s.box("stoneBase", X0 - 0.3, 0.3, Z0, 0.3, H1 - 0.3, Z1 - Z0); s.box("stoneBase", X1, 0.3, Z0, 0.3, H1 - 0.3, Z1 - Z0);
  for (let i = 0; i <= 104; i++) s.box("timber", X0 + i * 0.5 - 0.03, H1, Z0 - 0.35, 0.06, H2 - H1, 0.12);
  for (let i = 0; i <= 88; i++) { s.box("timber", X0 - 0.4, H1, Z0 + i * 0.5 - 0.03, 0.12, H2 - H1, 0.06); s.box("timber", X1 + 0.28, H1, Z0 + i * 0.5 - 0.03, 0.12, H2 - H1, 0.06); }
  s.box("timberDark", X0 - 0.1, H1, Z0 - 0.2, X1 - X0 + 0.2, H2 - H1, 0.1);      // upper walls in dark timber
  s.box("timberDark", X0 - 0.2, H1, Z0, 0.1, H2 - H1, Z1 - Z0); s.box("timberDark", X1 + 0.1, H1, Z0, 0.1, H2 - H1, Z1 - Z0);
  windowBand(s, Z0 + 3, Z1 - 3, 1.2, 1.8, X0 - 0.31, { face: "x", seed: 41, lit: 0.6 });
  // a low, deep roof with a soft overhang (the sentō silhouette, without ornament)
  const roofG = new THREE.Group(); roofG.name = "Bath_Roof";
  const r = new Builder("Bath_RoofPanel", M);
  // a dark slate roof with a great oval opening in the middle, closed by a low glass dome over the baths
  const OV = [0, 0, 15, 11];
  r.add(ringSlab([X0 - 2.4, Z0 - 2.4, X1 + 2.4, Z1 + 2.4, 2.2], { ellipse: OV }, 0.5), "facCharcoal", 0, H2, 0);
  r.add(ringSlab([X0 - 2.3, Z0 - 2.3, X1 + 2.3, Z1 + 2.3, 2.1], { ellipse: OV }, 0.06), "timber", 0, H2 - 0.04, 0);
  const dome = new THREE.SphereGeometry(1, 64, 12, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(OV[2], 3.2, OV[3]);
  r.add(dome, "glass", 0, H2 + 0.45, 0);
  const rim = new THREE.TorusGeometry(1, 0.025, 8, 96); rim.rotateX(Math.PI / 2); rim.scale(OV[2], 6, OV[3]);
  r.add(rim, "alu", 0, H2 + 0.5, 0);
  for (let i = 0; i < 12; i++) {   // fine meridian ribs
    const rib = new THREE.TorusGeometry(1, 0.012, 6, 48, Math.PI / 2); rib.rotateY(-Math.PI / 2); rib.rotateY((i / 12) * Math.PI * 2);
    rib.scale(OV[2], 3.2, OV[3]); r.add(rib, "alu", 0, H2 + 0.45, 0);
  }
  r.cyl("concretePale", 14, H2 + 0.5, -12, 0.5, 0.6, 5.5, 16);                               // the chimney of the bath boilers
  const roofPanel = { obj: r.build({ cloneMaterials: true }), move: [0, 11, -6], delay: 0.18 };
  root.add(s.build(), roofPanel.obj);
  // entrance: noren-like timber frame, wide step-free door, a lantern, a pictogram plate
  const e = new Builder("Bath_Entry", M);
  e.slab("timber", -6, Z1, 6, Z1 + 3.4, 3.6, 0.16, 0.4);
  e.cyl("timber", -5.6, 0.3, Z1 + 3.1, 0.14, 0.14, 3.3, 10); e.cyl("timber", 5.6, 0.3, Z1 + 3.1, 0.14, 0.14, 3.3, 10);
  e.cyl("lampGlow", 4.6, 2.6, Z1 + 2.6, 0.22, 0.22, 0.6, 16);
  root.add(e.build());
  plate(root, "wave", -3.8, 2.6, Z1 + 3.5, 0.8, 0, "#3f6a7a");

  // ---- removable street front, per floor: ground = glass and timber lattice, first = timber screen
  const panels = [roofPanel];
  panels.push(panel("Bath_Front_L0", M, (b) => {
    b.box("winDay", X0, 0.3, Z1 - 0.04, X1 - X0, H1 - 0.3, 0.05);
    for (let i = 0; i <= 26; i++) b.box("timber", X0 + i * 2 - 0.05, 0.3, Z1 - 0.08, 0.1, H1 - 0.3, 0.16);
    b.box("timber", X0, H1 - 0.6, Z1 - 0.1, X1 - X0, 0.12, 0.2);
  }, [0, -0.3, 9], 0.08));
  panels.push(panel("Bath_Front_L1", M, (b) => {
    b.box("timberDark", X0, H1, Z1 - 0.2, X1 - X0, H2 - H1, 0.1);
    for (let i = 0; i <= 104; i++) b.box("timber", X0 + i * 0.5 - 0.03, H1, Z1, 0.06, H2 - H1, 0.12);
  }, [0, -0.3, 9], 0));
  panels.slice(1).forEach((p) => root.add(p.obj));

  return {
    root, panels, interior: () => buildInterior(M),
    lights: [[-12, 3.6, 2, 30, 15], [9, 3.6, 2, 30, 15], [0, 7.6, 0, 28, 18], [-14, 3.4, -12, 18, 10]],
    views: { focus: { position: [40, 62, 84], target: [0, 4, 0] }, cutaway: { position: [16, 34, 50], target: [0, 2, 2] } }
  };
}

function buildInterior(M) {
  const g = new THREE.Group(); g.name = "Bath_Interior";
  const b = new Builder("Bath_In", M);
  const y = 0.3;
  // ---- baths (west half): stone floor, three pools, a hinoki tub, washing stations, two clay sauna domes
  b.box("tile", X0, y, Z0, 26, 0.02, Z1 - Z0);
  b.slab("tileDark", -22, -6, -8, 6, y + 0.4, 0.4, 1.2); b.slab("water", -21.6, -5.6, -8.4, 5.6, y + 0.32, 0.02, 1.0);       // hot pool
  b.slab("tileDark", -6, -6, -1.5, 6, y + 0.4, 0.4, 1.0); b.slab("waterWarm", -5.7, -5.6, -1.8, 5.6, y + 0.32, 0.02, 0.8); // cold pool
  b.slab("hinokiTub", -22, 9, -15, 15, y + 0.55, 0.55, 0.4); b.slab("water", -21.7, 9.3, -15.3, 14.7, y + 0.45, 0.02, 0.3);
  for (let k = 0; k < 8; k++) {                                                                                           // washing stations
    const x = -24 + k * 1.4;
    b.box("tile", x, y, -20.6, 1.1, 0.9, 0.5); b.box("glass", x + 0.15, y + 1.0, -20.9, 0.8, 0.6, 0.02); b.cyl("hinokiTub", x + 0.55, y, -19.6, 0.18, 0.18, 0.3, 12);
  }
  for (const [x, z] of [[-10, -16], [-3.5, -16]]) {                                                                       // sauna kilns
    b.add(new THREE.SphereGeometry(2.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), "clay", x, y, z);
    b.box("timberDark", x - 0.5, y, z + 2.4, 1.0, 1.4, 0.2);
  }
  b.box("plasterWarm", 0, y, Z0, 0.16, H1 - 0.3, 30);                                                                     // the screen between baths and lounge
  // ---- heated lounge (east half): mats on a warm floor, people resting, playing, eating
  b.box("hinokiTub", 0.2, y, Z0, X1 - 0.2, 0.06, Z1 - Z0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.box(["matGreen", "matOchre"][(i + j) % 2], 3 + i * 2.6, y + 0.06, -4 + j * 2.4, 2.2, 0.04, 1.9);
  for (const [x, z] of [[18, 4], [21.5, 4]]) { F.table(b, x, y + 0.06, z, 1.6, 1.6, 0, "feltGreen", "timberDark", 0.72); for (const [dx, dz] of [[0, -1.1], [0, 1.1], [-1.1, 0], [1.1, 0]]) F.stool(b, x + dx, y + 0.06, z + dz); }
  F.table(b, 19, y + 0.06, 12, 2.7, 1.5, 0, "accentBlue", "metalDark", 0.76);                                              // table tennis
  b.box("white", 17.62, y + 0.83, 12, 0.02, 0.15, 1.5);
  F.counter(b, 12, y, 16.5, 10, 0.8, 0, "timber", "terrazzo");                                                           // food counter
  for (let k = 0; k < 4; k++) { F.table(b, 8 + k * 2.6, y, 12.6, 1.6, 0.9, 0, "timber"); }
  b.add(new THREE.SphereGeometry(1.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), "clay", 22, y, -16);                        // the egg kiln
  F.shelf(b, 6, y, -20.6, 6, 2.0, 0.36, 0, "timber", ["fabricClay", "white", "accentBlue", "fabricOat"]);                   // reading wall
  for (const x of [4, 7.5]) F.armchair(b, x, y, -17.6, 0, "fabricOat");
  // ---- first floor: reading and rest
  const y2 = H1;
  b.box("timber", X0, y2, Z0, X1 - X0, 0.03, 22);
  for (let i = 0; i < 6; i++) { b.rbox("robe", -20 + i * 3.2, y2 + 0.03, -14, 0.8, 0.45, 2.0, 0.08); b.rbox("towel", -20 + i * 3.2, y2 + 0.48, -14.7, 0.7, 0.12, 0.5, 0.05); }
  for (let i = 0; i < 5; i++) b.box("plasterWarm", -21.6 + i * 3.2, y2, -16, 0.06, 2.2, 4.4);                                 // sleeping alcoves
  for (const x of [-6, 0, 6]) { F.table(b, x, y2, -6, 2.4, 1.0, 0, "timber"); F.chair(b, x - 0.6, y2, -5.2, Math.PI); F.chair(b, x + 0.6, y2, -6.8, 0); }
  F.shelf(b, 14, y2, -20.6, 10, 2.2, 0.36, 0, "timber", ["fabricOat", "white", "fabricClay", "accentGreen"]);
  for (let i = 0; i < 4; i++) b.rbox("matOchre", 12 + i * 3, y2 + 0.03, -8, 1.0, 0.5, 2.2, 0.12);
  // steam and plants, controlled
  F.plant(b, -1.2, y, 18, 1.3); F.plant(b, 24.6, y, -20, 1.3);
  // ---- people in robes and towels
  const P = [
    [5, y + 0.1, -4, 0, "older", true], [7.6, y + 0.1, -1.6, 2, "adult", true], [10.2, y + 0.1, -4, 1, "older", true], [12.8, y + 0.1, 0.8, 3, "child", true],
    [18, y + 0.06, 2.9, 0, "older", true], [18, y + 0.06, 5.1, Math.PI, "older", true], [21.5, y + 0.06, 2.9, 0, "adult", true], [16.8, y + 0.06, 12, Math.PI / 2, "adult", false],
    [21.2, y + 0.06, 12, -Math.PI / 2, "child", false], [10, y, 15.4, Math.PI, "adult", false], [-12, y + 0.05, 0, 0, "older", true], [-17, y + 0.05, 2, 1, "older", true],
    [-4, y + 0.05, 1, 2, "adult", true], [-18.6, y, 12, 0, "older", true], [4, y, -16.8, Math.PI, "older", true], [0, y2, -5.2, Math.PI, "adult", true], [6.6, y2, -6.8, 0, "older", true]
  ];
  P.forEach(([x, yy, z, ry, age, seated], i) => figure(b, x, yy, z, ry, { age, seated, seed: 500 + i }));
  g.add(b.build());
  // robes: re-colour the figures' clothing on this floor plan? Clothing colours stay muted; towels are separate pieces
  return g;
}
