// Modelling kit: a Builder collects geometry per material and merges it into one mesh per material,
// so each named component stays one object (easy to animate, easy to swap for a GLB node) and the
// draw-call count stays low. Plus primitives and a small furniture library at architectural scale (metres).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

export class Builder {
  constructor(name, M) { this.name = name; this.M = M; this.parts = new Map(); }
  add(geo, matKey, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(1, 1, 1);
    _m.compose(_p, _q, _s);
    g.applyMatrix4(_m);
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.clearGroups();
    if (!this.parts.has(matKey)) this.parts.set(matKey, []);
    this.parts.get(matKey).push(g);
    return this;
  }
  // a box given by its min corner and size — the way architects measure
  box(matKey, x, y, z, w, h, d, ry = 0) { return this.add(new THREE.BoxGeometry(w, h, d), matKey, x + w / 2, y + h / 2, z + d / 2, ry); }
  // a box centred on x/z, standing on y
  cbox(matKey, cx, y, cz, w, h, d, ry = 0) { return this.add(new THREE.BoxGeometry(w, h, d), matKey, cx, y + h / 2, cz, ry); }
  rbox(matKey, cx, y, cz, w, h, d, r = 0.05, ry = 0) { return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)), matKey, cx, y + h / 2, cz, ry); }
  cyl(matKey, cx, y, cz, rt, rb, h, seg = 16) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), matKey, cx, y + h / 2, cz); }
  sphere(matKey, cx, cy, cz, r, seg = 12) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.66 | 0)), matKey, cx, cy, cz); }
  // a horizontal slab with a rounded plan, top at `top`
  slab(matKey, x0, z0, x1, z1, top, thick, r) { return this.add(roundedSlab(x0, z0, x1, z1, thick, r), matKey, 0, top - thick, 0); }

  build({ castShadow = true, receiveShadow = true, cloneMaterials = false } = {}) {
    const group = new THREE.Group();
    group.name = this.name;
    for (const [key, geos] of this.parts) {
      const geo = mergeGeometries(geos, false);
      geo.computeBoundingSphere();
      let mat = this.M[key];
      if (cloneMaterials) mat = mat.clone();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `${this.name}_${key}`;
      const glow = key.startsWith("glow") || key === "screen";
      mesh.castShadow = castShadow && !mat.transparent && !glow;
      mesh.receiveShadow = receiveShadow && !glow;
      group.add(mesh);
    }
    return group;
  }
}

export function roundedRectShape(x0, z0, x1, z1, r) {
  // shape lives in XY; after rotateX(-90°) shape-y becomes -z, so feed -z
  const s = new THREE.Shape();
  const a = x0, b = -z1, c = x1, d = -z0;
  r = Math.min(r, (c - a) / 2, (d - b) / 2);
  s.moveTo(a + r, b);
  s.lineTo(c - r, b); s.absarc(c - r, b + r, r, -Math.PI / 2, 0, false);
  s.lineTo(c, d - r); s.absarc(c - r, d - r, r, 0, Math.PI / 2, false);
  s.lineTo(a + r, d); s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
export function roundedSlab(x0, z0, x1, z1, thick, r) {
  const g = new THREE.ExtrudeGeometry(roundedRectShape(x0, z0, x1, z1, r), { depth: thick, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 14 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0.03, 0);
  return g;
}
// a flat ring: an outer rounded rectangle (or ellipse) with a hole; for wraparound balconies and roof openings
export function ringSlab(outer, hole, thick) {
  const sh = roundedRectShape(...outer);
  if (hole.ellipse) { const [cx, cz, rx, rz] = hole.ellipse; const p = new THREE.Path(); p.absellipse(cx, -cz, rx, rz, 0, Math.PI * 2, false, 0); sh.holes.push(p); }
  else sh.holes.push(roundedRectShape(...hole));
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 20 });
  g.rotateX(-Math.PI / 2);
  return g;
}
export function discSlab(cx, cz, r, thick, seg = 48) {
  const g = new THREE.CylinderGeometry(r, r, thick, seg);
  g.translate(cx, thick / 2, cz);
  return g;
}

/* ---------------- furniture (all at 1:1 scale, metres) ---------------- */
export const F = {
  table(b, x, y, z, w, d, ry = 0, top = "wood", leg = "metalDark", h = 0.74) {
    rot(b, x, z, ry, (bb) => {
      bb.rbox(top, 0, y + h - 0.04, 0, w, 0.04, d, 0.015);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, k]) => bb.cbox(leg, i * (w / 2 - 0.06), y, k * (d / 2 - 0.06), 0.04, h - 0.04, 0.04));
    });
  },
  roundTable(b, x, y, z, r, top = "wood") {
    b.cyl(top, x, y + 0.7, z, r, r, 0.035, 24);
    b.cyl("metalDark", x, y, z, 0.025, 0.025, 0.7, 8);
    b.cyl("metalDark", x, y, z, 0.22, 0.22, 0.02, 16);
  },
  chair(b, x, y, z, ry = 0, seat = "woodLight") {
    rot(b, x, z, ry, (bb) => {
      bb.rbox(seat, 0, y + 0.43, 0, 0.42, 0.04, 0.42, 0.02);
      bb.rbox(seat, 0, y + 0.47, -0.19, 0.42, 0.36, 0.035, 0.015);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, k]) => bb.cbox("woodDark", i * 0.17, y, k * 0.17, 0.03, 0.43, 0.03));
    });
  },
  stool(b, x, y, z) { b.cyl("woodLight", x, y + 0.62, z, 0.17, 0.17, 0.04, 16); b.cyl("metalDark", x, y, z, 0.02, 0.02, 0.62, 6); },
  bench(b, x, y, z, w, ry = 0, mat = "wood") {
    rot(b, x, z, ry, (bb) => { bb.rbox(mat, 0, y + 0.42, 0, w, 0.05, 0.38, 0.02); bb.cbox("metalDark", -w / 2 + 0.1, y, 0, 0.04, 0.42, 0.32); bb.cbox("metalDark", w / 2 - 0.1, y, 0, 0.04, 0.42, 0.32); });
  },
  sofa(b, x, y, z, w, ry = 0, fab = "fabricSand") {
    rot(b, x, z, ry, (bb) => {
      bb.rbox(fab, 0, y + 0.1, 0, w, 0.32, 0.86, 0.07);
      bb.rbox(fab, 0, y + 0.1, -0.36, w, 0.72, 0.18, 0.07);
      bb.rbox(fab, -w / 2 + 0.09, y + 0.1, 0, 0.18, 0.55, 0.86, 0.07);
      bb.rbox(fab, w / 2 - 0.09, y + 0.1, 0, 0.18, 0.55, 0.86, 0.07);
      bb.cbox("woodDark", 0, y, 0, w - 0.2, 0.1, 0.7);
    });
  },
  armchair(b, x, y, z, ry = 0, fab = "fabricSage") { F.sofa(b, x, y, z, 0.86, ry, fab); },
  bed(b, x, y, z, ry = 0, w = 1.6) {
    rot(b, x, z, ry, (bb) => {
      bb.rbox("woodLight", 0, y, 0, w + 0.1, 0.28, 2.1, 0.04);
      bb.rbox("linen", 0, y + 0.28, 0.05, w, 0.22, 1.95, 0.08);
      bb.rbox("fabricOat", 0, y + 0.5, 0.45, w, 0.05, 1.0, 0.03);
      bb.rbox("white", -w / 4, y + 0.5, -0.78, w / 2 - 0.1, 0.12, 0.38, 0.06);
      bb.rbox("white", w / 4, y + 0.5, -0.78, w / 2 - 0.1, 0.12, 0.38, 0.06);
      bb.rbox("woodLight", 0, y, -1.06, w + 0.1, 0.95, 0.06, 0.02);
    });
  },
  counter(b, x, y, z, w, d = 0.62, ry = 0, body = "white", top = "terrazzo", h = 0.9) {
    rot(b, x, z, ry, (bb) => { bb.cbox(body, 0, y, 0, w, h - 0.04, d); bb.cbox(top, 0, y + h - 0.04, 0, w + 0.04, 0.04, d + 0.03); });
  },
  shelf(b, x, y, z, w, h, d = 0.36, ry = 0, mat = "woodLight", fill = null) {
    rot(b, x, z, ry, (bb) => {
      bb.cbox(mat, -w / 2 + 0.02, y, 0, 0.03, h, d); bb.cbox(mat, w / 2 - 0.02, y, 0, 0.03, h, d);
      const n = Math.max(2, Math.round(h / 0.4));
      for (let i = 0; i <= n; i++) bb.cbox(mat, 0, y + i * (h - 0.03) / n, 0, w, 0.03, d);
      if (fill) for (let i = 0; i < n; i++) {
        let px = -w / 2 + 0.08;
        while (px < w / 2 - 0.12) {
          const bw = 0.05 + ((px * 97 + i * 13) % 1 + 1) % 1 * 0.12, bh = (h / n) * (0.5 + ((px * 31 + i) % 1 + 1) % 1 * 0.35);
          bb.cbox(fill[Math.abs(Math.round(px * 10 + i)) % fill.length], px + bw / 2, y + i * (h - 0.03) / n + 0.03, 0, bw, bh, d * 0.7);
          px += bw + 0.015;
        }
      }
    });
  },
  plant(b, x, y, z, s = 1, pot = "concreteWarm") {
    b.cyl(pot, x, y, z, 0.2 * s, 0.16 * s, 0.4 * s, 14);
    b.add(leafBall(0.32 * s, x * 3 + z), "leaf", x, y + 0.62 * s, z);
    b.add(leafBall(0.22 * s, x + z * 5), "leafLight", x + 0.12 * s, y + 0.82 * s, z - 0.05 * s);
  },
  floorLamp(b, x, y, z) { b.cyl("metalDark", x, y, z, 0.015, 0.015, 1.45, 6); b.cyl("glowWarm", x, y + 1.42, z, 0.16, 0.2, 0.22, 16); },
  pendant(b, x, y, z, drop = 1.2, r = 0.18) {
    b.cyl("metalDark", x, y - drop, z, 0.006, 0.006, drop, 4);
    // a paper dome, open underneath
    b.add(new THREE.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), "glowWarm", x, y - drop - r, z);
  },
  rug(b, x, y, z, w, d, mat = "fabricOat") { b.rbox(mat, x, y + 0.002, z, w, 0.015, d, 0.01); },
  ceilingLight(b, x, y, z, w, d, mat = "glowSoft") { b.cbox(mat, x, y - 0.03, z, w, 0.025, d); }
};

// apply a local rotation around (x, z) for a little furniture cluster
function rot(b, x, z, ry, draw) {
  const tmp = new Builder("tmp", b.M);
  draw(tmp);
  for (const [k, geos] of tmp.parts) for (const g of geos) {
    g.rotateY(ry); g.translate(x, 0, z);
    if (!b.parts.has(k)) b.parts.set(k, []);
    b.parts.get(k).push(g);
  }
}

// a soft, slightly irregular foliage ball (trimmed planting, not cartoon blobs)
export function leafBall(r, seed = 1, detail = 2) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = 1 + 0.12 * Math.sin(v.x * 9 + seed) * Math.cos(v.y * 7 - seed) + 0.06 * Math.sin(v.z * 13 + seed * 2);
    v.multiplyScalar(n);
    p.setXYZ(i, v.x, v.y * 0.9, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// architectural-model people: simple, neutral figurines
export const hooks = {};
export function person(b, x, y, z, i, seated = false, ry) {
  if (hooks.figure && b.M.clothV2) { hooks.figure(b, x, y, z, ry ?? (i * 2.399) % (Math.PI * 2), { age: ["adult", "older", "adult", "child", "older"][i % 5], seated, seed: 60 + i }); return; }
  const M = b.M, body = `people${i % M.people.length}`, skin = `skin${i % M.skin.length}`;
  if (!M[body]) M[body] = M.people[i % M.people.length];
  if (!M[skin]) M[skin] = M.skin[i % M.skin.length];
  const h = seated ? 0.62 : 1.05, base = seated ? y + 0.45 : y + 0.42;
  b.add(new THREE.CapsuleGeometry(0.17, h - 0.34, 4, 10), body, x, base + h / 2, z);
  if (!seated) { b.cyl(body, x - 0.07, y, z, 0.055, 0.06, 0.48, 6); b.cyl(body, x + 0.07, y, z, 0.055, 0.06, 0.48, 6); }
  b.sphere(skin, x, base + h + 0.12, z, 0.12, 12);
}
export { rot };
