// The semi-linear day: chapters from config.chapters, advanced by the story (finished encounters), never by a clock.
// Progress lives in this browser (localStorage) so a reader can leave and come back.
const KEY = "oldnews.city.v1";

export class Narrative extends EventTarget {
  constructor(config) {
    super();
    this.config = config;
    this.byId = Object.fromEntries(config.chapters.map((c) => [c.id, c]));
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    this.state = saved && this.byId[saved.chapter] ? saved : { chapter: config.chapters[0].id, done: {}, offered: false };
    if ((this.chapter.advance || {}).when === "manual") this.state.offered = true;
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) {} }
  get chapter() { return this.byId[this.state.chapter]; }
  get time() { return this.chapter.time; }

  // is this encounter on offer right now?
  available(encId) {
    const c = this.chapter;
    return !!encId && ((c.open || []).includes(encId) || (c.start && c.start.encounter === encId));
  }
  done(encId) { return !!this.state.done[encId]; }
  // destinations the reader has looked into (the daytime light moves on with them); returns true the first time
  seen(key) {
    const list = this.state.seen || (this.state.seen = []);
    if (!key || list.includes(key)) return false;
    list.push(key); this.save(); return true;
  }
  seenCount(of) { return (this.state.seen || []).filter((k) => !of || of.includes(k)).length; }

  complete(encId) {
    this.state.done[encId] = true; this.save();
    this.check();
  }
  // should the chapter move on?
  check() {
    const a = this.chapter.advance; if (!a) return;
    let ok = false;
    if (a.when === "encounter") ok = this.done(a.id);
    else if (a.when === "encounters") ok = (a.of || []).filter((id) => this.done(id)).length >= (a.count || 1);
    else if (a.when === "manual") ok = true;
    if (!ok || !a.next && a.mode !== "offer") return;
    if (a.mode === "auto") setTimeout(() => this.go(a.next), 1200);
    else { this.state.offered = true; this.save(); this.dispatchEvent(new CustomEvent("offer", { detail: { label: a.offer, next: a.next } })); }
  }
  offer() { const a = this.chapter.advance; return this.state.offered && a ? { label: a.offer, next: a.next } : null; }

  go(id) {
    if (!id) { this.dispatchEvent(new CustomEvent("end")); return; }
    const prev = this.chapter;
    this.state.chapter = id; this.state.offered = false; this.save();
    this.dispatchEvent(new CustomEvent("chapter", { detail: { chapter: this.chapter, prev } }));
    if ((this.chapter.advance || {}).when === "manual") setTimeout(() => this.check(), 0);   // an offer that needs nothing done first
  }
  restart() {
    this.state = { chapter: this.config.chapters[0].id, done: {}, offered: false }; this.save();
    this.dispatchEvent(new CustomEvent("chapter", { detail: { chapter: this.chapter, prev: null, restart: true } }));
  }
}
