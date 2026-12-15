// INTEGRATED RESIDENCE — the destination's editorial content (Issue 001). The 3D building drives it (js/guide.js):
// selecting the building shows the overview; selecting a floor or space shows that space; deeper pages (the
// resident interview, the health system) open over the city. Photographs live in assets/stories/<asset id>.jpg —
// a missing file shows a labelled placeholder and nothing else changes.

export const ASSETS = {
  residence_exterior:     { alt: "The Integrated Residence from the street", label: "Integrated Residence — exterior" },
  residence_overview:     { alt: "Everyday life in and around the residence", label: "Life in the residence" },
  residence_private:      { alt: "The resident, 78, in her apartment with a book and a pot of tea", label: "The resident in her apartment" },
  residence_home:         { alt: "A private apartment: books, plants, a chair by the window", label: "A private apartment" },
  residence_care:         { alt: "A supported-living lounge: residents and a care professional talking", label: "Supported living, with a care professional" },
  residence_amenities:    { alt: "The shared kitchen: neighbours cooking and talking at the island", label: "The shared kitchen" },
  residence_lounge:       { alt: "The common living room: a resident relaxing, others reading and passing through", label: "The common living room" },
  residence_clinic:       { alt: "A consultation at the neighbourhood clinic", label: "The neighbourhood clinic" },
  residence_home_visit:   { alt: "A doctor visiting a resident at home", label: "A home visit" },
  residence_home_visit_2: { alt: "A doctor and a resident talking at home over tea", label: "A home visit" },
  residence_doctor_home:  { alt: "A doctor and a resident on the sofa at home, a tablet in hand", label: "Follow-up at home" },
  residence_record:       { alt: "A doctor and a resident looking at a tablet together at her table", label: "Information, shared with permission" },
  residence_services:     { alt: "Accessible ground-floor shops and neighbourhood services", label: "Everyday services" }
};

export const OVERVIEW = {
  kicker: "Issue No. 001 · Back in my day… · Est. 2060",
  title: "Integrated Residence",
  lede: "A home that adapts with you.",
  sub: "Independent living, everyday care, and a community that lets you choose how close to be.",
  image: "residence_overview",
  text: [
    "In 2060, growing older no longer automatically means moving away from the place you call home.",
    "Integrated residences combine private homes, shared facilities, healthcare and different levels of care within an ordinary residential neighborhood.",
    "People of different ages and household structures live alongside one another.",
    "Some residents live independently. Some receive occasional assistance. Others require more continuous care.",
    "Their needs may change over time, but their right to choose how they live does not."
  ],
  exploreNote: "These spaces do not represent compulsory stages of aging. They are interconnected resources available to residents according to their individual needs.",
  // the existing spaces of the building, in the order of the brief (location ids from config.js)
  explore: [
    { loc: "apartments", name: "Private Residences" },
    { loc: "care", name: "Integrated Care" },
    { loc: "amenities", name: "Shared Amenities" },
    { loc: "pharmacy", name: "Neighborhood Clinic" },
    { loc: "market", name: "Everyday Services" }
  ],
  also: ["global-kitchen", "lobby", "roof-garden"],
  takeaway: "Growing older does not have to make your world smaller. A well-designed society makes independence possible, even when independence requires support."
};

// what the panel shows for each space of the building
export const SPACES = {
  apartments: {
    name: "Private Residences", title: "A Home of Her Own", image: "residence_private",
    intro: ["A private apartment inside the Integrated Residence. Its resident, 78, has lived alone for several years — and has invited you in."],
    action: { label: "Visit her apartment", open: "interview" },
    topicsTitle: "Private home design",
    topics: [
      { title: "Your Space, Your Rules", text: ["A private home remains a private home.", "Opaque exterior walls, recessed balconies, curtains, frosted railings and adjustable wooden privacy screens give residents control over their surroundings.", "The architecture does not require residents to make their lives visible to the community."] },
      { title: "Designed to Adapt", text: ["Homes accommodate changing physical abilities without looking like medical facilities.", "Step-free entrances, accessible bathrooms, comfortable circulation spaces, adaptable furniture and accessible controls are integrated into ordinary residential design.", "A resident should not have to move simply because the original architecture no longer accommodates them."] },
      { title: "Technology by Choice", text: ["Residents may choose to use digital assistance, home automation and healthcare coordination.", "These systems remain optional.", "A person can decline digital monitoring and still receive appropriate services and assistance."] }
    ]
  },
  care: {
    name: "Integrated Care", title: "Care Without Leaving Everything Behind", image: "residence_care",
    intro: ["Needing more assistance does not mean a person has stopped being an individual.",
      "In the past, a change in physical ability could also mean losing one's home, neighborhood, familiar routines and social connections.",
      "Integrated care separates the level of assistance a person needs from their right to belong to a community."],
    topicsTitle: "Levels of support",
    note: "Not a ladder everyone climbs. A person may require assistance temporarily, recover, change their level of support or choose different living arrangements. Age alone does not determine the level of care.",
    topics: [
      { title: "Independent Living", num: "Level 01", text: ["Residents live in their own private homes.", "They have access to neighborhood services, accessible infrastructure and healthcare when needed.", "They are not automatically enrolled in care programs simply because of their age."] },
      { title: "Assisted Living at Home", num: "Level 02", text: ["Residents who need occasional or regular assistance may receive support within their own apartments.", "This may include help with everyday activities, personal care, household routines or rehabilitation.", "The resident's existing home and preferences remain central."] },
      { title: "Supported Residential Spaces", num: "Level 03", text: ["Residents who require more continuous assistance can access supported residential spaces within the building or neighborhood.", "These are domestic environments, not isolated institutions.", "Private rooms, personal possessions, familiar routines and meaningful relationships remain important.", "Care staff and appropriate professional support are available according to individual needs."] },
      { title: "Specialized Care", num: "Level 04", text: ["Some conditions require specialized facilities or medical treatment beyond what can safely be provided at home.", "The integrated network connects residents to these services when appropriate."] }
    ],
    quote: "Support should adapt to a person's life, rather than asking the person to rebuild their life around support.",
    keep: ["Care is based on individual needs rather than age."]
  },
  amenities: {
    name: "Shared Amenities", title: "Together, When We Want To Be", image: "residence_amenities",
    intro: ["Shared spaces are an extension of home.", "They allow residents to spend time outside their apartments, meet neighbors, participate in activities or simply enjoy being somewhere other than their private living room.", "Participation is always a choice."],
    topicsTitle: "On this floor",
    topics: [
      { title: "Shared Kitchen", text: ["Residents can prepare meals, exchange recipes, make tea or share food with neighbors.", "This is a residential amenity for everyday use, distinct from the larger Global Kitchen community dining destination."] },
      { title: "Common Living Room", image: "residence_lounge", text: ["A comfortable shared space for reading, conversations, games and informal gatherings.", "Residents can spend time here without being required to participate in organized activities."] },
      { title: "Multipurpose Space", text: ["Workshops, small celebrations, exercise sessions, creative activities and other resident-led gatherings can take place here.", "Activities are organized around interests rather than age categories."] },
      { title: "Quiet Space", text: ["Not everyone enjoys noisy gatherings or constant conversation.", "Quiet corners and less stimulating environments accommodate people who prefer solitude or smaller social encounters."] }
    ],
    quote: "A community should be available to you, not demanded of you.",
    keep: ["Community participation remains voluntary."]
  },
  pharmacy: {
    name: "Neighborhood Clinic", title: "A Familiar Face, Not a Different Doctor Every Time", image: "residence_clinic",
    intro: ["Residents have access to an ongoing primary care team within their neighborhood.",
      "Their family doctor is familiar with their medical history, personal circumstances and changing healthcare needs.",
      "Routine consultations, health assessments, preventive care and follow-up appointments can take place locally.",
      "The clinic is connected to other healthcare services rather than operating as an isolated institution."],
    action: { label: "What if healthcare came to you?", open: "health" },
    keep: ["Healthcare can be coordinated around the resident's home."]
  },
  market: {
    name: "Everyday Services", title: "The Little Things That Make a Life", image: "residence_services",
    intro: ["Independent living depends on more than what happens inside an apartment.", "Daily necessities, healthcare, transportation and opportunities to rest must also be accessible."],
    topicsTitle: "Within reach",
    topics: [
      { title: "Grocery Stores and Everyday Shops", text: ["Ground-floor and nearby shops allow residents to purchase groceries, household necessities and other everyday items without traveling long distances."] },
      { title: "Pharmacy", text: ["Pharmacy services are connected to the neighborhood healthcare network.", "Residents can obtain medications, ask appropriate questions and receive support with medication management when needed."] },
      { title: "Mobility Connections", text: ["POP! provides low-speed personal mobility for short neighborhood journeys.", "HOP! Mini connects nearby everyday destinations.", "HOP! Pro connects residents with wider city facilities, including larger healthcare institutions and public transport connections.", "Accessible pickup and drop-off locations are integrated into the neighborhood."] },
      { title: "The Rest Network", text: ["Rest pockets, seating and sheltered courtyards are distributed throughout pedestrian routes.", "They allow residents to pause, recover, wait for friends or simply spend time outdoors.", "The ability to rest makes a wider range of everyday activities accessible.", "These spaces are not reserved for older people and do not require a purchase."] },
      { title: "Affordability and Access", text: ["Essential healthcare, accessibility and basic care support are not treated as exclusive luxury amenities available only to wealthy residents.", "They form part of the underlying social infrastructure of this society.", "Access to essential support should not depend on a person's wealth or family circumstances."] }
    ]
  }
};

// the resident interview (opens over the city from Private Residences)
export const INTERVIEW = {
  kicker: "Integrated Residence · Private Residences", title: "A Home of Her Own", byline: "A resident, age 78",
  character: "The Independent Woman", age: "Age 78", image: "residence_private",
  setting: ["The reporter visits a private apartment inside the Integrated Residence. The resident has invited you into her home.",
    "Afternoon sunlight enters through the window. Books, plants, personal photographs and everyday objects make the apartment feel lived in.",
    "She puts down her book and looks toward you."],
  opening: [{ say: "Come in. Don't mind the mess. Would you like some tea?" }, { act: "She gestures toward a chair." }, { say: "I've lived alone for years. I quite like it, actually." }],
  questions: [
    { q: "Do you ever feel lonely living alone?", a: ["Of course. Everyone feels lonely sometimes, don't they?", "But living alone and being lonely are two different things.", "I have friends in the building. Sometimes I go downstairs for lunch, sometimes someone comes over, and sometimes I spend the entire day reading.", "I like being able to decide when I want company."],
      keep: "Living alone and being lonely are two different things." },
    { q: "Why did you choose to continue living alone?", a: ["I lived with my husband for most of my life.", "After he passed away, people assumed I would move somewhere else or live with my family.", "But I didn't want to leave. This is my home, too.", "I have my own routines, my own things, and my own little corner of the world.", "I don't think growing older means I should have to give those things up."] },
    { q: "What does a typical day look like for you?", a: ["Nothing particularly exciting, I'm afraid.", "I make breakfast, water my plants, read a little, and sometimes go downstairs for something to eat.", "Yesterday I spent almost the entire afternoon sitting by the window.", "I used to think doing nothing was a waste of time.", "Now I think it's quite a lovely way to spend a day."] },
    { q: "What happens if you become sick or need assistance?", a: ["I contact my doctor or the care team.", "They already know me, and they can come here when necessary.", "I don't have to figure everything out by myself, and I don't have to move out simply because I need some help.", "That's probably the reason I'm so comfortable living alone."],
      links: [{ label: "Explore the health system", loc: "pharmacy", open: "health" }, { label: "Explore integrated care", loc: "care" }] },
    { q: "What was different when you were younger?", a: ["People worried about who would look after them when they got old.", "Whether their children would live nearby. Whether they could afford help. Whether they would have to leave their homes.", "Being independent seemed to depend on being healthy enough, or fortunate enough.", "I don't miss that uncertainty."] },
    { q: "What does independence mean to you now?", a: ["It doesn't mean doing absolutely everything by yourself.", "It means being able to make your own decisions, even when you need somebody else's help."],
      keep: "Independence means being able to make your own decisions, even when you need somebody else's help." }
  ],
  closing: ["Anyway, enough about me.", "Have a look around the building. You'll probably find something more interesting downstairs."]
};

// the health system (opens over the city from the Neighborhood Clinic)
export const HEALTH = {
  kicker: "Integrated Residence · Neighborhood Clinic", title: "What If Healthcare Came to You?", image: "residence_home_visit",
  intro: ["For much of the past, getting medical help required people to recognize a problem, find a doctor, arrange an appointment, travel to a clinic, explain their medical history and coordinate whatever happened next.",
    "These responsibilities often became more difficult precisely when a person needed the most support.",
    "In 2060, healthcare is connected to the places where people already live.",
    "The system combines neighborhood clinics, ongoing relationships with doctors, optional AI assistance, home visits, integrated care and access to larger hospitals.",
    "The objective is not to eliminate illness. It is to prevent illness from unnecessarily taking away a person's independence."],
  sections: [
    { id: "clinic", key: "A", title: "The Neighborhood Clinic", sub: "A familiar face, not a different doctor every time.", image: "residence_clinic",
      text: ["Residents have access to an ongoing primary care team within their neighborhood.", "Their family doctor is familiar with their medical history, personal circumstances and changing healthcare needs.", "Routine consultations, health assessments, preventive care and follow-up appointments can take place locally.", "The clinic is connected to other healthcare services rather than operating as an isolated institution."] },
    { id: "homedot", key: "B", title: "HOME DOT", sub: "A little help, whenever you ask.",
      text: ["HOME DOT is an optional AI-assisted home support interface.", "It is designed to help residents communicate with healthcare and everyday support services.", "Residents can describe symptoms in ordinary language, request assistance, organize appointments, receive reminders and access information about available services.", "With explicit permission, HOME DOT may organize relevant medical records, health measurements and information supplied by the resident.", "It helps communicate that information to the appropriate healthcare professional.", "HOME DOT does not independently diagnose medical conditions, prescribe treatment or replace a doctor.", "It is a point of connection between the resident and the existing support network."] },
    { id: "record", key: "C", title: "A Connected Healthcare Record", sub: "Less repetition. Better continuity.", image: "residence_record",
      text: ["With the resident's authorization, relevant healthcare professionals can access the medical information necessary for their role.", "A doctor does not need to rely exclusively on a resident remembering every previous appointment, medication or symptom.", "Relevant information can follow the patient between primary care, home visits, specialist services and hospitals.", "Residents can choose what information is shared and review or withdraw optional permissions.", "Healthcare data is not available to neighbors, unrelated businesses or other residents."] },
    { id: "proactive", key: "D", title: "Proactive Care", sub: "Support before a situation becomes a crisis.",
      text: ["Some residents choose to share ongoing health measurements with their healthcare team.", "When meaningful changes are identified, the system can flag them for professional review.", "A doctor may contact the resident, ask additional questions, suggest a consultation or arrange a home visit.", "The resident does not need to wait until a problem becomes severe before receiving attention.", "Participation in ongoing monitoring is voluntary.", "Residents who choose not to use monitoring can still access the same healthcare network through ordinary consultations."] },
    { id: "visits", key: "E", title: "Home Visits", sub: "You do not always need to leave home to get help.", image: "residence_home_visit_2",
      text: ["When appropriate, primary care professionals, nurses and rehabilitation specialists can visit residents in their own apartments.", "Home visits may support routine examinations, follow-up care, rehabilitation, medication reviews and other services suitable for a domestic setting.", "This reduces unnecessary travel and allows healthcare professionals to understand the resident's everyday living environment."] },
    { id: "hospital", key: "F", title: "Hospitals and Specialist Care", sub: "The right care, in the right place.",
      text: ["Neighborhood clinics do not replace hospitals.", "Hospitals continue to provide specialist treatment, advanced examinations, surgery and emergency care.", "When a resident needs further treatment, the primary care team can coordinate the referral and relevant information.", "Accessible transportation can be arranged for appropriate non-emergency journeys.", "Medical emergencies have a direct emergency response pathway and must not depend on HOME DOT approval or an ordinary HOP booking."] },
    { id: "nondigital", key: "G", title: "Non-Digital Access", sub: "Technology is an option, not a condition.",
      text: ["Residents can contact their doctor or care team by telephone or in person.", "They can also visit the neighborhood clinic directly.", "No resident is required to own a smartphone, use AI or share continuous health data in order to receive essential care."] }
  ],
  // the system diagram: nodes (x, y in a 100 × 60 box) and links; clicking a node shows a short explanation
  diagram: {
    nodes: [
      { id: "resident", label: "Resident", x: 12, y: 30, text: "The resident decides how to reach the network — and what to share." },
      { id: "homedot", label: "HOME DOT", sub: "optional", x: 34, y: 12, optional: true, text: "An optional AI-assisted interface that helps a resident describe symptoms, request help and organize appointments. It does not diagnose or replace a doctor, and it is never the only way in." },
      { id: "clinic", label: "Clinic · family doctor", x: 56, y: 30, text: "The ongoing primary care team: routine consultations, assessments, preventive care and follow-up, close to home." },
      { id: "visits", label: "Home visits", x: 80, y: 12, text: "Doctors, nurses and rehabilitation specialists can come to the resident's apartment when appropriate." },
      { id: "care", label: "Integrated care team", x: 80, y: 48, text: "Care in the building: support at home or in supported residential spaces, according to individual needs." },
      { id: "hospital", label: "Hospital & specialists", x: 56, y: 52, text: "Specialist treatment, advanced examinations, surgery and emergency care; referrals are coordinated by the primary care team." },
      { id: "emergency", label: "Emergency response", x: 30, y: 52, emergency: true, text: "A direct emergency pathway: it does not depend on HOME DOT approval or an ordinary HOP booking." }
    ],
    links: [
      ["resident", "clinic"], ["resident", "homedot", "optional"], ["homedot", "clinic", "optional"], ["clinic", "visits"], ["clinic", "care"],
      ["clinic", "hospital"], ["resident", "care"], ["resident", "emergency", "emergency"], ["emergency", "hospital", "emergency"]
    ]
  },
  example: {
    title: "How would it work?",
    scenario: ["The 78-year-old resident has been feeling unusually tired for several days.", "She is not sure whether it is something temporary or whether she should speak with her doctor."],
    note: "Three access points to the same healthcare network. An illustration of how the system works — not medical advice, and not a diagnosis.",
    paths: [
      { id: "a", label: "Ask HOME DOT", steps: [
        { who: "The Resident", say: "I've been feeling more tired than usual over the past few days.", text: "She describes her symptoms in her own words." },
        { who: "HOME DOT", text: "HOME DOT organizes the information she provides and helps communicate it to her primary care team. It asks for permission before accessing additional health records." },
        { who: "Family Doctor", text: "Her doctor reviews the information, contacts her and determines what assessment is appropriate." },
        { who: "Home Visit or Clinic Appointment", text: "Depending on the doctor's assessment and the resident's circumstances, an appointment may be arranged at home or at the neighborhood clinic.", image: "residence_doctor_home" },
        { who: "Continued Care", text: "If necessary, the doctor coordinates further examination, treatment or a referral. Follow-up remains connected to the same healthcare team." }
      ] },
      { id: "b", label: "Contact her doctor directly", steps: [
        { who: "Direct Contact", text: "The resident calls her doctor or care team." },
        { who: "Healthcare Professional", text: "A healthcare professional discusses her symptoms and determines an appropriate next step." },
        { who: "The Same Network", text: "She receives the same coordinated healthcare support without using HOME DOT." }
      ] },
      { id: "c", label: "Visit the neighborhood clinic", steps: [
        { who: "Neighborhood Clinic", text: "The resident visits the nearby clinic." },
        { who: "Primary Care Team", text: "The primary care team reviews her concerns and coordinates further care if necessary." }
      ] }
    ]
  },
  keep: ["Healthcare can be coordinated around the resident's home."]
};
