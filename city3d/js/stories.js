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
