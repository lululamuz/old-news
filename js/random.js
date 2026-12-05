/* Seeded randomness so burst placement stays put for the whole browser session. */
(function (NS) {
  function sessionSeed() {
    var key = "oldnews-seed";
    try {
      var saved = sessionStorage.getItem(key);
      if (saved) return parseInt(saved, 10) >>> 0;
      var fresh = (Math.random() * 4294967296) >>> 0;
      sessionStorage.setItem(key, String(fresh));
      return fresh;
    } catch (e) {
      // storage blocked: still stable for this page view
      if (!NS._fallbackSeed) NS._fallbackSeed = (Math.random() * 4294967296) >>> 0;
      return NS._fallbackSeed;
    }
  }

  // mulberry32
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  NS.random = { sessionSeed: sessionSeed, rng: rng };
})(window.OLDNEWS);
