// OLD NEWS — 3D architectural model prototype: everything that is data, not code.
// Camera, interaction and navigation read only from here, never from how the model was made.

export const config = {
  // Where the building comes from. "procedural" = built in js/model/residence.js.
  // "glb" = a Blender export; its nodes must carry the COMPONENT names below (or map them in nameMap).
  model: {
    // "procedural" (js/model/residence.js), "glb" (Blender v1: the procedural massing re-made in Blender) or
    // "slice" (Blender vertical slice: refined facade + Global Kitchen, CC0 PBR materials and props).
    // ?model=procedural|glb|slice in the URL overrides this, for side-by-side comparison.
    source: "slice",
    urls: {
      glb: "assets/integrated-residence.gltf.json",          // the v1 GLB, converted by tools/glb_to_gltf_json.py
      slice: "assets/v2/integrated-residence-v2.gltf.json"   // Blender build_residence_v2.py, via tools/gltf_to_json.py; textures stay .jpg
    },
    get glbUrl() { return this.urls[this.source] || this.urls.glb; },
    nameMap: {}            // e.g. { GlobalKitchen: "GK_Interior_v3" } if Blender names differ
  },

  // warm interior lights for a GLB model (the procedural model brings its own; Blender lights are not exported)
  // [component, x, y, z, intensity, distance, color]
  interiorLights: [
    ["MarketAndPharmacy", 10, 3.4, 2, 26, 13, 0xfff0dc], ["MarketAndPharmacy", -5.6, 3.4, 2, 20, 10, 0xffc488], ["MarketAndPharmacy", 1.8, 3.4, 4, 16, 8, 0xffc488],
    ["IntegratedCare", -4.6, 6.9, 2.4, 22, 11, 0xffc488], ["IntegratedCare", 9.5, 6.9, 1.5, 16, 10, 0xffc488],
    ["SharedAmenities", 1.5, 10.2, 2, 22, 11, 0xffc488], ["SharedAmenities", 12, 10.2, 1, 16, 9, 0xffc488],
    ["PrivateApartments", 3, 13.5, 0, 20, 12, 0xffc488], ["PrivateApartments", 3, 16.8, 0, 20, 12, 0xffc488], ["PrivateApartments", 3, 20.1, 0, 20, 12, 0xffc488],
    ["GlobalKitchen", -18.6, 4.6, 1.4, 46, 13, 0xffc27e], ["GlobalKitchen", -18.6, 3.4, -2.6, 26, 8, 0xffd2a0], ["GlobalKitchen", -15.1, 3.4, 5.2, 18, 8, 0xffc27e], ["GlobalKitchen", -22.1, 3.4, 5.0, 18, 8, 0xffc27e]
  ],
  elevatorLevels: [0, 4.4, 7.7, 11.0, 14.3, 17.6],

  quality: {
    ambientOcclusion: false,  // GTAO post-pass (toggle in the UI; turned off automatically if it can't load)
    shadowMapSize: 2048,
    maxPixelRatio: 2
  },

  // the named parts of an Integrated Residence — the contract between procedural models and GLB files
  components: [
    "Roof", "FrontFacade", "SideFacade", "StructuralFrame", "PrivateApartments", "IntegratedCare",
    "SharedAmenities", "GlobalKitchen", "MarketAndPharmacy", "Elevator", "RooftopGarden"
  ],

  // parts that open when the model is cut away; each slides along `move` (metres) and fades
  cutaway: {
    FrontFacade: { move: [0, -0.6, 7], stagger: 0.07 },
    SideFacade: { move: [6, -0.4, 0], stagger: 0.07 }
  },

  // camera stations. position / target in metres, world space (y up, the street is +z)
  views: {
    overview: { position: [58, 40, 86], target: [-1, 6, 2], fov: 24,
                limits: { minDistance: 45, maxDistance: 170, minPolar: 0.35, maxPolar: 1.38, azimuth: [-1.35, 1.35] } },
    building: { position: [38, 27, 76], target: [-1, 9, 2], fov: 24,
                limits: { minDistance: 22, maxDistance: 110, minPolar: 0.3, maxPolar: 1.45, azimuth: [-1.25, 1.25] } },
    cutaway: { position: [19, 19, 68], target: [-1, 10, 1], fov: 24,
               limits: { minDistance: 18, maxDistance: 100, minPolar: 0.3, maxPolar: 1.5, azimuth: [-1.0, 1.0] } }
  },

  // places inside the building. `component` must match a component above (or its child, via `node`).
  // `interview: true` marks the only places with narrative content — they get an extra "go in" action.
  locations: [
    { id: "global-kitchen", name: "Global Kitchen", floor: "Ground & first floor", component: "GlobalKitchen",
      blurb: "The building's shared dining room: long tables, small tables, an open kitchen anyone can cook in.",
      anchor: [-18.5, 3.2, 2.5], view: { position: [-9, 7.5, 21], target: [-18.6, 2.4, 0.6] }, interview: true },
    { id: "market", name: "Market", floor: "Ground floor", component: "MarketAndPharmacy",
      blurb: "The neighbourhood grocery, open to the street.",
      anchor: [10, 2.6, 2], view: { position: [17, 6.5, 22], target: [9.5, 1.6, 0] } },
    { id: "pharmacy", name: "Pharmacy", floor: "Ground floor", component: "MarketAndPharmacy",
      blurb: "Pharmacy and walk-in advice desk.",
      anchor: [-6, 2.6, 2], view: { position: [-1, 6.5, 20], target: [-6, 1.6, 0] } },
    { id: "lobby", name: "Lobby & lifts", floor: "Ground floor", component: "Elevator",
      blurb: "Level-access entrance, post room and the glass lift that serves every floor.",
      anchor: [1.6, 2.8, 3], view: { position: [6, 7, 21], target: [1.6, 2.4, -2] } },
    { id: "care", name: "Integrated Care", floor: "First floor", component: "IntegratedCare",
      blurb: "Day lounge, care station, consultation room and an exercise studio.",
      anchor: [2, 6.2, 2], view: { position: [7, 10, 27], target: [2, 5.4, -1] } },
    { id: "amenities", name: "Shared Amenities", floor: "Second floor", component: "SharedAmenities",
      blurb: "Laundry, library lounge, workshop and a play corner.",
      anchor: [3, 9.5, 2], view: { position: [8, 13, 27], target: [3, 8.8, -1] } },
    { id: "apartments", name: "Apartments", floor: "Third – fifth floor", component: "PrivateApartments",
      blurb: "Homes of every size, each with its own balcony.",
      anchor: [3, 13, 3], view: { position: [10, 17, 30], target: [3, 13.5, -1] } },
    { id: "garden", name: "Roof garden", floor: "Roof & fifth-floor terrace", component: "RooftopGarden",
      blurb: "Planters, a pergola and benches for whoever lives here.",
      anchor: [3, 22.4, -2], view: { position: [12, 30, 22], target: [3, 20.5, -2] } }
  ],

  cinema: {
    // when the interview film exists: { "global-kitchen": "../assets/video/global-kitchen.mp4" }
    videos: {}
  }
};
