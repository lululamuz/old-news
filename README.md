# OLD NEWS

**Issue No. 001 · Est. 2060 · *Back in my day...***

An interactive digital magazine about joyful elderhood. You arrive in the year 2060 as a reporter with a
press pass, a pocket notebook and a whole city to explore, and find that growing older no longer means
the world getting smaller.

**Read it here → https://lululamuz.github.io/old-news/**

> Best on a desktop browser with WebGL. Without WebGL the city falls back to a flat, illustrated 2D map.

---

## Concept

OLD NEWS imagines an ordinary neighbourhood in 2060 where housing, care, food, learning, leisure and
nightlife are designed for every age. Nothing here is a special programme for "the elderly": a resident who
lives alone, a guest chef, a repair mentor, three friends at a card table and a 75-year-old DJ simply live
their lives. The reader is not a tourist but a reporter, free to wander, ask questions and decide what is
worth reporting.

## The issue

1. **The cover** — the Usher's eyes follow your pointer over a moving field of polka dots and price bursts.
2. **The Editor's Note** — the editor's letter to the reader, with type that sharpens as you read.
3. **The assignment** — an envelope and a letter, then the Usher's briefing film.
4. **Your Reporter Pass** — take a photo in the booth (processed in your browser only, with four print
   treatments) and choose your name. The pass drops in on a lanyard.
5. **GO SEE FOR YOURSELF** — a short interactive film, *The Unexpected Guide*, takes you into the 3D city.
6. **The city** — six destinations, in any order. The light moves from morning to early evening as you
   explore; After Hours opens in the evening.
7. **The ending** — a short photographic sequence, your own Field Report, and a letter from the editor.

### Destinations

| Destination | What you find |
|---|---|
| **Integrated Residence** | A home that adapts with you: private homes, levels of care, shared amenities, a neighbourhood clinic and everyday services, and a resident, 78, who lives alone and likes it. |
| **Global Kitchen** | Food as the most accessible form of art: a dining room for every generation, an open kitchen and today's guest chef, 74. |
| **Exchange Hub** | Knowledge goes both ways: an everyday life lab, a repair studio, a digital studio, a knowledge library and a quiet mentor, 75. |
| **Bathhouse** | The art of doing nothing: baths, a social lounge, a gaming room, food, naps, and three regulars over a very bad hand of cards. |
| **After Hours** | Nightlife at any age: a dance floor, a listening bar, a chill room, and a DJ you may already have met. |
| **Community Garden** | Another ordinary morning, and where the issue ends. |

Selecting a building in the 3D city opens its guide beside the model. Choosing a floor or a space — in the
model or in the guide — moves the camera there and changes the photograph, the text and the topics. Interviews
open over the city, and every question can be asked in any order, or not at all.

### Ways to the ending

- **Walk into the Community Garden** at any time and choose *Take a moment.*
- **After a night at After Hours**, the editor writes: *Meet me at the Community Garden in the morning.*
  The next morning begins and the garden's pin calls softly until you go in.
- **FILE YOUR REPORT**, at the bottom of your Pocket, at any time. The editor has one last word first: one last
  stop at the garden, file now, or keep exploring.

All of them lead to the same close: *We were all young once* (an infant's eye fading into an older person's) →
the editor: *So, what's worth reporting?* → **your Field Report** → *Old News, Good News!* → *See you when
we're older!* From the last page you can return to the city, revisit your report or go back to the cover.

## Your reporter's pocket

- **Reporter Pass** — your photo and name; turn it over to edit or reset.
- **Pocket Notes** — one blank page. Quotes and discoveries you choose to keep land here, alongside
  anything you write yourself.
- **Field Records** — where you went, what you asked, the choices you made and the films you watched.
- **File your report** — the way out, whenever you are ready.

### The Field Report

A magazine page made only from what you saved along the way: *Words worth keeping* (your quotes, with who
said them), *Things I noticed*, *From my notebook*, a headline you write, your byline and pass photo, and
*Dear older me* — a line to your future self. Click a line to leave it out. If you saved nothing, you can pick
a line or two from the issue, or skip it. *Save my field report* saves the page as an image.

There are no scores, no achievements and nothing you have to finish. Everything stays in your own browser
(local storage); no photo, note or answer is ever uploaded.

## Technical notes

- Plain HTML, CSS and JavaScript, no build step. The magazine uses classic scripts on one `window.OLDNEWS`
  namespace; the city is ES modules.
- The 3D city is built with Three.js (r160, from jsDelivr): a Blender model of the Integrated Residence and
  procedurally modelled places, streets, mobility, rest spaces, people and dogs, with a cutaway that opens
  buildings floor by floor and a camera director that flies between stations.
- Each destination's writing and photographs live in one data file (`city3d/js/guides/<place>.js`) rendered
  by one shared guide (`city3d/js/guide.js`).
- The films are interactive: parts, a choice, an action, forced captions for silent shots and dialogue
  subtitles (WebVTT).
- The city sits in an iframe and talks to the magazine through a small bridge (Field Records, Pocket Notes,
  films, File your report). It also runs on its own: `city3d/index.html`.

### Running it locally

Any static file server works:

```sh
git clone https://github.com/lululamuz/old-news.git
cd old-news
python3 -m http.server 8000
# open http://localhost:8000
```

The 3D city loads Three.js from jsDelivr, so it needs an internet connection. The photo booth needs camera
permission over `https` or `localhost`; otherwise it offers an upload.

### Structure

```
index.html        the magazine: cover, Editor's Note, assignment, Reporter Pass, city page
css/, js/         magazine pages, Pocket, film player, print effects (window.OLDNEWS)
assets/           portraits, the Usher's briefing film, The Unexpected Guide
city3d/           the 3D city (ES modules, Three.js)
  js/guides/      each destination's writing: one file per place
  assets/stories/ each destination's photographs
proto-3d/         the first 3D prototype of the Integrated Residence (Blender scripts included)
tools/            asset scripts (eye reconstruction, GLB → glTF JSON)
docs/             development notes and the iteration history
```

Development notes and the iteration history: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Credits

Concept, worldbuilding, writing, visual design and art direction — **Na Zhuomalamu (Lulu)**.

- Claude & ChatGPT — assistance with technical implementation.
- Runway — video generation.
- ChatGPT — image generation.
- Blender — 3D modeling.
- Three.js — interactive 3D environment.

Typefaces: Anton, DM Sans, Archivo Black and Comic Relief (SIL Open Font License, see `fonts/`).
