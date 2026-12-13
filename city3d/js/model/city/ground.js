// The city base: a timber model base, pale pavers, two avenues and two cross streets (no overlapping layers),
// kerbs, lane lines, zebra crossings, HOP! lanes, HOP! stops and street lamps.
import * as THREE from "three";
import { Builder, roundedSlab } from "../kit.js";

export const STREETS = {
  A: { axis: "x", c0: 15.5, c1: 23.7 }, B: { axis: "x", c0: -66.0, c1: -57.8 },
  C: { axis: "z", c0: -62.0, c1: -53.8 }, D: { axis: "z", c0: 53.8, c1: 62.0 }
};
const X0 = -165, X1 = 165, Z0 = -130, Z1 = 135;

function plane(M, mat, x0, z0, x1, z1, y, tile = 2) {
  const w = x1 - x0, d = z1 - z0;
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + x0 + w / 2) / tile, (pos.getZ(i) + z0 + d / 2) / tile);
  const m = new THREE.Mesh(g, M[mat]); m.position.set(x0 + w / 2, y, z0 + d / 2); m.receiveShadow = true;
  return m;
}

export function buildGround(M) {
  const root = new THREE.Group(); root.name = "CityGround";
  const base = new Builder("CityBase", M);
  base.add(roundedSlab(X0 - 1.2, Z0 - 1.2, X1 + 1.2, Z1 + 1.2, 1.6, 2), "baseWood", 0, -1.74, 0);
  root.add(base.build({ castShadow: false }));
  // paving in world-metre UVs (the textured paver material repeats every 2.4 m)
  if (M.pavingV2) { for (const k of ["map", "roughnessMap", "normalMap"]) M.pavingV2[k].repeat.set(1, 1); }
  root.add(M.stoneTile ? plane(M, "stoneTile", X0, Z0, X1, Z1, 0, 6) : plane(M, M.pavingV2 ? "pavingV2" : "stone", X0, Z0, X1, Z1, 0, 2.4));

  // asphalt: avenues A, B full width; cross streets C, D split around the avenues so no two layers coincide
  const asph = M.asphaltV2 ? "asphaltV2" : "asphalt";
  if (M.asphaltV2) for (const k of ["map", "roughnessMap", "normalMap"]) M.asphaltV2[k].repeat.set(1, 1);
  const segs = [];
  for (const k of ["A", "B"]) segs.push([X0, STREETS[k].c0, X1, STREETS[k].c1]);
  for (const k of ["C", "D"]) {
    const { c0, c1 } = STREETS[k];
    let z = Z0;
    for (const [a, b2] of [[STREETS.B.c0, STREETS.B.c1], [STREETS.A.c0, STREETS.A.c1]]) { segs.push([c0, z, c1, a]); z = b2; }
    segs.push([c0, z, c1, Z1]);
  }
  for (const [x0, z0, x1, z1] of segs) root.add(plane(M, asph, x0, z0, x1, z1, 0.012, 2.0));

  // pavements: a 3.6 m flagstone strip along both kerbs of every street (under the asphalt where streets cross)
  if (M.walkStone) {
    const W = 3.6;
    for (const k of ["A", "B"]) { root.add(plane(M, "walkStone", X0, STREETS[k].c0 - W, X1, STREETS[k].c0, 0.006, 2.6)); root.add(plane(M, "walkStone", X0, STREETS[k].c1, X1, STREETS[k].c1 + W, 0.006, 2.6)); }
    for (const k of ["C", "D"]) { root.add(plane(M, "walkStone", STREETS[k].c0 - W, Z0, STREETS[k].c0, Z1, 0.006, 2.6)); root.add(plane(M, "walkStone", STREETS[k].c1, Z0, STREETS[k].c1 + W, Z1, 0.006, 2.6)); }
  }
  // kerbs, lines, crossings
  const g = new Builder("Streetscape", M);
  const kerbX = (z, xa, xb) => g.box("stoneEdge", xa, 0, z - 0.15, xb - xa, 0.12, 0.3);
  const kerbZ = (x, za, zb) => g.box("stoneEdge", x - 0.15, 0, za, 0.3, 0.12, zb - za);
  const xs = [[X0, STREETS.C.c0], [STREETS.C.c1, STREETS.D.c0], [STREETS.D.c1, X1]];
  const zs = [[Z0, STREETS.B.c0], [STREETS.B.c1, STREETS.A.c0], [STREETS.A.c1, Z1]];
  for (const k of ["A", "B"]) for (const [xa, xb] of xs) { kerbX(STREETS[k].c0, xa, xb); kerbX(STREETS[k].c1, xa, xb); }
  for (const k of ["C", "D"]) for (const [za, zb] of zs) { kerbZ(STREETS[k].c0, za, zb); kerbZ(STREETS[k].c1, za, zb); }
  // lane lines (dashed centre, a lime HOP! line on the avenues), stopping before each crossing
  for (const k of ["A", "B"]) {
    const mid = (STREETS[k].c0 + STREETS[k].c1) / 2;
    for (const [xa, xb] of xs) {
      for (let x = xa + 6; x < xb - 6; x += 4) g.box("marking", x, 0.026, mid - 0.06, 2, 0.008, 0.12);
      g.box("markingLime", xa + 4, 0.026, STREETS[k].c0 + 0.5, xb - xa - 8, 0.008, 0.12);
    }
  }
  for (const k of ["C", "D"]) {
    const mid = (STREETS[k].c0 + STREETS[k].c1) / 2;
    for (const [za, zb] of zs) for (let z = za + 6; z < zb - 6; z += 4) g.box("marking", mid - 0.06, 0.026, z, 0.12, 0.008, 2);
  }
  // zebra crossings at every corner of every intersection, plus the one in front of the residence
  const zebraAcrossX = (x, k) => { for (let i = 0; i < 7; i++) g.box("marking", x + i * 0.9, 0.036, STREETS[k].c0 + 0.1, 0.5, 0.008, STREETS[k].c1 - STREETS[k].c0 - 0.2); };
  const zebraAcrossZ = (z, k) => { for (let i = 0; i < 7; i++) g.box("marking", STREETS[k].c0 + 0.1, 0.036, z + i * 0.9, STREETS[k].c1 - STREETS[k].c0 - 0.2, 0.008, 0.5); };
  for (const k of ["A", "B"]) for (const xc of ["C", "D"]) { zebraAcrossX(STREETS[xc].c0 - 7.5, k); zebraAcrossX(STREETS[xc].c1 + 1.2, k); }
  for (const k of ["C", "D"]) for (const zc of ["A", "B"]) { zebraAcrossZ(STREETS[zc].c0 - 7.5, k); zebraAcrossZ(STREETS[zc].c1 + 1.2, k); }
  zebraAcrossX(-3.0, "A");
  // street lamps along the avenues and cross streets (glow at evening / night)
  const lamp = (x, z) => { g.cyl("metalDark", x, 0, z, 0.06, 0.08, 4.6, 8); g.rbox("metalDark", x, 4.6, z, 0.5, 0.1, 0.22, 0.03); g.cbox("lampGlow", x, 4.56, z, 0.42, 0.03, 0.16); };
  for (let x = -150; x <= 150; x += 24) if (Math.abs(x) > 52 || x % 48 === 0) { lamp(x, 13.6); lamp(x + 12, 25.6); lamp(x, -55.9); lamp(x + 12, -67.9); }
  for (let z = -114; z <= 120; z += 26) { lamp(-51.9, z); lamp(63.9, z + 13); }
  root.add(g.build());
  return root;
}

// HOP! stops: a slim roof, a glass back, a bench, a lime pole — sized for wheelchairs and prams
export function buildStops(M, stops) {
  const b = new Builder("HopStops", M);
  for (const [x, z] of stops) {
    const back = z > 0 && z < 20 ? -1 : (z < -60 ? -1 : 1);       // which side the shelter's back faces
    b.rbox("white", x, 2.6, z, 4.2, 0.08, 1.8, 0.03);
    b.box("glass", x - 2, 0, z + back * 0.85, 4, 2.6, 0.04);
    for (const dx of [-1.95, 1.95]) b.box("aluDark", x + dx - 0.03, 0, z + back * 0.85 - 0.03, 0.06, 2.6, 0.06);
    b.rbox("timber", x - 0.6, 0.44, z + back * 0.55, 2.2, 0.05, 0.4, 0.02);
    b.cyl("accentLime", x + 2.4, 0, z - back * 0.2, 0.06, 0.06, 2.8, 10); b.rbox("accentLime", x + 2.4, 2.6, z - back * 0.2, 0.5, 0.5, 0.06, 0.05);
  }
  return b.build();
}
