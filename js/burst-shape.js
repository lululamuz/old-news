/* Builds the price-burst starburst once, into the shared <path id="burst-shape"> (viewBox -100..100). */
(function (NS) {
  function starburst(points, outer, inner) {
    var d = "";
    for (var i = 0; i < points * 2; i++) {
      var r = i % 2 === 0 ? outer : inner;
      var a = (Math.PI * i) / points - Math.PI / 2;
      d += (i ? " L " : "M ") + (Math.cos(a) * r).toFixed(2) + " " + (Math.sin(a) * r).toFixed(2);
    }
    return d + " Z";
  }

  NS.burstShape = {
    // 18 crisp spikes, deep enough to read as a sticker, round enough to read as a dot
    d: starburst(18, 100, 80),
    install: function () {
      var p = document.getElementById("burst-shape");
      if (p) p.setAttribute("d", this.d);
    }
  };
})(window.OLDNEWS);
