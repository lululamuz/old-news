// A destination's editorial guide, driven by the 3D building. Selecting the building shows its overview
// (photograph, title, introduction, the spaces to explore); selecting a floor or space — in the model or in
// the list — shows that space's photograph, text and options; deeper pages (an interview, a system) open over
// the city and close back to the same space. Back to the building overview / back to the city restore the
// 3D state. Anything worth keeping goes to Pocket Notes. Content: js/guides/<place>.js; a guide with a SCOPE
// (Global Kitchen) covers one space of a building and its sub-areas, with its own overview.
import { bridge } from "./bridge.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// a line: "text" | { say } | { act } | { who, say: "text" | ["text", …] } (a group conversation: the name before the lines)
const said = (o, cls = "gd-say") => {
  if (typeof o === "string") return `<p class="${cls}">“${esc(o)}”</p>`;
  if (o.act) return `<p class="gd-act">${esc(o.act)}</p>`;
  const lines = [].concat(o.say).map((t) => `<p class="${cls}">“${esc(t)}”</p>`).join("");
  return o.who ? `<div class="gd-line"><span class="gd-who">${esc(o.who)}</span>${lines}</div>` : lines;
};
const words = (list) => list.flatMap((o) => typeof o === "string" ? [o] : o.say ? [].concat(o.say).map((t) => (o.who ? `${o.who}: ${t}` : t)) : []).filter(Boolean);
const paras = (list, cls = "") => [].concat(list || []).map((t) => `<p${cls ? ` class="${cls}"` : ""}>${esc(t)}</p>`).join("");

export class BuildingGuide {
  constructor({ director, ui, locations, places, narrative, guides, tod, onVisit, onMorning }) {
    Object.assign(this, { director, ui, locations, places, narrative, guides, tod, onVisit, onMorning });
    this.panel = document.createElement("aside");
    this.panel.className = "guide"; this.panel.hidden = true; this.panel.setAttribute("aria-live", "polite");
    this.page = document.createElement("section");
    this.page.className = "story guide-page"; this.page.hidden = true; this.page.setAttribute("role", "dialog"); this.page.setAttribute("aria-modal", "true");
    document.body.append(this.panel, this.page);
    this.panel.addEventListener("click", (e) => this.onClick(e));
    this.page.addEventListener("click", (e) => this.onClick(e));
    this.page.addEventListener("input", (e) => {
      if (e.target.closest("[data-cert-name],[data-cert-line]")) this.certUpdate();
      if (e.target.matches("[data-rep-headline]")) { this.repState({ headline: e.target.value }); this.fitHeadline(); }
      if (e.target.matches("[data-rep-nick]")) this.repState({ nick: e.target.value });
      if (e.target.matches("[data-rep-older]")) this.repState({ older: e.target.value, olderKept: false });
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !this.page.hidden) { e.stopImmediatePropagation(); this.closePage(); } }, true);
    director.addEventListener("change", () => this.sync());
    if (narrative) narrative.addEventListener("chapter", () => { this.key = null; this.sync(); });   // night falls: After Hours opens
  }

  img(id, cls = "") {
    if (!id) return "";
    const g = this.guide, a = (g && g.ASSETS[id]) || { alt: "", label: id };
    return `<figure class="gd-photo ${cls}"><img src="assets/stories/${esc(id)}.jpg" alt="${esc(a.alt)}" onerror="this.parentNode.classList.add('is-missing');this.remove()">
      <div class="gd-photo__box"><span>PHOTO — ${esc(id)}<br><small>${esc(a.label)}</small></span></div></figure>`;
  }
  save(text, label = "Keep in Pocket Notes", by = "") { return `<button type="button" class="gd-save" data-save="${esc(text)}"${by ? ` data-by="${esc(by)}"` : ""}>${label}</button>`; }

  // which guide (if any) the current 3D state belongs to
  sync() {
    const { state, ctx } = this.director, pid = ctx && ctx.place;
    const locNow = state === "location" ? ctx.location : null, all = Object.values(this.guides);
    const g = pid && ((locNow && all.find((x) => x.SCOPE && x.SCOPE.locations.includes(locNow))) || all.find((x) => !x.SCOPE && x === this.guides[pid]));
    const show = !!g && (state === "focus" || state === "cutaway" || state === "location");
    document.body.classList.toggle("has-guide", show);
    if (!show) { this.panel.hidden = true; this.panel.classList.remove("is-in"); return; }
    this.guide = g; this.place = pid; this.scope = g.SCOPE || null;
    if (this.onVisit) this.onVisit(this.scope ? this.scope.root : pid);   // the daytime light moves on with exploration
    const loc = locNow && !(this.scope && locNow === this.scope.root) ? locNow : null;   // a scoped guide's root is its overview
    const closed = g.NIGHT && !this.isNight();
    const key = `${g.OVERVIEW.title}:${closed ? "closed" : loc || "overview"}`;
    if (this.panel.hidden || this.key !== key) {
      this.key = key;
      this.panel.innerHTML = closed ? this.closedView() : loc ? this.space(loc) : this.overview();
      this.panel.scrollTop = 0;
      this.panel.hidden = false;
      requestAnimationFrame(() => this.panel.classList.add("is-in"));
    }
  }

  isNight() {
    const t = this.tod && this.tod.name;
    return (this.narrative && this.narrative.time === "night") || t === "night" || t === "evening";
  }
  // a night-only place by day: its quiet front, and the evening one click away (never a reward for anything)
  closedView() {
    const O = this.guide.OVERVIEW, N = this.guide.NIGHT;
    return `<p class="gd-kicker">${esc(O.kicker)}</p><h2 class="gd-title">${esc(O.title)}</h2>
      <p class="gd-lede">${esc(O.lede)}</p>${paras(O.dayText, "gd-p")}<p class="gd-note">${esc(N.quiet)}</p>
      <button type="button" class="gd-cta" data-night="1">${esc(N.wake)} <span aria-hidden="true">→</span></button>
      <nav class="gd-nav"><button type="button" class="gd-back" data-nav="city">Back to the city</button></nav>`;
  }
  met(key) {
    let m = []; try { m = JSON.parse(localStorage.getItem("oldnews.met.v1") || "[]"); } catch (e) {}
    return m.includes(key) || (key === "mentor" && this.narrative && this.narrative.done("exchange"));
  }

  overview() {
    const O = this.guide.OVERVIEW, S = this.guide.SPACES;
    const spaces = O.explore.map((e) => { const l = this.locations.find((x) => x.id === e.loc); return `
      <li><button type="button" class="gd-space" data-go="${e.loc}"><span>${esc(e.name)}</span><small>${esc(l ? l.floor : "")}</small><i aria-hidden="true">→</i></button></li>`; }).join("");
    const also0 = (O.also || []).map((id) => { const l = this.locations.find((x) => x.id === id); return l ? `<button type="button" class="gd-chip" data-go="${id}">${esc(l.name)}</button>` : ""; }).join("");
    return `
      <p class="gd-kicker">${esc(O.kicker)}</p>
      <h2 class="gd-title">${esc(O.title)}</h2>
      ${this.img(O.image, "gd-photo--wide")}
      <p class="gd-lede">${esc(O.lede)}</p>
      <p class="gd-sub">${esc(O.sub)}</p>
      ${paras(O.text, "gd-p")}
      <h3 class="gd-h">${esc(O.exploreTitle || "Explore the building")}</h3>
      <p class="gd-note">${esc(O.exploreNote)}</p>
      <ul class="gd-spaces">${spaces}</ul>
      ${also0 ? `<p class="gd-also">${esc(O.alsoLabel || "Also in the building:")} ${also0}</p>` : ""}
      ${O.action ? `<button type="button" class="gd-cta" data-open="${O.action.open}">${esc(O.action.label)} <span aria-hidden="true">→</span></button>` : ""}
      ${O.learn ? this.learn(O.learn) : ""}
      ${O.sections ? `<ul class="gd-topics gd-feature">${O.sections.map((x, k) => `<li class="gd-topic"><button type="button" class="gd-topic__btn" data-topic="s${k}" aria-expanded="false"><span>${esc(x.title)}</span><i aria-hidden="true">+</i></button>
        <div class="gd-topic__a" hidden>${x.text ? paras(x.text) : ""}${(x.parts || []).map((pt) => `<p class="gd-part">${esc(pt.h)}</p>${paras(pt.text)}`).join("")}</div></li>`).join("")}</ul>` : ""}
      ${O.feature ? `<ul class="gd-topics gd-feature"><li class="gd-topic"><button type="button" class="gd-topic__btn" data-topic="f" aria-expanded="false"><em>Feature</em><span>${esc(O.feature.title)}</span><i aria-hidden="true">+</i></button>
        <div class="gd-topic__a" hidden>${paras(O.feature.text)}</div></li></ul>` : ""}
      ${(O.keep || []).map((k) => `<p class="gd-keep"><span>${esc(k)}</span>${this.save(k, "Keep")}</p>`).join("")}
      <p class="gd-take">${esc(O.takeaway)}</p>
      ${O.finish ? `<p class="gd-finish"><button type="button" class="gd-link" data-open="closing">${esc(O.finish)} <span aria-hidden="true">→</span></button></p>` : ""}
      <nav class="gd-nav">${this.scope ? `<button type="button" class="gd-back" data-nav="place">← ${esc(O.outLabel)}</button>` : ""}<button type="button" class="gd-back" data-nav="city">Back to the city</button></nav>`;
  }

  learn(L) {
    return `<section class="gd-learn"><h3 class="gd-h">${esc(L.title)}</h3><p class="gd-note">${esc(L.note)}</p>
      <div class="gd-learn__opts">${L.options.map((o, k) => `<button type="button" class="gd-opt" data-learn="${k}" aria-pressed="false">${esc(o.label)}</button>`).join("")}</div>
      <div class="gd-learn__out">${L.options.map((o, k) => `<div class="gd-learn__a" data-learn-a="${k}" hidden><p class="gd-step__who">${esc(o.label)}</p><p>${esc(o.text)}</p>
        ${o.write ? `<label class="gd-write"><span>${esc(o.write)}</span><textarea rows="3" data-write-k="${k}"></textarea></label><button type="button" class="gd-save" data-write="${k}">Keep in Pocket Notes</button>` : ""}
        ${o.go ? `<button type="button" class="gd-link" data-go="${o.go}">${esc(o.goLabel)} <span aria-hidden="true">→</span></button>` : ""}</div>`).join("")}</div></section>`;
  }

  space(locId) {
    const s = this.guide.SPACES[locId], l = this.locations.find((x) => x.id === locId) || {};
    if (!s) {   // a space without its own editorial page yet: its name, its line, and GO IN if it has one
      const enc = l.encounter, story = enc && this.ui.story && this.ui.story.has(enc);
      return `<p class="gd-kicker">${esc(this.guide.OVERVIEW.title)} · ${esc(l.floor || "")}</p>
        <h2 class="gd-title">${esc(l.name || locId)}</h2><p class="gd-p">${esc(l.blurb || "")}</p>
        ${story ? `<button type="button" class="gd-cta" data-enter="${locId}">Go in <span aria-hidden="true">→</span></button>` : ""}
        ${this.nav()}`;
    }
    const topics = (s.topics || []).map((t, k) => `
      <li class="gd-topic"><button type="button" class="gd-topic__btn" data-topic="${k}" aria-expanded="false">${t.num ? `<em>${esc(t.num)}</em>` : ""}<span>${esc(t.title)}</span><i aria-hidden="true">+</i></button>
        <div class="gd-topic__a" hidden>${t.image ? this.img(t.image) : ""}${paras(t.text)}${this.save(`${t.title}: ${[].concat(t.text).join(" ")}`)}</div></li>`).join("");
    return `
      <p class="gd-kicker">${esc(this.guide.OVERVIEW.title)} · ${esc(l.floor || "")}</p>
      <p class="gd-space-name">${esc(s.name)}</p>
      <h2 class="gd-title gd-title--space">${esc(s.title)}</h2>
      ${this.img(s.image, "gd-photo--wide")}
      ${paras(s.intro, "gd-p")}
      ${s.scene ? `<div class="gd-scene">${s.scene.map((o) => said(o)).join("")}</div>` : ""}
      ${s.action ? `<button type="button" class="gd-cta" ${s.action.go ? `data-go="${s.action.go}"` : `data-open="${s.action.open}"`}>${esc(s.action.label)} <span aria-hidden="true">→</span></button>` : ""}
      ${topics ? `<h3 class="gd-h">${esc(s.topicsTitle || "Explore")}</h3>${s.note ? `<p class="gd-note">${esc(s.note)}</p>` : ""}<ul class="gd-topics">${topics}</ul>` : ""}
      ${s.shelf ? `<h3 class="gd-h">${esc(s.shelf.title)}</h3><ul class="gd-shelf">${s.shelf.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${s.quote ? `<figure class="gd-quote"><blockquote>“${esc(s.quote)}”</blockquote>${this.save(`“${s.quote}”`, "Keep this quote", s.quoteBy || `OLD NEWS · ${s.name}`)}</figure>` : ""}
      ${(s.keep || []).map((k) => `<p class="gd-keep"><span>${esc(k)}</span>${this.save(k, "Keep")}</p>`).join("")}
      ${this.nav()}`;
  }
  nav() {
    const back = (this.guide.OVERVIEW.backLabel) || "← Building overview";
    return `<nav class="gd-nav"><button type="button" class="gd-back" data-nav="building">${esc(back)}</button><button type="button" class="gd-back" data-nav="city">Back to the city</button></nav>`;
  }

  // ---- deeper pages, over the city
  openPage(kind) {
    const g = this.guide; if (!g) return;
    this.pageKind = kind;
    if (kind === "moment" || kind === "closing") return this.openEnding(kind);
    this.page.innerHTML = `<div class="story__page">${kind === "interview" ? this.interview(g.INTERVIEW) : this.health(g.HEALTH)}</div>`;
    this.page.hidden = false; this.page.scrollTop = 0; document.body.classList.add("has-page");
    requestAnimationFrame(() => this.page.classList.add("is-in"));
    this.asked = new Set();
    if (kind === "interview" && g.INTERVIEW.met) { try { const k = "oldnews.met.v1", m = JSON.parse(localStorage.getItem(k) || "[]"); if (!m.includes(g.INTERVIEW.met)) { m.push(g.INTERVIEW.met); localStorage.setItem(k, JSON.stringify(m)); } } catch (e) {} }
    bridge.record({ type: "visit", place: `${g.OVERVIEW.title} — ${kind === "interview" ? g.INTERVIEW.title : g.HEALTH.title}`, placeId: this.place, text: kind === "interview" ? (g.INTERVIEW.visit || "Visited the resident at home") : "Read: what if healthcare came to you?" });
    const b = this.page.querySelector(".story__back"); if (b) b.focus({ preventScroll: true });
  }
  closePage() {
    if (this.page.hidden) return;
    this.page.classList.remove("is-in");
    setTimeout(() => { this.page.hidden = true; this.page.innerHTML = ""; this.page.classList.remove("is-moment", "is-closing"); document.body.classList.remove("has-page"); }, 240);
    const done = this.pageKind === "interview" && ((this.guide && this.guide.INTERVIEW.complete) || "residence");
    const first = done && this.narrative && !this.narrative.done(done);
    if (first) this.narrative.complete(done);
    // after the night's last conversation, the Editor writes (once): meet me at the garden in the morning
    if (first && done === "afterhours" && !this.gardenSeen()) setTimeout(() => this.editorNote("morning"), 500);
  }
  // ---- the Editor's notes, over the city
  gardenSeen() { return !!(this.narrative && (this.narrative.done("garden") || this.narrative.seenCount(["garden"]))); }
  editorNote(id) {
    const G = this.guides.garden; if (!G || !G.NOTES) return;
    const N = G.NOTES[id], invite = N.invite && !this.gardenSeen();
    if (!this.note) {
      this.note = document.createElement("div"); this.note.className = "gd-ednote"; this.note.hidden = true;
      this.note.setAttribute("role", "dialog"); this.note.setAttribute("aria-modal", "true");
      document.body.append(this.note);
      this.note.addEventListener("click", (e) => {
        const b = e.target.closest("[data-note]"); if (!b) { if (e.target === this.note) this.noteClose(); return; }
        const a = b.dataset.note; this.noteClose();
        if (a === "morning" && this.onMorning) this.onMorning();
        if (a === "file") this.startEnding();
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.note && !this.note.hidden) { e.stopImmediatePropagation(); this.noteClose(); } }, true);
    }
    this.note.innerHTML = `<div class="gd-ednote__card"><p class="gd-ednote__kicker">${esc(N.kicker)}</p>
      ${N.lines.map((t) => `<p class="gd-ednote__line">${esc(t)}</p>`).join("")}${invite ? `<p class="gd-ednote__line">${esc(N.invite)}</p>` : ""}
      ${N.sign ? `<p class="gd-ednote__sign">${esc(N.sign)}</p>` : ""}
      <div class="gd-ednote__acts">${N.actions.filter((x) => !x.invite || invite).map((x) => `<button type="button" class="${x.main ? "gd-cta" : "gd-link"}" data-note="${x.act}">${esc(x.label)}</button>`).join("")}</div></div>`;
    this.note.hidden = false; requestAnimationFrame(() => this.note.classList.add("is-in"));
    const f = this.note.querySelector("button"); if (f) f.focus({ preventScroll: true });
  }
  noteClose() { if (!this.note) return; this.note.classList.remove("is-in"); this.note.hidden = true; }
  // the ending, from anywhere (FILE YOUR REPORT): the garden's photographic sequence, then the reader's page
  startEnding() {
    if (!this.page.hidden) { this.page.hidden = true; this.page.innerHTML = ""; }
    this.guide = this.guides.garden; this.place = "garden"; this.scope = null;
    this.openEnding("moment");
  }

  // ---- the ending (Community Garden): a quiet photographic sequence, then the closing editorial
  openEnding(kind) {
    const g = this.guide; this.pageKind = kind;
    this.page.classList.toggle("is-moment", kind === "moment");
    this.page.classList.toggle("is-closing", kind === "closing");
    this.page.innerHTML = kind === "moment" ? this.moment(g.MOMENT) : this.closing(g.CLOSING);
    this.page.hidden = false; this.page.scrollTop = 0; document.body.classList.add("has-page");
    requestAnimationFrame(() => this.page.classList.add("is-in"));
    if (kind === "moment") { this.mStep = -1; this.momentNext(); }
    else {
      requestAnimationFrame(() => this.fitHeadline());
      bridge.record({ type: "visit", place: "OLD NEWS — Issue No. 001", placeId: this.place, text: "Finished the field visit" });
      if (this.narrative && !this.narrative.done("garden")) this.narrative.complete("garden");
    }
    const f = this.page.querySelector("button"); if (f) f.focus({ preventScroll: true });
  }
  moment(M) {
    const imgs = [...new Set(M.steps.map((s) => s.image))].map((id) => {
      const a = (this.guide.ASSETS[id] || { alt: "", label: id });
      return `<figure class="gd-m__frame" data-mimg="${esc(id)}"><img src="assets/stories/${esc(id)}.jpg" alt="${esc(a.alt)}" onerror="this.parentNode.classList.add('is-missing');this.remove()"><span class="gd-m__box">PHOTO — ${esc(id)}<br><small>${esc(a.label)}</small></span></figure>`;
    }).join("");
    return `<div class="gd-m"><div class="gd-m__stage">${imgs}</div>
      <div class="gd-m__text" aria-live="polite"></div>
      <div class="gd-m__ctl"><button type="button" class="gd-m__next" data-mnext="1">${esc(M.continueLabel)} <span aria-hidden="true">→</span></button>
        <div class="gd-m__choices" hidden>${M.choices.map((c) => `<button type="button" class="gd-m__next" data-mchoice="${c.act}">${esc(c.label)}</button>`).join("")}</div></div>
      <button type="button" class="gd-m__close" data-mchoice="explore" aria-label="Close">×</button></div>`;
  }
  momentNext() {
    const M = this.guide.MOMENT, steps = M.steps; this.mStep++;
    const text = this.page.querySelector(".gd-m__text");
    if (this.mStep >= steps.length) {   // the end of the sequence: two ways on
      this.page.querySelector("[data-mnext]").hidden = true; this.page.querySelector(".gd-m__choices").hidden = false;
      this.page.querySelector(".gd-m__choices button").focus({ preventScroll: true }); return;
    }
    const st = steps[this.mStep], prev = steps[this.mStep - 1];
    this.page.querySelectorAll(".gd-m__frame").forEach((f) => f.classList.toggle("is-on", f.dataset.mimg === st.image));
    const keep = prev && prev.image === st.image ? prev.lines.length : 0;   // same photograph: the new lines join the old
    text.innerHTML = st.lines.map((t, k) => `<p class="${k < keep ? "" : "is-new"}" style="--d:${(k - keep) * 0.9}s">${esc(t)}</p>`).join("");
  }
  closing(C) {
    const E = C.editor;
    return `<div class="gd-end">
      ${E ? `<section class="gd-ed" id="gd-ed"><p class="gd-who">${esc(E.who)}</p>${E.lines.map((t) => `<p class="gd-ed__line">“${esc(t)}”</p>`).join("")}
        <button type="button" class="gd-m__next gd-ed__next" data-cact="report">${esc(E.next)} <span aria-hidden="true">↓</span></button></section>` : ""}
      ${C.report ? `<section class="gd-rep-wrap" id="gd-report">${this.report(C.report)}</section>` : ""}
      <header class="gd-end__mast"><p class="gd-end__name">${esc(C.masthead)}</p><p class="gd-end__issue">${esc(C.issue)}</p></header>
      <h1 class="gd-end__head">${esc(C.headline)}</h1>
      <p class="gd-kicker">${esc(C.kicker)}</p>
      <div class="gd-end__body gd-end__body--letter">${paras(C.text)}
        ${C.last ? `<p class="gd-end__last">${esc(C.last)}</p>` : ""}
        ${C.sign ? `<p class="gd-letter__close">${esc(C.close)}</p><p class="gd-letter__sign">${esc(C.sign)}</p>` : ""}</div>
      ${bridge.embedded ? `<p><button type="button" class="gd-link" data-cact="pocket">Open the Pocket <span aria-hidden="true">→</span></button></p>` : ""}
      ${C.cert ? `<p class="gd-cert-open"><button type="button" class="gd-link" data-cact="cert">${esc(C.cert.title)} <span aria-hidden="true">+</span></button></p><div class="gd-cert-slot" hidden></div>` : ""}
      <section class="gd-end__final"><p class="gd-end__line">${esc(C.final.line)}</p>
        <p class="gd-end__sign">${esc(C.final.masthead)}<br>${esc(C.final.issue)}<br>${esc(C.final.est)}</p>
        <nav class="gd-end__nav">${C.nav.filter((n) => n.act !== "cover" || bridge.embedded).map((n) => `<button type="button" class="gd-back" data-cact="${n.act}">${esc(n.label)}</button>`).join("")}</nav></section>
    </div>`;
  }

  // ---- the reader's own page: everything on it comes from what they saved (Pocket Notes), plus what they type here
  repState(patch) {
    const k = "oldnews.report.v1"; let st = {};
    try { st = JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) {}
    if (patch) { st = { ...st, ...patch }; try { localStorage.setItem(k, JSON.stringify(st)); } catch (e) {} }
    return st;
  }
  // split the Pocket into quotes (“…” — who), things noticed (a line — where) and the reader's own notes
  pocketItems() {
    const out = { quotes: [], noticed: [], notes: [] }, D = this.guide.CLOSING.report;
    for (const raw of bridge.pocketText().split(/\n\s*\n/)) {
      const p = raw.trim(); if (!p) continue;
      if (p.startsWith(D.dear)) continue;                                        // the note to an older self has its own place
      const lines = p.split("\n"), last = lines[lines.length - 1].trim();
      const by = lines.length > 1 && /^[—–-]\s/.test(last) ? last.replace(/^[—–-]\s*/, "") : "";
      const body = (by ? lines.slice(0, -1) : lines).join(" ").trim();
      const key = body.slice(0, 80);
      if (/^[“"]/.test(body)) out.quotes.push({ key, text: body.replace(/^[“"]|[”"]$/g, ""), by });
      else if (by) out.noticed.push({ key, text: body.replace(/^[^:]{3,60}:\s/, (m) => m), by });
      else out.notes.push({ key, text: body });
    }
    return out;
  }
  // every quote the issue offers (for a reader who saved none and would like one or two)
  issueQuotes() {
    const list = [];
    for (const g of Object.values(this.guides)) {
      const iv = g.INTERVIEW;
      if (iv) for (const q of iv.questions || []) if (q.keep) list.push({ key: q.keep.slice(0, 80), text: q.keep, by: q.keepBy || iv.byline || g.OVERVIEW.title });
      for (const sp of Object.values(g.SPACES || {})) if (sp.quote) list.push({ key: sp.quote.slice(0, 80), text: sp.quote, by: sp.quoteBy || `OLD NEWS · ${sp.name}` });
    }
    const seen = new Set(); return list.filter((q) => !seen.has(q.key) && seen.add(q.key));
  }
  report(D) {
    const st = this.repState(), pass = bridge.pass() || {}, it = this.pocketItems(), hide = new Set(st.hide || []);
    const picks = this.issueQuotes().filter((q) => (st.picks || []).includes(q.key));
    const quotes = [...it.quotes, ...picks.filter((q) => !it.quotes.some((x) => x.key === q.key))];
    const item = (q, cls) => `<li class="${cls}${hide.has(q.key) ? " is-off" : ""}" data-rep-item="${esc(q.key)}" title="Click to leave it out (or put it back)">${cls === "gd-rep__q" ? `<p>“${esc(q.text)}”</p>` : `<p>${esc(q.text)}</p>`}${q.by ? `<small>— ${esc(q.by)}</small>` : ""}</li>`;
    const nothing = !it.quotes.length && !picks.length;
    const pickList = this.issueQuotes().map((q) => `<button type="button" class="gd-opt${(st.picks || []).includes(q.key) ? " is-on" : ""}" data-rep-pick="${esc(q.key)}">“${esc(q.text)}”</button>`).join("");
    const name = st.nick != null ? st.nick : (pass.name || "");
    return `<article class="gd-rep">
      <header class="gd-rep__mast"><span>${esc(D.issue)}</span><span class="gd-rep__name">${esc(D.masthead)}</span><span>${esc(D.est)}</span></header>
      <p class="gd-rep__kind">${esc(D.kind)}</p>
      <textarea class="gd-rep__headline" data-rep-headline rows="1" placeholder="${esc(D.headlinePlaceholder)}" aria-label="${esc(D.headlinePlaceholder)}" maxlength="90">${esc(st.headline != null ? st.headline : D.headline)}</textarea>
      <div class="gd-rep__byline">${pass.photo ? `<img src="${esc(pass.photo)}" alt="" class="${pass.look === "bw" ? "is-bw" : ""}">` : ""}<span>By</span><input data-rep-nick value="${esc(name)}" placeholder="${esc(D.nickPlaceholder)}" aria-label="${esc(D.nickPlaceholder)}" maxlength="40"></div>
      <p class="gd-note gd-rep__hint">${esc(D.hint)}</p>
      <section class="gd-rep__sec"><h3>${esc(D.quotes)}</h3>
        ${quotes.length ? `<ul class="gd-rep__list">${quotes.map((q) => item(q, "gd-rep__q")).join("")}</ul>` : ""}
        ${nothing ? `<p class="gd-note">${esc(D.empty)}</p>` : ""}
        <div class="gd-rep__pick"${nothing || st.picking ? "" : " hidden"}>${pickList}</div>
        ${nothing ? "" : `<button type="button" class="gd-link gd-rep__more" data-rep-more="1">${esc(st.picking ? D.pickDone : D.pickMore)}</button>`}
      </section>
      ${it.noticed.length ? `<section class="gd-rep__sec"><h3>${esc(D.noticed)}</h3><ul class="gd-rep__list">${it.noticed.map((q) => item(q, "gd-rep__n")).join("")}</ul></section>` : ""}
      ${it.notes.length ? `<section class="gd-rep__sec"><h3>${esc(D.notebook)}</h3><ul class="gd-rep__list">${it.notes.map((q) => item(q, "gd-rep__n")).join("")}</ul></section>` : ""}
      <section class="gd-rep__sec gd-rep__older"><h3>${esc(D.older)}</h3>
        <p class="gd-rep__dear">${esc(D.dear)}</p>
        <label class="gd-write"><span>${esc(D.ask)}</span><textarea rows="3" data-rep-older>${esc(st.older || "")}</textarea></label>
        <button type="button" class="gd-save" data-rep-keep="1"${st.olderKept ? " disabled" : ""}>${st.olderKept ? "In your Pocket Notes" : esc(D.keepNote)}</button>
      </section>
      <footer class="gd-rep__foot">${esc(D.footer)}</footer>
    </article>`;
  }
  fitHeadline() { const h = this.page.querySelector("[data-rep-headline]"); if (h) { h.style.height = "auto"; h.style.height = h.scrollHeight + "px"; } }
  repRefresh() { const w = this.page.querySelector("#gd-report"); if (w) { w.innerHTML = this.report(this.guide.CLOSING.report); this.fitHeadline(); } }

  // ---- the reader's certificate: built from their own name and one line of their own Pocket Notes
  pocketLines() { return bridge.pocketText().split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean); }
  certSection(K, pass) {
    const st = this.repState(), lines = this.pocketLines(), name = (st.nick != null && st.nick) || (pass && pass.name) || "";
    return `<section class="gd-cert-wrap" id="gd-cert">
      <div class="gd-cert-ctl">
        <label class="gd-write"><span>${esc(K.namePlaceholder)}</span><input type="text" data-cert-name value="${esc(name)}" maxlength="40"></label>
        <label class="gd-write"><span>${esc(K.pick)}</span><select data-cert-line>
          <option value="">${esc(K.none)}</option>
          ${lines.map((t, k) => `<option value="${k}"${k === lines.length - 1 ? " selected" : ""}>${esc(t.replace(/\s+/g, " ").slice(0, 90))}${t.length > 90 ? "…" : ""}</option>`).join("")}
        </select></label>
      </div>
      <div class="gd-cert" data-cert>${this.certInner(K, pass, name, lines[lines.length - 1] || "")}</div>
      <button type="button" class="gd-cta" data-cert-dl="1">${esc(K.download)} <span aria-hidden="true">↓</span></button>
    </section>`;
  }
  certInner(K, pass, name, line) {
    return `<div class="gd-cert__top"><span>OLD NEWS</span><span>Issue No. 001 · Est. 2060</span></div>
      <p class="gd-cert__title">${esc(K.title)}</p>
      ${pass && pass.photo ? `<img class="gd-cert__photo${pass.look === "bw" ? " is-bw" : ""}" src="${esc(pass.photo)}" alt="">` : ""}
      <p class="gd-cert__lead">${esc(K.lead)}</p>
      <p class="gd-cert__name">${esc(name || "—")}</p>
      <p class="gd-cert__body">${esc(K.body)}</p>
      ${line ? `<p class="gd-cert__from">${esc(K.from)}</p><blockquote class="gd-cert__quote">${esc(line)}</blockquote>` : ""}
      <div class="gd-cert__foot"><span class="gd-cert__sign">${esc(K.sign)}<small>${esc(K.role)}</small></span><span class="gd-cert__stamp">${esc(K.filed)}</span></div>`;
  }
  certUpdate() {
    const K = this.guide.CLOSING.cert, box = this.page.querySelector("[data-cert]"); if (!box) return;
    const name = this.page.querySelector("[data-cert-name]").value.trim(), sel = this.page.querySelector("[data-cert-line]").value;
    const lines = this.pocketLines(), line = sel === "" ? "" : lines[+sel] || "";
    box.innerHTML = this.certInner(K, bridge.pass(), name, line);
    return { name, line };
  }
  // drawn locally on a canvas; nothing leaves the reader's browser
  async certDownload() {
    const K = this.guide.CLOSING.cert, { name, line } = this.certUpdate(), pass = bridge.pass();
    try { await document.fonts.ready; } catch (e) {}
    const W = 1600, H = 1130, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"), pink = "#FF007D", ink = "#171313";
    x.fillStyle = "#f7f3ea"; x.fillRect(0, 0, W, H);
    const star = (cx, cy, r, rot, col) => { x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.42 : r, a = rot - Math.PI / 2 + i * Math.PI / 5; x.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } x.closePath(); x.fillStyle = col; x.fill(); };
    [[90, 100, 34, .2, "#FF5AA8"], [1500, 120, 22, -.3, "#FFB3D6"], [140, 1010, 18, .4, "#FFB3D6"], [1470, 990, 40, .1, "#FF8CC4"], [260, 70, 10, 0, pink], [1350, 70, 9, .5, pink], [1540, 860, 12, .2, pink], [70, 860, 9, -.2, pink]].forEach((s) => star(...s));
    x.strokeStyle = ink; x.lineWidth = 4; x.strokeRect(50, 50, W - 100, H - 100);
    x.strokeStyle = pink; x.lineWidth = 2; x.strokeRect(66, 66, W - 132, H - 132);
    x.fillStyle = ink; x.textBaseline = "alphabetic";
    x.font = '400 64px "Anton", sans-serif'; x.textAlign = "left"; x.fillText("OLD NEWS", 120, 175);
    x.font = '700 22px "DM Sans", sans-serif'; x.textAlign = "right"; x.fillText("ISSUE NO. 001 · EST. 2060", W - 120, 172);
    x.fillRect(120, 195, W - 240, 4);
    x.textAlign = "center"; x.fillStyle = pink; x.font = '400 78px "Anton", sans-serif'; x.fillText(K.title.toUpperCase(), W / 2, 315);
    x.fillStyle = ink; x.font = 'italic 400 34px Georgia, serif'; x.fillText(K.lead, W / 2, 400);
    x.font = '400 96px "Anton", sans-serif'; x.fillText((name || "—").toUpperCase(), W / 2, 510);
    x.fillRect(W / 2 - 360, 530, 720, 2);
    x.font = '400 32px Georgia, serif'; x.fillText(K.body, W / 2, 590);
    let y = 660;
    if (line) {
      x.fillStyle = pink; x.font = '700 20px "DM Sans", sans-serif'; x.fillText(K.from.toUpperCase(), W / 2, y); y += 50;
      x.fillStyle = ink; x.font = 'italic 400 34px Georgia, serif';
      const words = line.replace(/\s+/g, " ").split(" "), rows = []; let cur = "";
      for (const w of words) { const t = cur ? cur + " " + w : w; if (x.measureText(t).width > 1080 && cur) { rows.push(cur); cur = w; } else cur = t; }
      if (cur) rows.push(cur);
      rows.slice(0, 5).forEach((r, i) => { x.fillText(i === 4 && rows.length > 5 ? r + " …" : r, W / 2, y + i * 46); });
    }
    x.textAlign = "left"; x.fillStyle = pink; x.font = 'italic 400 44px Georgia, serif'; x.fillText(K.sign, 150, H - 150);
    x.fillStyle = ink; x.font = '700 18px "DM Sans", sans-serif'; x.fillText(K.role.toUpperCase(), 150, H - 115);
    x.save(); x.translate(W - 260, H - 175); x.rotate(-0.18); x.strokeStyle = pink; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 92, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 78, 0, Math.PI * 2); x.stroke(); x.fillStyle = pink; x.textAlign = "center"; x.font = '400 40px "Anton", sans-serif'; x.fillText("FILED", 0, 6); x.font = '700 18px "DM Sans", sans-serif'; x.fillText("2060", 0, 38); x.restore();
    if (pass && pass.photo) {
      await new Promise((res) => { const im = new Image(); im.onload = () => { x.save(); if (pass.look === "bw") x.filter = "grayscale(1)"; x.drawImage(im, W - 300, 380, 150, 188); x.restore(); x.strokeStyle = ink; x.lineWidth = 3; x.strokeRect(W - 300, 380, 150, 188); res(); }; im.onerror = res; im.src = pass.photo; });
    }
    const a = document.createElement("a"); a.download = `OLD NEWS certificate${name ? " - " + name.replace(/[^\p{L}\p{N} _.-]/gu, "") : ""}.png`;
    a.href = c.toDataURL("image/png"); document.body.append(a); a.click(); a.remove();
  }

  pageHead(kicker) {
    return `<header class="story__head"><p class="story__kicker">${esc(kicker)}</p><nav class="story__nav">
      <button type="button" class="story__back" data-nav="space">← Back to the space</button>
      <button type="button" class="story__back" data-nav="building">${this.scope ? esc(this.guide.OVERVIEW.title) : "Building overview"}</button>
      <button type="button" class="story__back" data-nav="city">Back to the city</button></nav></header>`;
  }

  interview(iv) {
    const known = iv.recognise ? this.met(iv.recognise) : false;
    const lines = (iv.openings ? iv.openings[known ? "met" : "new"] : iv.opening).map((o) => said(o)).join("");
    const qs = iv.questions.map((q, k) => `
      <li class="st-q"><button type="button" class="st-q__btn" data-q="${k}" aria-expanded="false"><span>${esc(q.q)}</span><i aria-hidden="true">+</i></button>
        <div class="st-q__a" hidden>
          ${q.a.map((t) => said(t, "gd-say gd-say--a")).join("")}
          ${q.metNote && known ? `<p class="gd-act gd-recall">${esc(q.metNote)}</p>` : ""}
          ${q.keep ? `<p class="gd-keep"><span>“${esc(q.keep)}”</span>${this.save(`“${q.keep}”`, "Keep this quote", q.keepBy || iv.byline)}</p>` : q.keepText ? `<p class="gd-keep"><span>${esc(q.keepText)}</span>${this.save(q.keepText, "Keep")}</p>` : this.save(`“${words(q.a).join(" ")}”`, "Keep in Pocket Notes", iv.byline)}
          ${q.links ? `<div class="gd-links">${q.links.map((l) => `<button type="button" class="gd-link" data-go="${l.loc}" data-close="1">${esc(l.label)} <span aria-hidden="true">→</span></button>`).join("")}</div>` : ""}
        </div></li>`).join("");
    return `${this.pageHead(iv.kicker)}
      <h1 class="story__title story__title--scene">${esc(iv.title)}</h1>
      <div class="st-iv">
        <div class="st-iv__photo">${this.img(iv.image, "gd-photo--portrait")}</div>
        <div class="st-iv__text">
          <p class="st-label">${esc(iv.character)} · ${esc(iv.age)}</p>
          ${paras(iv.setting, "st-setting")}
          ${iv.cast ? `<ul class="gd-cast">${iv.cast.map((c) => `<li><p class="gd-cast__name">${esc(c.name)} <small>${esc(c.age)}</small></p>${paras(c.text)}</li>`).join("")}</ul>` : ""}
          <div class="gd-opening"><span class="st-who">${esc(iv.who || "Resident")}</span>${lines}</div>
          <h2 class="st-h">What would you like to ask?</h2>
          <ol class="st-qs">${qs}</ol>
          <div class="gd-closing" hidden><span class="st-who">${esc(iv.who || "Resident")}</span>${iv.closing.map((t) => said(t)).join("")}
            ${iv.choices ? `<div class="gd-links gd-choices">${iv.choices.map((c, k) => `<button type="button" class="gd-link" ${c.nav ? `data-nav="${c.nav}"` : c.go ? `data-go="${c.go}" data-close="1"` : `data-choice="${k}"`}>${esc(c.label)}</button>`).join("")}</div>
              ${iv.choices.map((c, k) => c.reveal ? `<div class="gd-reveal" data-reveal="${k}" hidden>${c.reveal.map((o) => said(o)).join("")}</div>` : "").join("")}` : ""}
            <div class="gd-links">${(iv.choices ? [{ label: "Back to the city", nav: "city" }] : iv.closingLinks || [{ label: "Look around the building", nav: "building" }, { label: "Back to the city", nav: "city" }]).map((l) => `<button type="button" class="gd-link" data-nav="${l.nav}">${esc(l.label)} <span aria-hidden="true">→</span></button>`).join("")}</div></div>
        </div>
      </div>
      ${this.homeDesign()}`;
  }
  homeDesign() {
    const s = this.guide.SPACES.apartments; if (!s || !s.topics || this.scope) return "";
    return `<div class="gd-wide">${this.img("residence_home", "gd-photo--band")}
      <h2 class="st-h st-h--small">${esc(s.topicsTitle)}</h2>
      <ul class="st-xs">${s.topics.map((t, k) => `<li class="st-x"><button type="button" class="st-x__btn" data-x="${k}" aria-expanded="false"><span>${esc(t.title)}</span><i aria-hidden="true">+</i></button>
        <div class="st-x__a" hidden>${paras(t.text)}${this.save(`${t.title}: ${t.text.join(" ")}`)}</div></li>`).join("")}</ul></div>`;
  }

  health(H) {
    const D = H.diagram, byId = Object.fromEntries(D.nodes.map((n) => [n.id, n]));
    const lines = D.links.map(([a, b, kind]) => { const p = byId[a], q = byId[b]; return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="gd-ln${kind ? ` gd-ln--${kind}` : ""}"/>`; }).join("");
    const nodes = D.nodes.map((n) => `<button type="button" class="gd-node${n.optional ? " is-optional" : ""}${n.emergency ? " is-emergency" : ""}" data-node="${n.id}" style="left:${n.x}%;top:${(n.y / 60) * 100}%">${esc(n.label)}${n.sub ? `<small>${esc(n.sub)}</small>` : ""}</button>`).join("");
    const paths = H.example.paths.map((p) => `<button type="button" class="gd-path" data-path="${p.id}">${esc(p.label)}</button>`).join("");
    const secs = H.sections.map((s, k) => `
      <li class="st-x"><button type="button" class="st-x__btn" data-x="${k}" aria-expanded="false"><span><em>${esc(s.key)} /</em> ${esc(s.title)}</span><i aria-hidden="true">+</i></button>
        <div class="st-x__a" hidden><p class="gd-sec-sub">${esc(s.sub)}</p>${s.image ? this.img(s.image, "gd-photo--inline") : ""}${paras(s.text)}${this.save(`${s.title}: ${s.sub}`)}</div></li>`).join("");
    return `${this.pageHead(H.kicker)}
      <h1 class="story__title story__title--scene">${esc(H.title)}</h1>
      <div class="gd-health-top">${this.img(H.image, "gd-photo--wide")}<div>${paras(H.intro, "st-intro")}</div></div>
      <section class="gd-diagram-wrap">
        <h2 class="st-h st-h--small">The system, at a glance</h2>
        <p class="gd-note">Click a point to see what it does. HOME DOT is one optional way in — never the only one. Emergencies have their own direct line.</p>
        <div class="gd-diagram"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}</div>
        <div class="gd-node-info" hidden></div>
        <p class="gd-legend"><i class="l1"></i>direct · <i class="l2"></i>optional · <i class="l3"></i>emergency</p>
      </section>
      <section class="gd-example">
        <h2 class="st-h st-h--small">${esc(H.example.title)}</h2>
        ${paras(H.example.scenario, "st-setting")}
        <div class="gd-paths">${paths}</div>
        <div class="gd-steps" hidden></div>
        <p class="gd-note">${esc(H.example.note)}</p>
      </section>
      <h2 class="st-h st-h--small">How it fits together</h2>
      <ul class="st-xs">${secs}</ul>
      ${(H.keep || []).map((k) => `<p class="gd-keep"><span>${esc(k)}</span>${this.save(k, "Keep")}</p>`).join("")}`;
  }
  showPath(id, step = 0) {
    const p = this.guide.HEALTH.example.paths.find((x) => x.id === id), box = this.page.querySelector(".gd-steps");
    this.page.querySelectorAll(".gd-path").forEach((b) => b.classList.toggle("is-on", b.dataset.path === id));
    const st = p.steps[step];
    box.innerHTML = `
      <ol class="gd-dots">${p.steps.map((s, k) => `<li><button type="button" class="${k === step ? "is-on" : ""}" data-step="${k}" data-pathid="${id}">${k + 1}</button></li>`).join("")}</ol>
      <div class="gd-step">
        <p class="gd-step__who">Step ${step + 1} — ${esc(st.who)}</p>
        ${st.say ? `<p class="gd-say">“${esc(st.say)}”</p>` : ""}
        <p>${esc(st.text)}</p>
        ${st.image ? this.img(st.image, "gd-photo--inline") : ""}
        <div class="gd-step__nav">
          ${step > 0 ? `<button type="button" class="gd-link" data-step="${step - 1}" data-pathid="${id}">← Previous</button>` : ""}
          ${step < p.steps.length - 1 ? `<button type="button" class="gd-link" data-step="${step + 1}" data-pathid="${id}">Next step →</button>` : `<span class="gd-note">The same network, whichever way in.</span>`}
        </div>
      </div>`;
    box.hidden = false;
  }

  // ---- navigation
  goBuilding() {
    if (this.scope) { this.ui.goLocation(this.scope.root, true); return; }
    const p = this.places[this.place]; if (!p) return;
    this.director.stack = [{ state: "overview", ctx: {} }, { state: "focus", ctx: { place: p.id, view: p.views.focus } }];
    if (p.kind === "building") this.director.go("cutaway", { place: p.id, view: p.views.cutaway }, { push: false });
    else this.director.go("focus", { place: p.id, view: p.views.focus }, { push: false });
  }
  goPlace() {   // out of a scoped guide (Global Kitchen) to its building's overview
    const p = this.places[this.place]; if (!p) return;
    this.director.stack = [{ state: "overview", ctx: {} }, { state: "focus", ctx: { place: p.id, view: p.views.focus } }];
    if (p.kind === "building") this.director.go("cutaway", { place: p.id, view: p.views.cutaway }, { push: false });
    else this.director.go("focus", { place: p.id, view: p.views.focus }, { push: false });
  }
  goCity() { this.director.stack = []; this.director.go("overview", {}, { push: false }); }

  onClick(e) {
    const t = e.target;
    if (t.closest("[data-mnext]")) { this.momentNext(); return; }
    const mc = t.closest("[data-mchoice]");
    if (mc) { if (mc.dataset.mchoice === "finish") this.openEnding("closing"); else this.closePage(); return; }
    const ca = t.closest("[data-cact]");
    if (ca) {
      const a = ca.dataset.cact;
      if (a === "city") { this.closePage(); this.goCity(); }
      else if (a === "notes") this.page.querySelector("#gd-report").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      else if (a === "pocket") bridge.openPocket();
      else if (a === "report") this.page.querySelector("#gd-report").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      else if (a === "cert") { const slot = this.page.querySelector(".gd-cert-slot"); if (slot.hidden) { slot.innerHTML = this.certSection(this.guide.CLOSING.cert, bridge.pass()); slot.hidden = false; } else slot.hidden = true; }
      else if (a === "cover") bridge.toCover();
      return;
    }
    if (t.closest("[data-cert-dl]")) { this.certDownload(); return; }
    const ri = t.closest("[data-rep-item]");
    if (ri) { const k = ri.dataset.repItem, st = this.repState(), h = new Set(st.hide || []); h.has(k) ? h.delete(k) : h.add(k); this.repState({ hide: [...h] }); ri.classList.toggle("is-off", h.has(k)); return; }
    const rp = t.closest("[data-rep-pick]");
    if (rp) { const k = rp.dataset.repPick, st = this.repState(), ps = new Set(st.picks || []); ps.has(k) ? ps.delete(k) : ps.add(k); this.repState({ picks: [...ps] }); this.repRefresh(); return; }
    if (t.closest("[data-rep-more]")) { const st = this.repState(); this.repState({ picking: !st.picking }); this.repRefresh(); return; }
    if (t.closest("[data-rep-keep]")) {
      const box = this.page.querySelector("[data-rep-older]"), txt = box.value.trim(); if (!txt) { box.focus(); return; }
      bridge.keep(`${this.guide.CLOSING.report.dear}\n${txt}`); this.repState({ older: txt, olderKept: true });
      const b = t.closest("[data-rep-keep]"); b.textContent = "In your Pocket Notes"; b.disabled = true; return;
    }
    if (t.closest("[data-night]")) {
      const night = (this.narrative.config.chapters || []).find((c) => c.time === "night");
      if (night) this.narrative.go(night.id); return;
    }
    const ch = t.closest("[data-choice]");
    if (ch) { const r = this.page.querySelector(`[data-reveal="${ch.dataset.choice}"]`); if (r) r.hidden = false; ch.disabled = true; ch.classList.add("is-on"); return; }
    const opt = t.closest("[data-learn]");
    if (opt) { const on = opt.getAttribute("aria-pressed") !== "true"; opt.setAttribute("aria-pressed", String(on)); opt.classList.toggle("is-on", on);
      const a = this.panel.querySelector(`[data-learn-a="${opt.dataset.learn}"]`); if (a) a.hidden = !on; return; }
    const wr = t.closest("[data-write]");
    if (wr) { const box = wr.parentNode.querySelector("textarea"), txt = box && box.value.trim(); if (!txt) { box && box.focus(); return; }
      const o = this.guide.OVERVIEW.learn.options[+wr.dataset.write]; bridge.keep(`${o.write} ${txt}\n— ${this.guide.OVERVIEW.title}`); wr.textContent = "In your Pocket Notes"; wr.disabled = true; box.disabled = true; return; }
    const save = t.closest("[data-save]");
    if (save) { bridge.keep(`${save.dataset.save}\n— ${save.dataset.by || this.guide.OVERVIEW.title}`); save.textContent = "In your Pocket Notes"; save.disabled = true; return; }
    const nav = t.closest("[data-nav]");
    if (nav) {
      const to = nav.dataset.nav;
      if (!this.page.hidden) this.closePage();
      if (to === "building") this.goBuilding(); else if (to === "place") this.goPlace(); else if (to === "city") this.goCity();
      return;
    }
    const go = t.closest("[data-go]");
    if (go) {
      if (go.dataset.close || !this.page.hidden) this.closePage();
      const id = go.dataset.go, inside = this.scope && this.scope.locations.includes(id) && this.director.state === "location";
      this.ui.goLocation(id, !inside); return;   // within a scoped guide each area is a step Back can undo
    }
    const open = t.closest("[data-open]"); if (open) { this.openPage(open.dataset.open); return; }
    const enter = t.closest("[data-enter]"); if (enter) { this.ui.enter(enter.dataset.enter); return; }
    const topic = t.closest("[data-topic]");
    if (topic) { const o = topic.getAttribute("aria-expanded") !== "true"; topic.setAttribute("aria-expanded", String(o)); topic.nextElementSibling.hidden = !o; topic.parentElement.classList.toggle("is-open", o); return; }
    const q = t.closest("[data-q]");
    if (q) {
      const o = q.getAttribute("aria-expanded") !== "true", k = +q.dataset.q, iv = this.guide.INTERVIEW;
      q.setAttribute("aria-expanded", String(o)); q.nextElementSibling.hidden = !o; q.parentElement.classList.toggle("is-open", o);
      if (o && !this.asked.has(k)) { this.asked.add(k); bridge.record({ type: "choice", place: `${this.guide.OVERVIEW.title} — ${iv.title}`, placeId: this.place, text: `Asked: ${iv.questions[k].q}` }); }
      const cl = this.page.querySelector(".gd-closing"); if (cl && this.asked.size >= 2) cl.hidden = false;   // she says so herself; nothing ends
      return;
    }
    const x = t.closest("[data-x]");
    if (x) { const o = x.getAttribute("aria-expanded") !== "true"; x.setAttribute("aria-expanded", String(o)); x.nextElementSibling.hidden = !o; x.parentElement.classList.toggle("is-open", o); return; }
    const node = t.closest("[data-node]");
    if (node) {
      const n = this.guide.HEALTH.diagram.nodes.find((m) => m.id === node.dataset.node), info = this.page.querySelector(".gd-node-info");
      this.page.querySelectorAll(".gd-node").forEach((b) => b.classList.toggle("is-on", b === node));
      info.innerHTML = `<p class="gd-step__who">${esc(n.label)}${n.sub ? ` · ${esc(n.sub)}` : ""}</p><p>${esc(n.text)}</p>`; info.hidden = false; return;
    }
    const path = t.closest("[data-path]"); if (path) { this.showPath(path.dataset.path, 0); return; }
    const step = t.closest("[data-step]"); if (step) { this.showPath(step.dataset.pathid, +step.dataset.step); return; }
  }
}
