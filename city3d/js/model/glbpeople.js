// The Blender slice of the residence carries its people baked into merged meshes (skin, hair, clothes per room).
// To keep every person in the city in the same toy style, those meshes are hidden and each person is rebuilt
// with figure(): positions come from clustering the skin geometry (a head and two hands per person); the floor
// level and the head height tell seated from standing, and the hands tell which way the person faces.
import * as THREE from "three";
import { Builder } from "./kit.js";
import { figure } from "./surroundings-v2.js";
import { LEVELS } from "./residence.js";

const PART = /_(skin|hair|cloth)\d*$/;

export function swapGlbPeople(root, M) {
  root.updateMatrixWorld(true);
  const byComp = new Map();   // component node -> world-space skin points
  const hide = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const name = o.name || (o.parent && o.parent.name) || "";
    const m = name.match(PART); if (!m) return;
    hide.push(o);
    if (m[1] !== "skin") return;
    let comp = o.parent; while (comp && comp.parent && comp.parent !== root) comp = comp.parent;
    const pos = o.geometry.attributes.position, v = new THREE.Vector3(), list = byComp.get(comp) || [];
    const step = Math.max(1, Math.floor(pos.count / 4000));
    for (let i = 0; i < pos.count; i += step) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); list.push(v.clone()); }
    byComp.set(comp, list);
  });
  if (!byComp.size) return 0;
  hide.forEach((o) => { o.visible = false; });
  let n = 0;
  for (const [comp, pts] of byComp) {
    // greedy clusters in plan (a person's head and hands lie within ~0.4 m of each other)
    const cl = [];
    for (const p of pts) {
      let c = cl.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.42 && Math.abs(q.top - p.y) < 1.3);
      if (!c) { c = { x: p.x, z: p.z, sx: 0, sz: 0, k: 0, top: -1e9, pts: [] }; cl.push(c); }
      c.sx += p.x; c.sz += p.z; c.k++; c.x = c.sx / c.k; c.z = c.sz / c.k; c.top = Math.max(c.top, p.y); c.pts.push(p);
    }
    const b = new Builder("People_" + (comp.name || "room"), M);
    for (const c of cl) {
      if (c.k < 6) continue;
      const floor = LEVELS.filter((L) => L <= c.top - 0.8).pop() ?? 0, hgt = c.top - floor;
      const seated = hgt < 1.45 && hgt > 0.9, child = !seated && hgt < 1.35;
      // the head: the topmost points; the hands: the lowest; facing = from the head towards the hands
      const sorted = c.pts.slice().sort((a, q) => q.y - a.y), head = sorted.slice(0, Math.ceil(sorted.length * 0.4)), hands = sorted.slice(-Math.ceil(sorted.length * 0.2));
      const hx = head.reduce((s, p) => s + p.x, 0) / head.length, hz = head.reduce((s, p) => s + p.z, 0) / head.length;
      const ax = hands.reduce((s, p) => s + p.x, 0) / hands.length - hx, az = hands.reduce((s, p) => s + p.z, 0) / hands.length - hz;
      const ry = Math.hypot(ax, az) > 0.03 ? Math.atan2(ax, az) : (n * 2.399) % (Math.PI * 2);
      figure(b, hx, floor, hz, ry, { age: child ? "child" : ["adult", "older", "older"][n % 3], seated, seed: 3000 + n });
      n++;
    }
    const g = b.build();
    comp.updateMatrixWorld(true);
    g.applyMatrix4(new THREE.Matrix4().copy(comp.matrixWorld).invert());
    comp.add(g);
  }
  return n;
}
