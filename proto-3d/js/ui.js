// Interaction layer: picking, hover volumes, minimal labels, the location card, breadcrumbs, the cinema.
// Locations are data (config.locations) with their own hit volumes — independent of the model's meshes,
// so the same interaction works on a procedural or a GLB building.
import * as THREE from "three";

const HIT = {   // interaction volumes [w, h, d], centred on the location anchor; defaults per floor-wide space
  "global-kitchen": [15, 7.6, 15], market: [11.5, 4.2, 16], pharmacy: [8.4, 4.2, 16], lobby: [5.8, 4.2, 16],
  care: [26, 3.2, 17.5], amenities: [26, 3.2, 17.5], apartments: [26, 9.8, 19], garden: [27, 4, 15]
};
const HIT_Y = { apartments: 15.9, garden: 21.4, care: 5.9, amenities: 9.2 };

export class UI {
  constructor({ stage, director, cutaway, model, config }) {
    Object.assign(this, { stage, director, cutaway, model, config });
    this.ray = new THREE.Raycaster();
    this.ptr = new THREE.Vector2();
    this.hover = null;
    this.down = null;
    this.el = {
      labels: document.getElementById("labels"), card: document.getElementById("card"), crumbs: document.getElementById("crumbs"),
      hint: document.getElementById("hint"), cinema: document.getElementById("cinema"), toggle: document.getElementById("toggle-open")
    };
    try { this.cardFolded = localStorage.getItem("oldnews.3d.cardFolded") === "1"; } catch (err) { this.cardFolded = false; }
    this.buildHitVolumes();
    this.buildLabels();
    this.bind();
    this.render();
  }

  /* ---------- hit volumes (invisible boxes that glow softly on hover) ---------- */
  buildHitVolumes() {
    // the pick volumes stay invisible (so they never enter shadows or the AO pass); a thin warm outline shows on hover
    this.volumes = new THREE.Group();
    this.volumes.name = "InteractionVolumes";
    this.outlines = new THREE.Group();
    this.outlines.name = "InteractionOutlines";
    for (const loc of this.config.locations) {
      const [w, h, d] = HIT[loc.id] || [8, 3.4, 12];
      const geo = new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
      m.visible = false;
      const z = loc.id === "global-kitchen" ? 1.6 : loc.id === "garden" ? loc.anchor[2] - 2 : loc.anchor[2] - 0.4;
      m.position.set(loc.anchor[0], HIT_Y[loc.id] ?? loc.anchor[1], z);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xd9822b, transparent: true, opacity: 0.7, depthTest: false }));
      edges.position.copy(m.position);
      edges.visible = false;
      edges.renderOrder = 10;
      m.userData.location = loc.id;
      m.userData.edges = edges;
      this.volumes.add(m);
      this.outlines.add(edges);
    }
    this.volumes.updateMatrixWorld(true);
    this.stage.scene.add(this.volumes, this.outlines);
  }

  setHover(id) {
    if (this.hover === id) return;
    this.hover = id;
    for (const v of this.volumes.children) v.userData.edges.visible = v.userData.location === id;
    for (const l of this.labels) l.el.classList.toggle("is-hot", l.id === id);
    this.stage.renderer.domElement.style.cursor = id ? "pointer" : "";
  }

  /* ---------- labels ---------- */
  buildLabels() {
    this.labels = this.config.locations.map((loc) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "lbl" + (loc.interview ? " lbl--story" : "");
      el.innerHTML = `<span class="lbl__dot" aria-hidden="true"></span><span class="lbl__name"></span>`;
      el.querySelector(".lbl__name").textContent = loc.name;
      el.setAttribute("aria-label", `${loc.name}, ${loc.floor}`);
      el.addEventListener("click", () => this.director.go("location", loc.id));
      el.addEventListener("pointerenter", () => this.setHover(loc.id));
      el.addEventListener("pointerleave", () => this.setHover(null));
      el.addEventListener("focus", () => this.setHover(loc.id));
      el.addEventListener("blur", () => this.setHover(null));
      this.el.labels.appendChild(el);
      return { id: loc.id, el, p: new THREE.Vector3(...loc.anchor) };
    });
  }

  placeLabels() {
    const show = this.director.state === "cutaway" || this.director.state === "location";
    this.el.labels.classList.toggle("is-on", show && !this.director.flight);
    if (!show) return;
    const cam = this.stage.camera, w = this.stage.renderer.domElement.clientWidth, h = this.stage.renderer.domElement.clientHeight, v = new THREE.Vector3();
    for (const l of this.labels) {
      v.copy(l.p).project(cam);
      const off = v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05;
      l.el.style.visibility = off ? "hidden" : "";
      l.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
      l.el.classList.toggle("is-current", this.director.state === "location" && this.director.location === l.id);
    }
  }

  /* ---------- picking ---------- */
  pick(e) {
    const r = this.stage.renderer.domElement.getBoundingClientRect();
    this.ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.ptr, this.stage.camera);
    const s = this.director.state;
    if (s === "overview" || s === "building") {
      return this.ray.intersectObject(this.model.root, true).length ? "building" : null;
    }
    if (s === "cutaway" || s === "location") {
      const hits = this.ray.intersectObjects(this.volumes.children, false);
      if (!hits.length) return null;
      // prefer the smallest volume the ray passes through (a room inside a floor)
      hits.sort((a, b) => vol(a.object) - vol(b.object));
      return hits[0].object.userData.location;
    }
    return null;
  }

  bind() {
    const cv = this.stage.renderer.domElement;
    cv.addEventListener("pointermove", (e) => {
      if (this.director.flight || this.director.state === "cinema") return;
      const hit = this.pick(e);
      if (hit === "building") { this.setHover(null); cv.style.cursor = "pointer"; this.hint("Open the Integrated Residence"); }
      else { this.setHover(hit); if (!hit) this.hint(null); else this.hint(this.config.locations.find((l) => l.id === hit).name); }
    });
    cv.addEventListener("pointerdown", (e) => { this.down = { x: e.clientX, y: e.clientY }; });
    cv.addEventListener("pointerup", (e) => {
      if (!this.down || Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 6) { this.down = null; return; }
      this.down = null;
      if (this.director.flight) return;
      const hit = this.pick(e);
      if (hit === "building") this.openBuilding();
      else if (hit) this.director.go("location", hit);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.back(); });
    this.el.toggle.addEventListener("click", () => {
      if (this.director.state === "overview" || this.director.state === "building") this.openBuilding();
      else this.director.go("building");
    });
    document.getElementById("reset").addEventListener("click", () => { this.director.stack = []; this.director.go("overview", null, { push: false }); });
    this.el.card.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "enter") this.enterCinema();
      if (b.dataset.act === "back") this.back();
      if (b.dataset.act === "fold") {
        // ignore a second toggle arriving within 350 ms (a double click, or a doubled synthetic click) — it would undo the first
        const now = performance.now(); if (now - (this.lastFold || 0) < 350) return; this.lastFold = now;
        this.cardFolded = !this.cardFolded;
        try { localStorage.setItem("oldnews.3d.cardFolded", this.cardFolded ? "1" : "0"); } catch (err) {}
        this.render();
        const f = this.el.card.querySelector("[data-act='fold']"); if (f) f.focus();
      }
    });
    this.el.cinema.addEventListener("click", (e) => { if (e.target.closest("[data-act='leave']")) this.leaveCinema(); });
    this.el.crumbs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-to]");
      if (!b) return;
      const to = b.dataset.to;
      this.director.stack = [];
      if (to === "overview") this.director.go("overview", null, { push: false });
      if (to === "cutaway") { this.director.stack.push({ state: "building" }); this.director.go("cutaway", null, { push: false }); }
    });

    this.director.addEventListener("change", (e) => {
      const { state, prev } = e.detail;
      // coming from the city the façade starts opening a moment into the flight, so camera and model move as one
      if (state === "cutaway" || state === "location" || state === "cinema") this.cutaway.open(prev === "overview" ? 0.45 : 0);
      else this.cutaway.close();
      if (prev === "cinema" && state !== "cinema") this.el.cinema.hidden = true;
      this.setHover(null);
      this.render();
    });
    this.director.addEventListener("arrived", (e) => {
      // arriving at the building opens it straight away: focus, then cut away
      if (e.detail.state === "building" && this.autoOpen) { this.autoOpen = false; this.director.go("cutaway"); }
      this.render();
    });
  }

  openBuilding() {
    // one continuous flight from the city straight to the opened model (no stop at the "building" station)
    if (this.director.state === "overview") this.director.go("cutaway");
    else if (this.director.state === "building") this.director.go("cutaway");
  }

  back() {
    if (this.director.state === "cinema") return this.leaveCinema();
    this.director.back();
  }

  hint(text) { this.el.hint.textContent = text || ""; this.el.hint.classList.toggle("is-on", !!text); }

  /* ---------- the card + breadcrumbs ---------- */
  render() {
    const d = this.director, loc = this.config.locations.find((l) => l.id === d.location);
    const crumbs = [`<button type="button" data-to="overview">City</button>`];
    if (d.state !== "overview") crumbs.push(`<button type="button" data-to="cutaway">Integrated Residence</button>`);
    if (loc && (d.state === "location" || d.state === "cinema")) crumbs.push(`<span>${esc(loc.name)}</span>`);
    this.el.crumbs.innerHTML = crumbs.join('<span class="crumbs__sep" aria-hidden="true">/</span>');

    this.el.toggle.textContent = d.state === "overview" || d.state === "building" ? "Open the building" : "Close the building";
    this.el.toggle.hidden = d.state === "location" || d.state === "cinema";

    // the card can be folded into a small tab (remembered while browsing) so it never has to cover the model
    const folded = this.cardFolded;
    const fold = (label) => `<button class="card__fold" type="button" data-act="fold" aria-expanded="${!folded}" aria-label="${folded ? "Show" : "Hide"} details: ${esc(label)}">` +
      `<span class="card__fold-icon" aria-hidden="true">${folded ? "+" : "–"}</span></button>`;
    if (d.state === "location" && loc) {
      this.el.card.hidden = false;
      this.el.card.classList.toggle("is-folded", folded);
      this.el.card.innerHTML = folded
        ? `<div class="card__tab"><span class="card__tab-name">${esc(loc.name)}</span>` +
          (loc.interview ? `<button class="card__enter card__enter--mini" type="button" data-act="enter">Go in <span aria-hidden="true">→</span></button>` : "") + fold(loc.name) + `</div>`
        : fold(loc.name) + `<p class="card__floor">${esc(loc.floor)}</p><h2 class="card__name">${esc(loc.name)}</h2><p class="card__blurb">${esc(loc.blurb)}</p>` +
          (loc.interview ? `<button class="card__enter" type="button" data-act="enter">Go in <span aria-hidden="true">→</span><small>interview · placeholder</small></button>` : "") +
          `<button class="card__back" type="button" data-act="back">← Back to the building</button>`;
    } else if (d.state === "cutaway") {
      this.el.card.hidden = false;
      this.el.card.classList.toggle("is-folded", folded);
      this.el.card.innerHTML = folded
        ? `<div class="card__tab"><span class="card__tab-name">Integrated Residence</span>${fold("Integrated Residence")}</div>`
        : fold("Integrated Residence") + `<p class="card__floor">Integrated Residence</p><h2 class="card__name">Seven floors, one neighbourhood</h2>` +
          `<p class="card__blurb">Homes, care, shared rooms, a market and the Global Kitchen under one roof. Choose a space to look closer.</p>`;
    } else this.el.card.hidden = true;
  }

  /* ---------- cinematic transition (placeholder) ---------- */
  async enterCinema() {
    const loc = this.config.locations.find((l) => l.id === this.director.location);
    if (!loc || !loc.interview) return;
    const cin = this.el.cinema;
    const t = new THREE.Vector3(...loc.view.target), p = new THREE.Vector3(...loc.view.position);
    const inside = t.clone().add(p.clone().sub(t).multiplyScalar(0.28));
    document.body.classList.add("is-diving");
    await this.director.fly(inside.toArray(), t.toArray(), 1100, { frame: false });
    this.director.stack.push({ state: "location", location: loc.id });
    this.director.state = "cinema";
    this.director.dispatchEvent(new CustomEvent("change", { detail: { state: "cinema", prev: "location", location: loc.id } }));
    const src = this.config.cinema.videos[loc.id];
    cin.querySelector(".cinema__title").textContent = loc.name;
    const vid = cin.querySelector("video");
    if (src) { vid.src = src; vid.hidden = false; vid.play().catch(() => {}); } else { vid.hidden = true; vid.removeAttribute("src"); }
    cin.hidden = false;
    requestAnimationFrame(() => cin.classList.add("is-on"));
    document.body.classList.remove("is-diving");
    cin.querySelector("[data-act='leave']").focus();
  }

  leaveCinema() {
    const cin = this.el.cinema;
    cin.classList.remove("is-on");
    const vid = cin.querySelector("video"); vid.pause();
    setTimeout(() => { cin.hidden = true; }, 500);
    this.director.back();          // back to the miniature room, camera flies out again
    setTimeout(() => { const b = this.el.card.querySelector('.card__back'); if (b) b.focus({ preventScroll: true }); }, 600);
  }
}

function vol(o) { const p = o.geometry.parameters; return p.width * p.height * p.depth; }
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
