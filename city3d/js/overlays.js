// System layers: quiet diagrams drawn flat over the miniature, hidden by default. They show the city as networks:
// Mobility (HOP! Pro, HOP! Mini, POP! routes and the docks), Rest & Accessibility (the walking network, crossings,
// rest pockets, courtyards, pavilions, toilets, water), Care & Public Services (how homes connect to shared care,
// clinics, pharmacies, civic services and the hospital) and Utilities (water, energy, waste).
// Nothing here tracks people: the layers draw infrastructure only.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { SIDES, CROSSINGS, STREETS, DOCKS, POCKETS, PAVILIONS, COURTYARDS, BOUNDS, at } from "./model/city/streetplan.js";

export const LAYER_COLORS = {
  pro: "#2f4fd8", mini: "#e8643c", pop: "#9aab2c", dock: "#171313",
  walk: "#d08a2c", crossing: "#2f9a5e", rest: "#b9733a", amenity: "#2f6fbe",
  care: "#2f6fbe", civic: "#6b5b8c", city: "#171313",
  water: "#3aa0c8", energy: "#e0b400", waste: "#7a7468"
};

const Y = 0.32;
function mat(color, opacity = 0.9) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide });
}
// a flat ribbon along a polyline; dash = [on, off] in metres
function ribbon(points, width, { closed = false, dash = null, y = Y } = {}) {
  const geos = [], pts = closed ? points.concat([points[0]]) : points;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    if (L < 0.01) continue;
    const ang = Math.atan2(-dz, dx);
    const runs = dash ? [] : [[0, L]];
    if (dash) for (let u = 0; u < L; u += dash[0] + dash[1]) runs.push([u, Math.min(L, u + dash[0])]);
    for (const [u0, u1] of runs) {
      const g = new THREE.PlaneGeometry(u1 - u0 + (dash ? 0 : width), width); g.rotateX(-Math.PI / 2); g.rotateY(ang);
      const m = (u0 + u1) / 2;
      g.translate(ax + dx * m / L, y, az + dz * m / L);
      geos.push(g);
    }
  }
  return geos;
}
const disc = (x, z, r, y = Y + 0.02) => { const g = new THREE.CircleGeometry(r, 24); g.rotateX(-Math.PI / 2); g.translate(x, y, z); return g; };
const ring = (x, z, r0, r1, y = Y + 0.02) => { const g = new THREE.RingGeometry(r0, r1, 28); g.rotateX(-Math.PI / 2); g.translate(x, y, z); return g; };
const square = (x, z, s, y = Y + 0.02) => { const g = new THREE.PlaneGeometry(s, s); g.rotateX(-Math.PI / 2); g.translate(x, y, z); return g; };
const outline = (x0, z0, x1, z1, w) => ribbon([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], w, { closed: true });
const plus = (x, z, s, y = Y + 0.03) => { const a = new THREE.PlaneGeometry(s, s / 3), b = new THREE.PlaneGeometry(s / 3, s); for (const g of [a, b]) { g.rotateX(-Math.PI / 2); g.translate(x, y, z); } return [a, b]; };

function group(name, parts) {
  const grp = new THREE.Group(); grp.name = name; grp.visible = false;
  for (const [color, geos, opacity] of parts) {
    const list = geos.flat().filter(Boolean); if (!list.length) continue;
    const m = new THREE.Mesh(mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)), false), mat(color, opacity));
    m.renderOrder = 20; m.frustumCulled = false; grp.add(m);
  }
  return grp;
}

export function buildOverlays({ config, registry, places }) {
  const C = LAYER_COLORS, R = config.mobility.routes;
  const route = (k) => R[k].points;
  // ---- Mobility
  const mobility = group("Layer_Mobility", [
    [C.pro, ["loopA", "loopB"].flatMap((k) => ribbon(route(k), 0.9, { closed: true }))],
    [C.mini, ["ring", "crossC", "crossD"].flatMap((k) => ribbon(route(k), 0.7, { closed: true, dash: [4, 2] }))],
    [C.pop, Object.keys(R).filter((k) => R[k].level === "slow").flatMap((k) => ribbon(route(k), 0.5, { dash: [1.2, 1.2] }))],
    [C.dock, DOCKS.flatMap((d) => [ring(d.pos[0], d.pos[1], 1.5, 2.1), disc(d.stop[0], d.stop[1], 0.7)])],
    ["#d2dc3c", DOCKS.map((d) => disc(d.pos[0], d.pos[1], 1.5))]
  ]);
  // ---- Rest & Accessibility
  const walkLines = SIDES.map((sd) => sd.axis === "x" ? [[BOUNDS.X0 + 2, sd.walk], [BOUNDS.X1 - 2, sd.walk]] : [[sd.walk, BOUNDS.Z0 + 2], [sd.walk, BOUNDS.Z1 - 2]]);
  const paths = COURTYARDS.flatMap((y) => y.paths.map(([x0, z0, x1, z1]) => (x1 - x0 > z1 - z0 ? [[x0, (z0 + z1) / 2], [x1, (z0 + z1) / 2]] : [[(x0 + x1) / 2, z0], [(x0 + x1) / 2, z1]])));
  const crossings = CROSSINGS.map((c) => {
    const st = STREETS[c.street];
    return st.axis === "x" ? outline(c.from, st.c0 - 1, c.to, st.c1 + 1, 0.35) : outline(st.c0 - 1, c.from, st.c1 + 1, c.to, 0.35);
  });
  const toilets = [], water = [];
  POCKETS.forEach((p) => { if (p.water) water.push(p.pos); });
  PAVILIONS.forEach((pv, i) => { water.push(pv.at); if (i % 2 === 0) toilets.push([pv.at[0] + 5.6 * Math.cos(pv.ry), pv.at[1] - 5.6 * Math.sin(pv.ry)]); });
  COURTYARDS.forEach((y) => { const [cx, cz, W, D] = y.rect; if (Math.min(W, D) >= 6) water.push([cx + (W >= D ? W / 2 - 2.8 : 0), cz + (W >= D ? 0 : D / 2 - 2.8)]); if (y.toilet) toilets.push([cx - (W >= D ? W / 2 - 1.7 : 0), cz - (W >= D ? 0 : D / 2 - 1.7)]); });
  const rest = group("Layer_Rest", [
    [C.walk, [...walkLines, ...paths].flatMap((p) => ribbon(p, 0.6, { dash: [2.2, 1.4] })), 0.85],
    [C.crossing, crossings],
    [C.rest, COURTYARDS.map((y) => { const [cx, cz, W, D] = y.rect; return outline(cx - W / 2, cz - D / 2, cx + W / 2, cz + D / 2, 0.6); })],
    [C.rest, COURTYARDS.map((y) => { const [cx, cz, W, D] = y.rect; const g = new THREE.PlaneGeometry(W, D); g.rotateX(-Math.PI / 2); g.translate(cx, Y - 0.01, cz); return g; }), 0.22],
    [C.rest, [...POCKETS.map((p) => disc(p.pos[0], p.pos[1], 1.0)), ...PAVILIONS.map((pv) => square(pv.at[0], pv.at[1], 3.6))]],
    [C.amenity, [...toilets.map(([x, z]) => square(x, z, 1.8, Y + 0.05)), ...water.map(([x, z]) => ring(x, z, 0.45, 0.8, Y + 0.05))]]
  ]);
  // ---- Care & Public Services: building scale (care in the homes), neighbourhood scale (clinic, pharmacies,
  // community kitchens, civic hall), city scale (hospital); dashed lines show which service each home uses
  const reg = (id) => registry.find((r) => r.id === id);
  // markers sit on the roofs (so buildings never hide them); the dashed links run on the ground
  const homes = registry.filter((r) => r.id.startsWith("apts-")).map((r) => [r.center[0], r.center[2], r.size[1] + 0.8]);
  homes.push([0, 0, 23]);   // the Integrated Residence
  const careHome = places.garden ? places.garden.root.localToWorld(new THREE.Vector3(40, 0, -2)) : null;
  const nb = [reg("clinic"), reg("pharmacy-w"), reg("shops-nw"), reg("civic"), reg("library")].filter(Boolean).map((r) => [r.center[0], r.center[2], r.size[1] + 0.8]);
  const hosp = reg("hospital"), H = hosp ? [hosp.center[0], hosp.center[2], hosp.size[1] + 1] : [110, -99, 30];
  const nearest = (p, list) => list.reduce((a, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? q : a), list[0]);
  const flat = (p) => [p[0], p[1]];
  const careLines = homes.map((h) => [flat(h), flat(nearest(h, nb))]);
  const cityLines = nb.slice(0, 3).map((q) => [flat(q), flat(H)]);
  if (careHome) cityLines.push([[careHome.x, careHome.z], flat(H)]);
  const care = group("Layer_Care", [
    [C.care, careLines.flatMap((l) => ribbon(l, 0.45, { dash: [1.6, 1.2] })), 0.8],
    [C.city, cityLines.flatMap((l) => ribbon(l, 0.6, { dash: [3, 1.6] })), 0.7],
    [C.care, [...homes.flatMap(([x, z, y]) => plus(x, z, 3.2, y)), ...(careHome ? plus(careHome.x, careHome.z, 4.5, 11.4) : [])]],
    [C.civic, nb.map(([x, z, y]) => ring(x, z, 2.4, 3.2, y))],
    [C.city, [ring(H[0], H[1], 4.2, 5.4, H[2]), ...plus(H[0], H[1], 6, H[2] + 0.02)]]
  ]);
  // ---- Utilities: water mains and the district heat & power loop under the avenues, waste collection points
  const util = group("Layer_Utilities", [
    [C.water, ["A", "B", "C", "D"].flatMap((k) => { const s = STREETS[k], m = (s.c0 + s.c1) / 2 - 1.6; return ribbon(s.axis === "x" ? [[BOUNDS.X0, m], [BOUNDS.X1, m]] : [[m, BOUNDS.Z0], [m, BOUNDS.Z1]], 0.4); })],
    [C.energy, ["A", "B", "C", "D"].flatMap((k) => { const s = STREETS[k], m = (s.c0 + s.c1) / 2 + 1.6; return ribbon(s.axis === "x" ? [[BOUNDS.X0, m], [BOUNDS.X1, m]] : [[m, BOUNDS.Z0], [m, BOUNDS.Z1]], 0.4, { dash: [3, 1] }); })],
    [C.waste, COURTYARDS.map((y) => square(y.rect[0], y.rect[1], 2.2, Y + 0.05))]
  ]);
  const root = new THREE.Group(); root.name = "SystemLayers";
  root.add(mobility, rest, care, util);
  return { root, layers: { mobility, rest, care, utilities: util } };
}
