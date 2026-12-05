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

  // From assets/eye-layout.json (inlined: fetch() of a local file fails under file://)
  eyes: {
    width: 1160,
    height: 1355,
    list: [
      {
        name: "left", cx: 454, cy: 681, irisSize: 58,
        clipPath: "M 110 132 C 144 101 173 82 214 86 C 262 84 299 104 326 133 C 344 150 357 164 365 174 C 338 174 317 164 288 168 C 248 176 210 178 175 166 C 146 157 124 144 110 132 Z",
        clipTransform: "translate(340 625) scale(.5)",
        maxX: 15, maxY: 8
      },
      {
        name: "right", cx: 747, cy: 680, irisSize: 58,
        clipPath: "M 656 174 C 686 137 724 99 763 90 C 803 83 851 86 886 98 C 907 109 920 121 931 131 C 909 153 882 165 847 172 C 805 177 772 171 742 166 C 713 162 683 174 656 174 Z",
        clipTransform: "translate(340 625) scale(.5)",
        maxX: 15, maxY: 8
      }
    ]
  }
};

OLDNEWS.media = {
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
  finePointer: window.matchMedia("(hover: hover) and (pointer: fine)")
};
