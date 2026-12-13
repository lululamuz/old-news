// Everyday city: apartments, shops, a school, a clinic, a hospital, a pharmacy, a library, a civic hall.
// Simple, quiet geometry merged per material (a handful of draw calls); windows glow at night.
// Each building is also registered as a pickable "place" with a name and a line — no interior, no interview.
import * as THREE from "three";
import { Builder, roundedSlab, leafBall } from "../kit.js";
import { windowBand, plate } from "../places/common.js";
import { vertical, horizontal, adapted, around } from "./homes.js";
import { dogWalker } from "../surroundings-v2.js";

const FL = 3.2;   // floor height
// ordinary homes get a façade colour each (by seed): muted mineral tones, with a contrasting band at the base
const FACADES = ["facTerracotta", "facSage", "facDustyBlue", "facOchre", "facRose", "facCream", "facTeal", "facSlate", "facBrick", "facCharcoal"];
const DOORS = ["doorRed", "doorBlue", "doorGreen", "doorYellow"];
const pick = (list, seed) => list[((seed * 7 + 3) % list.length + list.length) % list.length];

// front: which side faces the street: "+z" | "-z" | "+x" | "-x"
function apartments(b, x0, z0, x1, z1, floors, seed, mat = "plasterWarm", front = "+z") {
  if (mat === "plasterWarm" || mat === "plasterCool") mat = pick(FACADES, seed);   // the plain ones get a colour
  b.add(roundedSlab(x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4, 0.5, 1.6), "stoneBase", 0, -0.06, 0);
  for (let f = 0; f < floors; f++) {
    const y = 0.5 + f * FL;
    b.add(roundedSlab(x0, z0, x1, z1, FL - 0.06 - 1.2, 1.4), f === 0 ? "stoneBase" : mat, 0, y + 1.2 + 0.0, 0);   // spandrel above the windows
    b.add(roundedSlab(x0 + 0.25, z0 + 0.25, x1 - 0.25, z1 - 0.25, 1.14, 1.2), "concretePale", 0, y, 0);              // recessed core behind glass
    windowBand(b, x0 + 1.4, x1 - 1.4, y + 0.05, 1.1, z1 - 0.2, { bay: 3, seed: seed * 31 + f, lit: 0.45 });
    windowBand(b, x0 + 1.4, x1 - 1.4, y + 0.05, 1.1, z0 + 0.2, { bay: 3, seed: seed * 37 + f, lit: 0.35 });
    if (z1 - z0 > 6) {
      windowBand(b, z0 + 1.4, z1 - 1.4, y + 0.05, 1.1, x0 + 0.2, { face: "x", bay: 3, seed: seed * 41 + f, lit: 0.3 });
      windowBand(b, z0 + 1.4, z1 - 1.4, y + 0.05, 1.1, x1 - 0.2, { face: "x", bay: 3, seed: seed * 43 + f, lit: 0.3 });
    }
    if (f > 0 && f % 1 === 0) {                                                       // balconies on the street side
      const fz = front === "-z" ? z0 - 1.2 : z1;
      b.box("concretePale", x0 + 2, y - 0.04, fz, x1 - x0 - 4, 0.14, 1.2);
      b.box("glassRail", x0 + 2, y + 0.1, front === "-z" ? z0 - 1.2 : z1 + 1.16, x1 - x0 - 4, 0.9, 0.04);
      // planters along some balconies
      if ((seed + f) % 3 === 0) for (let px = x0 + 3; px < x1 - 3; px += 4.5) b.box("grass", px, y + 0.1, front === "-z" ? z0 - 1.0 : z1 + 0.6, 1.2, 0.35, 0.4);
    }
  }
  // entrance: a coloured door and canopy on the street side
  {
    const fz = front === "-z" ? z0 - 0.06 : z1 + 0.02, cx = (x0 + x1) / 2, door = pick(DOORS, seed + 1);
    b.box(door, cx - 1.1, 0.5, fz, 2.2, 2.5, 0.06);
    b.box(door, cx - 1.8, 3.1, front === "-z" ? z0 - 1.4 : z1, 3.6, 0.14, 1.4);
  }
  const top = 0.5 + floors * FL - 0.06;
  b.add(roundedSlab(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1, 0.4, 1.5), "roofGrey", 0, top, 0);
  roof(b, x0, z0, x1, z1, top + 0.4, seed);
  return 0.5 + floors * FL + 0.4;
}

// what's on the roof: a green roof, solar panels, or a shared terrace with a pergola (by seed); plus a plant room
function roof(b, x0, z0, x1, z1, y, seed) {
  const w = x1 - x0, d = z1 - z0, kind = ((seed * 5) % 3 + 3) % 3;
  if (kind === 0) {                                   // green roof with a path
    b.box("grass", x0 + 1, y, z0 + 1, w - 2, 0.12, d - 2);
    b.box("concretePale", x0 + 1, y + 0.02, z0 + d / 2 - 0.6, w - 2, 0.13, 1.2);
  } else if (kind === 1) {                            // rows of solar panels, tilted south
    for (let zz = z0 + 1.5; zz < z1 - 2; zz += 2.6)
      b.add(new THREE.BoxGeometry(w - 4, 0.08, 1.6), "solar", (x0 + x1) / 2, y + 0.55, zz + 0.8, 0, -0.35, 0);
  } else {                                            // shared terrace: timber deck, pergola, a few planters
    b.box("roofDeck", x0 + 1.5, y, z0 + 1.5, Math.min(14, w - 3), 0.1, d - 3);
    const px0 = x0 + 2, pz0 = z0 + 2, pw = Math.min(10, w - 6), pd = Math.min(6, d - 4);
    for (const [px, pz] of [[px0, pz0], [px0 + pw, pz0], [px0, pz0 + pd], [px0 + pw, pz0 + pd]]) b.box("timber", px, y, pz, 0.2, 2.4, 0.2);
    for (let i = 0; i <= 6; i++) b.box("timber", px0, y + 2.4, pz0 + (pd * i) / 6, pw + 0.2, 0.12, 0.12);
    for (let i = 0; i < 3; i++) b.box("grass", x1 - 3.5 - i * 2.2, y, z1 - 2.6, 1.6, 0.6, 1.6);
  }
  b.box("concretePale", x1 - 6, y, z0 + 1, 4, 2.2, 3);   // stair / plant room
}

function shopRow(b, x0, z0, x1, z1, seed, front = "+z", accents = ["accentLime", "accentOrange", "accentBlue", "fabricSage"], mats = {}) {
  const fz = front === "-z" ? z0 : z1, dir = front === "-z" ? -1 : 1;
  b.add(roundedSlab(x0, z0, x1, z1, 3.6, 0.8), mats.low || "plasterCool", 0, 0, 0);
  b.add(roundedSlab(x0, z0, x1, z1, 2.8, 0.8), mats.up || pick(FACADES, seed + 5), 0, 3.7, 0);
  b.add(roundedSlab(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1, 0.3, 0.9), "roofGrey", 0, 6.5, 0);
  const n = Math.max(1, Math.round((x1 - x0) / 7)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * w;
    b.box(i % 3 === 1 ? "winWarm" : "winDay", xa + 0.4, 0.2, fz + dir * 0.02 - 0.03, w - 0.8, 2.8, 0.06);
    b.box("aluDark", xa + 0.3, 3.0, fz + dir * 0.03 - 0.05, w - 0.6, 0.08, 0.1);
    b.add(new THREE.BoxGeometry(w - 1, 0.06, 1.4), accents[(i + seed) % accents.length], xa + w / 2, 3.25, fz + dir * 0.7, 0, dir * 0.25, 0);   // awning
  }
  windowBand(b, x0 + 1, x1 - 1, 4.4, 1.4, fz + dir * 0.02, { bay: 3.5, seed: seed * 7, lit: 0.5 });
  return 6.8;
}

// which way each building faces (plan x, z): the camera comes in from that side, a little off-axis, so a click
// always lands on the street front, the entrance, or (for corner buildings) the corner on the crossroads
const N = [0.45, -1], S = [0.45, 1];
const FACE = {
  "corner-shops": N, "apts-c1": N, "apts-w1": N, clinic: N, civic: N,
  school: S, "pharmacy-w": S, "apts-w2": S, "apts-e1": S, "apts-e2": S,
  "apts-n1": S, "shops-nw": S, "apts-n2": S, "apts-n3": S, "shops-n": S, "apts-n4": S, hospital: S,
  "apts-s1": N, "apts-s2": N, "apts-s3": N,
  library: [-0.75, 1]   // the entrance side and the corner on the crossroads to its south-west
};

export function buildBackground(M) {
  const root = new THREE.Group(); root.name = "CityBackground";
  const b = new Builder("CityBg", M);
  const reg = [];
  const add = (id, name, blurb, x0, z0, x1, z1, h) => reg.push({ id, name, blurb, center: [(x0 + x1) / 2, h / 2, (z0 + z1) / 2], size: [x1 - x0, h, z1 - z0], face: FACE[id] });

  // ---- centre block, behind the residence
  add("corner-shops", "Corner shops", "A bakery, a florist, a key cutter and a café with two tables outside.", -48, -54, -22, -42, shopRow(b, -48, -54, -22, -42, 1, "-z"));
  add("apts-c1", "Vertical neighbourhood", "White homes stacked above a glass care & health centre, a grocer and a pharmacy; deep balconies keep each home private.", 22, -54, 50, -34, vertical(b, root, 22, -54, 50, -34, 6, 2, "-z"));
  // ---- west centre
  add("apts-w1", "Adapted residence", "An older block renewed in timber: floor-to-ceiling windows behind sliding lattices, a lift, a level entrance, and a glass care & health annex beside it.", -156, -54, -118, -34, adapted(b, root, -156, -54, -118, -34, 7, 3, "-z"));
  {   // school: an L of three floors around a yard with a running track
    const h = apartments(b, -156, -22, -104, -8, 3, 4, "plasterCool", "+z");
    apartments(b, -156, -8, -140, 10, 3, 5, "plasterCool", "+z");
    b.box("accentOrange", -136, 0.004, -4, 30, 0.006, 12); b.box("grass", -132, 0.008, -1.5, 22, 0.006, 7);
    add("school", "Primary school", "Its yard is open to the neighbourhood after four o'clock.", -156, -22, -104, 10, h);
    plate(root, "book", -130, 3.6, -7.95, 1.2, 0, "#3f6a7a");
  }
  {   const h = apartments(b, -112, -54, -72, -38, 2, 6, "stoneBase", "-z");
    add("clinic", "Clinic", "A family doctor, a dentist and a physiotherapy room.", -112, -54, -72, -38, h);
    plate(root, "cross", -92, 4.2, -54.45, 1.2, Math.PI, "#2f9a5e"); }
  {   const h = shopRow(b, -98, -24, -70, -12, 2, "+z", ["accentGreen"]);
    add("pharmacy-w", "Pharmacy", "Open late; the pharmacist knows most people by name.", -98, -24, -70, -12, h);
    plate(root, "cross", -84, 5.2, -11.9, 1.0, 0, "#2f9a5e"); }
  add("apts-w2", "Horizontal neighbourhood", "Low white houses with walled garden courts, sharing a glass care & health pavilion and a community kitchen.", -98, -4, -68, 10, horizontal(b, root, -98, -4, -68, 10, 3, 7, "+z"));
  // ---- east centre
  {   // public services hall: plain concrete, a deep colonnade on the street (it faces north, onto the open street)
    const h = shopRow(b, 68, -50, 108, -24, 3, "-z", ["concrete"], { low: "concrete", up: "concrete" });
    b.box("concrete", 68, 0, -54, 40, 0.2, 4); for (let i = 0; i < 9; i++) b.cyl("concrete", 70 + i * 4.5, 0, -53, 0.3, 0.3, 6.5, 14);
    b.box("concrete", 67.6, 6.5, -54.4, 40.8, 0.5, 4.8);
    add("civic", "Public services hall", "Pensions, housing, transport passes and a person to help with the forms.", 68, -54, 108, -24, h);
    plate(root, "civic", 88, 7.6, -54.45, 1.4, Math.PI, "#3d3b38"); }
  {   // library: a beige ground block under a curved reading room that floats round it, wrapped in
      // pale beige timber slats over glass (warm light behind them at dusk), set in a meadow of tall grass
    const cx = 136, cz = -41, RX = 17, RZ = 11.5, y1 = 4.4, y2 = 9.0;
    b.box("meadow", 114, 0.01, -55, 44, 0.06, 28);
    for (let i = 0; i < 140; i++) {   // tufts of tall grass, kept clear of the path
      const tx = 115 + ((i * 37) % 42), tz = -54 + ((i * 53) % 26);
      if (Math.abs(tx - 128) < 2.2 && tz > -36) continue;
      b.add(new THREE.ConeGeometry(0.35, 0.9 + (i % 3) * 0.25, 5), "crop", tx + (i % 7) * 0.13, 0.45, tz);
    }
    b.box("concretePale", 126.8, 0.02, -36, 2.4, 0.06, 9);                                                 // the path in
    // ground: a beige block, glass at the entrance and along the reading garden
    b.box("beige", 120, 0, -50, 16, y1, 14);
    b.box("winWarm", 125, 0.1, -36.03, 7, 3.4, 0.06);
    b.box("winWarm", 136.03, 0.4, -48, 0.06, 3, 10);
    // the floating reading room: soffit, glass drum, slats round it, a thin roof
    b.add(roundedSlab(cx - RX, cz - RZ, cx + RX, cz + RZ, 0.45, RZ), "timberDark", 0, y1, 0);
    b.add(roundedSlab(cx - RX + 0.5, cz - RZ + 0.5, cx + RX - 0.5, cz + RZ - 0.5, y2 - y1 - 0.45, RZ - 0.5), "winWarm", 0, y1 + 0.45, 0);
    for (const [px, pz, ang] of around(cx - RX + 0.1, cz - RZ + 0.1, cx + RX - 0.1, cz + RZ - 0.1, RZ - 0.1, 0.55))
      b.add(new THREE.BoxGeometry(0.1, y2 - y1 + 0.6, 0.22), "beigeSlat", px, y1 + (y2 - y1 + 0.6) / 2, pz, ang);
    b.add(roundedSlab(cx - RX, cz - RZ, cx + RX, cz + RZ, 0.35, RZ), "beige", 0, y2, 0);
    for (const [x, z] of [[cx + 9, cz + 7], [cx + 13, cz - 3], [cx - 4, cz + 9], [cx + 6, cz - 9]]) b.cyl("aluDark", x, 0, z, 0.16, 0.16, y1, 12);
    // a small study room on the roof at the west end, with a glass-railed terrace
    b.box("beige", cx - RX + 3, y2 + 0.35, cz - 6, 9, 3.6, 12);
    b.box("winWarm", cx - RX + 12.03, y2 + 0.9, cz - 5, 0.06, 2.4, 10);
    b.box("roofDeck", cx - RX + 12, y2 + 0.35, cz - 6, 8, 0.08, 12);
    b.box("glassRail", cx - RX + 20, y2 + 0.43, cz - 6, 0.05, 1.05, 12);
    add("library", "Library", "Books, newspapers in nine languages, and long tables in a reading room that floats over a meadow.", 114, -55, 158, -26, y2 + 4);
    plate(root, "book", 128.5, 3.8, -35.95, 1.3, 0, "#6b4b34"); }
  add("apts-e1", "Vertical neighbourhood", "White homes stacked above a glass care & health centre, a grocer and a pharmacy; deep balconies keep each home private.", 68, -18, 108, 8, vertical(b, root, 68, -18, 108, 8, 7, 8, "+z"));
  add("apts-e2", "Adapted residence", "An older block renewed in timber: floor-to-ceiling windows behind sliding lattices, a lift, a level entrance, and a glass care & health annex beside it.", 116, -16, 156, 8, adapted(b, root, 116, -16, 156, 8, 5, 9, "+z"));
  // ---- north
  add("apts-n1", "Vertical neighbourhood", "White homes stacked above a glass care & health centre, a grocer and a pharmacy; deep balconies keep each home private.", -156, -122, -118, -76, vertical(b, root, -156, -122, -118, -76, 9, 10, "+z"));
  {   const h = shopRow(b, -108, -98, -70, -74, 4, "+z");
    add("shops-nw", "Shops & pharmacy", "Groceries, a hardware store and a second pharmacy.", -108, -98, -70, -74, h);
    plate(root, "cross", -74, 5.2, -73.9, 0.9, 0, "#2f9a5e"); }
  add("apts-n2", "Horizontal neighbourhood", "Low white houses with walled garden courts, sharing a glass care & health pavilion and a community kitchen.", -108, -124, -70, -104, horizontal(b, root, -108, -124, -70, -104, 3, 11, "+z"));
  add("apts-n3", "Adapted residence", "An older block renewed in timber: floor-to-ceiling windows behind sliding lattices, a lift, a level entrance, and a glass care & health annex beside it.", -50, -122, -26, -76, adapted(b, root, -50, -122, -26, -76, 6, 12, "+z"));
  add("shops-n", "Shops", "A tailor, a noodle bar, a bicycle shop.", 14, -84, 50, -72, shopRow(b, 14, -84, 50, -72, 5, "+z"));
  add("apts-n4", "Horizontal neighbourhood", "Low white houses with walled garden courts, sharing a glass care & health pavilion and a community kitchen.", 14, -122, 50, -94, horizontal(b, root, 14, -122, 50, -94, 3, 13, "+z"));
  {   // hospital: pure white. A low podium of white bands and glass ribbons, a garden on its roof, and a calm tower
      // with rounded ends, white fins and a helipad; a wide curved canopy over the drop-off
    const W = "hospWhite";
    b.add(roundedSlab(70, -122, 150, -84, 0.5, 6), W, 0, 0, 0);
    for (let f = 0; f < 2; f++) {
      const y = 0.5 + f * 4.2;
      b.add(roundedSlab(71, -121, 149, -85, 3.0, 5), "winDay", 0, y, 0);                                   // glass ribbon
      b.add(roundedSlab(70, -122, 150, -84, 1.2, 6), W, 0, y + 3.0, 0);                                     // white band
    }
    b.add(roundedSlab(72, -120, 148, -86, 0.15, 5), "grass", 0, 8.9, 0);                                    // roof garden
    for (const [x, z] of [[78, -90], [142, -90], [78, -116], [142, -116], [110, -88]]) {
      b.cyl("barkV2", x, 9, z, 0.1, 0.14, 2.6, 8); b.add(leafBall(1.3, x | 0, 1), "leafV2", x, 12, z);
    }
    let y = 9.0;
    const T = [86, -116, 134, -94], R = 11;
    for (let f = 0; f < 7; f++, y += 3.6) {
      b.add(roundedSlab(T[0] - 0.6, T[1] - 0.6, T[2] + 0.6, T[3] + 0.6, 0.5, R + 0.6), W, 0, y, 0);       // slab band
      b.add(roundedSlab(T[0], T[1], T[2], T[3], 3.1, R), "frost", 0, y + 0.5, 0);
      for (const [px, pz, ang] of around(T[0] - 0.05, T[1] - 0.05, T[2] + 0.05, T[3] + 0.05, R, 1.4))
        b.add(new THREE.BoxGeometry(0.12, 3.1, 0.5), W, px, y + 0.5 + 1.55, pz, ang);
    }
    b.add(roundedSlab(T[0] - 0.6, T[1] - 0.6, T[2] + 0.6, T[3] + 0.6, 0.6, R + 0.6), W, 0, y, 0);
    b.cyl("hospWhite", 120, y + 0.6, -105, 6, 6, 0.3, 48); b.cyl("roofGrey", 120, y + 0.62, -105, 5.2, 5.2, 0.3, 48);  // helipad
    b.cyl("hospWhite", 120, y + 0.64, -105, 4.4, 4.4, 0.3, 48);
    // the drop-off: a wide, thin curved canopy on slender white columns, a level entrance
    b.add(roundedSlab(92, -84, 128, -76, 0.25, 4), W, 0, 4.2, 0);
    for (const x of [96, 110, 124]) b.cyl(W, x, 0, -78.5, 0.18, 0.18, 4.2, 16);
    b.box("winWarm", 100, 0.5, -84.03, 20, 3.0, 0.06);
    const h = y + 1;
    add("hospital", "Hospital", "A general hospital with a garden on its roof and a day-care ward; the care teams in every neighbourhood work with it.", 70, -122, 150, -76, h);
    plate(root, "cross", 110, y - 2, -93.2, 2.2, 0, "#2f6fbe"); }
  // ---- south edge
  add("apts-s1", "Horizontal neighbourhood", "Low white houses with walled garden courts, sharing a glass care & health pavilion and a community kitchen.", -150, 104, -82, 126, horizontal(b, root, -150, 108, -82, 126, 2, 16, "-z"));
  add("apts-s2", "Adapted residence", "An older block renewed in timber: floor-to-ceiling windows behind sliding lattices, a lift, a level entrance, and a glass care & health annex beside it.", 70, 104, 150, 126, adapted(b, root, 70, 108, 150, 126, 3, 17, "-z"));
  add("apts-s3", "Horizontal neighbourhood", "Low white houses with walled garden courts, sharing a glass care & health pavilion and a community kitchen.", -42, 106, 46, 126, horizontal(b, root, -42, 110, 46, 126, 2, 18, "-z"));

  // street trees: rows along every pavement, gaps at crossings and around the residence plaza
  const t = new Builder("StreetTrees", M);
  const trees = [[-130, 13], [-90, 13], [-30, 27], [40, 27], [90, 13], [130, 13], [-120, -68], [-40, -55], [30, -68], [120, -55], [-50.4, 60], [52, -30], [-50.4, -90], [52, 90]];
  const near = (x, z, d) => trees.some(([a, c]) => Math.hypot(a - x, c - z) < d);
  const crossX = [-57.9, 57.9], crossZ = [19.6, -61.9];
  for (const z of [13, 27, -68, -55]) for (let x = -156; x <= 156; x += 17) {
    if (crossX.some((c) => Math.abs(x - c) < 11) || (Math.abs(x) < 36 && z > 0) || near(x, z, 9)) continue;
    trees.push([x, z]);
  }
  for (const x of [-50.4, -65.4, 50.2, 65.6]) for (let z = -122; z <= 126; z += 17) {
    if (crossZ.some((c) => Math.abs(z - c) < 11) || near(x, z, 9)) continue;
    trees.push([x, z]);
  }
  trees.forEach(([x, z], i) => {
    t.cyl("barkV2", x, 0, z, 0.08, 0.13, 3.4, 8);
    t.add(leafBall(1.4, i * 3 + 1, 1), i % 4 === 0 ? "blossomV2" : "leafV2", x, 4.4, z);
    t.add(leafBall(1.0, i * 5 + 2, 1), i % 4 === 0 ? "blossomV2" : "leafV2b", x + 0.8, 4.0, z + 0.4);
    t.cyl("metalDark", x, 0.004, z, 0.7, 0.7, 0.02, 20);
  });
  // people walking their dogs along the pavements, kept clear of trees, lamps, crossings and the residence plaza
  const dw = new Builder("DogWalkers", M);
  const lamps = [];
  for (let x = -150; x <= 150; x += 24) if (Math.abs(x) > 52 || x % 48 === 0) lamps.push([x, 13.6], [x + 12, 25.6], [x, -55.9], [x + 12, -67.9]);
  for (let z = -114; z <= 120; z += 26) lamps.push([-51.9, z], [63.9, z + 13]);
  const busy = trees.concat(lamps);
  const clear = (x, z, axis) => busy.every(([a, c]) => Math.hypot(a - x, c - z) > 2.0) && !(Math.abs(x) < 46 && z > 0 && z < 30)
    && !(axis === "x" ? [-57.9, 57.9].some((cx) => Math.abs(x - cx) < 8.5) : [19.6, -61.9].some((cz) => Math.abs(z - cz) < 8.5));   // not on a crossing
  const lines = [[14.6, "x"], [24.6, "x"], [-66.8, "x"], [-56.6, "x"], [-63.4, "z"], [-52.8, "z"], [52.6, "z"], [63.0, "z"]];
  let n = 0;
  lines.forEach(([v, axis], li) => {
    for (const t of [-118, -84, -36, 12, 44, 92, 128].map((q, i) => q + ((li * 13 + i * 7) % 9) - 4)) {
      if ((li + Math.round(t)) % 3 === 0) continue;                                   // not every spot
      const fwd = (li + n) % 2 ? 1 : -1, x = axis === "x" ? t : v, z = axis === "x" ? v : t;
      const ry = axis === "x" ? (fwd > 0 ? Math.PI / 2 : -Math.PI / 2) : (fwd > 0 ? 0 : Math.PI);
      const dx = axis === "x" ? fwd * 1.5 : 0, dz = axis === "z" ? fwd * 1.5 : 0;
      if (!clear(x, z, axis) || !clear(x + dx, z + dz, axis)) continue;
      dogWalker(dw, x, z, ry, 31 + n++);
    }
  });
  root.add(b.build(), t.build(), dw.build());
  return { root, registry: reg };
}
