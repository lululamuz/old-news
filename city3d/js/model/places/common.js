// Shared pieces for city places: time-of-day materials, window bands, removable façade panels, lights.
import * as THREE from "three";
import { Builder } from "../kit.js";

const std = (color, roughness = 0.85, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness, envMapIntensity: 0.6 }, o));

// materials that respond to the narrative time of day. timeofday.js drives their `night` values.
export function cityMaterials(M) {
  if (M._city) return;
  M._city = true;
  Object.assign(M, {
    // glazing: by day a quiet reflection, by night some windows glow
    winDay: std(0xb3bec0, 0.14, { metalness: 0.15, envMapIntensity: 0.9 }),
    winWarm: std(0x7d8486, 0.2, { emissive: new THREE.Color(0xffc98a), emissiveIntensity: 0, metalness: 0.2 }),
    winCool: std(0x7d8486, 0.2, { emissive: new THREE.Color(0xd8e4ff), emissiveIntensity: 0 }),
    lampGlow: std(0xfff2dc, 0.5, { emissive: new THREE.Color(0xffd9a0), emissiveIntensity: 0.2 }),
    neonPink: std(0x8a6a74, 0.5, { emissive: new THREE.Color(0xff5c9a), emissiveIntensity: 0 }),
    neonBlue: std(0x6a7184, 0.5, { emissive: new THREE.Color(0x6a8cff), emissiveIntensity: 0 }),
    neonAmber: std(0x7a6a5a, 0.5, { emissive: new THREE.Color(0xffb35a), emissiveIntensity: 0 }),
    signLight: std(0xf4f1ea, 0.6, { emissive: new THREE.Color(0xfff6e6), emissiveIntensity: 0 }),
    // façades and finishes
    plasterWarm: std(0xece5d8, 0.9), plasterCool: std(0xe3e2dd, 0.9), concretePale: std(0xd9d4ca, 0.88),
    stoneBase: std(0xc9c0ae, 0.85), brickDark: std(0x4a433f, 0.9), brickWarm: std(0x9c7c66, 0.9),
    timber: std(0xb48e66, 0.62), timberDark: std(0x6b4b34, 0.6), walnut: std(0x4e3526, 0.5), brass: std(0xb8964e, 0.35, { metalness: 0.8 }),
    alu: std(0xbfc1bf, 0.4, { metalness: 0.8 }), aluDark: std(0x3d3b38, 0.45, { metalness: 0.6 }),
    roofGrey: std(0xb9b5ad, 0.92), roofGravel: std(0xa7a197, 1.0),
    water: new THREE.MeshStandardMaterial({ color: 0xa9d2cf, roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.72, envMapIntensity: 1.0 }),
    waterWarm: new THREE.MeshStandardMaterial({ color: 0xc3dcd2, roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.7, envMapIntensity: 1.0 }),
    tile: std(0xdcd9d2, 0.35), tileDark: std(0xb9c2c0, 0.35), hinokiTub: std(0xd2b48a, 0.55),
    matGreen: std(0x8e9b78, 0.95), matOchre: std(0xc7a067, 0.95), towel: std(0xf2efe8, 0.95), robe: std(0xc9b79f, 0.9),
    clay: std(0xb07a5a, 0.9), feltRed: std(0x8a3c34, 0.9), feltGreen: std(0x3f6a4e, 0.9),
    speaker: std(0x2a2522, 0.5), screenDark: std(0x15181c, 0.3, { emissive: new THREE.Color(0x30405a), emissiveIntensity: 0.2 }),
    gravel: std(0xcfc7b8, 1.0), soilBed: std(0x5c4a3a, 1.0), crop: std(0x7d9655, 0.85, { flatShading: true }), cropDark: std(0x5f7a45, 0.85, { flatShading: true }),
    playRed: std(0xd06a4c, 0.6), playYellow: std(0xe2be52, 0.6), playBlue: std(0x6c8fb8, 0.6), sand: std(0xe6d6b4, 1.0),
    // the everyday city's façades: muted, mineral colours (quiet modernism), never toy-bright
    facTerracotta: std(0xc29a86, 0.9), facSage: std(0xb4bca8, 0.9), facDustyBlue: std(0xadb7c0, 0.9),
    facOchre: std(0xd3c09a, 0.9), facRose: std(0xd6c0b6, 0.9), facSlate: std(0x868d92, 0.88),
    facCream: std(0xe6ded0, 0.9), facTeal: std(0xaec3be, 0.9), facCharcoal: std(0x5f5b57, 0.88), facBrick: std(0xa27a66, 0.92),
    recess: std(0x6b655e, 0.95),
    corten: std(0x7e4a30, 0.78, { metalness: 0.25 }), copperSlat: std(0xa8673f, 0.5, { metalness: 0.35 }),
    beige: std(0xd9c9ab, 0.8), beigeSlat: std(0xe6d8bd, 0.6), concrete: std(0xaeaba4, 0.9),
    hospWhite: std(0xfbfbf9, 0.45, { envMapIntensity: 0.9 }),
    // the homes: white render, deep shadowed recesses, scalloped parapets (seen from both sides)
    stucco: std(0xf3f0ea, 0.97, { envMapIntensity: 0.5 }), stuccoShade: std(0xd9d3c9, 0.97),
    stuccoDS: std(0xf3f0ea, 0.97, { envMapIntensity: 0.5, side: THREE.DoubleSide }),
    lawn: std(0x55683f, 1.0), olive: std(0x6f7a55, 0.95, { flatShading: true }),
    meadow: std(0x9aa86a, 1.0, { flatShading: true }),
    // frosted glass for homes: bright, glassy, never see-through; a soft warm glow at night
    frost: std(0xc4d3da, 0.2, { metalness: 0.1, envMapIntensity: 1.1, emissive: new THREE.Color(0x7a5a3c), emissiveIntensity: 0 }),   // the shadowed back wall of a recessed balcony
    solar: std(0x26375a, 0.28, { metalness: 0.5, envMapIntensity: 1.1 }), roofDeck: std(0xa98a68, 0.7),
    doorRed: std(0xc8553d, 0.5), doorBlue: std(0x3e64a8, 0.5), doorGreen: std(0x4f7a5c, 0.5), doorYellow: std(0xe0b43c, 0.5),
    crossGreen: std(0x2f9a5e, 0.5, { emissive: new THREE.Color(0x2f9a5e), emissiveIntensity: 0.25 }),
    crossBlue: std(0x2f6fbe, 0.5, { emissive: new THREE.Color(0x2f6fbe), emissiveIntensity: 0.25 }),
    // care & health pavilions: clear blue-green glass all round, and the "+" skylight in the roof
    careGlass: std(0x9fcfe0, 0.08, { metalness: 0.35, envMapIntensity: 1.3, transparent: true, opacity: 0.5 }),
    skyGlass: std(0x4f93ea, 0.06, { metalness: 0.15, envMapIntensity: 1.2, transparent: true, opacity: 0.8, emissive: new THREE.Color(0x2f6fbe), emissiveIntensity: 0.25 }),
    // the street section: POP! slow lanes (soft sage, matte), the kerb-side furnishing band, rest furniture
    slowLane: std(0xb9c49b, 0.95, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    furnBand: std(0xcdc6b9, 0.9), restWood: std(0xb98d5e, 0.6), restConcrete: std(0xdcd7cd, 0.85),
    signBlue: std(0x2f6fbe, 0.5),
    // privacy at home: frosted balustrades and light curtains
    frostRail: std(0xdfe6e6, 0.35, { transparent: true, opacity: 0.88 }), curtain: std(0xefe7da, 0.95),
    // the kindergarten and its playground: soft rubber, candy colours
    rubber: std(0xe9a58b, 0.95), rubberMint: std(0x9fd3bd, 0.95), kgCream: std(0xf6e6c6, 0.85), kgMint: std(0xa8d5c0, 0.8),
    kgLilac: std(0xbfaedc, 0.8), playGreen: std(0x7fb878, 0.6), rope: std(0x8a6a48, 0.9)
  });
  M.nightMats = {
    windows: [M.winWarm, M.winCool], lamps: [M.lampGlow, M.signLight, M.frost],
    neon: [M.neonPink, M.neonBlue, M.neonAmber], crosses: [M.crossGreen, M.crossBlue, M.skyGlass]
  };
  // tag them: clones (façade panels that fade) carry the tag and follow the time of day too
  for (const [kind, list] of Object.entries(M.nightMats)) for (const m of list) m.userData.night = kind;
}

// a horizontal band of windows: glass with mullions; `lit` share glows at night (deterministic per seed)
export function windowBand(b, x0, x1, y, h, z, { depth = 0.06, bay = 1.6, seed = 1, lit = 0.45, face = "z", frame = "aluDark" } = {}) {
  let s = seed * 9301;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const n = Math.max(1, Math.round((x1 - x0) / bay)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * w, mat = rnd() < lit ? (rnd() < 0.85 ? "winWarm" : "winCool") : "winDay";
    if (face === "z") b.box(mat, xa + 0.04, y, z - depth / 2, w - 0.08, h, depth);
    else b.box(mat, z - depth / 2, y, xa + 0.04, depth, h, w - 0.08);
  }
  for (let i = 0; i <= n; i++) {
    const xa = x0 + i * w;
    if (face === "z") b.box(frame, xa - 0.03, y, z - depth / 2 - 0.02, 0.06, h, depth + 0.04);
    else b.box(frame, z - depth / 2 - 0.02, y, xa - 0.03, depth + 0.04, h, 0.06);
  }
}

// façade panels that slide away in the cutaway: one Builder per panel, returned as specs for the Cutaway
export function panel(name, M, draw, move, delay = 0) {
  const b = new Builder(name, M);
  draw(b);
  const g = b.build({ cloneMaterials: true });
  return { obj: g, move, delay };
}

// warm interior point lights (scaled by time of day in timeofday.js)
export function pointLight(group, x, y, z, intensity = 30, distance = 14, color = 0xffc488) {
  const l = new THREE.PointLight(color, intensity, distance, 2);
  l.position.set(x, y, z);
  l.userData.base = intensity;
  l.userData.interior = true;
  group.add(l);
  return l;
}

// a simple pictogram plate (cross / bed / book / wave), drawn into a canvas — no words
export function pictogram(kind, color = "#2f6fbe", bg = "#f6f3ec") {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, 128, 128);
  x.fillStyle = color; x.strokeStyle = color; x.lineWidth = 10; x.lineCap = "round";
  if (kind === "cross") { x.fillRect(48, 20, 32, 88); x.fillRect(20, 48, 88, 32); }
  else if (kind === "book") { x.beginPath(); x.moveTo(20, 34); x.lineTo(64, 44); x.lineTo(108, 34); x.lineTo(108, 96); x.lineTo(64, 106); x.lineTo(20, 96); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(64, 44); x.lineTo(64, 106); x.stroke(); }
  else if (kind === "wave") { for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= 88; i += 4) x.lineTo(20 + i, 40 + k * 24 + Math.sin(i / 10) * 6); x.stroke(); } }
  else if (kind === "child") { x.beginPath(); x.arc(64, 34, 14, 0, 7); x.fill(); x.fillRect(50, 52, 28, 34); x.fillRect(46, 86, 12, 26); x.fillRect(70, 86, 12, 26); }
  else if (kind === "civic") { x.fillRect(22, 96, 84, 10); for (let i = 0; i < 4; i++) x.fillRect(30 + i * 20, 50, 8, 44); x.beginPath(); x.moveTo(18, 46); x.lineTo(64, 18); x.lineTo(110, 46); x.closePath(); x.fill(); }
  else if (kind === "access") { x.beginPath(); x.arc(58, 26, 10, 0, 7); x.fill(); x.fillRect(52, 40, 12, 36); x.fillRect(52, 66, 34, 10); x.fillRect(78, 66, 10, 34);
    x.beginPath(); x.lineWidth = 9; x.arc(58, 84, 24, 0.2, 5.3); x.stroke(); }
  else if (kind === "water") { x.beginPath(); x.moveTo(64, 18); x.bezierCurveTo(90, 54, 98, 70, 98, 82); x.arc(64, 82, 34, 0, Math.PI); x.bezierCurveTo(30, 70, 38, 54, 64, 18); x.fill(); }
  else if (kind === "dock") { x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 40, 0, 7); x.stroke(); x.beginPath(); x.moveTo(42, 64); x.lineTo(86, 64); x.moveTo(70, 46); x.lineTo(88, 64); x.lineTo(70, 82); x.stroke(); }
  else if (kind === "rest") { x.fillRect(24, 64, 80, 10); x.fillRect(24, 36, 10, 38); x.fillRect(30, 74, 8, 30); x.fillRect(90, 74, 8, 30); }
  else if (kind === "note") { x.beginPath(); x.arc(46, 92, 14, 0, 7); x.fill(); x.fillRect(56, 28, 8, 64); x.fillRect(56, 28, 40, 10); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function plate(group, kind, x, y, z, s = 0.9, ry = 0, color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ map: pictogram(kind, color), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0, emissiveMap: null }));
  m.material.userData.signPlate = true;
  m.position.set(x, y, z); m.rotation.y = ry; m.name = "Sign_" + kind;
  group.add(m);
  return m;
}
