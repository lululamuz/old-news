/* The Pocket Bar — always within reach while exploring the city, tucked away in cinematic moments.
   Pocket Notes: one blank page, no prompts.  Reporter Pass: the issued pass; turn it over to edit.
   Field Records: what actually happened — visits, choices, first assumptions, answers. No scores. */
(function (NS) {
  var pocket, tab, panel, mini, idCard, text, saved, flip, flipBtn, confirmBox, pending = null, open = false, saveT = 0;

  function setup() {
    setTimeout(setupFile, 0);
    pocket = document.getElementById("pocket");
    tab = document.getElementById("pocket-tab");
    panel = document.getElementById("pocket-panel");
    mini = pocket.querySelector("[data-pass-mini]");
    idCard = pocket.querySelector("[data-pass-id]");
    text = document.getElementById("pk-text");
    saved = document.getElementById("pk-saved");
    flip = document.getElementById("pk-flip");
    flipBtn = document.getElementById("pk-flipbtn");
    confirmBox = document.getElementById("pk-confirm");

    tab.addEventListener("click", function () { toggle(!open); });
    document.getElementById("pocket-close").addEventListener("click", function () { toggle(false); tab.focus(); });
    pocket.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) { toggle(false); tab.focus(); } });

    var tabs = Array.prototype.slice.call(pocket.querySelectorAll(".pocket__navbtn"));
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(tabs, i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); select(tabs, (i + 1) % tabs.length, true); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); select(tabs, (i + tabs.length - 1) % tabs.length, true); }
      });
    });

    // pocket notes: a free page, saved as you write
    text.value = NS.store.pocket();
    text.addEventListener("input", function () {
      clearTimeout(saveT);
      saveT = setTimeout(function () {
        saved.textContent = NS.store.savePocket(text.value) ? "Saved on this device." : "Couldn’t save in this browser.";
      }, 500);
    });

    flipBtn.addEventListener("click", turn);
    idCard.parentNode.addEventListener("click", turn);
    pocket.querySelector(".passback").addEventListener("click", passAction);

    NS.store.on(function (what) {
      if (what === "identity") { renderPass(); }
      if (what === "records") renderRecords();
      if (what === "pocket") text.value = NS.store.pocket();
    });
    document.addEventListener("oldnews:identity-ready", renderPass);
    document.addEventListener("oldnews:dock", function (e) {
      if (!NS.store.identity().issued) { pocket.hidden = true; return; }
      pocket.hidden = false;
      pocket.classList.toggle("is-away", !e.detail.show);
      if (!e.detail.show && open) toggle(false);
    });
    renderPass();
    renderRecords();
  }

  function toggle(on) {
    open = on;
    pocket.classList.toggle("is-open", on);
    tab.setAttribute("aria-expanded", on ? "true" : "false");
    panel.inert = !on;
    if (on) { renderRecords(); var sel = pocket.querySelector('.pocket__navbtn[aria-selected="true"]'); if (sel) sel.focus({ preventScroll: true }); }
  }

  function select(tabs, i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tabs[i].focus();
  }

  /* ---------- reporter pass ---------- */
  function renderPass() {
    var id = NS.store.identity(), photo = NS.pass.photoURL();
    NS.badge.render(mini, { mode: "mini", name: id.name, photo: photo });
    NS.badge.render(idCard, { mode: "view", name: id.name, photo: photo });
    var look = NS.treatments.LOOKS.filter(function (l) { return l.id === id.look; })[0];
    var issued = id.issuedAt ? new Date(id.issuedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "—";
    var dl = document.getElementById("pk-details");
    dl.innerHTML = "";
    [["Name", id.name || "Guest Reporter"], ["Photo", id.photo ? (look ? look.label : "B&W") : "None"], ["Issued", issued], ["Access", NS.config.pass.access]].forEach(function (row) {
      var dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = row[0]; dd.textContent = row[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });
  }

  function turn(e) {
    if (e && e.target.closest && e.target.closest(".passback")) return;
    var on = !flip.classList.contains("is-flipped");
    flip.classList.toggle("is-flipped", on);
    flipBtn.setAttribute("aria-pressed", on ? "true" : "false");
    flipBtn.textContent = on ? "Turn it back ↺" : "Turn the pass over ↻";
  }

  function passAction(e) {
    var b = e.target.closest("[data-pk]");
    if (!b) return;
    var a = b.dataset.pk;
    if (a === "edit") { toggle(false); NS.pass.edit(); }
    // replay the Usher's briefing (the pass and notes are kept); it ends, as before, with the pass dropping in
    if (a === "usher") {
      toggle(false);
      window.scrollTo({ top: NS.journey.stage().offsetTop, behavior: "auto" });
      NS.journey.go("briefing");
      NS.briefing.replay();
    }
    if (a === "forget" || a === "reset") {
      pending = a;
      document.getElementById("pk-confirm-text").textContent = a === "forget"
        ? "Delete your photo and name from this browser? You stay a Guest Reporter."
        : "Delete your pass, photo, name, Pocket Notes and Field Records from this browser, and start again from the envelope?";
      confirmBox.hidden = false;
      confirmBox.querySelector("[data-pk='no']").focus();
    }
    if (a === "no") { confirmBox.hidden = true; pending = null; }
    if (a === "yes") {
      confirmBox.hidden = true;
      if (pending === "forget") { NS.store.forgetIdentity(); NS.pass.reload().then(renderPass); }
      if (pending === "reset") {
        NS.store.resetAll();
        NS.pass.reload();
        text.value = "";
        toggle(false);
        pocket.hidden = true;
        NS.journey.go("envelope");
      }
      pending = null;
    }
  }

  /* ---------- field records ---------- */
  var KIND = { visit: "Visited", choice: "Chose", assumption: "First thought", response: "Answered", film: "Watched", saved: "Saved" };
  function renderRecords() {
    var list = NS.store.records(), ol = document.getElementById("pk-rec-list");
    ol.innerHTML = "";
    if (!list.length) {
      var li = document.createElement("li");
      li.className = "pk-records__empty";
      li.textContent = "Nothing recorded yet. The places you visit and what you say in interviews are kept here, as they happen.";
      ol.appendChild(li);
      return;
    }
    var lastPlace = null;
    list.forEach(function (r) {
      if (r.place !== lastPlace) {
        var h = document.createElement("li");
        h.className = "pk-records__place";
        h.textContent = r.place || "Around town";
        ol.appendChild(h);
        lastPlace = r.place;
      }
      var li = document.createElement("li");
      li.className = "pk-records__item";
      var k = document.createElement("span"); k.className = "pk-records__kind"; k.textContent = KIND[r.type] || r.type;
      var t = document.createElement("span"); t.className = "pk-records__text"; t.textContent = r.text;
      var w = document.createElement("time"); w.className = "pk-records__when"; w.dateTime = r.at;
      w.textContent = new Date(r.at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
      li.appendChild(k); li.appendChild(t); li.appendChild(w);
      if (r.type === "film" && NS.cinema) {
        var again = document.createElement("button");
        again.type = "button"; again.className = "pk-records__again"; again.textContent = "↺ Watch again";
        again.addEventListener("click", function () { toggle(false); NS.cinema.play(r.film, { replay: true }); });
        li.appendChild(again);
      }
      ol.appendChild(li);
    });
  }

  /* the issued pass flies into the tab */
  function dockRect() {
    var was = pocket.hidden, away = pocket.classList.contains("is-away");
    pocket.hidden = false; pocket.classList.remove("is-away");
    pocket.style.visibility = "hidden";
    var r = mini.getBoundingClientRect();
    pocket.style.visibility = ""; pocket.hidden = was; pocket.classList.toggle("is-away", away);
    return r;
  }
  function arrive() {
    renderPass();
    pocket.hidden = false;
    pocket.classList.remove("is-new"); void pocket.offsetWidth; pocket.classList.add("is-new");
  }

  // FILE YOUR REPORT: there from the moment the city is open
  function setupFile() {
    var box = document.getElementById("pk-file"), btn = document.getElementById("pk-file-btn");
    if (!box || !btn) return;
    var show = function () { box.hidden = false; };
    if (NS.city3d && NS.city3d.ready && NS.city3d.ready()) show();
    document.addEventListener("oldnews:city-ready", show);
    btn.addEventListener("click", function () { toggle(false); if (NS.city3d && NS.city3d.fileReport) NS.city3d.fileReport(); });
  }
  NS.pocket = { setupFile: setupFile, setup: setup, dockRect: dockRect, arrive: arrive, open: function () { toggle(true); } };
})(window.OLDNEWS);
