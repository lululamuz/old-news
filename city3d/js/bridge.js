// The city inside the magazine: talks to the page that holds it (Field Records, the Pocket Bar, cinematic moments).
// Standalone, it writes Field Records to the same local storage the magazine reads.
const embedded = (() => { try { return window.parent !== window && !!window.parent.OLDNEWS; } catch (e) { return false; } })();

export const bridge = {
  embedded,
  record(entry) {
    entry.at = entry.at || new Date().toISOString();
    if (embedded) { try { window.parent.OLDNEWS.store.record(entry); return; } catch (e) {} }
    try {
      const k = "oldnews.records.v1", list = JSON.parse(localStorage.getItem(k) || "[]");
      list.push(entry); localStorage.setItem(k, JSON.stringify(list));
    } catch (e) {}
  },
  // during an encounter the magazine hides its docked pass, like any cinematic moment
  cinematic(on) { if (embedded) { try { window.parent.OLDNEWS.journey.setCinematic("city", !!on); } catch (e) {} } },
  identity() { if (embedded) { try { return window.parent.OLDNEWS.store.identity(); } catch (e) {} } return null; },
  // films are played by the magazine (its cinema sits over the city); the magazine then sends "arrive"
  playFilm(id) {
    if (!embedded) {   // on its own, the city carries the same player (js/standalone-films.js)
      try {
        const L = window.OLDNEWS, f = L && L.config.films[id]; if (!f || !L.cinema) return false;
        return L.cinema.play(id, { onEnd: () => window.postMessage({ oldnews: "arrive", location: f.arrival.location, completes: f.arrival.completes || [] }, "*") });
      } catch (e) { return false; }
    }
    try {
      const P = window.parent.OLDNEWS, f = P.config.films && P.config.films[id]; if (!f) return false;
      return P.cinema.play(id, { onEnd: () => P.city3d && P.city3d.arrive(f.arrival) });
    } catch (e) { return false; }
  },
  filmActive() { try { return (embedded ? window.parent.OLDNEWS : window.OLDNEWS).cinema.active(); } catch (e) {} return false; },
  filmDone(id) { try { return (embedded ? window.parent.OLDNEWS : window.OLDNEWS).cinema.done(id); } catch (e) {} return false; },
  // keep a line in the reader's Pocket Notes (the magazine's notebook; standalone: the same local storage)
  keep(text) {
    if (embedded) { try { return window.parent.OLDNEWS.store.keepInPocket(text); } catch (e) {} }
    try { const k = "oldnews.pocket.v1", cur = localStorage.getItem(k) || ""; localStorage.setItem(k, (cur ? cur.trimEnd() + "\n\n" : "") + text); return true; } catch (e) { return false; }
  },
  // the reader's own saved material, for the closing field notes (read only)
  pocketText() {
    if (embedded) { try { return window.parent.OLDNEWS.store.pocket() || ""; } catch (e) {} }
    try { return localStorage.getItem("oldnews.pocket.v1") || ""; } catch (e) { return ""; }
  },
  records() {
    if (embedded) { try { return window.parent.OLDNEWS.store.records() || []; } catch (e) {} }
    try { return JSON.parse(localStorage.getItem("oldnews.records.v1") || "[]"); } catch (e) { return []; }
  },
  pass() {
    const id = this.identity(); if (id) return id;
    try { return JSON.parse(localStorage.getItem("oldnews.identity.v1") || "null"); } catch (e) { return null; }
  },
  openPocket() { if (embedded) { try { window.parent.OLDNEWS.pocket.open(); return true; } catch (e) {} } return false; },
  toCover() {
    if (!embedded) return false;
    try { const c = window.parent.document.getElementById("cover"); if (c) { c.scrollIntoView({ behavior: "smooth" }); return true; } } catch (e) {}
    return false;
  },
  ready() { if (embedded) { try { window.parent.postMessage({ oldnews: "ready" }, "*"); } catch (e) {} } }
};
