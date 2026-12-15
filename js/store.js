/* Local-only storage for the reporter: identity and notebook live in this browser and nowhere else.
   Every call is wrapped: private modes or blocked storage simply mean nothing is remembered. */
(function (NS) {
  var KEY_ID = "oldnews.identity.v1", KEY_NB = "oldnews.notebook.v1",
      KEY_POCKET = "oldnews.pocket.v1", KEY_REC = "oldnews.records.v1";

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function drop(key) { try { localStorage.removeItem(key); } catch (e) {} }

  var listeners = [];
  function emit(what) { listeners.forEach(function (fn) { fn(what); }); }

  NS.store = {
    // identity: { name, photo (dataURL of the untreated portrait), look, issued, issuedAt }
    identity: function () { return read(KEY_ID, { name: "", photo: "", look: "bw", issued: false }); },
    saveIdentity: function (id) { var ok = write(KEY_ID, id); emit("identity"); return ok; },
    forgetIdentity: function () {
      var id = this.identity();
      id.name = ""; id.photo = ""; id.look = "bw";
      write(KEY_ID, id); emit("identity");
    },

    // notebook entries: { id, kind: interview|quote|observation|reflection, text, who, where, at }
    notebook: function () { return read(KEY_NB, []); },
    addNote: function (entry) {
      var list = this.notebook();
      entry.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      entry.at = entry.at || new Date().toISOString();
      list.unshift(entry);
      write(KEY_NB, list); emit("notebook");
      return entry;
    },
    removeNote: function (id) {
      write(KEY_NB, this.notebook().filter(function (e) { return e.id !== id; })); emit("notebook");
    },

    /* Pocket Notes: one free, blank page of text. Older notebook entries are folded into it once. */
    pocket: function () {
      var t = read(KEY_POCKET, null);
      if (t === null) {
        var old = read(KEY_NB, []);
        t = old.length ? old.slice().reverse().map(function (e) { return e.text; }).join("\n\n") : "";
        write(KEY_POCKET, t);
        if (old.length) drop(KEY_NB);
      }
      return t;
    },
    savePocket: function (text) { return write(KEY_POCKET, text); },
    // a line the reader chose to keep (from a place in the city): added to the end of Pocket Notes
    keepInPocket: function (text) {
      var cur = this.pocket(), ok = write(KEY_POCKET, (cur ? cur.replace(/\s+$/, "") + "\n\n" : "") + text);
      emit("pocket"); return ok;
    },

    /* Field Records: what actually happened — places visited, choices, first assumptions, answers.
       { type: visit|choice|assumption|response, place, placeId, text, at } */
    records: function () { return read(KEY_REC, []); },
    record: function (entry) {
      var list = this.records();
      entry.at = entry.at || new Date().toISOString();
      list.push(entry);
      write(KEY_REC, list); emit("records");
      return entry;
    },

    resetAll: function () { [KEY_ID, KEY_NB, KEY_POCKET, KEY_REC].forEach(drop); emit("identity"); emit("notebook"); emit("records"); emit("pocket"); },
    on: function (fn) { listeners.push(fn); }
  };
})(window.OLDNEWS);
