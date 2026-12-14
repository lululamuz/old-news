// The Integrated Residence, built procedurally at 1:1 (metres).
// Quiet modernism: light concrete slabs with softened corners, deep recessed glazing, glass balustrades,
// a timber-slat Global Kitchen pavilion, a stepped top floor with a shared terrace and roof garden.
//
// Returns a Group "IntegratedResidence" whose direct children are the named components in config.components.
// Each component is independent (own meshes, own materials where it animates), exactly like a GLB would be.
import * as THREE from "three";
import { Builder, F, roundedSlab, discSlab, leafBall, person } from "./kit.js";
import { signTexture } from "../materials.js";

// floor levels (top of slab) — ground, care, amenities, three apartment floors, roof
export const LEVELS = [0, 4.4, 7.7, 11.0, 14.3, 17.6, 20.9];
const X0 = -10, X1 = 16, Z0 = -9, ZF = 8.4;          // main block: west, east, north, glazing line (south)
const ZF5 = 4.2;                                      // top floor steps back: a shared terrace in front
const KC = { x: -18.6, z: 1.6, r: 7.2, h: 7.7 };       // Global Kitchen pavilion: centre, radius, height

export function buildResidence(M) {
  const root = new THREE.Group();
  root.name = "IntegratedResidence";
  const lights = [];          // warm interior point lights, registered per component

  root.add(structure(M));
  root.add(frontFacade(M));
  root.add(sideFacade(M));
  root.add(roof(M));
  root.add(market(M, lights));
  root.add(care(M, lights));
  root.add(amenities(M, lights));
  root.add(apartments(M, lights));
  root.add(kitchen(M, lights));
  root.add(elevator(M));
  root.add(garden(M));

  // hang each light inside the component it belongs to
  for (const l of lights) root.getObjectByName(l.component).add(l.light);
  return root;
}

function warm(component, x, y, z, intensity = 40, distance = 14, color = 0xffc488) {
  const light = new THREE.PointLight(color, intensity * 1.8, distance * 1.25, 2);   // evening: interiors read warmer than the daylight outside
  light.position.set(x, y, z);
  light.name = component + "_Light";
  return { component, light };
}

/* ---------------- StructuralFrame: slabs, columns, core, back and end walls, balustrades ---------------- */
function structure(M) {
  const b = new Builder("StructuralFrame", M);
  // ground plinth of the building
  b.slab("concreteM", X0 - 0.6, Z0 - 0.6, X1 + 0.6, 9.3, 0.18, 0.18, 3);
  // floor slabs: generous rounded edges; balconies get deeper on the homes above
  for (let i = 1; i < LEVELS.length - 1; i++) {
    const y = LEVELS[i], front = i >= 3 ? 10.3 : 9.5;
    b.slab("concreteM", X0 - 0.45, Z0 - 0.45, X1 + 0.45, front, y, 0.42, i >= 3 ? 3.2 : 2.6);
  }
  // columns (round, slim), set back from the glass
  for (let i = 0; i < 5; i++) for (const x of [-4.5, 3.8, 10]) for (const z of [-2.2, 5.8]) {
    const y0 = LEVELS[i], y1 = LEVELS[i + 1] - 0.42;
    b.cyl("concrete", x, y0, z, 0.22, 0.22, y1 - y0, 20);
  }
  // north (back) wall with ribbon windows, west wall — solid parts of the shell
  for (let i = 0; i < 6; i++) {
    const y0 = LEVELS[i], h = LEVELS[i + 1] - y0 - 0.42, zf = i === 5 ? ZF5 : ZF;
    b.box("concreteWarm", X0, y0, Z0, X1 - X0, 0.9, 0.3);
    b.box("concreteWarm", X0, y0 + h - 0.5, Z0, X1 - X0, 0.5, 0.3);
    b.box("glass", X0, y0 + 0.9, Z0 + 0.12, X1 - X0, h - 1.4, 0.05);
    for (let x = X0 + 2; x < X1; x += 3.2) b.box("concreteWarm", x, y0 + 0.9, Z0, 0.3, h - 1.4, 0.3);
    if (i > 0) b.box("concreteWarm", X0, y0, Z0, 0.3, h, zf - Z0);                // west wall above the kitchen
    else b.box("concreteWarm", X0, y0, Z0, 0.3, h, 2);
  }
  // glass balustrades on every balcony / slab edge
  for (let i = 1; i < 6; i++) {
    const y = LEVELS[i], front = i >= 3 ? 10.3 : 9.5;
    b.add(railArc(X0 - 0.45 + 0.15, X1 + 0.45 - 0.15, front - 0.15, i >= 3 ? 3.0 : 2.4), "glassRail", 0, y, 0);
    b.box("metalLight", X0 + 2, y + 1.05, front - 0.2, X1 - X0 - 4, 0.04, 0.05);
  }
  // terrace balustrade on the top-floor setback
  b.add(railArc(X0, X1, 10.15, 3.0), "glassRail", 0, LEVELS[5], 0);
  // the lift & stair core (concrete back, glass front so the lift shows)
  b.box("concrete", 0.7, 0, -8.7, 0.3, LEVELS[6] + 1.6, 3.6);
  b.box("concrete", 3.9, 0, -8.7, 0.3, LEVELS[6] + 1.6, 3.6);
  // entrance canopy
  b.slab("concreteM", -1.8, 8.2, 5.2, 11.2, 3.7, 0.22, 1.2);
  return b.build();
}

// a glass balustrade following a rounded slab edge (front edge + both rounded corners)
function railArc(x0, x1, zFront, r) {
  const shape = [];
  const seg = 8;
  for (let i = 0; i <= seg; i++) { const a = Math.PI - (i / seg) * Math.PI / 2; shape.push([x0 + r + Math.cos(a) * r, zFront - r + Math.sin(a) * r]); }
  for (let i = 0; i <= seg; i++) { const a = Math.PI / 2 - (i / seg) * Math.PI / 2; shape.push([x1 - r + Math.cos(a) * r, zFront - r + Math.sin(a) * r]); }
  const pos = [], h = 1.05;
  for (let i = 0; i < shape.length - 1; i++) {
    const [ax, az] = shape[i], [bx, bz] = shape[i + 1];
    pos.push(ax, 0, az, bx, 0, bz, bx, h, bz, ax, 0, az, bx, h, bz, ax, h, az);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2));
  g.computeVertexNormals();
  return g;
}

/* ---------------- FrontFacade: the glazed south front of each floor + the kitchen's curved front ---------------- */
function frontFacade(M) {
  const group = new THREE.Group();
  group.name = "FrontFacade";
  // one panel per floor so the cutaway can peel them away floor by floor
  for (let i = 0; i < 6; i++) {
    const b = new Builder(`FrontFacade_L${i}`, M), y0 = LEVELS[i] + (i === 0 ? 0.18 : 0), h = LEVELS[i + 1] - 0.42 - y0;
    const zf = i === 5 ? ZF5 : ZF, xa = X0 + 0.3, xb = X1;
    // full-height glass between slim mullions; a transom at door height
    b.box("glass", xa, y0, zf - 0.03, xb - xa, h, 0.05);
    for (let x = xa; x <= xb + 0.01; x += 1.6) b.box("metal", x - 0.03, y0, zf - 0.07, 0.06, h, 0.12);
    b.box("metal", xa, y0 + 2.4, zf - 0.07, xb - xa, 0.05, 0.12);
    // a band of timber-faced spandrel on the residential floors (warmth, without pattern for its own sake)
    if (i >= 3) b.box("wood", xa, y0 + h - 0.32, zf - 0.08, xb - xa, 0.32, 0.1);
    if (i === 0) {
      // entrance: glazed double door, set in
      b.box("metalDark", 0.9, y0, zf - 0.09, 2.4, 2.6, 0.08);
      b.box("glass", 1.0, y0, zf - 0.04, 2.2, 2.5, 0.05);
    }
    group.add(b.build({ cloneMaterials: true }));
  }
  // the kitchen's curved front: storefront glass below, vertical timber slats above, and its sign
  const k = new Builder("FrontFacade_Kitchen", M);
  const a0 = 0.05 * Math.PI, a1 = 0.95 * Math.PI;
  const r = KC.r;
  for (let a = a0; a < a1; a += 0.1) {
    const xA = KC.x + Math.cos(a) * r, zA = KC.z + Math.sin(a) * r, xB = KC.x + Math.cos(a + 0.1) * r, zB = KC.z + Math.sin(a + 0.1) * r;
    const len = Math.hypot(xB - xA, zB - zA), ang = -Math.atan2(zB - zA, xB - xA);
    k.add(new THREE.BoxGeometry(len, 3.5, 0.05), "glass", (xA + xB) / 2, 0.2 + 1.75, (zA + zB) / 2, ang);
    k.add(new THREE.BoxGeometry(0.06, 3.5, 0.1), "metalDark", xA, 0.2 + 1.75, zA, ang);
  }
  for (let a = a0; a < a1; a += 0.028) {
    const x = KC.x + Math.cos(a) * (r + 0.08), z = KC.z + Math.sin(a) * (r + 0.08);
    k.add(new THREE.BoxGeometry(0.07, 3.75, 0.16), "wood", x, 3.9 + 1.875, z, -a + Math.PI / 2);
  }
  k.add(new THREE.CylinderGeometry(r + 0.18, r + 0.18, 0.18, 64, 1, true, Math.PI / 2 - a1, a1 - a0), "woodDark", KC.x, 3.85, KC.z);
  const kg = k.build({ cloneMaterials: true });
  // sign: "Global Kitchen", quiet white letters on the timber
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05),
    new THREE.MeshStandardMaterial({ map: signTexture("Global Kitchen", { color: "#fbf7ef", font: "600 120px 'DM Sans', sans-serif" }), transparent: true, roughness: 0.6, emissive: 0xfff4e4, emissiveIntensity: 0.25, emissiveMap: null }));
  const sa = Math.PI * 0.62;
  sign.position.set(KC.x + Math.cos(sa) * (r + 0.32), 5.7, KC.z + Math.sin(sa) * (r + 0.32));
  sign.rotation.y = Math.PI / 2 - sa;
  sign.name = "FrontFacade_KitchenSign";
  kg.add(sign);
  group.add(kg);
  return group;
}

/* ---------------- SideFacade: the east end, with punched windows ---------------- */
function sideFacade(M) {
  const group = new THREE.Group();
  group.name = "SideFacade";
  for (let i = 0; i < 6; i++) {
    const b = new Builder(`SideFacade_L${i}`, M), y0 = LEVELS[i] + (i === 0 ? 0.18 : 0), h = LEVELS[i + 1] - 0.42 - y0;
    const zf = i === 5 ? ZF5 : ZF, x = X1 - 0.3, len = zf - Z0;
    // concrete with two tall windows, deep reveals
    const w1 = [Z0 + 2.2, Z0 + 2.2 + 2.2], w2 = [zf - 5.4, zf - 3.2];
    b.box("concreteWarm", x, y0, Z0, 0.3, h, w1[0] - Z0);
    b.box("concreteWarm", x, y0, w1[1], 0.3, h, w2[0] - w1[1]);
    b.box("concreteWarm", x, y0, w2[1], 0.3, h, zf - w2[1]);
    for (const w of [w1, w2]) {
      b.box("concreteWarm", x, y0, w[0], 0.3, 0.8, w[1] - w[0]);
      b.box("concreteWarm", x, y0 + h - 0.35, w[0], 0.3, 0.35, w[1] - w[0]);
      b.box("glass", x + 0.12, y0 + 0.8, w[0], 0.05, h - 1.15, w[1] - w[0]);
      b.box("metal", x + 0.1, y0 + 0.8, w[0], 0.1, 0.05, w[1] - w[0]);
    }
    if (i === 0) { b.box("glass", x + 0.12, y0, zf - 2.8, 0.05, 2.6, 2.6); }   // market side door
    group.add(b.build({ cloneMaterials: true }));
  }
  return group;
}

/* ---------------- Roof: roof slab, parapet, lift overrun ---------------- */
function roof(M) {
  const b = new Builder("Roof", M);
  b.slab("concreteM", X0 - 0.45, Z0 - 0.45, X1 + 0.45, ZF5 + 0.9, LEVELS[6], 0.45, 2.8);
  b.box("concreteWarm", 0.5, LEVELS[6], -8.8, 3.8, 2.6, 3.8);                     // lift overrun
  b.box("metalLight", 0.6, LEVELS[6] + 2.6, -8.7, 3.6, 0.08, 3.6);
  return b.build();
}

/* ---------------- MarketAndPharmacy (+ lobby furnishings) — ground floor ---------------- */
function market(M, lights) {
  const b = new Builder("MarketAndPharmacy", M), y = 0.18, ceil = LEVELS[1] - 0.42;
  b.box("terrazzo", X0 + 0.3, y, Z0 + 0.3, X1 - X0 - 0.6, 0.02, ZF - Z0 - 0.3);
  // partitions: pharmacy | lobby | market
  b.box("plaster", -1.4, y, Z0 + 0.3, 0.12, ceil - y, 6.2);
  b.box("plaster", 4.4, y, Z0 + 0.3, 0.12, ceil - y, 9.6);

  // market: gondola shelves, produce tables with colour, chillers, checkout
  const goods = ["accentOrange", "accentRed", "accentGreen", "white", "fabricSand", "accentBlue", "accentLime"];
  for (const z of [-5.4, -2.6, 0.2]) F.shelf(b, 10.2, y, z, 6.4, 1.6, 0.5, 0, "white", goods);
  for (let x = 5.6; x < 15.5; x += 1.4) { b.box("glowCool", x, y + 0.05, Z0 + 0.35, 1.25, 1.95, 0.05); b.box("white", x, y, Z0 + 0.4, 1.3, 2.05, 0.7); }
  [[7.2, 4.4], [10.2, 4.4], [13.2, 4.4]].forEach(([x, z], i) => {
    b.rbox("woodLight", x, y, z, 2.0, 0.78, 1.1, 0.04);
    for (let c = 0; c < 6; c++) b.rbox(goods[(c + i) % 3], x - 0.75 + (c % 3) * 0.75, y + 0.78, z - 0.27 + Math.floor(c / 3) * 0.55, 0.6, 0.12, 0.45, 0.03);
  });
  F.counter(b, 13.6, y, 6.9, 2.4, 0.7, 0, "woodLight");
  b.box("screen", 13.0, y + 0.92, 6.75, 0.3, 0.22, 0.02);
  for (let x = 6; x < 15.5; x += 2.2) F.ceilingLight(b, x + 0.9, ceil, 0.5, 1.6, 0.18);

  // pharmacy: counter, lit shelves, a bench to wait on
  F.counter(b, -6, y, 3.2, 4.2, 0.7, 0, "white", "woodLight", 1.0);
  F.shelf(b, -6, y, Z0 + 0.6, 7.4, 2.2, 0.4, 0, "white", ["white", "accentGreen", "accentBlue", "white", "fabricOat"]);
  F.bench(b, -5.6, y, 6.6, 2.4, 0, "woodLight");
  F.plant(b, -9.0, y, 6.8, 1.2);
  for (let x = -9; x < -1.5; x += 2.1) F.ceilingLight(b, x + 0.9, ceil, 1.2, 1.4, 0.18);
  // lobby: post wall, bench, a big plant
  b.box("woodLight", -1.25, y, -2.2, 0.06, 2.2, 3.2);
  F.bench(b, 1.4, y, 5.6, 2.2, 0, "wood");
  F.plant(b, 3.6, y, 6.6, 1.5);
  F.ceilingLight(b, 1.9, ceil, 2.5, 3.6, 0.3);
  // green cross outside the pharmacy — one bright, useful accent
  b.box("pharmacyGreen", -8.95, 3.0, ZF + 0.3, 0.7, 0.22, 0.08);
  b.box("pharmacyGreen", -8.71, 2.76, ZF + 0.3, 0.22, 0.7, 0.08);

  lights.push(warm("MarketAndPharmacy", 10, 3.4, 2, 26, 13, 0xfff0dc), warm("MarketAndPharmacy", -5.6, 3.4, 2, 20, 10), warm("MarketAndPharmacy", 1.8, 3.4, 4, 16, 8));
  const g = b.build();
  g.add(people(M, "MarketAndPharmacy_People", [[8, y, 1.6], [11.4, y, -1], [13.6, y, 6.2], [-6, y, 4.2], [-4.4, y, 6.6, true], [2.2, y, 3.8]]));
  return g;
}

/* ---------------- IntegratedCare — first floor ---------------- */
function care(M, lights) {
  const b = new Builder("IntegratedCare", M), y = LEVELS[1], ceil = LEVELS[2] - 0.42;
  b.box("woodFloor", X0 + 0.3, y, Z0 + 0.3, X1 - X0 - 0.6, 0.02, ZF - Z0 - 0.3);
  b.box("plaster", 4.5, y, Z0 + 0.3, 0.12, ceil - y, 9.2);
  b.box("plaster", 9.6, y, Z0 + 0.3, 0.12, ceil - y, 9.2);
  b.box("glass", 4.5, y, 0.4, 0.05, ceil - y, 7.6);
  // day lounge: armchairs around low tables, a long sofa, rug, plants
  F.rug(b, -4.6, y, 2.4, 7.2, 5.2, "fabricOat");
  F.sofa(b, -4.6, y, -0.2, 3.0, 0, "fabricSand");
  F.armchair(b, -7.4, y, 2.6, Math.PI / 2, "fabricSage");
  F.armchair(b, -1.8, y, 2.6, -Math.PI / 2, "fabricSage");
  F.armchair(b, -5.4, y, 5.2, Math.PI, "fabricClay");
  F.armchair(b, -3.6, y, 5.2, Math.PI, "fabricSand");
  b.rbox("woodLight", -4.6, y, 2.5, 1.6, 0.4, 0.9, 0.05);
  F.plant(b, -9.0, y, -0.6, 1.4); F.plant(b, 2.6, y, 6.8, 1.3);
  // care station
  F.counter(b, 2.2, y, -1.6, 3.0, 0.7, 0, "woodLight", "white", 1.05);
  b.box("screen", 1.6, y + 1.07, -1.7, 0.45, 0.3, 0.03);
  // consultation: desk, two chairs, an examination couch (soft, domestic)
  F.table(b, 7.0, y, -2.5, 1.5, 0.8, 0, "woodLight");
  F.chair(b, 7.0, y, -3.3, 0, "fabricInk"); F.chair(b, 7.0, y, -1.6, Math.PI, "fabricSand");
  b.rbox("fabricOat", 7.0, y + 0.35, 3.2, 0.8, 0.3, 2.0, 0.06); b.cbox("woodLight", 7.0, y, 3.2, 0.7, 0.35, 1.8);
  // exercise studio: mats, parallel bars, balls
  for (let i = 0; i < 3; i++) b.rbox("fabricSage", 11.2 + i * 1.5, y, 2.4, 1.2, 0.04, 2.0, 0.02);
  b.cyl("metalLight", 13.4, y, -2, 0.03, 0.03, 0.95, 8); b.cyl("metalLight", 13.4, y, -5, 0.03, 0.03, 0.95, 8);
  b.cyl("metalLight", 14.4, y, -2, 0.03, 0.03, 0.95, 8); b.cyl("metalLight", 14.4, y, -5, 0.03, 0.03, 0.95, 8);
  b.add(new THREE.CylinderGeometry(0.025, 0.025, 3, 8), "metalLight", 13.4, y + 0.95, -3.5, 0, Math.PI / 2);
  b.add(new THREE.CylinderGeometry(0.025, 0.025, 3, 8), "metalLight", 14.4, y + 0.95, -3.5, 0, Math.PI / 2);
  b.sphere("accentLime", 11.0, y + 0.33, 5.6, 0.33); b.sphere("fabricClay", 11.8, y + 0.28, 6.1, 0.28);
  for (let x = -8; x < 15; x += 3.2) F.ceilingLight(b, x, ceil, 1.6, 1.2, 1.2);
  lights.push(warm("IntegratedCare", -4.6, ceil - 0.4, 2.4, 22, 11), warm("IntegratedCare", 9.5, ceil - 0.4, 1.5, 16, 10));
  const g = b.build();
  g.add(people(M, "IntegratedCare_People", [[-4.6, y, -0.1, true], [-7.3, y, 2.6, true], [-1.9, y, 2.6, true], [2.2, y, -0.6], [7.0, y, -1.5, true], [12.6, y, 2.6], [-3.6, y, 5.1, true]]));
  return g;
}

/* ---------------- SharedAmenities — second floor ---------------- */
function amenities(M, lights) {
  const b = new Builder("SharedAmenities", M), y = LEVELS[2], ceil = LEVELS[3] - 0.42;
  b.box("terrazzo", X0 + 0.3, y, Z0 + 0.3, X1 - X0 - 0.6, 0.02, ZF - Z0 - 0.3);
  b.box("plaster", -3.4, y, Z0 + 0.3, 0.12, ceil - y, 9.4);
  b.box("glass", -3.4, y, 0.6, 0.05, ceil - y, 7.6);
  // laundry: machines along the back wall, a folding table
  for (let i = 0; i < 4; i++) {
    b.rbox("white", -9.0 + i * 1.3, y, -8.0, 0.62, 0.9, 0.62, 0.04);
    b.cyl("metalDark", -9.0 + i * 1.3, y + 0.42, -7.68, 0.2, 0.2, 0.02, 20);
  }
  F.table(b, -6.6, y, -2, 2.4, 0.9, 0, "white");
  F.chair(b, -7.4, y, 0.2, Math.PI, "fabricSand"); F.chair(b, -5.8, y, 0.2, Math.PI, "fabricInk");
  F.plant(b, -9.2, y, 6.6, 1.2);
  // library lounge: tall shelves full of books, two sofas, a long reading table
  F.shelf(b, 2.3, y, Z0 + 0.6, 8.6, 2.3, 0.36, 0, "woodLight", ["accentRed", "fabricSand", "accentBlue", "white", "fabricSage", "accentOrange", "fabricOat", "woodDark"]);
  F.sofa(b, -0.4, y, 3.6, 2.6, Math.PI / 2, "fabricClay");
  F.sofa(b, 3.4, y, 3.6, 2.6, -Math.PI / 2, "fabricSand");
  F.rug(b, 1.5, y, 3.6, 3.4, 3.2, "fabricSage");
  F.table(b, 1.6, y, -2.2, 4.2, 1.0, 0, "wood");
  for (let i = 0; i < 4; i++) { F.chair(b, 0.2 + i * 0.95, y, -3.0, 0); F.chair(b, 0.2 + i * 0.95, y, -1.4, Math.PI); }
  F.floorLamp(b, -0.6, y, 5.8);
  // workshop & play corner: a big craft table, soft play blocks in colour
  F.table(b, 12.4, y, -2.6, 3.0, 1.3, 0, "woodLight");
  for (let i = 0; i < 3; i++) { F.stool(b, 11.4 + i, y, -3.6); F.stool(b, 11.4 + i, y, -1.6); }
  F.rug(b, 12.4, y, 3.6, 4.6, 3.6, "fabricOat");
  [["accentLime", 11.2, 3.0], ["accentOrange", 12.2, 4.4], ["accentBlue", 13.4, 3.2], ["fabricClay", 14.0, 4.6], ["accentRed", 12.8, 2.6]].forEach(([m, x, z], i) => b.rbox(m, x, y, z, 0.5, 0.4 + (i % 2) * 0.25, 0.5, 0.08));
  for (let x = -8; x < 15; x += 3.2) F.ceilingLight(b, x, ceil, 1.4, 1.2, 1.2);
  lights.push(warm("SharedAmenities", 1.5, ceil - 0.4, 2, 22, 11), warm("SharedAmenities", 12, ceil - 0.4, 1, 16, 9));
  const g = b.build();
  g.add(people(M, "SharedAmenities_People", [[-6.6, y, -1.0], [-0.4, y, 3.6, true], [1.2, y, -1.4, true], [3.1, y, -1.4, true], [12.4, y, -1.6, true], [12.0, y, 3.4], [-8.2, y, -6.8]]));
  return g;
}

/* ---------------- PrivateApartments — third, fourth, fifth floors ---------------- */
function apartments(M, lights) {
  const b = new Builder("PrivateApartments", M);
  const palettes = [["fabricSand", "fabricSage"], ["fabricClay", "fabricOat"], ["fabricInk", "fabricSand"], ["fabricSage", "fabricClay"]];
  for (let L = 3; L <= 5; L++) {
    const y = LEVELS[L], ceil = LEVELS[L + 1] - 0.42, zf = L === 5 ? ZF5 : ZF;
    b.box("woodFloor", X0 + 0.3, y, Z0 + 0.3, X1 - X0 - 0.6, 0.02, zf - Z0 - 0.3);
    b.box("plaster", X0 + 0.3, y, -5.4, 0.7 + 0.4, ceil - y, 0.12);              // corridor wall
    b.box("plaster", 4.2, y, -5.4, X1 - 4.2 - 0.3, ceil - y, 0.12);
    b.box("plaster", -3.6, y, -5.4, 4.3, ceil - y, 0.12);
    const walls = [-3.6, 4.2, 10.1];
    for (const x of walls) b.box("plaster", x, y, -5.4, 0.12, ceil - y, zf - (-5.4));
    // four homes per floor (three on the stepped top floor)
    const units = L === 5 ? [[-9.7, -3.6], [4.2, 10.1], [10.1, 15.7]] : [[-9.7, -3.6], [-3.6, 0.7], [4.2, 10.1], [10.1, 15.7]];
    units.forEach(([u0, u1], i) => {
      const cx = (u0 + u1) / 2, w = u1 - u0, depth = zf - (-5.4), p = palettes[(i + L) % palettes.length];
      F.rug(b, cx, y, -5.4 + depth * 0.62, Math.min(w - 1, 3.2), 2.2, p[1]);
      F.bed(b, cx - (w > 5 ? 1.3 : 0), y, -4.0, 0, w > 5 ? 1.6 : 1.4);
      F.sofa(b, cx + (w > 5 ? 0.6 : 0), y, zf - 2.4, Math.min(2.2, w - 1.2), Math.PI, p[0]);
      F.table(b, u0 + 1.0, y, zf - 4.6, 0.9, 0.9, 0, "woodLight");
      F.chair(b, u0 + 1.0, y, zf - 5.4, 0); F.chair(b, u0 + 1.0, y, zf - 3.8, Math.PI);
      F.counter(b, u1 - 0.45, y, -1.8, 2.4, 0.6, Math.PI / 2, "white", "woodLight");
      F.floorLamp(b, u1 - 0.6, y, zf - 0.8);
      F.plant(b, u0 + 0.5, y, zf - 0.6, 1.1);
      F.ceilingLight(b, cx, ceil, -1.2, 1.0, 1.0, "glowWarm");
      // balcony: two chairs, a planter
      if (L < 5 || true) {
        F.chair(b, cx - 0.5, y, zf + 0.9, Math.PI * 0.85, "woodLight");
        F.chair(b, cx + 0.5, y, zf + 0.9, Math.PI * 1.15, "woodLight");
        b.rbox("concreteWarm", u1 - 0.8, y, zf + 1.1, 0.9, 0.45, 0.45, 0.06);
        b.add(leafBall(0.32, cx + L), "leaf", u1 - 0.8, y + 0.62, zf + 1.1);
      }
    });
    lights.push(warm("PrivateApartments", 3, ceil - 0.4, 0, 20, 12));
  }
  const g = b.build();
  g.add(people(M, "PrivateApartments_People", [
    [-6.5, LEVELS[3], ZF - 2.4, true], [7.2, LEVELS[3], ZF + 0.9, true], [12.9, LEVELS[4], ZF - 1.2],
    [-2.6, LEVELS[4], ZF - 4.6, true], [7.2, LEVELS[5], ZF5 - 2.4, true], [-6.6, LEVELS[5], ZF5 + 2.4]
  ]));
  return g;
}

/* ---------------- GlobalKitchen — the warm Japanese-modernist dining hall ---------------- */
function kitchen(M, lights) {
  const b = new Builder("GlobalKitchen", M), { x: cx, z: cz, r, h } = KC;
  b.add(discSlab(cx, cz, r + 0.6, 0.18, 64), "concreteM", 0, 0, 0);
  b.add(discSlab(cx, cz, r - 0.05, 0.02, 64), "woodFloor", 0, 0.18, 0);
  // the back of the drum: timber-lined concrete, with a high window band
  const back0 = Math.PI * 1.02, back1 = Math.PI * 1.98;
  b.add(new THREE.CylinderGeometry(r + 0.15, r + 0.15, h - 0.6, 64, 1, true, Math.PI / 2 - back1, back1 - back0), "concreteWarm", cx, (h - 0.6) / 2 + 0.18, cz);
  b.add(new THREE.CylinderGeometry(r - 0.05, r - 0.05, h - 0.9, 64, 1, true, Math.PI / 2 - back1, back1 - back0), "wood", cx, (h - 0.9) / 2 + 0.2, cz);
  // roof: a concrete disc, then the timber ceiling with glulam beams
  b.add(discSlab(cx, cz, r + 0.45, 0.4, 64), "concreteM", 0, h - 0.4, 0);
  b.add(discSlab(cx, cz, r - 0.05, 0.06, 64), "woodLight", 0, h - 0.48, 0);
  for (let dx = -r + 0.9; dx < r - 0.6; dx += 1.05) {
    const len = 2 * Math.sqrt(Math.max(0.2, r * r - dx * dx)) - 0.3;
    b.cbox("wood", cx + dx, h - 0.78, cz, 0.16, 0.32, len);
  }
  b.cbox("woodDark", cx, h - 1.0, cz, 2 * r - 0.6, 0.28, 0.22);                // one primary beam across

  // the open kitchen: back counter with hob and sink, shelving, a hood; an island with stools
  const kz = cz - 4.4;
  F.counter(b, cx, 0.18, kz, 7.2, 0.7, 0, "woodLight", "terrazzo");
  b.cbox("metalDark", cx - 1.5, 1.08, kz, 0.9, 0.02, 0.5);                       // hob
  b.cbox("metal", cx + 1.3, 1.06, kz, 0.7, 0.03, 0.45);                          // sink
  b.rbox("metalLight", cx - 1.5, 2.4, kz, 1.4, 0.5, 0.75, 0.05);                  // hood
  b.cyl("metalLight", cx - 1.5, 2.9, kz, 0.12, 0.12, h - 3.4, 12);
  F.shelf(b, cx + 2.2, 1.5, kz - 0.25, 3.0, 1.2, 0.28, 0, "woodLight", ["ceramic", "accentOrange", "ceramic", "fabricSand", "accentGreen"]);
  F.counter(b, cx, 0.18, kz + 2.0, 4.6, 1.0, 0, "woodLight", "wood", 0.92);
  for (let i = 0; i < 5; i++) F.stool(b, cx - 1.8 + i * 0.9, 0.18, kz + 2.75);
  // bowls and boards on the island — small signs of cooking
  for (let i = 0; i < 4; i++) b.cyl("ceramic", cx - 1.5 + i, 1.1, kz + 2.0, 0.14, 0.09, 0.08, 16);
  b.rbox("woodDark", cx + 1.6, 1.1, kz + 1.95, 0.6, 0.03, 0.35, 0.01);

  // communal tables: two long wooden tables with benches
  for (const tz of [cz - 0.6, cz + 1.7]) {
    F.table(b, cx, 0.18, tz, 5.6, 0.95, 0, "wood", "woodDark");
    F.bench(b, cx, 0.18, tz - 0.75, 5.2, 0, "woodLight");
    F.bench(b, cx, 0.18, tz + 0.75, 5.2, 0, "woodLight");
    for (let i = 0; i < 6; i++) b.cyl("ceramic", cx - 2.2 + i * 0.88, 0.92, tz, 0.12, 0.08, 0.07, 14);
  }
  // smaller tables near the glass
  [0.24, 0.4, 0.6, 0.76].forEach((t, i) => {
    const a = Math.PI * t, tx = cx + Math.cos(a) * (r - 1.6), tz = cz + Math.sin(a) * (r - 1.6);
    F.roundTable(b, tx, 0.18, tz, 0.42, "woodLight");
    F.chair(b, tx + Math.cos(a + 1.6) * 0.65, 0.18, tz + Math.sin(a + 1.6) * 0.65, -a - 1.6 + Math.PI / 2 + Math.PI, "woodLight");
    F.chair(b, tx - Math.cos(a + 1.6) * 0.65, 0.18, tz - Math.sin(a + 1.6) * 0.65, -a - 1.6 + Math.PI / 2, "woodLight");
  });
  // big plants in ceramic pots; paper pendants over the tables
  F.plant(b, cx - r + 1.0, 0.18, cz - 1.8, 1.8, "ceramic");
  F.plant(b, cx + r - 1.0, 0.18, cz - 1.8, 1.8, "ceramic");
  for (const tz of [cz - 0.6, cz + 1.7]) for (let i = -2; i <= 2; i++) F.pendant(b, cx + i * 1.15, h - 0.5, tz, 2.6, 0.22);
  // the kitchen's roof terrace (reached from the second floor): tables, umbrella-free, a planter edge
  b.add(new THREE.TorusGeometry(r + 0.1, 0.06, 8, 64), "metalLight", cx, h + 1.05, cz, 0, Math.PI / 2);
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) b.cyl("metalLight", cx + Math.cos(a) * (r + 0.1), h, cz + Math.sin(a) * (r + 0.1), 0.025, 0.025, 1.05, 6);
  [[-2, 1], [1.6, 2.6], [2.4, -1.6]].forEach(([dx, dz]) => { F.roundTable(b, cx + dx, h, cz + dz, 0.45); F.chair(b, cx + dx + 0.7, h, cz + dz, -Math.PI / 2); F.chair(b, cx + dx - 0.7, h, cz + dz, Math.PI / 2); });
  b.add(new THREE.TorusGeometry(r - 0.6, 0.4, 8, 48, Math.PI * 0.9), "concreteWarm", cx, h + 0.2, cz, 0, Math.PI / 2, Math.PI * 1.05);
  b.add(new THREE.TorusGeometry(r - 0.6, 0.42, 8, 48, Math.PI * 0.9), "leaf", cx, h + 0.45, cz, 0, Math.PI / 2, Math.PI * 1.05);

  lights.push(warm("GlobalKitchen", cx, 4.6, cz - 0.2, 34, 13, 0xffc788), warm("GlobalKitchen", cx, 3.6, cz - 3.6, 18, 8, 0xffd9ae), warm("GlobalKitchen", cx + 3.5, 3.4, cz + 3.6, 14, 8, 0xffc788));
  const g = b.build();
  const seats = [];
  // on the benches, facing the table; cooks at the island; two on the roof terrace on its chairs
  for (const tz of [cz - 0.6, cz + 1.7]) for (const s of [-1, 1]) for (const dx of [-2.1, -0.6, 1.1, 2.2]) if ((dx * 7 + tz * 3 + s) % 3 > -1.4) seats.push([cx + dx, 0.18, tz + s * 0.75, true, s < 0 ? 0 : Math.PI]);
  seats.push([cx - 1.4, 0.18, kz + 0.7, false, Math.PI], [cx + 0.9, 0.18, kz + 0.7, false, Math.PI], [cx + 2.3, h, cz + 2.6, true, -Math.PI / 2], [cx - 2.7, h, cz + 1, true, Math.PI / 2]);
  g.add(people(M, "GlobalKitchen_People", seats));
  return g;
}

/* ---------------- Elevator: glass shaft front and a lift car that travels ---------------- */
function elevator(M) {
  const group = new THREE.Group();
  group.name = "Elevator";
  const s = new Builder("Elevator_Shaft", M);
  for (let i = 0; i < 7; i++) s.box("metal", 1.0, LEVELS[i] - 0.06, -5.2, 2.9, 0.08, 0.08);
  s.box("glass", 1.0, 0.18, -5.15, 2.9, LEVELS[6] + 1.2, 0.04);
  s.box("metal", 0.98, 0.18, -5.22, 0.06, LEVELS[6] + 1.4, 0.1);
  s.box("metal", 3.86, 0.18, -5.22, 0.06, LEVELS[6] + 1.4, 0.1);
  group.add(s.build());
  const c = new Builder("Elevator_Car", M);
  c.rbox("metalLight", 0, 0, 0, 2.2, 0.12, 2.4, 0.03);
  c.rbox("metalLight", 0, 2.3, 0, 2.2, 0.12, 2.4, 0.03);
  c.box("glass", -1.1, 0.12, -1.2, 2.2, 2.18, 0.04);
  c.box("woodLight", -1.1, 0.12, -1.2, 0.05, 2.18, 2.4);
  c.box("woodLight", 1.05, 0.12, -1.2, 0.05, 2.18, 2.4);
  c.box("glowSoft", -0.9, 2.28, -1.0, 1.8, 0.02, 2.0);
  const car = c.build();
  car.position.set(2.45, LEVELS[0] + 0.18, -7.0);
  car.userData.levels = LEVELS.slice(0, 6).map((l, i) => l + (i === 0 ? 0.18 : 0));
  group.add(car);
  group.userData.car = car;
  return group;
}

/* ---------------- RooftopGarden: roof garden + the shared terrace on the setback ---------------- */
function garden(M) {
  const b = new Builder("RooftopGarden", M);
  const R = LEVELS[6];
  // planters with soft, trimmed planting (rounded concrete edges)
  [[-7, -5.5, 5, 2.2], [9.5, -5.6, 5.2, 2.2], [-6.6, 2.2, 4.2, 1.6], [11.6, 2.3, 4.2, 1.6]].forEach(([x, z, w, d], i) => {
    b.rbox("concreteWarm", x, R, z, w, 0.6, d, 0.25);
    b.rbox("soil", x, R + 0.58, z, w - 0.3, 0.05, d - 0.3, 0.1);
    for (let k = 0; k < Math.round(w / 0.8); k++) b.add(leafBall(0.42 + (k % 3) * 0.08, i * 7 + k), k % 2 ? "leaf" : "leafLight", x - w / 2 + 0.5 + k * 0.8, R + 0.95, z + ((k % 2) - 0.5) * 0.5);
  });
  // two small trees
  for (const [x, z, m] of [[-7.2, -5.6, "blossom"], [10.6, -5.6, "leaf"]]) {
    b.cyl("bark", x, R + 0.6, z, 0.08, 0.11, 2.2, 8);
    b.add(leafBall(1.1, x), m, x, R + 3.2, z);
    b.add(leafBall(0.8, z), m, x + 0.6, R + 3.6, z + 0.3);
  }
  // timber pergola over long tables
  for (let x = -1.0; x <= 7.2; x += 1.2) b.cbox("wood", x, R + 2.6, -1.0, 0.14, 0.18, 6.4);
  for (const x of [-1.2, 7.4]) for (const z of [-3.9, 1.9]) b.cbox("wood", x, R, z, 0.18, 2.6, 0.18);
  b.cbox("wood", 3.1, R + 2.4, -3.9, 8.8, 0.2, 0.18); b.cbox("wood", 3.1, R + 2.4, 1.9, 8.8, 0.2, 0.18);
  F.table(b, 3.1, R, -1.0, 5.2, 1.0, 0, "wood");
  F.bench(b, 3.1, R, -1.8, 4.8, 0); F.bench(b, 3.1, R, -0.2, 4.8, 0);
  // solar panels, angled, on the east end
  for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(1.7, 0.05, 1.1), "metalDark", 13.2, R + 0.6, -7.6 + i * 1.4, 0, -0.3);
  // roof balustrade
  b.add(railArcOpen(X0 - 0.2, X1 + 0.2, Z0 - 0.2, ZF5 + 0.65, 2.6), "glassRail", 0, R, 0);
  // the shared terrace on the fifth floor setback: planters, benches, a cherry tree
  const T = LEVELS[5];
  [[-5.5, 8.6], [5.6, 8.6]].forEach(([x, z], i) => {
    b.rbox("concreteWarm", x, T, z, 6.4, 0.5, 1.0, 0.2);
    for (let k = 0; k < 7; k++) b.add(leafBall(0.38, k + i * 9), k % 2 ? "leaf" : "leafLight", x - 2.8 + k * 0.95, T + 0.8, z);
  });
  F.bench(b, -1.0, T, 6.6, 2.2, 0); F.bench(b, 9.0, T, 6.6, 2.2, 0);
  b.cyl("bark", 12.6, T, 7.4, 0.07, 0.1, 1.8, 8);
  b.add(leafBall(0.95, 3), "blossom", 12.6, T + 2.5, 7.4);
  const g = b.build();
  g.add(people(M, "RooftopGarden_People", [[1.6, R, -1.8, true], [4.4, R, -0.2, true], [-1.0, T, 6.6, true], [9.4, T, 7.6], [11.4, R, 0.2]]));
  return g;
}

function railArcOpen(x0, x1, z0, z1, r) {
  // full rounded rectangle balustrade around a roof
  const pts = [], seg = 6, corners = [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, Math.PI / 2], [x0 + r, z0 + r, Math.PI], [x1 - r, z0 + r, Math.PI * 1.5]];
  for (const [cx, cz, a0] of corners) for (let i = 0; i <= seg; i++) { const a = a0 + (i / seg) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  pts.push(pts[0]);
  const pos = [], h = 1.05;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    pos.push(ax, 0, az, bx, 0, bz, bx, h, bz, ax, 0, az, bx, h, bz, ax, h, az);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2));
  g.computeVertexNormals();
  return g;
}

// every room's people, kept by name so the Blender slice can rebuild them in the same places (model/glbpeople.js)
export const PEOPLE_SPOTS = {};
function people(M, name, spots) {
  PEOPLE_SPOTS[name] = spots;
  const b = new Builder(name, M);
  spots.forEach(([x, y, z, seated, ry], i) => person(b, x, y, z, i * 3 + name.length, !!seated, ry));
  return b.build();
}

export const KITCHEN = KC;
