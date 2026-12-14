// City systems on the ground: mobility docks and the public Rest Network (rest pockets on the pavements,
// rest courtyards between buildings with paths to the pavements, rest pavilions at the busy nodes, public
// toilets and drinking water). Pale concrete, warm timber, simple shelters, planters. Positions: streetplan.js.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Builder, roundedSlab, leafBall } from "../kit.js";
import { plate } from "../places/common.js";
import { DOCKS, POCKETS, PAVILIONS, COURTYARDS, side } from "./streetplan.js";

const RB = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

// a frame for local coordinates: (lx, lz) rotated by ry about (cx, cz); local +z is "front"
function frame(b, cx, cz, ry) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const w = (lx, lz) => [cx + lx * c + lz * s, cz - lx * s + lz * c];
  return {
    w,
    put(geo, mat, lx, y, lz, extra = 0) { const [x, z] = w(lx, lz); b.add(geo, mat, x, y, z, ry + extra); },
    box(mat, lx, y0, lz, dx, h, dz) { const [x, z] = w(lx, lz); b.add(new THREE.BoxGeometry(dx, h, dz), mat, x, y0 + h / 2, z, ry); },
    cyl(mat, lx, y0, lz, rt, rb, h, seg = 12) { const [x, z] = w(lx, lz); b.cyl(mat, x, y0, z, rt, rb, h, seg); }
  };
}
// the frame of a pavement position: local +z points away from the road (into the pavement)
function streetFrame(b, sd, along, w0 = 0) {
  const [cx, cz] = sd.axis === "x" ? [along, sd.kerb + sd.side * w0] : [sd.kerb + sd.side * w0, along];
  const ry = sd.axis === "x" ? (sd.side > 0 ? 0 : Math.PI) : (sd.side > 0 ? Math.PI / 2 : -Math.PI / 2);
  return frame(b, cx, cz, ry);
}

// a bench with a back and arms; its back on local -z, people face +z
function bench(f, lx, lz, len = 1.8, y = 0, extra = 0) {
  const c = Math.cos(extra), sn = Math.sin(extra);
  const g = (geo, mat, dx, yy, dz) => f.put(geo, mat, lx + dx * c + dz * sn, yy, lz - dx * sn + dz * c, extra);
  g(RB(len, 0.06, 0.46, 0.02), "restWood", 0, y + 0.45, 0);
  g(RB(len, 0.42, 0.05, 0.02), "restWood", 0, y + 0.72, -0.23);
  for (const sd of [-1, 1]) {
    g(RB(0.08, 0.45, 0.42, 0.02), "restConcrete", sd * (len / 2 - 0.1), y + 0.225, 0);
    g(RB(0.07, 0.05, 0.42, 0.02), "restWood", sd * (len / 2 - 0.04), y + 0.66, 0);
  }
}
// a flat strip of flagstones with world-metre UVs (so the texture keeps its scale)
function flagPath(b, x0, z0, x1, z1, tile = 2.6) {
  const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + x0 + w / 2) / tile, (pos.getZ(i) + z0 + d / 2) / tile);
  b.add(g, "walkStone", x0 + w / 2, 0.011, z0 + d / 2);
}
function planter(f, lx, lz, w, d, seed) {
  f.put(RB(w, 0.5, d, 0.08), "restConcrete", lx, 0.25, lz);
  f.put(RB(w - 0.16, 0.04, d - 0.16, 0.05), "grass", lx, 0.5, lz);
  const n = Math.max(2, Math.round(w / 0.7));
  for (let k = 0; k < n; k++) f.put(leafBall(0.3, seed * 7 + k, 1), k % 2 ? "leafV2" : "leafV2b", lx - w / 2 + 0.35 + (k / (n - 1)) * (w - 0.7), 0.72, lz + ((k % 3) - 1) * d * 0.15);
}
// drinking water: a high and a low spout (wheelchairs, children) and a bowl for dogs
function fountain(f, root, lx, lz) {
  f.put(RB(0.3, 1.0, 0.3, 0.05), "restConcrete", lx, 0.5, lz);
  f.put(RB(0.42, 0.06, 0.34, 0.03), "alu", lx + 0.1, 0.98, lz + 0.08);
  f.put(RB(0.36, 0.06, 0.3, 0.03), "alu", lx - 0.22, 0.72, lz + 0.08);
  const [bx, bz] = f.w(lx + 0.45, lz + 0.35); f.put(new THREE.CylinderGeometry(0.16, 0.13, 0.08, 14), "alu", lx + 0.45, 0.04, lz + 0.35);
  const [px, pz] = f.w(lx, lz + 0.16); plate(root, "water", px, 1.25, pz, 0.22, 0, "#2f6fbe").lookAt(px + (px - f.w(lx, lz)[0]) * 10, 1.25, pz + (pz - f.w(lx, lz)[1]) * 10);
  return [bx, bz];
}
// a small public toilet: pale concrete, a wide timber door, the access sign, a strip of high glazing
function toilet(f, root, lx, lz) {
  f.put(RB(2.6, 2.6, 2.2, 0.06), "restConcrete", lx, 1.3, lz);
  f.put(RB(3.0, 0.12, 2.6, 0.04), "restWood", lx, 2.66, lz);
  f.put(new THREE.BoxGeometry(1.05, 2.1, 0.05), "restWood", lx - 0.4, 1.05, lz + 1.11);
  f.put(new THREE.BoxGeometry(2.4, 0.25, 0.05), "glass", lx, 2.32, lz + 1.11);
  const [px, pz] = f.w(lx + 0.75, lz + 1.14), [ox, oz] = f.w(lx + 0.75, lz + 5);
  plate(root, "access", px, 1.55, pz, 0.42, 0, "#2f6fbe").lookAt(ox, 1.55, oz);
}

export function buildCitySystems(M) {
  const root = new THREE.Group(); root.name = "CitySystems";
  const docks = new Builder("MobilityDocks", M), rest = new Builder("RestNetwork", M);

  // ---- mobility docks: in the furnishing band, never in the clear walking zone
  for (const d of DOCKS) {
    const f = streetFrame(docks, d.sd, d.along);
    f.box("restConcrete", 0, 0, 0.88, 6, 0.12, 1.45);                       // level boarding edge, flush with the kerb
    f.box("accentLime", 0, 0.12, 0.24, 6, 0.008, 0.14);                     // the edge line
    for (const sx of [-1.6, 1.6]) f.box("aluDark", sx, 0.12, 1.45, 0.07, 2.5, 0.07);
    f.box("restWood", 0, 2.62, 1.05, 3.8, 0.1, 1.3);                        // the roof
    f.box("lampGlow", 0, 2.58, 1.05, 3.0, 0.03, 0.08);
    // the bench faces the road (waiting), a wheelchair space beside it
    bench(f, -0.6, 1.25, 1.6, 0.12, Math.PI);
    f.box("furnBand", 1.0, 0.12, 0.9, 1.1, 0.006, 1.2);
    // the sign pole
    f.cyl("accentLime", -2.6, 0.12, 0.55, 0.05, 0.05, 2.8, 10);
    for (const [lz, face] of [[0.5, -1], [0.6, 1]]) {
      const [px, pz] = f.w(-2.6, lz), [ox, oz] = f.w(-2.6, lz + face * 10);
      plate(root, "dock", px, 2.7, pz, 0.55, 0, "#d2dc3c").lookAt(ox, 2.7, oz);
    }
    // two POP! bays with charging posts
    for (const bx of [3.9, 5.3]) {
      for (const [ox, oz, w, dd] of [[-0.6, 0.9, 0.06, 1.2], [0.6, 0.9, 0.06, 1.2], [0, 0.32, 1.26, 0.06]]) f.box("markingLime", bx + ox, 0.009, oz, w, 0.006, dd);
      f.box("alu", bx, 0, 1.42, 0.16, 0.95, 0.12); f.box("accentLime", bx, 0.95, 1.42, 0.16, 0.05, 0.12);
    }
  }

  // ---- rest pockets along the pavements
  POCKETS.forEach((p, i) => {
    const f = streetFrame(rest, side(p.side), p.along);
    bench(f, 0, 0.95, 1.8);
    f.box("restConcrete", 1.55, 0, 0.95, 1.1, 0.012, 1.2);                   // space for a wheelchair beside the bench
    planter(f, -1.85, 0.9, 1.3, 1.0, i + 3);
    if (p.water) fountain(f, root, 2.55, 0.8);
  });

  // ---- rest pavilions at the nodes
  PAVILIONS.forEach((pv, i) => {
    const f = frame(rest, pv.at[0], pv.at[1], pv.ry);
    f.box("restConcrete", 0, 0, 0, 7.6, 0.08, 3.8);
    for (const [x, z] of [[-3.4, -1.55], [3.4, -1.55], [-3.4, 1.55], [3.4, 1.55]]) f.box("restWood", x, 0.08, z, 0.14, 2.6, 0.14);
    f.box("restWood", 0, 2.68, 0, 8.0, 0.14, 4.2);
    f.box("lampGlow", 0, 2.64, 0, 6.4, 0.03, 0.1);
    f.box("glass", 0, 0.5, -1.62, 6.8, 2.1, 0.04); f.box("restWood", 0, 0.08, -1.62, 6.8, 0.42, 0.06);   // windbreak
    bench(f, -1.9, -1.05, 2.4, 0.08); bench(f, 1.5, -1.05, 1.8, 0.08);     // a wheelchair space between them
    planter(f, -3.0, 1.2, 1.2, 0.9, 40 + i);
    fountain(f, root, 3.05, 1.2);
    const [px, pz] = f.w(0, 2.12), [ox, oz] = f.w(0, 6);
    plate(root, "rest", px, 2.68, pz, 0.32, 0, "#3d3b38").lookAt(ox, 2.68, oz);
    if (i % 2 === 0) toilet(f, root, 5.6, 0);
  });

  // ---- rest courtyards between buildings
  COURTYARDS.forEach((y, i) => {
    const [cx, cz, W, D] = y.rect, along = W >= D, L = Math.max(W, D), S = Math.min(W, D);
    rest.slab("concretePale", cx - W / 2, cz - D / 2, cx + W / 2, cz + D / 2, 0.05, 0.05, 1.2);
    // local frame: u along the long side, v across it
    const f = frame(rest, cx, cz, along ? 0 : Math.PI / 2);
    const n = y.trees, tv = S >= 8 ? -S * 0.22 : 0;
    for (let k = 0; k < n; k++) {
      const u = -L / 2 + L * (k + 0.5) / n;
      const [x, z] = f.w(u, tv);
      rest.cyl("barkV2", x, 0, z, 0.08, 0.13, 3.2, 8);
      rest.add(leafBall(1.4, i * 11 + k, 1), k % 3 === 0 ? "blossomV2" : "leafV2", x, 4.1, z);
      rest.add(leafBall(1.0, i * 13 + k, 1), "leafV2b", x + 0.7, 3.7, z - 0.4);
      if (S >= 7) { rest.cyl("restWood", x, 0, z, 1.25, 1.25, 0.45, 24); rest.cyl("grass", x, 0, z, 0.95, 0.95, 0.47, 20); }   // a round seat
      else rest.cyl("metalDark", x, 0.052, z, 0.7, 0.7, 0.01, 20);
    }
    // benches along the edge, facing in, between the trees
    for (let k = 0; k < Math.max(1, n - 1); k++) {
      const u = n > 1 ? -L / 2 + L * (k + 1) / n : 0;
      bench(f, u, S / 2 - 0.75, 1.8, 0.05, Math.PI);
    }
    if (y.table && S >= 7 && L >= 14) {          // a long table, seats on one side, the other side open (wheelchairs)
      const tu = n > 1 ? -L / 2 + L / n : 0, tvv = S >= 8 ? S * 0.08 : 0.6;
      f.put(RB(3.4, 0.06, 0.95, 0.02), "restWood", tu, 0.8, tvv);
      for (const sx of [-1.4, 1.4]) f.put(RB(0.08, 0.75, 0.7, 0.02), "restConcrete", tu + sx, 0.425, tvv);
      f.put(RB(3.0, 0.06, 0.36, 0.02), "restWood", tu, 0.5, tvv - 0.85); f.put(RB(0.08, 0.45, 0.3, 0.02), "restConcrete", tu, 0.275, tvv - 0.85);
    }
    if (!y.toilet) planter(f, -L / 2 + 1.1, 0, 1.4, Math.min(S - 2.4, 2.6), 60 + i);
    planter(f, L / 2 - 1.1, 0, 1.4, Math.min(S - 2.4, 2.6), 70 + i);
    if (S >= 6) fountain(f, root, L / 2 - 2.8, -S / 2 + 0.8);
    if (y.toilet) toilet(f, root, -L / 2 + 1.7, -S / 2 + 1.3);
    for (const [u, v] of [[-L / 2 + 0.4, -S / 2 + 0.4], [L / 2 - 0.4, -S / 2 + 0.4], [-L / 2 + 0.4, S / 2 - 0.4], [L / 2 - 0.4, S / 2 - 0.4]]) {
      const [x, z] = f.w(u, v); rest.cyl("restConcrete", x, 0.05, z, 0.09, 0.09, 0.85, 10); rest.cyl("lampGlow", x, 0.86, z, 0.08, 0.08, 0.1, 10);
    }
    // paths to the nearest pavement
    for (const [x0, z0, x1, z1] of y.paths) flagPath(rest, x0, z0, x1, z1);
  });

  root.add(docks.build(), rest.build());
  return root;
}
