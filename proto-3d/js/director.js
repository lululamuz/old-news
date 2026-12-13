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
    this.state = "overview"; this.location = null; this.stack = [];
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
    return new Promise((resolve) => {
      this.flight = { p0, t0, p1, t1, start: performance.now(), dur, resolve };
    });
  }

  update(now) {
    const f = this.flight;
    if (!f) return;
    const k = Math.min(1, (now - f.start) / f.dur), e = ease(k);
    const cam = this.stage.camera, ctl = this.stage.controls;
    cam.position.lerpVectors(f.p0, f.p1, e);
    // a gentle arc: rise a little mid-flight, like lifting a camera over a model
    cam.position.y += Math.sin(Math.PI * e) * Math.min(6, f.p0.distanceTo(f.p1) * 0.08);
    ctl.target.lerpVectors(f.t0, f.t1, e);
    if (k >= 1) { this.flight = null; ctl.enabled = true; f.resolve(); }
  }

  async go(state, location = null, { push = true } = {}) {
    if (this.flight) return;
    if (push && (state !== this.state || location !== this.location)) this.stack.push({ state: this.state, location: this.location });
    const prev = this.state;
    this.state = state; this.location = location;
    this.dispatchEvent(new CustomEvent("change", { detail: { state, prev, location } }));
    let view, limits;
    if (state === "location") {
      const loc = this.config.locations.find((l) => l.id === location);
      view = loc.view;
      const d = new THREE.Vector3(...view.position).distanceTo(new THREE.Vector3(...view.target));
      limits = { minDistance: Math.max(4, d * 0.45), maxDistance: d * 1.8, minPolar: 0.25, maxPolar: 1.5, azimuth: [-1.1, 1.1] };
    } else if (state === "cinema") {
      return;                                       // the cinema overlay takes over; the camera holds still
    } else {
      view = this.config.views[state]; limits = view.limits;
    }
    await this.fly(view.position, view.target, state === "location" ? 1500 : prev === "overview" && state === "cutaway" ? 2200 : 1700);
    const f = this.frameFactor();
    this.applyLimits({ ...limits, minDistance: limits.minDistance, maxDistance: limits.maxDistance * f });
    this.dispatchEvent(new CustomEvent("arrived", { detail: { state, location } }));
  }

  back() {
    if (this.flight || !this.stack.length) return null;
    const to = this.stack.pop();
    this.go(to.state, to.location, { push: false });
    return to;
  }
}
