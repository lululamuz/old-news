// v2 surroundings, only the parts that shape the composition in front of the residence:
// real CC0 paving and asphalt (Poly Haven, toned), proportioned figures of different ages, a few natural trees,
// timber benches on concrete blocks, and one HOP! vehicle. The rest of the base stays as it was.
import * as THREE from "three";
import { Builder, leafBall, hooks } from "./kit.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const TEX = "assets/tex/";

function pbr(name, metres, { normal = 0.5, rough = 1, color = 0xffffff } = {}) {
  const L = new THREE.TextureLoader();
  const set = (t, srgb) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres); t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return new THREE.MeshStandardMaterial({
    color, roughness: rough, envMapIntensity: 0.5,
    map: set(L.load(`${TEX}${name}_diff_1k.jpg`), true),
    roughnessMap: set(L.load(`${TEX}${name}_rough_1k.jpg`)),
    normalMap: set(L.load(`${TEX}${name}_nor_gl_1k.jpg`)), normalScale: new THREE.Vector2(normal, normal)
  });
}

export function v2Materials(M) {
  if (M.clothV2) return;
  M.pavingV2 = pbr("square_concrete_pavers", 2.4, { normal: 0.45 });
  M.asphaltV2 = pbr("asphalt_floor", 2.0, { normal: 0.35 });
  // the city floor: pale marble slabs in a random ashlar pattern (one picture ≈ 6 m × 7.25 m); the picture doubles as
  // a faint bump map so the joints read as slightly sunk
  {
    const t = new THREE.TextureLoader().load(`${TEX}stone_tiles_diff.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 6 / 7.25); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    const bmp = t.clone(); bmp.colorSpace = THREE.NoColorSpace;
    M.stoneTile = new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, bumpMap: bmp, bumpScale: 0.6, roughness: 0.72, envMapIntensity: 0.55 });
  }
  // pavements along the streets: irregular flagstones (one picture ≈ 2.6 m × 5.2 m), joints sunk with the same trick
  {
    const t = new THREE.TextureLoader().load(`${TEX}flagstone_walk_diff.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 0.5); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    const bmp = t.clone(); bmp.colorSpace = THREE.NoColorSpace;
    M.walkStone = new THREE.MeshStandardMaterial({ color: 0xd9d2c6, map: t, bumpMap: bmp, bumpScale: 1.0, roughness: 0.9, envMapIntensity: 0.45 });
  }
  const std = (color, roughness = 0.9, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness, envMapIntensity: 0.5 }, o));
  Object.assign(M, {
    clothV2: [0xd9a441, 0x4f6f9c, 0xc8664f, 0x6f8f62, 0xe9e2d3, 0x3a3c40, 0xb08ab0, 0x7fb3b0].map((c) => std(c, 0.92)),
    skinV2: [0xe3bfa2, 0xc99d7c, 0x9c6b4a, 0x6a4631].map((c) => std(c, 0.6)),
    hairV2: [0xd8d6d0, 0xa7a59f, 0x2a2420, 0x5e432c].map((c) => std(c, 0.8)),
    shoeV2: std(0x2c2a28, 0.7),
    dogV20: std(0xc89b62, 0.85), dogV21: std(0x3b3633, 0.8), dogV22: std(0xf2ece2, 0.85), dogV23: std(0x9a6a45, 0.85),
    leashV2: std(0xd0553f, 0.6),
    barkV2: std(0x6a5a4c, 0.95),
    leafV2: std(0x76885c, 0.88, { flatShading: true }),
    leafV2b: std(0x8a9a68, 0.88, { flatShading: true }),
    blossomV2: std(0xe6cfcf, 0.9, { flatShading: true }),
    benchBlock: std(0xd8d2c6, 0.85),
    slatV2: std(0xb89a78, 0.6),
    hopBody: std(0xf2f1ec, 0.35, { metalness: 0.1 }),
    hopLime: std(0xc9d43b, 0.45),
    hopGlass: new THREE.MeshStandardMaterial({ color: 0x2f3a3d, roughness: 0.08, metalness: 0.2, envMapIntensity: 1.2 }),
    tyre: std(0x1d1d1d, 0.8),
    hub: std(0xb9bbbb, 0.3, { metalness: 0.8 })
  });
  for (const [k, list] of [["clothV2", M.clothV2], ["skinV2", M.skinV2], ["hairV2", M.hairV2]]) list.forEach((m, i) => (M[`${k}${i}`] = m));
}

// a figure with human proportions (head ≈ 1/7.5 of height); ages: child, adult, older (grey hair, slight stoop, stick)
// people: small blocky toy figures (an original design): block legs and shoes, a squared torso, block arms with
// square hands, a big rounded-cube head with two dot eyes and a small mouth, a hair cap. Children are smaller with
// bigger heads; older people sometimes carry a cane or wear a flat cap. Front is local +z.
export function figure(b, x, y, z, ry = 0, { age = "adult", seated = false, seed = 1 } = {}) {
  const r = (k) => { const s = Math.sin(seed * 9301 + k * 49297) * 233280; return s - Math.floor(s); };
  const k = age === "child" ? 0.6 : age === "older" ? 0.94 + r(1) * 0.05 : 0.98 + r(1) * 0.08, S = (v) => v * k;
  const cloth = `clothV2${Math.floor(r(2) * 8)}`, legs = `clothV2${[1, 5, 3, 6][Math.floor(r(3) * 4)]}`;
  const skin = `skinV2${Math.floor(r(4) * 4)}`, hair = age === "older" ? (r(5) < 0.5 ? "hairV20" : "hairV21") : `hairV2${1 + Math.floor(r(5) * 3)}`;
  const c = Math.cos(ry), s = Math.sin(ry);
  const RB = (w, h, d, rad) => new RoundedBoxGeometry(w, h, d, 2, Math.min(rad, w / 2.01, h / 2.01, d / 2.01));
  const put = (geo, mat, dx, yy, dz) => b.add(geo, mat, x + dx * c + dz * s, yy, z - dx * s + dz * c, ry);
  let hipY;
  if (seated) {
    const seat = y + 0.44;
    for (const sd of [-1, 1]) {
      put(RB(S(0.17), S(0.16), S(0.44), 0.03), legs, sd * S(0.1), seat + S(0.08), S(0.12));          // thigh
      put(RB(S(0.16), seat - y - 0.06, S(0.17), 0.03), legs, sd * S(0.1), y + 0.06 + (seat - y - 0.06) / 2, S(0.3));   // shin
      put(RB(S(0.18), 0.07, S(0.27), 0.025), "shoeV2", sd * S(0.1), y + 0.035, S(0.35));
    }
    hipY = seat + S(0.16);
  } else {
    const legH = S(0.72);
    for (const sd of [-1, 1]) {
      put(RB(S(0.17), legH, S(0.2), 0.03), legs, sd * S(0.1), y + S(0.06) + legH / 2, 0);
      put(RB(S(0.19), S(0.07), S(0.28), 0.025), "shoeV2", sd * S(0.1), y + S(0.035), S(0.035));
    }
    hipY = y + S(0.06) + legH;
  }
  put(RB(S(0.4), S(0.1), S(0.23), 0.03), legs, 0, hipY + S(0.05), 0);                                  // hips
  const tb = hipY + S(0.1), th = S(0.5), top = tb + th;
  put(RB(S(0.44), th, S(0.24), 0.05), cloth, 0, tb + th / 2, 0);                                        // torso
  for (const sd of [-1, 1]) {
    const fwd = seated ? S(0.08) : 0;
    put(RB(S(0.12), S(0.42), S(0.15), 0.045), cloth, sd * S(0.29), top - S(0.23), fwd);                 // arm
    put(RB(S(0.1), S(0.1), S(0.11), 0.03), skin, sd * S(0.29), top - S(0.49), fwd + S(0.01));           // hand
  }
  b.add(new THREE.CylinderGeometry(S(0.07), S(0.08), S(0.06), 10), skin, x, top + S(0.03), z);           // neck
  const hs = S(0.3) * (age === "child" ? 1.3 : 1), hc = top + S(0.06) + hs / 2;
  put(RB(hs, hs * 1.02, hs * 0.94, hs * 0.24), skin, 0, hc, 0);                                         // head
  for (const sd of [-1, 1]) put(new THREE.SphereGeometry(hs * 0.055, 8, 6), "shoeV2", sd * hs * 0.19, hc + hs * 0.06, hs * 0.47);
  put(RB(hs * 0.24, hs * 0.04, hs * 0.03, 0.01), "shoeV2", 0, hc - hs * 0.18, hs * 0.465);             // mouth
  if (age === "older" && r(6) < 0.3) {                                                                    // a flat cap
    put(RB(hs * 1.08, hs * 0.22, hs * 1.04, hs * 0.1), legs, 0, hc + hs * 0.58, 0);
    put(RB(hs * 0.8, hs * 0.05, hs * 0.3, 0.02), legs, 0, hc + hs * 0.5, hs * 0.6);
  } else {
    put(RB(hs * 1.07, hs * 0.26, hs * 1.03, hs * 0.12), hair, 0, hc + hs * 0.44, -hs * 0.01);           // hair cap
    const long = r(7) < 0.4 ? 0.75 : 0.5;
    put(RB(hs * 1.07, hs * long, hs * 0.22, hs * 0.1), hair, 0, hc + hs * (0.52 - long / 2), -hs * 0.44);   // back
  }
  if (age === "older" && !seated && r(8) < 0.55) { const dx = S(0.36), dz = S(0.12); b.cyl("metalDark", x + dx * c + dz * s, y, z - dx * s + dz * c, 0.014, 0.014, top - S(0.5) - y, 6); }
}

// a wheelchair (front is local +z); the person sits on it with figure(..., { seated: true }) at y + 0.04
export function wheelchair(b, x, y, z, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const put = (geo, mat, dx, yy, dz) => b.add(geo, mat, x + dx * c + dz * s, y + yy, z - dx * s + dz * c, ry);
  const RB = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  put(RB(0.46, 0.05, 0.44), "shoeV2", 0, 0.47, 0.02);                                  // seat
  put(RB(0.44, 0.42, 0.04), "shoeV2", 0, 0.74, -0.21);                                  // back
  for (const sd of [-1, 1]) {
    const wheel = new THREE.TorusGeometry(0.29, 0.028, 8, 28); wheel.rotateY(Math.PI / 2); put(wheel, "shoeV2", sd * 0.3, 0.3, -0.06);
    const rim = new THREE.TorusGeometry(0.25, 0.01, 6, 24); rim.rotateY(Math.PI / 2); put(rim, "alu", sd * 0.34, 0.3, -0.06);
    const hub = new THREE.CylinderGeometry(0.26, 0.26, 0.01, 20); hub.rotateZ(Math.PI / 2); put(hub, "alu", sd * 0.3, 0.3, -0.06);
    const cast = new THREE.CylinderGeometry(0.065, 0.065, 0.03, 12); cast.rotateZ(Math.PI / 2); put(cast, "shoeV2", sd * 0.19, 0.065, 0.26);
    put(RB(0.025, 0.45, 0.025), "alu", sd * 0.22, 0.27, 0.24);                           // front post
    put(RB(0.025, 0.025, 0.5), "alu", sd * 0.22, 0.45, 0.0);                             // side rail
    put(RB(0.025, 0.55, 0.025), "alu", sd * 0.21, 0.72, -0.23);                          // back post
    put(RB(0.1, 0.03, 0.03), "shoeV2", sd * 0.21, 1.0, -0.28);                           // push handle
    put(RB(0.05, 0.04, 0.3), "shoeV2", sd * 0.26, 0.66, 0.02);                           // arm rest
  }
  put(RB(0.4, 0.025, 0.14), "alu", 0, 0.1, 0.34);                                       // footrest
}
// someone sitting in a wheelchair
export function wheelchairUser(b, x, y, z, ry, opts = {}) {
  wheelchair(b, x, y, z, ry);
  figure(b, x, y + 0.04, z - 0.02 * Math.cos(ry), ry, { age: "older", ...opts, seated: true });
}

// a small blocky dog in the same toy style (front is local +z)
export function dog(b, x, y, z, ry = 0, seed = 1) {
  const r = (k) => { const t = Math.sin(seed * 7919 + k * 104729) * 43758.5453; return t - Math.floor(t); };
  const sz = 0.75 + r(1) * 0.5, fur = `dogV2${Math.floor(r(2) * 4)}`, ear = r(3) < 0.5 ? fur : "dogV21";
  const c = Math.cos(ry), s = Math.sin(ry), S = (v) => v * sz;
  const RB = (w, h, d, rad) => new RoundedBoxGeometry(w, h, d, 2, Math.min(rad, w / 2.01, h / 2.01, d / 2.01));
  const put = (geo, mat, dx, yy, dz, rx = 0) => b.add(geo, mat, x + dx * c + dz * s, yy, z - dx * s + dz * c, ry, rx);
  const legH = S(0.2), by = y + legH + S(0.11);
  for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) put(RB(S(0.08), legH + 0.02, S(0.08), 0.02), fur, dx * S(0.08), y + legH / 2, dz * S(0.19));
  put(RB(S(0.26), S(0.24), S(0.56), 0.06), fur, 0, by, 0);                                         // body
  put(RB(S(0.24), S(0.22), S(0.24), 0.06), fur, 0, by + S(0.17), S(0.3));                          // head
  put(RB(S(0.13), S(0.1), S(0.12), 0.03), fur, 0, by + S(0.12), S(0.46));                          // snout
  put(RB(S(0.05), S(0.04), S(0.03), 0.01), "shoeV2", 0, by + S(0.16), S(0.52));                    // nose
  for (const sd of [-1, 1]) {
    put(new THREE.SphereGeometry(S(0.022), 6, 5), "shoeV2", sd * S(0.065), by + S(0.21), S(0.42));
    put(RB(S(0.05), S(0.14), S(0.1), 0.02), ear, sd * S(0.135), by + S(0.18), S(0.27));            // ears
  }
  put(RB(S(0.27), S(0.04), S(0.12), 0.015), "leashV2", 0, by + S(0.07), S(0.22));                  // collar
  put(RB(S(0.05), S(0.05), S(0.24), 0.02), fur, 0, by + S(0.12), -S(0.36), -0.7);                   // tail, up
  return { x: x + S(0.25) * s, y: by + S(0.09), z: z + S(0.25) * c };                               // where the leash clips on
}
// a person walking a dog: the dog trots ahead on a slack red leash
export function dogWalker(b, x, z, ry, seed, y = 0) {
  const r = (k) => { const t = Math.sin(seed * 5113 + k * 2713) * 43758.5453; return t - Math.floor(t); };
  const age = r(1) < 0.5 ? "older" : r(1) < 0.85 ? "adult" : "child";
  figure(b, x, y, z, ry, { age, seed: 2000 + seed });
  const c = Math.cos(ry), s = Math.sin(ry), k = age === "child" ? 0.6 : 1;
  const hx = 0.29 * k, hand = new THREE.Vector3(x + hx * c, y + (age === "child" ? 0.52 : 0.9), z - hx * s);
  const ddx = 0.55, ddz = 1.25 + r(2) * 0.4;
  const clip = dog(b, x + ddx * c + ddz * s, y, z - ddx * s + ddz * c, ry + (r(3) - 0.5) * 0.5, seed);
  // the leash: two straight pieces with a slight sag
  const end = new THREE.Vector3(clip.x, clip.y, clip.z), mid = hand.clone().lerp(end, 0.5); mid.y = Math.min(hand.y, end.y) - 0.12;
  for (const [p, q] of [[hand, mid], [mid, end]]) {
    const d = q.clone().sub(p), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    const m = p.clone().lerp(q, 0.5);
    b.add(new THREE.CylinderGeometry(0.008, 0.008, L, 4), "leashV2", m.x, m.y, m.z, e.y, e.x, e.z);
  }
}

function tree(b, x, z, kind, seed) {
  const H = 3.4 + (seed % 3) * 0.35;
  b.add(new THREE.CylinderGeometry(0.07, 0.13, H, 9), "barkV2", x, H / 2, z);
  b.add(new THREE.CylinderGeometry(0.035, 0.06, 1.6, 6), "barkV2", x + 0.35, H - 0.4, z + 0.1, 0, 0.15, -0.6);
  b.add(new THREE.CylinderGeometry(0.03, 0.05, 1.4, 6), "barkV2", x - 0.3, H - 0.3, z - 0.15, 0, -0.2, 0.55);
  const mats = kind === "blossom" ? ["blossomV2", "blossomV2"] : ["leafV2", "leafV2b"];
  const blobs = [[0, 0.9, 0, 1.25], [0.85, 0.55, 0.3, 0.95], [-0.8, 0.7, -0.25, 0.95], [0.25, 1.45, -0.4, 0.85], [-0.3, 0.35, 0.65, 0.8], [0.4, 0.3, -0.7, 0.75]];
  blobs.forEach(([dx, dy, dz, r], k) => b.add(leafBall(r, seed * 7 + k, 1), mats[k % 2], x + dx, H + dy, z + dz));
  b.cyl("metalDark", x, 0.002, z, 0.75, 0.75, 0.02, 24);
}

function benchV2(b, x, z, w, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  for (const sd of [-1, 1]) { const dx = sd * (w / 2 - 0.25); b.add(new RoundedBoxGeometry(0.34, 0.4, 0.42, 2, 0.03), "benchBlock", x + dx * c, 0.2, z - dx * s, ry); }
  for (let k = 0; k < 5; k++) { const dz = -0.19 + k * 0.095; b.add(new RoundedBoxGeometry(w, 0.04, 0.075, 2, 0.012), "slatV2", x + dz * s, 0.42, z + dz * c, ry); }
}

function hop(M) {
  const b = new Builder("HopShuttle", M);
  b.add(new RoundedBoxGeometry(4.8, 1.0, 2.1, 4, 0.3), "hopBody", 0, 0.82, 0);                // lower body
  b.add(new RoundedBoxGeometry(4.5, 1.05, 2.0, 4, 0.35), "hopBody", 0, 1.78, 0);              // upper body
  b.add(new RoundedBoxGeometry(4.82, 0.18, 2.12, 2, 0.08), "hopLime", 0, 1.22, 0);            // lime belt
  b.add(new RoundedBoxGeometry(4.0, 0.72, 2.04, 3, 0.16), "hopGlass", 0, 1.78, 0);            // window band
  b.add(new RoundedBoxGeometry(0.06, 0.72, 1.7, 2, 0.02), "hopGlass", 2.26, 1.75, 0);         // windscreen
  b.add(new RoundedBoxGeometry(0.9, 1.5, 0.04, 2, 0.02), "hopGlass", 0.6, 1.2, 1.06);          // door
  for (const xx of [-1.55, 1.55]) for (const zz of [-0.98, 0.98]) {
    b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 20), "tyre", xx, 0.36, zz, 0, Math.PI / 2);
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.235, 14), "hub", xx, 0.36, zz, 0, Math.PI / 2);
  }
  return b.build();
}

export function addV2Surroundings(root, M) {
  // paving and road: swap the materials of the existing meshes (geometry and heights stay as fixed)
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.name === "ModelBase_stone") o.material = M.stoneTile || M.pavingV2;
  });
  // the street as one textured plane (world-metre UVs), sitting in the asphalt layer
  const road = new THREE.Mesh(new THREE.PlaneGeometry(88.8, 8.2), M.asphaltV2);
  road.rotation.x = -Math.PI / 2; road.position.set(-1, 0.012, 19.6); road.receiveShadow = true; road.name = "Street";
  const uv = road.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 88.8, uv.getY(i) * 8.2);
  M.asphaltV2.map.repeat.set(0.5, 0.5); M.asphaltV2.roughnessMap.repeat.set(0.5, 0.5); M.asphaltV2.normalMap.repeat.set(0.5, 0.5);
  root.add(road);

  const t = new Builder("TreesV2", M);
  [[-22, 12.6, "blossom"], [19, 12.8, "leaf"], [-36, 5, "leaf"], [33, 3, "leaf"], [8, -15.5, "blossom"]].forEach(([x, z, k], i) => tree(t, x, z, k, i + 3));
  root.add(t.build());

  const bn = new Builder("BenchesV2", M);
  benchV2(bn, -6.5, 11.4, 3.0); benchV2(bn, 9.5, 11.4, 3.0); benchV2(bn, 24, 9.0, 3.0, Math.PI);
  root.add(bn.build());

  const p = new Builder("PeopleV2", M);
  const ppl = [
    [-8, 10.5, 0.3, "older"], [-7.3, 10.7, 0.2, "adult"], [-6.6, 10.1, 0, "child"], [4.6, 12.2, 2.8, "adult"], [5.3, 12.0, 3.1, "older"],
    [12, 10.8, 1.6, "adult"], [16, 12.6, -1.5, "adult"], [-16, 11.5, 1.4, "older"], [-19.5, 13.4, -1.7, "adult"], [-27.5, 14.6, 0.5, "child"],
    [-26, 14.0, 1.5, "adult"], [1.6, 9.9, 3.14, "older"], [2.2, 10.4, 3.0, "adult"], [-33, 10, 0.8, "adult"], [35, 12, -0.9, "older"]
  ];
  ppl.forEach(([x, z, ry, age], i) => figure(p, x, 0, z, ry, { age, seed: i + 11 }));
  figure(p, -6.5, 0, 11.75, Math.PI, { age: "older", seated: true, seed: 40 });
  figure(p, 9.2, 0, 11.75, Math.PI, { age: "adult", seated: true, seed: 41 });
  dogWalker(p, -41, 11.8, Math.PI / 2, 3);
  root.add(p.build());

  const shuttle = hop(M);
  shuttle.position.set(-30, 0, 17.6);
  root.add(shuttle);
  return shuttle;
}

hooks.figure = figure;   // the residence's own people use the same figures
