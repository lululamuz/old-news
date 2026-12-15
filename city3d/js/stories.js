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
