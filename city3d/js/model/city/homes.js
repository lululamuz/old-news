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
import { roundedSlab, roundedRectShape, ringSlab, leafBall } from "../kit.js";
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

// ---------------------------------------------------------------- the language of the homes
// Monolithic white volumes in render, stacked and offset; very few openings toward the street (a small square window,
// deep recessed loggias with the glass set far back), so home life stays private; walled garden courts with one tree;
// some roofs finished with a scalloped parapet over a glass balustrade.

// a white volume with crisp edges
function volume(b, x0, z0, x1, z1, y, h) { b.add(roundedSlab(x0, z0, x1, z1, h, 0.12), "stucco", 0, y, 0); }

// a deep loggia cut into a face: shadowed reveals, glass set back at the bottom of the recess, a thin rail
function deepLoggia(b, cx, w, y, h, fz, dir, lit) {
  b.box("stuccoShade", cx - w / 2, y, fz + dir * 0.04 - 0.02, w, h, 0.04);
  b.box(lit ? "winWarm" : "winDay", cx - w / 2 + 0.3, y + 0.1, fz + dir * 0.06 - 0.02, w - 0.6, h - 0.6, 0.04);
  b.box("stucco", cx - w / 2 - 0.25, y - 0.05, fz + dir * 0.3 - 0.3, 0.25, h + 0.1, 0.6);                // reveals
  b.box("stucco", cx + w / 2, y - 0.05, fz + dir * 0.3 - 0.3, 0.25, h + 0.1, 0.6);
  b.box("stucco", cx - w / 2 - 0.25, y + h, fz + dir * 0.3 - 0.3, w + 0.5, 0.25, 0.6);                    // head
  // privacy: a frosted balustrade, curtains drawn part-way, and on some loggias a sliding timber screen
  b.box("frostRail", cx - w / 2, y + 0.05, fz + dir * 0.55 - 0.02, w, 1.0, 0.03);
  const hsh = Math.abs(Math.sin(cx * 12.9898 + y * 78.233) * 43758.5453) % 1, ww = w - 0.6, cw = ww * (0.22 + hsh * 0.2);
  b.box("curtain", cx - ww / 2, y + 0.1, fz + dir * 0.09 - 0.02, cw, h - 0.65, 0.03);
  b.box("curtain", cx + ww / 2 - cw * 0.7, y + 0.1, fz + dir * 0.09 - 0.02, cw * 0.7, h - 0.65, 0.03);
  if (hsh > 0.55) {
    const sx0 = hsh > 0.78 ? cx - w / 2 + 0.05 : cx, sw = w / 2 - 0.05;
    for (let x = sx0; x < sx0 + sw - 0.04; x += 0.12) b.box("restWood", x, y + 0.05, fz + dir * 0.45 - 0.03, 0.05, h - 0.1, 0.06);
    b.box("restWood", sx0, y + h - 0.12, fz + dir * 0.45 - 0.04, sw, 0.06, 0.08);
  }
}

// a small square window, deep-set (the only opening on a large blank wall)
function squareWindow(b, cx, y, s, fz, dir, lit) {
  b.box("stuccoShade", cx - s / 2 - 0.12, y - 0.12, fz + dir * 0.03 - 0.015, s + 0.24, s + 0.24, 0.03);
  b.box(lit ? "winWarm" : "winDay", cx - s / 2, y, fz + dir * 0.05 - 0.02, s, s, 0.04);
  b.box("curtain", cx - s / 2, y + s * 0.35, fz + dir * 0.08 - 0.015, s, s * 0.65, 0.02);   // a café curtain: light in, eyes out
}

// a scalloped parapet along a face: concave curved bays, each `w` wide, over a glass balustrade
function scallops(b, x0, x1, y, h, fz, dir) {
  const n = Math.max(1, Math.round((x1 - x0) / 3.2)), w = (x1 - x0) / n, R = w * 0.8, half = Math.asin(w / 2 / R), c = R * Math.cos(half);
  for (let i = 0; i < n; i++) {
    const cx = x0 + w * (i + 0.5);
    const g = new THREE.CylinderGeometry(R, R, h, 14, 1, true, dir > 0 ? Math.PI - half : -half, 2 * half);
    b.add(g, "stuccoDS", cx, y + h / 2, fz + dir * c);
    b.box("stucco", cx + w / 2 - 0.06, y, fz - 0.05, 0.12, h, 0.12);                                      // seams
  }
  b.box("frostRail", x0, y - 1.05, fz + dir * 0.02, x1 - x0, 1.05, 0.03);
}

// a walled garden court: low white walls, a lawn, one tree, two chairs
function gardenCourt(b, x0, z0, x1, z1, seed) {
  b.box("lawn", x0 + 0.2, 0.02, z0 + 0.2, x1 - x0 - 0.4, 0.05, z1 - z0 - 0.4);
  b.box("stucco", x0, 0, z0, x1 - x0, 2.4, 0.25); b.box("stucco", x0, 0, z1 - 0.25, x1 - x0, 2.4, 0.25);
  b.box("stucco", x0, 0, z0, 0.25, 2.4, z1 - z0); b.box("stucco", x1 - 0.25, 0, z0, 0.25, 2.4, z1 - z0);
  const tx = x0 + (x1 - x0) * 0.3, tz = (z0 + z1) / 2;
  b.cyl("barkV2", tx, 0, tz, 0.14, 0.22, 2.2, 8);
  b.add(leafBall(1.7, seed, 1), "olive", tx, 3.4, tz); b.add(leafBall(1.2, seed + 3, 1), "olive", tx + 0.9, 3.0, tz + 0.4);
  for (const k of [0, 1]) b.box("white", x0 + (x1 - x0) * 0.6 + k * 1.6, 0.05, tz - 0.4, 0.8, 0.5, 0.8);
}

// ---------------------------------------------------------------- care & health: the visible part of the system
// Every neighbourhood has one: an almost entirely glass pavilion (floor-to-ceiling panes, slim white mullions),
// rounded corners, a thin white roof that overhangs, a blue cross. Warm light inside; it glows at night.
// a ring of floor-to-ceiling clear glass round a rounded plan, with slim aluminium mullions
export function glassSkin(b, x0, z0, x1, z1, r, y, ph, rr) {
  for (const [px, pz, ang] of around(x0, z0, x1, z1, r, 1.6)) {
    b.add(new THREE.BoxGeometry(1.56, ph, 0.04), rr() < 0.3 ? "winWarm" : "careGlass", px, y + ph / 2, pz, ang);
    b.add(new THREE.BoxGeometry(0.05, ph, 0.08), "alu", px + Math.cos(ang) * 0.79, y + ph / 2, pz - Math.sin(ang) * 0.79, ang);
  }
}
// a white roof plate with a big "+" cut through its middle, glazed in blue glass with a blue rim; returns the roof top
export function crossRoof(b, x0, z0, x1, z1, r, rt, over = 0.7, mat = "white") {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = Math.min(x1 - x0, z1 - z0) * 0.8, t = L / 3;
  const sh = roundedRectShape(x0 - over, z0 - over, x1 + over, z1 + over, r + over), hole = new THREE.Path();
  const pts = [[cx - t / 2, cz - L / 2], [cx + t / 2, cz - L / 2], [cx + t / 2, cz - t / 2], [cx + L / 2, cz - t / 2], [cx + L / 2, cz + t / 2], [cx + t / 2, cz + t / 2],
    [cx + t / 2, cz + L / 2], [cx - t / 2, cz + L / 2], [cx - t / 2, cz + t / 2], [cx - L / 2, cz + t / 2], [cx - L / 2, cz - t / 2], [cx - t / 2, cz - t / 2]];
  pts.forEach(([px, pz], i) => i ? hole.lineTo(px, -pz) : hole.moveTo(px, -pz));
  sh.holes.push(hole);
  const roof = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false, curveSegments: 14 }); roof.rotateX(-Math.PI / 2);
  b.add(roof, mat, 0, rt, 0);
  const top = rt + 0.4;
  b.box("skyGlass", cx - t / 2, top - 0.12, cz - L / 2, t, 0.06, L); b.box("skyGlass", cx - L / 2, top - 0.12, cz - t / 2, (L - t) / 2, 0.06, t);
  b.box("skyGlass", cx + t / 2, top - 0.12, cz - t / 2, (L - t) / 2, 0.06, t);
  pts.forEach(([ax, az], i) => {
    const [bx, bz] = pts[(i + 1) % pts.length], w = 0.32;
    b.box("crossBlue", Math.min(ax, bx) - w / 2, top - 0.02, Math.min(az, bz) - w / 2, Math.abs(bx - ax) + w, 0.14, Math.abs(bz - az) + w);
  });
  return top;
}

export function carePavilion(b, root, x0, z0, x1, z1, floors, front = "+z", seed = 1) {
  // glass on every side (full-height clear panes, slim aluminium mullions) between thin white floor plates
  const { fz, dir } = faceOf(z0, z1, front), r = Math.min(x1 - x0, z1 - z0) * 0.3, H = 3.8, rr = rnd(seed * 13 + 5);
  b.add(roundedSlab(x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6, 0.3, r + 0.6), "white", 0, 0, 0);
  b.add(roundedSlab(x0 + 0.4, z0 + 0.4, x1 - 0.4, z1 - 0.4, 0.05, Math.max(0.2, r - 0.4)), "concretePale", 0, 0.3, 0);
  let y = 0.3;
  for (let f = 0; f < floors; f++, y += H) {
    glassSkin(b, x0, z0, x1, z1, r, y, H - 0.22, rr);
    b.add(roundedSlab(x0 - 0.7, z0 - 0.7, x1 + 0.7, z1 + 0.7, f === floors - 1 ? 0.4 : 0.22, r + 0.7), "white", 0, y + H - 0.22, 0);
  }
  plate(root, "cross", (x0 + x1) / 2, y - 0.7, fz + dir * 1.0, 1.4, dir > 0 ? 0 : Math.PI, "#2f6fbe");
  return y + 0.2;
}

// ---------------------------------------------------------------- vertical neighbourhood
// a stack of offset white volumes over a two-storey glass care & health base; grocer and pharmacy beside it
export function vertical(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  const { fz, dir } = faceOf(z0, z1, front), w = x1 - x0, d = z1 - z0, r = rnd(seed);
  b.add(roundedSlab(x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4, 0.3, 0.6), "stoneBase", 0, 0, 0);
  // the base: care & health (glass, two floors) at one end, the grocer and pharmacy recessed under the volumes
  const cw = Math.min(w * 0.45, 18), cz0 = dir > 0 ? z1 - Math.min(d * 0.6, 14) : z0, cz1 = dir > 0 ? z1 : z0 + Math.min(d * 0.6, 14);
  carePavilion(b, root, x0 + 1, cz0 + (dir > 0 ? 0 : 1), x0 + 1 + cw, cz1 - (dir > 0 ? 1 : 0), 2, front, seed);
  const sx0 = x0 + cw + 3, base = 0.3 + 2 * 3.8;
  // beside it, a white block for the grocer and pharmacy: a deep-set shopfront under a long overhang
  const recess = 3, sz0 = dir > 0 ? z0 + 1 : z0 + 1 + recess, sz1 = dir > 0 ? z1 - 1 - recess : z1 - 1;
  volume(b, sx0, sz0, x1, sz1, 0.3, base - 0.3);
  volume(b, sx0, z0 + 1, x1, z1 - 1, 4.1, base - 4.1);                                                         // the overhang above
  b.box("winDay", sx0 + 1, 0.5, (dir > 0 ? sz1 : sz0) + dir * 0.02 - 0.03, x1 - sx0 - 2, 3.4, 0.06);
  plate(root, "cross", sx0 + 3, 2.6, (dir > 0 ? sz1 : sz0) + dir * 0.06, 0.9, dir > 0 ? 0 : Math.PI, "#2f9a5e");
  entrance(b, x1 - 9, fz, dir, 0.3);
  // the homes: white volumes above the base, each shifted, with deep loggias and a few square windows
  let y = base, top = 0;
  const blocks = Math.max(1, Math.min(3, Math.round((floors - 2) / 2)));
  for (let k = 0; k < blocks; k++) {
    const fl = k === blocks - 1 ? Math.max(1, floors - 2 - 2 * (blocks - 1)) : 2, h = fl * FL;
    const inset = k * 1.2, ox = (k % 2 ? 1 : -1) * Math.min(3, w * 0.08);
    const bx0 = Math.max(x0, x0 + inset + ox + (k === 0 ? cw * 0.0 : 0)), bx1 = Math.min(x1, x1 - inset + ox);
    const bz0 = z0 + (dir > 0 ? inset * 0.5 : inset), bz1 = z1 - (dir > 0 ? inset : inset * 0.5);
    volume(b, bx0, bz0, bx1, bz1, y, h);
    const ff = dir > 0 ? bz1 : bz0;
    for (let f = 0; f < fl; f++) {
      const yy = y + f * FL + 0.4, n = Math.max(1, Math.floor((bx1 - bx0) / 7));
      for (let i = 0; i < n; i++) {
        const cx = bx0 + (bx1 - bx0) * (i + 0.5) / n;
        if ((i + f + k + seed) % 3 === 0) squareWindow(b, cx, yy + 0.6, 1.3, ff, dir, r() < 0.4);
        else deepLoggia(b, cx, 4.2, yy, 2.4, ff, dir, r() < 0.45);
      }
      squareWindow(b, (bx0 + bx1) / 2, yy + 0.6, 1.2, dir > 0 ? bz0 : bz1, -dir, r() < 0.3);   // the back: one small window a floor
    }
    y += h;
    if (k === blocks - 1) scallops(b, bx0 + 0.3, bx1 - 0.3, y, 1.3, ff, dir);
    top = y;
  }
  b.add(roundedSlab(x0 + 3, z0 + 3, x0 + w * 0.5, z1 - 3, 0.1, 0.5), "grass", 0, top, 0);
  return top + 1.3;
}

// ---------------------------------------------------------------- horizontal neighbourhood
// low white houses with walled garden courts; a glass care & health pavilion and a white community kitchen between them
export function horizontal(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  const { fz, dir } = faceOf(z0, z1, front), r = rnd(seed);
  const W = x1 - x0, D = z1 - z0, n = W > 60 ? 3 : 2, gap = 10, bw = (W - gap * (n - 1)) / n;
  let top = 0;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * (bw + gap), c = a + bw, fl = Math.max(2, floors - (i % 2));
    const courtD = Math.min(7, D * 0.35), hz0 = dir > 0 ? z0 : z0 + courtD, hz1 = dir > 0 ? z1 - courtD : z1;
    b.add(roundedSlab(a - 0.3, z0 - 0.3, c + 0.3, z1 + 0.3, 0.3, 0.4), "stoneBase", 0, 0, 0);
    // a ground floor set back under the volume above (glass deep in the shadow), then the white upper volume, offset
    volume(b, a, hz0, c, hz1, 0.3, 0.3);
    b.box("winWarm", a + 1, 0.6, (dir > 0 ? hz1 : hz0) - dir * 2.2 - 0.03, bw - 2, 2.6, 0.06);
    volume(b, a + 0.8, hz0 + 0.8, c - 0.8, hz1 - 0.8 - (dir > 0 ? 2 : -2) * 0, 0.6, 0.2);
    let y = 3.4;
    const sh = (i % 2 ? 1.5 : -1.5);
    volume(b, a + sh, hz0, c + sh, hz1, y, (fl - 1) * FL);
    const ff = dir > 0 ? hz1 : hz0;
    for (let f = 0; f < fl - 1; f++) {
      const yy = y + f * FL + 0.4;
      squareWindow(b, a + sh + bw * 0.25, yy + 0.7, 1.2, ff, dir, r() < 0.4);
      deepLoggia(b, a + sh + bw * 0.68, Math.min(5, bw * 0.4), yy, 2.4, ff, dir, r() < 0.45);
    }
    y += (fl - 1) * FL;
    if ((i + seed) % 2 === 0) scallops(b, a + sh + 0.3, c + sh - 0.3, y, 1.1, ff, dir);
    // the walled garden court in front, with its tree
    gardenCourt(b, a, dir > 0 ? z1 - courtD : z0, c, dir > 0 ? z1 : z0 + courtD, seed + i);
    entrance(b, a + bw * 0.7, dir > 0 ? z1 : z0, dir, 0.3);
    top = Math.max(top, y + 1.1);
  }
  // between the first two houses: the care & health pavilion (glass); between the next two, the community kitchen
  const g0 = x0 + bw + 1, g1 = x0 + bw + gap - 1;
  carePavilion(b, root, g0, z0 + D * 0.2, g1, z1 - D * 0.2, 1, front, seed);
  if (n > 2) {
    const k0 = x0 + 2 * bw + gap + 1, k1 = k0 + gap - 2;
    volume(b, k0, z0 + D * 0.25, k1, z1 - D * 0.25, 0, 3.6);
    b.box("winWarm", k0 + 0.8, 0.3, (dir > 0 ? z1 - D * 0.25 : z0 + D * 0.25) + dir * 0.02 - 0.03, k1 - k0 - 1.6, 2.6, 0.06);
    plate(root, "note", (k0 + k1) / 2, 3.1, (dir > 0 ? z1 - D * 0.25 : z0 + D * 0.25) + dir * 0.05, 0.7, dir > 0 ? 0 : Math.PI, "#b6763c");
  }
  return top;
}

// ---------------------------------------------------------------- adapted residence
export function adapted(b, root, x0, z0, x1, z1, floors, seed, front = "+z") {
  // an older block renewed in a Japanese timber language: dark charred-timber end walls and floor bands, the long
  // faces opened up into floor-to-ceiling glass in a shoji rhythm, sliding koshi lattices (light hinoki) in front of
  // some bays for privacy, a thin eave at every floor, engawa-like decks, and a deep, thin roof
  const { fz, dir } = faceOf(z0, z1, front), r = rnd(seed);
  if (x1 - x0 >= 34) {   // the care & health annex takes the end of the plot (narrow plots: in the next building)
    const X1 = x1; x1 = x1 - 16;
    carePavilion(b, root, x1 + 2.5, z0 + 2, X1 - 1, z1 - 2, Math.min(2, Math.max(1, floors - 4)), front, seed);
  }
  const D = z1 - z0, END = 1.2, BAY = 1.8, IN = 0.5;   // glass set IN back under the eaves
  b.add(roundedSlab(x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4, 0.5, 0.4), "stoneBase", 0, 0, 0);
  let y = 0.5;
  for (let f = 0; f < floors; f++, y += FL) {
    const h = FL - 0.35;
    b.box("timberDark", x0, y, z0 + IN, x1 - x0, h, D - 2 * IN);                                            // the core
    b.box("timberDark", x0, y, z0, END, h, D); b.box("timberDark", x1 - END, y, z0, END, h, D);             // end walls
    for (const [face, d] of [[fz, dir], [fz - dir * D, -dir]]) {
      const gz = face - d * IN, n = Math.floor((x1 - x0 - 2 * END) / BAY), pad = (x1 - x0 - 2 * END - n * BAY) / 2;
      for (let i = 0; i < n; i++) {
        const bx = x0 + END + pad + i * BAY;
        b.box(r() < 0.45 ? "winWarm" : "winDay", bx + 0.04, y + 0.05, gz + d * 0.02 - 0.02, BAY - 0.08, h - 0.1, 0.04);   // floor-to-ceiling pane
        b.box("hinokiTub", bx - 0.035, y, gz + d * 0.05 - 0.035, 0.07, h, 0.07);                                    // mullion
        b.box("hinokiTub", bx, y + 2.05, gz + d * 0.05 - 0.03, BAY, 0.05, 0.06);                                     // shoji transom
        if (d === dir && (i + f + seed) % 5 < 2)                                                                     // koshi lattice: privacy
          for (let sx = bx + 0.06; sx < bx + BAY - 0.05; sx += 0.13) b.box("hinokiTub", sx, y + 0.05, gz + d * 0.25 - 0.03, 0.05, h - 0.1, 0.06);
      }
      // the eave over each floor's glass, and an engawa deck on alternate floors
      b.box("hinokiTub", x0 - 0.2, y + h - 0.02, d > 0 ? face - IN : face - 0.9, x1 - x0 + 0.4, 0.08, IN + 0.9);
      if (f > 0 && f % 2 === 1 && d === dir) {
        b.box("hinokiTub", x0 + END, y - 0.05, d > 0 ? face - IN : face - 0.7, x1 - x0 - 2 * END, 0.1, IN + 0.7);
        b.box("timberDark", x0 + END, y + 0.95, d > 0 ? face + 0.65 : face - 0.7, x1 - x0 - 2 * END, 0.06, 0.06);
        for (let px = x0 + END; px <= x1 - END; px += 1.8) b.box("timberDark", px, y + 0.05, d > 0 ? face + 0.65 : face - 0.7, 0.06, 0.95, 0.06);
      }
    }
    b.box("timberDark", x0 - 0.05, y + h, z0 + IN - 0.05, x1 - x0 + 0.1, 0.35, D - 2 * IN + 0.1);           // floor band
  }
  // a deep, thin roof with a timber fascia, solar panels on top
  b.box("facCharcoal", x0 - 1.4, y, z0 - 1.4, x1 - x0 + 2.8, 0.22, D + 2.8);
  b.box("hinokiTub", x0 - 1.42, y - 0.12, z0 - 1.42, x1 - x0 + 2.84, 0.14, D + 2.84);
  for (let zz = z0 + 1.5; zz < z1 - 2; zz += 2.6) b.add(new THREE.BoxGeometry(x1 - x0 - 6, 0.08, 1.6), "solar", (x0 + x1) / 2 + 1, y + 0.6, zz + 0.8, 0, -0.35, 0);
  // the added lift: a glass cylinder in a timber cage, beside the new level entrance
  const lx = x0 + 2.6, lz = fz + dir * 1.5;
  b.cyl("winDay", lx, 0.5, lz, 1.5, 1.5, y + 0.4, 32);
  for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2; b.box("hinokiTub", lx + Math.cos(t) * 1.6 - 0.04, 0.5, lz + Math.sin(t) * 1.6 - 0.04, 0.08, y + 0.4, 0.08); }
  b.cyl("timberDark", lx, y + 0.9, lz, 1.9, 1.9, 0.3, 32);
  entrance(b, x0 + 12, fz, dir, 0.5);
  return y + 0.8;
}
