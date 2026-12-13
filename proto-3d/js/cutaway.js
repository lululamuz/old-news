// Opening the model like a physical architectural model: façade panels slide outwards and away,
// floor by floor (top first), and fade; closing reverses exactly. Works on any component that has
// panels as children — procedural or imported from a GLB.
import { panelsOf, setOpacity } from "./model/source.js";

const ease = (t) => 1 - Math.pow(1 - t, 3);

export class Cutaway {
  constructor(components, config) {
    this.items = [];
    for (const [name, spec] of Object.entries(config.cutaway)) {
      const comp = components[name];
      if (!comp) continue;
      // top panels go first: sort by height
      const panels = panelsOf(comp).slice().sort((a, b) => worldY(b) - worldY(a));
      panels.forEach((p, i) => this.items.push({ p, rest: p.position.clone(), move: spec.move, delay: i * spec.stagger }));
    }
    this.k = 0; this.target = 0; this.speed = 1 / 1.25;     // seconds for a full open
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  open(delay = 0) { this.wait = delay; this.target = 1; }
  close() { this.wait = 0; this.target = 0; }
  get isOpen() { return this.target === 1; }

  update(dt) {
    if (this.k === this.target) return false;
    if (this.wait > 0) { this.wait -= dt; return false; }
    const maxDelay = this.items.reduce((m, it) => Math.max(m, it.delay), 0);
    const span = 1 + maxDelay;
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

function worldY(o) { o.updateWorldMatrix(true, true); let y = 0, n = 0; o.traverse((c) => { if (c.isMesh) { c.geometry.computeBoundingBox(); y += c.geometry.boundingBox.max.y; n++; } }); return n ? y / n : 0; }
