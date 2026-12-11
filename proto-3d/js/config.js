// OLD NEWS — 3D architectural model prototype: everything that is data, not code.
// Camera, interaction and navigation read only from here, never from how the model was made.

export const config = {
  // Where the building comes from. "procedural" = built in js/model/residence.js.
  // "glb" = a Blender export; its nodes must carry the COMPONENT names below (or map them in nameMap).
  model: {
    source: "procedural",
    glbUrl: "assets/integrated-residence.glb",
    nameMap: {}            // e.g. { GlobalKitchen: "GK_Interior_v3" } if Blender names differ
  },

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
