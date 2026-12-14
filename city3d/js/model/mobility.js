// Mobility: POP! (personal low-speed neighbourhood mobility), HOP! Mini (one or two passengers, on demand),
// HOP! Pro (internally hopPlus: up to six passengers, wheelchair users and companions — low floor, a side ramp
// that slides out at docks).
// Real scale (metres). Vehicles follow lane centre lines from config.mobility and pause at HOP! stops.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Builder } from "./kit.js";
import { figure } from "./surroundings-v2.js";

function mats(M) {
  if (M.hopBody) return;
  const std = (c, r, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, envMapIntensity: 0.6 }, o));
  Object.assign(M, { hopBody: std(0xf2f1ec, 0.35), hopLime: std(0xc9d43b, 0.45), hopGlass: std(0x2f3a3d, 0.08, { metalness: 0.2 }), tyre: std(0x1d1d1d, 0.8), hub: std(0xb9bbbb, 0.3, { metalness: 0.8 }) });
}

function wheels(b, xs, zs, r, w) {
  for (const x of xs) for (const z of zs) {
    b.add(new THREE.CylinderGeometry(r, r, w, 18), "tyre", x, r, z, 0, Math.PI / 2);
    b.add(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.01, 12), "hub", x, r, z, 0, Math.PI / 2);
  }
}

export function makePop(M, seed) {
  mats(M);
  const b = new Builder("POP", M);
  b.add(new RoundedBoxGeometry(1.25, 0.32, 0.72, 3, 0.12), "hopBody", 0, 0.32, 0);
  b.add(new RoundedBoxGeometry(1.27, 0.08, 0.74, 2, 0.03), "hopLime", 0, 0.2, 0);
  b.add(new RoundedBoxGeometry(0.42, 0.12, 0.46, 2, 0.05), "fabricInk", -0.15, 0.62, 0);          // seat
  b.add(new RoundedBoxGeometry(0.08, 0.5, 0.42, 2, 0.03), "fabricInk", -0.38, 0.9, 0);
  b.cyl("metalDark", 0.42, 0.45, 0, 0.025, 0.025, 0.55, 6); b.add(new RoundedBoxGeometry(0.06, 0.06, 0.5, 2, 0.02), "metalDark", 0.42, 1.02, 0);
  b.add(new RoundedBoxGeometry(1.1, 0.04, 0.74, 2, 0.02), "hopLime", -0.05, 2.08, 0);              // a light canopy, clear of the rider's head
  b.cyl("metalDark", -0.45, 0.45, 0, 0.02, 0.02, 1.63, 6);
  wheels(b, [-0.42, 0.42], [-0.33, 0.33], 0.14, 0.08);
  figure(b, -0.12, 0.24, 0, Math.PI / 2, { age: "older", seated: true, seed });   // facing the handlebar (+x)
  const g = b.build(); g.userData.kind = "pop";
  return g;
}

export function makeHopMini(M) {
  mats(M);
  const b = new Builder("HOP_Mini", M);
  b.add(new RoundedBoxGeometry(2.8, 0.9, 1.5, 4, 0.32), "hopBody", 0, 0.72, 0);
  b.add(new RoundedBoxGeometry(2.4, 0.72, 1.44, 4, 0.3), "hopBody", 0, 1.42, 0);
  b.add(new RoundedBoxGeometry(2.2, 0.6, 1.46, 3, 0.24), "hopGlass", 0.05, 1.44, 0);
  b.add(new RoundedBoxGeometry(2.82, 0.14, 1.52, 2, 0.06), "hopLime", 0, 1.0, 0);
  b.add(new RoundedBoxGeometry(0.06, 0.08, 0.9, 1, 0.02), "lampGlow", 1.41, 0.9, 0);
  wheels(b, [-0.9, 0.9], [-0.66, 0.66], 0.3, 0.16);
  const g = b.build(); g.userData.kind = "hopMini";
  return g;
}

export function makeHopPlus(M) {
  mats(M);
  const root = new THREE.Group(); root.name = "HOP_Plus";
  const b = new Builder("HOP_PlusBody", M);
  b.add(new RoundedBoxGeometry(5.4, 1.1, 2.1, 4, 0.34), "hopBody", 0, 0.82, 0);
  b.add(new RoundedBoxGeometry(5.0, 1.2, 2.0, 4, 0.4), "hopBody", 0, 1.86, 0);
  b.add(new RoundedBoxGeometry(4.4, 0.84, 2.04, 3, 0.18), "hopGlass", 0, 1.86, 0);
  b.add(new RoundedBoxGeometry(0.06, 0.9, 1.7, 2, 0.02), "hopGlass", 2.58, 1.8, 0);
  b.add(new RoundedBoxGeometry(5.42, 0.18, 2.12, 2, 0.08), "hopLime", 0, 1.3, 0);
  b.add(new RoundedBoxGeometry(1.3, 1.9, 0.04, 2, 0.02), "hopGlass", -0.4, 1.3, 1.04);            // wide side door
  b.add(new RoundedBoxGeometry(0.06, 0.1, 1.3, 1, 0.02), "lampGlow", 2.7, 0.95, 0);
  wheels(b, [-1.75, 1.75], [-0.92, 0.92], 0.34, 0.2);
  root.add(b.build());
  // the boarding ramp lives in a slot under the floor: it slides straight out sideways, then its outer edge
  // lowers until it rests on the ground (no flipping); it slides back in before the bus moves off
  const r = new Builder("HOP_Ramp", M), RL = 1.8;   // long enough to reach the kerb from the kerb-side lane
  r.add(new THREE.BoxGeometry(1.1, 0.04, RL), "metalDark", 0, 0, RL / 2);
  r.add(new THREE.BoxGeometry(1.1, 0.012, 0.06), "hopLime", 0, 0.026, RL - 0.05);                  // a lime edge strip
  const ramp = r.build(); ramp.position.set(-0.4, 0.3, 1.05 - RL);
  ramp.userData = { e: 0, len: RL, hinge: 1.05, tilt: Math.asin((0.3 - 0.145) / RL) };   // the outer edge rests on the kerb top
  root.add(ramp);
  root.userData = { kind: "hopPlus", ramp };
  return root;
}

class Route {
  constructor(spec) {
    this.pts = spec.points.map(([x, z]) => new THREE.Vector2(x, z));
    if (spec.closed) this.pts.push(this.pts[0].clone());
    this.pingpong = !!spec.pingpong;
    this.cum = [0];
    for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
    this.length = this.cum[this.cum.length - 1];
  }
  at(s, out) {
    let d = s;
    if (this.pingpong) { d = ((s % (2 * this.length)) + 2 * this.length) % (2 * this.length); out.back = d > this.length; if (out.back) d = 2 * this.length - d; }
    else d = ((s % this.length) + this.length) % this.length;
    let i = 1; while (i < this.cum.length - 1 && this.cum[i] < d) i++;
    const a = this.pts[i - 1], b = this.pts[i], t = (d - this.cum[i - 1]) / (this.cum[i] - this.cum[i - 1] || 1);
    out.x = a.x + (b.x - a.x) * t; out.z = a.y + (b.y - a.y) * t;
    out.heading = Math.atan2(-(b.y - a.y), b.x - a.x) + (out.back ? Math.PI : 0);
    return out;
  }
}

export function buildMobility(M, cfg) {
  const root = new THREE.Group(); root.name = "Mobility";
  const routes = Object.fromEntries(Object.entries(cfg.routes).map(([k, v]) => [k, new Route(v)]));
  const stops = cfg.stops.map(([x, z]) => new THREE.Vector2(x, z));
  const fleet = cfg.fleet.map((f, i) => {
    const obj = f.type === "pop" ? makePop(M, 1200 + i) : f.type === "hopMini" ? makeHopMini(M) : makeHopPlus(M);
    root.add(obj);
    const route = routes[f.route];
    return { obj, route, speed: f.speed, s: f.offset * route.length, pause: 0, lastStop: -1, kind: f.type, tmp: {} };
  });
  const v = new THREE.Vector2();
  // e: 0 = stowed under the floor, 0.65 = slid fully out, 1 = outer edge down on the ground
  function rampTo(ramp, goal, dt) {
    const u = ramp.userData;
    u.e = goal > u.e ? Math.min(goal, u.e + dt * 0.9) : Math.max(goal, u.e - dt * 0.9);
    const slide = Math.min(1, u.e / 0.65), drop = Math.max(0, (u.e - 0.65) / 0.35);
    const ease = (t) => t * t * (3 - 2 * t);
    ramp.position.z = u.hinge - u.len * (1 - ease(slide));
    ramp.rotation.x = u.tilt * ease(drop);
  }
  function update(dt) {
    for (const f of fleet) {
      if (f.pause > 0) {
        f.pause -= dt;
        const ramp = f.obj.userData.ramp;
        if (ramp) rampTo(ramp, f.pause > 1.4 ? 1 : 0, dt);
        continue;
      }
      if (f.obj.userData.ramp && f.obj.userData.ramp.userData.e > 0) rampTo(f.obj.userData.ramp, 0, dt * 3);
      if (f.kind === "pop") {   // a POP! waits while a HOP! ramp is down across its lane just ahead
        const blocked = fleet.some((o) => o.obj.userData.ramp && o.obj.userData.ramp.userData.e > 0.05 && o.obj.position.distanceTo(f.obj.position) < 5.5);
        if (blocked) continue;
      }
      f.s += f.speed * dt;
      const p = f.route.at(f.s, f.tmp);
      f.obj.position.set(p.x, 0, p.z);
      f.obj.rotation.y = p.heading;
      if (f.kind !== "pop") {
        v.set(p.x, p.z);
        stops.forEach((st, k) => {   // a dock's stop point lies on the kerb-side lane: only vehicles in that lane stop
          if (k !== f.lastStop && v.distanceTo(st) < 1.6) { f.lastStop = k; f.pause = f.kind === "hopPlus" ? 6 : 3; }
        });
        if (f.lastStop >= 0 && v.distanceTo(stops[f.lastStop]) > 12) f.lastStop = -1;
      }
    }
  }
  update(0);
  return { root, update };
}
