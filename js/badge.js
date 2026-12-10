/* Renders the press pass in three sizes from one template:
   edit (on the lanyard: photo is a button, name is an input) · view (identity panel) · mini (docked). */
(function (NS) {
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // a decorative barcode, stable for a given name
  function barcode(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    var x = 0, bars = "";
    while (x < 196) {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      var w = 1 + (Math.abs(h) % 4), gap = 1 + (Math.abs(h >> 3) % 3);
      bars += '<rect x="' + x + '" y="0" width="' + w + '" height="40"/>';
      x += w + gap;
    }
    return '<svg class="badge__code" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">' + bars + "</svg>";
  }

  function render(el, o) {
    var c = NS.config.pass, mode = o.mode || "view";
    var name = (o.name || "").trim();
    var photo = o.photo
      ? '<img src="' + o.photo + '" alt="">'
      : '<span class="badge__photo-empty"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="18"/><path d="M14 96 C18 66 82 66 86 96"/></svg>' +
        (mode === "edit" ? "ADD A<br>PHOTO" : "") + "</span>";
    var photoEl = mode === "edit"
      ? '<button class="badge__photo" type="button" data-photo aria-label="' + (o.photo ? "Change your photo" : "Add a photo") + '">' + photo + "</button>"
      : '<span class="badge__photo">' + photo + "</span>";
    var nameEl = mode === "edit"
      ? '<input class="badge__name" id="badge-name" type="text" maxlength="28" autocomplete="nickname" placeholder="Your name or nickname" value="' + esc(name) + '">'
      : '<p class="badge__name">' + (name ? esc(name) : "Guest Reporter") + "</p>";

    el.innerHTML =
      '<span class="badge__slot" aria-hidden="true"></span>' +
      '<p class="badge__mast">OLD NEWS</p>' +
      '<p class="badge__cred"><svg viewBox="-100 -100 200 200" aria-hidden="true"><use href="#burst-shape"/></svg>OFFICIAL PRESS CREDENTIAL</p>' +
      '<div class="badge__mid">' + photoEl +
        '<div class="badge__info">' +
          '<p class="badge__role">' + esc(c.role) + "</p>" +
          (mode === "edit" ? '<label class="badge__name-label" for="badge-name">NAME</label>' : '<p class="badge__name-label">NAME</p>') +
          nameEl +
          '<p class="badge__meta">' + esc(c.issue) + '<span class="badge__issue">' + esc(c.theme) + "</span></p>" +
        "</div>" +
      "</div>" +
      '<p class="badge__band">' + esc(c.access) + "</p>" +
      '<div class="badge__foot">' + barcode(name || "guest") + '<p class="badge__motto">' + esc(c.motto) + "</p></div>" +
      '<div class="badge__stamp" aria-hidden="true"><svg viewBox="-100 -100 200 200"><use href="#burst-shape"/></svg><span>ISSUED<br>2060</span></div>';
  }

  NS.badge = { render: render };
})(window.OLDNEWS);
