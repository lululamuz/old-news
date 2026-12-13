// Homes in 2060: integrated living is the norm, not one special building. Every residential block belongs to the
// same system (care, health, kitchens, shared rooms, accessible entrances), but in different typologies:
//   vertical   — a larger mixed-use block: grocer, pharmacy and care station at street level, a shared floor
//                (kitchen, lounge, care team) above them, homes higher up, a terrace and garden on top.
//   horizontal — smaller buildings around a courtyard, sharing a community kitchen pavilion and a covered walk;
//                the clinic and care services are across the neighbourhood.
//   adapted    — an older brick block renovated and connected: an added lift, level entrance, new balconies.
// One design language, 2060: soft, curved plans; white slab edges that wrap round as continuous balconies behind glass
// balustrades; homes behind frosted glass (light in, no one sees in) and warm timber bands; level entrances with
// ramps, small public forecourts, restrained planting. Older brick blocks keep their character, with new curved parts.
// Simplified geometry, merged per material; no interiors.
import * as THREE from "three";
import { roundedSlab, ringSlab, leafBall } from "../kit.js";
import { plate } from "../places/common.js";

const GF = 4.4, FL = 3.2;
const BODY = ["facCream", "concretePale", "facSage", "facDustyBlue", "facCream", "stoneBase"];
const pick = (list, seed) => list[((seed * 7 + 3) % list.length + list.length) % list.length];
function rnd(seed) { let s = seed * 9301 + 17; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// street face helpers: fz = the street face, dir = +1 if the street is towards +z
const faceOf = (z0, z1, front) => (front === "-z" ? { fz: z0, dir: -1 } : { fz: z1, dir: 1 });

// punched windows on one face, between x0 and x1 (bays of `bay` m, windows `win` wide); never a glass wall
function punched(b, x0, x1, y, h, fz, dir, seed, { bay = 3.2, win = 1.5, lit = 0.4, sill = false, skip = () => false } = {}) {
  const r = rnd(seed), n = Math.max(1, Math.floor((x1 - x0) / bay)), pad = (x1 - x0 - n * bay) / 2;
  for (let i = 0; i < n; i++) {
    if (skip(i)) continue;
    const cx = x0 + pad + bay * (i + 0.5), mat = r() < lit ? (r() < 0.85 ? "winWarm" : "winCool") : "winDay";
    b.box(mat, cx - win / 2, y, fz + dir * 0.02 - 0.03, win, h, 0.06);
    b.box("aluDark", cx - win / 2 - 0.05, y + h, fz + dir * 0.03 - 0.04, win + 0.1, 0.08, 0.08);
    if (sill) b.box("concretePale", cx - win / 2 - 0.15, y - 0.12, fz + dir * 0.08 - 0.12, win + 0.3, 0.12, 0.24);
  }
}

// a recessed balcony (loggia): a shadowed recess, a slab lip, a timber privacy screen over part of it, a rail
function loggia(b, cx, w, y, h, fz, dir, seed) {
  b.box("recess", cx - w / 2, y, fz + dir * 0.05 - 0.03, w, h, 0.06);                                     // reads as a recess
  b.box("concretePale", cx - w / 2 - 0.12, y, fz + dir * 0.1 - 0.06, 0.12, h, 0.12);                       // reveals either side
  b.box("concretePale", cx + w / 2, y, fz + dir * 0.1 - 0.06, 0.12, h, 0.12);
  b.box("concretePale", cx - w / 2 - 0.1, y - 0.18, fz + dir * 0.06 - 0.09, w + 0.2, 0.18, 0.18);       // slab lip
  const sw = w * (0.45 + (seed % 3) * 0.1), sx = seed % 2 ? cx - w / 2 : cx + w / 2 - sw;          // screen on one side
  for (let x = sx; x < sx + sw - 0.05; x += 0.2) b.box("timber", x, y, fz + dir * 0.12 - 0.04, 0.09, h - 0.1, 0.08);
  b.box("timber", cx - w / 2, y + 1.0, fz + dir * 0.1 - 0.03, w, 0.07, 0.07);                                   // handrail
}

// facade of homes on one floor: loggias in some bays, punched windows in the others
function homesFloor(b, x0, x1, y, fz, dir, seed, every = 2) {
  const bay = 3.2, n = Math.max(1, Math.floor((x1 - x0) / bay)), pad = (x1 - x0 - n * bay) / 2;
  for (let i = 0; i < n; i++) if ((i + seed) % every === 0) loggia(b, x0 + pad + bay * (i + 0.5), bay - 0.6, y + 0.15, FL - 0.5, fz, dir, seed + i);
  punched(b, x0, x1, y + 0.75, 1.6, fz, dir, seed, { bay, skip: (i) => (i + seed) % every === 0 });
}

// slab-edge lines on all four sides at a floor level (concrete)
function slabLines(b, x0, z0, x1, z1, y) {
  b.box("concretePale", x0 - 0.08, y - 0.3, z0 - 0.08, x1 - x0 + 0.16, 0.3, 0.12);
  b.box("concretePale", x0 - 0.08, y - 0.3, z1 - 0.04, x1 - x0 + 0.16, 0.3, 0.12);
  b.box("concretePale", x0 - 0.08, y - 0.3, z0, 0.12, 0.3, z1 - z0);
  b.box("concretePale", x1 - 0.04, y - 0.3, z0, 0.12, 0.3, z1 - z0);
}

// an accessible entrance: level landing, a gentle ramp along the face, glass door, timber canopy, bench and planter
function entrance(b, cx, fz, dir, plinth = 0.5) {
  const out = (d) => fz + dir * d, zmin = (d, depth) => (dir > 0 ? out(d) : out(d) - depth);
  b.box("concretePale", cx - 2, 0, zmin(0, 2.2), 4, plinth, 2.2);                                     // landing
  const ramp = new THREE.BoxGeometry(6.2, 0.14, 1.6), ang = Math.atan2(plinth, 6);
  b.add(ramp, "concretePale", cx + 2 + 3, plinth / 2 - 0.05, out(1.3), 0, 0, -ang);                     // 1:12 ramp
  b.box("aluDark", cx + 2, plinth + 0.9, zmin(2.1, 0.05), 6, 0.05, 0.05);                               // its handrail
  b.box("winDay", cx - 1.1, plinth, out(0.04) - 0.03, 2.2, 2.5, 0.06);                                   // level glass door
  b.box("timber", cx - 2.4, plinth + 2.8, zmin(0, 2.6), 4.8, 0.16, 2.6);                                // canopy
  b.box("timber", cx - 4.8, 0, zmin(3.2, 0.5), 2.2, 0.45, 0.5);                                         // bench
  b.box("stoneBase", cx - 7.4, 0, zmin(2.6, 1.2), 1.6, 0.6, 1.2); b.add(leafBall(0.7, cx | 0, 1), "leafV2", cx - 6.6, 1.0, out(3.2));
}

function roofGarden(b, x0, z0, x1, z1, y, seed) {
  b.add(roundedSlab(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1, 0.4, 1.2), "roofGrey", 0, y, 0);
  const w = x1 - x0, d = z1 - z0;
  b.box("grass", x0 + 1, y + 0.4, z0 + 1, w * 0.55, 0.1, d - 2);
  for (let zz = z0 + 1.5; zz < z1 - 2; zz += 2.6) b.add(new THREE.BoxGeometry(w * 0.3, 0.08, 1.6), "solar", x1 - 1 - w * 0.15, y + 0.95, zz + 0.8, 0, -0.35, 0);
  b.box("concretePale", x0 + w * 0.6, y + 0.4, z0 + 1, 3.6, 2.4, 3);   // stair and lift core
}

// one floor of homes in the curved language: a white slab that wraps round as a balcony, a glass balustrade on its
// edge, and the homes set back behind it: frosted glass (or a timber band), so light comes in and no one sees in
function curvedFloor(b, x0, z0, x1, z1, r, y, h, body, { rail = true, deep = 1.8 } = {}) {
  b.add(roundedSlab(x0, z0, x1, z1, 0.32, r), "white", 0, y - 0.32, 0);
  if (rail) b.add(ringSlab([x0, z0, x1, z1, r], [x0 + 0.06, z0 + 0.06, x1 - 0.06, z1 - 0.06, Math.max(0.1, r - 0.06)], 1.05), "glassRail", 0, y, 0);
  const ix0 = x0 + deep, iz0 = z0 + deep, ix1 = x1 - deep, iz1 = z1 - deep, ir = Math.max(0.5, r - deep);
  b.add(roundedSlab(ix0, iz0, ix1, iz1, h - 0.32, ir), body, 0, y, 0);
  // slim mullions follow the curve (frosted floors) or timber fins (timber floors), so each floor reads as homes
  const fin = body === "timber" ? "timberDark" : "aluDark", step = body === "timber" ? 0.9 : 1.6;
  for (const [px, pz, ang] of around(ix0, iz0, ix1, iz1, ir, step))
    b.add(new THREE.BoxGeometry(0.07, h - 0.4, body === "timber" ? 0.16 : 0.08), fin, px, y + (h - 0.4) / 2, pz, ang);
}

// points around a rounded rectangle every `step` m, each with the y-rotation that turns a thin fin's depth outward
export function around(x0, z0, x1, z1, r, step) {
  r = Math.min(r, (x1 - x0) / 2, (z1 - z0) / 2);
  const sx = x1 - x0 - 2 * r, sz = z1 - z0 - 2 * r, arc = (Math.PI / 2) * r;
  const segs = [   // [length, (d) => [x, z, normal angle θ]]
    [sx, (d) => [x0 + r + d, z1, Math.PI / 2]],
    [arc, (d) => { const t = Math.PI / 2 - d / r; return [x1 - r + r * Math.cos(t), z1 - r + r * Math.sin(t), t]; }],
    [sz, (d) => [x1, z1 - r - d, 0]],
    [arc, (d) => { const t = -d / r; return [x1 - r + r * Math.cos(t), z0 + r + r * Math.sin(t), t]; }],
    [sx, (d) => [x1 - r - d, z0, -Math.PI / 2]],
    [arc, (d) => { const t = -Math.PI / 2 - d / r; return [x0 + r + r * Math.cos(t), z0 + r + r * Math.sin(t), t]; }],
    [sz, (d) => [x0, z0 + r + d, Math.PI]],
    [arc, (d) => { const t = -Math.PI - d / r; return [x0 + r + r * Math.cos(t), z1 - r + r * Math.sin(t), t]; }]
  ];
  const P = segs.reduce((acc, [l]) => acc + l, 0), out = [];
  for (let t = step / 2; t < P; t += step) {
    let d = t, k = 0;
    while (k < segs.length - 1 && d > segs[k][0]) d -= segs[k++][0];
    const [x, z, th] = segs[k][1](d);
    out.push([x, z, Math.atan2(Math.cos(th), Math.sin(th))]);
  }
  return out;
}

// ---------------------------------------------------------------- vertical neighbourhood
export function vertical(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  const { fz, dir } = faceOf(z0, z1, front), w = x1 - x0, d = z1 - z0, R = Math.min(w, d) * 0.42;
  b.add(roundedSlab(x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4, 0.5, R + 0.4), "stoneBase", 0, 0, 0);
  // street level: grocer, pharmacy, care station behind a curved glass front, under a wide white canopy ring
  b.add(roundedSlab(x0 + 1.5, z0 + 1.5, x1 - 1.5, z1 - 1.5, GF - 0.3, R - 1.5), "winDay", 0, 0.5, 0);
  b.add(ringSlab([x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5, R + 1.5], [x0 + 1.5, z0 + 1.5, x1 - 1.5, z1 - 1.5, R - 1.5], 0.3), "white", 0, GF + 0.2, 0);
  plate(root, "cross", x0 + w * 0.35, 2.6, fz - dir * 1.45, 1.0, dir > 0 ? 0 : Math.PI, "#2f9a5e");   // pharmacy
  plate(root, "cross", x0 + w * 0.2, 2.6, fz - dir * 1.45, 1.0, dir > 0 ? 0 : Math.PI, "#2f6fbe");    // care station
  entrance(b, x1 - 11, fz, dir, 0.5);
  // the floors: each slab shifts a little from the one below, so the block turns softly as it rises;
  // the first floor up (shared kitchen, lounge, care team) is timber; homes above are frosted glass with a timber band
  let y = 0.5 + GF;
  for (let f = 0; f < floors - 1; f++, y += FL) {
    const sx = Math.sin(f * 0.8 + seed) * 1.1, sz = Math.cos(f * 0.6 + seed) * 0.8;
    const body = f === 0 ? "timber" : (f + seed) % 4 === 0 ? "timber" : "frost";
    curvedFloor(b, x0 + sx, z0 + sz, x1 + sx, z1 + sz, R, y + 0.32, FL, body);
  }
  // the crown: a roof garden and a round glass pavilion for everyone in the building
  b.add(roundedSlab(x0 + 1, z0 + 1, x1 - 1, z1 - 1, 0.35, R - 1), "grass", 0, y, 0);
  const pr = Math.min(w, d) * 0.18;
  b.cyl("winWarm", x0 + w * 0.62, y + 0.35, (z0 + z1) / 2, pr, pr, 2.8, 40);
  b.cyl("white", x0 + w * 0.62, y + 3.15, (z0 + z1) / 2, pr + 0.8, pr + 0.8, 0.25, 40);
  for (let zz = z0 + 2; zz < z1 - 3; zz += 2.6) b.add(new THREE.BoxGeometry(w * 0.22, 0.08, 1.6), "solar", x0 + w * 0.25, y + 0.9, zz + 0.8, 0, -0.35, 0);
  return y + 3.5;
}

// ---------------------------------------------------------------- horizontal neighbourhood
export function horizontal(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  const { fz, dir } = faceOf(z0, z1, front);
  const W = x1 - x0, D = z1 - z0, n = W > 60 ? 3 : 2, gap = 9, bw = (W - gap * (n - 1)) / n;
  let top = 0;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * (bw + gap), c = a + bw, fl = Math.max(2, floors - (i % 2)), R = Math.min(bw, D) * 0.48;
    b.add(roundedSlab(a - 0.3, z0 - 0.3, c + 0.3, z1 + 0.3, 0.5, R + 0.3), "stoneBase", 0, 0, 0);
    let y = 0.5;
    for (let f = 0; f < fl; f++, y += FL) {
      const inset = f === 0 ? 0.6 : 0;   // the ground floor sits back under the first balcony
      curvedFloor(b, a + inset, z0 + inset, c - inset, z1 - inset, R - inset, y + (f === 0 ? 0 : 0.32), FL, (f + i + seed) % 3 === 0 ? "timber" : "frost", { rail: f > 0, deep: f === 0 ? 1.4 : 1.6 });
    }
    b.add(roundedSlab(a + 0.6, z0 + 0.6, c - 0.6, z1 - 0.6, 0.3, R - 0.6), "grass", 0, y + 0.32, 0);
    entrance(b, (a + c) / 2 - 2, fz, dir, 0.5);
    top = Math.max(top, y + 0.7);
  }
  // the community kitchen: a round timber pavilion with a glass band and a wide white roof disc
  const kx = x0 + bw + gap / 2, kz = (z0 + z1) / 2, kr = Math.min(gap, D) * 0.36;
  b.cyl("timber", kx, 0, kz, kr, kr, 0.9, 40);
  b.cyl("winWarm", kx, 0.9, kz, kr - 0.1, kr - 0.1, 2.1, 40);
  b.cyl("white", kx, 3.0, kz, kr + 1.4, kr + 1.4, 0.22, 40);
  plate(root, "note", kx, 3.8, kz + dir * (kr + 1.5), 0.8, dir > 0 ? 0 : Math.PI, "#b6763c");
  // a light white canopy on slender posts links every entrance and the pavilion along the street
  const wz = dir > 0 ? fz + 4.2 : fz - 5.8;
  b.add(roundedSlab(x0, wz, x1, wz + 1.6, 0.12, 0.8), "white", 0, 2.9, 0);
  for (let x = x0 + 2; x < x1; x += 5) b.cyl("white", x, 0, wz + 0.8, 0.07, 0.07, 2.9, 10);
  // courtyards between buildings: paving, a tree, benches
  for (let i = 2; i < n; i++) {
    const cx = x0 + i * (bw + gap) - gap / 2;
    b.box("concretePale", cx - gap / 2 + 0.5, 0, z0 + 2, gap - 1, 0.06, D - 4);
    b.add(leafBall(1.5, seed + i, 1), "leafV2", cx, 4.4, (z0 + z1) / 2); b.cyl("barkV2", cx, 0, (z0 + z1) / 2, 0.1, 0.14, 3.6, 8);
    b.box("timber", cx - 1.2, 0, (z0 + z1) / 2 + 2, 2.4, 0.45, 0.5);
  }
  return top;
}

// ---------------------------------------------------------------- adapted residence
export function adapted(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  const { fz, dir } = faceOf(z0, z1, front);
  b.add(roundedSlab(x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4, 0.5, 0.6), "stoneBase", 0, 0, 0);
  let y = 0.5;
  for (let f = 0; f < floors; f++, y += FL) {
    b.add(roundedSlab(x0, z0, x1, z1, FL, 0.25), "facBrick", 0, y, 0);                                   // the old brick body
    punched(b, x0 + 0.8, x1 - 0.8, y + 0.8, 1.6, fz, dir, seed * 3 + f, { bay: 3.0, win: 1.3, sill: true });
    punched(b, x0 + 0.8, x1 - 0.8, y + 0.8, 1.6, fz - dir * (z1 - z0), -dir, seed * 7 + f, { bay: 3.0, win: 1.3, sill: true, lit: 0.3 });
    if (f > 0) {   // new balconies bolted on: a light steel frame, timber deck, part screened
      for (let x = x0 + 2.5, k = 0; x < x1 - 4; x += 6.5, k++) {
        const bz = dir > 0 ? fz : fz - 1.8;
        b.box("roofDeck", x, y - 0.05, bz, 4.2, 0.12, 1.8);
        b.box("aluDark", x, y + 1.0, dir > 0 ? fz + 1.75 : fz - 1.8, 4.2, 0.05, 0.05);
        b.box("glassRail", x, y + 0.07, dir > 0 ? fz + 1.76 : fz - 1.8, 4.2, 0.95, 0.03);
        for (let s = 0; s < 6; s++) b.box("timber", x + (k % 2 ? 0 : 2.9) + s * 0.22, y + 0.07, dir > 0 ? fz + 1.6 : fz - 1.7, 0.1, 2.5, 0.08);
      }
    }
  }
  b.box("concretePale", x0 - 0.3, y, z0 - 0.3, x1 - x0 + 0.6, 0.5, z1 - z0 + 0.6);                        // cornice
  // the added lift tower: glass and a white frame, beside the new level entrance
  const lx = x0 + 2.6, lz = fz + dir * 1.5;
  b.cyl("winDay", lx, 0.5, lz, 1.6, 1.6, y + 0.6, 32);
  b.cyl("white", lx, y + 1.1, lz, 1.9, 1.9, 0.3, 32);
  b.cyl("white", lx, 0, lz, 1.9, 1.9, 0.5, 32);
  entrance(b, x0 + 12, fz, dir, 0.5);
  for (let zz = z0 + 1.5; zz < z1 - 2; zz += 2.6) b.add(new THREE.BoxGeometry(x1 - x0 - 6, 0.08, 1.6), "solar", (x0 + x1) / 2 + 1, y + 1.0, zz + 0.8, 0, -0.35, 0);
  return y + 0.6;
}
