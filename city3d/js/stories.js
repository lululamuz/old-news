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

export const STORIES = {
  residence: {
    title: "Integrated Residence", kicker: "Apartments · floors 3–5",
    main: P("RESIDENCE · INTERIOR WIDE SHOT"),
    hotspots: [
      { x: 0.22, y: 0.58, label: "The front door", text: `${T("DETAIL")}. A private front door off a shared, daylit corridor.` },
      { x: 0.62, y: 0.4, label: "The recessed balcony", text: `${T("DETAIL")}. Deep, screened, overlooked by no one.` },
      { x: 0.82, y: 0.7, label: "The call point", text: `${T("DETAIL")}. Help at the press of a button — used when wanted, never watching.` }
    ],
    intro: T("INTRO"), brief: "Independent living, privacy, care one lift ride away, the amenities floor, what ageing at home looks like now.",
    voice: { label: P("RESIDENT PORTRAIT"), name: "Resident — name to come", role: "Lives on the fourth floor", quote: "QUOTE PLACEHOLDER — a line in the resident's own words." },
    ask: [
      { q: "Do you ever feel lonely?", a: answer("Company when wanted, quiet when not.") },
      { q: "What happens when you need help?", a: answer("Integrated care on the first floor; nurses come up; the call point."), photo: P("DETAIL / OBJECT · THE CALL POINT") },
      { q: "What does a normal day look like?", a: answer("Morning, the market downstairs, the amenities floor, evening."), photo: P("DAY IN THE LIFE · CORRIDOR") },
      { q: "Why do you still choose to live alone?", a: answer("Independence, a front door of one's own.") }
    ],
    explore: [
      { label: "The amenities floor", text: `${T("SPACE")}. Laundry, library, workshop, a corner for visiting grandchildren.`, photo: P("AMENITIES FLOOR · WIDE SHOT") },
      { label: "A private flat", text: `${T("SPACE")}. Step-free, wide doors, a kitchen at the right height, curtains and screens for privacy.` }
    ],
    cards: [
      { title: "Integrated care", text: system("Nurses, a GP room and physiotherapy on the first floor; care comes to the flat when needed.") },
      { title: "How the building works", text: system("Vertical neighbourhood: shops and care below, homes above, shared floors in between, lifts to every level.") }
    ],
    gallery: [P("SHARED CORRIDOR"), P("THE ROOF GARDEN")]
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
