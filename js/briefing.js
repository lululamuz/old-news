/* The Usher's briefing.
   One clock drives captions, the progress bar and the cue — either a real <video> (config.briefing.src)
   or, until the film exists, a placeholder timeline over a still of the Usher.
   At cueAt the Usher glances up and the press pass drops (NS.pass.drop). "Skip" jumps to the cue. */
(function (NS) {
  var cfg = NS.config.briefing;
  var film, video, ph, caption, progress, playBtn, cueMark;
  var t = 0, last = 0, playing = false, raf = 0, cued = false, duration = cfg.duration, useVideo = false;

  function setup() {
    film = document.getElementById("film");
    video = document.getElementById("film-video");
    ph = document.getElementById("film-placeholder");
    caption = document.getElementById("film-caption");
    progress = document.getElementById("film-progress");
    playBtn = document.getElementById("film-play");
    cueMark = document.getElementById("film-cue");

    if (cfg.src) {
      useVideo = true;
      video.src = cfg.src;
      if (cfg.poster) video.poster = cfg.poster;
      video.hidden = false;
      ph.hidden = true;
      video.addEventListener("loadedmetadata", function () { duration = video.duration || duration; placeCue(); });
      video.addEventListener("ended", function () { if (!cued) cue(); pause(); });
      // a film that can't load falls back to the placeholder
      video.addEventListener("error", function () { useVideo = false; video.hidden = true; ph.hidden = false; });
    }
    placeCue();

    playBtn.addEventListener("click", function () { playing ? pause() : play(); });
    document.getElementById("film-skip").addEventListener("click", function () { seek(cfg.cueAt); cue(); });
    document.addEventListener("oldnews:scene", function (e) {
      if (e.detail.name === "briefing" && e.detail.initial) start(false);
      if (e.detail.name === "city" || e.detail.name === "envelope") pause();
    });
  }

  function placeCue() { cueMark.style.left = (Math.min(1, cfg.cueAt / duration) * 100) + "%"; }

  function start(fromGesture) {
    seek(0);
    cued = false;
    film.classList.remove("is-cued");
    if (fromGesture || !useVideo) play();
    else render();
  }

  function play() {
    playing = true;
    playBtn.textContent = "❚❚";
    playBtn.setAttribute("aria-label", "Pause");
    if (useVideo) { var p = video.play(); if (p && p.catch) p.catch(function () { pause(); }); }
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    playing = false;
    playBtn.textContent = "▶";
    playBtn.setAttribute("aria-label", "Play");
    if (useVideo) video.pause();
    cancelAnimationFrame(raf);
  }
  function seek(sec) {
    t = Math.max(0, Math.min(duration, sec));
    if (useVideo) { try { video.currentTime = t; } catch (e) {} }
    render();
  }

  function tick(now) {
    if (!playing) return;
    if (useVideo) t = video.currentTime;
    else { t += (now - last) / 1000; last = now; }
    if (!useVideo && t >= duration) { t = duration; pause(); }
    render();
    if (!cued && t >= cfg.cueAt) cue();
    if (playing) raf = requestAnimationFrame(tick);
  }

  function render() {
    progress.style.width = (t / duration * 100) + "%";
    if (!cfg.captions) { caption.textContent = ""; return; }
    var line = "";
    for (var i = 0; i < cfg.script.length; i++) if (t >= cfg.script[i].t) line = cfg.script[i].text;
    if (caption.textContent !== line) caption.textContent = line;
  }

  // the Usher looks up — the pass arrives from the top of the screen
  function cue() {
    if (cued) return;
    cued = true;
    film.classList.add("is-cued");
    var last = cfg.script[cfg.script.length - 1];
    if (cfg.captions && t < last.t) caption.textContent = last.text;
    setTimeout(function () {
      if (!useVideo) pause();
      NS.journey.go("pass");
      NS.pass.drop();
    }, NS.media.reducedMotion.matches ? 0 : 650);
  }

  NS.briefing = { setup: setup, start: start, cue: cue };
})(window.OLDNEWS);
