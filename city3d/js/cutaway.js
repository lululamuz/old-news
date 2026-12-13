// Opening a building like a physical scale model: its façade panels (and roof, where it has one) slide away and fade,
// staggered; closing reverses exactly. Works on any panels — procedural or from a GLB.
import { setOpacity } from "./model/source.js";

const ease = (t) => 1 - Math.pow(1 - t, 3);

export class Cutaway {
  // specs: [{ obj, move: [x, y, z] (local), delay }]
  constructor(specs) {
    this.items = specs.map((s) => ({ p: s.obj, rest: s.obj.position.clone(), move: s.move, delay: s.delay || 0 }));
    this.k = 0; this.target = 0; this.wait = 0; this.speed = 1 / 1.25;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  open(delay = 0) { this.wait = delay; this.target = 1; }
  close() { this.wait = 0; this.target = 0; }
  get isOpen() { return this.target === 1; }
  jump(open) { this.target = open ? 1 : 0; this.k = open ? 0 : 1; this.wait = 0; const r = this.reduced; this.reduced = true; this.update(1); this.reduced = r; }
  update(dt) {
    if (this.k === this.target) return false;
    if (this.wait > 0) { this.wait -= dt; return false; }
    const maxDelay = this.items.reduce((m, it) => Math.max(m, it.delay), 0), span = 1 + maxDelay;
    const step = this.reduced ? 1 : dt * this.speed / span;
    this.k = this.target > this.k ? Math.min(this.target, this.k + step) : Math.max(this.target, this.k - step);
    const t = this.k * span;
    for (const it of this.items) {
      const local = Math.max(0, Math.min(1, t - it.delay)), e = ease(local);
      it.p.position.set(it.rest.x + it.move[0] * e, it.rest.y + it.move[1] * e, it.rest.z + it.move[2] * e);
      setOpacity(it.p, 1 - Math.min(1, local * 1.25));
    }
    return true;
  }
}
