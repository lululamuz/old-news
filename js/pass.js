/* The press pass on its lanyard: drops in at the Usher's cue, takes a photo and a name, gets issued,
   then flies to the top-right edge and becomes the docked game interface (js/pass-ui.js). */
(function (NS) {
  var lanyard, badgeEl, actions, issueBtn;
  var me = { name: "", original: null, look: "bw" }, editing = false;

  function setup() {
    lanyard = document.getElementById("lanyard");
    badgeEl = document.getElementById("badge");
    actions = document.getElementById("pass-actions");
    issueBtn = document.getElementById("issue");

    load().then(function () {
      draw();
      document.dispatchEvent(new CustomEvent("oldnews:identity-ready"));
    });
    badgeEl.addEventListener("click", function (e) {
      if (e.target.closest("[data-photo]")) openBooth();
      else if (!e.target.closest("input")) nudge(e);
    });
    badgeEl.addEventListener("input", function (e) { if (e.target.id === "badge-name") me.name = e.target.value; });
    badgeEl.addEventListener("keydown", function (e) { if (e.target.id === "badge-name" && e.key === "Enter") { e.preventDefault(); issue(); } });
    issueBtn.addEventListener("click", issue);
    document.addEventListener("oldnews:scene", function (e) {
      // arriving at the pass scene directly (e.g. #pass) still needs the pass on screen
      if (e.detail.name === "pass" && !lanyard.classList.contains("is-dropping")) drop();
    });
  }

  function load() {
    var id = NS.store.identity();
    me.name = id.name || "";
    me.look = id.look || "bw";
    if (!id.photo) { me.original = null; return Promise.resolve(); }
    return NS.treatments.fromDataURL(id.photo).then(function (c) { me.original = c; }).catch(function () { me.original = null; });
  }

  function photoURL() {
    return me.original ? NS.treatments.render(me.look, me.original).toDataURL("image/jpeg", 0.9) : "";
  }

  function draw() {
    NS.badge.render(badgeEl, { mode: "edit", name: me.name, photo: photoURL() });
  }

  function drop() {
    draw();
    badgeEl.classList.remove("is-issued");
    lanyard.style.transform = "";
    lanyard.style.opacity = "";
    lanyard.classList.remove("is-dropping");
    void lanyard.offsetWidth;
    lanyard.classList.add("is-dropping");
    actions.classList.remove("is-on");
    setTimeout(function () { actions.classList.add("is-on"); }, NS.media.reducedMotion.matches ? 0 : 1500);
  }

  // a tap on the card sets it swinging a little, away from where it was touched
  function nudge(e) {
    var r = badgeEl.getBoundingClientRect();
    var dir = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    lanyard.style.setProperty("--nudge", (-dir * 4).toFixed(2) + "deg");
    lanyard.classList.remove("is-dropping", "is-nudged");
    void lanyard.offsetWidth;
    lanyard.classList.add("is-nudged");
  }

  function openBooth() {
    NS.photobooth.open(me.original ? { original: me.original, look: me.look } : null, function (res) {
      if (res) { me.original = res.original; me.look = res.look; }
      else { me.original = null; }
      draw();
      var f = badgeEl.querySelector("[data-photo]");
      if (f) f.focus();
    });
  }

  function issue() {
    if (badgeEl.classList.contains("is-issued")) return;
    var input = document.getElementById("badge-name");
    if (input) me.name = input.value.trim();
    var id = NS.store.identity();
    id.name = me.name;
    id.look = me.look;
    id.photo = me.original ? me.original.toDataURL("image/jpeg", 0.86) : "";
    id.issued = true;
    id.issuedAt = id.issuedAt || new Date().toISOString();
    NS.store.saveIdentity(id);

    // show the issued, static version of the badge: stamp, sheen, a thump
    NS.badge.render(badgeEl, { mode: "view", name: me.name, photo: photoURL() });
    actions.classList.remove("is-on");
    requestAnimationFrame(function () { badgeEl.classList.add("is-issued"); });
    lanyard.animate([{ transform: "scale(1)" }, { transform: "scale(.97) rotate(-1deg)" }, { transform: "scale(1)" }], { duration: 380, delay: 60 });

    setTimeout(toDock, NS.media.reducedMotion.matches ? 300 : 1900);
  }

  // shrink into the pocket tab at the right edge, where the pass lives from now on
  function toDock() {
    var target = NS.pocket.dockRect();
    var from = badgeEl.getBoundingClientRect();
    var s = target.width / from.width;
    var dx = target.left - from.left, dy = target.top - from.top;
    var done = function () {
      NS.pocket.arrive();
      NS.go.play();                       // GO SEE FOR YOURSELF. → the city
      lanyard.classList.remove("is-dropping");
      lanyard.style.opacity = "0";
      editing = false;
    };
    if (NS.media.reducedMotion.matches) { done(); return; }
    var lr = lanyard.getBoundingClientRect();
    lanyard.style.transformOrigin = "0 0";
    var a = lanyard.animate([
      { transform: "none", opacity: 1 },
      { transform: "translate(" + (dx + (from.left - lr.left) * (1 - s)) + "px," + (dy + (from.top - lr.top) * (1 - s)) + "px) scale(" + s + ")", opacity: 1, offset: .85 },
      { transform: "translate(" + (dx + (from.left - lr.left) * (1 - s)) + "px," + (dy + (from.top - lr.top) * (1 - s)) + "px) scale(" + s + ")", opacity: 0 }
    ], { duration: 900, easing: "cubic-bezier(.6, 0, .25, 1)", fill: "forwards" });
    a.onfinish = function () { a.cancel(); lanyard.style.transformOrigin = ""; done(); };
  }

  // from the Identity panel: back to the lanyard to change photo or name
  function edit() {
    editing = true;
    load().then(function () {
      NS.journey.go("pass");
    });
  }

  NS.pass = { setup: setup, drop: drop, edit: edit, reload: function () { return load().then(draw); }, photoURL: photoURL, me: function () { return me; } };
})(window.OLDNEWS);
