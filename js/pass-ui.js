/* The pass as the game interface. Docked: a small badge at the top-right edge (hidden in cinematic scenes).
   Opened: the back of the pass with index tabs — Notebook · City · Identity. All data is local (js/store.js). */
(function (NS) {
  var dock, dockBtn, mini, ui, card, tabs, panels, idBadge, confirmBox, pending = null, returnFocus = null;
  var filter = "all";
  var KINDS = [
    { id: "all", label: "Everything" },
    { id: "interview", label: "Interviews" },
    { id: "quote", label: "Quotes" },
    { id: "observation", label: "Observations" },
    { id: "reflection", label: "Reflections" }
  ];

  function setup() {
    dock = document.getElementById("dock");
    dockBtn = document.getElementById("dock-pass");
    mini = dock.querySelector("[data-pass-mini]");
    ui = document.getElementById("passui");
    card = ui.querySelector(".passui__card");
    tabs = Array.prototype.slice.call(ui.querySelectorAll(".passui__tab"));
    panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    idBadge = ui.querySelector("[data-pass-id]");
    confirmBox = document.getElementById("idv-confirm");

    dockBtn.addEventListener("click", open);
    ui.addEventListener("click", function (e) { if (e.target === ui || e.target.closest("[data-passui-close]")) close(); });
    ui.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") trap(e);
    });
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); select((i + 1) % tabs.length, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select((i + tabs.length - 1) % tabs.length, true); }
      });
    });

    document.getElementById("nb-add").addEventListener("submit", function (e) {
      e.preventDefault();
      var ta = document.getElementById("nb-text"), text = ta.value.trim();
      if (!text) { ta.focus(); return; }
      NS.store.addNote({ kind: document.getElementById("nb-type").value, text: text });
      ta.value = "";
      ta.focus();
    });
    document.getElementById("nb-list").addEventListener("click", function (e) {
      var d = e.target.closest("[data-del]");
      if (d) NS.store.removeNote(d.dataset.del);
    });
    document.getElementById("panel-identity").addEventListener("click", identityAction);

    NS.store.on(function () { renderMini(); if (!ui.hidden) renderAll(); });
    document.addEventListener("oldnews:dock", function (e) {
      if (!NS.store.identity().issued) { dock.hidden = true; return; }
      dock.hidden = false;
      dock.classList.toggle("is-away", !e.detail.show);
      if (!e.detail.show && !ui.hidden) close();
    });
    document.addEventListener("oldnews:identity-ready", renderMini);
    renderMini();
    renderCity();
  }

  /* ---------- docked ---------- */
  function renderMini() {
    var id = NS.store.identity();
    NS.badge.render(mini, { mode: "mini", name: id.name, photo: NS.pass.photoURL() });
  }

  function dockRect() {
    var wasHidden = dock.hidden, wasAway = dock.classList.contains("is-away");
    dock.hidden = false;
    dock.classList.remove("is-away");
    dock.style.visibility = "hidden";
    var r = mini.getBoundingClientRect();
    dock.style.visibility = "";
    dock.hidden = wasHidden;
    dock.classList.toggle("is-away", wasAway);
    return r;
  }

  function arrive() {
    renderMini();
    dock.hidden = false;
    dock.classList.remove("is-away", "is-new");
    void dock.offsetWidth;
    dock.classList.add("is-new");
  }

  /* ---------- opened ---------- */
  function open() {
    returnFocus = document.activeElement;
    renderAll();
    ui.hidden = false;
    select(tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; }), true);
  }
  function close() {
    ui.hidden = true;
    confirmBox.hidden = true;
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
  }
  function select(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focus) tabs[i].focus();
  }
  function renderAll() { renderNotebook(); renderIdentity(); }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function renderNotebook() {
    var f = document.getElementById("nb-filters");
    f.innerHTML = KINDS.map(function (k) {
      return '<button type="button" class="nb__filter" data-kind="' + k.id + '" aria-pressed="' + (filter === k.id) + '">' + k.label + "</button>";
    }).join("");
    Array.prototype.forEach.call(f.children, function (b) { b.onclick = function () { filter = b.dataset.kind; renderNotebook(); }; });

    var list = NS.store.notebook().filter(function (e) { return filter === "all" || e.kind === filter; });
    var ol = document.getElementById("nb-list");
    if (!list.length) {
      ol.innerHTML = '<li class="nb__empty">' + (filter === "all"
        ? "Nothing here yet. Interviews and quotes will collect here as you explore the city — and you can jot down your own thoughts below."
        : "No " + KINDS.find(function (k) { return k.id === filter; }).label.toLowerCase() + " yet.") + "</li>";
      return;
    }
    ol.innerHTML = list.map(function (e) {
      var when = new Date(e.at);
      var meta = when.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + " · " + when.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) +
        (e.who ? " · " + esc(e.who) : "") + (e.where ? " · " + esc(e.where) : "");
      return '<li class="nb__item" data-kind="' + esc(e.kind) + '"><span class="nb__kind" data-kind="' + esc(e.kind) + '">' + esc(e.kind) + "</span>" +
        '<p class="nb__text">' + esc(e.text) + "</p>" +
        '<span class="nb__when">' + meta + "</span>" +
        '<button class="nb__del" type="button" data-del="' + esc(e.id) + '">Remove</button></li>';
    }).join("");
  }

  function renderCity() {
    var map = document.getElementById("citymap");
    var pins = "";
    var spots = [[8, 12], [88, 10], [6, 82], [90, 80], [48, 7], [46, 88], [4, 46], [92, 45]];   // around the edge, clear of the text
    for (var i = 0; i < Math.min(NS.config.city.placeholderPins, spots.length); i++) {
      pins += '<span class="citymap__pin" style="left:' + spots[i][0] + '%;top:' + spots[i][1] + '%" aria-hidden="true">?</span>';
    }
    map.innerHTML = pins +
      '<div><p class="citymap__title">THE CITY, 2060</p>' +
      '<p class="citymap__note">The map is still being drawn. Places, people and interviews will appear here — mixed generations, all over town.</p>' +
      '<button class="booth__btn booth__btn--main" type="button" data-go-city>Go to the city</button></div>';
    map.querySelector("[data-go-city]").addEventListener("click", function () { close(); NS.journey.go("city"); });
  }

  function renderIdentity() {
    var id = NS.store.identity();
    NS.badge.render(idBadge, { mode: "view", name: id.name, photo: NS.pass.photoURL() });
    var look = NS.treatments.LOOKS.find(function (l) { return l.id === id.look; });
    document.getElementById("idv-line").textContent =
      (id.name ? id.name : "Guest Reporter") + " — " + (id.photo ? "printed in " + (look ? look.label : "B&W") : "no photo") + ".";
  }

  function identityAction(e) {
    var b = e.target.closest("[data-id]");
    if (!b) return;
    var a = b.dataset.id;
    if (a === "edit") { close(); NS.pass.edit(); }
    if (a === "forget" || a === "reset") {
      pending = a;
      document.getElementById("idv-confirm-text").textContent = a === "forget"
        ? "Delete your photo and name from this browser? Your pass stays issued as Guest Reporter."
        : "Delete your pass, photo, name and every notebook entry from this browser, and start again from the envelope?";
      confirmBox.hidden = false;
      confirmBox.querySelector("[data-id='no']").focus();
    }
    if (a === "no") { confirmBox.hidden = true; pending = null; }
    if (a === "yes") {
      confirmBox.hidden = true;
      if (pending === "forget") { NS.store.forgetIdentity(); NS.pass.reload().then(function () { renderMini(); renderIdentity(); }); }
      if (pending === "reset") {
        NS.store.resetAll();
        NS.pass.reload();
        close();
        dock.hidden = true;
        NS.journey.go("envelope");
      }
      pending = null;
    }
  }

  function trap(e) {
    var f = Array.prototype.filter.call(card.querySelectorAll("button, textarea, select, input"), function (x) { return x.offsetParent !== null && x.tabIndex !== -1 && !x.disabled; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  NS.passUI = { setup: setup, dockRect: dockRect, arrive: arrive, open: open, close: close };
})(window.OLDNEWS);
