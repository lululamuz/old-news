// OLD NEWS — After Hours: the editor's copy, verbatim. Rendered by js/guide.js beside the existing After Hours model.
// NIGHT: by day the guide shows only the quiet front and a way to let the evening come (the reader is never asked to
// finish anything first). Sections → the model as it is: club (Dance Floor), listening-bar (Listening Bar); two camera
// views onto what is already there: ah-chill (the armchair corner of the bar), ah-dj (the booth at the back of the club).
// Meet the DJ opens differently if the reader met the mentor at the Exchange Hub (localStorage "oldnews.met.v1").

export const NIGHT = { quiet: "Quiet until after dark.", wake: "Let the evening come" };

export const ASSETS = {
  afterhours_overview:   { alt: "After Hours at night under a mirror ball: a woman in a pink suit and a woman in a white sculptural dress dancing, friends laughing at a table", label: "After Hours at night" },
  afterhours_dancefloor: { alt: "The dance floor: an older woman in a pink dress dancing beside a man in a gray shirt, a silver-haired woman in a black suit, a man dancing in his wheelchair", label: "Dance floor" },
  afterhours_listening:  { alt: "The listening bar: a wall of records and a big speaker, older guests listening in armchairs and talking at small tables, a pink-lit bar", label: "Listening bar" },
  afterhours_chill:      { alt: "The chill room: low seats and low light", label: "Chill room" },
  afterhours_dj:         { alt: "The DJ, 75, at the decks in red light: grey hair, clear-framed glasses, headphones round his neck, charcoal and olive layers", label: "The DJ, 75" },
  afterhours_dj_booth:   { alt: "The DJ working the mixer under red and blue light, against bare concrete", label: "The DJ booth" }
};

export const OVERVIEW = {
  kicker: "Nightlife · Issue No. 001", title: "After Hours",
  image: "afterhours_overview",
  lede: "Past your bedtime?",
  sub: "The night still belongs to us.",
  dayText: ["The building looks unremarkable during the day."],
  text: [
    "The building looks unremarkable during the day.",
    "At night, light escapes from its entrance. Music can be imagined beyond the doors. People arrive alone, with friends and with partners.",
    "Some have dressed up for the occasion. Others have come straight from dinner.",
    "Nobody seems particularly concerned about acting their age.",
    "The night is still young.",
    "So what if they aren't?"
  ],
  exploreTitle: "Explore the night",
  exploreNote: "Four rooms, in any order. Leave whenever you like.",
  explore: [
    { loc: "club", name: "Dance Floor" },
    { loc: "listening-bar", name: "Listening Bar" },
    { loc: "ah-chill", name: "Chill Room" },
    { loc: "ah-dj", name: "Meet the DJ" }
  ],
  sections: [
    { title: "The Night Still Belongs to Us", text: [
      "When did staying up late, discovering new music, dressing up and dancing become things people were expected to grow out of?",
      "After Hours explores nightlife, music, personal identity and the freedom to enjoy oneself at any age.",
      "It is an older-adult-centered nightlife venue, open to adult visitors across generations.",
      "Older people are not guests in someone else's culture here. They are DJs, dancers, musicians, regulars, music enthusiasts and ordinary people enjoying a night out.",
      "The venue is not a therapeutic dance program, a retirement activity center or an exclusive luxury club.",
      "It is simply nightlife."] },
    { title: "Culture Does Not Have an Expiration Date", text: [
      "A city that supports older people should not only provide housing, healthcare and transportation.",
      "It should also support their participation in cultural life."],
      parts: [
        { h: "Cultural Access", text: ["Nightlife and entertainment should remain accessible to adults with different incomes, physical abilities and social circumstances."] },
        { h: "Older-Adult-Centered Spaces", text: ["After Hours intentionally centers older adults within a cultural environment that historically prioritized younger audiences.", "Its purpose is not to isolate older people from other generations.", "It provides room for older adults to shape the atmosphere, music and culture of a venue themselves."] },
        { h: "Identity Beyond Age", text: ["People retain the right to develop new tastes, change their appearance, discover new interests and express themselves.", "They are also free to remain exactly as they are.", "An older person does not need to dance, dress boldly or stay out late to demonstrate that they are enjoying life."] },
        { h: "Freedom From Productivity", text: ["Music and nightlife do not have to serve a therapeutic, educational or professional purpose.", "A person can simply enjoy a good night out."] }] }
  ],
  keep: ["Music and curiosity do not disappear with age."],
  takeaway: "A person's cultural identity does not expire with age. Growing older should never mean being expected to leave the things you love behind."
};

export const SPACES = {
  "club": {
    name: "Dance Floor", title: "Dance Like You've Got Nothing to Prove", image: "afterhours_dancefloor",
    intro: [
      "The reporter enters a dimly lit room filled with music, movement and colored light.",
      "An older woman in a sculptural pink dress dances beside a man wearing a simple gray shirt.",
      "A silver-haired woman in a black suit moves comfortably through the crowd.",
      "Other visitors sit nearby, watching the DJ or talking with friends.",
      "The crowd does not look like a typical youth-oriented nightclub.",
      "That is precisely the point."
    ],
    topicsTitle: "Explore the floor",
    topics: [
      { title: "Music Without Age Categories", text: ["Electronic music, hip-hop, house, disco, experimental music and other genres coexist.", "Music programming is based on artistic interests and individual taste rather than assumptions about what older people are supposed to enjoy.", "Someone who grew up listening to electronic music does not necessarily stop enjoying it at seventy."] },
      { title: "Freedom of Expression", text: ["Visitors can dress extravagantly, conservatively or casually.", "They can dance, flirt, listen, socialize or simply observe.", "Nobody is required to look youthful or fashionable to belong."] },
      { title: "Accessible Nightlife", text: ["Step-free entrances, accessible circulation, seating near the dance floor and accessible restrooms are integrated into the venue.", "People using mobility aids can participate without being separated into a special audience.", "Dancing is not limited to one form of movement or physical ability."] },
      { title: "Comfort and Safety", text: ["Visitors can access drinking water, hearing protection, quieter areas and staff assistance.", "Lighting effects and sound levels are communicated clearly so visitors can make informed choices.", "Consent, personal boundaries and respectful behavior apply to everyone.", "These accommodations support nightlife without removing its energy or creative character."] }
    ],
    quote: "Act your age? What does that even sound like?",
    action: { go: "ah-dj", label: "Walk up to the DJ booth" },
    keep: ["Accessibility can expand participation without weakening cultural expression."]
  },
  "listening-bar": {
    name: "Listening Bar", title: "Not Everyone Came to Dance", image: "afterhours_listening",
    intro: [
      "A smaller room offers a different way of experiencing the night.",
      "Records line the walls. Carefully positioned speakers surround a low-lit bar.",
      "Some guests discuss music. Others enjoy a drink or sit quietly, listening to the current selection."
    ],
    scene: [
      { act: "An older visitor notices the reporter looking at the record collection." },
      { say: "People keep asking me what music was like when I was young." },
      { say: "Nobody ever asks me what I've been listening to lately." },
      { say: "Wouldn't that be a more interesting question?" }
    ],
    topicsTitle: "Explore the bar",
    topics: [
      { title: "Listening Culture", text: ["The bar offers curated records, album listening sessions and opportunities for residents to share music they love.", "The selections may include music from different decades alongside contemporary releases and unfamiliar genres.", "Older listeners are not restricted to nostalgic music."] },
      { title: "Social Space", text: ["Visitors can come with friends, meet someone new or enjoy a drink alone.", "Alcoholic and non-alcoholic options are available to adult visitors.", "Drinking alcohol is not a condition of participating in nightlife."] },
      { title: "Personal Taste", text: ["Some people enjoy a loud dance floor.", "Others prefer to listen to an entire album without interruption.", "Both experiences belong within the same nightlife culture."] }
    ],
    quote: "Nobody ever asks me what I've been listening to lately.", quoteBy: "A listener at After Hours",
    action: { go: "ah-chill", label: "Somewhere quieter" }
  },
  "ah-chill": {
    name: "Chill Room", title: "Take a Breather", image: "afterhours_listening",
    intro: [
      "A quieter room allows visitors to step away from the dance floor without having to leave the venue.",
      "Comfortable seating, lower lighting and reduced sound levels offer a place to rest, talk or simply spend a few minutes alone."
    ],
    topicsTitle: "Explore the room",
    topics: [
      { title: "Different Ways to Participate", text: ["A visitor can move between the dance floor, listening bar and quieter spaces throughout the evening.", "Needing a break does not mean the night has to end."] },
      { title: "An Accessible Night Out", text: ["The venue is connected to the city's evening mobility network.", "HOP! services and accessible pickup points support journeys home after visiting.", "Visitors do not need to depend exclusively on family members or private cars to enjoy an evening outside their homes."] }
    ],
    quote: "You can have a quiet night in the middle of a loud one."
  },
  "ah-dj": {
    name: "Meet the DJ", title: "Wait. Is That Him?", image: "afterhours_dj_booth",
    intro: ["Behind the booth, a silver-haired man in clear-framed glasses is working the mixer."],
    action: { open: "interview", label: "Approach the booth" }
  }
};

export const INTERVIEW = {
  kicker: "After Hours · Meet the DJ", title: "Wait. Is That Him?", byline: "The DJ, age 75",
  character: "DJ", age: "Age 75", image: "afterhours_dj", who: "DJ",
  visit: "Met the DJ at After Hours", complete: "afterhours",
  recognise: "mentor",   // which earlier meeting (oldnews.met.v1) changes the opening
  setting: [],
  openings: {
    met: [
      { act: "The reporter recognizes the man behind the DJ booth." },
      { act: "It is the same person who was repairing a speaker at Exchange Hub earlier." },
      { act: "He notices you." },
      { say: "Oh. You again." },
      { act: "He adjusts something on the mixer." },
      { say: "I told you I had something to do tonight." }
    ],
    new: [
      { act: "The reporter approaches the DJ booth during a break." },
      { say: "Hello." },
      { say: "Give me a second." },
      { act: "He finishes adjusting the equipment." },
      { say: "Right. What would you like to know?" }
    ]
  },
  questions: [
    { q: "How long have you been DJing?", a: ["Quite a while.", "I started collecting music long before I knew what to do with it.", "Eventually, listening wasn't quite enough. I wanted to see what happened when I put different sounds together.", "I still do."] },
    { q: "What kind of music do you play?", a: ["Whatever makes sense that night.", "Sometimes something old. Sometimes something I've only just discovered.", "I don't see much point in restricting myself to music from a particular decade."],
      keepText: "Older people can shape contemporary culture rather than being restricted to nostalgia." },
    { q: "Do you ever feel too old for this?", a: ["For what?", { act: "He looks toward the dance floor." }, "Listening to music?", "Making noise?", "Staying up too late?", "No. Not particularly."] },
    { q: "Was nightlife different when you were younger?", a: ["Very.", "When I was young, clubs were mostly associated with young people.", "At some point, people seemed to expect you to stop going.", "Your taste in music didn't necessarily change. Your curiosity didn't disappear.", "But the spaces available to you became smaller.", "That always seemed rather unnecessary."] },
    { q: "Do you think music connects different generations?", a: ["Sometimes.", "Sometimes we disagree about absolutely everything.", "But that's part of the fun.", "A younger person might introduce me to something I would never have found on my own.", "And I might play them something released before they were born.", "We don't have to like the same music to enjoy listening together."] },
    { q: "What do you enjoy about being here?", a: ["Nobody asks me to be particularly wise.", "Nobody needs me to explain how things were in the old days.", "I can just play a record.", "That's quite nice."],
      keep: "I can just play a record." },
    { q: "Is there anything you still want to try?", a: ["Always.", "I've been working with some new production tools lately.", "Still haven't quite figured them out.", { act: "He smiles." }, "But I have time."],
      metNote: "The same production tools someone half his age was showing him at the Exchange Hub." }
  ],
  closing: [
    { act: "He looks back toward the dance floor." },
    { say: "Anyway, I should get back to it." },
    { say: "You're welcome to stay." },
    { say: "Just don't ask me to play something from the good old days." },
    { act: "A brief pause." },
    { say: "Unless it's actually good." }
  ],
  choices: [
    { label: "Join the dance floor.", go: "club" },
    { label: "Find a seat and listen.", go: "listening-bar" },
    { label: "Keep exploring.", nav: "building" }
  ]
};
