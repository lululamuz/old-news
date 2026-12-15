# OLD NEWS

**Issue No. 001 · Est. 2060 · *Back in my day...***

An interactive digital magazine about joyful elderhood. You arrive in the year 2060 as a reporter with a
press pass, a notebook and a whole city to explore — and find that growing older no longer means the
world getting smaller.

**Read it here → https://lululamuz.github.io/old-news/**

> Best on a desktop browser with WebGL. Without WebGL the city falls back to a flat 2D map.

---

## The issue

1. **The cover** — the Usher watches you over a moving field of polka dots.
2. **The invitation** — an envelope and a letter from the editor.
3. **The briefing** — the Usher explains the assignment.
4. **Your press pass** — take a photo in the booth (processed in your browser only) and choose your name.
5. **The city** — a 3D neighbourhood of 2060. A film, *The Unexpected Guide*, introduces you to it.
6. **Seven destinations**, in any order. The light moves from morning to evening as you explore.
7. **The ending** — a short photographic sequence, your own field report, a letter from the editor.

### Destinations

| Destination | What you find |
|---|---|
| **Integrated Residence** | A home that adapts with you: private homes, care levels, a neighbourhood clinic, and a resident, 78, who lives alone and likes it. |
| **Global Kitchen** | Food as the most accessible form of art — a dining room for every generation, an open kitchen and today's guest chef, 74. |
| **Exchange Hub** | Knowledge goes both ways — repair, digital and everyday-life studios, and a quiet mentor, 75. |
| **Bathhouse** | The art of doing nothing — baths, games, naps, food, and three regulars at a very bad hand of cards. |
| **After Hours** | Opens after dark. Nightlife at any age — a dance floor, a listening bar, and a DJ you may have met before. |
| **Community Garden** | Another ordinary morning, and where the issue ends. |

### Two ways to the ending

- **Natural:** after a night at After Hours, the editor asks you to meet her at the Community Garden in the morning.
- **Any time:** *File your report* at the bottom of your Pocket. The editor has one last word before you go.

Both lead to the same close: *We were all young once* → **your Field Report**, a magazine page made only from
what you saved along the way (quotes, things you noticed, your own notes, a headline you write, and a note to
your older self), which you can save as an image → *Old News, Good News!* → *See you when we're older!*

## Your reporter's pocket

- **Press Pass** — your photo and name, on every page.
- **Pocket Notes** — anything you keep, plus whatever you want to write.
- **Field Records** — where you went and what you asked.

There are no scores, no achievements and nothing you have to finish. Everything stays in your own browser
(local storage); no photo, note or answer is ever uploaded.

## Running it locally

No build step. Any static file server works:

```sh
git clone https://github.com/lululamuz/old-news.git
cd old-news
python3 -m http.server 8000
# open http://localhost:8000
```

The 3D city loads Three.js (r160) from jsDelivr, so it needs an internet connection.
`city3d/index.html` opens the city on its own.

## Structure

```
index.html        the magazine (cover → letter → briefing → press pass → city)
css/, js/         magazine pages, Pocket, film player (plain scripts, window.OLDNEWS)
assets/           portraits, the Usher's briefing and The Unexpected Guide films
city3d/           the 3D city (ES modules, Three.js)
  js/guides/      each destination's text: one file per place
  assets/stories/ each destination's photographs
docs/             development notes: how every part works and why
```

Full development notes: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Credits

Concept, writing, editing and art direction — **Na Zhuomalamu (Lulu)**.

Typefaces: Anton, DM Sans, Archivo Black and Comic Relief (SIL Open Font License, see `fonts/`).
3D: [Three.js](https://threejs.org) (MIT).
