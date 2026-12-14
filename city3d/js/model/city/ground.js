// The city base: a timber model base, marble paving, two avenues and two cross streets (no overlapping layers),
// pavements with a furnishing band, kerbs dropped at every crossing with tactile paving, POP! slow lanes,
// lane lines, zebra crossings and street lamps. The section itself is defined in streetplan.js.
import * as THREE from "three";
import { Builder, roundedSlab } from "../kit.js";

import { STREETS, BOUNDS, SIDES, SEGS, CROSSINGS, WALK, SLOW, LAMPS, PLAZA } from "./streetplan.js";
export { STREETS };
const { X0, X1, Z0, Z1 } = BOUNDS;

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

  // pavements: flagstones over the full 4.6 m, a pale concrete furnishing band (1.6 m) by the kerb
  const rect = (mat, x0, z0, x1, z1, y, tile) => root.add(plane(M, mat, Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), y, tile));
  for (const sd of SIDES) {
    const span = sd.axis === "x" ? [X0, X1] : [Z0, Z1];
    const band = (u0, u1, mat, y, tile) => (sd.axis === "x" ? rect(mat, span[0], u0, span[1], u1, y, tile) : rect(mat, u0, span[0], u1, span[1], y, tile));
    if (M.walkStone) band(sd.kerb, sd.edge, "walkStone", 0.006, 2.6);
    band(sd.kerb, sd.kerb + sd.side * 1.6, "furnBand", 0.008, 2);
  }
  // kerbs (dropped to a gentle slope at every crossing), lines, slow lanes, crossings
  const g = new Builder("Streetscape", M);
  const xs = SEGS.x, zs = SEGS.z;
  const kerbRun = (sd, a0, a1) => {
    const cuts = CROSSINGS.filter((c) => c.street === sd.street && c.to > a0 && c.from < a1).sort((p, q) => p.from - q.from);
    let a = a0;
    const piece = (u0, u1, h) => { if (u1 - u0 < 0.05) return; if (sd.axis === "x") g.box("stoneEdge", u0, 0, sd.kerb - 0.15, u1 - u0, h, 0.3); else g.box("stoneEdge", sd.kerb - 0.15, 0, u0, 0.3, h, u1 - u0); };
    for (const c of cuts) {
      piece(a, c.from - 0.6, 0.12);
      piece(c.from - 0.6, c.to + 0.6, 0.025);                                                        // the dropped kerb
      // tactile paving at the top of the dropped kerb, across the crossing's width
      if (sd.axis === "x") g.box("tactile", c.from, 0.01, sd.kerb + sd.side * 0.15 - (sd.side < 0 ? 0.6 : 0), 6.3, 0.012, 0.6);
      else g.box("tactile", sd.kerb + sd.side * 0.15 - (sd.side < 0 ? 0.6 : 0), 0.01, c.from, 0.6, 0.012, 6.3);
      a = c.to + 0.6;
    }
    piece(a, a1, 0.12);
  };
  for (const sd of SIDES) for (const [a0, a1] of sd.axis === "x" ? xs : zs) kerbRun(sd, a0, a1);
  // markings: a dashed centre line, a dashed buffer between each HOP! lane and its slow lane, the sage slow lanes
  // with a small POP! roundel every 24 m; all stop short of the crossings
  for (const [k, st] of Object.entries(STREETS)) {
    const mid = (st.c0 + st.c1) / 2, along = st.axis === "x" ? xs : zs;
    for (const [a0, a1] of along) {
      const s0 = a0 + (a0 <= (st.axis === "x" ? X0 : Z0) + 0.1 ? 0 : 8), s1 = a1 - (a1 >= (st.axis === "x" ? X1 : Z1) - 0.1 ? 0 : 8);
      for (let u = s0 + 2; u < s1 - 2; u += 4) {
        if (st.axis === "x") g.box("marking", u, 0.026, mid - 0.06, 2, 0.008, 0.12); else g.box("marking", mid - 0.06, 0.026, u, 0.12, 0.008, 2);
      }
      for (const sgn of [-1, 1]) {
        const kerb = sgn < 0 ? st.c0 : st.c1, l0 = kerb - sgn * SLOW, lc = kerb - sgn * SLOW / 2;
        if (st.axis === "x") rect("slowLane", s0, Math.min(kerb, l0), s1, Math.max(kerb, l0), 0.016, 2);
        else rect("slowLane", Math.min(kerb, l0), s0, Math.max(kerb, l0), s1, 0.016, 2);
        for (let u = s0 + 1; u < s1 - 1; u += 2.4) {
          if (st.axis === "x") g.box("marking", u, 0.027, l0 - 0.05, 1.2, 0.008, 0.1); else g.box("marking", l0 - 0.05, 0.027, u, 0.1, 0.008, 1.2);
        }
        for (let u = s0 + 12; u < s1 - 6; u += 24) {
          const [px, pz] = st.axis === "x" ? [u, lc] : [lc, u];
          g.add(new THREE.RingGeometry(0.28, 0.36, 20).rotateX(-Math.PI / 2), "marking", px, 0.03, pz);
          g.add(new THREE.CircleGeometry(0.14, 14).rotateX(-Math.PI / 2), "markingLime", px, 0.03, pz);
        }
      }
    }
  }
  // zebra crossings
  for (const c of CROSSINGS) {
    const st = STREETS[c.street];
    for (let i = 0; i < 7; i++) {
      if (st.axis === "x") g.box("marking", c.from + i * 0.9, 0.036, st.c0 + 0.1, 0.5, 0.008, st.c1 - st.c0 - 0.2);
      else g.box("marking", st.c0 + 0.1, 0.036, c.from + i * 0.9, st.c1 - st.c0 - 0.2, 0.008, 0.5);
    }
  }
  // street lamps in the furnishing band (glow at evening / night)
  const lamp = (x, z) => { g.cyl("metalDark", x, 0, z, 0.06, 0.08, 4.6, 8); g.rbox("metalDark", x, 4.6, z, 0.5, 0.1, 0.22, 0.03); g.cbox("lampGlow", x, 4.56, z, 0.42, 0.03, 0.16); };
  for (const [x, z] of LAMPS) lamp(x, z);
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
