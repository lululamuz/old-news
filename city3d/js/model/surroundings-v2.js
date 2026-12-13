// v2 surroundings, only the parts that shape the composition in front of the residence:
// real CC0 paving and asphalt (Poly Haven, toned), proportioned figures of different ages, a few natural trees,
// timber benches on concrete blocks, and one HOP! vehicle. The rest of the base stays as it was.
import * as THREE from "three";
import { Builder, leafBall } from "./kit.js";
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
  const std = (color, roughness = 0.9, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness, envMapIntensity: 0.5 }, o));
  Object.assign(M, {
    clothV2: [0xb8b2a6, 0x58616d, 0x8c6a58, 0x6b7563, 0xd8d3c8, 0x3a3c40, 0xa08d72, 0x7a5a60].map((c) => std(c, 0.92)),
    skinV2: [0xe3bfa2, 0xc99d7c, 0x9c6b4a, 0x6a4631].map((c) => std(c, 0.6)),
    hairV2: [0xd8d6d0, 0xa7a59f, 0x2a2420, 0x5e432c].map((c) => std(c, 0.8)),
    shoeV2: std(0x2c2a28, 0.7),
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
export function figure(b, x, y, z, ry = 0, { age = "adult", seated = false, seed = 1 } = {}) {
  const r = (k) => { const s = Math.sin(seed * 9301 + k * 49297) * 233280; return s - Math.floor(s); };
  const h = age === "child" ? 1.12 : age === "older" ? 1.56 + r(1) * 0.14 : 1.62 + r(1) * 0.18;
  const cloth = `clothV2${Math.floor(r(2) * 8)}`, legs = `clothV2${[1, 5, 6, 3][Math.floor(r(3) * 4)]}`;
  const skin = `skinV2${Math.floor(r(4) * 4)}`, hair = age === "older" ? "hairV20" : `hairV2${1 + Math.floor(r(5) * 3)}`;
  const c = Math.cos(ry), s = Math.sin(ry);
  const at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  const hu = h / 7.5, stoop = age === "older" ? 0.05 : 0;
  let hip;
  if (seated) {
    hip = y + 0.46;
    for (const sd of [-1, 1]) {
      let [px, pz] = at(sd * 0.09, 0.24); b.add(new THREE.CylinderGeometry(0.05, 0.045, 0.44, 10), legs, px, y + 0.22, pz);
      [px, pz] = at(sd * 0.09, 0.05); b.add(new RoundedBoxGeometry(0.13, 0.13, 0.42, 2, 0.05), legs, px, hip - 0.0, pz, ry);
    }
  } else {
    hip = y + h * 0.47;
    for (const sd of [-1, 1]) {
      let [px, pz] = at(sd * 0.085, 0); b.add(new THREE.CylinderGeometry(0.068, 0.048, hip - y - 0.06, 10), legs, px, y + 0.06 + (hip - y - 0.06) / 2, pz);
      [px, pz] = at(sd * 0.085, 0.04); b.add(new RoundedBoxGeometry(0.1, 0.07, 0.25, 2, 0.03), "shoeV2", px, y + 0.035, pz, ry);
    }
  }
  const th = h * 0.3;
  const torso = new THREE.CylinderGeometry(0.17, 0.15, th, 14); torso.scale(1, 1, 0.6);
  torso.rotateX(stoop);
  let [tx, tz] = at(0, -stoop * 0.6);
  b.add(torso, cloth, tx, hip + th / 2, tz, ry);
  for (const sd of [-1, 1]) {
    const [ax, az] = at(sd * 0.215, -stoop + (seated ? 0.1 : 0));
    b.add(new THREE.CylinderGeometry(0.05, 0.042, th * 0.78, 8), cloth, ax, hip + th * 0.6, az);
    b.add(new THREE.SphereGeometry(0.038, 8, 6), skin, ax, hip + th * 0.18, az);
  }
  const [nx, nz] = at(0, -stoop * 1.3);
  b.add(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 8), skin, nx, hip + th + 0.04, nz);
  const head = new THREE.SphereGeometry(hu * 0.5, 16, 12); head.scale(0.9, 1.08, 1);
  b.add(head, skin, nx, hip + th + 0.09 + hu * 0.52, nz);
  const cap = new THREE.SphereGeometry(hu * 0.53, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5); cap.scale(0.9, 1.05, 1); cap.rotateX(-0.25);
  b.add(cap, hair, nx, hip + th + 0.09 + hu * 0.6, nz, ry);
  if (age === "older" && !seated) { const [sx, sz] = at(0.28, 0.14); b.cyl("metalDark", sx, y, sz, 0.012, 0.012, hip - y + 0.05, 6); }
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
    [-8, 10.5, 0.3, "older"], [-7.3, 10.7, 0.2, "adult"], [-6.9, 11.3, 0, "child"], [4.6, 12.2, 2.8, "adult"], [5.3, 12.0, 3.1, "older"],
    [12, 10.8, 1.6, "adult"], [16, 12.6, -1.5, "adult"], [-16, 11.5, 1.4, "older"], [-19.5, 13.4, -1.7, "adult"], [22.5, 12.6, 0.5, "child"],
    [-26, 14.0, 1.5, "adult"], [1.6, 9.9, 3.14, "older"], [2.2, 10.4, 3.0, "adult"], [-33, 10, 0.8, "adult"], [35, 12, -0.9, "older"]
  ];
  ppl.forEach(([x, z, ry, age], i) => figure(p, x, 0, z, ry, { age, seed: i + 11 }));
  figure(p, -6.5, 0, 11.75, Math.PI, { age: "older", seated: true, seed: 40 });
  figure(p, 9.2, 0, 11.75, Math.PI, { age: "adult", seated: true, seed: 41 });
  root.add(p.build());

  const shuttle = hop(M);
  shuttle.position.set(-30, 0, 17.6);
  root.add(shuttle);
  return shuttle;
}
