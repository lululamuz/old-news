// OLD NEWS — Global Kitchen: the editor's copy, verbatim. Rendered by js/guide.js inside the existing 3D building.
// Global Kitchen is the circular timber pavilion of the Integrated Residence (location "global-kitchen"); its three
// areas are sub-spaces of the pavilion (gk-dining, gk-kitchen, gk-chef in config.locations) with their own camera views.
// Photographs: assets/stories/<asset id>.jpg — a missing file shows a labelled placeholder.

export const SCOPE = { place: "residence", root: "global-kitchen", locations: ["global-kitchen", "gk-dining", "gk-kitchen", "gk-chef"] };

export const ASSETS = {
  kitchen_dining:     { alt: "Inside the circular timber pavilion: friends sharing lunch at a round table, a parent and child, a young man eating alone with headphones", label: "The dining room" },
  kitchen_open:       { alt: "The open kitchen: professional cooks and an older resident plating food together", label: "The open kitchen" },
  kitchen_guest_chef: { alt: "Today's guest chef, 74, in a deep blue embroidered shirt and apron, standing at the kitchen counter", label: "Today's guest chef" }
};

export const OVERVIEW = {
  kicker: "Integrated Residence · Ground & first floor", title: "Global Kitchen",
  image: "kitchen_dining",
  lede: "There's always room at the table.",
  sub: "Food is the most accessible form of art.",
  text: [
    "Some people come here because they don't feel like cooking.",
    "Some come to meet friends.",
    "Others come because they want to try something they have never tasted before.",
    "Global Kitchen brings everyday dining, professional cooking and resident-led culinary experiences together in one neighborhood space.",
    "Good food, like good company, should be within everyone's reach."
  ],
  exploreTitle: "Explore the kitchen",
  exploreNote: "Three areas, in any order.",
  explore: [
    { loc: "gk-dining", name: "The Dining Room" },
    { loc: "gk-kitchen", name: "The Open Kitchen" },
    { loc: "gk-chef", name: "Meet Today's Guest Chef" }
  ],
  feature: {
    title: "The Art of an Ordinary Meal",
    text: [
      "Food is one of the few forms of creative expression that almost everyone encounters every day.",
      "It carries memory, identity, imagination and care.",
      "A well-designed food system does more than prevent hunger. It creates opportunities for people to participate in cultural life, discover new pleasures and form relationships on their own terms.",
      "For some residents, cooking is a creative practice.",
      "For others, a shared meal is a small moment of companionship.",
      "And for others, it is simply a delicious lunch.",
      "All three are equally valid."
    ]
  },
  keep: ["Social connection can emerge from ordinary activities rather than organized social programs."],
  takeaway: "Food brings people together without requiring them to be together. A society that supports joyful aging also supports ordinary pleasures, creative expression and the freedom to participate.",
  backLabel: "← Global Kitchen",
  outLabel: "Integrated Residence"
};

export const SPACES = {
  "gk-dining": {
    name: "The Dining Room", title: "A Table for Everyone", image: "kitchen_dining",
    intro: [
      "The reporter enters a warm, open dining room.",
      "At one table, several older friends are sharing lunch. Nearby, a younger resident is eating alone. A parent helps a child finish a meal, while other guests come and go.",
      "Nobody appears to be participating in an organized social activity.",
      "This is simply where people eat."
    ],
    topicsTitle: "Explore the space",
    topics: [
      { title: "Shared Tables", text: ["Communal tables make it easy to sit together, share a meal or start an unexpected conversation.", "Residents are welcome to join others, but conversation is never compulsory."] },
      { title: "Individual Seating", text: ["Smaller tables and quieter seats are available for people who prefer privacy or a less stimulating environment.", "Eating alone is treated as an ordinary choice, not a problem that needs to be solved."] },
      { title: "Accessible Dining", text: ["Step-free circulation, flexible seating arrangements, accessible tables and clear menus make dining easier for people with different physical and sensory needs.", "Mobility aids are accommodated naturally within the space."] },
      { title: "Food for Different Needs", text: ["Meals can accommodate a range of dietary requirements, allergies, cultural preferences and medically appropriate food textures.", "Accessibility should not mean sacrificing flavor, variety or the pleasure of eating."] },
      { title: "Takeaway and Delivery", text: ["Residents who prefer to eat at home or cannot easily travel can access takeaway meals and neighborhood delivery.", "Participation in communal dining is not a condition for receiving food."] }
    ],
    keep: ["Shared dining and private dining can coexist."]
  },
  "gk-kitchen": {
    name: "The Open Kitchen", title: "Who's Cooking Today?", image: "kitchen_open",
    intro: [
      "Global Kitchen is operated by professional culinary staff, with opportunities for residents to participate through the Guest Chef Program.",
      "Cooking is a form of expression as much as it is an everyday necessity."
    ],
    topicsTitle: "How the kitchen works",
    topics: [
      { title: "Professional Staff", text: ["Paid professional cooks maintain daily operations, food safety, meal preparation and consistency.", "The kitchen does not depend on unpaid labor from older residents."] },
      { title: "Guest Chef Program", text: ["Residents of any age may apply to share a dish, recipe or culinary tradition with the community.", "Guest chefs collaborate with the professional kitchen team, receive appropriate assistance and are compensated for their contributions.", "They can participate occasionally rather than committing to a regular working schedule.", "Physical ability, professional credentials and age should not unnecessarily prevent someone from sharing their culinary knowledge.", "Participation is entirely voluntary."] },
      { title: "A Changing Menu", text: ["The menu reflects the different people who live in the neighborhood.", "A dish might come from someone's childhood, a family tradition, a recent experiment or a recipe discovered through a friend.", "Different culinary traditions coexist without requiring residents to represent an entire culture."] },
      { title: "Cultural Exchange", text: ["Food creates opportunities to encounter unfamiliar experiences without needing a formal lesson or structured social activity.", "The person preparing a dish can choose to share its story, but the food can also speak for itself."] },
      { title: "Affordability", text: ["Everyday meals are intended to remain accessible across different income levels.", "The space is not positioned as a luxury dining experience exclusively available to affluent residents."] }
    ],
    action: { go: "gk-chef", label: "Meet today's guest chef" },
    keep: ["Cooking can be a voluntary, compensated creative contribution."]
  },
  "gk-chef": {
    name: "Meet Today's Guest Chef", title: "A Little Something from Home", image: "kitchen_guest_chef",
    intro: [
      "The reporter meets a 74-year-old resident who has joined today's kitchen program.",
      "He is a retired resident who has always enjoyed cooking, although it was never his profession."
    ],
    action: { open: "interview", label: "Talk with the guest chef" }
  }
};

export const INTERVIEW = {
  kicker: "Global Kitchen · Meet Today's Guest Chef", title: "A Little Something from Home", byline: "Today's guest chef, age 74",
  character: "Guest Chef", age: "Age 74", image: "kitchen_guest_chef", who: "Guest chef",
  visit: "Met today's guest chef", complete: "global-kitchen",
  setting: [
    "The reporter meets a 74-year-old resident who has joined today's kitchen program.",
    "He is a retired resident who has always enjoyed cooking, although it was never his profession.",
    "He wears a deep blue embroidered shirt and a simple apron.",
    "His manner is calm and friendly. He becomes especially expressive when talking about food."
  ],
  opening: [
    { say: "Hello! Have you eaten yet?" },
    { say: "I'm making something I used to cook for my family. Nothing particularly fancy, but it takes a little patience." },
    { say: "Would you like to try some?" }
  ],
  questions: [
    { q: "Were you a professional chef?", a: ["No, not at all.", "I had a completely different job. Cooking was just something I enjoyed doing when I came home.", "Funny how something you do for pleasure can become such a big part of your life."] },
    { q: "Why do you cook here?", a: ["I enjoy it.", "At home, I can make something wonderful, but there's only so much one person can eat.", "Here, I get to make it for other people. Sometimes someone asks me how I made it. Sometimes they tell me how they would have made it differently.", "That's the interesting part."] },
    { q: "Are you volunteering here?", a: ["No. I'm one of today's guest chefs.", "The kitchen staff help me prepare everything, and I'm paid for my contribution.", "I don't have to come in every day. I come when I want to.", "I think that's why I still enjoy it so much."],
      links: [{ label: "How the kitchen works", loc: "gk-kitchen" }] },
    { q: "Do people from different generations actually eat together?", a: ["Of course. Everybody gets hungry.", "I don't think much about how old someone is when they're sitting across from me.", "I'm usually more interested in whether they like what I've cooked."],
      keep: "Of course. Everybody gets hungry.", links: [{ label: "Look around the dining room", loc: "gk-dining" }] },
    { q: "Do you think food is a form of art?", a: ["Why not?", "You choose the ingredients, the colors, the textures, the flavors.", "You make something that wasn't there before.", "And then, unlike most art, someone gets to eat it.", "I think that's rather wonderful."] },
    { q: "What's different about growing older now?", a: ["When I was younger, retirement sounded like the end of something.", "But there are so many things I never had time to do.", "Now I have the time, and there are places where I can do them.", "I don't have to turn everything into a job or prove that I'm still useful.", "I can just enjoy making lunch."],
      keep: "I can just enjoy making lunch." }
  ],
  closing: ["Here, try a little.", "And tell me what you really think. I can handle criticism."],
  closingLinks: [{ label: "Back to Global Kitchen", nav: "building" }, { label: "Back to the city", nav: "city" }]
};
