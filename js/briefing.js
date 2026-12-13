/* The Usher's briefing.
   One clock drives captions, the progress bar and the cue — either the real film (config.briefing.src)
   or, if it cannot load, a placeholder timeline over a still of the Usher.
   When the film ends its last frame is held for a moment (holdEnd), then the press pass drops (NS.pass.drop).
   "Skip" jumps to the last frame; "Replay" (here, and on the pass scene) starts the film again. */
(function (NS) {
  var cfg = NS.config.briefing;
  var KEY_CC = "oldnews.captions.v1";
  var film, video, ph, caption, progress, playBtn, cueMark, ccBtn;
  var t = 0, last = 0, playing = false, raf = 0, cued = false, ended = false, holdTimer = 0;
  var duration = cfg.duration, useVideo = false, captionsOn = cfg.captions;

  function setup() {
    film = document.getElementById("film");
    video = document.getElementById("film-video");
    ph = document.getElementById("film-placeholder");
    caption = document.getElementById("film-caption");
    progress = document.getElementById("film-progress");
    playBtn = document.getElementById("film-play");
    cueMark = document.getElementById("film-cue");
    ccBtn = document.getElementById("film-cc");

    try { var saved = localStorage.getItem(KEY_CC); if (saved !== null) captionsOn = saved === "1"; } catch (e) {}

    if (cfg.src) {
      useVideo = true;
      film.classList.add("has-video");
      if (cfg.aspect) film.style.setProperty("--film-aspect", cfg.aspect);
      var small = cfg.srcSmall && (window.innerWidth * Math.min(2, window.devicePixelRatio || 1) <= 1400 ||
        (navigator.connection && navigator.connection.saveData));
      video.src = small ? cfg.srcSmall : cfg.src;
      if (cfg.poster) video.poster = cfg.poster;
      if (cfg.subtitles) {
        // the captions under the frame are drawn by this script; the track is there for assistive tech
        var tr = document.createElement("track");
        tr.kind = "subtitles"; tr.srclang = "en"; tr.label = "English"; tr.src = cfg.subtitles;
        video.appendChild(tr);
        tr.addEventListener("load", function () { if (tr.track) tr.track.mode = "hidden"; });
      }
      video.hidden = false;
      ph.hidden = true;
      video.addEventListener("loadedmetadata", function () { duration = video.duration || duration; placeCue(); });
      video.addEventListener("ended", finished);
      // a film that can't load falls back to the placeholder
      video.addEventListener("error", function () {
        useVideo = false; video.hidden = true; ph.hidden = false; film.classList.remove("has-video"); duration = cfg.duration; placeCue();
      });
    }
    placeCue();
    paintCC();

    playBtn.addEventListener("click", function () { if (ended) replay(); else if (playing) pause(); else play(); });
    ccBtn.addEventListener("click", function () {
      captionsOn = !captionsOn;
      try { localStorage.setItem(KEY_CC, captionsOn ? "1" : "0"); } catch (e) {}
      paintCC(); render();
    });
    document.getElementById("film-skip").addEventListener("click", skip);
    var again = document.getElementById("pass-replay");
    if (again) again.addEventListener("click", function () { NS.journey.go("briefing"); replay(); });
    document.addEventListener("oldnews:scene", function (e) {
      if (e.detail.name === "briefing" && e.detail.initial) start(false);
      if (e.detail.name === "city" || e.detail.name === "envelope" || e.detail.name === "go") { clearTimeout(holdTimer); pause(); }
    });
  }

  function cueTime() { return cfg.cueAt === "end" ? duration : cfg.cueAt; }
  function placeCue() {
    var atEnd = cfg.cueAt === "end";
    cueMark.hidden = atEnd;
    if (!atEnd) cueMark.style.left = (Math.min(1, cfg.cueAt / duration) * 100) + "%";
  }
  function paintCC() {
    ccBtn.setAttribute("aria-pressed", captionsOn ? "true" : "false");
    ccBtn.setAttribute("aria-label", captionsOn ? "Hide subtitles" : "Show subtitles");
    film.classList.toggle("is-cc-off", !captionsOn);
  }

  function start(fromGesture) {
    clearTimeout(holdTimer);
    seek(0);
    cued = false; ended = false;
    film.classList.remove("is-cued", "is-ended", "is-cut");
    paintPlay();
    if (fromGesture || !useVideo) play();
    else render();
  }
  function replay() { start(true); }

  function play() {
    playing = true;
    paintPlay();
    if (useVideo) { var p = video.play(); if (p && p.catch) p.catch(function () { pause(); }); }
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    playing = false;
    paintPlay();
    if (useVideo) video.pause();
    cancelAnimationFrame(raf);
  }
  function paintPlay() {
    var label = ended ? "Replay" : playing ? "Pause" : "Play";
    playBtn.textContent = ended ? "↺" : playing ? "❚❚" : "▶";
    playBtn.setAttribute("aria-label", label);
    playBtn.title = label;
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
    if (!useVideo && t >= duration) { t = duration; render(); finished(); return; }
    render();
    if (!cued && cfg.cueAt !== "end" && t >= cfg.cueAt) cue();
    if (playing) raf = requestAnimationFrame(tick);
  }

  function render() {
    progress.style.width = (t / duration * 100) + "%";
    var line = "";
    if (captionsOn) for (var i = 0; i < cfg.script.length; i++) {
      var l = cfg.script[i];
      if (t >= l.t && (l.to === undefined || t < l.to)) line = l.text;
    }
    if (caption.textContent !== line) caption.textContent = line;
  }

  // the film is over: keep its last frame on screen for a moment, then the pass arrives
  function finished() {
    if (ended) return;
    ended = true;
    t = duration; render();
    pause();
    film.classList.add("is-ended");
    clearTimeout(holdTimer);
    holdTimer = setTimeout(cue, NS.media.reducedMotion.matches ? 300 : (cfg.holdEnd || 0) * 1000);
  }

  // skip lands on the final frame and hands over without the hold
  function skip() {
    if (cued) { NS.journey.go("pass"); return; }
    if (cfg.cueAt === "end") {
      if (useVideo) { pause(); try { video.currentTime = Math.max(0, duration - 0.04); } catch (e) {} }
      ended = true; t = duration; render(); pause();
      film.classList.add("is-ended");
      clearTimeout(holdTimer);
      holdTimer = setTimeout(cue, 250);
    } else { seek(cueTime()); cue(); }
  }

  // the press pass drops in from the top of the screen
  function cue() {
    if (cued) return;
    cued = true;
    film.classList.add("is-cued");
    // the film: the pass interrupts her — her voice is cut short and the frame freezes behind the pass
    if (useVideo && cfg.cueAt !== "end") { interrupt(); film.classList.add("is-cut"); }
    var delay = useVideo || cfg.cueAt === "end" || NS.media.reducedMotion.matches ? 0 : 650;
    setTimeout(function () {
      if (!useVideo) pause();
      NS.journey.go("pass");
      NS.pass.drop();
    }, delay);
  }

  function interrupt() {
    var fade = Math.max(0, cfg.cutFade || 0) * 1000, v0 = video.volume, t0 = performance.now();
    if (!fade) { pause(); return; }
    (function step(now) {
      var k = Math.min(1, (now - t0) / fade);
      video.volume = v0 * (1 - k);
      if (k < 1 && !video.paused) requestAnimationFrame(step);
      else { pause(); video.volume = v0; }
    })(t0);
  }

  NS.briefing = { setup: setup, start: start, replay: replay, cue: cue };
})(window.OLDNEWS);
