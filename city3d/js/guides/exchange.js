// OLD NEWS — Exchange Hub: the editor's copy, verbatim. Rendered by js/guide.js inside the existing shopping centre.
// Exchange Hub is the first floor of the Shopping Mall (location "exchange-hub"). Its five sections are camera views
// onto what the floor already holds (no new rooms): xh-life → the life-skills kitchen and sewing tables, xh-repair →
// the repair station, xh-digital → the studios behind glass at the back, xh-library → the stepped seating and screen,
// xh-mentor → the electronics bench. Photographs: assets/stories/<asset id>.jpg — missing files show a labelled box.
// Meeting the mentor is remembered (localStorage "oldnews.met.v1" includes "mentor") so After Hours can recognise it.

export const SCOPE = { place: "exchange", root: "exchange-hub", locations: ["exchange-hub", "xh-life", "xh-repair", "xh-digital", "xh-library", "xh-mentor"] };

export const ASSETS = {
  exchange_overview: { alt: "The Exchange Hub lounge: a skill exchange board, a camera being taken apart at a table, people talking on the steps", label: "Exchange Hub" },
  exchange_life:     { alt: "An older woman shows a young man how to open and fix a small fan, under a board of life skills", label: "Everyday Life Lab" },
  exchange_workshop: { alt: "An intergenerational repair workshop: an old amplifier opened on the bench, people of different ages working together", label: "Repair & practical learning workshop" },
  exchange_digital_help: { alt: "A young man shows two older residents something on a tablet at the Digital Help table", label: "Everyday technology" },
  exchange_digital:  { alt: "The digital studio: an older man and a young woman working on music with a tablet and a small controller", label: "Creative digital studio" },
  exchange_mentor:   { alt: "The mentor, 75: grey hair, clear-framed glasses, layered charcoal and olive clothing, headphones around his neck, at his workbench", label: "The mentor, 75 — Repair Studio" }
};

export const OVERVIEW = {
  kicker: "Shopping Mall · First floor", title: "Exchange Hub",
  image: "exchange_overview",
  lede: "Knowledge goes both ways.",
  sub: "Everyone knows something. Everyone has something to learn.",
  text: [
    "A student learns how to repair a broken speaker.",
    "A retired engineer learns how to use a new music production interface.",
    "Someone who has just moved away from home learns how to use a washing machine properly.",
    "Another person shares a skill they have practiced for decades.",
    "Here, nobody is permanently assigned the role of teacher or student.",
    "The only requirement is curiosity."
  ],
  exploreTitle: "Explore the hub",
  exploreNote: "Five places to look, in any order.",
  explore: [
    { loc: "xh-life", name: "Everyday Life Lab" },
    { loc: "xh-repair", name: "Repair Studio" },
    { loc: "xh-digital", name: "Digital Studio" },
    { loc: "xh-library", name: "Knowledge Library" },
    { loc: "xh-mentor", name: "Meet the Mentor" }
  ],
  learn: {
    title: "What would you like to learn?",
    note: "Choose one or more. Nothing is recorded or scored.",
    options: [
      { label: "How to care for my clothes.", text: "The Everyday Life Lab covers washing different fabrics, removing stains, sewing on buttons and maintaining clothing — and you can ask basic questions without feeling embarrassed.", go: "xh-life", goLabel: "Everyday Life Lab" },
      { label: "How to repair everyday objects.", text: "The Repair Studio has shared tools, workbenches and people who can show you how an object works, so you can maintain it yourself.", go: "xh-repair", goLabel: "Repair Studio" },
      { label: "How to use a new creative tool.", text: "The Digital Studio is for music production, digital photography, design, creative coding and other new media. There is no upper age limit for learning a new creative medium.", go: "xh-digital", goLabel: "Digital Studio" },
      { label: "How to manage everyday expenses.", text: "In the Everyday Life Lab residents exchange practical knowledge about budgeting, reading bills, understanding contracts and recognizing scams. It is education, not financial advice.", go: "xh-life", goLabel: "Everyday Life Lab" },
      { label: "Something I could teach someone else.", text: "Anyone can share what they know: in a drop-in session, a workshop, or in the Knowledge Library. Teaching is an opportunity, not an obligation.", go: "xh-library", goLabel: "Knowledge Library", write: "Something I could teach someone else:" }
    ]
  },
  sections: [
    { title: "Everyone Knows Something. Everyone Has Something to Learn.", text: [
      "Knowledge does not belong to a particular generation.",
      "For decades, education, employment and retirement were often treated as separate stages of life. Younger people were expected to learn, adults were expected to work, and older people were expected to retire.",
      "But people do not stop learning when they grow older. Nor does the knowledge they have accumulated suddenly become irrelevant.",
      "Exchange Hub creates a shared environment in which people of different generations can learn from one another.",
      "It is not a school, a senior activity center or a compulsory volunteering program.",
      "It is an ordinary part of the city's public and cultural infrastructure."] },
    { title: "A Place to Learn, Not an Obligation to Teach", parts: [
      { h: "Drop-In Sessions", text: ["Residents can visit during open sessions, ask questions and explore the facilities."] },
      { h: "Scheduled Workshops", text: ["Participants can organize or join more structured learning sessions according to their interests."] },
      { h: "Professional Support", text: ["Paid staff maintain equipment, coordinate activities and support participants.", "Regular instructional work can be compensated. Residents are not expected to replace professional staff through unpaid labor."] },
      { h: "Freedom to Participate", text: ["Teaching, learning and creative contribution are opportunities, not obligations.", "An older person does not need to demonstrate their usefulness to deserve respect, healthcare, housing or a joyful life."] }] }
  ],
  keep: ["Participation is a choice, not a measure of personal worth."],
  takeaway: "Growing older does not mean growing out of curiosity. A society that values lifelong learning allows people to remain learners, creators and contributors on their own terms.",
  backLabel: "← Exchange Hub",
  outLabel: "Shopping Mall"
};

export const SPACES = {
  "xh-life": {
    name: "Everyday Life Lab", title: "The Things Nobody Taught Us", image: "exchange_life",
    intro: [
      "Moving out, managing a household and navigating everyday responsibilities can require knowledge that is rarely taught in formal education.",
      "The Everyday Life Lab makes practical knowledge easier to access through informal demonstrations, small workshops and individual exchanges."
    ],
    topicsTitle: "Explore the lab",
    topics: [
      { title: "Household Skills", text: ["Residents can learn how to wash different fabrics, use household appliances, remove stains, sew on buttons, maintain clothing and organize everyday household tasks.", "A person can ask basic questions without feeling embarrassed."] },
      { title: "Living Independently", text: ["Workshops cover meal preparation, grocery planning, household organization and other practical aspects of living independently.", "These sessions are open to anyone who wants to learn, regardless of age or previous experience."] },
      { title: "Everyday Financial Literacy", text: ["Residents can exchange practical knowledge about budgeting, reading bills, understanding contracts, recognizing scams and organizing personal finances.", "The purpose is education and informed decision-making rather than selling financial products or providing individualized investment recommendations."] },
      { title: "Informal Learning", text: ["Participants can join a short demonstration, ask someone a specific question or arrange a longer learning session.", "They do not need to enroll in a degree, pass an examination or prove their qualifications."] }
    ],
    quote: "Being an adult does not mean you already know how to do everything.",
    keep: ["Practical education can continue throughout life."]
  },
  "xh-repair": {
    name: "Repair Studio", title: "Why Throw It Away?", image: "exchange_workshop",
    intro: [
      "The Repair Studio is a shared workspace for maintaining, repairing and understanding everyday objects.",
      "A broken lamp, a loose chair leg or an old speaker can become the beginning of a conversation."
    ],
    topicsTitle: "Explore the studio",
    topics: [
      { title: "Shared Tools", text: ["Residents have access to appropriate tools, workbenches and repair equipment without needing to purchase everything themselves.", "Workspaces include seated and standing options, accessible work surfaces and professional assistance where necessary."] },
      { title: "Learn by Doing", text: ["Experienced participants demonstrate practical techniques and help others understand how objects work.", "Rather than simply repairing something for another person, they can teach that person how to maintain it independently.", "Nobody is required to learn a skill they would rather have a professional handle."] },
      { title: "Repair and Reuse", text: ["Repairing an object can extend its useful life and preserve its personal meaning.", "A piece of furniture, a favorite jacket or an old record player may hold memories that cannot be replaced by buying something new."] },
      { title: "Safe Participation", text: ["Trained staff supervise activities requiring specialized tools or technical knowledge.", "Hazardous repairs remain the responsibility of qualified professionals.", "Participants can observe, ask questions or contribute within their own abilities."] }
    ],
    action: { go: "xh-mentor", label: "Someone is working at the bench" }
  },
  "xh-digital": {
    name: "Digital Studio", title: "Beginners at Any Age", image: "exchange_digital",
    intro: [
      "The Digital Studio provides access to creative technology and opportunities to explore unfamiliar media.",
      "It is designed for people who are curious, not just people who already consider themselves technologically skilled."
    ],
    topicsTitle: "Explore the studio",
    topics: [
      { title: "Everyday Technology", image: "exchange_digital_help", text: ["Participants can learn how to use digital services, communicate with others, manage personal information and navigate unfamiliar interfaces.", "Individual assistance is available without assuming that every older person needs the same level of support."] },
      { title: "Creative Technology", text: ["Residents can experiment with music production, digital photography, design, creative coding, artificial intelligence and emerging forms of artistic expression.", "There is no upper age limit for learning a new creative medium."] },
      { title: "Two-Way Learning", text: ["Someone with decades of experience repairing analog audio equipment may be unfamiliar with a new digital production tool.", "A younger participant may understand the software but know very little about the physical equipment behind it.", "Both have something to contribute."] },
      { title: "Equal Access", text: ["Equipment and learning support are available to residents who may not have the resources to purchase specialized technology.", "Participation does not depend on professional experience, employment status or age."] }
    ],
    quote: "You can be an expert at one thing and a complete beginner at another.",
    keep: ["Knowledge can move in both directions between generations."]
  },
  "xh-library": {
    name: "Knowledge Library", title: "Things Worth Passing On",
    intro: [
      "Not every form of knowledge can be preserved in a textbook.",
      "The Knowledge Library provides an optional space for residents to document practical skills, personal experiences, techniques and creative processes."
    ],
    topicsTitle: "How the library works",
    topics: [
      { title: "Resident Contributions", text: ["People can share written instructions, diagrams, photographs, recordings or personal stories.", "Contributors decide what they want to share and whether their material can be accessed publicly."] },
      { title: "Living Knowledge", text: ["Contributions can be updated, discussed and expanded by other participants with appropriate permission.", "Knowledge is not treated as something frozen in the past."] },
      { title: "Recognition and Consent", text: ["Contributors retain appropriate credit for their work.", "Sharing personal knowledge or experiences is voluntary.", "Residents can choose not to record their stories or participate in the archive."] }
    ],
    shelf: {
      title: "On the shelves",
      items: ["Taking care of clothes so they last longer.", "Understanding your first household bills.", "Restoring an old audio device.", "Making music with unfamiliar digital tools."]
    }
  },
  "xh-mentor": {
    name: "Meet the Mentor", title: "The Quiet Mentor", image: "exchange_mentor",
    intro: [
      "The reporter approaches a workbench where a silver-haired man is repairing an audio device.",
      "He is reserved, observant and quietly humorous."
    ],
    action: { open: "interview", label: "Stop at the workbench" }
  }
};

export const INTERVIEW = {
  kicker: "Exchange Hub · Repair Studio", title: "The Quiet Mentor", byline: "A mentor, age 75",
  character: "Age 75", age: "Repair Studio", image: "exchange_mentor", who: "Mentor",
  visit: "Met the mentor in the Repair Studio", complete: "exchange", met: "mentor",
  setting: [
    "The reporter approaches a workbench where a silver-haired man is repairing an audio device.",
    "He wears understated, contemporary charcoal and olive-gray clothing with architectural layering and clear-framed glasses.",
    "He is reserved, observant and quietly humorous.",
    "He is not especially interested in introducing himself or making an impression."
  ],
  opening: [
    { act: "He notices the reporter standing beside the workbench." },
    { act: "He finishes adjusting a component before looking up." },
    { say: "Careful. That chair has a loose leg." },
    { act: "A brief pause." },
    { say: "I'm fixing that next." },
    { act: "He gestures toward the equipment on the table." },
    { say: "Are you here to learn something, or are you just being nosy?" }
  ],
  questions: [
    { q: "What are you working on?", a: ["An old speaker.", "Someone brought it in this morning. They thought it was completely broken.", "It isn't. Most things are less broken than people think.", "You just have to know where to look."] },
    { q: "How did you learn to repair things?", a: ["By breaking things, mostly.", "I used to take apart anything I could get my hands on.", "Sometimes I managed to put it back together.", "Eventually, I got better at the second part."] },
    { q: "Why do people come here instead of looking everything up online?", a: ["You can look up almost anything.", "Knowing which information matters is a different skill.", "Sometimes you need someone standing beside you to say, 'No, not that screw.'", "And sometimes it's simply nicer to learn with another person."] },
    { q: "Are you always the one teaching?", a: ["Absolutely not.", { act: "He gestures toward the digital studio." }, "Someone half my age was showing me a new music production tool yesterday.", "I understood about half of it.", "Which is an improvement from last week."],
      links: [{ label: "Look at the Digital Studio", loc: "xh-digital" }] },
    { q: "Do you think younger people have become less independent?", a: ["No. They just know different things.", "I know how to repair a speaker. Someone else knows how to make something with it that I wouldn't have imagined.", "It would be rather boring if we all knew exactly the same things."],
      keep: "They just know different things." },
    { q: "Why do you still come here after retirement?", a: ["Because I like it here.", "I don't have to prove that I'm productive. I don't have to fill every hour of my day.", "I come when I have something to share, or something I want to learn.", "And when I don't feel like coming, I stay home."] },
    { q: "Is there anything you still want to learn?", a: ["Plenty.", "If I told you I knew everything at seventy-five, that would be a rather embarrassing thing to admit.", "There's always something new."] }
  ],
  closing: [{ act: "The mentor returns his attention to the equipment." }, { say: "Anyway, I should finish this before tonight." }],
  closingLinks: [{ label: "Back to Exchange Hub", nav: "building" }, { label: "Back to the city", nav: "city" }]
};
