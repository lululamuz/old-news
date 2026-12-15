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
    if (!embedded) return false;
    try {
      const P = window.parent.OLDNEWS, f = P.config.films && P.config.films[id]; if (!f) return false;
      return P.cinema.play(id, { onEnd: () => P.city3d && P.city3d.arrive(f.arrival) });
    } catch (e) { return false; }
  },
  filmActive() { if (embedded) { try { return window.parent.OLDNEWS.cinema.active(); } catch (e) {} } return false; },
  filmDone(id) { if (embedded) { try { return window.parent.OLDNEWS.cinema.done(id); } catch (e) {} } return false; },
  // keep a line in the reader's Pocket Notes (the magazine's notebook; standalone: the same local storage)
  keep(text) {
    if (embedded) { try { return window.parent.OLDNEWS.store.keepInPocket(text); } catch (e) {} }
    try { const k = "oldnews.pocket.v1", cur = localStorage.getItem(k) || ""; localStorage.setItem(k, (cur ? cur.trimEnd() + "\n\n" : "") + text); return true; } catch (e) { return false; }
  },
  ready() { if (embedded) { try { window.parent.postMessage({ oldnews: "ready" }, "*"); } catch (e) {} } }
};
