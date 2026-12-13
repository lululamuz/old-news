// Physically based materials for an architectural exhibition model.
// Textures are drawn once on small canvases (≤512 px): concrete, stone paving, timber, terrazzo.
import * as THREE from "three";

let maxAniso = 4;
function canvasTex(size, draw, { repeat = [1, 1], color = true } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  draw(x, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = maxAniso;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function concrete(x, s, base, seed) {
  const r = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 26; i++) {           // soft cloudy variation
    const g = x.createRadialGradient(r() * s, r() * s, 0, r() * s, r() * s, 40 + r() * 120);
    const a = 0.025 + r() * 0.04, d = r() < 0.5 ? 0 : 255;
    g.addColorStop(0, `rgba(${d},${d},${d},${a})`); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, s, s);
  }
  for (let i = 0; i < s * s / 14; i++) {    // aggregate speckle
    const v = r() < 0.5 ? 0 : 255;
    x.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.07})`;
    x.fillRect(r() * s, r() * s, 1, 1);
  }
  for (let i = 0; i < 90; i++) {            // tiny air pockets
    x.fillStyle = `rgba(60,55,50,${0.12 + r() * 0.12})`;
    x.beginPath(); x.arc(r() * s, r() * s, 0.6 + r() * 1.2, 0, 7); x.fill();
  }
}

export function makeMaterials(renderer) {
  maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const concreteMap = canvasTex(512, (x, s) => concrete(x, s, "#d8d3ca", 3), { repeat: [1, 1] });
  // extrusions (slabs) carry UVs in metres: tile every ~5 m
  const concreteMapM = concreteMap.clone(); concreteMapM.repeat.set(0.2, 0.2); concreteMapM.needsUpdate = true;

  const paving = canvasTex(512, (x, s) => {
    const r = rng(8);
    x.fillStyle = "#cdc6ba"; x.fillRect(0, 0, s, s);
    const rows = 8, h = s / rows;
    for (let j = 0; j < rows; j++) {
      const w = s / 4, off = (j % 2) * w / 2;
      for (let i = -1; i < 5; i++) {
        const v = 196 + Math.floor(r() * 22);
        x.fillStyle = `rgb(${v},${v - 6},${v - 16})`;
        x.fillRect(i * w + off + 1.5, j * h + 1.5, w - 3, h - 3);
      }
    }
    concreteSpeck(x, s, r);
  }, { repeat: [14, 10] });

  const wood = canvasTex(512, (x, s) => {
    const r = rng(5);
    x.fillStyle = "#b98a5c"; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 180; i++) {
      const y = r() * s, a = 0.04 + r() * 0.08, d = r() < 0.6 ? 70 : 230;
      x.strokeStyle = `rgba(${d},${d * 0.75},${d * 0.5},${a})`;
      x.lineWidth = 0.6 + r() * 2.2;
      x.beginPath(); x.moveTo(0, y);
      for (let px = 0; px <= s; px += 32) x.lineTo(px, y + Math.sin(px / 60 + i) * 3 * r());
      x.stroke();
    }
  }, { repeat: [1, 1] });

  const terrazzo = canvasTex(256, (x, s) => {
    const r = rng(12);
    x.fillStyle = "#e6e1d7"; x.fillRect(0, 0, s, s);
    const chips = ["#c9c1b2", "#b5ab9a", "#d9d2c4", "#a89f8f", "#c4b8a8"];
    for (let i = 0; i < 520; i++) { x.fillStyle = chips[i % chips.length]; x.beginPath(); x.arc(r() * s, r() * s, 0.6 + r() * 2.2, 0, 7); x.fill(); }
  }, { repeat: [1, 1] });

  const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ envMapIntensity: 0.65 }, o));
  const M = {
    concrete: std({ color: 0xffffff, map: concreteMap, roughness: 0.88 }),
    concreteM: std({ color: 0xffffff, map: concreteMapM, roughness: 0.88 }),
    concreteWarm: std({ color: 0xe9e1d3, map: concreteMap, roughness: 0.9 }),
    stone: std({ color: 0xffffff, map: paving, roughness: 0.92 }),
    stoneEdge: std({ color: 0xc9c0b1, roughness: 0.9 }),
    plaster: std({ color: 0xf1ece3, roughness: 0.95 }),
    wood: std({ color: 0xffffff, map: wood, roughness: 0.62 }),
    woodLight: std({ color: 0xf0d6b0, map: wood, roughness: 0.6 }),
    woodDark: std({ color: 0x9b6f47, map: wood, roughness: 0.6 }),
    woodFloor: std({ color: 0xe2c49c, map: wood, roughness: 0.55 }),
    terrazzo: std({ color: 0xffffff, map: terrazzo, roughness: 0.5 }),
    baseWood: std({ color: 0xc89a66, map: wood, roughness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xcfdde0, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.22,
                                            envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide }),
    glassRail: new THREE.MeshPhysicalMaterial({ color: 0xe2ecec, roughness: 0.05, transparent: true, opacity: 0.16,
                                                envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide }),
    metal: std({ color: 0x75787a, roughness: 0.45, metalness: 0.7 }),
    metalLight: std({ color: 0xb7b9b6, roughness: 0.4, metalness: 0.6 }),
    metalDark: std({ color: 0x3e4143, roughness: 0.5, metalness: 0.6 }),
    fabricSand: std({ color: 0xc9b9a2, roughness: 1 }),
    fabricSage: std({ color: 0x8f9c86, roughness: 1 }),
    fabricClay: std({ color: 0xb98670, roughness: 1 }),
    fabricOat: std({ color: 0xe4dacb, roughness: 1 }),
    fabricInk: std({ color: 0x5b6470, roughness: 1 }),
    linen: std({ color: 0xf3efe7, roughness: 1 }),
    soil: std({ color: 0x6d5a45, roughness: 1 }),
    leaf: std({ color: 0x6f8a4c, roughness: 0.9 }),
    leafLight: std({ color: 0x93a861, roughness: 0.9 }),
    grass: std({ color: 0x86a05a, roughness: 1 }),
    blossom: std({ color: 0xf0c3cc, roughness: 0.9 }),
    bark: std({ color: 0x5d4a3a, roughness: 1 }),
    // small, selective accents
    accentLime: std({ color: 0xd2dc3c, roughness: 0.45 }),
    asphalt: std({ color: 0x5b5a57, roughness: 0.96, metalness: 0 }),
    marking: std({ color: 0xf1eee6, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    markingLime: std({ color: 0xd2dc3c, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    tactile: std({ color: 0xd8b25a, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    accentOrange: std({ color: 0xe0873a, roughness: 0.7 }),
    accentRed: std({ color: 0xc4563f, roughness: 0.7 }),
    accentGreen: std({ color: 0x79a64a, roughness: 0.8 }),
    accentBlue: std({ color: 0x6f8fb8, roughness: 0.7 }),
    pharmacyGreen: std({ color: 0x3aa36a, emissive: 0x2fbf6e, emissiveIntensity: 1.4, roughness: 0.4 }),
    white: std({ color: 0xf6f4ef, roughness: 0.6 }),
    black: std({ color: 0x2b2c2d, roughness: 0.5 }),
    ceramic: std({ color: 0xeeeae3, roughness: 0.3 }),
    // light sources inside the model
    glowWarm: new THREE.MeshStandardMaterial({ color: 0xfff1db, emissive: 0xffc98a, emissiveIntensity: 2.4, roughness: 1 }),
    glowSoft: new THREE.MeshStandardMaterial({ color: 0xfff6ea, emissive: 0xffe1b8, emissiveIntensity: 1.3, roughness: 1 }),
    glowCool: new THREE.MeshStandardMaterial({ color: 0xf2f7fa, emissive: 0xdff0ff, emissiveIntensity: 1.2, roughness: 1 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x20262c, emissive: 0x6fa0c0, emissiveIntensity: 0.6, roughness: 0.3 }),
    people: [0x8d8a84, 0x56606b, 0xb7a48c, 0x9a6f5a, 0x6f7d66, 0xd9d1c3, 0x3f4247, 0xa9b4bf].map(c => std({ color: c, roughness: 0.9 })),
    skin: [0xe2bfa0, 0xc79a76, 0x9b6a49, 0x6e4a33, 0xd9b08c].map(c => std({ color: c, roughness: 0.8 }))
  };
  return M;
}

function concreteSpeck(x, s, r) {
  for (let i = 0; i < s * s / 20; i++) {
    const v = r() < 0.5 ? 0 : 255;
    x.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.05})`;
    x.fillRect(r() * s, r() * s, 1, 1);
  }
}

// a sign painted onto a small texture (restrained typography: one face, one line)
export function signTexture(text, { color = "#ffffff", bg = null, font = "600 92px 'DM Sans', sans-serif", w = 1024, h = 256, align = "left" } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d");
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = color; x.font = font; x.textBaseline = "middle"; x.textAlign = align;
  x.fillText(text, align === "center" ? w / 2 : 24, h / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}
