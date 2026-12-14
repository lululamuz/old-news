// The street plan: one source of truth for the street sections, lanes, crossings, mobility docks and the
// Rest Network, shared by the ground, the street furniture, the vehicles and the system layers.
//
// Section of every street, from the building line to the centre:
//   clear walking zone (3 m, nothing in it) · furnishing zone (1.6 m by the kerb: trees, lamps, benches, docks)
//   · kerb · POP! slow lane (1.4 m, painted) · HOP! lane (2.7 m) · HOP! lane · slow lane · kerb · …
// Avenues A and B are district roads (HOP! Pro and HOP! Mini); cross streets C and D are neighbourhood roads (HOP! Mini).

export const BOUNDS = { X0: -165, X1: 165, Z0: -130, Z1: 135 };
export const STREETS = {
  A: { axis: "x", c0: 15.5, c1: 23.7, level: "district" }, B: { axis: "x", c0: -66.0, c1: -57.8, level: "district" },
  C: { axis: "z", c0: -62.0, c1: -53.8, level: "neighbourhood" }, D: { axis: "z", c0: 53.8, c1: 62.0, level: "neighbourhood" }
};
export const WALK = 4.6, FURN = 0.95, CLEAR_MID = 3.1, SLOW = 1.4, HOP_IN = 2.75;

// the four kerbs of each street, with everything measured from them (side: -1 = the c0 kerb, +1 = the c1 kerb)
export const SIDES = [];
for (const [k, s] of Object.entries(STREETS)) for (const side of [-1, 1]) {
  const kerb = side < 0 ? s.c0 : s.c1;
  SIDES.push({ id: `${k}${side < 0 ? "0" : "1"}`, street: k, axis: s.axis, side, kerb,
    furn: kerb + side * FURN, walk: kerb + side * CLEAR_MID, edge: kerb + side * WALK,
    slow: kerb - side * SLOW / 2, hop: kerb - side * HOP_IN });
}
export const side = (id) => SIDES.find((s) => s.id === id);
// a point on a side's line at a given position along the street
export const at = (sd, along, line = "furn") => (sd.axis === "x" ? [along, sd[line]] : [sd[line], along]);

// stretches between intersections, along x (for A, B) and along z (for C, D)
export const SEGS = {
  x: [[BOUNDS.X0, STREETS.C.c0], [STREETS.C.c1, STREETS.D.c0], [STREETS.D.c1, BOUNDS.X1]],
  z: [[BOUNDS.Z0, STREETS.B.c0], [STREETS.B.c1, STREETS.A.c0], [STREETS.A.c1, BOUNDS.Z1]]
};

// zebra crossings: the range they cover along the street they cross (7 stripes, 6.3 m)
export const CROSSINGS = [];
for (const k of ["A", "B"]) {
  for (const xc of ["C", "D"]) CROSSINGS.push({ street: k, from: STREETS[xc].c0 - 7.5 }, { street: k, from: STREETS[xc].c1 + 1.2 });
}
for (const k of ["C", "D"]) for (const zc of ["A", "B"]) CROSSINGS.push({ street: k, from: STREETS[zc].c0 - 7.5 }, { street: k, from: STREETS[zc].c1 + 1.2 });
CROSSINGS.push({ street: "A", from: -3.0 });   // in front of the residence
for (const c of CROSSINGS) c.to = c.from + 6.3;

// the residence plaza keeps its own trees, lamps and benches
export const PLAZA = { x0: -46, x1: 46, z0: -24, z1: 15.5 };

// mobility docks: a level boarding edge, a bench under a slim roof, a sign, two POP! bays with charging posts.
// HOP! vehicles stop in the kerb-side lane beside them.
export const DOCKS = [
  { id: "d-res", side: "A0", along: 21, name: "Integrated Residence", serves: "residence" },
  { id: "d-gk", side: "A0", along: -18, name: "Global Kitchen", serves: "residence" },
  { id: "d-w2", side: "A0", along: -84, name: "Homes & primary school", serves: "apts-w2" },
  { id: "d-e1", side: "A0", along: 88, name: "Homes on the east avenue", serves: "apts-e1" },
  { id: "d-exch", side: "A1", along: -108, name: "Exchange Hub", serves: "exchange" },
  { id: "d-gdn", side: "A1", along: 12, name: "Community Garden", serves: "garden" },
  { id: "d-bath", side: "A1", along: 108, name: "Bathhouse", serves: "bathhouse" },
  { id: "d-ah", side: "B0", along: -6, name: "After Hours", serves: "afterhours" },
  { id: "d-shops", side: "B0", along: 32, name: "Shops", serves: "shops-n" },
  { id: "d-hosp", side: "B0", along: 126, name: "Hospital", serves: "hospital" },
  { id: "d-clinic", side: "B1", along: -92, name: "Clinic", serves: "clinic" },
  { id: "d-corner", side: "B1", along: -35, name: "Corner shops", serves: "corner-shops" },
  { id: "d-c1", side: "B1", along: 36, name: "Homes above the care centre", serves: "apts-c1" },
  { id: "d-civic", side: "B1", along: 88, name: "Public services hall", serves: "civic" },
  { id: "d-cw", side: "C0", along: -12, name: "Pharmacy & homes", serves: "pharmacy-w" },
  { id: "d-ce", side: "C1", along: -30, name: "Neighbourhood centre", serves: "corner-shops" },
  { id: "d-dw", side: "D0", along: -12, name: "Neighbourhood centre", serves: "apts-c1" },
  { id: "d-de", side: "D1", along: -100, name: "Hospital, east gate", serves: "hospital" }
];
for (const d of DOCKS) { const sd = side(d.side); d.sd = sd; d.pos = at(sd, d.along); d.stop = at(sd, d.along, "hop"); }

// Rest Pavilions: sheltered seating at important pedestrian and mobility nodes
export const PAVILIONS = [   // ry: the open front (local +z) faces the street
  { at: [-42, 35], ry: Math.PI, name: "Rest pavilion · west crossing" },
  { at: [40, 35], ry: Math.PI, name: "Rest pavilion · east crossing" },
  { at: [74, 35], ry: Math.PI, name: "Rest pavilion · bathhouse corner" },
  { at: [44, 0], ry: Math.PI / 2, name: "Rest pavilion · neighbourhood centre" },
  { at: [110, -73.4], ry: 0, name: "Rest pavilion · hospital" },
  { at: [-6, -75.4], ry: 0, name: "Rest pavilion · After Hours" }
];

// Rest Courtyards: small public courtyards between buildings, with a path to the nearest pavement
// [cx, cz, w, d], trees, toilet?, and paths as rectangles [x0, z0, x1, z1]
export const COURTYARDS = [
  { id: "y-centre", rect: [0, -32, 30, 11], trees: 3, toilet: true, table: true, paths: [[-1.3, -53.2, 1.3, -37.5], [-1.3, -26.5, 1.3, -22]] },
  { id: "y-clinic", rect: [-85, -31, 22, 10], trees: 2, toilet: true, table: true, paths: [[-74, -32.3, -66.6, -29.7]] },
  { id: "y-school", rect: [-130, -28, 30, 9], trees: 3, paths: [[-115, -29.2, -66.6, -26.8]] },
  { id: "y-nw", rect: [-113, -88, 7, 20], trees: 2, paths: [[-114.2, -78, -111.8, -70.6]] },
  { id: "y-shops", rect: [32, -89, 32, 8], trees: 3, table: true, paths: [[48, -90.2, 49.2, -87.8]] },
  { id: "y-exch", rect: [-110, 98, 40, 9], trees: 3, toilet: true, paths: [[-90, 96.8, -66.6, 99.2]] },
  { id: "y-south", rect: [4, 101, 48, 7], trees: 4, table: true, paths: [[-49.2, 99.8, -20, 102.2], [28, 99.8, 49.2, 102.2]] },
  { id: "y-bath", rect: [110, 97, 30, 9], trees: 3, toilet: true, paths: [[66.6, 95.8, 95, 98.2]] },
  { id: "y-east", rect: [148, 60, 16, 30], trees: 4, toilet: true, table: true, paths: [[146.8, 28.3, 149.2, 45]] },
  { id: "y-west", rect: [-152, 62, 14, 30], trees: 4, paths: [[-153.2, 28.3, -150.8, 47]] },
  { id: "y-e12", rect: [112, -4, 6, 22], trees: 2, paths: [[110.8, 7, 113.2, 10.9]] },
  { id: "y-w1", rect: [-115, -46, 5, 14], trees: 1, paths: [] }
];

// Rest Pockets: a bench with a back and arms, room for a wheelchair beside it, a planter; about every 60 m
export const POCKETS = [];
// street trees and lamps, kept clear of crossings, docks and pockets
export const TREES = [], LAMPS = [];
{
  const busyAlong = (sd, a, gap) => CROSSINGS.some((c) => c.street === sd.street && a > c.from - gap && a < c.to + gap)
    || DOCKS.some((d) => d.side === sd.id && Math.abs(d.along - a) < 6.2 + gap)
    || (Object.values(STREETS).some((s) => s.axis !== sd.axis && a > s.c0 - WALK - gap && a < s.c1 + WALK + gap));
  const inPlaza = (x, z) => x > PLAZA.x0 && x < PLAZA.x1 && z > PLAZA.z0 && z < PLAZA.z1 + 2;
  for (const sd of SIDES) {
    const [a0, a1] = sd.axis === "x" ? [BOUNDS.X0 + 4, BOUNDS.X1 - 4] : [BOUNDS.Z0 + 4, BOUNDS.Z1 - 4];
    const used = [];
    const free = (a, r) => !used.some((u) => Math.abs(u - a) < r);
    // pockets first, about every 60 m
    for (let a = a0 + 22 + (sd.id.charCodeAt(0) % 3) * 9; a < a1; a += 60) {
      let b = a; while (b < a1 && busyAlong(sd, b, 2)) b += 3;
      const [x, z] = at(sd, b); if (inPlaza(x, z) || b >= a1) continue;
      POCKETS.push({ side: sd.id, along: b, pos: [x, z], water: POCKETS.length % 3 === 0 }); used.push(b);
    }
    // lamps every 24 m, trees every 12 m in between, all in the furnishing zone
    for (let a = a0 + 6; a < a1; a += 24) {
      if (busyAlong(sd, a, 1) || !free(a, 3.5)) continue;
      const [x, z] = at(sd, a); if (inPlaza(x, z)) continue;
      LAMPS.push([x, z]); used.push(a);
    }
    for (let a = a0 + 12; a < a1; a += 12) {
      if (busyAlong(sd, a, 1.5) || !free(a, 3.5)) continue;
      const [x, z] = at(sd, a); if (inPlaza(x, z)) continue;
      TREES.push([x, z]); used.push(a);
    }
  }
}
