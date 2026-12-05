/* Tall, stretched display type: the text is scaled vertically (--sy in CSS) and its box is given
   the stretched height, so the lines below never collide with it. */
(function (NS) {
  var items = [];

  function setup() {
    var list = document.querySelectorAll("[data-display]");
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!el.querySelector(".disp__inner")) {
        var inner = document.createElement("span");
        inner.className = "disp__inner";
        while (el.firstChild) inner.appendChild(el.firstChild);
        el.appendChild(inner);
      }
      items.push(el);
    }
    measure();
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(measure, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  function measure() {
    for (var i = 0; i < items.length; i++) {
      var el = items[i], inner = el.querySelector(".disp__inner");
      el.style.height = "";
      var sy = parseFloat(getComputedStyle(el).getPropertyValue("--sy")) || 1.3;
      el.style.height = (inner.offsetHeight * sy).toFixed(1) + "px";
    }
    document.dispatchEvent(new CustomEvent("oldnews:layout"));
  }

  NS.stretch = { setup: setup, measure: measure };
})(window.OLDNEWS);
