// OLD NEWS — the city. Everything that is data, not code: places, narrative chapters, encounters, mobility, light.
// Camera, interaction and story read from here; how a building is modelled (code or Blender GLB) does not matter.

export const config = {
  // ---------------------------------------------------------------- the Integrated Residence model
  model: {
    // the residence appears at once as the light code model and is swapped for the Blender slice when that has loaded
    source: "slice",              // "slice" (Blender, lazy) | "glb" (Blender v1) | "procedural"
    urls: {
      glb: "assets/integrated-residence.gltf.json",
      slice: "assets/v2/integrated-residence-v2.gltf.json"
    },
    get glbUrl() { return this.urls[this.source] || this.urls.glb; },
    nameMap: {}
  },
  interiorLights: [
    ["MarketAndPharmacy", 10, 3.4, 2, 26, 13, 0xfff0dc], ["MarketAndPharmacy", -5.6, 3.4, 2, 20, 10, 0xffc488], ["MarketAndPharmacy", 1.8, 3.4, 4, 16, 8, 0xffc488],
    ["IntegratedCare", -4.6, 6.9, 2.4, 22, 11, 0xffc488], ["IntegratedCare", 9.5, 6.9, 1.5, 16, 10, 0xffc488],
    ["SharedAmenities", 1.5, 10.2, 2, 22, 11, 0xffc488], ["SharedAmenities", 12, 10.2, 1, 16, 9, 0xffc488],
    ["PrivateApartments", 3, 13.5, 0, 20, 12, 0xffc488], ["PrivateApartments", 3, 16.8, 0, 20, 12, 0xffc488], ["PrivateApartments", 3, 20.1, 0, 20, 12, 0xffc488],
    ["GlobalKitchen", -18.6, 4.6, 1.4, 46, 13, 0xffc27e], ["GlobalKitchen", -18.6, 3.4, -2.6, 26, 8, 0xffd2a0], ["GlobalKitchen", -15.1, 3.4, 5.2, 18, 8, 0xffc27e], ["GlobalKitchen", -22.1, 3.4, 5.0, 18, 8, 0xffc27e]
  ],
  elevatorLevels: [0, 4.4, 7.7, 11.0, 14.3, 17.6],
  // residence façades that open (panels = their children); also tells the loader which materials to keep separate
  cutaway: { FrontFacade: { move: [0, -0.6, 7], stagger: 0.07 }, SideFacade: { move: [6, -0.4, 0], stagger: 0.07 } },
  components: ["Roof", "FrontFacade", "SideFacade", "StructuralFrame", "PrivateApartments", "IntegratedCare",
    "SharedAmenities", "GlobalKitchen", "MarketAndPharmacy", "Elevator", "RooftopGarden"],

  quality: { ambientOcclusion: false, shadowMapSize: 4096, shadowExtent: 175, maxPixelRatio: 2 },

  // ---------------------------------------------------------------- camera stations for the whole city
  views: {
    overview: { position: [205, 215, 335], target: [0, 0, 4], fov: 24,
      limits: { minDistance: 70, maxDistance: 620, minPolar: 0.3, maxPolar: 1.32, azimuth: [-Infinity, Infinity] } }
  },
  bounds: { min: [-165, 0, -130], max: [165, 40, 135] },

  // ---------------------------------------------------------------- the six official field locations (+ the arrival point)
  // kind: building (focus → cutaway → rooms) | outdoor (focus → spots, no cutaway) | point (a spot in the street)
  places: [
    { id: "residence", name: "Integrated Residence", kind: "building", module: "residence", origin: [0, 0], rot: 0, official: true,
      blurb: "Independence without isolation. Private homes, shared rooms, care, healthcare and everyday shops in one ordinary residential building — the way most people in the city live." },
    { id: "exchange", name: "Shopping Mall", sub: "Exchange Hub", kind: "building", module: "exchange", origin: [-108, 64], rot: Math.PI, official: true,
      blurb: "The neighbourhood shopping centre. Its first floor is the Exchange Hub: workshops, repairs, everyday skills and people swapping what they know." },
    { id: "bathhouse", name: "Bathhouse", kind: "building", module: "bathhouse", origin: [108, 68], rot: Math.PI, official: true,
      blurb: "A public bathhouse for a whole afternoon: baths and saunas, heated floors to lie on, food, games, books and naps." },
    { id: "afterhours", name: "After Hours", kind: "building", module: "afterhours", origin: [-6, -92], rot: 0, official: true,
      blurb: "A listening bar and a small club behind a quiet front. It keeps to itself until dark." },
    { id: "garden", name: "Community Garden", kind: "outdoor", module: "garden", origin: [4, 70], rot: Math.PI, official: true,
      blurb: "Shared beds between the kindergarten and the care home. Anyone can take a plot." }
  ],

  // rooms / spots. anchor + view are in the place's local coordinates (the building's front faces local +z).
  // encounter: an id in `encounters`; places without one can be looked at, not entered.
  locations: [
    // Integrated Residence (world coordinates = local, origin 0,0)
    { id: "global-kitchen", place: "residence", name: "Global Kitchen", floor: "Ground & first floor", encounter: "global-kitchen",
      blurb: "There's always room at the table. A neighbourhood dining room for every generation, with an open kitchen and today's guest chef.",
      anchor: [-18.5, 3.2, 2.5], view: { position: [-9, 7.5, 21], target: [-18.6, 2.4, 0.6] }, hit: [15, 7.6, 15], hitAt: [-18.6, 3.2, 1.6] },
    // Global Kitchen's three areas (js/guides/kitchen.js): no pins of their own, a camera view each
    { id: "gk-dining", place: "residence", name: "The Dining Room", floor: "Ground floor", hidden: true,
      anchor: [-18.6, 1.4, 2.6], view: { position: [-12.5, 6.2, 12.5], target: [-18.6, 0.9, 1.4] }, hit: [15, 7.6, 15], hitAt: [-18.6, 3.2, 1.6] },
    { id: "gk-kitchen", place: "residence", name: "The Open Kitchen", floor: "Ground floor", hidden: true,
      anchor: [-18.6, 1.6, -2.8], view: { position: [-15.2, 5.6, 6.4], target: [-18.6, 1.2, -2.6] }, hit: [15, 7.6, 15], hitAt: [-18.6, 3.2, 1.6] },
    { id: "gk-chef", place: "residence", name: "Meet Today's Guest Chef", floor: "In the kitchen today", hidden: true,
      anchor: [-20.1, 1.6, -0.6], view: { position: [-17.2, 3.4, 4.6], target: [-20.1, 1.3, -1.6] }, hit: [15, 7.6, 15], hitAt: [-18.6, 3.2, 1.6] },
    { id: "market", place: "residence", name: "Market & everyday services", floor: "Ground floor", blurb: "Groceries, a café and the mobility dock at the front door.",
      anchor: [10, 2.6, 2], view: { position: [17, 6.5, 22], target: [9.5, 1.6, 0] }, hit: [11.5, 4.2, 16], hitAt: [10, 2.6, 1.6] },
    { id: "pharmacy", place: "residence", name: "Neighbourhood clinic & pharmacy", floor: "Ground floor", blurb: "A familiar doctor, prescriptions, and a chair while you wait.",
      anchor: [-6, 2.6, 2], view: { position: [-1, 6.5, 20], target: [-6, 1.6, 0] }, hit: [8.4, 4.2, 16], hitAt: [-6, 2.6, 1.6] },
    { id: "lobby", place: "residence", name: "Lobby & lifts", floor: "Ground floor", blurb: "Step-free from the street; the lifts reach every floor and the roof.",
      anchor: [1.6, 2.8, 3], view: { position: [6, 7, 21], target: [1.6, 2.4, -2] }, hit: [5.8, 4.2, 16], hitAt: [1.6, 2.8, 2.6] },
    { id: "care", place: "residence", name: "Integrated Care", floor: "First floor", blurb: "Care that comes home: a care team in the building, supported living one floor down.",
      anchor: [2, 6.2, 2], view: { position: [7, 10, 27], target: [2, 5.4, -1] }, hit: [26, 3.2, 17.5], hitAt: [3, 5.9, 1.6] },
    { id: "amenities", place: "residence", name: "Shared Amenities", floor: "Second floor", blurb: "A shared kitchen, a living room, an activity room and a quiet corner.",
      anchor: [3, 9.5, 2], view: { position: [8, 13, 27], target: [3, 8.8, -1] }, hit: [26, 3.2, 17.5], hitAt: [3, 9.2, 1.6] },
    { id: "apartments", place: "residence", name: "Apartments", floor: "Floors 3–5", encounter: "residence",
      blurb: "Private homes. A 78-year-old resident invites you in for tea.",
      anchor: [3, 13, 3], view: { position: [10, 17, 30], target: [3, 13.5, -1] }, hit: [26, 9.8, 19], hitAt: [3, 15.9, 2.6] },
    { id: "roof-garden", place: "residence", name: "Roof garden", floor: "Roof", blurb: "Planters, a pergola and a long table above the street.",
      anchor: [3, 22.4, -2], view: { position: [12, 30, 22], target: [3, 20.5, -2] }, hit: [27, 4, 15], hitAt: [3, 21.4, -4] },
    // Exchange Hub (shopping centre, local)
    { id: "exchange-hub", place: "exchange", name: "Exchange Hub", floor: "First floor", encounter: "exchange",
      blurb: "Knowledge goes both ways. An everyday life lab, a repair studio, a digital studio and a library of things worth passing on.",
      anchor: [0, 7.4, 6], view: { position: [9, 7.4, 36], target: [-2, 5.6, 12] }, hit: [44, 4.4, 26], hitAt: [0, 6.6, 4] },
    // Exchange Hub's five sections (js/guides/exchange.js): camera views onto what the floor already holds, no pins
    { id: "xh-life", place: "exchange", name: "Everyday Life Lab", floor: "First floor", hidden: true,
      anchor: [-4, 5.6, 20], view: { position: [4, 8.6, 34], target: [-5, 5.0, 19] }, hit: [44, 4.4, 26], hitAt: [0, 6.6, 4] },
    { id: "xh-repair", place: "exchange", name: "Repair Studio", floor: "First floor", hidden: true,
      anchor: [-8.5, 5.6, 17], view: { position: [-1.5, 8.2, 31], target: [-9, 5.2, 17] }, hit: [44, 4.4, 26], hitAt: [0, 6.6, 4] },
    { id: "xh-digital", place: "exchange", name: "Digital Studio", floor: "First floor · back", hidden: true,
      anchor: [18, 5.6, -16], view: { position: [19, 8.2, 8], target: [18, 5.0, -16] }, hit: [44, 4.4, 26], hitAt: [0, 6.6, 4] },
    { id: "xh-library", place: "exchange", name: "Knowledge Library", floor: "First floor", hidden: true,
      anchor: [23, 5.6, 18], view: { position: [26, 8.6, 35], target: [23, 5.2, 17] }, hit: [44, 4.4, 26], hitAt: [0, 6.6, 4] },
    { id: "xh-mentor", place: "exchange", name: "Meet the Mentor", floor: "Repair Studio", hidden: true,
      anchor: [-9, 5.6, 22.5], view: { position: [-5, 6.8, 29.5], target: [-9, 5.3, 22] }, hit: [44, 4.4, 26], hitAt: [0, 6.6, 4] },
    { id: "mall-shops", place: "exchange", name: "Shops", floor: "Ground floor", blurb: "A grocer, a bakery, a bookshop and a shoe repairer around the atrium.",
      anchor: [-12, 2.6, 10], view: { position: [-2, 3.4, 38], target: [-12, 1.8, 8] }, hit: [44, 4.4, 26], hitAt: [0, 2.2, 4] },
    { id: "mall-top", place: "exchange", name: "Food hall", floor: "Second floor", blurb: "Counters from everywhere and tables under the skylight.",
      anchor: [8, 11.6, 4], view: { position: [16, 12.4, 38], target: [4, 10.2, 8] }, hit: [44, 4.4, 26], hitAt: [0, 11, 4] },
    // Bathhouse (local)
    { id: "bath-lounge", place: "bathhouse", name: "Social Lounge", floor: "Ground floor", encounter: "bathhouse",
      blurb: "Warm floors and mats, people talking, sleeping, playing cards, eating eggs from the kiln.",
      anchor: [8, 2.4, 6], view: { position: [20, 9, 34], target: [8, 1.2, 6] }, hit: [24, 4.5, 22], hitAt: [13, 2.4, 11] },
    { id: "bath-pools", place: "bathhouse", name: "Bathing & Thermal Rooms", floor: "Ground floor", blurb: "Hot, warm and cold pools, washing stations and two clay saunas.",
      anchor: [-12, 2.2, 4], view: { position: [-2, 9, 32], target: [-12, 0.8, 4] }, hit: [24, 4.5, 22], hitAt: [-13, 2.4, 11] },
    { id: "bath-upper", place: "bathhouse", name: "Massage & Relaxation", floor: "First floor", blurb: "Reading tables, reclining chairs and quiet sleeping rooms.",
      anchor: [0, 6.4, -8], view: { position: [12, 14, 22], target: [0, 5.4, -10] }, hit: [50, 4, 22], hitAt: [0, 6.6, -11] },
    // Bathhouse: three camera views onto corners of the lounge (js/guides/bathhouse.js); no pins of their own
    { id: "bath-gaming", place: "bathhouse", name: "Gaming Room", floor: "Ground floor · dry side", hidden: true,
      anchor: [19, 1.4, 11], view: { position: [24, 6, 28], target: [19, 1.0, 11] }, hit: [24, 4.5, 22], hitAt: [13, 2.4, 11] },
    { id: "bath-dining", place: "bathhouse", name: "Dining Area", floor: "Ground floor · dry side", hidden: true,
      anchor: [12, 1.4, 14], view: { position: [9, 6.5, 30], target: [12, 1.0, 14] }, hit: [24, 4.5, 22], hitAt: [13, 2.4, 11] },
    { id: "bath-regulars", place: "bathhouse", name: "Meet the Regulars", floor: "The card tables", hidden: true,
      anchor: [19.7, 1.4, 4], view: { position: [23, 5.5, 16], target: [19.7, 1.0, 4] }, hit: [24, 4.5, 22], hitAt: [13, 2.4, 11] },
    // After Hours (local)
    { id: "listening-bar", place: "afterhours", name: "Listening Bar", floor: "Ground floor", encounter: "afterhours",
      blurb: "A walnut bar, a wall of records and two big speakers. Conversation at speaking volume.",
      anchor: [-5, 2.4, 3], view: { position: [4, 7, 22], target: [-5, 1.6, 0] }, hit: [14, 4, 18], hitAt: [-5, 2, 1] },
    { id: "club", place: "afterhours", name: "Dance Floor", floor: "Ground floor, back", blurb: "A small dance floor, a booth and soft coloured light.",
      anchor: [7, 2.4, -2], view: { position: [14, 8, 20], target: [7, 1.4, -3] }, hit: [12, 4, 18], hitAt: [7, 2, -1] },
    // After Hours: two camera views onto what is already there (js/guides/afterhours.js); no pins of their own
    { id: "ah-chill", place: "afterhours", name: "Chill Room", floor: "Ground floor · the armchairs", hidden: true,
      anchor: [-6, 1.4, 5], view: { position: [0, 5, 18], target: [-6, 1.0, 5] }, hit: [14, 4, 18], hitAt: [-5, 2, 1] },
    { id: "ah-dj", place: "afterhours", name: "Meet the DJ", floor: "The booth", hidden: true,
      anchor: [9, 1.6, -9.5], view: { position: [9.5, 4.5, 4], target: [9, 1.4, -9.5] }, hit: [12, 4, 18], hitAt: [7, 2, -1] },
    // Community Garden (local, outdoor)
    { id: "garden-beds", place: "garden", name: "Community Garden", floor: "Outdoors", encounter: "garden",
      blurb: "Raised beds at standing and sitting height, a glasshouse, a long table under the pergola.",
      anchor: [2, 1.6, -2], view: { position: [14, 12, 26], target: [2, 0.5, -4] }, hit: [36, 3, 34], hitAt: [2, 1, -4] },
    { id: "kindergarten", place: "garden", name: "Kindergarten", floor: "Next door", blurb: "Children come through the gate to water the low beds.",
      anchor: [-34, 11.5, -5], view: { position: [-10, 26, 44], target: [-34, 3, -1] }, hit: [26, 13, 36], hitAt: [-34, 5.5, -1], direct: true },
    { id: "care-home", place: "garden", name: "Residential care", floor: "Next door", blurb: "Its terrace opens straight onto the garden path.",
      anchor: [40, 12.5, -2], view: { position: [-4, 30, 68], target: [40, 5, -2] }, hit: [22, 12, 50], hitAt: [40, 5.5, -2], direct: true },
    // the arrival point (a HOP! stop on the avenue in front of the residence) — world coordinates
    { id: "arrival", place: null, name: "HOP! stop", floor: "Avenue", encounter: "intro", hidden: true,
      blurb: "Where the reporter gets off.", anchor: [6, 1.6, 13.2], view: { position: [16, 6, 30], target: [5, 1.4, 12.5] } }
  ],

  // ---------------------------------------------------------------- narrative: a semi-linear day, driven by the story (no clock)
  // Triggers are configurable: advance.when = "encounters" (count of finished encounters from `of`) | "manual" | "encounter" (one id)
  // advance.mode = "offer" (a quiet button appears) | "auto" (moves on by itself, after a short pause)
  chapters: [
    { id: "intro", time: "morning", label: "Arrival", open: [], start: { encounter: "intro", delay: 2.5 },
      advance: { when: "encounter", id: "intro", mode: "auto", next: "day" } },
    { id: "day", time: "day", label: "Daytime — go where you like", open: ["residence", "global-kitchen", "exchange", "bathhouse"],
      advance: { when: "manual", mode: "offer", offer: "Let the evening come", next: "night" } },   // nothing has to be finished first
    { id: "night", time: "night", label: "After dark", open: ["afterhours"], via: "evening",
      advance: { when: "manual", mode: "offer", offer: "Wait for the morning", next: "morning" } },
    { id: "morning", time: "morning", label: "The next morning", open: ["garden"],
      advance: { when: "encounter", id: "garden", mode: "offer", offer: "Close the notebook", next: null } }
  ],
  // the daytime light follows exploration, not a clock: it starts in the morning and moves on with each destination
  // the reader looks into (morning → late morning → midday → afternoon → early evening). Night stays a choice.
  daylight: { of: ["residence", "global-kitchen", "exchange-hub", "bathhouse", "garden"], steps: ["morning", "lateMorning", "day", "afternoon", "evening"] },
  // what a closed place says (never "locked")
  notYet: { afterhours: "Quiet until after dark." },

  // ---------------------------------------------------------------- encounters (temporary, replaceable placeholders)
  // src: a video file (mp4/webm). null = a timed placeholder that behaves exactly like a video.
  // subtitles: a .vtt file for real footage, or inline cues [{ start, end, text }] for the placeholder.
  // stops: pause at `at` seconds and offer choices. choice.clip (optional) plays first; then the main video resumes.
  // record: every choice is written to Field Records in the magazine.
  encounters: {
    // The Unexpected Guide: a finished film, played by the magazine (config.films["unexpected-guide"]); it ends at
    // the Global Kitchen. The placeholder below only runs where the city is opened on its own.
    intro: { title: "The Unexpected Guide", place: "On the avenue", film: "unexpected-guide", src: null, duration: 48, subtitles: placeholderSubs(48),
      stops: [{ id: "q1", at: 16, prompt: "[Reporter's opening line — placeholder]", choices: [
        { id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }, { id: "c", label: "[Response option C]" }] },
        { id: "q2", at: 33, prompt: "[Second moment — placeholder]", choices: [{ id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }] }],
      note: "First character: every choice resumes the same video — she interrupts the reporter and keeps talking." },
    residence: { title: "Integrated Residence", place: "Apartments", src: null, duration: 40, subtitles: placeholderSubs(40),
      stops: [{ id: "q1", at: 18, prompt: "[Question — placeholder]", choices: [{ id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }] }] },
    "global-kitchen": { title: "Global Kitchen", place: "Global Kitchen", src: null, duration: 40, subtitles: placeholderSubs(40),
      stops: [{ id: "q1", at: 20, prompt: "[Question — placeholder]", choices: [{ id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }] }] },
    exchange: { title: "Exchange Hub", place: "Exchange Hub", src: null, duration: 40, subtitles: placeholderSubs(40),
      stops: [{ id: "q1", at: 20, prompt: "[Question — placeholder]", choices: [{ id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }] }] },
    bathhouse: { title: "Bathhouse", place: "Bathhouse", src: null, duration: 40, subtitles: placeholderSubs(40),
      stops: [{ id: "q1", at: 20, prompt: "[Question — placeholder]", choices: [{ id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }] }] },
    afterhours: { title: "After Hours", place: "Listening bar", src: null, duration: 44, subtitles: placeholderSubs(44),
      stops: [{ id: "q1", at: 22, prompt: "[Question — placeholder]", choices: [{ id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }] }] },
    garden: { title: "Community Garden", place: "Community Garden", src: null, duration: 40, subtitles: placeholderSubs(40),
      stops: [{ id: "q1", at: 20, prompt: "[Question — placeholder]", choices: [{ id: "a", label: "[Response option A]" }, { id: "b", label: "[Response option B]" }] }] }
  },

  // ---------------------------------------------------------------- light: narrative time of day (no real clock)
  // bg: the bright paper around the model, matched to the magazine (day = the cover's lemon yellow)
  times: {
    morning: { fog: 0xe6e5e0, clock: "08:10", sun: [-120, 70, 90], sunColor: 0xffe2c0, sun_i: 2.3, hemiSky: 0xeef0f4, hemiGround: 0x8a7e6c, hemi_i: 0.8, bg: 0xf6f8ae, exposure: 0.86,
      windows: 0.15, lamps: 0, neon: 0, interior: 0.7, env: 0.9 },
    day: { fog: 0xe2e0da, clock: "13:20", sun: [-60, 120, 70], sunColor: 0xfff1de, sun_i: 2.8, hemiSky: 0xf4efe6, hemiGround: 0x857a68, hemi_i: 0.85, bg: 0xf1f65b, exposure: 0.84,
      windows: 0.05, lamps: 0, neon: 0, interior: 0.6, env: 1 },
    evening: { fog: 0xcfc0b6, clock: "18:40", sun: [140, 40, 60], sunColor: 0xffa060, sun_i: 1.7, hemiSky: 0xd8b8a8, hemiGround: 0x5a4a44, hemi_i: 0.55, bg: 0xff9f86, exposure: 0.92,
      windows: 0.7, lamps: 0.7, neon: 0.5, interior: 1.1, env: 0.45 },
    night: { fog: 0x1d2750, clock: "22:50", sun: [80, 140, -60], sunColor: 0x8ea4d8, sun_i: 0.35, hemiSky: 0x3a4566, hemiGround: 0x15161c, hemi_i: 0.26, bg: 0x1d2750, exposure: 1.0,
      windows: 1.0, lamps: 1.0, neon: 1.0, interior: 1.6, env: 0.12 }
  },

  // ---------------------------------------------------------------- mobility on the avenues (lane centre lines, metres)
  mobility: {
    // lane centres come from the street section (model/city/streetplan.js): HOP! lanes at 2.75 m from the kerb,
    // POP! slow lanes at 0.7 m. Directions are consistent across the network (each street: one lane each way).
    routes: {
      // district roads: HOP! Pro (and Minis passing through)
      loopA: { points: [[-150, 20.95], [150, 20.95], [150, 18.25], [-150, 18.25]], closed: true, level: "district" },
      loopB: { points: [[-150, -60.55], [150, -60.55], [150, -63.25], [-150, -63.25]], closed: true, level: "district" },
      // neighbourhood roads: HOP! Mini, round the central neighbourhood and along the cross streets
      ring: { points: [[56.55, 18.25], [-56.55, 18.25], [-56.55, -60.55], [56.55, -60.55]], closed: true, level: "neighbourhood" },
      crossC: { points: [[-56.55, 125], [-56.55, -120], [-59.25, -120], [-59.25, 125]], closed: true, level: "neighbourhood" },
      crossD: { points: [[56.55, -120], [56.55, 125], [59.25, 125], [59.25, -120]], closed: true, level: "neighbourhood" },
      // POP! slow lanes along the kerbs
      slowA0: { points: [[-150, 16.2], [150, 16.2]], closed: false, pingpong: true, level: "slow" },
      slowA1: { points: [[-150, 23.0], [150, 23.0]], closed: false, pingpong: true, level: "slow" },
      slowB0: { points: [[-150, -65.3], [150, -65.3]], closed: false, pingpong: true, level: "slow" },
      slowB1: { points: [[-150, -58.5], [150, -58.5]], closed: false, pingpong: true, level: "slow" },
      slowC1: { points: [[-54.5, -120], [-54.5, 125]], closed: false, pingpong: true, level: "slow" },
      slowD0: { points: [[54.5, -120], [54.5, 125]], closed: false, pingpong: true, level: "slow" }
    },
    // speeds in m/s, scaled down from the concept figures (POP! 6–10 km/h, Mini 15–25 km/h, Pro 25–40 km/h)
    fleet: [
      { type: "hopPlus", route: "loopA", speed: 8.0, offset: 0.05 },
      { type: "hopPlus", route: "loopA", speed: 7.6, offset: 0.55 },
      { type: "hopPlus", route: "loopB", speed: 7.8, offset: 0.3 },
      { type: "hopMini", route: "ring", speed: 5.6, offset: 0.1 },
      { type: "hopMini", route: "ring", speed: 5.2, offset: 0.6 },
      { type: "hopMini", route: "crossC", speed: 5.4, offset: 0.35 },
      { type: "hopMini", route: "crossD", speed: 5.0, offset: 0.7 },
      { type: "pop", route: "slowA0", speed: 2.2, offset: 0.15 }, { type: "pop", route: "slowA0", speed: 1.9, offset: 0.6 },
      { type: "pop", route: "slowA1", speed: 2.0, offset: 0.35 }, { type: "pop", route: "slowB0", speed: 2.1, offset: 0.5 },
      { type: "pop", route: "slowB1", speed: 2.3, offset: 0.2 }, { type: "pop", route: "slowC1", speed: 2.0, offset: 0.45 },
      { type: "pop", route: "slowD0", speed: 1.8, offset: 0.7 }
    ],
    stops: []   // filled from the mobility docks in streetplan.js
  }
};

// placeholder subtitle cues: no dialogue is written here; real subtitles come with the footage (.vtt)
function placeholderSubs(duration) {
  const out = [];
  for (let t = 2, n = 1; t < duration - 3; t += 6, n++) out.push({ start: t, end: t + 4.5, text: `[Subtitle placeholder ${n}]` });
  return out;
}
