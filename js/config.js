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
    gain: 1.35,            // how quickly the gaze reaches full travel as the pointer moves away
    reach: 0.8,            // full travel is reached at 80% of the way to each screen edge
    cross: 1,              // over the chevron each eye turns fully inward (cross-eyed)...
    crossRadius: 170,      // ...ramping in within this many CSS px of it
    list: [
      { name: "left",  cx: 454, cy: 681, irisSize: 58, maxX: 19, maxUp: 6, maxDown: 14 },
      { name: "right", cx: 747, cy: 680, irisSize: 58, maxX: 19, maxUp: 6, maxDown: 14 }
    ]
  }
};

OLDNEWS.media = {
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
  finePointer: window.matchMedia("(hover: hover) and (pointer: fine)")
};
