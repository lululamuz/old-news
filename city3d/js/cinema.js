/* Cinematic encounters — an interactive film inside the magazine (config: NS.config.films).
   A film is a list of parts; each part ends on its own final frame, held, with a moment beneath it:
   a choice (kept in Field Records, no scores, every option goes on to the same next part), a single action,
   or the end. Two <video> elements take turns so the next part is already loading while this one plays.
   Captions: "forced" lines always show (they carry the story where the footage is silent); dialogue captions
   show when CC is on. Controls: pause, mute, CC, skip. The Pocket Bar stays on top and reachable.
   Reusable for later characters: add a film to the config and call NS.cinema.play(id). */
(function (NS) {
  var KEY = "oldnews.films.v1", KEY_CC = "oldnews.captions.v1", KEY_MUTE = "oldnews.mute.v1";
  var root, frame, vids, caps, ask, askQ, askOpts, startBtn, bar, partLbl, btn = {};
  var film = null, filmId = null, part = -1, cur = 0, opts = {}, raf = 0, cues = { forced: [], captions: [] };
  var cache = {};

  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function stateOf(id) { return read()[id] || {}; }
  function save(id, patch) { var s = read(); s[id] = Object.assign({}, s[id] || {}, patch); write(s); }
  function ccOn() { try { return localStorage.getItem(KEY_CC) !== "off"; } catch (e) { return true; } }
  function muted() { try { return localStorage.getItem(KEY_MUTE) === "on"; } catch (e) { return false; } }
  function small() { return window.innerWidth < 1100 || (navigator.connection && navigator.connection.saveData); }
  function srcOf(p) { return small() && p.srcSmall ? p.srcSmall : p.src; }

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function build() {
    root = el("section", "cine"); root.id = "cine"; root.hidden = true;
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "false"); root.setAttribute("aria-label", "Film");
    var box = el("div", "cine__box");
    frame = el("div", "cine__frame");
    vids = [0, 1].map(function () {
      var v = el("video", "cine__video"); v.playsInline = true; v.preload = "auto"; v.setAttribute("playsinline", "");
      v.addEventListener("ended", onEnded); v.addEventListener("play", syncBtns); v.addEventListener("pause", syncBtns);
      frame.appendChild(v); return v;
    });
    caps = el("p", "cine__caps"); caps.setAttribute("aria-live", "polite");
    startBtn = el("button", "cine__start", '<span aria-hidden="true">▶</span> Play'); startBtn.type = "button"; startBtn.hidden = true;
    startBtn.addEventListener("click", function () { startBtn.hidden = true; playCur(); });
    frame.appendChild(caps); frame.appendChild(startBtn);
    // the moment between parts: kept apart from the captions, under the frame
    ask = el("div", "cine__ask"); ask.hidden = true;
    askQ = el("p", "cine__q"); askOpts = el("div", "cine__opts");
    ask.appendChild(askQ); ask.appendChild(askOpts);
    bar = el("div", "cine__bar");
    var title = el("span", "cine__title"); partLbl = el("span", "cine__part");
    [["pause", "Pause"], ["mute", "Mute"], ["cc", "CC"], ["skip", "Skip"], ["close", "Close"]].forEach(function (b) {
      var x = el("button", "cine__btn cine__btn--" + b[0], b[1]); x.type = "button"; btn[b[0]] = x;
    });
    btn.pause.addEventListener("click", function () { var v = vids[cur]; if (v.paused) playCur(); else v.pause(); });
    btn.mute.addEventListener("click", function () { try { localStorage.setItem(KEY_MUTE, muted() ? "off" : "on"); } catch (e) {} vids.forEach(function (v) { v.muted = muted(); }); syncBtns(); });
    btn.cc.addEventListener("click", function () { try { localStorage.setItem(KEY_CC, ccOn() ? "off" : "on"); } catch (e) {} syncBtns(); drawCaps(); });
    btn.skip.addEventListener("click", skip);
    btn.close.addEventListener("click", function () { finish(true); });
    bar.appendChild(title); bar.appendChild(partLbl);
    var sp = el("span", "cine__sp"); bar.appendChild(sp);
    ["pause", "mute", "cc", "skip", "close"].forEach(function (k) { bar.appendChild(btn[k]); });
    box.appendChild(frame); box.appendChild(ask); box.appendChild(bar);
    root.appendChild(box);
    document.body.appendChild(root);
    root.addEventListener("keydown", function (e) {
      if (e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
      if (e.key === " ") { e.preventDefault(); btn.pause.click(); }
      else if (e.key === "m" || e.key === "M") btn.mute.click();
      else if (e.key === "c" || e.key === "C") btn.cc.click();
    });
    root._title = title;
  }

  function syncBtns() {
    var v = vids[cur];
    btn.pause.textContent = v && !v.paused ? "Pause" : "Play";
    btn.mute.textContent = muted() ? "Unmute" : "Mute";
    btn.mute.setAttribute("aria-pressed", String(muted()));
    btn.cc.setAttribute("aria-pressed", String(ccOn()));
    btn.cc.classList.toggle("is-off", !ccOn());
  }

  /* --- WebVTT, read once per file */
  function ts(t) { var p = t.trim().split(":").map(parseFloat); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }
  function loadVtt(url) {
    if (!url) return Promise.resolve([]);
    if (cache[url]) return cache[url];
    cache[url] = fetch(url).then(function (r) { return r.ok ? r.text() : ""; }).then(function (txt) {
      var out = [];
      txt.replace(/\r/g, "").split(/\n\n+/).forEach(function (blk) {
        var lines = blk.split("\n"), i = lines.findIndex(function (l) { return l.indexOf("-->") > -1; });
        if (i < 0) return;
        var m = lines[i].split("-->");
        out.push({ start: ts(m[0]), end: ts(m[1].trim().split(" ")[0]), text: lines.slice(i + 1).join("\n") });
      });
      return out;
    }).catch(function () { return []; });
    return cache[url];
  }

  function drawCaps() {
    var v = vids[cur], t = v ? v.currentTime : 0, lines = [];
    cues.forced.forEach(function (c) { if (t >= c.start && t < c.end) lines.push(c.text); });
    if (ccOn()) cues.captions.forEach(function (c) { if (t >= c.start && t < c.end) lines.push(c.text); });
    var html = lines.map(function (l) { return "<span>" + l.replace(/[<&]/g, function (ch) { return ch === "<" ? "&lt;" : "&amp;"; }).replace(/\n/g, "<br>") + "</span>"; }).join("");
    if (caps.innerHTML !== html) caps.innerHTML = html;
  }
  function tick() { drawCaps(); raf = requestAnimationFrame(tick); }

  /* --- parts */
  function loadInto(v, p) {
    if (v.dataset.src === srcOf(p)) return;
    v.dataset.src = srcOf(p); v.src = srcOf(p); v.poster = p.poster || ""; v.muted = muted(); v.load();
  }
  function startPart(i) {
    part = i;
    var p = film.parts[i], v = vids[cur], other = vids[1 - cur];
    ask.hidden = true; askOpts.innerHTML = ""; root.classList.remove("is-asking");
    loadInto(v, p);
    v.classList.add("is-on"); other.classList.remove("is-on");
    partLbl.textContent = (i + 1) + " / " + film.parts.length;
    cues = { forced: [], captions: [] };
    Promise.all([loadVtt(p.forced), loadVtt(p.captions)]).then(function (r) { if (part === i) cues = { forced: r[0], captions: r[1] }; });
    // the next part loads while this one plays
    var nx = film.parts[i + 1]; if (nx) loadInto(other, nx);
    playCur();
  }
  function playCur() {
    var v = vids[cur];
    v.muted = muted();
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () { startBtn.hidden = false; startBtn.focus({ preventScroll: true }); });
    syncBtns();
  }
  function skip() {
    var v = vids[cur];
    if (!ask.hidden) return;
    if (isFinite(v.duration) && v.duration > 0) { v.pause(); v.currentTime = Math.max(0, v.duration - 0.04); onEnded(); }
    else onEnded();
  }
  // the last frame stays; the moment appears beneath it
  function onEnded(e) {
    if (e && e.target !== vids[cur]) return;
    if (!ask.hidden) return;
    var p = film.parts[part], then = p.then || { type: "end" };
    caps.innerHTML = "";
    if (then.type === "end") { finish(false); return; }
    askQ.textContent = then.type === "choice" ? "“" + then.prompt + "”" : "";
    askQ.hidden = then.type !== "choice";
    askOpts.innerHTML = "";
    var list = then.type === "choice" ? then.options : [then.label];
    list.forEach(function (label, k) {
      var b = el("button", "cine__opt" + (then.type === "action" ? " cine__opt--go" : "")); b.type = "button"; b.textContent = label;
      b.addEventListener("click", function () { choose(then, k, label); });
      askOpts.appendChild(b);
    });
    ask.hidden = false; root.classList.add("is-asking");
    var first = askOpts.querySelector("button"); if (first) first.focus({ preventScroll: true });
  }
  function choose(then, k, label) {
    if (then.type === "choice") {
      var ch = {}; ch[then.id] = label;
      save(filmId, { choices: Object.assign({}, stateOf(filmId).choices || {}, ch) });
      if (NS.store) NS.store.record({ type: "response", place: film.title, placeId: filmId, text: "“" + then.prompt + "” — " + label });
    }
    cur = 1 - cur;
    startPart(part + 1);
  }

  function finish(closed) {
    cancelAnimationFrame(raf);
    vids.forEach(function (v) { v.pause(); });
    var first = !stateOf(filmId).done, id = filmId, f = film, o = opts;
    if (!closed || o.replay) {
      if (!closed) save(id, { done: true, at: new Date().toISOString() });
      if (!closed && first && NS.store) NS.store.record({ type: "film", film: id, place: f.title, placeId: id, text: "Watched " + f.title });
    }
    root.classList.add("is-leaving");
    setTimeout(function () {
      root.hidden = true; root.classList.remove("is-leaving", "is-asking");
      document.body.classList.remove("is-cine");
      vids.forEach(function (v) { v.removeAttribute("src"); v.dataset.src = ""; v.load(); v.classList.remove("is-on"); });
      film = null; filmId = null;
      if (!closed && o.onEnd) o.onEnd();
    }, NS.media.reducedMotion.matches ? 0 : 700);
  }

  function play(id, options) {
    var f = NS.config.films && NS.config.films[id];
    if (!f) return false;
    if (!root) build();
    film = f; filmId = id; opts = options || {}; cur = 0;
    root._title.textContent = f.title;
    root.style.setProperty("--cine-aspect", f.aspect || 16 / 9);
    btn.close.hidden = !opts.replay;       // a first viewing goes on into the city; a replay can be closed
    root.hidden = false; root.classList.remove("is-leaving");
    document.body.classList.add("is-cine");
    startPart(0);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    root.focus && root.setAttribute("tabindex", "-1");
    return true;
  }
  // warm the first part while the GO page is still on screen
  function prime(id) {
    var f = NS.config.films && NS.config.films[id]; if (!f) return;
    if (!root) build();
    if (!film) loadInto(vids[0], f.parts[0]);
  }
  function active() { return !!film; }
  function done(id) { return !!stateOf(id).done; }
  // the film a first visit to the city should open with, if not yet seen
  function arrivalFilm() {
    var fs = NS.config.films || {};
    for (var id in fs) if (fs[id].onArrival && !done(id)) return id;
    return null;
  }

  NS.cinema = { play: play, prime: prime, active: active, done: done, arrivalFilm: arrivalFilm, state: stateOf };
})(window.OLDNEWS);
