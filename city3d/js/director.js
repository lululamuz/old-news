// The camera director: a small state machine over the spatial story
//   overview → building → cutaway → location → cinema
// with smooth eased flights between stations, per-state orbit limits, and a back stack so every step
// can be reversed. It knows positions and names only — never how the model was built.
import * as THREE from "three";

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class Director extends EventTarget {
  constructor(stage, config) {
    super();
    this.stage = stage; this.config = config;
    this.state = "overview"; this.ctx = {}; this.stack = [];
    this.flight = null;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.applyLimits(config.views.overview.limits);
  }

  applyLimits(l) {
    const c = this.stage.controls;
    c.minDistance = l.minDistance; c.maxDistance = l.maxDistance;
    c.minPolarAngle = l.minPolar; c.maxPolarAngle = l.maxPolar;
    c.minAzimuthAngle = l.azimuth[0]; c.maxAzimuthAngle = l.azimuth[1];
  }

  // stations are composed for a wide (16:10) frame; narrower windows step the camera back so the subject still fits
  frameFactor() { return Math.min(2.4, Math.max(1, 1.6 / this.stage.camera.aspect)); }

  fly(position, target, ms = 1400, { frame = true } = {}) {
    const cam = this.stage.camera, ctl = this.stage.controls;
    const t1 = new THREE.Vector3(...target), p1 = new THREE.Vector3(...position);
    if (frame) p1.sub(t1).multiplyScalar(this.frameFactor()).add(t1);
    const p0 = cam.position.clone(), t0 = ctl.target.clone();
    // loosen limits during the flight so the path is never clamped
    ctl.minDistance = 0.1; ctl.maxDistance = 1000; ctl.minAzimuthAngle = -Infinity; ctl.maxAzimuthAngle = Infinity; ctl.minPolarAngle = 0; ctl.maxPolarAngle = Math.PI;
    ctl.enabled = false;
    const dur = this.reduced ? 1 : ms;
    // fly as an orbit: interpolate the target, the distance and the two angles around it, so whatever the camera
    // looks at stays centred the whole way (a straight-line move with a lift made the model drift and come back)
    const s0 = new THREE.Spherical().setFromVector3(p0.clone().sub(t0));
    const s1 = new THREE.Spherical().setFromVector3(p1.clone().sub(t1));
    let dTheta = s1.theta - s0.theta;
    if (dTheta > Math.PI) dTheta -= 2 * Math.PI; else if (dTheta < -Math.PI) dTheta += 2 * Math.PI;
    ctl.enableDamping = false; ctl.update(); ctl.enableDamping = true;     // drop any leftover drag momentum
    return new Promise((resolve) => {
      this.flight = { p0, t0, p1, t1, s0, s1, dTheta, start: performance.now(), dur, resolve };
    });
  }

  update(now) {
    const f = this.flight;
    if (!f) return;
    const k = Math.min(1, (now - f.start) / f.dur), e = ease(k);
    const cam = this.stage.camera, ctl = this.stage.controls;
    ctl.target.lerpVectors(f.t0, f.t1, e);
    const r = THREE.MathUtils.lerp(f.s0.radius, f.s1.radius, e);
    const phi = THREE.MathUtils.lerp(f.s0.phi, f.s1.phi, e);
    const theta = f.s0.theta + f.dTheta * e;
    cam.position.setFromSphericalCoords(r, phi, theta).add(ctl.target);
    cam.lookAt(ctl.target);
    if (k >= 1) { this.flight = null; ctl.enabled = true; f.resolve(); }
  }

  // ctx: { place, location, view } — the caller resolves which camera station a state uses
  async go(state, ctx = {}, { push = true } = {}) {
    if (this.flight) return;
    if (push) this.stack.push({ state: this.state, ctx: this.ctx || {} });
    const prev = this.state, prevCtx = this.ctx || {};
    this.state = state; this.ctx = ctx;
    this.dispatchEvent(new CustomEvent("change", { detail: { state, prev, ctx, prevCtx } }));
    if (state === "cinema") return;                     // the encounter overlay takes over; the camera holds still
    const view = ctx.view || this.config.views.overview;
    const d = new THREE.Vector3(...view.position).distanceTo(new THREE.Vector3(...view.target));
    const limits = view.limits || { minDistance: Math.max(4, d * 0.4), maxDistance: d * 2.2, minPolar: 0.2, maxPolar: 1.45, azimuth: [-Infinity, Infinity] };
    const far = prev === "overview" && state !== "overview";
    await this.fly(view.position, view.target, far ? 2200 : state === "location" ? 1500 : 1700);
    const f = this.frameFactor();
    this.applyLimits({ ...limits, maxDistance: limits.maxDistance * f });
    this.dispatchEvent(new CustomEvent("arrived", { detail: { state, ctx } }));
  }

  back() {
    if (this.flight || !this.stack.length) return null;
    const to = this.stack.pop();
    this.go(to.state, to.ctx, { push: false });
    return to;
  }
}
