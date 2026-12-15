// GO IN: a photo-and-text visit to a space (content: stories.js), over the city like a page of the magazine.
// Two kinds of page, one template:
//   scene     (finished copy) — scene label, title, the photograph, an interview (questions answered in any order,
//             none required) or short intro copy, "Explore the …" topics that open in place, a pull quote, and
//             "About the building" for the building's overview
//   template  (placeholders)  — main photo with hotspots, intro, the resident's voice, questions, explore, cards
// Any answer, topic or quote can be saved to Field Records. Back to the building / back to the city keep the
// building selected. Reusable: add a story under a location's encounter id.
import { bridge } from "./bridge.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const paras = (list, cls = "") => (Array.isArray(list) ? list : [list]).filter(Boolean).map((t) => `<p${cls ? ` class="${cls}"` : ""}>${esc(t)}</p>`).join("");
const box = (label, cls = "") => `<figure class="st-photo ${cls}"><div class="st-photo__box"><span>${esc(label)}</span></div></figure>`;
// a real photograph where the file exists, the labelled placeholder until then
const image = (img, cls = "") => img && img.src
  ? `<figure class="st-photo st-photo--img ${cls}"><img src="${esc(img.src)}" alt="${esc(img.alt || "")}" loading="eager"
       onerror="this.parentNode.classList.add('is-missing');this.remove()"><div class="st-photo__box"><span>${esc(img.label)}</span></div></figure>`
  : box(img && img.label ? img.label : img, cls);
const save = (key, label = "Save to Field Records") => `<button type="button" class="st-keep" data-keep="${key}">${label}</button>`;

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

  head(s) {
    return `<header class="story__head">
        <p class="story__kicker">${esc(s.kicker || "")}</p>
        <nav class="story__nav">
          <button type="button" class="story__back" data-back="building">← Back to the building</button>
          <button type="button" class="story__back" data-back="city">Back to the city</button>
        </nav>
      </header>`;
  }
  foot() {
    return `<footer class="story__foot">
        <button type="button" class="story__back" data-back="building">← Back to the building</button>
        <button type="button" class="story__back" data-back="city">Back to the city</button>
      </footer>`;
  }
  topics(ex) {
    if (!ex || !ex.items) return "";
    return `<h2 class="st-h st-h--small">${esc(ex.title || "Explore")}</h2>
      <ul class="st-xs">${ex.items.map((it, k) => `
        <li class="st-x">
          <button type="button" class="st-x__btn" data-x="${k}" aria-expanded="false"><span>${ex.numbered ? `<em>${String(k + 1).padStart(2, "0")} /</em> ` : ""}${esc(it.title)}</span><i aria-hidden="true">+</i></button>
          <div class="st-x__a" hidden>${paras(it.text)}${save(`x${k}`)}</div>
        </li>`).join("")}</ul>`;
  }

  // ---- a finished scene
  scene(s) {
    const b = s.building, iv = s.interview;
    const about = b ? `<details class="st-about"><summary>About the building — ${esc(b.title)}</summary><p class="st-about__lede">${esc(b.lede)}</p>${paras(b.text)}</details>` : "";
    const quote = s.quote ? `<figure class="st-pull"><blockquote>“${esc(s.quote)}”</blockquote>${save("quote", "Save this quote")}</figure>` : "";
    if (iv) {
      return `${this.head(s)}
        <p class="st-scene">${esc(s.scene)}</p>
        <h1 class="story__title story__title--scene">${esc(s.title)}</h1>
        <div class="st-iv">
          <div class="st-iv__photo">${image(s.image, "st-photo--portrait-big")}</div>
          <div class="st-iv__text">
            <p class="st-label">${esc(iv.label)}</p>
            ${paras(iv.setting, "st-setting")}
            <blockquote class="st-greet"><span class="st-who">Resident</span>“${esc(iv.greeting)}”</blockquote>
            <h2 class="st-h">What would you like to ask?</h2>
            <ol class="st-qs">${iv.questions.map((it, k) => `
              <li class="st-q">
                <button type="button" class="st-q__btn" data-q="${k}" aria-expanded="false"><span>${esc(it.q)}</span><i aria-hidden="true">+</i></button>
                <div class="st-q__a" hidden><p class="st-answer">“${esc(it.a)}”</p>${save(`q${k}`)}</div>
              </li>`).join("")}</ol>
          </div>
        </div>
        <div class="st-after">${this.topics(s.explore)}</div>
        ${quote}${about}${this.foot()}`;
    }
    return `${this.head(s)}
      <p class="st-scene">${esc(s.scene)}</p>
      <h1 class="story__title story__title--scene">${esc(s.title)}</h1>
      ${image(s.image, "st-photo--scene")}
      <div class="story__cols">
        <div class="story__intro">${paras(s.intro, "st-intro")}</div>
        <div class="story__ask">${this.topics(s.explore)}</div>
      </div>
      ${quote}${about}${this.foot()}`;
  }

  // ---- the placeholder template (places without finished copy yet)
  template(s) {
    const hot = (s.hotspots || []).map((h, k) => `<button type="button" class="st-hot" data-h="${k}" style="left:${h.x * 100}%;top:${h.y * 100}%" aria-label="${esc(h.label)}"><span>${k + 1}</span></button>`).join("");
    const ask = s.ask.map((it, k) => `
      <li class="st-q">
        <button type="button" class="st-q__btn" data-q="${k}" aria-expanded="false"><span>${esc(it.q)}</span><i aria-hidden="true">+</i></button>
        <div class="st-q__a" hidden>${it.photo ? box(it.photo, "st-photo--small") : ""}<p>${esc(it.a)}</p>${save(`q${k}`)}</div>
      </li>`).join("");
    const explore = (s.explore || []).map((it, k) => `
      <li class="st-x">
        <button type="button" class="st-x__btn" data-x="${k}" aria-expanded="false"><span>${esc(it.label)}</span><i aria-hidden="true">+</i></button>
        <div class="st-x__a" hidden>${it.photo ? box(it.photo, "st-photo--small") : ""}<p>${esc(it.text)}</p>${save(`x${k}`)}</div>
      </li>`).join("");
    return `${this.head(s)}
      <h1 class="story__title">${esc(s.title)}</h1>
      <div class="story__main">${box(s.main, "st-photo--main")}<div class="st-hots">${hot}</div><div class="st-hotpanel" hidden></div></div>
      <div class="story__cols">
        <div class="story__intro">
          <p class="st-intro">${esc(s.intro)}</p>
          ${s.brief ? `<p class="st-brief">To cover: ${esc(s.brief)}</p>` : ""}
          <figure class="st-voice">${box(s.voice.label, "st-photo--portrait")}<figcaption><b>${esc(s.voice.name)}</b><span>${esc(s.voice.role)}</span></figcaption></figure>
          <blockquote class="st-quote">${esc(s.voice.quote)}</blockquote>
        </div>
        <div class="story__ask">
          <h2 class="st-h">What would you like to ask?</h2>
          <ol class="st-qs">${ask}</ol>
          ${explore ? `<h2 class="st-h st-h--small">Look more closely</h2><ul class="st-xs">${explore}</ul>` : ""}
        </div>
      </div>
      <div class="story__cards">${(s.cards || []).map((c, k) => `<article class="st-card"><p class="st-card__k">How it works</p><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>${save(`c${k}`)}</article>`).join("")}</div>
      ${(s.gallery || []).length ? `<div class="story__gallery">${s.gallery.map((g) => box(g)).join("")}</div>` : ""}
      ${this.foot()}`;
  }

  open(id, ctx = {}) {
    const s = this.stories[id]; if (!s) return false;
    this.id = id; this.ctx = ctx; this.asked = new Set();
    this.root.setAttribute("aria-label", s.title);
    this.root.innerHTML = `<div class="story__page">${s.interview || s.intro && Array.isArray(s.intro) ? this.scene(s) : this.template(s)}</div>`;
    this.root.hidden = false; this.root.scrollTop = 0;
    requestAnimationFrame(() => this.root.classList.add("is-in"));
    bridge.record({ type: "visit", place: this.placeName(s), placeId: id, text: `Went in: ${s.title}` });
    const first = this.root.querySelector(".story__back"); if (first) first.focus({ preventScroll: true });
    return true;
  }
  placeName(s) { return s.building ? `${s.building.title} — ${s.title}` : s.title; }

  saveText(key) {
    const s = this.stories[this.id], k = +key.slice(1), iv = s.interview;
    const ex = s.explore && s.explore.items ? s.explore.items : s.explore;
    if (key === "quote") return `“${s.quote}”`;
    if (key[0] === "q") return iv ? `${iv.questions[k].q} — “${iv.questions[k].a}”` : `${s.ask[k].q} — ${s.ask[k].a}`;
    if (key[0] === "x") { const it = ex[k]; return it.title ? `${it.title}: ${[].concat(it.text).join(" ")}` : `${it.label}: ${it.text}`; }
    if (key[0] === "c") return `${s.cards[k].title}: ${s.cards[k].text}`;
    if (key[0] === "h") return `${s.hotspots[k].label}: ${s.hotspots[k].text}`;
    return "";
  }

  onClick(e) {
    const s = this.stories[this.id]; if (!s) return;
    const back = e.target.closest("[data-back]"); if (back) { this.close(back.dataset.back); return; }
    const keep = e.target.closest("[data-keep]");
    if (keep) { bridge.record({ type: "saved", place: this.placeName(s), placeId: this.id, text: this.saveText(keep.dataset.keep) }); keep.textContent = "Saved to Field Records"; keep.disabled = true; return; }
    const q = e.target.closest("[data-q]");
    if (q) {
      const open = q.getAttribute("aria-expanded") !== "true", k = +q.dataset.q;
      q.setAttribute("aria-expanded", String(open)); q.nextElementSibling.hidden = !open; q.parentElement.classList.toggle("is-open", open);
      const text = s.interview ? s.interview.questions[k].q : s.ask[k].q;
      if (open && !this.asked.has(k)) { this.asked.add(k); bridge.record({ type: "choice", place: this.placeName(s), placeId: this.id, text: `Asked: ${text}` }); }
      return;
    }
    const x = e.target.closest("[data-x]");
    if (x) { const open = x.getAttribute("aria-expanded") !== "true"; x.setAttribute("aria-expanded", String(open)); x.nextElementSibling.hidden = !open; x.parentElement.classList.toggle("is-open", open); return; }
    const h = e.target.closest("[data-h]"), panel = this.root.querySelector(".st-hotpanel");
    if (h && panel) {
      const it = s.hotspots[+h.dataset.h];
      this.root.querySelectorAll(".st-hot").forEach((b) => b.classList.toggle("is-on", b === h));
      panel.innerHTML = `<p class="st-hotpanel__k">${esc(it.label)}</p><p>${esc(it.text)}</p><div class="st-hotpanel__row">${save(`h${h.dataset.h}`)}<button type="button" class="st-hotpanel__x" data-hclose aria-label="Close">×</button></div>`;
      panel.hidden = false; return;
    }
    if (e.target.closest("[data-hclose]") && panel) { panel.hidden = true; this.root.querySelectorAll(".st-hot").forEach((b) => b.classList.remove("is-on")); }
  }

  close(to = "building") {
    if (this.root.hidden) return;
    const id = this.id;
    this.root.classList.remove("is-in");
    setTimeout(() => { this.root.hidden = true; this.root.innerHTML = ""; }, 260);
    this.dispatchEvent(new CustomEvent("close", { detail: { id, to, ctx: this.ctx } }));
  }
}
