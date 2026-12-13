/* Print Lab — a specimen sheet for art direction: every type role × every print effect × every palette.
   Open with #print-lab (Esc or × closes). Built from the same classes the pages use, so what you see
   here is exactly what the system can do. */
(function (NS) {
  var lab, built = false;
  var ROLES = [
    ["stretch", "Masthead stretch", "OLD NEWS masthead (Anton)"],
    ["block", "Chunky rounded block", "ref. Plox by Mojomox"],
    ["cut", "Paper-cut angular", "ref. Paper Kuto", "fx-jitter"],
    ["hand", "Hand-drawn caps", "ref. CS Hanoki"],
    ["marker", "Organic marker", "ref. MadInk"],
    ["ink", "Messy ink script", "ref. Strange Muse", "fx-rough"],
    ["letter", "Inkblot cursive", "ref. Onehart Script"],
    ["text", "Body & interface", "DM Sans — stays clean and readable"]
  ];
  var FX = [
    ["", "Solid ink"], ["fx-halftone", "Halftone"], ["fx-stipple", "Stipple / stochastic"], ["fx-riso", "Riso grain"],
    ["fx-misreg", "Misregistration"], ["fx-screen", "Screen-print layers"], ["fx-rough", "Rough ink edge"],
    ["fx-crayon", "Crayon / dry brush"], ["fx-bleed", "Ink bleed"], ["fx-jitter", "Irregular lettering"],
    ["fx-hover-halftone", "Hover: solid → dots"], ["fx-hover-rough", "Hover: clean → rough"]
  ];
  var PALS = ["oldnews", "acid-pop", "strange-muse", "organic-ink", "weird-editorial", "soft-collision", "printed-candy",
              "gold-red", "sky-red", "olive-pink", "forest-cream", "orange-black", "blue-chartreuse", "powder-red", "acid-coral"];
  var POSTERS = [
    ["WHEN I WAS YOUR AGE.", "block", "fx-misreg", "powder-red"],
    ["OLD NEWS.", "stretch", "fx-halftone", "weird-editorial"],
    ["YOU’LL THANK ME LATER.", "marker", "fx-crayon", "acid-pop"],
    ["OLD ENOUGH TO KNOW.", "cut", "fx-jitter", "acid-coral"],
    ["THE ORACLE.", "block", "fx-riso", "blue-chartreuse"],
    ["Mark my words.", "ink", "fx-rough", "strange-muse"],
    ["Been there, done that.", "hand", "fx-screen", "organic-ink"],
    ["New tricks, old dogs.", "letter", "fx-bleed", "olive-pink"]
  ];

  function setup() {
    lab = document.getElementById("print-lab");
    var check = function () { location.hash === "#print-lab" ? show() : hide(); };
    window.addEventListener("hashchange", check);
    lab.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    check();
  }
  function close() { history.replaceState(null, "", location.pathname + location.search); hide(); }
  function show() { build(); lab.hidden = false; document.documentElement.classList.add("lab-open"); lab.querySelector(".printlab__close").focus(); }
  function hide() { if (lab) lab.hidden = true; document.documentElement.classList.remove("lab-open"); }

  function build() {
    if (built) return;
    built = true;
    var h = '<button class="printlab__close" type="button" aria-label="Close the Print Lab">×</button>' +
      '<header class="printlab__head pal-acid-pop pal-surface"><p class="t-text printlab__kicker">OLD NEWS · ART DIRECTION</p>' +
      '<h2 class="printlab__title"><span class="t-stretch">PRINT</span> <span class="t-block fx-misreg">LAB</span> <span class="t-ink">experiments</span></h2>' +
      '<p class="printlab__intro">Experimental editorial × analog print × playful surrealism. Every effect below is a class that works on any font and any colour — and can change on hover.</p></header>';

    h += '<section class="printlab__sec"><h3 class="printlab__h">Type roles</h3><p class="printlab__note">Placeholders until licensed fonts arrive — replace one role in css/type.css and it changes everywhere.</p><div class="roles">';
    ROLES.forEach(function (r) {
      h += '<div class="role"><p class="role__meta"><b>' + r[1] + "</b><br>" + r[2] + '</p><p class="role__sample t-' + r[0] + (r[3] ? " " + r[3] : "") + '">Back in my day…</p></div>';
    });
    h += "</div></section>";

    h += '<section class="printlab__sec"><h3 class="printlab__h">Print effects</h3><div class="fxgrid">';
    FX.forEach(function (f, i) {
      var font = ["block", "stretch", "marker", "cut"][i % 4];
      h += '<figure class="fxtile pal-' + ["oldnews", "gold-red", "olive-pink", "blue-chartreuse", "forest-cream", "acid-coral"][i % 6] + ' pal-surface">' +
        '<p class="fxtile__word t-' + font + " " + f[0] + '" tabindex="' + (f[0].indexOf("hover") > -1 ? 0 : -1) + '">OLD NEWS</p><figcaption>' + f[1] + "<code>" + (f[0] || "—") + "</code></figcaption></figure>";
    });
    h += "</div></section>";

    h += '<section class="printlab__sec"><h3 class="printlab__h">Palettes</h3><div class="pals">';
    PALS.forEach(function (p) {
      h += '<div class="pal pal-' + p + '"><span style="background:var(--c-bg)"></span><span style="background:var(--c-ink)"></span><span style="background:var(--c-a)"></span><span style="background:var(--c-b)"></span><b>' + p.replace(/-/g, " ") + "</b></div>";
    });
    h += "</div></section>";

    h += '<section class="printlab__sec"><h3 class="printlab__h">Posters</h3><div class="posters">';
    POSTERS.forEach(function (p) {
      h += '<div class="poster pal-' + p[3] + ' pal-surface"><p class="poster__txt t-' + p[1] + " " + p[2] + '">' + p[0] + "</p></div>";
    });
    h += '</div><p class="printlab__note">Hand-drawn lettering and doodles (PNG/SVG from iPad) drop into the same compositions later.</p></section>';

    lab.innerHTML = h;
    lab.querySelector(".printlab__close").addEventListener("click", close);
    NS.print.apply(lab);
  }

  NS.printLab = { setup: setup };
})(window.OLDNEWS);
