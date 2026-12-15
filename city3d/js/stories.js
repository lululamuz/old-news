// What a reader finds after GO IN: a photo-and-text visit, one per destination (js/story.js renders it).
// Everything here is a placeholder, labelled as such, ready to be replaced with final photographs and writing.
//
// Shape of a story:
//   title, kicker            the space and where it is
//   main                     label of the main photograph; hotspots on it: { x, y (0–1), label, text }
//   intro                    the short intro (and `brief`: what the final text should cover — shown small)
//   voice                    the resident / character: { label (portrait), name, role, quote }
//   ask                      "What would you like to ask?" — questions: { q, a, photo? } (each answer opens below)
//   explore                  things to look at more closely: { label, text, photo? }
//   cards                    system cards: { title, text }
//   gallery                  secondary photographs
const T = (what) => `TEXT PLACEHOLDER — ${what}`;
const P = (what) => `PHOTO PLACEHOLDER — ${what}`;
const answer = (about) => `${T("INTERVIEW RESPONSE")}. ${about}`;
const system = (about) => `${T("SYSTEM EXPLANATION")}. ${about}`;

// The Integrated Residence: five scenes, attached to the building's own spaces (finished copy, issue 001).
// Photographs: city3d/assets/stories/residence_0N_*.jpg — until a file is there, a labelled placeholder shows.
const RESIDENCE = {
  title: "Integrated Residence", lede: "Independence without isolation.",
  text: [
    "A home is still a home, regardless of how much support its resident needs.",
    "Integrated residences bring private living, shared facilities, healthcare and care services into the same neighbourhood. Residents can remain connected to familiar people and places as their needs change.",
    "This building is not a retirement community. It is an ordinary residential building where people of different generations live alongside one another."
  ]
};
const IMG = (f, label) => ({ src: `assets/stories/${f}`, label: `PHOTO — ${f}`, alt: label });

export const STORIES = {
  residence: {
    building: RESIDENCE, scene: "Scene 01 — Private residence", kicker: "Apartments · floors 3–5",
    title: "A Home of Her Own", image: IMG("residence_01_private.jpg", "A 78-year-old resident in her apartment, among books and plants"),
    interview: {
      label: "Resident interview / age 78",
      setting: ["You are invited into the home of a 78-year-old resident who has lived alone for several years. Books, plants and familiar objects fill the quiet apartment.",
        "She puts down her book and welcomes you inside."],
      greeting: "I live alone. I quite like it, actually. Would you like some tea?",
      questions: [
        { q: "Do you ever feel lonely?", a: "Sometimes. Everyone does, don't they? But living alone and being lonely are two different things. I have friends downstairs, neighbors I can visit, and days when I'd rather not see anybody. I like being able to decide." },
        { q: "What happens when you need help?", a: "I ask for it. There's a care team in the building, and my doctor can visit me at home. I don't have to move somewhere else just because I need a little more help than I used to." },
        { q: "What does a typical day look like?", a: "I wake up whenever I feel like it. I make breakfast, read, water my plants, and sometimes go downstairs for lunch. Yesterday I spent the entire afternoon doing absolutely nothing. It was wonderful." },
        { q: "Have you always wanted to live alone?", a: "Not always. I lived with my husband for most of my life. After he passed away, people assumed I would move in with my family. But I wanted to stay here. This is my home, too." },
        { q: "What's the biggest difference between growing older now and when you were younger?", a: "When I was younger, people talked about independence as if it meant never needing anybody. Now I think independence means being able to make your own decisions, even when you need somebody's help." }
      ]
    },
    explore: { title: "Explore the space", items: [
      { title: "Privacy", text: ["Private homes remain private. Recessed balconies, opaque walls, curtains and adjustable screens allow residents to control their exposure to the outside world."] },
      { title: "Accessible Design", text: ["Step-free entrances, wide circulation spaces, adaptable furniture and accessible bathrooms support residents with different physical abilities."] },
      { title: "HOME DOT", text: ["Residents may choose to use an AI-assisted home support system for reminders, healthcare coordination and requesting assistance.",
        "Participation is voluntary. Personal information remains private, and residents can access assistance without using the digital system."] }
    ] }
  },

  "res-care": {
    building: RESIDENCE, scene: "Scene 02 — Integrated care", kicker: "Integrated Care · first floor",
    title: "Care Comes Home", image: IMG("residence_02_care.jpg", "Integrated care in the residence"),
    intro: ["Needing assistance no longer automatically means leaving one's home, neighborhood or social circle.",
      "Care services are integrated into ordinary residential life.",
      "Some residents receive occasional assistance in their own apartments. Others choose to live in more supported residential spaces within the same building."],
    explore: { title: "Explore the system", numbered: true, items: [
      { title: "Care at Home", text: ["Care professionals visit residents who need assistance with daily activities, rehabilitation or personal care. Support adapts to the individual instead of requiring every resident to follow the same routine."] },
      { title: "Supported Living", text: ["Residents who require more continuous assistance can access supported residential units within the building or neighborhood.",
        "These spaces prioritize domestic comfort, privacy and personal belongings rather than an institutional atmosphere."] },
      { title: "Continuity of Community", text: ["A change in physical ability does not have to mean losing familiar neighbors, favorite shops or established friendships.",
        "Residents remain part of the same community while receiving different levels of support."] },
      { title: "Choice and Dignity", text: ["Care is provided with the resident's consent. Receiving care does not remove their right to decide how they spend their time, whom they see or how they live."] }
    ] },
    quote: "Support should change around a person, rather than asking the person to change their entire life around support."
  },

  "res-amenities": {
    building: RESIDENCE, scene: "Scene 03 — Shared amenities", kicker: "Shared Amenities · second floor",
    title: "Together, When We Want To Be", image: IMG("residence_03_amenities.jpg", "The shared amenities floor"),
    intro: ["The shared amenities floor offers residents somewhere to spend time outside their private homes without having to leave the building.",
      "It is a flexible extension of everyday living, not a compulsory social program."],
    explore: { title: "Explore the space", items: [
      { title: "Shared Kitchen", text: ["Residents can prepare meals together, exchange recipes, or simply enjoy a cup of tea with a neighbor.", "Cooking and participation are optional."] },
      { title: "Common Living Room", text: ["Comfortable seating, books, games and small gathering spaces accommodate both conversation and quiet individual activities.", "Being alone in a shared space is welcome."] },
      { title: "Activity Room", text: ["Residents can organize workshops, small celebrations, exercise sessions and other activities according to their own interests.", "Activities are not categorized by age."] },
      { title: "Quiet Corner", text: ["A less stimulating area provides space for reading, resting or spending time alone.", "Social connection does not have to mean constant interaction."] }
    ] },
    quote: "A community should be available to you, not demanded of you."
  },

  "res-clinic": {
    building: RESIDENCE, scene: "Scene 04 — Neighborhood clinic", kicker: "Clinic & pharmacy · ground floor",
    title: "Healthcare, Closer to Home", image: IMG("residence_04_clinic.jpg", "The neighborhood clinic"),
    intro: ["Routine healthcare is integrated into the neighborhood rather than concentrated exclusively in large hospitals.",
      "A familiar primary care team supports residents over time, with home visits available when necessary."],
    explore: { title: "Explore the system", numbered: true, items: [
      { title: "A Familiar Doctor", text: ["Residents have an ongoing relationship with a primary care team that understands their medical history and individual circumstances."] },
      { title: "Optional Health Assistance", text: ["With the resident's permission, an AI-assisted system can organize relevant health information, identify potential concerns and help coordinate appointments.",
        "AI supports medical professionals. It does not independently diagnose or replace them."] },
      { title: "Home Visits", text: ["When appropriate, healthcare professionals can visit residents at home, reducing unnecessary travel and making care more accessible."] },
      { title: "Hospital Connection", text: ["Complex examinations, specialist treatment and emergencies remain the responsibility of larger medical institutions connected to the neighborhood care network."] },
      { title: "Non-Digital Access", text: ["Residents can request appointments and assistance in person or by telephone. Access to healthcare does not depend on owning a smartphone or sharing continuous personal data."] }
    ] },
    quote: "Getting help should not require being healthy enough to travel somewhere to get it."
  },

  "res-services": {
    building: RESIDENCE, scene: "Scene 05 — Everyday services", kicker: "Market & everyday services · ground floor",
    title: "Everyday Life, Within Reach", image: IMG("residence_05_services.jpg", "Everyday services around the residence"),
    intro: ["A neighborhood is not complete simply because it contains housing.",
      "Grocery stores, pharmacies, cafés, public seating, healthcare and mobility connections form part of the everyday infrastructure surrounding residents' homes."],
    explore: { title: "Explore the neighborhood", items: [
      { title: "Daily Essentials", text: ["Ground-floor shops provide groceries, household necessities and pharmacy services within convenient reach of residential entrances."] },
      { title: "Accessible Streets", text: ["Continuous pedestrian routes, gentle level transitions and accessible crossings support people with different mobility needs."] },
      { title: "The Rest Network", text: ["Public seating, shaded rest pockets and rest courtyards make longer journeys possible by offering opportunities to pause.", "These spaces are free to use and open to everyone."] },
      { title: "HOP! & POP!", text: ["POP! supports short personal journeys within the neighborhood.", "HOP! Mini connects nearby everyday destinations, while HOP! Pro connects residents with wider city services.",
        "Accessible pickup points connect the residential entrance to the mobility network."] },
      { title: "A Shared Neighborhood", text: ["People of different ages live, shop, travel and spend time in the same public spaces.", "Older residents are not separated into an age-specific district."] }
    ] },
    quote: "Accessibility is not an extra feature. It is what makes an ordinary day possible."
  },

  "global-kitchen": {
    title: "Global Kitchen", kicker: "Ground & first floor",
    main: P("KITCHEN · WIDE SHOT"),
    hotspots: [
      { x: 0.3, y: 0.62, label: "The long tables", text: `${T("DETAIL")}. Benches for twelve; nobody eats alone unless they want to.` },
      { x: 0.7, y: 0.45, label: "The open kitchen", text: `${T("DETAIL")}. Anyone can cook; tonight's cook signs the board.` }
    ],
    intro: T("INTRO"), brief: "Food as connection, generations at the same table, shared cooking and shared meals, everyday social life.",
    voice: { label: P("COOK PORTRAIT"), name: "Cook — name to come", role: "Cooks on Thursdays", quote: "QUOTE PLACEHOLDER — what they cook, and for whom." },
    ask: [
      { q: "Who cooks here?", a: answer("Residents, neighbours, a rota on the board."), photo: P("THE ROTA BOARD") },
      { q: "Do people eat together every day?", a: answer("Most evenings; some come only on Sundays.") },
      { q: "Why does food matter so much here?", a: answer("Recipes as memory; cooking as a reason to meet.") },
      { q: "Is this a service or a social place?", a: answer("Both, and neither: a dining room that belongs to the building.") }
    ],
    explore: [
      { label: "The shared table", text: `${T("SPACE")}. Who sits where, and how strangers end up talking.`, photo: P("SHARED TABLE") },
      { label: "Tonight's menu", text: `${T("DETAIL")}. Three dishes from three kitchens.`, photo: P("DETAIL / OBJECT · MENU") }
    ],
    cards: [
      { title: "How the kitchen is run", text: system("Shared by the residents and the neighbourhood; ingredients from the market downstairs and the community garden.") }
    ],
    gallery: [P("HANDS · COOKING"), P("AFTER DINNER")]
  },

  exchange: {
    title: "Exchange Hub", kicker: "Shopping Mall · first floor",
    main: P("EXCHANGE HUB · INTERIOR WIDE SHOT"),
    hotspots: [
      { x: 0.25, y: 0.55, label: "The sewing tables", text: `${T("DETAIL")}. Mending taught by whoever knows how.` },
      { x: 0.55, y: 0.5, label: "The repair bench", text: `${T("DETAIL")}. Radios, bicycles, a lamp that belonged to someone's mother.` },
      { x: 0.8, y: 0.65, label: "The stepped seats", text: `${T("DETAIL")}. Anyone can teach what they know for an hour.` }
    ],
    intro: T("INTRO"), brief: "Skills exchanged between generations, practical knowledge, everyday life education, learning across ages.",
    voice: { label: P("TEACHER PORTRAIT"), name: "Teacher — name to come", role: "Teaches mending on Saturdays", quote: "QUOTE PLACEHOLDER — something they learned from a student." },
    ask: [
      { q: "What kinds of things are taught here?", a: answer("Mending, repair, cooking, phones, taxes, letters."), photo: P("DETAIL / OBJECT · TOOLS") },
      { q: "Who comes here?", a: answer("All ages; teachers and learners swap places.") },
      { q: "Is this formal education?", a: answer("No certificates; a timetable on the wall.") },
      { q: "What do younger people gain from it?", a: answer("Skills nobody else teaches; time with people they would not otherwise meet.") }
    ],
    explore: [
      { label: "This week's timetable", text: `${T("DETAIL")}. Who teaches what, and when.`, photo: P("TIMETABLE BOARD") }
    ],
    cards: [{ title: "How the exchange works", text: system("Time for time: an hour taught is an hour to learn; open to everyone in the neighbourhood.") }],
    gallery: [P("A LESSON IN PROGRESS")]
  },

  bathhouse: {
    title: "Bathhouse", kicker: "Public baths",
    main: P("BATHHOUSE · WIDE SHOT UNDER THE GLASS ROOF"),
    hotspots: [
      { x: 0.35, y: 0.6, label: "The warm pool", text: `${T("DETAIL")}. Step-free entry, handrails, a lift chair for whoever wants it.` },
      { x: 0.72, y: 0.48, label: "The rest room", text: `${T("DETAIL")}. Loungers, tea, conversation or silence.` }
    ],
    intro: T("INTRO"), brief: "Rest, social life, physical ease, intimacy without stigma, ageing with pleasure and comfort.",
    voice: { label: P("REGULAR PORTRAIT"), name: "Regular — name to come", role: "Comes every Tuesday", quote: "QUOTE PLACEHOLDER — on warmth, and on bodies." },
    ask: [
      { q: "Is this mainly for health or for socializing?", a: answer("Both; most people would say both.") },
      { q: "Who comes here?", a: answer("Everyone, of every age and body.") },
      { q: "What makes this different from older models of elder care?", a: answer("Pleasure and comfort, not treatment; nobody is a patient here."), photo: P("DETAIL / OBJECT · TOWELS AND TEA") },
      { q: "Why is bathing still important?", a: answer("Touch, warmth, ritual, being among others.") }
    ],
    explore: [{ label: "The changing rooms", text: `${T("SPACE")}. Private cubicles, benches, room to take your time.` }],
    cards: [{ title: "How the baths are run", text: system("A public bath: free to enter, staff on hand, water heated by the district heat loop.") }],
    gallery: [P("STEAM"), P("THE CAFÉ")]
  },

  afterhours: {
    title: "After Hours", kicker: "Listening bar · after dark",
    main: P("AFTER HOURS · NIGHT INTERIOR"),
    hotspots: [
      { x: 0.3, y: 0.5, label: "The record wall", text: `${T("DETAIL")}. Requests welcome; bring your own.` },
      { x: 0.68, y: 0.62, label: "The small dance floor", text: `${T("DETAIL")}. Never empty after ten.` }
    ],
    intro: T("INTRO"), brief: "Nightlife; older people with style, desire, rhythm and fun; a quiet rebellion against stereotypes.",
    voice: { label: P("NIGHT OWL PORTRAIT"), name: "Regular — name to come", role: "Here most Fridays", quote: "QUOTE PLACEHOLDER — about going out." },
    ask: [
      { q: "Do older people really go out this late?", a: answer("Yes — and they leave last.") },
      { q: "What kind of place is this at night?", a: answer("Low light, good sound, a bar, dancing."), photo: P("DETAIL / OBJECT · THE BAR") },
      { q: "What did nightlife used to look like for older people?", a: answer("Early dinners; being told it was not for them.") },
      { q: "Why does this matter?", a: answer("Desire and fun do not retire.") }
    ],
    explore: [{ label: "Tonight's music", text: `${T("DETAIL")}. Who is playing, and what.` , photo: P("RECORD SLEEVES") }],
    cards: [{ title: "Getting home", text: system("Late HOP! Minis on demand; lit streets; a rest pavilion and a dock outside the door.") }],
    gallery: [P("ON THE DANCE FLOOR")]
  },

  garden: {
    title: "Community Garden", kicker: "Next to the kindergarten and the care home",
    main: P("COMMUNITY GARDEN · MORNING WIDE SHOT"),
    hotspots: [
      { x: 0.28, y: 0.62, label: "The raised beds", text: `${T("DETAIL")}. Two heights: to sit at, to stand at.` },
      { x: 0.6, y: 0.48, label: "The glasshouse", text: `${T("DETAIL")}. Seedlings, a table, a kettle.` },
      { x: 0.82, y: 0.6, label: "The children's beds", text: `${T("DETAIL")}. Watered through the kindergarten gate.` }
    ],
    intro: T("INTRO"), brief: "Care, time, slow living, generations side by side, reflection.",
    voice: { label: P("GARDENER PORTRAIT"), name: "Gardener — name to come", role: "Has a plot by the glasshouse", quote: "QUOTE PLACEHOLDER — on patience." },
    ask: [
      { q: "What grows here?", a: answer("Vegetables, herbs, flowers for the tables."), photo: P("DETAIL / OBJECT · A HARVEST") },
      { q: "Who takes care of this space?", a: answer("Plot holders, the care home, the kindergarten.") },
      { q: "Is this for food, leisure or community?", a: answer("All three, depending on the day.") },
      { q: "Why does this place feel important?", a: answer("Time moves differently here.") }
    ],
    explore: [{ label: "The pergola table", text: `${T("SPACE")}. Where the gardeners eat lunch.`, photo: P("PERGOLA · SHARED LUNCH") }],
    cards: [{ title: "How the garden is shared", text: system("Plots for anyone who asks; beds at wheelchair height; produce goes to the Global Kitchen.") }],
    gallery: [P("HANDS IN SOIL"), P("THE KINDERGARTEN GATE")]
  }
};
