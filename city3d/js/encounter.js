// A reusable video encounter: configurable source, fullscreen playback, subtitles, pauses at set timestamps with
// dialogue choices, every choice recorded, the same video resuming afterwards (optionally after an alternative
// response clip), and a return to the spatial view the viewer came from.
// Without footage (src: null) a timed placeholder stands in and behaves exactly like a <video>.

class PlaceholderMedia extends EventTarget {
  constructor(canvas, enc) {
    super();
    this.canvas = canvas; this.enc = enc; this.duration = enc.duration || 40;
    this.currentTime = 0; this.paused = true; this._last = 0; this._raf = 0;
    this.draw();
  }
  play() { if (!this.paused) return Promise.resolve(); this.paused = false; this._last = performance.now(); this._tick(); this.dispatchEvent(new Event("play")); return Promise.resolve(); }
  pause() { this.paused = true; cancelAnimationFrame(this._raf); this.dispatchEvent(new Event("pause")); }
  _tick() {
    this._raf = requestAnimationFrame(() => {
      if (this.paused) return;
      const now = performance.now();
      this.currentTime = Math.min(this.duration, this.currentTime + (now - this._last) / 1000); this._last = now;
      this.draw(); this.dispatchEvent(new Event("timeupdate"));
      if (this.currentTime >= this.duration) { this.paused = true; this.dispatchEvent(new Event("ended")); return; }
      this._tick();
    });
  }
  draw() {
    const c = this.canvas, x = c.getContext("2d"), W = c.width, H = c.height, t = this.currentTime;
    x.fillStyle = "#1a1613"; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.7); g.addColorStop(0, "rgba(120,90,60,.28)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // a slow film-leader sweep
    x.strokeStyle = "rgba(243,230,212,.18)"; x.lineWidth = 3;
    x.beginPath(); x.arc(W / 2, H / 2, 170, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, 170, -Math.PI / 2, -Math.PI / 2 + (t % 1) * Math.PI * 2); x.closePath(); x.fillStyle = "rgba(243,230,212,.06)"; x.fill();
    x.fillStyle = "#f3e6d4"; x.textAlign = "center";
    x.font = "600 22px 'DM Sans', sans-serif"; x.globalAlpha = 0.65; x.fillText("ENCOUNTER · " + (this.enc.place || "").toUpperCase(), W / 2, H / 2 - 70);
    x.globalAlpha = 1; x.font = "400 76px Anton, Impact, sans-serif"; x.fillText(this.enc.title || "", W / 2, H / 2 + 20);
    x.globalAlpha = 0.6; x.font = "500 20px 'DM Sans', sans-serif"; x.fillText("Placeholder — the footage for this encounter replaces this frame.", W / 2, H / 2 + 70);
    x.globalAlpha = 1;
    const p = t / this.duration; x.fillStyle = "rgba(243,230,212,.2)"; x.fillRect(80, H - 60, W - 160, 3); x.fillStyle = "#f3e6d4"; x.fillRect(80, H - 60, (W - 160) * p, 3);
    x.font = "500 18px 'DM Sans', sans-serif"; x.textAlign = "left"; x.fillText(fmt(t) + " / " + fmt(this.duration), 80, H - 76);
  }
  destroy() { this.pause(); }
}

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export class EncounterPlayer extends EventTarget {
  constructor(root, config, bridge) {
    super();
    Object.assign(this, { root, config, bridge });
    this.el = {
      video: root.querySelector(".enc__video"), clip: root.querySelector(".enc__clip"), canvas: root.querySelector(".enc__placeholder"),
      subs: root.querySelector(".enc__subs"), choices: root.querySelector(".enc__choices"), prompt: root.querySelector(".enc__prompt"),
      options: root.querySelector(".enc__options"), time: root.querySelector(".enc__time"), pause: root.querySelector("[data-enc='pause']"),
      end: root.querySelector(".enc__end")
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-enc]"); if (!b) return;
      const act = b.dataset.enc;
      if (act === "close") this.close();
      if (act === "pause") this.togglePause();
      if (act === "fullscreen") this.fullscreen();
      if (act === "choose") this.choose(b.dataset.stop, b.dataset.choice);
    });
    document.addEventListener("keydown", (e) => {
      if (this.root.hidden) return;
      if (e.key === "Escape" && !document.fullscreenElement) { e.stopImmediatePropagation(); this.close(); }
      if (e.key === " " && !this.waiting && e.target === document.body) { e.preventDefault(); this.togglePause(); }
    }, true);
  }

  open(encId, ctx = {}) {
    const enc = this.config.encounters[encId]; if (!enc) return;
    this.id = encId; this.enc = enc; this.ctx = ctx; this.handled = {}; this.waiting = false; this.finished = false;
    const { video, canvas, clip, end } = this.el;
    clip.hidden = true; end.hidden = true; this.el.choices.hidden = true; this.el.subs.textContent = "";
    if (enc.src) {
      canvas.hidden = true; video.hidden = false;
      video.src = enc.src; if (enc.poster) video.poster = enc.poster;
      video.querySelectorAll("track").forEach((t) => t.remove());
      if (typeof enc.subtitles === "string") {
        const tr = document.createElement("track"); tr.kind = "subtitles"; tr.src = enc.subtitles; tr.default = true; tr.srclang = enc.lang || "en";
        video.appendChild(tr);
        tr.addEventListener("load", () => { const tt = tr.track; tt.mode = "hidden"; tt.oncuechange = () => { const c = tt.activeCues && tt.activeCues[0]; this.el.subs.textContent = c ? c.text : ""; }; });
      }
      this.media = video;
    } else {
      video.hidden = true; video.removeAttribute("src"); canvas.hidden = false;
      this.media = new PlaceholderMedia(canvas, enc);
    }
    this.onTime = () => this.tick();
    this.onEnd = () => this.ended();
    this.media.addEventListener("timeupdate", this.onTime);
    this.media.addEventListener("ended", this.onEnd);
    this.root.hidden = false;
    requestAnimationFrame(() => this.root.classList.add("is-on"));
    this.bridge.cinematic(true);
    this.bridge.record({ type: "visit", place: enc.place || enc.title, placeId: encId, text: "Visited " + (enc.place || enc.title) + "." });
    this.media.play().catch(() => this.showPaused(true));
    this.showPaused(false);
    this.root.querySelector("[data-enc='pause']").focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent("open", { detail: { id: encId } }));
  }

  tick() {
    const t = this.media.currentTime;
    this.el.time.textContent = `${fmt(t)} / ${fmt(this.media.duration || this.enc.duration || 0)}`;
    if (Array.isArray(this.enc.subtitles)) {
      const c = this.enc.subtitles.find((s) => t >= s.start && t < s.end);
      const text = c ? c.text : "";
      if (this.el.subs.textContent !== text) this.el.subs.textContent = text;
    }
    // pause at the next unhandled stop
    for (const s of this.enc.stops || []) {
      if (!this.handled[s.id] && t >= s.at) { this.handled[s.id] = true; this.ask(s); break; }
    }
  }

  ask(stop) {
    this.media.pause(); this.waiting = true; this.stop = stop;
    this.el.prompt.textContent = stop.prompt || "";
    this.el.options.innerHTML = stop.choices.map((c) => `<button class="enc__opt" type="button" data-enc="choose" data-stop="${esc(stop.id)}" data-choice="${esc(c.id)}">${esc(c.label)}</button>`).join("");
    this.el.choices.hidden = false; this.el.subs.hidden = true;
    requestAnimationFrame(() => this.el.choices.classList.add("is-on"));
    const first = this.el.options.querySelector("button"); if (first) first.focus({ preventScroll: true });
  }

  choose(stopId, choiceId) {
    const stop = (this.enc.stops || []).find((s) => s.id === stopId); if (!stop) return;
    const choice = stop.choices.find((c) => c.id === choiceId); if (!choice) return;
    this.bridge.record({ type: "choice", place: this.enc.place || this.enc.title, placeId: this.id, text: choice.label, encounter: this.id, stop: stop.id, choice: choice.id });
    this.dispatchEvent(new CustomEvent("choice", { detail: { encounter: this.id, stop: stop.id, choice: choice.id } }));
    this.el.choices.classList.remove("is-on"); this.el.choices.hidden = true; this.el.subs.hidden = false; this.waiting = false;
    if (choice.clip) {   // an alternative response clip first, then back to the same video at the same moment
      const clip = this.el.clip; clip.src = choice.clip; clip.hidden = false;
      clip.onended = () => { clip.hidden = true; clip.removeAttribute("src"); this.media.play(); };
      clip.play().catch(() => { clip.hidden = true; this.media.play(); });
    } else this.media.play();
    this.showPaused(false);
  }

  togglePause() {
    if (this.waiting || this.finished) return;
    if (this.media.paused) { this.media.play(); this.showPaused(false); } else { this.media.pause(); this.showPaused(true); }
  }
  showPaused(p) { this.el.pause.textContent = p ? "Play" : "Pause"; this.el.pause.setAttribute("aria-pressed", p ? "true" : "false"); }

  ended() {
    this.finished = true; this.el.subs.textContent = "";
    this.el.end.hidden = false;
    this.dispatchEvent(new CustomEvent("complete", { detail: { id: this.id } }));
    const b = this.el.end.querySelector("button"); if (b) b.focus({ preventScroll: true });
  }

  fullscreen() {
    const r = this.root;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (r.requestFullscreen) r.requestFullscreen().catch(() => {});
  }

  close() {
    if (this.root.hidden) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    this.media.removeEventListener("timeupdate", this.onTime); this.media.removeEventListener("ended", this.onEnd);
    if (this.media.destroy) this.media.destroy(); else this.media.pause();
    this.el.clip.pause();
    this.root.classList.remove("is-on");
    setTimeout(() => { this.root.hidden = true; }, 450);
    this.bridge.cinematic(false);
    const id = this.id, done = this.finished;
    this.dispatchEvent(new CustomEvent("close", { detail: { id, done } }));
  }
}
