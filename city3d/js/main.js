// OLD NEWS — the city. Boot order: studio → materials → residence (light code model now, Blender slice later) →
// streets and everyday buildings → the five other field locations (shells now, interiors when first visited) →
// mobility → light, story, encounters → interface → loop.
import * as THREE from "three";
import { config } from "./config.js";
import { createStage } from "./stage.js";
import { makeMaterials } from "./materials.js";
import { loadResidence, setOpacity } from "./model/source.js";
import { buildSurroundings } from "./model/surroundings.js";
import { v2Materials } from "./model/surroundings-v2.js";
import { cityMaterials } from "./model/places/common.js";
import { buildGround, buildStops } from "./model/city/ground.js";
import { buildBackground } from "./model/city/background.js";
import { DOCKS } from "./model/city/streetplan.js";
import { buildCitySystems } from "./model/city/systems.js";
import { makeSeeThrough } from "./seethrough.js";
import { buildOverlays } from "./overlays.js";
import { swapGlbPeople } from "./model/glbpeople.js";
import { StoryPanel } from "./story.js";
import { STORIES } from "./stories.js";
import { BuildingGuide } from "./guide.js";
import * as GARDEN_GUIDE from "./guides/garden.js";
import * as AFTER_GUIDE from "./guides/afterhours.js";
import * as BATH_GUIDE from "./guides/bathhouse.js";
import * as EXCHANGE_GUIDE from "./guides/exchange.js";
import * as KITCHEN_GUIDE from "./guides/kitchen.js";
import * as RESIDENCE_GUIDE from "./guides/residence.js";
import * as Exchange from "./model/places/exchange.js";
import * as Bathhouse from "./model/places/bathhouse.js";
import * as AfterHours from "./model/places/afterhours.js";
import * as Garden from "./model/places/garden.js";
import { buildMobility } from "./model/mobility.js";
import { Cutaway } from "./cutaway.js";
import { Director } from "./director.js";
import { TimeOfDay, LightPool } from "./timeofday.js";
import { Narrative } from "./narrative.js";
import { EncounterPlayer } from "./encounter.js";
import { bridge } from "./bridge.js";
import { CityUI } from "./ui.js";
import { StoryClock } from "./clock.js";

const MODULES = { exchange: Exchange, bathhouse: Bathhouse, afterhours: AfterHours, garden: Garden };
const params = new URLSearchParams(location.search);
const status = document.getElementById("loading-status");
const say = (t) => { if (status) status.textContent = t; };
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
if (bridge.embedded || params.has("embed")) document.body.classList.add("is-embed");
if (params.has("restart")) { try { localStorage.removeItem("oldnews.city.v1"); } catch (e) {} }

// residence façade panels → cutaway specs (top floors first)
function residencePanels(components) {
  const out = [];
  for (const [name, move] of [["FrontFacade", [0, -0.6, 7]], ["SideFacade", [6, -0.4, 0]]]) {
    const c = components[name]; if (!c) continue;
    const ps = c.children.slice().sort((a, b) => topOf(b) - topOf(a));
    ps.forEach((p, i) => out.push({ obj: p, move, delay: i * 0.07 }));
  }
  return out;
}
function topOf(o) { return new THREE.Box3().setFromObject(o).max.y; }
function stripLights(root) { const ls = []; root.traverse((o) => { if (o.isPointLight) ls.push(o); }); ls.forEach((l) => l.removeFromParent()); }

async function boot() {
  try { await document.fonts.load("600 64px 'DM Sans'"); } catch (e) {}
  say("Setting up the studio…");
  const stage = await createStage(document.getElementById("stage"), config);
  const M = makeMaterials(stage.renderer);
  v2Materials(M);   // the people and paving materials, before anything is built

  say("Building the Integrated Residence…");
  const resCfg = { ...config, model: { ...config.model, urls: config.model.urls, source: params.get("model") || "procedural" } };
  if (!["procedural", "glb", "slice"].includes(resCfg.model.source)) resCfg.model.source = "procedural";
  let res = await loadResidence(resCfg, M);
  stripLights(res.root);
  stage.scene.add(res.root);

  // the residence's own plaza (planters, lamps, figures, trees, benches) — the city ground replaces its base and street
  const plaza = buildSurroundings(M, { v2: true });
  for (const n of ["ModelBase", "ContextMassing", "HopShuttle", "Street"]) { let o; while ((o = plaza.getObjectByName(n))) o.removeFromParent(); }
  plaza.traverse((o) => { if (o.isMesh && /^Plaza_(asphalt|marking|markingLime|stoneEdge|tactile)$/.test(o.name)) o.visible = false; });
  stage.scene.add(plaza);
  cityMaterials(M);

  say("Laying out the streets…");
  config.mobility.stops = DOCKS.map((d) => d.stop);
  stage.scene.add(buildGround(M), buildCitySystems(M));
  const bg = buildBackground(M);
  stage.scene.add(bg.root);

  say("Building the field locations…");
  const places = {};
  const resPlace = config.places.find((p) => p.id === "residence");
  places.residence = {
    ...resPlace, root: res.root, cutaway: new Cutaway(residencePanels(res.components)), interiorBuilt: true,
    views: { focus: { position: [38, 27, 76], target: [-1, 9, 2] }, cutaway: { position: [19, 19, 68], target: [-1, 10, 1] } },
    lights: config.interiorLights.map(([c, x, y, z, i, d, col]) => ({ pos: V([x, y, z]), intensity: i * 1.8, distance: d * 1.25, color: col })),
    box: new THREE.Box3().setFromObject(res.root)
  };
  for (const p of config.places) {
    if (p.id === "residence") continue;
    const mod = MODULES[p.module]; if (!mod) continue;
    const built = mod.build(M);
    const root = built.root;
    root.position.set(p.origin[0], 0, p.origin[1]); root.rotation.y = p.rot || 0; root.updateMatrixWorld(true);
    stage.scene.add(root);
    const W = (a) => root.localToWorld(V(a));
    const view = (v) => v && { position: W(v.position).toArray(), target: W(v.target).toArray() };
    places[p.id] = {
      ...p, root, built, interior: built.interior, interiorBuilt: !built.interior, nightOnly: built.nightOnly,
      cutaway: built.panels.length ? new Cutaway(built.panels) : null,
      views: { focus: view(built.views.focus), cutaway: view(built.views.cutaway || built.views.focus) },
      lights: (built.lights || []).map(([x, y, z, i, d, col]) => ({ pos: W([x, y, z]), intensity: i, distance: d, color: col || 0xffc488 })),
      box: new THREE.Box3().setFromObject(root)
    };
  }
  const ensureInterior = (p) => {
    if (!p || p.interiorBuilt || !p.interior) return;
    const g = p.interior(); p.root.add(g); p.interiorBuilt = true; g.updateMatrixWorld(true);
  };
  // background buildings: a box and a camera station each
  const background = bg.registry.map((b) => {
    const c = V(b.center), s = V(b.size), box = new THREE.Box3().setFromCenterAndSize(c, s);
    const r = Math.max(s.x, s.z) * 1.3 + 24, dir = new THREE.Vector3(0.55, 0.62, 1).normalize();
    const target = c.clone(); target.y = s.y * 0.45;
    if (b.face) dir.set(b.face[0], 0, b.face[1]).normalize().multiplyScalar(Math.hypot(0.55, 1)).setY(0.62).normalize();   // the building's front
    else if (b.center[2] > 60) dir.z *= -1;
    return { ...b, box, view: { position: target.clone().addScaledVector(dir, r).toArray(), target: target.toArray() } };
  });
  // locations in world coordinates
  const locations = config.locations.map((l) => {
    const p = l.place && places[l.place];
    const W = (a) => (p && p.id !== "residence" ? p.root.localToWorld(V(a)) : V(a));
    const at = W(l.hitAt || l.anchor), size = V(l.hit || [6, 4, 6]);
    return { ...l, anchorW: W(l.anchor), viewW: { position: W(l.view.position).toArray(), target: W(l.view.target).toArray() }, hitBox: new THREE.Box3().setFromCenterAndSize(at, size) };
  });

  // system layers (hidden by default): switches in the "Systems" panel
  const overlays = buildOverlays({ config, registry: bg.registry, places });
  stage.scene.add(overlays.root);
  {
    const btn = document.getElementById("layers-btn"), panel = document.getElementById("layers");
    if (btn && panel) {
      btn.addEventListener("click", () => { const open = panel.hidden; panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); });
      panel.addEventListener("change", (e) => {
        const box = e.target.closest("input[data-layer]"); if (!box) return;
        const k = box.dataset.layer;
        if (k === "places") document.body.classList.toggle("no-pins", !box.checked);
        else if (overlays.layers[k]) overlays.layers[k].visible = box.checked;
        const key = panel.querySelector(`[data-key="${k}"]`); if (key) key.classList.toggle("is-on", box.checked);
      });
    }
  }

  say("Bringing out the HOP!s…");
  const mobility = buildMobility(M, config.mobility);
  stage.scene.add(mobility.root);

  // light, story, encounters
  let reviewBg = 0, reviewGround = 0;
  // review only: #bg=RRGGBB previews another paper colour around the model (morning/day/evening); nothing is saved
  const bgHash = (location.hash.match(/bg=([0-9a-f]{6})/i) || [])[1];
  if (bgHash) for (const k of ["morning", "day", "evening"]) if (config.times[k]) config.times[k].bg = parseInt(bgHash, 16);
  // two in-between lights for the day, mixed from the presets (so the day can move on in small steps)
  {
    const T = config.times, mix = (a, b, f, clock) => {
      const o = { clock };
      for (const k of Object.keys(a)) {
        if (k === "clock") continue;
        const x = a[k], y = b[k];
        if (Array.isArray(x)) o[k] = x.map((v, i) => v + (y[i] - v) * f);
        else if (typeof x === "number" && k !== "fog" && k !== "sunColor" && k !== "hemiSky" && k !== "hemiGround" && k !== "bg") o[k] = x + (y - x) * f;
        else o[k] = new THREE.Color(x).lerp(new THREE.Color(y), f).getHex();
      }
      return o;
    };
    if (!T.lateMorning) T.lateMorning = mix(T.morning, T.day, 0.5, "10:40");
    if (!T.afternoon) T.afternoon = mix(T.day, T.evening, 0.45, "16:10");
  }
  const tod = new TimeOfDay(stage, M, config.times);
  const storyClock = new StoryClock(document.getElementById("clock"), tod, config.times);
  const pool = new LightPool(stage.scene, 8);
  const narrative = new Narrative(config);
  // the light for a chapter: a daytime chapter follows how much of the city the reader has looked into
  const lightFor = (time) => {
    const D = config.daylight;
    if (time !== "day" || !D) return time;
    return D.steps[Math.min(D.steps.length - 1, narrative.seenCount(D.of))];
  };
  tod.set(lightFor(narrative.time), 0);
  const encounter = new EncounterPlayer(document.getElementById("encounter"), config, bridge);
  const director = new Director(stage, config);
  { const v = config.views.overview, t = V(v.target); stage.camera.position.fromArray(v.position).sub(t).multiplyScalar(director.frameFactor()).add(t); }
  const ui = new CityUI({ stage, director, places, background, locations, narrative, encounter, config, tod, pool, ensureInterior });
  // GO IN: a photo-and-text visit (stories.js). Leaving it counts as having been there; "Back to the city" goes all the way out
  const story = new StoryPanel(STORIES);
  ui.story = story;
  // the Integrated Residence's editorial guide, driven by the 3D building (photographs, text, the interview, the health system)
  // standalone (no magazine, no Pocket): FILE YOUR REPORT sits in a corner of the city
  if (!bridge.embedded) {
    const fb = document.createElement("button"); fb.type = "button"; fb.className = "file-btn"; fb.textContent = "File your report";
    fb.addEventListener("click", () => guide.editorNote("file")); document.body.append(fb);
  }
  // the garden's pin calls softly after the Editor's invitation, until the reader goes in
  const beckon = (on) => {
    for (const L of ui.labels || []) if (L.kind === "pin" && L.place === "garden") L.el.classList.toggle("is-beckon", on);
    try { on ? localStorage.setItem("oldnews.beckon.v1", "garden") : localStorage.removeItem("oldnews.beckon.v1"); } catch (e) {}
  };
  try { if (localStorage.getItem("oldnews.beckon.v1") === "garden") setTimeout(() => beckon(true), 0); } catch (e) {}
  const guide = new BuildingGuide({ director, ui, locations, places, narrative, tod, onVisit: (key) => { if (key === "garden") beckon(false); if (narrative.seen(key) && narrative.time === "day") { tod.set(lightFor("day"), 6); ui.render(); } },
    // "See you in the morning" / "One last stop": the next morning, the camera near the garden, its pin calling softly
    onMorning: () => {
      const m = config.chapters.find((c) => (c.open || []).includes("garden"));
      if (m && narrative.chapter.id !== m.id) narrative.go(m.id);
      director.stack = [];
      const g = places.garden, c = g && g.box ? g.box.getCenter(new THREE.Vector3()) : new THREE.Vector3(4, 0, 70);
      setTimeout(() => director.go("overview", { view: { position: [c.x + 70, 95, c.z + 120], target: [c.x, 0, c.z] } }, { push: false }), 900);
      beckon(true);
    }, guides: { residence: RESIDENCE_GUIDE, "global-kitchen": KITCHEN_GUIDE, "exchange-hub": EXCHANGE_GUIDE, bathhouse: BATH_GUIDE, afterhours: AFTER_GUIDE, garden: GARDEN_GUIDE } });
  story.addEventListener("close", (e) => {
    if (e.detail.id && !narrative.done(e.detail.id)) narrative.complete(e.detail.id);
    // back to the building: the opened building (its floors) with this space's building selected;
    // back to the city: the city with the same building selected (as it was before going in)
    const loc = locations.find((l) => l.id === (e.detail.ctx || {}).location), p = loc && loc.place && places[loc.place];
    if (p) {
      director.stack = [{ state: "overview", ctx: {} }];
      if (e.detail.to === "building" && p.kind === "building") {
        director.stack.push({ state: "focus", ctx: { place: p.id, view: p.views.focus } });
        director.go("cutaway", { place: p.id, view: p.views.cutaway }, { push: false });
      } else director.go("focus", { place: p.id, view: p.views.focus }, { push: false });
    } else if (e.detail.to === "city") { director.stack = []; director.go("overview", {}, { push: false }); }
    ui.render && ui.render();
  });

  // pre-compile the transparent variants of every opening façade, so the first opening never stalls
  const warm = () => {
    tod.collect(stage.scene);
    for (const p of Object.values(places)) if (p.cutaway) for (const it of p.cutaway.items) setOpacity(it.p, 0.99);
    stage.renderer.compile(stage.scene, stage.camera);
    for (const p of Object.values(places)) if (p.cutaway) for (const it of p.cutaway.items) setOpacity(it.p, 1);
  };
  warm();

  // story wiring
  encounter.addEventListener("complete", (e) => narrative.complete(e.detail.id));
  encounter.addEventListener("close", () => { if (director.state === "cinema") director.back(); });
  narrative.addEventListener("chapter", (e) => {
    const ch = e.detail.chapter;
    tod.through(ch.via, lightFor(ch.time), 6);
    startChapter(ch, 6.5);
  });
  // a chapter that starts by itself never pulls the camera away from someone who is exploring: it waits
  // until they are back at the whole city and have left the controls alone for a moment
  let lastUserAct = 0, pendingChapter = null;
  for (const ev of ["pointerdown", "wheel", "keydown"]) window.addEventListener(ev, () => { lastUserAct = performance.now(); }, { passive: true });
  director.addEventListener("change", (e) => {
    if (e.detail.state === "overview" && pendingChapter) { const ch = pendingChapter; pendingChapter = null; startChapter(ch, 3); }
  });
  // the magazine sets the reader down somewhere after a film (and marks the encounter the film fulfils)
  window.addEventListener("message", (e) => {
    if (e.data && e.data.oldnews === "file-report") { guide.editorNote("file"); return; }
    const d = e.data; if (!d || d.oldnews !== "arrive") return;
    pendingChapter = null;
    (d.completes || []).forEach((id) => { if (!narrative.done(id)) narrative.complete(id); });
    const loc = locations.find((l) => l.id === d.location); if (!loc) return;
    encounter.root.hidden = true;
    director.stack = [{ state: "overview", ctx: {} }];
    const p = loc.place && places[loc.place];
    if (p) { ensureInterior(p); director.stack.push({ state: "focus", ctx: { place: p.id, view: p.views.focus } }); }
    if (p && p.kind === "building") director.stack.push({ state: "cutaway", ctx: { place: p.id, view: p.views.cutaway } });
    director.go("location", { place: loc.place, location: loc.id, view: loc.viewW }, { push: false });
  });
  // seen the film before (in the magazine)? then the arrival is already behind the reader
  if (bridge.filmDone("unexpected-guide") && !narrative.done("intro")) narrative.complete("intro");
  function startChapter(ch, wait = 0) {
    if (!ch.start || narrative.done(ch.start.encounter)) return;
    setTimeout(() => {
      const loc = locations.find((l) => l.encounter === ch.start.encounter);
      if (!loc || encounter.root.hidden === false) return;
      if (bridge.filmActive()) { pendingChapter = ch; return; }   // a film is playing over the city: wait for it
      if (director.state !== "overview" || performance.now() - lastUserAct < 4000) { pendingChapter = ch; if (director.state === "overview") setTimeout(() => { if (pendingChapter === ch && director.state === "overview") { pendingChapter = null; startChapter(ch, 0); } }, 4500); return; }
      director.stack = [];
      const go = director.go("location", { place: loc.place, location: loc.id, view: loc.viewW }, { push: true });
      (go || Promise.resolve()).then(() => ui.enter(loc.id));
    }, (wait + (ch.start.delay || 0)) * 1000);
  }

  // the Blender slice replaces the code model of the residence once it has loaded (after the first frames)
  const swapToSlice = async () => {
    if (resCfg.model.source !== "procedural" || params.get("model") === "procedural") return;
    try {
      const slice = await loadResidence({ ...config, model: { ...config.model, urls: config.model.urls, source: config.model.source } }, M);
      if (slice.source === "procedural") return;
      stripLights(slice.root);
      try { swapGlbPeople(slice.root, M); } catch (err) { console.warn("[OLD NEWS city] people not swapped", err); }   // same toy figures as the rest of the city
      const wasOpen = places.residence.cutaway.isOpen;
      stage.scene.remove(res.root); stage.scene.add(slice.root); res = slice;
      places.residence.root = slice.root; places.residence.cutaway = new Cutaway(residencePanels(slice.components));
      if (wasOpen) places.residence.cutaway.jump(true);
      warm();
      document.getElementById("model-info").textContent = "Integrated Residence: Blender slice";
    } catch (err) { console.warn("[OLD NEWS city] slice not loaded", err); }
  };
  // interiors are built when first visited; on an idle moment, prepare them anyway
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  setTimeout(() => {
    const queue = Object.values(places).filter((p) => !p.interiorBuilt);
    const next = () => { const p = queue.shift(); if (!p) { warm(); return; } ensureInterior(p); idle(next); };
    idle(next);
    swapToSlice();
  }, 2500);

  // signs of life
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let liftFrom = 0, liftTo = 3, liftT = 0, liftWait = 2;
  const bmin = V(config.bounds.min), bmax = V(config.bounds.max);
  const clock = new THREE.Clock();
  const see = makeSeeThrough(stage.scene);   // buildings in the way of the one in focus turn see-through
  document.body.classList.add("is-ready");
  bridge.ready();   // the magazine may be waiting to set the reader down somewhere (after a film)
  startChapter(narrative.chapter, 1.5);

  stage.renderer.setAnimationLoop(() => {
    const dt = Math.min(0.25, clock.getDelta()), now = performance.now();
    director.update(now);
    for (const p of Object.values(places)) if (p.cutaway) p.cutaway.update(dt);
    tod.update(dt);
    storyClock.update(dt);
    pool.update(dt, tod.interiorFactor || 1);
    if (!reduced) mobility.update(dt);
    const car = res.components.Elevator && res.components.Elevator.userData.car;
    if (!reduced && car && car.userData.levels) {
      const Lv = car.userData.levels;
      if (liftWait > 0) liftWait -= dt;
      else {
        liftT = Math.min(1, liftT + dt / (0.9 * Math.abs(liftTo - liftFrom) + 0.6));
        const e = liftT < 0.5 ? 2 * liftT * liftT : 1 - Math.pow(-2 * liftT + 2, 2) / 2;
        car.position.y = Lv[liftFrom] + (Lv[liftTo] - Lv[liftFrom]) * e;
        if (liftT >= 1) { liftFrom = liftTo; liftTo = (liftTo + 1 + Math.floor(Math.random() * (Lv.length - 1))) % Lv.length; liftT = 0; liftWait = 2.5; }
      }
    }
    if (!director.flight) { stage.controls.update(); stage.controls.target.clamp(bmin, bmax); }
    // keep depth precision where we look: the near plane follows the viewing distance
    const dist = stage.camera.position.distanceTo(stage.controls.target), near = THREE.MathUtils.clamp(dist * 0.05, 0.2, 30);   // ground layers are 2–6 mm apart: at the overview (~450 m) a 4 m near plane left ~3 mm of depth precision, and the pavements flickered
    if (Math.abs(near - stage.camera.near) / stage.camera.near > 0.15) { stage.camera.near = near; stage.camera.updateProjectionMatrix(); }
    {
      const st = director.state, cx = director.ctx || {};
      // a room or floor in focus: whatever is in front of it turns see-through, and inside its building
      // every floor above it fades too, so nothing hides the floor you chose
      const loc = st === "location" && cx.location && locations.find((l) => l.id === cx.location);
      const box = loc ? loc.hitBox : st === "focus" ? (cx.bg ? (background.find((b) => b.id === cx.bg) || {}).box : cx.place && places[cx.place] && places[cx.place].box) : null;
      const pl = loc && !loc.direct && loc.place && places[loc.place];
      see.update(dt, stage.camera.position, box || null, pl ? { y: loc.hitBox.max.y + 0.15, box: pl.box } : null);
    }
    ui.placeLabels();
    stage.render();
  });

  // review shortcuts (for the team, not the reader): Shift+T cycles the light, Shift+N moves the story on one chapter
  const order = ["morning", "day", "evening", "night"];
  document.addEventListener("keydown", (e) => {
    // PageUp in the magazine: hand the page back (the wheel zooms the city, so the parent can't scroll by itself)
    if (e.key === "PageUp" && window.parent !== window) { try { window.parent.postMessage({ oldnews: "page-up" }, "*"); } catch (err) {} }
    if (!e.shiftKey || e.target.closest && e.target.closest("input,textarea")) return;
    const k = (e.key || "").toLowerCase();
    if (k === "t") { const i = (order.indexOf(tod.name) + 1) % order.length; tod.set(order[i], 2.5); ui.render(); }
    const d = { Digit1: "morning", Digit2: "day", Digit3: "evening", Digit4: "night" }[e.code];
    if (d) { tod.set(d, 0); ui.render(); }
    // review only: Shift+G tints the paved ground (not saved; reload to go back)
    if (k === "g") {
      const list = [0xffffff, 0xf0dcb8, 0xbdbab3, 0xe8b4a0, 0xc3cfb0, 0x6e6c69];
      reviewGround = (reviewGround + 1) % list.length;
      for (const m of [M.stoneTile, M.pavingV2, M.stone]) if (m && m.color) m.color.setHex(list[reviewGround]);
    }
    // review only: Shift+B tries other paper colours around the model (not saved; reload to go back)
    if (k === "b") {
      const list = [0xf1f65b, 0x9fbfff, 0xff9dbb, 0x3155ff, 0xf9e6d5, 0xf2b807];
      reviewBg = (reviewBg + 1) % list.length;
      for (const n of ["morning", "day", "evening"]) if (config.times[n]) config.times[n].bg = list[reviewBg];
      tod.set(tod.name, 0); ui.render();
    }
    if (k === "n") { const a = narrative.chapter.advance; if (a) narrative.go(a.next); }
  });
  document.getElementById("reset-story").addEventListener("click", () => { narrative.restart(); director.stack = []; director.go("overview", {}, { push: false }); });
  window.OLDNEWS3D = { stage, places, locations, director, narrative, encounter, tod, pool, ui, config, THREE };
}

boot().catch((err) => {
  console.error(err);
  say("The city couldn’t be built in this browser: " + (err && err.message ? err.message : err) + " — " + String(err && err.stack || "").split("\n").slice(0, 3).join(" | "));
  document.body.classList.add("is-error");
  try { if (window.parent !== window && window.parent.OLDNEWS && window.parent.OLDNEWS.city3d) window.parent.OLDNEWS.city3d.failed(); } catch (e) {}
});
