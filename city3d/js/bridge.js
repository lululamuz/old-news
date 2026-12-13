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
  identity() { if (embedded) { try { return window.parent.OLDNEWS.store.identity(); } catch (e) {} } return null; }
};
