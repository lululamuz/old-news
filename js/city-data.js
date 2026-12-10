/* The city — data only. Edit here to add, move or restyle anything; js/city-map.js draws it.

   World units: x 0–3200 (west→east), y 0–2200 (north→south, the ground plane). Buildings stand up
   out of the page: a building is a footprint (x, y, w, d) raised by h; you see its roof and its
   south façade, like a diorama photographed from the front.

   building fields
     id, label            guide label under the building (plain description, always readable)
     x, y, w, d, h        footprint and height
     wall, roof, trim     colours (any palette — the city isn't branded by OLD NEWS)
     win                  "grid" | "bands" | "shop" | "arches" | "round" | "none"
     sign                 { text, font: stretch|block|cut|hand|marker|ink|letter|text, color,
                            fx: misreg|halftone|jitter|neon|none, mis, size (0–1 of façade), small }
     board                rooftop billboard { text, lines:[…], font, bg, color, dots }
     extras               ["flag","clock","helipad","garden","awning","chimney","bulbs","pole","cross","heart","solar","water"]
     interview            true → a reporter can go in (see OLDNEWS.config.city.interviews)  */
window.OLDNEWS = window.OLDNEWS || {};

OLDNEWS.cityData = {
  world: { x: 0, y: -330, w: 3200, h: 2530 },

  roads: [
    // avenues (west–east) and streets (north–south); hop = painted HOP! lane
    { x1: 0, y1: 440, x2: 3200, y2: 440, w: 76, hop: true },
    { x1: 0, y1: 1020, x2: 3200, y2: 1020, w: 76 },
    { x1: 0, y1: 1600, x2: 3200, y2: 1600, w: 76, hop: true },
    { x1: 520, y1: -330, x2: 520, y2: 2200, w: 64, hop: true },
    { x1: 1200, y1: -330, x2: 1200, y2: 1020, w: 64 },
    { x1: 1200, y1: 1600, x2: 1200, y2: 2200, w: 64 },
    { x1: 1900, y1: -330, x2: 1900, y2: 2200, w: 64 },
    { x1: 2600, y1: -330, x2: 2600, y2: 2200, w: 64, hop: true }
  ],

  // a river across the south-east, with two bridges where streets cross
  river: { points: [[1700, 2240], [2100, 2060], [2600, 1915], [3000, 1820], [3260, 1780]], w: 150 },

  flats: [
    { id: "court", kind: "court", x: 930, y: 205, w: 230, d: 165, color: "#3E7DD8", line: "#FFFFFF" },
    { id: "plaza", kind: "plaza", x: 1250, y: 805, w: 610, d: 170, color: "#E8DCC4" },
    { id: "park", kind: "park", x: 560, y: 1062, w: 1300, d: 500, color: "#2F6B45" },
    { id: "dogpark", kind: "dogpark", x: 1500, y: 1290, w: 330, d: 240, color: "#8A9A4E", interview: true,
      label: "Dog Park", sign: { text: "DOG PARK", font: "hand", color: "#171313", bg: "#FFA8C5" } },
    { id: "pool", kind: "pool", x: 2310, y: 1120, w: 250, d: 160, color: "#7FB6F0" },
    { id: "popdock", kind: "dock", x: 2430, y: 800, w: 140, d: 120, color: "#F3EEDC",
      label: "POP! dock", sign: { text: "POP!", font: "block", color: "#FF4FA3", bg: "#606B20" } },
    { id: "hopdepot", kind: "dock", x: 60, y: 1940, w: 420, d: 200, color: "#E6E1D6",
      label: "HOP! depot", sign: { text: "HOP!", font: "block", color: "#FFD000", bg: "#E5281E" } }
  ],

  buildings: [
    /* ---------- north ---------- */
    { id: "apt-a", label: "Apartments", x: 60, y: 190, w: 210, d: 170, h: 300,
      wall: "#F9E6D5", roof: "#C62B27", trim: "#A5BFF5", win: "grid", extras: ["water"] },
    { id: "kinder", label: "Kindergarten", x: 300, y: 250, w: 190, d: 120, h: 120,
      wall: "#FF9DBB", roof: "#D9DC25", trim: "#606B20", win: "round", extras: ["flag"],
      sign: { text: "little giants", font: "hand", color: "#E94B2F", fx: "jitter", size: .34 } },
    { id: "school", label: "School", x: 575, y: 190, w: 330, d: 180, h: 175,
      wall: "#F2B807", roof: "#E5281E", trim: "#171313", win: "grid", extras: ["clock"],
      sign: { text: "SCHOOL", font: "block", color: "#171313", fx: "misreg", mis: "#E5281E", size: .3 } },
    { id: "library", label: "Public library", x: 1250, y: 170, w: 300, d: 200, h: 185,
      wall: "#F3EAD3", roof: "#1E4A33", trim: "#1E4A33", win: "arches",
      sign: { text: "LIBRARY", font: "stretch", color: "#1E4A33", size: .3 } },
    { id: "pharmacy", label: "Pharmacy", x: 1580, y: 240, w: 150, d: 120, h: 100,
      wall: "#FFFFFF", roof: "#1E8A4C", trim: "#1E8A4C", win: "shop", extras: ["cross"],
      sign: { text: "PHARMACY", font: "text", color: "#1E8A4C", size: .2 } },
    { id: "crumb", label: "Bakery & café", labelDy: 22, x: 1750, y: 250, w: 120, d: 110, h: 92,
      wall: "#171313", roof: "#F26A2E", trim: "#F26A2E", win: "shop", extras: ["awning"],
      sign: { text: "CRUMB.", font: "marker", color: "#F26A2E", fx: "jitter", size: .3 } },
    { id: "office-1", label: "Offices", x: 1960, y: 110, w: 200, d: 160, h: 360,
      wall: "#A9C3F2", roof: "#F9F7F1", trim: "#2B3A63", win: "bands",
      board: { lines: ["THE ORACLE."], font: "block", bg: "#3155FF", color: "#C7F000" } },
    { id: "office-2", label: "Offices", x: 2190, y: 170, w: 190, d: 150, h: 280,
      wall: "#B6BDA4", roof: "#F9E6D5", trim: "#171313", win: "grid",
      board: { lines: ["YOU’LL THANK", "ME LATER."], font: "block", bg: "#FFEDA1", color: "#241817" } },
    { id: "barber", label: "Barber", x: 2410, y: 270, w: 150, d: 100, h: 92,
      wall: "#F3EEDC", roof: "#6E7A3A", trim: "#171313", win: "shop", extras: ["pole"],
      sign: { text: "Sharp & Co.", font: "letter", color: "#171313", size: .32 } },
    { id: "hospital", label: "Hospital", x: 2660, y: 130, w: 460, d: 230, h: 250,
      wall: "#FFFFFF", roof: "#A9C3F2", trim: "#5A6E9A", win: "grid", extras: ["helipad", "cross"],
      sign: { text: "GENERAL HOSPITAL", font: "text", color: "#C9262A", size: .1 } },

    /* ---------- middle ---------- */
    { id: "care", label: "Integrated Care Residences", x: 60, y: 540, w: 420, d: 320, h: 165, interview: true,
      wall: "#F3EAD3", roof: "#1E4A33", trim: "#B7562E", win: "grid", extras: ["garden"],
      sign: { text: "The Courtyards", font: "letter", color: "#1E4A33", size: .26, small: "INTEGRATED CARE RESIDENCES" } },
    { id: "kitchen", label: "Global Kitchen", x: 570, y: 640, w: 260, d: 200, h: 135, interview: true,
      wall: "#F6EBD1", roof: "#F16A32", trim: "#174B32", win: "shop", extras: ["awning", "chimney"],
      sign: { text: "GLOBAL KITCHEN", font: "hand", color: "#174B32", fx: "misreg", mis: "#E9C424", size: .22 } },
    { id: "market", label: "Supermarket", x: 860, y: 580, w: 300, d: 260, h: 130,
      wall: "#FFD000", roof: "#FF3022", trim: "#171313", win: "shop",
      sign: { text: "MARKET HALL", font: "block", color: "#FF3022", fx: "misreg", mis: "#171313", size: .24 } },
    { id: "exchange", label: "Exchange Hub", x: 1290, y: 560, w: 360, d: 220, h: 175,
      wall: "#3155FF", roof: "#C7F000", trim: "#C7F000", win: "bands",
      sign: { text: "EXCHANGE HUB", font: "cut", color: "#C7F000", fx: "jitter", size: .22 } },
    { id: "arcade", label: "Shopping mall", x: 1960, y: 560, w: 440, d: 270, h: 185,
      wall: "#FF4FA3", roof: "#C7E52A", trim: "#171313", win: "arches",
      sign: { text: "THE ARCADE", font: "stretch", color: "#171313", fx: "halftone", size: .34 } },
    { id: "health", label: "Community health centre", x: 2660, y: 560, w: 270, d: 180, h: 125,
      wall: "#F3EEDC", roof: "#6E7A3A", trim: "#6E7A3A", win: "shop", extras: ["heart"],
      sign: { text: "Neighbourhood Health", font: "marker", color: "#6E7A3A", size: .2 } },
    { id: "clinic", label: "Clinic", x: 2960, y: 620, w: 200, d: 150, h: 112,
      wall: "#FFFFFF", roof: "#FFA8C5", trim: "#171313", win: "grid",
      sign: { text: "DENTAL + EYE", font: "stretch", color: "#171313", size: .2 } },

    /* ---------- south of the park road ---------- */
    { id: "apt-b", label: "Apartments", x: 60, y: 1090, w: 190, d: 150, h: 330,
      wall: "#E3F04A", roof: "#5E6B1E", trim: "#5E6B1E", win: "grid" },
    { id: "apt-c", label: "Apartments", x: 280, y: 1180, w: 210, d: 160, h: 235,
      wall: "#A5BFF5", roof: "#C62B27", trim: "#C62B27", win: "grid",
      board: { lines: ["OLD ENOUGH", "TO KNOW."], font: "block", bg: "#C7F000", color: "#171313" } },
    { id: "laundry", label: "Laundromat", x: 90, y: 1420, w: 190, d: 110, h: 82,
      wall: "#A9C3F2", roof: "#FFFFFF", trim: "#C9262A", win: "round",
      sign: { text: "SPIN CYCLE", font: "block", color: "#C9262A", size: .26 } },
    { id: "rec", label: "Recreation centre", x: 1960, y: 1090, w: 330, d: 200, h: 135,
      wall: "#F26A2E", roof: "#171313", trim: "#171313", win: "bands",
      sign: { text: "RECREATION", font: "stretch", color: "#FFFFFF", size: .3 } },
    { id: "florist", label: "Florist", x: 1970, y: 1400, w: 165, d: 120, h: 82,
      wall: "#FFA8C5", roof: "#6E7A3A", trim: "#6E7A3A", win: "shop", extras: ["awning"],
      sign: { text: "Petal & Stem", font: "letter", color: "#6E7A3A", size: .3 } },
    { id: "records", label: "Record shop", x: 2160, y: 1420, w: 170, d: 110, h: 92,
      wall: "#E3F04A", roof: "#FF6F59", trim: "#5E6B1E", win: "shop",
      sign: { text: "B-SIDE", font: "cut", color: "#5E6B1E", fx: "jitter", size: .34 } },
    { id: "civic", label: "Public Service Centre", x: 2660, y: 1100, w: 440, d: 230, h: 195,
      wall: "#A9C3F2", roof: "#FFFFFF", trim: "#C9262A", win: "grid", extras: ["flag", "clock"],
      sign: { text: "PUBLIC SERVICE CENTRE", font: "stretch", color: "#C9262A", size: .2 } },

    /* ---------- south ---------- */
    { id: "station", label: "Central station", x: 60, y: 1680, w: 440, d: 220, h: 155,
      wall: "#F3EAD3", roof: "#8E8A84", trim: "#171313", win: "arches", extras: ["clock"],
      sign: { text: "CENTRAL STATION", font: "stretch", color: "#171313", size: .2 } },
    { id: "apt-d", label: "Apartments", x: 600, y: 1700, w: 220, d: 170, h: 290,
      wall: "#FF9DBB", roof: "#606B20", trim: "#606B20", win: "grid",
      board: { lines: ["WHEN I WAS", "YOUR AGE."], font: "block", bg: "#9FBFFF", color: "#171313", dots: "#FF2E2E" } },
    { id: "apt-e", label: "Apartments", x: 860, y: 1720, w: 250, d: 150, h: 210,
      wall: "#F6EBD1", roof: "#174B32", trim: "#174B32", win: "grid", extras: ["garden"] },
    { id: "cinema", label: "Cinema", x: 1250, y: 1700, w: 300, d: 190, h: 165,
      wall: "#C62B27", roof: "#171313", trim: "#FFD000", win: "none", extras: ["bulbs"],
      sign: { text: "PALACE PICTURES", font: "stretch", color: "#FFD000", size: .2 } },
    { id: "afterhours", label: "After Hours", x: 1580, y: 1740, w: 240, d: 160, h: 125, interview: true,
      wall: "#171313", roof: "#3155FF", trim: "#FF4FA3", win: "none",
      sign: { text: "After Hours", font: "ink", color: "#FF4FA3", fx: "neon", size: .4 } },
    { id: "apt-f", label: "Apartments", x: 1960, y: 1690, w: 190, d: 130, h: 250,
      wall: "#C7E52A", roof: "#3155FF", trim: "#171313", win: "grid", extras: ["solar"] },
    { id: "yard", label: "Workshops & studios", x: 2680, y: 1640, w: 300, d: 110, h: 120,
      wall: "#F9E6D5", roof: "#E94B2F", trim: "#171313", win: "bands",
      sign: { text: "MAKERS’ YARD", font: "cut", color: "#E94B2F", fx: "jitter", size: .3 } }
  ],

  // crayon trees: park, avenues, riverside
  trees: (function () {
    var t = [];
    var park = [[600, 1110], [690, 1180], [640, 1290], [760, 1460], [900, 1120], [980, 1500], [1100, 1180], [1180, 1460],
                [1260, 1120], [1320, 1500], [1430, 1150], [1440, 1460], [1840, 1120], [860, 1330], [1250, 1320]];
    park.forEach(function (p) { t.push({ x: p[0], y: p[1], r: 34 + (p[0] % 3) * 6 }); });
    [700, 880, 1060, 1380, 1560, 1740, 2060, 2240, 2420].forEach(function (x) { t.push({ x: x, y: 1000 - 52, r: 20 }); });
    [2140, 2360, 2560, 2820, 3020].forEach(function (x, i) { t.push({ x: x, y: 1870 - i * 22 + (i % 2) * 8 - (x > 2600 ? 30 : 0), r: 24 }); });
    return t;
  })(),

  pond: { cx: 1000, cy: 1330, rx: 150, ry: 70 },
  fountain: { cx: 1555, cy: 890 },

  /* moving life. paths are polylines in world units; loop: true closes them; pingpong goes back and forth */
  movers: {
    hop: { path: [[540, 460], [2620, 460], [2620, 1620], [540, 1620]], loop: true, count: 3, speed: 60 },
    pop: [
      { path: [[1230, 1035], [2580, 1035]], speed: 52, color: "#FF4FA3" },
      { path: [[1915, 470], [1915, 1580]], speed: 44, color: "#C7E52A" },
      { path: [[2615, 470], [2615, 990], [2440, 990]], speed: 40, color: "#FFD000" },
      { path: [[40, 1005], [500, 1005]], speed: 38, color: "#A5BFF5" }
    ],
    walkers: [
      // sidewalks along the avenues, the plaza and the park paths
      { path: [[600, 395], [1150, 395]] }, { path: [[1270, 395], [1840, 395]] }, { path: [[2660, 395], [3150, 395]] },
      { path: [[620, 485], [1150, 485]] }, { path: [[1960, 485], [2560, 485]] },
      { path: [[1280, 960], [1840, 960]] }, { path: [[1300, 830], [1820, 830]] }, { path: [[1400, 850], [1700, 950]] },
      { path: [[600, 1075], [1840, 1075]] }, { path: [[620, 1545], [1460, 1545]] },
      { path: [[700, 1250], [1400, 1250], [1400, 1400], [700, 1400]], loop: true },
      { path: [[2000, 1555], [2560, 1555]] }, { path: [[60, 1645], [500, 1645]] }, { path: [[1240, 1645], [1840, 1645]] },
      { path: [[2700, 1060], [3150, 1060]] }, { path: [[2200, 1790], [2560, 1740]] }
    ],
    dogs: { cx: 1665, cy: 1410, rx: 120, ry: 70, count: 4 },
    boat: { path: [[3250, 1800], [2600, 1930], [2050, 2085], [1720, 2240]], speed: 16 },
    birds: 3,
    clouds: 2
  }
};
