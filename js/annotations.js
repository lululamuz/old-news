/* The editor's handwriting: transparent PNGs placed against data-anchor elements (config.note.annotations).
   They fade in one by one once the whole page is clear. With #annotation-slots in the URL every slot is
   drawn as a pink outline, so new drawings can be sized to the space. */
(function (NS) {
  var layer, leaf, nodes = [], slotsMode = false;

  function setup() {
    layer = document.getElementById("annotations");
    leaf = document.getElementById("note-leaf");
    slotsMode = location.hash === "#annotation-slots";
    window.addEventListener("hashchange", function () { slotsMode = location.hash === "#annotation-slots"; build(); });
    build();
    document.addEventListener("oldnews:layout", place);
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(place, 160); });
    document.addEventListener("oldnews:note-clear", function () { layer.classList.add("is-on"); });
  }

  function build() {
    layer.innerHTML = "";
    nodes = [];
    NS.config.note.annotations.forEach(function (a) {
      if (!a.src && !slotsMode) return;
      var d = document.createElement("div");
      d.className = "anno" + (a.src ? "" : " anno--slot");
      d.style.setProperty("--rot", (a.rotate || 0) + "deg");
      d.style.setProperty("--delay", (a.delay || 0) + "s");
      if (a.src) {
        var img = document.createElement("img");
        img.src = a.src;
        img.alt = "";
        img.addEventListener("load", place);
        d.appendChild(img);
      } else {
        d.textContent = a.id;
        d.style.height = Math.round(a.width * (a.ratio || 0.55)) + "px";
      }
      layer.appendChild(d);
      nodes.push({ el: d, a: a });
    });
    place();
  }

  function place() {
    var L = leaf.getBoundingClientRect();
    var scale = Math.min(1, window.innerWidth / 1280 + 0.25);
    nodes.forEach(function (n) {
      var anchor = leaf.querySelector('[data-anchor="' + n.a.anchor + '"]');
      if (!anchor) { n.el.style.display = "none"; return; }
      var r = anchor.getBoundingClientRect();
      n.el.style.display = "";
      n.el.style.width = Math.round(n.a.width * scale) + "px";
      if (!n.a.src) n.el.style.height = Math.round(n.a.width * scale * (n.a.ratio || 0.55)) + "px";
      n.el.style.left = (r.left - L.left + r.width * n.a.x / 100) + "px";
      n.el.style.top = (r.top - L.top + r.height * n.a.y / 100) + "px";
    });
  }

  NS.annotations = { setup: setup, place: place };
})(window.OLDNEWS);
