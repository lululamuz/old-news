/* OLD NEWS — shared configuration.
   Classic scripts on one namespace (not ES modules) so index.html also works when opened from disk. */
window.OLDNEWS = window.OLDNEWS || {};

OLDNEWS.config = {
  sayings: [
    "Mark my words.",
    "Take it from me.",
    "You'll understand when you're older.",
    "New tricks, old dogs.",
    "Old wise tales.",
    "Been there, done that.",
    "The Oracle.",
    "Old enough to know.",
    "When I was your age...",
    "You'll thank me later."
  ],

  dots: {
    // column pitch in CSS px: bold fashion-print rhythm, scaled to the viewport
    pitchMin: 54,
    pitchMax: 118,
    pitchVw: 7.4,          // pitch ≈ 7.4% of viewport width, clamped to min/max
    dotRatio: 0.56,        // dot diameter / pitch
    burstRatio: 0.9,       // burst diameter / pitch (spikes included)
    speed: 13,             // px per second, alternate columns run opposite ways
    burstShare: 0.1        // ≈10% of dots become price bursts (min. one per column)
  },

  // Eye centres from assets/eye-layout.json (source px). Apertures are raster masks now
  // (assets/eye-aperture-*.png), so the old clip paths aren't needed here.
  eyes: {
    width: 1160,
    height: 1355,
    gain: 1.6,             // how quickly the gaze reaches full travel as the pointer moves away
    reach: 0.8,            // full travel is reached at 80% of the way to each screen edge
    cross: 1,              // over the chevron each eye turns fully inward (cross-eyed)...
    crossRadius: 170,      // ...ramping in within this many CSS px of it
    list: [
      { name: "left",  cx: 454, cy: 681, irisSize: 58, maxX: 24, maxUp: 7, maxDown: 22 },
      { name: "right", cx: 747, cy: 680, irisSize: 58, maxX: 24, maxUp: 7, maxDown: 22 }
    ]
  }
};

// ---------- Page 02 · Editor's Note ----------
OLDNEWS.config.note = {
  patternSeed: 2060,     // which pattern each headline letter gets (fixed, so it is the same on every visit)
  stickerChance: 0,      // share of display letters that pop out a little printed shape when they fill
  maxStickers: 18,       // at most this many shapes on the page
  // the curvy guide line that grows with the scroll (js/scroll-line.js)
  line: { follow: 0.62,      // its tip follows this point of the screen height
          halo: 12,          // the white paper around each text block (keep in step with --halo in css/note.css)
          shapeEvery: 420,   // at least this many px of line between two shapes
          shapeChance: 0.55, // chance of a shape at each open stretch
          seed: 2060 },      // change for a different set of shapes
  focusRadius: 125,        // CSS px around the cursor that comes into focus
  touchRadius: 95,         // the same for a finger
  autoRevealAt: 0.7,       // once 70% has been read, the rest sharpens by itself

  /* Handwritten annotations (transparent PNGs, drawn later on iPad).
     Each sits relative to an element with data-anchor="…": x/y are % of that element's box
     (can be negative or >100 to sit outside it), width in CSS px (scaled down on phones).
     Leave src empty and nothing is drawn. Open the page with #annotation-slots to see every
     slot as a pink outline. They fade in, one by one, after the whole page is clear. */
  annotations: [
    // No reserved blank areas: these hooks sit in margins and around display lines that already exist.
    { id: "finally-margin",  anchor: "finally",   x: 80,  y: 4,   width: 220, rotate: -8,  delay: 0.0, src: "" },
    { id: "back-margin",     anchor: "back",      x: -4,  y: 102, width: 200, rotate: 4,   delay: 0.4, src: "" },
    { id: "coolest-doodle",  anchor: "coolest",   x: 84,  y: -20, width: 170, rotate: 6,   delay: 0.8, src: "" },
    { id: "love-heart",      anchor: "love",      x: 86,  y: -16, width: 130, rotate: 10,  delay: 1.2, src: "" },
    { id: "twilight-sun",    anchor: "twilight",  x: 88,  y: -40, width: 170, rotate: -4,  delay: 1.6, src: "" },
    { id: "tangent-scribble",anchor: "tangent",   x: 60,  y: -24, width: 160, rotate: 3,   delay: 2.0, src: "" },
    { id: "wait-burst",      anchor: "wait",      x: -4,  y: -34, width: 200, rotate: -10, delay: 2.4, src: "" },
    { id: "signature",       anchor: "signature", x: -6,  y: 70,  width: 280, rotate: -3,  delay: 2.8, src: "" }
  ]
};

// ---------- pages not designed yet ----------
OLDNEWS.config.pages = {
  next: { bg: "#3155FF", ink: "#FFFFFF" }   // temporary Page 03 colour, also shown under the page corner
};

// ---------- Page 03 · the assignment ----------
OLDNEWS.config.briefing = {
  // The approved Usher film (web encodes of the 4096×2650 master; see README). Leave src empty for the placeholder.
  src: "assets/video/usher-briefing.mp4",            // 1920×1242
  srcSmall: "assets/video/usher-briefing-1280.mp4",  // 1280×828, used on narrow screens and Save-Data
  poster: "assets/video/usher-poster.jpg",
  subtitles: "assets/video/usher-briefing.en.vtt",   // same lines as `script`, for assistive tech
  aspect: 4096 / 2650,         // the film's own aspect ratio; the frame follows it
  captions: true,              // default; the reader can switch them off (CC), remembered in this browser
  cueAt: 28.4,                 // seconds: the pass drops in and cuts the Usher off mid-sentence. "end" = after the last frame.
  holdEnd: 1.2,                // with cueAt "end": seconds the final frame is held before the pass drops
  cutFade: 0.18,               // with a numeric cueAt: how quickly her voice is cut (seconds of fade), then the frame freezes
  duration: 29.9,              // placeholder length (a real video uses its own duration)
  // timed to the film's pauses; `to` ends a line so the caption clears between phrases
  script: [
    { t: 0.05,  to: 1.6,   text: "Ah, there you are!" },
    { t: 2.1,   to: 4.4,   text: "Welcome to OLD NEWS." },
    { t: 4.85,  to: 9.2,   text: "For our very first issue, we’re taking a little trip down memory lane." },
    { t: 9.7,   to: 11.4,  text: "Back in my day…" },
    { t: 11.9,  to: 14.7,  text: "Oh, don’t worry. I’ll spare you the lecture." },
    { t: 15.0,  to: 18.6,  text: "Instead, why don’t you go out and see for yourself?" },
    { t: 18.7,  to: 22.3,  text: "Meet people. Ask questions. Be nosy." },
    { t: 22.6,  to: 26.7,  text: "And don’t be surprised if they have a few questions for you, too." },
    { t: 27.25, to: 99,    text: "Now, let’s get you a press pass, shall we?" }
  ]
};

OLDNEWS.config.pass = {
  issue: "ISSUE NO. 001 / 2060",
  theme: "BACK IN MY DAY…",
  role: "GUEST REPORTER",
  access: "ALL AGES. ALL AREAS.",
  motto: "Officially authorized to be curious.",
  photoSize: { w: 480, h: 600 }      // stored portrait size (kept small; it lives in localStorage)
};

// The city (map data lives in js/city-data.js). Which places a reporter can walk into is decided here:
// add or remove ids freely — every other building simply stays part of the city.
OLDNEWS.config.city = {
  interviews: ["care", "kitchen", "dogpark", "afterhours"],      // placeholders until the locations are final
  go: { line: ["GO", "SEE", "FOR", "YOURSELF."], signature: "The Usher",
        look: "dots" }   // "red": YOURSELF in red · "dots": red polka-dot paper, YOURSELF plain black
};

// Cinematic encounters: interactive films inside the magazine (js/cinema.js). Reusable: a film is a list of
// parts; after each part comes a moment — "choice" (options, the answer is kept in Field Records, every option
// leads on to the same next part), "action" (one quiet button) or "end".
//   captions: dialogue subtitles, shown when CC is on (WebVTT)
//   forced:   lines that carry the story where the footage is silent — always shown, CC on or off (WebVTT)
//   arrival:  where the reader stands in the city when the film ends (a city location id) and which city
//             encounter it fulfils
OLDNEWS.config.films = {
  "unexpected-guide": {
    title: "The Unexpected Guide",
    place: "On the avenue",
    aspect: 3384 / 1440,
    onArrival: true,                       // plays once, when the reader first goes to see for themselves
    arrival: { location: "global-kitchen", completes: ["intro"] },
    parts: [
      { id: "encounter", src: "assets/video/guide/guide_01_encounter.mp4", srcSmall: "assets/video/guide/guide_01_encounter-1280.mp4",
        poster: "assets/video/guide/guide_01_encounter-poster.jpg",
        forced: "assets/video/guide/guide_01_encounter.forced.en.vtt", captions: "assets/video/guide/guide_01_encounter.en.vtt",
        then: { type: "choice", id: "age", prompt: "Be honest. How old do I look?",
          options: ["Not a day over fifty.", "Seventy-ish?", "Is that a trick question?", "I was actually looking at your earrings."] } },
      { id: "invitation", src: "assets/video/guide/guide_02_invitation.mp4", srcSmall: "assets/video/guide/guide_02_invitation-1280.mp4",
        poster: "assets/video/guide/guide_02_invitation-poster.jpg", forced: null, captions: "assets/video/guide/guide_02_invitation.en.vtt",
        then: { type: "action", label: "GO WITH HER." } },
      { id: "journey", src: "assets/video/guide/guide_03_journey.mp4", srcSmall: "assets/video/guide/guide_03_journey-1280.mp4",
        poster: "assets/video/guide/guide_03_journey-poster.jpg", forced: null, captions: "assets/video/guide/guide_03_journey.en.vtt",
        then: { type: "end" } }
    ]
  }
};

OLDNEWS.media = {
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
  finePointer: window.matchMedia("(hover: hover) and (pointer: fine)")
};
