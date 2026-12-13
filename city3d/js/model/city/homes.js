// Homes in 2060: integrated living is the norm, not one special building. Every residential block belongs to the
// same system (care, health, kitchens, shared rooms, accessible entrances), but in different typologies:
//   vertical   — a larger mixed-use block: grocer, pharmacy and care station at street level, a shared floor
//                (kitchen, lounge, care team) above them, homes higher up, a terrace and garden on top.
//   horizontal — smaller buildings around a courtyard, sharing a community kitchen pavilion and a covered walk;
//                the clinic and care services are across the neighbourhood.
//   adapted    — an older brick block renovated and connected: an added lift, level entrance, new balconies.
// One design language: muted concrete, natural wood, recessed balconies with timber privacy screens, punched windows
// (homes are not glass boxes), level entrances with ramps, small public forecourts, restrained planting.
// Simplified geometry, merged per material; no interiors.
import * as THREE from "three";
import { roundedSlab, leafBall } from "../kit.js";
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

// ---------------------------------------------------------------- vertical neighbourhood
export function vertical(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  const { fz, dir } = faceOf(z0, z1, front), body = pick(BODY, seed);
  b.add(roundedSlab(x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4, 0.5, 1.4), "stoneBase", 0, 0, 0);
  // street level: grocer, pharmacy, care station: shopfronts (commercial glazing), a continuous timber canopy
  b.add(roundedSlab(x0, z0, x1, z1, GF - 0.3, 0.8), "facCharcoal", 0, 0.5, 0);
  const n = Math.max(2, Math.round((x1 - x0) / 8)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    b.box(i % 2 ? "winWarm" : "winDay", x0 + i * w + 0.5, 0.6, fz + dir * 0.02 - 0.03, w - 1, GF - 1.2, 0.06);
    b.box("aluDark", x0 + i * w + 0.4, GF - 0.6, fz + dir * 0.03 - 0.05, w - 0.8, 0.1, 0.1);
  }
  b.box("timber", x0, GF - 0.35, dir > 0 ? fz : fz - 2.2, x1 - x0, 0.18, 2.2);
  plate(root, "cross", x0 + w * 1.5, GF + 0.4, fz + dir * 0.06, 1.0, dir > 0 ? 0 : Math.PI, "#2f9a5e");   // pharmacy
  plate(root, "cross", x0 + w * 0.5, GF + 0.4, fz + dir * 0.06, 1.0, dir > 0 ? 0 : Math.PI, "#2f6fbe");   // care station
  entrance(b, x1 - 11, fz, dir, 0.5);
  // the shared floor: kitchen, lounge, care team — timber-clad, larger warm windows
  let y = 0.5 + GF;
  b.add(roundedSlab(x0, z0, x1, z1, FL, 0.8), "timber", 0, y, 0);
  punched(b, x0 + 1, x1 - 1, y + 0.6, 2.0, fz, dir, seed + 3, { bay: 4, win: 3, lit: 0.9 });
  slabLines(b, x0, z0, x1, z1, y);
  y += FL;
  // homes; the top two floors step back from the street to leave a shared terrace
  const step = Math.max(0, floors - 4), back = 3;
  for (let f = 0; f < floors - 2; f++, y += FL) {
    const setback = f >= step && floors > 5;
    const zf = setback ? fz - dir * back : fz, za = dir > 0 ? z0 : z0 + (setback ? back : 0), zb = dir > 0 ? (setback ? z1 - back : z1) : z1;
    b.add(roundedSlab(x0, za, x1, zb, FL, 0.8), body, 0, y, 0);
    slabLines(b, x0, za, x1, zb, y);
    homesFloor(b, x0 + 0.6, x1 - 0.6, y, zf, dir, seed * 3 + f);
    punched(b, x0 + 1, x1 - 1, y + 0.75, 1.6, dir > 0 ? za : zb, -dir, seed * 5 + f, { lit: 0.3 });   // back face
    if (setback && f === step) {   // the terrace on the step: timber deck, pergola, planters
      const tz = dir > 0 ? z1 - back : z0;
      b.box("roofDeck", x0 + 0.5, y - 0.05, tz, x1 - x0 - 1, 0.1, back);
      for (let x = x0 + 2; x < x1 - 1; x += 5) b.box("timber", x, y, dir > 0 ? z1 - 0.4 : z0 + 0.2, 0.18, 2.6, 0.18);
      for (let x = x0 + 1; x < x1 - 1; x += 0.9) b.box("timber", x, y + 2.6, tz, 0.1, 0.12, back);
      for (let x = x0 + 3; x < x1 - 3; x += 7) b.box("grass", x, y + 0.05, dir > 0 ? z1 - 1.1 : z0 + 0.3, 2.4, 0.5, 0.8);
      b.box("glassRail", x0 + 0.5, y + 0.05, dir > 0 ? z1 - 0.1 : z0, x1 - x0 - 1, 1.0, 0.05);
    }
  }
  const sb = floors > 5 ? back : 0;
  roofGarden(b, x0, dir > 0 ? z0 : z0 + sb, x1, dir > 0 ? z1 - sb : z1, y, seed);
  return y + 0.5;
}

// ---------------------------------------------------------------- horizontal neighbourhood
export function horizontal(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  const { fz, dir } = faceOf(z0, z1, front);
  const W = x1 - x0, n = W > 60 ? 3 : 2, gap = 8, bw = (W - gap * (n - 1)) / n, r = rnd(seed);
  let top = 0;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * (bw + gap), c = a + bw, fl = Math.max(2, floors - (i % 2)), clad = (i + seed) % 3 === 0 ? "timber" : pick(BODY, seed + i);
    b.add(roundedSlab(a - 0.3, z0 - 0.3, c + 0.3, z1 + 0.3, 0.5, 1.0), "stoneBase", 0, 0, 0);
    let y = 0.5;
    for (let f = 0; f < fl; f++, y += FL) {
      b.add(roundedSlab(a, z0, c, z1, FL, 0.6), clad, 0, y, 0);
      slabLines(b, a, z0, c, z1, y);
      if (f === 0) punched(b, a + 1, c - 1, y + 0.75, 1.6, fz, dir, seed + i, { bay: 3.6 });
      else homesFloor(b, a + 0.6, c - 0.6, y, fz, dir, seed + i * 7 + f, 2);
      punched(b, a + 1, c - 1, y + 0.75, 1.6, fz - dir * (z1 - z0), -dir, seed + i * 11 + f, { lit: 0.3 });
    }
    b.add(roundedSlab(a - 0.1, z0 - 0.1, c + 0.1, z1 + 0.1, 0.35, 0.8), r() < 0.5 ? "grass" : "roofGrey", 0, y, 0);
    entrance(b, (a + c) / 2 - 2, fz, dir, 0.5);
    top = Math.max(top, y + 0.4);
  }
  // in the first gap: the community kitchen pavilion (single storey, timber, long table glow at night)
  const gx = x0 + bw, gz0 = z0 + 2, gz1 = z1 - 2;
  b.box("timber", gx + 1, 0, gz0, gap - 2, 3.2, gz1 - gz0);
  b.box("winWarm", gx + 1.4, 0.4, dir > 0 ? gz1 + 0.01 : gz0 - 0.07, gap - 2.8, 2.2, 0.06);
  b.box("roofGrey", gx + 0.4, 3.2, gz0 - 0.6, gap - 0.8, 0.25, gz1 - gz0 + 1.2);
  plate(root, "note", gx + gap / 2, 3.9, (dir > 0 ? gz1 : gz0) + dir * 0.7, 0.8, dir > 0 ? 0 : Math.PI, "#b6763c");
  // a covered walk along the street side links every entrance and the pavilion
  const wz = dir > 0 ? fz + 4.2 : fz - 5.8;
  b.box("roofDeck", x0, 2.9, wz, W, 0.12, 1.6);
  for (let x = x0 + 1; x < x1; x += 4) b.box("timber", x, 0, wz + 0.7, 0.16, 2.9, 0.16);
  // the courtyard between buildings: paving, a tree, benches
  for (let i = 1; i < n; i++) {
    const cx = x0 + i * (bw + gap) - gap / 2;
    if (i === 1) continue;
    b.box("concretePale", cx - gap / 2 + 0.5, 0, z0 + 2, gap - 1, 0.06, z1 - z0 - 4);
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
  const lx = x0 + 1, lz = dir > 0 ? fz : fz - 3;
  b.box("winDay", lx, 0.5, lz, 3, y + 0.6, 3);
  for (const [ax, az] of [[0, 0], [2.9, 0], [0, 2.9], [2.9, 2.9]]) b.box("white", lx + ax, 0.5, lz + az, 0.1, y + 0.6, 0.1);
  b.box("white", lx - 0.1, y + 1.1, lz - 0.1, 3.2, 0.3, 3.2);
  entrance(b, x0 + 12, fz, dir, 0.5);
  for (let zz = z0 + 1.5; zz < z1 - 2; zz += 2.6) b.add(new THREE.BoxGeometry(x1 - x0 - 6, 0.08, 1.6), "solar", (x0 + x1) / 2 + 1, y + 1.0, zz + 0.8, 0, -0.35, 0);
  return y + 0.6;
}
