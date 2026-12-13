// Narrative time of day: morning / day / evening / night. No clock — the story asks for a time and the light follows.
// Also the interior light pool: a fixed set of point lights that moves to whatever place the camera is looking at,
// so the shader cost never grows with the number of rooms in the city (and nothing recompiles).
import * as THREE from "three";

const lerp = THREE.MathUtils.lerp;

export class TimeOfDay {
  constructor(stage, M, presets) {
    Object.assign(this, { stage, M, presets });
    this.cur = this.snapshot(presets.day);
    this.from = null; this.to = null; this.t = 1; this.dur = 1;
    this.name = "day";
    this.apply();
  }
  snapshot(p) {
    return {
      sun: new THREE.Vector3(...p.sun), sunColor: new THREE.Color(p.sunColor), sun_i: p.sun_i,
      hemiSky: new THREE.Color(p.hemiSky), hemiGround: new THREE.Color(p.hemiGround), hemi_i: p.hemi_i,
      bg: new THREE.Color(p.bg), fog: new THREE.Color(p.fog === undefined ? 0xe2e0da : p.fog), exposure: p.exposure, windows: p.windows, lamps: p.lamps, neon: p.neon, interior: p.interior,
      env: p.env === undefined ? 1 : p.env
    };
  }
  // remember every material's own reflection strength once; call again after adding objects (interiors, the slice)
  collect(scene) {
    const set = new Set();
    scene.traverse((o) => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if ("envMapIntensity" in m) set.add(m); });
    for (const m of set) if (m.userData.envBase === undefined) m.userData.envBase = m.envMapIntensity;
    this.mats = [...set];
    this.night = { windows: [], lamps: [], neon: [], crosses: [] };
    for (const m of set) if (m.userData.night && this.night[m.userData.night]) this.night[m.userData.night].push(m);
    this.apply();
  }
  set(name, seconds = 4) {
    const p = this.presets[name]; if (!p) return;
    this.name = name;
    this.from = this.snapshot(this.presetLike(this.cur)); this.to = this.snapshot(p);
    this.t = seconds > 0 ? 0 : 1; this.dur = Math.max(0.001, seconds);
    if (seconds <= 0) { this.cur = this.to; this.apply(); }
  }
  // go through `via` first (e.g. evening on the way to night)
  async through(via, name, seconds = 4) {
    if (via) { this.set(via, seconds * 0.5); await new Promise((r) => setTimeout(r, seconds * 500)); }
    this.set(name, seconds * 0.6);
  }
  presetLike(c) {
    return { sun: c.sun.toArray(), sunColor: c.sunColor.getHex(), sun_i: c.sun_i, hemiSky: c.hemiSky.getHex(), hemiGround: c.hemiGround.getHex(), hemi_i: c.hemi_i,
      bg: c.bg.getHex(), fog: c.fog.getHex(), exposure: c.exposure, windows: c.windows, lamps: c.lamps, neon: c.neon, interior: c.interior, env: c.env };
  }
  update(dt) {
    if (this.t >= 1 || !this.to) return;
    this.t = Math.min(1, this.t + dt / this.dur);
    const e = this.t * this.t * (3 - 2 * this.t), a = this.from, b = this.to, c = this.cur;
    c.sun.lerpVectors(a.sun, b.sun, e);
    c.sunColor.copy(a.sunColor).lerp(b.sunColor, e); c.hemiSky.copy(a.hemiSky).lerp(b.hemiSky, e);
    c.hemiGround.copy(a.hemiGround).lerp(b.hemiGround, e); c.bg.copy(a.bg).lerp(b.bg, e); c.fog.copy(a.fog).lerp(b.fog, e);
    for (const k of ["sun_i", "hemi_i", "exposure", "windows", "lamps", "neon", "interior", "env"]) c[k] = lerp(a[k], b[k], e);
    this.apply();
  }
  apply() {
    const { stage, M } = this, c = this.cur;
    stage.sun.position.copy(c.sun).setLength(320); stage.sun.color.copy(c.sunColor); stage.sun.intensity = c.sun_i;
    stage.hemi.color.copy(c.hemiSky); stage.hemi.groundColor.copy(c.hemiGround); stage.hemi.intensity = c.hemi_i;
    stage.scene.background.copy(c.bg); if (stage.scene.fog) stage.scene.fog.color.copy(c.fog);   // haze is neutral, not the paper colour
    stage.renderer.toneMappingExposure = c.exposure;
    const N = this.night || M.nightMats || {};
    for (const m of N.windows || []) m.emissiveIntensity = 3.0 * c.windows;
    // the studio environment reflection, dimmed with the light (r160 has no scene-wide environment intensity)
    if (this.mats) for (const m of this.mats) m.envMapIntensity = m.userData.envBase * c.env;
    document.body.classList.toggle("is-night", c.env < 0.45);
    for (const m of N.lamps || []) m.emissiveIntensity = 0.15 + 3.0 * c.lamps;
    for (const m of N.neon || []) m.emissiveIntensity = 4.0 * c.neon;
    for (const m of N.crosses || []) m.emissiveIntensity = 0.25 + 1.5 * c.lamps;
    if (M.glowWarm) M.glowWarm.emissiveIntensity = 0.6 + 2.2 * c.lamps;
    this.interiorFactor = c.interior;
    this.nightness = c.windows;
  }
}

export class LightPool {
  constructor(scene, n = 8) {
    this.lights = [];
    for (let i = 0; i < n; i++) {
      const l = new THREE.PointLight(0xffc488, 0, 12, 2);
      l.name = "PoolLight" + i; scene.add(l); this.lights.push(l);
    }
    this.target = [];      // [{ pos: Vector3, color, intensity, distance }]
  }
  // specs: world-space light specs for the place in view; near: the point we look at (nearest lights win)
  assign(specs, near) {
    const list = specs.slice().sort((a, b) => a.pos.distanceToSquared(near) - b.pos.distanceToSquared(near)).slice(0, this.lights.length);
    this.target = list;
    this.lights.forEach((l, i) => {
      const s = list[i];
      if (!s) { l.userData.want = 0; return; }
      l.position.copy(s.pos); l.color.set(s.color); l.distance = s.distance; l.userData.want = s.intensity;
      l.intensity = 0;
    });
  }
  update(dt, factor) {
    for (const l of this.lights) {
      const want = (l.userData.want || 0) * factor;
      l.intensity += (want - l.intensity) * Math.min(1, dt * 3);
    }
  }
}
