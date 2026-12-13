// Comparison page (?compare=1): renders the three model variants from identical cameras, light and canvas size,
// and measures what each costs in the browser. Everything is computed live, in this browser.
import * as THREE from "three";
import { config } from "./config.js";
import { createStage } from "./stage.js";
import { makeMaterials } from "./materials.js";
import { loadResidence } from "./model/source.js";
import { buildSurroundings } from "./model/surroundings.js";
import { Cutaway } from "./cutaway.js";
import { applyVariant } from "./variant.js";

const VARIANTS = [["procedural", "Procedural (Three.js)"], ["glb", "Blender v1"], ["slice", "Blender slice (new)"]];
const W = 800, H = 500;

function stations() {
  const k = config.locations.find((l) => l.id === "global-kitchen");
  return [
    ["Exterior overview", config.views.overview, false],
    ["Architectural cutaway", config.views.cutaway, true],
    ["Global Kitchen close-up", k.view, true]
  ];
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

export async function runCompare() {
  document.body.classList.add("is-ready", "is-compare");
  for (const id of ["labels", "card", "hint"]) { const e = document.getElementById(id); if (e) e.hidden = true; }
  document.querySelector(".bar").hidden = true;
  document.getElementById("stage").style.display = "none";
  const page = document.createElement("main"); page.className = "cmp";
  page.innerHTML = `<header class="cmp__head"><h1>Model comparison</h1>
    <p>Same cameras, light, renderer settings and ${W}×${H} canvas for every model. Figures are measured live in this browser.</p>
    <p class="cmp__status" id="cmp-status">Preparing…</p>
    <a class="pill" href="?">← Back to the explorer</a></header>
    <div class="cmp__grid" id="cmp-grid"></div><table class="cmp__table" id="cmp-table"></table>`;
  document.body.appendChild(page);
  const grid = page.querySelector("#cmp-grid"), status = page.querySelector("#cmp-status");
  const head = document.createElement("div"); head.className = "cmp__row cmp__row--head";
  head.innerHTML = "<span></span>" + stations().map(([n]) => `<span>${n}</span>`).join("");
  grid.appendChild(head);
  const rows = [];

  for (const [src, label] of VARIANTS) {
    status.textContent = `Loading ${label}…`;
    const row = document.createElement("div"); row.className = "cmp__row";
    row.innerHTML = `<span class="cmp__label">${label}</span>`; grid.appendChild(row);
    const canvas = document.createElement("canvas");
    canvas.style.cssText = `width:${W}px;height:${H}px;position:fixed;left:-${W + 50}px;top:0`;
    document.body.appendChild(canvas);
    const cfg = { ...config, model: { ...config.model, urls: config.model.urls, source: src } };
    const resBefore = performance.getEntriesByType("resource").length;
    const t0 = performance.now();
    const stage = await createStage(canvas, cfg);
    const M = makeMaterials(stage.renderer);
    const model = await loadResidence(cfg, M);
    stage.scene.add(model.root);
    const surroundings = buildSurroundings(M, { v2: src === "slice" }); stage.scene.add(surroundings);
    await applyVariant(stage, model, surroundings);
    const loadMs = performance.now() - t0;
    const bytes = performance.getEntriesByType("resource").slice(resBefore)
      .filter((e) => /assets\//.test(e.name)).reduce((s, e) => s + (e.decodedBodySize || e.encodedBodySize || 0), 0);
    const cut = new Cutaway(model.components, cfg); cut.reduced = true;
    const stat = { src, label, loadMs, bytes, meshes: model.info.meshes, modelTris: model.info.triangles, fallback: model.info.fallback, views: [] };
    for (const [name, view, open] of stations()) {
      stage.camera.position.fromArray(view.position); stage.controls.target.fromArray(view.target); stage.controls.update();
      if (open) cut.open(); else cut.close(); cut.update(1);
      for (let i = 0; i < 3; i++) { stage.render(); await nextFrame(); }
      stage.render();
      const img = new Image(); img.src = canvas.toDataURL("image/jpeg", 0.9); img.alt = `${label} — ${name}`; img.width = W / 2; img.height = H / 2;
      const info = stage.renderer.info.render;
      const v = { name, tris: info.triangles, calls: info.calls };
      // GPU cost: synchronous frames (readPixels forces the GPU to finish each one)
      const gl = stage.renderer.getContext(), px = new Uint8Array(4);
      const t1 = performance.now();
      for (let i = 0; i < 20; i++) { stage.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      v.msPerFrame = (performance.now() - t1) / 20;
      // real frame rate with the browser's own frame loop (capped by the display refresh)
      let n = 0; const t2 = performance.now();
      while (performance.now() - t2 < 1500) { stage.render(); await nextFrame(); n++; }
      v.fps = n / ((performance.now() - t2) / 1000);
      stat.views.push(v);
      const cell = document.createElement("figure"); cell.className = "cmp__cell";
      img.addEventListener("click", () => {      // full-size view
        const ov = document.createElement("div");
        ov.style.cssText = "position:fixed;inset:0;z-index:50;background:rgba(20,18,16,.88);display:grid;place-items:center;cursor:zoom-out";
        const big = new Image(); big.src = img.src; big.alt = img.alt; big.style.cssText = "max-width:96vw;max-height:92vh;border-radius:6px";
        ov.appendChild(big); ov.addEventListener("click", () => ov.remove()); document.body.appendChild(ov);
      });
      cell.appendChild(img);
      const cap = document.createElement("figcaption");
      cap.textContent = `${Math.round(v.tris / 1000)}k tris · ${v.calls} draws · ${v.fps.toFixed(0)} fps · ${v.msPerFrame.toFixed(1)} ms`;
      cell.appendChild(cap); row.appendChild(cell);
    }
    rows.push(stat);
    stage.renderer.dispose(); canvas.remove();
  }
  status.textContent = "Done.";
  const kb = (b) => b ? (b / 1048576).toFixed(1) + " MB" : "— (generated in code)";
  page.querySelector("#cmp-table").innerHTML =
    `<thead><tr><th>Model</th><th>Download</th><th>Load + build</th><th>Meshes</th><th>Model triangles</th><th>Frame rate (overview / cutaway / kitchen)</th><th>GPU ms per frame</th></tr></thead><tbody>` +
    rows.map((r) => `<tr><td>${r.label}${r.fallback ? " (failed, fell back)" : ""}</td><td>${kb(r.bytes)}</td><td>${(r.loadMs / 1000).toFixed(1)} s</td><td>${r.meshes}</td><td>${Math.round(r.modelTris / 1000)}k</td>` +
      `<td>${r.views.map((v) => v.fps.toFixed(0)).join(" / ")}</td><td>${r.views.map((v) => v.msPerFrame.toFixed(1)).join(" / ")}</td></tr>`).join("") + "</tbody>";
  window.OLDNEWS3D_COMPARE = rows;
}
