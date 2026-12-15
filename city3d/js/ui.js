// Interaction for the whole city: hover and pick buildings, the card (foldable), breadcrumbs, pins and room labels,
// the narrative chip and its quiet "move on" offer, and the hand-over to encounters.
// City Overview → Building Focus → Architectural Cutaway → Specific Interior Location → Cinematic Encounter.
import * as THREE from "three";
import { bridge } from "./bridge.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TIME_LABEL = { morning: "Morning", day: "Day", evening: "Evening", night: "Night" };

export class CityUI {
  constructor(o) {
    Object.assign(this, o);   // stage, director, places, background, locations, narrative, encounter, config, tod, pool, ensureInterior
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2();
    this.el = {
      labels: document.getElementById("labels"), card: document.getElementById("card"), crumbs: document.getElementById("crumbs"),
      hint: document.getElementById("hint"), toggle: document.getElementById("toggle-open"), chip: document.getElementById("chapter"),
      offer: document.getElementById("offer")
    };
    try { this.folded = localStorage.getItem("oldnews.3d.cardFolded") === "1"; } catch (e) { this.folded = false; }
    this.buildPickers();
    this.buildLabels();
    this.bind();
    this.render();
    this.renderChapter();
  }

  /* ---------------- pick volumes ---------------- */
  boxMesh(box, data) {
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const m = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), this.hitMat || (this.hitMat = new THREE.MeshBasicMaterial()));
    m.position.copy(c); m.visible = false; m.userData = data; m.updateMatrixWorld();
    return m;
  }
  buildPickers() {
    this.pickPlaces = []; this.pickBg = []; this.pickLocs = [];
    for (const p of Object.values(this.places)) this.pickPlaces.push(this.boxMesh(p.box, { kind: "place", id: p.id }));
    for (const b of this.background) this.pickBg.push(this.boxMesh(b.box, { kind: "bg", id: b.id }));
    for (const l of this.locations) if (!l.hidden) this.pickLocs.push(this.boxMesh(l.hitBox, { kind: "loc", id: l.id }));
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xd9822b, transparent: true, opacity: 0.75, depthTest: false }));
    outline.visible = false; outline.renderOrder = 10; this.outline = outline; this.stage.scene.add(outline);
  }
  refreshPlaceBox(id) {
    const p = this.places[id], m = this.pickPlaces.find((x) => x.userData.id === id); if (!m) return;
    const size = p.box.getSize(new THREE.Vector3()); m.geometry.dispose(); m.geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
    p.box.getCenter(m.position); m.updateMatrixWorld();
  }

  /* ---------------- labels: pins for the official places, room labels inside ---------------- */
  buildLabels() {
    this.labels = [];
    const mk = (cls, text, onClick, world, sub) => {
      const el = document.createElement("button"); el.type = "button"; el.className = cls;
      el.innerHTML = `<span class="lbl__dot" aria-hidden="true"></span><span class="lbl__name">${esc(text)}` +
        (sub ? `<span class="lbl__sub">${esc(sub)}</span>` : "") + `</span>`;
      el.addEventListener("click", onClick);
      this.el.labels.appendChild(el);
      return { el, p: world };
    };
    for (const p of Object.values(this.places)) {
      if (!p.official) continue;
      const top = p.box.getCenter(new THREE.Vector3()); top.y = p.box.max.y + 4;
      const L = mk("lbl lbl--pin", p.name, () => this.focusPlace(p.id), top, p.sub); L.kind = "pin"; L.place = p.id; this.labels.push(L);
    }
    // Global Kitchen is one of the six: a pin of its own, on the residence's timber drum
    const gk = this.locations.find((l) => l.id === "global-kitchen");
    if (gk) { const L = mk("lbl lbl--pin", "Global Kitchen", () => this.goLocation("global-kitchen", true), gk.anchorW.clone().add(new THREE.Vector3(0, 5.5, 0))); L.kind = "pin"; L.place = "residence"; this.labels.push(L); }
    for (const l of this.locations) {
      if (l.hidden) continue;
      const L = mk("lbl" + (l.encounter ? " lbl--story" : ""), l.name, () => this.goLocation(l.id), l.anchorW);
      L.kind = "loc"; L.loc = l.id; L.place = l.place; this.labels.push(L);
    }
  }
  placeLabels() {
    const d = this.director, s = d.state, ctx = d.ctx || {}, cam = this.stage.camera;
    const w = this.stage.renderer.domElement.clientWidth, h = this.stage.renderer.domElement.clientHeight, v = new THREE.Vector3();
    this.el.labels.classList.toggle("is-on", !d.flight);
    for (const L of this.labels) {
      let show = false;
      if (L.kind === "pin") show = s === "overview";
      else {
        const pl = this.places[L.place];
        show = L.place === ctx.place && (s === "cutaway" || s === "location" || (s === "focus" && pl && pl.kind === "outdoor"));
      }
      if (show) { v.copy(L.p).project(cam); show = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; }
      L.el.style.visibility = show ? "" : "hidden";
      if (!show) continue;
      L.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
      L.el.classList.toggle("is-current", L.kind === "loc" && ctx.location === L.loc);
      if (L.kind === "loc") {
        const loc = this.locations.find((x) => x.id === L.loc);
        L.el.classList.toggle("is-open", !!(loc.encounter && (this.narrative.available(loc.encounter) || (this.story && this.story.has(loc.encounter)))));
      }
    }
  }

  /* ---------------- picking ---------------- */
  pick(e) {
    const r = this.stage.renderer.domElement.getBoundingClientRect();
    this.ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.ptr, this.stage.camera);
    const d = this.director, ctx = d.ctx || {};
    let cands;
    const inside = (d.state === "cutaway" || d.state === "location") || (d.state === "focus" && ctx.place && this.places[ctx.place].kind === "outdoor");
    if (inside) cands = this.pickLocs.filter((m) => this.locations.find((l) => l.id === m.userData.id).place === ctx.place);
    else cands = this.pickPlaces.concat(this.pickBg, this.pickLocs.filter((m) => this.locations.find((l) => l.id === m.userData.id).direct));
    const hits = this.ray.intersectObjects(cands, false);
    if (!hits.length) return null;
    if (!inside) { const dh = hits.find((h) => h.object.userData.kind === "loc"); if (dh) return dh.object; }   // a building next door: straight to it
    hits.sort((a, b) => vol(a.object) - vol(b.object) || a.distance - b.distance);
    if (!inside) hits.sort((a, b) => a.distance - b.distance);
    return hits[0].object;
  }
  hover(m) {
    if (!m) { this.outline.visible = false; this.hint(null); this.stage.renderer.domElement.style.cursor = ""; return; }
    const p = m.geometry.parameters;
    this.outline.position.copy(m.position); this.outline.scale.set(p.width, p.height, p.depth); this.outline.visible = true;
    const u = m.userData, name = u.kind === "place" ? this.places[u.id].name : u.kind === "bg" ? this.background.find((b) => b.id === u.id).name : this.locations.find((l) => l.id === u.id).name;
    const d = this.director, cx = d.ctx || {};
    const openHint = u.kind === "place" && d.state === "focus" && cx.place === u.id && this.places[u.id].kind === "building";
    this.hint(openHint ? `Click to open ${name}` : name); this.stage.renderer.domElement.style.cursor = "pointer";
  }
  hint(t) { this.el.hint.textContent = t || ""; this.el.hint.classList.toggle("is-on", !!t); }

  bind() {
    const cv = this.stage.renderer.domElement;
    cv.addEventListener("pointermove", (e) => { if (this.director.flight || this.director.state === "cinema") return; this.hover(this.pick(e)); });
    cv.addEventListener("pointerleave", () => this.hover(null));
    cv.addEventListener("pointerdown", (e) => { this.down = { x: e.clientX, y: e.clientY }; });
    cv.addEventListener("pointerup", (e) => {
      if (!this.down || Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 6) { this.down = null; return; }
      this.down = null;
      if (this.director.flight) return;
      const m = this.pick(e); if (!m) return;
      const u = m.userData, d = this.director, ctx = d.ctx || {};
      if (u.kind === "loc") this.goLocation(u.id);
      else if (u.kind === "bg") this.focusBg(u.id);
      else if (u.kind === "place") {
        if (d.state === "focus" && ctx.place === u.id) this.openPlace(u.id);
        else this.focusPlace(u.id);
      }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.director.state !== "cinema" && !(this.story && !this.story.root.hidden)) this.back(); });
    this.el.toggle.addEventListener("click", () => {
      const d = this.director, ctx = d.ctx || {};
      if (d.state === "focus" && ctx.place) this.openPlace(ctx.place);
      else if ((d.state === "cutaway") && ctx.place) this.focusPlace(ctx.place, false);
    });
    document.getElementById("reset").addEventListener("click", () => { this.director.stack = []; this.director.go("overview", {}, { push: false }); });
    this.el.card.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const a = b.dataset.act;
      if (a === "enter") this.enter(b.dataset.loc);
      if (a === "open") this.openPlace(b.dataset.place);
      if (a === "back") this.back();
      if (a === "fold") {
        const now = performance.now(); if (now - (this.lastFold || 0) < 350) return; this.lastFold = now;
        this.folded = !this.folded; try { localStorage.setItem("oldnews.3d.cardFolded", this.folded ? "1" : "0"); } catch (err) {}
        this.render(); const f = this.el.card.querySelector("[data-act='fold']"); if (f) f.focus();
      }
    });
    this.el.crumbs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-to]"); if (!b) return;
      const to = b.dataset.to; this.director.stack = [];
      if (to === "overview") this.director.go("overview", {}, { push: false });
      else this.focusPlace(to, false);
    });
    this.el.offer.addEventListener("click", () => { const o = this.narrative.offer(); if (o) this.narrative.go(o.next); });
    this.director.addEventListener("change", (e) => { this.hover(null); this.render(); this.onState(e.detail); });
    this.director.addEventListener("arrived", () => this.render());
    this.narrative.addEventListener("chapter", () => this.renderChapter());
    this.narrative.addEventListener("offer", () => this.renderChapter());
    this.narrative.addEventListener("end", () => this.renderChapter(true));
  }

  // cutaways and interior lights follow the state
  onState({ state, prev, ctx }) {
    for (const p of Object.values(this.places)) {
      if (!p.cutaway) continue;
      const open = ctx.place === p.id && (state === "cutaway" || state === "location" || state === "cinema");
      if (open) p.cutaway.open(prev === "overview" ? 0.45 : 0); else p.cutaway.close();
    }
    const p = ctx.place && this.places[ctx.place];
    const near = new THREE.Vector3(...((ctx.view && ctx.view.target) || [0, 0, 0]));
    this.pool.assign(p && state !== "overview" ? p.lights : [], near);
  }

  /* ---------------- actions ---------------- */
  focusPlace(id, push = true) {
    const p = this.places[id]; if (!p) return;
    this.ensureInterior(p);
    this.director.go("focus", { place: id, view: p.views.focus }, { push });
  }
  openPlace(id) {
    const p = this.places[id]; if (!p || p.kind !== "building") return;
    this.ensureInterior(p);
    if (this.director.state !== "focus") this.director.stack.push({ state: "focus", ctx: { place: id, view: p.views.focus } });
    this.director.go("cutaway", { place: id, view: p.views.cutaway });
  }
  focusBg(id) {
    const b = this.background.find((x) => x.id === id); if (!b) return;
    this.director.go("focus", { bg: id, view: b.view });
  }
  goLocation(id, fromPin = false) {
    const l = this.locations.find((x) => x.id === id); if (!l) return;
    const p = l.place && this.places[l.place];
    if (p) this.ensureInterior(p);
    if (fromPin && p) {           // a pin goes straight in; Back still walks out through the building
      this.director.stack = [{ state: "overview", ctx: {} }, { state: "focus", ctx: { place: p.id, view: p.views.focus } }];
      if (p.kind === "building") this.director.stack.push({ state: "cutaway", ctx: { place: p.id, view: p.views.cutaway } });
      this.director.go("location", { place: l.place, location: id, view: l.viewW }, { push: false });
      return;
    }
    this.director.go("location", { place: l.place, location: id, view: l.viewW });
  }
  enter(locId) {
    const l = this.locations.find((x) => x.id === locId); if (!l || !l.encounter) return;
    const enc = this.config.encounters[l.encounter];
    if (enc && enc.film && bridge.playFilm(enc.film)) return;   // a finished film is played by the magazine, over the city
    if (this.story && this.story.has(l.encounter)) { this.story.open(l.encounter, { location: locId }); return; }   // a photo-and-text visit
    this.director.go("cinema", { place: l.place, location: locId });
    this.encounter.open(l.encounter, { location: locId });
  }
  back() {
    if (this.director.state === "cinema") return;
    if (!this.director.stack.length && this.director.state !== "overview") { this.director.go("overview", {}, { push: false }); return; }
    this.director.back();
  }

  /* ---------------- the card, breadcrumbs, the toggle ---------------- */
  render() {
    const d = this.director, s = d.state, ctx = d.ctx || {};
    const place = ctx.place && this.places[ctx.place], loc = ctx.location && this.locations.find((l) => l.id === ctx.location);
    const bg = ctx.bg && this.background.find((b) => b.id === ctx.bg);
    // breadcrumbs
    const crumbs = [`<button type="button" data-to="overview">City</button>`];
    if (place) crumbs.push(s === "focus" && !loc ? `<span>${esc(place.name)}</span>` : `<button type="button" data-to="${place.id}">${esc(place.name)}</button>`);
    if (bg) crumbs.push(`<span>${esc(bg.name)}</span>`);
    if (loc) crumbs.push(`<span>${esc(loc.name)}</span>`);
    this.el.crumbs.innerHTML = crumbs.join('<span class="crumbs__sep" aria-hidden="true">/</span>');
    // the context button
    const t = this.el.toggle;
    if (s === "focus" && place && place.kind === "building") { t.hidden = false; t.textContent = "Open the building"; t.classList.add("is-invite"); }
    else if (s === "cutaway" && place) { t.hidden = false; t.textContent = "Close the building"; t.classList.remove("is-invite"); }
    else t.hidden = true;
    // card
    const fold = (label) => `<button class="card__fold" type="button" data-act="fold" aria-expanded="${!this.folded}" aria-label="${this.folded ? "Show" : "Hide"} details: ${esc(label)}"><span aria-hidden="true">${this.folded ? "+" : "–"}</span></button>`;
    let title = null, html = "", mini = "";
    if (s === "location" && loc) {
      title = loc.name;
      const enc = loc.encounter, avail = enc && (this.narrative.available(enc) || (this.story && this.story.has(enc))), done = enc && this.narrative.done(enc);   // photo-and-text visits are open at any time
      let action = "";
      if (enc && (avail || done)) {
        action = `<button class="card__enter" type="button" data-act="enter" data-loc="${loc.id}">${done ? "See it again" : "Go in"} <span aria-hidden="true">→</span><small>${this.story && this.story.has(loc.encounter) ? "photos & questions" : (this.config.encounters[loc.encounter] || {}).film ? "film" : "interview"}</small></button>`;
        mini = `<button class="card__enter card__enter--mini" type="button" data-act="enter" data-loc="${loc.id}">${done ? "Again" : "Go in"} <span aria-hidden="true">→</span></button>`;
      } else if (enc) action = `<p class="card__later">${esc((this.config.notYet || {})[loc.place] || "Nobody is expecting you here just now.")}</p>`;
      html = `<p class="card__floor">${esc(loc.floor || "")}</p><h2 class="card__name">${esc(loc.name)}</h2><p class="card__blurb">${esc(loc.blurb)}</p>${action}` +
        `<button class="card__back" type="button" data-act="back">← Back</button>`;
    } else if ((s === "focus" || s === "cutaway") && place) {
      title = place.name;
      const quiet = place.nightOnly && this.tod.name !== "night" && this.tod.name !== "evening";
      const hint = place.kind === "outdoor" ? "Choose a spot to look closer." : s === "cutaway" ? "Choose a space to look closer." : "Open it to see inside, floor by floor — or click the building again.";
      html = `<p class="card__floor">${place.kind === "outdoor" ? "Outdoors" : "Field location"}</p><h2 class="card__name">${esc(place.name)}</h2><p class="card__blurb">${esc(place.blurb)}</p>` +
        (quiet ? `<p class="card__later">${esc((this.config.notYet || {})[place.id] || "")}</p>` : "") +
        `<p class="card__hint">${hint}</p>` +
        (s === "focus" && place.kind === "building" ? `<button class="card__enter is-invite" type="button" data-act="open" data-place="${place.id}">Open the building <span aria-hidden="true">→</span></button>` : "") +
        `<button class="card__back" type="button" data-act="back">← Back</button>`;
      if (s === "focus" && place.kind === "building") mini = `<button class="card__enter card__enter--mini" type="button" data-act="open" data-place="${place.id}">Open <span aria-hidden="true">→</span></button>`;
    } else if (s === "focus" && bg) {
      title = bg.name;
      html = `<p class="card__floor">The city</p><h2 class="card__name">${esc(bg.name)}</h2><p class="card__blurb">${esc(bg.blurb)}</p><p class="card__hint">Nothing to visit here — just the city, going about its day.</p>` +
        `<button class="card__back" type="button" data-act="back">← Back</button>`;
    }
    const c = this.el.card;
    if (!title) { c.hidden = true; return; }
    c.hidden = false; c.classList.toggle("is-folded", this.folded);
    c.innerHTML = this.folded ? `<div class="card__tab"><span class="card__tab-name">${esc(title)}</span>${mini}${fold(title)}</div>` : fold(title) + html;
  }

  renderChapter(ended = false) {
    const ch = this.narrative.chapter;
    this.el.chip.innerHTML = `<span class="chip__time">${TIME_LABEL[ch.time] || ""}</span><span class="chip__label">${esc(ended ? "The end of the day's reporting" : ch.label)}</span>`;
    const o = !ended && this.narrative.offer();
    this.el.offer.hidden = !o;
    if (o) this.el.offer.innerHTML = `${esc(o.label)} <span aria-hidden="true">→</span>`;
    this.render();
  }
}

function vol(o) { const p = o.geometry.parameters; return p.width * p.height * p.depth; }
