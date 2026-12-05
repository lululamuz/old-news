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
  focusRadius: 125,        // CSS px around the cursor that comes into focus
  touchRadius: 95,         // the same for a finger
  autoRevealAt: 0.7,       // once 70% has been read, the rest sharpens by itself

  /* Handwritten annotations (transparent PNGs, drawn later on iPad).
     Each sits relative to an element with data-anchor="…": x/y are % of that element's box
     (can be negative or >100 to sit outside it), width in CSS px (scaled down on phones).
     Leave src empty and nothing is drawn. Open the page with #annotation-slots to see every
     slot as a pink outline. They fade in, one by one, after the whole page is clear. */
  annotations: [
    { id: "finally-margin",  anchor: "finally",   x: 80,  y: 4,   width: 220, rotate: -8, delay: 0.0, src: "" },
    { id: "deck-underline",  anchor: "open",      x: 108, y: -14, width: 300, rotate: -2, delay: 0.4, src: "" },
    { id: "coolest-doodle",  anchor: "coolest",   x: -18, y: 10,  width: 170, rotate: 6,  delay: 0.8, src: "" },
    { id: "love-heart",      anchor: "love",      x: 104, y: 4,   width: 150, rotate: 10, delay: 1.2, src: "" },
    { id: "twilight-sun",    anchor: "twilight",  x: 86,  y: -46, width: 190, rotate: -4, delay: 1.6, src: "" },
    { id: "care-margin",     anchor: "care",      x: -26, y: 34,  width: 140, rotate: -6, delay: 2.0, src: "" },
    { id: "digress-note",    anchor: "digress",   x: -8,  y: 104, width: 220, rotate: 3,  delay: 2.4, src: "" },
    { id: "wait-burst",      anchor: "wait",      x: -4,  y: -34,  width: 200, rotate: -10, delay: 2.8, src: "" },
    { id: "signature",       anchor: "signature", x: 0,   y: 62,  width: 300, rotate: -3, delay: 3.2, src: "" }
  ]
};

// ---------- pages not designed yet ----------
OLDNEWS.config.pages = {
  next: { bg: "#3155FF", ink: "#FFFFFF" }   // temporary Page 03 colour, also shown under the page corner
};

OLDNEWS.media = {
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
  finePointer: window.matchMedia("(hover: hover) and (pointer: fine)")
};
