/* The envelope lining: the stretched OLD NEWS masthead repeated diagonally, black on hot pink. */
(function (NS) {
  function fill(el) {
    var rows = document.createElement("div");
    rows.className = "lining__rows";
    var line = new Array(14).join("OLD NEWS ");
    for (var i = 0; i < 16; i++) {
      var r = document.createElement("div");
      r.className = "lining__row";
      r.textContent = line;
      rows.appendChild(r);
    }
    el.appendChild(rows);
  }
  NS.lining = {
    setup: function () { Array.prototype.forEach.call(document.querySelectorAll("[data-lining]"), fill); },
    fill: fill
  };
})(window.OLDNEWS);
