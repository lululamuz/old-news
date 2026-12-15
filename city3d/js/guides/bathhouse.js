// OLD NEWS — Bathhouse: the editor's copy, verbatim. Rendered by js/guide.js beside the existing bathhouse model.
// Sections → the model as it is (no new rooms): bath-pools (baths, saunas, washing stations), bath-lounge (heated
// lounge), bath-upper (rest floor: reclining chairs, sleeping alcoves). Three camera views onto the lounge's own
// corners: bath-gaming (the games corner — the PC room is described, not modelled), bath-dining (the food counter
// and tables), bath-regulars (the card tables). Photographs: assets/stories/<id>.jpg; missing files show a labelled box.

export const ASSETS = {
  bathhouse_overview:   { alt: "The bathhouse at evening: friends in robes playing cards on a sunken seat, pools behind glass-block walls", label: "Bathhouse — overview" },
  bathhouse_thermal:    { alt: "Tiled pools under white mosaic arches: an older man and woman talking with younger bathers, a child running, a sauna behind glass", label: "Bathing & thermal rooms" },
  bathhouse_lounge:     { alt: "The communal lounge: an older woman and man playing cards with younger friends, someone reading on a sofa, people eating at long tables", label: "Social lounge" },
  bathhouse_gaming:     { alt: "The gaming room: a grandfather and grandchild laughing at a screen, players of different ages at desktop computers", label: "Gaming room" },
  bathhouse_relaxation: { alt: "The quiet room: an older woman resting on a recliner with headphones, others reading; massage rooms behind frosted glass", label: "Massage & relaxation" },
  bathhouse_regulars:   { alt: "Maya in pink, Eleanor in black and Daniel with a towel round his neck, laughing over a game of cards", label: "The regulars — Maya, Eleanor, Daniel" }
};

export const OVERVIEW = {
  kicker: "Public bathhouse · Issue No. 001", title: "Bathhouse",
  image: "bathhouse_overview",
  lede: "Nothing to do. Nowhere else to be.",
  sub: "The art of doing nothing.",
  text: [
    "Some people arrive in the morning and leave before lunch.",
    "Others stay for most of the day.",
    "They take a bath, play a few games, have something to eat, meet a friend, take a nap and perhaps take another bath.",
    "There is no correct way to spend time here.",
    "The Bathhouse is a place where time does not need to be justified."
  ],
  exploreTitle: "Explore the bathhouse",
  exploreNote: "Six places, in any order — or none.",
  explore: [
    { loc: "bath-pools", name: "Bathing & Thermal Rooms" },
    { loc: "bath-lounge", name: "Social Lounge" },
    { loc: "bath-gaming", name: "Gaming Room" },
    { loc: "bath-dining", name: "Dining Area" },
    { loc: "bath-upper", name: "Massage & Relaxation" },
    { loc: "bath-regulars", name: "Meet the Regulars" }
  ],
  sections: [
    { title: "The Art of Doing Nothing", text: [
      "Not everything we do needs to make us healthier, wiser, more productive or more useful.",
      "Sometimes, spending an afternoon playing cards, eating snacks, talking to friends or doing absolutely nothing is enough.",
      "The Bathhouse explores leisure, pleasure, friendship, intimacy and the freedom to spend time without a particular purpose.",
      "It draws inspiration from Japanese public bathing culture, Korean communal bathhouses and Chinese multifunctional bathing and leisure centers.",
      "However, it belongs to the ordinary public infrastructure of the city in 2060.",
      "It is not a luxury spa, a medical rehabilitation center or an entertainment facility exclusively for older people.",
      "Children, young adults, families, middle-aged residents and older people can all enjoy different parts of the same environment."] },
    { title: "Pleasure Is Part of Public Life", text: [
      "Public infrastructure is often associated with essential services: housing, transport, education and healthcare.",
      "But a society is also shaped by the opportunities it creates for enjoyment.",
      "The Bathhouse demonstrates how shared leisure facilities can support social connection without requiring people to form relationships or participate in prescribed activities."],
      parts: [
        { h: "Affordability", text: ["The Bathhouse is intended to be accessible to ordinary residents, rather than positioned as an exclusive wellness destination.", "Basic access to bathing, shared leisure areas and everyday recreational facilities should remain affordable.", "Optional professional services, such as massages, may be offered separately."] },
        { h: "Shared Public Space", text: ["Visitors of different ages, backgrounds and physical abilities use the same general facilities.", "Spaces are organized according to activity, privacy and individual comfort rather than automatically dividing people by age."] },
        { h: "Freedom of Participation", text: ["Visitors can spend time alone, with family, with friends or with romantic partners.", "None of these arrangements is presented as the ideal way to grow older."] },
        { h: "Time Without Obligation", text: ["A person's worth is not determined by their productivity.", "Older people do not need to teach, volunteer, exercise, socialize or improve themselves every day in order to justify their place in society.", "Enjoyment is valuable in itself."] }] }
  ],
  keep: ["Beautiful public spaces should not be exclusive to wealthy people."],
  takeaway: "A joyful life is not simply a healthy or productive life. It is also a life in which people have the freedom to play, rest, love, enjoy themselves and spend time however they choose."
};

export const SPACES = {
  "bath-pools": {
    name: "Bathing & Thermal Rooms", title: "Take Your Time", image: "bathhouse_thermal",
    intro: [
      "Warm water, gentle light and quiet surroundings offer a different rhythm from the streets outside.",
      "Visitors can choose between different bathing temperatures, thermal rooms, showers and resting areas according to their comfort and personal preferences."
    ],
    topicsTitle: "Explore the baths",
    topics: [
      { title: "Accessible Bathing", text: ["Non-slip surfaces, handrails, seated washing stations and accessible entry options allow people with different mobility needs to use the facilities more comfortably.", "Appropriate assistance is available when requested."] },
      { title: "Different Temperatures, Different Preferences", text: ["Visitors can choose between warmer, cooler and moderate-temperature environments.", "Clear information about temperature and safe use is available.", "Visitors are not expected to tolerate uncomfortable temperatures to participate."] },
      { title: "Privacy and Personal Comfort", text: ["Communal bathing, private bathing options and appropriate changing facilities accommodate different cultural preferences, personal boundaries and accessibility needs.", "Nobody is required to expose their body or participate in communal bathing."] },
      { title: "Connected but Separate Spaces", text: ["Wet bathing areas are physically separated from dry dining, gaming and relaxation spaces.", "Visitors can change into comfortable bathhouse clothing before entering the shared leisure areas."] }
    ],
    quote: "Comfort is not something you have to earn."
  },
  "bath-lounge": {
    name: "Social Lounge", title: "A Very Serious Game of Cards", image: "bathhouse_lounge",
    intro: [
      "The reporter enters a large communal lounge.",
      "A group of older friends is playing cards. Nearby, younger visitors are chatting, someone is reading a book and a family is taking a break between activities.",
      "Some visitors wear their own clothes, while others wear simple bathhouse garments.",
      "The room feels relaxed, familiar and pleasantly ordinary."
    ],
    topicsTitle: "Explore the lounge",
    topics: [
      { title: "Card Games and Board Games", text: ["Visitors can play cards, chess, mahjong and other tabletop games.", "Games are organized informally by the people who enjoy them.", "Participants can bring their own games or borrow them from the shared collection.", "There is no age-based separation."] },
      { title: "Conversation", text: ["Visitors can meet friends, talk to strangers, gossip, laugh or simply sit together.", "Social interaction does not require a structured activity or therapeutic purpose."] },
      { title: "Reading and Quiet Entertainment", text: ["Books, magazines and quiet seating are available for visitors who prefer a slower atmosphere.", "Being alone in a public space is an equally valid way of spending time."] },
      { title: "Resting Areas", text: ["Comfortable seating and quieter resting areas allow people to take breaks, close their eyes or stay for longer periods.", "Visitors are not required to continuously purchase something in order to remain in the shared lounge."] }
    ],
    quote: "Sometimes the best plan is not having one.",
    action: { go: "bath-regulars", label: "The card table in the corner" },
    keep: ["Leisure does not need to serve a therapeutic purpose."]
  },
  "bath-gaming": {
    name: "Gaming Room", title: "One More Round", image: "bathhouse_gaming",
    intro: [
      "The Gaming Room is a dedicated dry entertainment space equipped with desktop computers, keyboards, mice, headphones and comfortable adjustable chairs.",
      "A seventy-year-old player is concentrating on a competitive game.",
      "A younger visitor is playing alongside them.",
      "At another station, a grandfather and his grandchild are laughing at something happening on the screen.",
      "Gaming is an ordinary recreational activity, not something associated exclusively with youth."
    ],
    scene: [
      { act: "An older player notices the reporter watching." },
      { say: "Hang on. We're almost done." },
      { act: "A moment later:" },
      { say: "Well, that was embarrassing." },
      { say: "One more round?" }
    ],
    topicsTitle: "Explore the room",
    topics: [
      { title: "PC Gaming", text: ["Visitors can play multiplayer games, cooperative games, strategy games or single-player experiences.", "Equipment is shared and available through ordinary walk-in or reservation systems.", "The space supports both experienced players and people who are trying a game for the first time."] },
      { title: "Accessible Equipment", text: ["Adjustable chairs, accessible desks, alternative controllers and customizable display and audio settings support different physical and sensory needs.", "Accessibility does not require simplifying every game or separating older players into a special category."] },
      { title: "Gaming Across Generations", text: ["People who grew up with digital games continue to play them as they age.", "A person does not become unfamiliar with technology simply because they have reached retirement age.", "Some older visitors may be beginners. Others may be more experienced than the younger people sitting beside them."] },
      { title: "Play for Pleasure", text: ["Games do not need to be justified as cognitive training, rehabilitation or educational exercises.", "People are allowed to play simply because they enjoy playing."] }
    ],
    quote: "Getting older doesn't mean your hobbies have to get older with you.",
    keep: ["Gaming and creative interests continue across generations."]
  },
  "bath-dining": {
    name: "Dining Area", title: "Something to Eat Between Everything Else", image: "bathhouse_lounge",
    intro: [
      "The Bathhouse includes a casual dining area serving everyday meals, snacks, tea and other refreshments.",
      "Visitors can eat between bathing sessions, share a meal with friends or take a break from their games.",
      "The dining area is deliberately different from a formal restaurant.",
      "Visitors can remain in their comfortable bathhouse clothing."
    ],
    topicsTitle: "Explore the dining area",
    topics: [
      { title: "Everyday Food", text: ["The menu includes simple, affordable dishes, drinks and snacks.", "Food is available for different preferences, dietary requirements and appropriate food textures."] },
      { title: "Flexible Dining", text: ["Visitors can order a full meal, share several small dishes or simply have a drink.", "Individual seating and shared tables coexist.", "Eating is part of the overall leisure experience, rather than a separate formal occasion."] },
      { title: "Connection to Global Kitchen", text: ["Global Kitchen focuses on food as creative and cultural expression.", "The Bathhouse dining area focuses on comfort, convenience and the pleasure of spending an unhurried day somewhere."] }
    ]
  },
  "bath-upper": {
    name: "Massage & Relaxation", title: "Please Do Not Disturb", image: "bathhouse_relaxation",
    intro: [
      "Some visitors come here for a massage.",
      "Others want to sit somewhere comfortable, listen to music or sleep for a while.",
      "The relaxation facilities provide opportunities for both physical comfort and quiet personal time."
    ],
    topicsTitle: "Explore the rest floor",
    topics: [
      { title: "Massage Services", text: ["Qualified, paid professionals provide optional massage services suited to individual preferences and relevant health considerations.", "Visitors can choose whether to receive treatment and communicate their preferred level of pressure and personal boundaries.", "Appropriate privacy is maintained.", "Massage is presented as an optional leisure and comfort service, not a guaranteed treatment for medical conditions."] },
      { title: "Quiet Rooms", text: ["Quiet rooms provide reduced lighting, comfortable reclining furniture and a less stimulating environment.", "Visitors can read, listen to music, meditate or take a nap."] },
      { title: "Rest Without Guilt", text: ["Rest is not a reward for being productive.", "People do not need to demonstrate exhaustion, illness or professional achievement before they deserve time to themselves."] }
    ],
    quote: "Doing nothing is still doing something for yourself."
  },
  "bath-regulars": {
    name: "Meet the Regulars", title: "Love, Life & a Very Bad Hand of Cards", image: "bathhouse_regulars",
    intro: [
      "The reporter approaches a group of friends sitting around a card table.",
      "They are regular visitors to the Bathhouse.",
      "They have different personalities, relationship histories and ideas about how to spend their time.",
      "They do not necessarily agree with one another."
    ],
    action: { open: "interview", label: "Sit down at the card table" },
    keep: ["Romantic partnership is a choice, not a requirement for a fulfilling life."]
  }
};

const M = "Maya", E = "Eleanor", D = "Daniel";
export const INTERVIEW = {
  kicker: "Bathhouse · Meet the Regulars", title: "Love, Life & a Very Bad Hand of Cards", byline: "A regular at the Bathhouse",
  character: "Maya · Eleanor · Daniel", age: "The regulars", image: "bathhouse_regulars", who: "At the card table",
  visit: "Sat down with the regulars at the card table", complete: "bathhouse",
  setting: [
    "The reporter approaches a group of friends sitting around a card table.",
    "They are regular visitors to the Bathhouse."
  ],
  cast: [
    { name: "Maya", age: "Age 71", text: ["Expressive, playful and sociable.", "She enjoys contemporary fashion, wears pink and likes making jokes about her romantic life.", "She has recently started dating someone."] },
    { name: "Eleanor", age: "Age 76", text: ["Independent, direct and quietly humorous.", "She has never married and is comfortable with her own company.", "She prefers understated monochromatic clothing and does not consider romantic partnership necessary for a fulfilling life."] },
    { name: "Daniel", age: "Age 74", text: ["Friendly, relaxed and fond of video games.", "He is married, but he and his partner maintain their own hobbies, friendships and routines.", "He enjoys spending time with his friends at the Bathhouse."] }
  ],
  opening: [
    { who: M, say: "Oh, look. We've got a reporter." },
    { who: D, say: "Are you here to investigate her cheating?" },
    { who: M, say: "I'm not cheating. You're just terrible at this." },
    { who: E, say: "Both statements can be true." },
    { act: "They laugh." },
    { who: M, say: "Sit down. What would you like to know?" }
  ],
  questions: [
    { q: "How often do you come here?", a: [
      { who: M, say: "Whenever I feel like it. Sometimes three times a week." },
      { who: D, say: "I usually come for the gaming room." },
      { who: E, say: "He says that, but he's been sitting here losing at cards for two hours." },
      { who: D, say: "I'm having an unfortunate afternoon." }], links: [{ label: "Look at the gaming room", loc: "bath-gaming" }] },
    { q: "What do you usually do together?", a: [
      { who: E, say: ["Talk. Eat. Play cards.", "Nothing particularly impressive."] },
      { who: M, say: "We also discuss very important matters." },
      { who: D, say: "Other people's relationships." },
      { who: M, say: "Exactly." }] },
    { q: "Are you seeing anyone at the moment?", a: [
      { who: M, say: ["Actually, yes!", "I met someone a few months ago."] },
      { who: E, say: "And we've heard about it every week since." },
      { who: M, say: "You're never too old to have a little crush." },
      { who: D, say: "Apparently, you're never too old to make your friends listen to every detail, either." }] },
    { q: "Has dating changed for older people?", a: [
      { who: M, say: ["When I was younger, people spoke about older people falling in love as if it were something unusual.", "Almost like a cute little exception.", "I always found that strange.", "Why would wanting affection suddenly become unusual?"] },
      { who: E, say: "And why would not wanting a relationship be unusual?" },
      { who: M, say: "Exactly. Both should be perfectly normal." }] },
    { q: "Do you think having a partner is important as you get older?", a: [
      { who: D, say: ["For me, yes. I enjoy sharing my life with someone.", "But we don't do absolutely everything together.", "She has her friends, I have mine. We both need our own space."] },
      { who: E, say: ["I've never been married. I've had a perfectly interesting life.", "I don't consider myself to be missing something."] },
      { who: M, say: ["I like romance.", "She likes peace and quiet."] },
      { who: E, say: "An excellent arrangement." }] },
    { q: "Do you ever worry about being alone?", a: [
      { who: E, say: ["Sometimes. But I don't think marriage is a guarantee against loneliness.", "Neither is having children.", "What matters is being able to find companionship when you want it, without being forced to depend on one particular person."] },
      { who: D, say: "And having somewhere to go." },
      { who: M, say: "Preferably somewhere with good snacks." }],
      keepText: "Marriage is not a guarantee against loneliness." },
    { q: "Why do you spend so much time here?", a: [
      { who: D, say: ["Because it's fun.", "Does there have to be another reason?"] },
      { who: E, say: "People used to talk about activities for older people as if everything needed to improve their health." },
      { who: M, say: ["Good for your memory. Good for your circulation. Good for whatever else.", "Sometimes I just want to play cards."] },
      { who: D, say: "And win." },
      { who: M, say: "Obviously." }],
      keep: "Does there have to be another reason?", keepBy: "Daniel, age 74" },
    { q: "What do you wish younger people understood about getting older?", a: [
      { who: M, say: "You don't stop being yourself." },
      { who: E, say: ["You might change your mind about some things.", "You might become a completely different person in other ways.", "But you're still allowed to want things."] },
      { who: D, say: "And you're still allowed to be ridiculous." },
      { who: M, say: "Especially that." }],
      keep: "You don't stop being yourself.", keepBy: "Maya, age 71" }
  ],
  closing: [
    { who: E, say: "Anyway, are we going to finish this game?" },
    { who: M, say: "Would you like to join us?" },
    { who: D, say: "Please do. I need someone else to lose." }
  ],
  choices: [
    { label: "I'll stay a little longer.", reveal: [{ who: M, say: "Wonderful. Now, whose turn was it?" }] },
    { label: "I'll keep exploring.", nav: "building" }
  ]
};
