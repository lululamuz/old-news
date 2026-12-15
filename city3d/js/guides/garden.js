// OLD NEWS — Community Garden & closing editorial: the editor's copy, verbatim. Rendered by js/guide.js.
// The garden is open at any time of day (the guide never gates it); the next-morning chapter still leads here after
// After Hours. "Take a moment." opens a short photographic sequence (manual, opacity only); "Finish your field visit"
// opens the closing editorial, the reader's own field notes (read from what they actually saved) and the final page.

export const ASSETS = {
  garden_overview:   { alt: "The neighbourhood garden in morning light: raised beds and a winding path between the residences and the kindergarten's glass front", label: "Community Garden — overview" },
  garden_everyday:   { alt: "An ordinary morning in the garden: a woman resting in the sun, a man in a wheelchair, children playing by the beds, a parent with a baby", label: "An ordinary morning in the garden" },
  garden_courtyard:  { alt: "Two women tending a raised bed, children running past the kindergarten, a young family with a pram, neighbours resting on the planter edge", label: "Growing together" },
  ending_infant_eye: { alt: "An infant's eye, very close: soft lashes, smooth skin, a garden reflected in the iris", label: "An infant's eye" },
  ending_elder_eye:  { alt: "An older person's eye, very close: grey brows, the folds and freckles of the skin, a garden reflected in the iris", label: "An older person's eye" }
};

export const OVERVIEW = {
  kicker: "Outdoors · Issue No. 001", title: "Community Garden",
  image: "garden_overview",
  lede: "Another ordinary morning.",
  sub: "We were all young once.",
  text: [
    "The city is waking up.",
    "Someone is watering the plants. A child is running toward the kindergarten. Two neighbors are sitting together, enjoying the morning light.",
    "A woman is reading. Someone else is taking a walk.",
    "Nothing particularly extraordinary seems to be happening.",
    "Perhaps that is what makes it worth noticing."
  ],
  exploreTitle: "Explore the garden",
  exploreNote: "Stay as long as you like.",
  explore: [{ loc: "garden-beds", name: "Growing Together, Without Having To" }],
  also: ["kindergarten", "care-home"],
  alsoLabel: "Next door:",
  action: { open: "moment", label: "Take a moment." },
  finish: "Finish your field visit",
  takeaway: "Joyful aging should be an ordinary possibility for everyone, not an exceptional outcome reserved for the fortunate."
};

export const SPACES = {
  "garden-beds": {
    name: "Explore the Garden", title: "Growing Together, Without Having To", image: "garden_courtyard",
    intro: [],
    topicsTitle: "Explore the garden",
    topics: [
      { title: "Shared Growing Spaces", text: ["Residents can grow flowers, herbs and vegetables in shared planting areas.", "Raised planting beds and accessible paths accommodate people with different mobility needs.", "Gardening is optional. Residents can also simply enjoy the space."] },
      { title: "A Place to Pause", text: ["Seating, shaded areas and quiet corners are connected to the city's wider Rest Network.", "People can stop, read, talk, wait for someone or enjoy being outdoors.", "The garden does not require visitors to purchase anything."] },
      { title: "A Neighborhood for Every Generation", text: ["The garden sits between ordinary residential spaces and facilities used by children and families.", "The different generations are not brought together through a compulsory social program.", "Their lives naturally intersect because they share the same neighborhood."] },
      { title: "Space for Different Lives", text: ["Some people come with their families.", "Some come with friends.", "Some come alone.", "A person does not need to have children or grandchildren to belong in a multigenerational community."] }
    ],
    quote: "A place for everyone does not mean everyone has to do the same thing.",
    action: { open: "moment", label: "Take a moment." }
  }
};

// the photographic ending: each step shows one photograph and adds its lines; elder follows infant by a crossfade
export const MOMENT = {
  steps: [
    { image: "garden_everyday", lines: ["It is just another morning.", "People come and go.", "Some are beginning their lives.", "Others have already lived through decades of change."] },
    { image: "ending_infant_eye", lines: ["We were all young once."] },
    { image: "ending_elder_eye", lines: ["And if we are fortunate enough to live a long life, we will all grow old."] },
    { image: "ending_elder_eye", lines: ["And if we are fortunate enough to live a long life, we will all grow old.", "Growing old is not the privilege we should be trying to create.", "Growing old well should not be a privilege at all."] }
  ],
  continueLabel: "Continue",
  choices: [{ label: "Continue exploring.", act: "explore" }, { label: "Finish your field visit.", act: "finish" }]
};

export const CLOSING = {
  masthead: "OLD NEWS", issue: "Issue No. 001", headline: "Back in my day...",
  kicker: "Final editorial",
  text: [
    "There was a time when growing older meant watching the world around you gradually become smaller.",
    "Your home might no longer accommodate you.",
    "Your health might determine how far you could travel.",
    "Your financial circumstances might determine the support you received.",
    "Your relationships might determine whether you had someone to rely on.",
    "Even the things you loved — music, fashion, learning, romance, a good night out — could become things you were expected to leave behind.",
    "None of these experiences were inevitable consequences of growing older.",
    "Many were consequences of the way society had been designed.",
    "Today, people still grow old.",
    "They still experience illness, grief, loneliness, uncertainty and change.",
    "We have not eliminated the difficulties of being human.",
    "But we no longer accept that growing older should automatically mean losing access to the world.",
    "A joyful life does not look the same for everyone.",
    "For one person, it is a quiet afternoon at home.",
    "For another, it is cooking for strangers, learning something new, falling in love or dancing until late at night.",
    "And sometimes, it is simply having the freedom to do nothing at all.",
    "The future we have built is not a world without aging.",
    "It is a world in which aging does not take away the possibility of living on your own terms.",
    "After all, older people are not a separate kind of person.",
    "They are who we may all become."
  ],
  last: "Perhaps the extraordinary thing about life today is how ordinary all of this has become.",
  notesTitle: "Your field notes",
  question: "What would you like growing older to feel like?",
  // the editor's sign-off, verbatim from the editor, before the last line
  letter: {
    title: "OLD NEWS, GOOD NEWS!",
    lines: [
      "Well, look at you! A little nosier than when we first met, I hope.",
      "So, what did you find? People falling in love at seventy? Grandparents gaming? A seventy-five-year-old DJ?",
      "Pretty ordinary stuff, if you ask me.",
      "And that's the good news! A joyful old age is finally no longer a matter of luck.",
      "Of course, there's no single way to grow old. Some of us want to dance all night. Some of us would much rather be in bed by nine.",
      "Both sound pretty wonderful to me.",
      "After all, growing old is just another part of growing up."
    ],
    close: "Until next time,", sign: "Na Zhuomalamu Lulu"
  },
  final: { line: "See you when we're older!", masthead: "OLD NEWS", issue: "Issue No. 001", est: "Est. 2060" },
  nav: [{ label: "Return to the city", act: "city" }, { label: "Revisit your field notes", act: "notes" }, { label: "Back to the cover", act: "cover" }]
};
