// GO IN: a photo-and-text visit to a place (content: stories.js). Over the city, like turning to a page in the
// magazine: the space's name, a main photograph with things to look at (hotspots), a short intro, the resident's
// voice, "What would you like to ask?" (answers open in place), things to explore, system cards, more photos.
// Back to the building / back to the city. A question asked goes to Field Records; any answer or detail can be
// kept in Pocket Notes. Reusable: add a story to stories.js under the encounter id of a location.
import { bridge } from "./bridge.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const photo = (label, cls = "") => `<figure class="st-photo ${cls}"><div class="st-photo__box"><span>${esc(label)}</span></div></figure>`;

export class StoryPanel extends EventTarget {
  constructor(stories) {
    super();
    this.stories = stories;
    this.root = document.createElement("section");
    this.root.className = "story"; this.root.hidden = true;
    this.root.setAttribute("role", "dialog"); this.root.setAttribute("aria-modal", "true");
    document.body.appendChild(this.root);
    this.root.addEventListener("click", (e) => this.onClick(e));
    document.addEventListener("keydown", (e) => { if (!this.root.hidden && e.key === "Escape") this.close("building"); });
  }
  has(id) { return !!this.stories[id]; }

  open(id, ctx = {}) {
    const s = this.stories[id]; if (!s) return false;
    this.id = id; this.ctx = ctx; this.asked = new Set();
    const ask = s.ask.map((it, k) => `
      <li class="st-q">
        <button type="button" class="st-q__btn" data-q="${k}" aria-expanded="false"><span>${esc(it.q)}</span><i aria-hidden="true">+</i></button>
        <div class="st-q__a" hidden>
          ${it.photo ? photo(it.photo, "st-photo--small") : ""}
          <p>${esc(it.a)}</p>
          <button type="button" class="st-keep" data-keep="q${k}">Keep in Pocket Notes</button>
        </div>
      </li>`).join("");
    const explore = (s.explore || []).map((it, k) => `
      <li class="st-x">
        <button type="button" class="st-x__btn" data-x="${k}" aria-expanded="false">${esc(it.label)} <i aria-hidden="true">→</i></button>
        <div class="st-x__a" hidden>${it.photo ? photo(it.photo, "st-photo--small") : ""}<p>${esc(it.text)}</p>
          <button type="button" class="st-keep" data-keep="x${k}">Keep in Pocket Notes</button></div>
      </li>`).join("");
    const hot = (s.hotspots || []).map((h, k) => `<button type="button" class="st-hot" data-h="${k}" style="left:${h.x * 100}%;top:${h.y * 100}%" aria-label="${esc(h.label)}"><span>${k + 1}</span></button>`).join("");
    this.root.setAttribute("aria-label", s.title);
    this.root.innerHTML = `
      <div class="story__page">
        <header class="story__head">
          <p class="story__kicker">${esc(s.kicker)}</p>
          <nav class="story__nav">
            <button type="button" class="story__back" data-back="building">← Back to the building</button>
            <button type="button" class="story__back" data-back="city">Back to the city</button>
          </nav>
        </header>
        <h1 class="story__title">${esc(s.title)}</h1>
        <div class="story__main">
          ${photo(s.main, "st-photo--main")}
          <div class="st-hots">${hot}</div>
          <div class="st-hotpanel" hidden></div>
        </div>
        <div class="story__cols">
          <div class="story__intro">
            <p class="st-intro">${esc(s.intro)}</p>
            ${s.brief ? `<p class="st-brief">To cover: ${esc(s.brief)}</p>` : ""}
            <figure class="st-voice">
              ${photo(s.voice.label, "st-photo--portrait")}
              <figcaption><b>${esc(s.voice.name)}</b><span>${esc(s.voice.role)}</span></figcaption>
            </figure>
            <blockquote class="st-quote">${esc(s.voice.quote)}</blockquote>
          </div>
          <div class="story__ask">
            <h2 class="st-h">What would you like to ask?</h2>
            <ol class="st-qs">${ask}</ol>
            ${explore ? `<h2 class="st-h st-h--small">Look more closely</h2><ul class="st-xs">${explore}</ul>` : ""}
          </div>
        </div>
        <div class="story__cards">
          ${(s.cards || []).map((c, k) => `<article class="st-card"><p class="st-card__k">How it works</p><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>
            <button type="button" class="st-keep" data-keep="c${k}">Keep in Pocket Notes</button></article>`).join("")}
        </div>
        ${(s.gallery || []).length ? `<div class="story__gallery">${s.gallery.map((g) => photo(g)).join("")}</div>` : ""}
        <footer class="story__foot">
          <button type="button" class="story__back" data-back="building">← Back to the building</button>
          <button type="button" class="story__back" data-back="city">Back to the city</button>
        </footer>
      </div>`;
    this.root.hidden = false;
    this.root.scrollTop = 0;
    requestAnimationFrame(() => this.root.classList.add("is-in"));
    bridge.record({ type: "visit", place: s.title, placeId: id, text: `Went in: ${s.title}` });
    const first = this.root.querySelector(".story__back"); if (first) first.focus({ preventScroll: true });
    return true;
  }

  keepText(key) {
    const s = this.stories[this.id], k = +key.slice(1);
    if (key[0] === "q") return `${s.title} — ${s.ask[k].q}\n${s.ask[k].a}`;
    if (key[0] === "x") return `${s.title} — ${s.explore[k].label}\n${s.explore[k].text}`;
    if (key[0] === "c") return `${s.title} — ${s.cards[k].title}\n${s.cards[k].text}`;
    if (key[0] === "h") return `${s.title} — ${s.hotspots[k].label}\n${s.hotspots[k].text}`;
    return "";
  }

  onClick(e) {
    const s = this.stories[this.id]; if (!s) return;
    const back = e.target.closest("[data-back]"); if (back) { this.close(back.dataset.back); return; }
    const keep = e.target.closest("[data-keep]");
    if (keep) { const ok = bridge.keep(this.keepText(keep.dataset.keep)); keep.textContent = ok ? "Kept in Pocket Notes" : "Couldn’t save"; keep.disabled = true; return; }
    const q = e.target.closest("[data-q]");
    if (q) {
      const open = q.getAttribute("aria-expanded") !== "true", k = +q.dataset.q;
      q.setAttribute("aria-expanded", String(open)); q.nextElementSibling.hidden = !open; q.parentElement.classList.toggle("is-open", open);
      if (open && !this.asked.has(k)) { this.asked.add(k); bridge.record({ type: "choice", place: s.title, placeId: this.id, text: `Asked: ${s.ask[k].q}` }); }
      return;
    }
    const x = e.target.closest("[data-x]");
    if (x) { const open = x.getAttribute("aria-expanded") !== "true"; x.setAttribute("aria-expanded", String(open)); x.nextElementSibling.hidden = !open; return; }
    const h = e.target.closest("[data-h]"), panel = this.root.querySelector(".st-hotpanel");
    if (h) {
      const it = s.hotspots[+h.dataset.h];
      this.root.querySelectorAll(".st-hot").forEach((b) => b.classList.toggle("is-on", b === h));
      panel.innerHTML = `<p class="st-hotpanel__k">${esc(it.label)}</p><p>${esc(it.text)}</p>
        <div class="st-hotpanel__row"><button type="button" class="st-keep" data-keep="h${h.dataset.h}">Keep in Pocket Notes</button>
        <button type="button" class="st-hotpanel__x" data-hclose aria-label="Close">×</button></div>`;
      panel.hidden = false; return;
    }
    if (e.target.closest("[data-hclose]")) { panel.hidden = true; this.root.querySelectorAll(".st-hot").forEach((b) => b.classList.remove("is-on")); }
  }

  close(to = "building") {
    if (this.root.hidden) return;
    const id = this.id, asked = this.asked.size;
    this.root.classList.remove("is-in");
    setTimeout(() => { this.root.hidden = true; this.root.innerHTML = ""; }, 260);
    this.dispatchEvent(new CustomEvent("close", { detail: { id, to, asked } }));
  }
}
