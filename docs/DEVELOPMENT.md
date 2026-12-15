# OLD NEWS — Development notes

How every part of OLD NEWS works, and how it got there. The project was built page by page, from a single
interactive cover (Dec 4) to the full issue with a 3D city and an ending made from the reader's own notes
(Dec 15). Sections below follow that order; where a later iteration replaced an earlier approach, the
earlier note is kept and marked **Superseded**, so the process stays readable. The final state is summarised
first; the [Iteration history](#iteration-history) at the end lists the steps in order.

Serve the folder (`python3 -m http.server`, then http://localhost:8000). The magazine pages also open from
`file://`; the 3D city (ES modules) and the camera need http(s).

## The final issue at a glance

- **Magazine** (`index.html`, classic scripts on `window.OLDNEWS`): cover → Editor's Note → the assignment
  (envelope, letter, the Usher's briefing film, Reporter Pass with photo booth) → GO SEE FOR YOURSELF → the
  city page. The Pocket Bar (Pocket Notes · Reporter Pass · Field Records · FILE YOUR REPORT) sits on the
  right edge.
- **City** (`city3d/`, ES modules + Three.js r160): six destinations — Integrated Residence, Global Kitchen,
  Exchange Hub, Bathhouse, After Hours, Community Garden. Selecting a building docks its guide
  (`city3d/js/guide.js`, content in `city3d/js/guides/<place>.js`); spaces drive the camera and the content;
  interviews and the health system open as pages over the city.
- **Story** (`config.chapters`): intro (The Unexpected Guide) → day → night → next morning. The daytime light
  follows exploration; night and morning are offered, never required.
- **Ending**: Community Garden, the editor's invitation after After Hours, or FILE YOUR REPORT from anywhere →
  the eyes → the reader's Field Report (+ Dear Older Me, saved as an image) → the editor's letter →
  *See you when we're older!*
- **Storage** (this browser only): `oldnews.identity.v1` (pass), `oldnews.pocket.v1` (Pocket Notes),
  `oldnews.records.v1` (Field Records), `oldnews.films.v1`, `oldnews.city.v1` (story state, destinations seen),
  `oldnews.met.v1` (people met), `oldnews.report.v1` (Field Report choices), `oldnews.beckon.v1`. Nothing is
  uploaded.
- **Tools**: code written with Claude and ChatGPT from the author's briefs; images generated with ChatGPT and
  video with Runway, from the author's art direction; the Integrated Residence modelled in Blender.

## Structure (cover V1, Dec 4)

```
index.html            page shell: cover (Page 01) + blank Page 02 placeholder (now the whole magazine)
css/base.css          palette tokens, fonts, reset, reduced-motion rules
css/cover.css         composition: portrait, masthead, corner labels, chevron
css/dots.css          polka-dot columns and price bursts
css/saying.css        expanded burst that shows a saying
css/pages.css         later pages (Page 02 placeholder only for now)
js/config.js          sayings, dot rhythm, eye layout (inlined from assets/eye-layout.json)
js/random.js          session-stable seeded randomness for burst placement
js/burst-shape.js     generates the shared starburst path
js/gaze.js            eye tracking + portrait hit-testing
js/dots.js            column tracks, looping, hover/focus pause, tab stops
js/saying.js          open / close the saying overlay
js/pager.js           chevron → next page
js/main.js            boot
fonts/                Anton (masthead, temporary) and DM Sans (labels), both SIL OFL
assets/               approved portrait + eye assets (originals untouched)
```

Plain classic scripts sharing a `window.OLDNEWS` namespace, so the page also runs from `file://`.
New magazine pages = a new `<section class="page">` plus its own css/js file.

## Behaviour

- **Gaze**: base portrait and iris sprites share one 1160×1355 SVG viewBox; each iris is masked
  by its eye aperture and slides under a restored upper lash line. Each eye aims at the pointer
  from its own position; distance is normalised by the room on that side of the eye (eyes sit low,
  so there's less room below), so every screen edge reaches full travel: 24 px sideways, 7 up,
  22 down (source px) — looking down clearly opens white above the iris. Within ~170 px of the chevron the eyes drop and converge (cross-eyed). Touch, reduced motion,
  or a failed image load fall back to the static master portrait.
- **Dots**: each column is its own looping track (pattern duplicated, wrapped by one period);
  neighbouring columns move in opposite directions. About 10% of dots (at least one per column)
  are price bursts, seeded per browser session.
- **Bursts**: hover / keyboard focus pauses only that column and scales the burst to 1.15.
  Click / tap / Enter grows it into a saying; its column stays paused until Close, Escape or a click
  outside. Bursts behind the portrait's opaque pixels don't react.
- **Keyboard**: only bursts currently on screen are tab stops, so Tab never scroll-jumps the page.
- **Pages**: native scrolling with scroll-snap; the chevron scrolls to Page 02.

## Page 02 · Editor's Note

- `css/note.css` layout (12-col asymmetric grid; each block's column/row is one line, easy to move),
  `css/reveal.css` blur/grain + outline fill, `css/footnotes.css`, `css/curl.css` corner + page turn.
- `js/stretch.js` tall display type · `js/focus-reveal.js` the "second look" · `js/footnotes.js`
  margin glosses · `js/annotations.js` handwritten PNG layer · `js/page-turn.js` corner + turn.
- Text lives in index.html: `data-reveal` blocks sharpen, `data-display` lines are outlined type,
  `.key` words turn blue, `.term` buttons open footnotes, `data-anchor` marks annotation hooks.
- Handwriting: drop transparent PNGs in `assets/notes/` and fill `src` in `config.note.annotations`.
  Open the page with `#annotation-slots` to see every planned slot outlined in pink.
- Page 03 colour (and the colour under the page corner): `config.pages.next`.

## Page 03 · The assignment (envelope → letter → briefing → pass → city)

One full-screen stage; `js/journey.js` switches scenes. Jump to any scene for testing with a hash:
`#envelope`, `#letter`, `#briefing`, `#pass`, `#city`.

- `js/envelope.js` + `css/envelope.css`: seal breaks → flap opens → letter rises → unfolds (FLIP).
  `js/lining.js` fills the pink lining with the diagonal OLD NEWS masthead.
- `js/briefing.js` + `css/briefing.css`: one clock for captions, progress and the cue.
  **To use the real film:** put the MP4 in `assets/video/`, set `config.briefing.src` (and `poster`),
  and set `cueAt` to the second the Usher glances up. The script lines/timings are in `config.briefing.script`.
  "Skip to the press pass" jumps straight to the cue for testing.
- `js/pass.js` + `css/pass.css`: lanyard drop and swing, the badge (`js/badge.js` renders edit/view/mini),
  issue stamp + sheen, flight to the dock.
- `js/photobooth.js` + `js/treatments.js`: camera only after "Use my camera" (getUserMedia), countdown,
  capture, retake; upload / default avatar / skip. Four prints rendered on canvas from one capture:
  B&W (auto-levels + S-curve + grain), BLUE INK (blue/white duotone), PINK PRINT (45° black halftone on
  pink), AS YOU ARE. The stream stops on capture, cancel, close, tab hidden or page exit.
- The docked pass menu from the previous build was replaced by the Pocket Bar (below).
- `js/store.js`: everything is localStorage in this browser only. First `oldnews.identity.v1` and a structured
  notebook (`oldnews.notebook.v1`, `{ kind, text, who, where, at }`). **Superseded** by the Pocket Bar: one free
  Pocket Notes page (`oldnews.pocket.v1`, old notebook entries folded in once) and Field Records
  (`oldnews.records.v1`).
- Camera note: the claude.ai artifact viewer blocks camera access, so there the booth falls back to upload.
  Serve the folder locally (`python3 -m http.server`, then http://localhost:8000) to use the camera.

## Art direction systems (Experimental Editorial × Analog Print × Playful Surrealism)

- `css/type.css` — font **roles** (stretch, block, cut, hand, marker, ink, letter, text). Each stack starts
  with an undefined "ON …" family: add an `@font-face` for it (licensed web font in `fonts/licensed/`) and the
  role switches everywhere. Placeholders now: Google Fonts (OFL) loaded in index.html, then bundled local
  fallbacks (Anton, Archivo Black, Comic Relief, DM Sans). References: Plox, Paper Kuto, CS Hanoki, MadInk,
  Strange Muse, Onehart — visual references only, no font files included.
- `css/palettes.css` — 14 palettes as `.pal-*` classes (four inks each). Pink/blue is only the magazine's own.
- `css/print.css` + `js/print.js` — print effects that live in the type/shapes themselves:
  halftone, stipple, riso, misregistration, screen-print layers, rough ink, crayon, ink bleed, irregular
  lettering (`.fx-jitter`), type patterns (`[data-pattern]`), and hover transforms. Textures are generated
  on canvas at load; filters are inline SVG. `NS.print.jitterValues()` also drives the map's signs.
- **Print Lab**: open the page with `#print-lab` — every role × effect × palette, plus sample posters.

## The city (Page 03, after the pass is issued)

- **GO SEE FOR YOURSELF.** (`js/go.js`, `css/go.css`): four roles stamped in, the Usher's eyes as red
  halftone strips, the sheet lifts off to reveal the map. `#go` to test.
- **Map** (`js/city-data.js` = all content, `js/city-map.js` = drawing + life, `css/city.css`):
  ~30 buildings and places with their own identities (font role, colours, signage, billboards), roads,
  HOP! lanes, a river with bridges, park, pond, dog park, plaza. Ambient life: HOP! buses, POP! pods,
  people of all ages, dogs, a boat, birds, clouds, flags, steam, neon, marquee bulbs, lights in windows.
  Pan (drag/arrows, with momentum), zoom (wheel/pinch/+ −/“Whole city”). Depth bands keep vehicles
  behind the buildings in front of them. `#city` to test.
- **Interview places** are just ids in `config.city.interviews` (placeholders: care, kitchen, dogpark,
  afterhours). They get a PRESS sticker, hover lift, keyboard access; everything else is simply city.
- **Interview scene** (`js/interview.js`): placeholder title card in the place's own identity; records the
  visit. **Superseded** for the reader by the 3D city (Dec 13); the 2D map and this scene remain as the
  fallback without WebGL (`?map=2d` forces it).
- **Pocket Bar** (`js/pocket.js`, `css/pocket.css`): right edge, hidden in cinematic scenes.
  Pocket Notes (one blank page, autosaved, no prompts) · Reporter Pass (turn over to edit / delete / reset)
  · Field Records (visits, choices, first assumptions, answers, films — no scores or achievements).
  Old notebook entries are folded into Pocket Notes once. Later: "Watch the Usher again" on the pass, "Watch
  again" for films, and **FILE YOUR REPORT** at the bottom (shown once the city is open; see the ending).

## Asset notes

- `assets/usher-portrait.png` and `assets/usher-eye-base.png` are the approved originals, unchanged.
- The page uses `*.clean.png` copies: identical pixels except near-invisible background haze
  (alpha ≤ 4 everywhere, alpha ≤ 14 away from the subject) set to fully transparent. The haze made a
  faint rectangle/smudges visible on the yellow ground.
- `usher-eye-base.v2.png`, `eye-lid-*.png`, `eye-aperture-*.png` are generated by
  `tools/rebuild_lid.py` from the untouched originals. The original sclera retouch had painted over
  the upper lash line above each iris (a visible notch in the lid). The script fits the lid curve,
  rebuilds the lash band from the intact lashes either side, puts any retouch above the lid back to
  the original, trims the eye apertures to sit under the lid, and exports the lash band as an overlay
  drawn above the irises so they tuck under the lid when looking up.
- `iris-*.v2.png` (from `tools/rebuild_iris.py`): the extracted irises had the original upper lash
  shadow baked in as a dark streak, which showed once the eyes looked down. The upper ring is rebuilt
  by mirroring the clean lower half; pupil and catchlight are untouched.
- Composition: the portrait is 104svh tall and the frame cuts through the chin (phones crop a little
  less so the chevron clears the lips). It is shifted ~1.9% left,
  because the face's axis is at x≈602 of 1160 while the neck leans left; this centres the chin on
  the page and the chevron.
- The portrait's top edge is feathered with a CSS mask because the source crops the hair at the
  image boundary (visible on phones).

## Process documentation (to keep)

- The final Usher portrait was iteratively generated in ChatGPT from the art direction of the
  project author. Record the iterations, tools and prompts actually used alongside this repo.
- Eye assets were derived from the approved image by local masking and reconstruction; no new
  portrait was generated. The sclera reconstruction is a prototype retouch.
- Cover V1 code was built with Claude from `HOMEPAGE-BRIEF.md`. Every later page and destination followed the
  same pattern: a written brief from the author (copy, constraints, assets, a testing list), implementation
  and review in short rounds, and the author's photographs and films dropped in under stable asset ids.
- Photographs for the destinations and the ending were generated with ChatGPT; the Usher's briefing and The
  Unexpected Guide were generated with Runway. Both followed the author's art direction; the code never
  generates imagery.

## Open items for review (cover V1; kept as written)

- Masthead uses Anton stretched 2.1× vertically as a temporary stand-in for the custom/licensed face.
- The sclera retouch is still a flat tone and the iris sprite edge is crisp at full zoom.
- The dots' scale was set by eye; the fashion polka-dot reference wasn't part of this handoff.
- Reserved later-page palettes (Retro Pop, Electric Maximalism, blue/red dots) are not applied.

## 3D prototype — Integrated Residence (`proto-3d/`, Dec 11–13)

A separate development route. It does not touch the existing city map or any earlier page.
Open `proto-3d/index.html` over http (for example `python3 -m http.server`). ES modules do not load from file://.
Three.js r160 loads from jsDelivr through the import map in `index.html`.

Flow (fully reversible: Esc, the breadcrumbs or "Back"):
City overview → click the building / "Open the building" → façades slide away floor by floor → choose a space (label or click in the model) → Global Kitchen → "Go in" → cinematic placeholder.

| File | Role |
|---|---|
| `js/config.js` | Everything tunable: model source, camera stations and orbit limits, locations (name, floor, anchor, camera view, `interview`), cutaway motion, cinema video URLs |
| `js/stage.js` | Renderer, camera, OrbitControls, lights, studio environment, optional GTAO (off by default; toggled with "Soft shadows") |
| `js/director.js` | Camera state machine and eased flights. Composed for 16:10 frames and steps back automatically in narrower windows |
| `js/cutaway.js` | Staggered slide and fade of façade panels; works on any component's children |
| `js/ui.js` | Labels, pick volumes, breadcrumbs, info card, cinema overlay |
| `js/model/source.js` | **The only file that knows how the model is made** (procedural or GLB) |
| `js/model/residence.js`, `kit.js`, `surroundings.js` | The procedural scale model |

### Swapping in a Blender model
1. In Blender, name the top node `IntegratedResidence` and its children `Roof, FrontFacade, SideFacade, StructuralFrame, PrivateApartments, IntegratedCare, SharedAmenities, GlobalKitchen, MarketAndPharmacy, Elevator, RooftopGarden`.
   Façades that open should have one child per panel or floor.
2. Export as GLB to `proto-3d/assets/integrated-residence.glb`.
3. In `config.js` set `model.source: "glb"`. If the names differ, map them with `model.nameMap: { FrontFacade: "Facade_South" }`.
Cameras, labels, cutaway and the interview flow stay as they are. Adjust only `locations[].anchor` / `view` if the geometry moves.

Add `?debug` to the URL for an fps and state readout.

### Plan B — Blender → GLB (tested)
- `proto-3d/blender/build_residence.py` builds the residence in Blender 4.x–5.x and exports `integrated-residence.glb` and `.blend`. It was run in Blender 5.3.1.
  Fixes over the first draft: glass is BLENDED so it exports as alphaMode BLEND; the emission socket name works across versions; the lift car carries `levels` as glTF extras; the script prints a component check; the output goes to `~/Downloads/OLD-NEWS-Blender-Test`.
- Command line: `blender -b --factory-startup --python build_residence.py -- /abs/path/proto-3d/assets`
- The artifact host cannot serve `.glb`, so `tools/glb_to_gltf_json.py` writes the same model as `assets/integrated-residence.gltf.json`, with its buffer embedded. `source.js` rebuilds that into a GLB in memory. Self-hosted, point `glbUrl` at the `.glb` directly.
- `?model=glb` (default) or `?model=procedural`. The "Model" button reloads the same camera station with the other model.
- GLB runtime metadata: the lift car (`Elevator_Car`) is reconnected with `config.elevatorLevels`, and interior lights come from `config.interiorLights`, because Blender lights are not exported.

### Visual-quality slice (v2) — `?model=slice`, now the default
- **Blender:** `proto-3d/blender/build_residence_v2.py` (run in Blender 5.3.1) writes `integrated-residence-v2.gltf/.bin/.blend` and `v2-textures/`. v1 is untouched.
  - Every solid is a chamfered convex hull with UVs measured in metres; wood grain follows each piece's long axis.
  - Refined south façade: slab reveals, aluminium frames and vents, glass balustrades in base shoes, sheer curtains, stone-clad ground floor, and an entrance with an outline frame, canopy and downlights.
  - Global Kitchen: hinoki floor and ceiling, oak beams, ivory plaster with an oak wainscot, Japanese-modern oak furniture, ceramics, paper lanterns, and figures of different ages.
  - Poly Haven CC0 props, decimated, with 512 px textures.
  - Ambient occlusion baked into vertex colours (kitchen only, façades hidden while baking).
- **Materials:** Poly Haven CC0 (concrete_wall_008, white_plaster_02, white_oak_veneer, hinoki_planks, square_concrete_pavers, asphalt_floor), toned to the pale palette in `tuned/` (colour, contrast and saturation normalised).
- **Converting for the artifact:** `python3 tools/gltf_to_json.py <export>/integrated-residence-v2.gltf proto-3d/assets/v2` embeds the .bin in JSON; textures stay .jpg.
- **Surroundings:** `js/model/surroundings-v2.js` adds textured paving and street, proportioned figures, five trees, timber benches and a new HOP!. It is used only with the slice; procedural and v1 keep the old surroundings.
- **Road fix:** paving top is y=0 and the street layers sit above it in 2 mm or larger steps, with polygonOffset on the markings, so there is no z-fighting.
- **Compare page:** the Compare button (`?compare=1`) renders all three models from the same cameras and light at 800×500, and measures triangles, draw calls, fps and GPU ms in your own browser.

## The 3D city (`city3d/`)

Page 03's city scene now loads `city3d/index.html?embed=1` in an iframe (`js/city3d.js`, `css/city3d.css`). It loads only when the reader first reaches the city. Without WebGL, or if the city fails to build, the 2D map (`js/city-map.js`) comes back. `?map=2d` forces the 2D map. The city also runs on its own: open `city3d/index.html`.

**Flow:** City overview → building focus → cutaway → interior location. A building click never starts a video.
First, locations with an `encounter` offered "Go in" to a film or (later) a photo-and-text visit. **Superseded**
by the building guides: selecting a building or a space shows its guide beside the model.

**Places** (`city3d/js/config.js → places`, models in `js/model/places/`): Integrated Residence (Blender slice + procedural fallback), Global Kitchen (inside the Residence), Exchange Hub (mall), Bathhouse, After Hours, Community Garden (outdoors; kindergarten and care home). Background buildings (`js/model/city/background.js`) have no interiors.

**Swapping a model for a Blender GLB:** each place is a module that returns a `THREE.Group` plus cutaway specs. Replace the builder with a `loadGltf()` call (`js/model/source.js`). The artifact host does not serve `.glb`, so convert with `tools/glb_to_gltf_json.py`.

**Story** (`config.chapters`): intro → day → night → morning. Each chapter lists which places are `open`, plus an `advance` rule (`auto`, `encounter`, `encounters: n`, or `manual`) and a `mode` (`auto` or an `offer` button). First the day moved on after two finished encounters; **now** day and night use `manual` offers ("Let the evening come", "Wait for the morning"), available at once, so nothing must be finished first. Edit them in config; no code changes are needed.

**Encounters** (`config.encounters`): `{ src, poster, duration, subtitles: [{ from, to, text }], stops: [{ at, prompt, choices: [{ label, clip? }] }] }`. With `src: null` a placeholder film leader plays (no dialogue was ever invented for it). **Superseded**: the intro now plays The Unexpected Guide through the magazine's film player (`encounters.intro.film`); the standalone city carries the same player and films (`city3d/js/standalone-films.js`). The other destinations use guides, not films.

**Records:** visits and choices go to the magazine's Field Records (`NS.store.record`). When the city runs standalone they go to `localStorage oldnews.records.v1`.

**Time of day** (`config.times`) is driven by the story, not by a real clock; in the day it follows exploration (see *Daylight follows exploration*). Review keys: Shift+T cycles the time of day, Shift+1–4 jumps to morning/day/evening/night, Shift+N moves to the next chapter.

**Depth precision** (ground flicker fix): the city's ground layers sit 2–6 mm apart. From the overview (~450 m) a near plane of at most 4 m left ~3 mm of depth precision, so pavements z-fought ("the ground moves"). The near plane now follows the viewing distance (`dist × 0.05`, 0.2–30 m), giving ~0.5 mm at the overview.

**Mobility** (`config.mobility`): POP! (one person), HOP! Mini (1–2 passengers), HOP! Plus (ramp unfolds at stops).

## The Usher's film (page 03 briefing)

- Master: 4096×2650, 24 fps, 29.9 s (not in the repo). Web encodes are in `assets/video/`: `usher-briefing.mp4` is 1920×1242 (H.264 CRF 20, preset slow, faststart, AAC 128k); `usher-briefing-1280.mp4` is for narrow screens and Save-Data; there is also a poster JPG.
  `ffmpeg -i master.mp4 -vf "scale=1920:1242:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -crf 20 -tune film -movflags +faststart -c:a aac -b:a 128k -ac 1 usher-briefing.mp4`
- The frame follows the film's own aspect ratio (`config.briefing.aspect`), so nothing is cropped.
- Subtitles come from `config.briefing.script`, timed to the pauses in the audio. `usher-briefing.en.vtt` holds the same lines. Readers can turn subtitles on or off with CC; the choice is remembered.
- At `cueAt` (28.4 s) the pass drops in and interrupts the Usher: her voice fades out over `cutFade` and the frame freezes behind the pass. Set `cueAt: "end"` to hold the last frame for `holdEnd` seconds instead. Replay is available as ↺ in the player and as "Watch the Usher again" on the pass scene.

## Homes: integrated living is the norm (`city3d/js/model/city/homes.js`)

The Integrated Residence is one of many homes in the same system, not a special project. Every background housing block uses one of three typologies, in one restrained language; privacy is built in (frosted balustrades, curtains drawn part-way, sliding timber screens on some loggias, café curtains in small windows; no fully transparent home façades).
- `vertical()`: white volumes stacked above an all-glass care & health pavilion, a grocer and a pharmacy; deep loggias, square windows, scalloped parapets.
- `horizontal()`: low white houses with walled garden courts, a glass care & health pavilion and a community kitchen between them.
- `adapted()`: an older block renewed in a Japanese timber language: floor-to-ceiling glass behind koshi lattices, eaves, engawa decks, a glass lift in a hinoki cage, and a glass care & health annex.

The Community Garden's residential care home is glazed all round with a big glass "+" in its roof.

## City systems (`city3d/js/model/city/streetplan.js`, `systems.js`, `city3d/js/overlays.js`)

Buildings are nodes; streets, mobility, rest and care are networks. `streetplan.js` is the single source of truth.
- **Street section** (every street, both sides): 3 m clear walking zone · 1.6 m furnishing band by the kerb (trees, lamps, benches, docks) · kerb · 1.4 m POP! slow lane (sage) · HOP! lanes. Avenues A and B are district roads, cross streets C and D neighbourhood roads. Kerbs drop to a gentle slope at every crossing, with tactile paving.
- **Mobility** (`config.mobility`): HOP! Pro (internally `hopPlus`, the existing model) loops the district avenues; HOP! Mini rings the central neighbourhood and runs the cross streets; POP! stays in the slow lanes. Lane directions are consistent; vehicles stop only at docks in their kerb-side lane; the Pro's ramp slides out from under the floor onto the kerb; POPs wait while a ramp is down.
- **Mobility docks** (18): level boarding edge, a bench under a slim roof, a wheelchair space, a sign, two POP! bays with charging posts — at the residence, Global Kitchen, Exchange Hub, Bathhouse, After Hours, Community Garden, clinic, shops, hospital, civic hall and homes.
- **Rest Network**: rest pockets about every 60 m (bench with back and arms, space for a wheelchair beside it, planter, some with drinking water); 12 rest courtyards between buildings with paths to the pavements (trees with round seats, benches, long tables open on one side, water, some public toilets); 6 rest pavilions at nodes (timber roof, windbreak, benches, water, some toilets). Free, public, for every age.
- **System layers** ("Systems" button; hidden by default): Places, Mobility, Rest & Accessibility, Care & Public Services, Utilities. Flat, quiet diagrams; infrastructure only — nothing tracks people.
- **People**: one blocky toy style everywhere. The Blender slice's baked people are hidden at load and rebuilt with `figure()` (`model/glbpeople.js`).

## Cinematic encounters (`js/cinema.js`, `css/cinema.css`, `OLDNEWS.config.films`)

Interactive films inside the magazine, reusable for any character: a film is a list of parts, each followed by a
moment — `choice` (the answer goes to Field Records; every option leads to the same next part), `action` (one
button) or `end`. Two `<video>` elements take turns so the next part preloads while this one plays; each part
holds its final frame during the moment. Controls: pause, mute, CC, skip (and close, for a replay). If the browser
blocks autoplay, a quiet Play button appears on the frame.

Captions are WebVTT files next to the videos: `forced` lines always show (they carry the story where footage is
silent); `captions` show when CC is on (same CC setting as the Usher's film).

**The Unexpected Guide** (`assets/video/guide/`): plays once, when the reader first chooses GO SEE FOR
YOURSELF (the city loads underneath). Parts: encounter → "Be honest. How old do I look?" → invitation →
GO WITH HER. → journey. At the end the reader is set down in the 3D city at the Global Kitchen (`arrival`), the
city's first encounter (`intro`) is marked done, and the film is saved in Field Records with a "Watch again"
button. Shot 02 has no sound, so its five lines are forced captions; the spoken dialogue of all three parts is in
`guide_0N_*.en.vtt` (from the script, timed to the speech).

## GO IN: photo-and-text visits (`city3d/js/story.js`, `city3d/js/stories.js`) — Superseded

*Kept as a record of the step between films and guides.* Each destination's placeholder story was removed as its
guide arrived; `STORIES` is now empty and `story.js` stays only as the renderer for any future visit.


GO IN at the six destinations (Integrated Residence apartments, Global Kitchen, Exchange Hub, Bathhouse, After
Hours, Community Garden) opens an editorial page over the city instead of a video: the space's name, a main
photograph with numbered hotspots, an intro, the resident's portrait and quote, "What would you like to ask?"
(answers open in place, some with a second photograph), "Look more closely", system cards, more photographs,
and Back to the building / Back to the city. Every photo and text is a labelled placeholder
(PHOTO PLACEHOLDER — …, TEXT PLACEHOLDER — …) in `stories.js`; replace them there. Questions asked go to Field
Records; any answer, detail or card can be kept in Pocket Notes. Leaving a visit counts as having been there
(the day's chapters move on as before). Add a story under a location's encounter id to give it the same page.
The Unexpected Guide stays a film.

First, the Integrated Residence had five finished scenes on this page format (interview, care, amenities, clinic,
everyday services). The author's next brief asked for the 3D building itself to drive the content, which led to
the guide below and its reuse for every destination.

## The destination guides (`city3d/js/guide.js`, `city3d/js/guides/*.js`)

One renderer, one data file per place. A guide is either a whole place (`residence`, `bathhouse`, `afterhours`,
`garden`) or a scoped part of one (`SCOPE`: Global Kitchen inside the residence, Exchange Hub inside the mall),
with its own overview and sub-areas. Sub-areas that the model does not have as rooms are camera views onto what
is already modelled (hidden locations without pins); nothing was rebuilt. Saves ("Keep") go to **Pocket Notes**
with an attribution line (first they went to Field Records; changed at the author's request). Interviews support
stage directions, group conversations (`{ who, say }`), conditional openings, contextual links and closing
choices. Colour: cover pink for voices, quotes and headings; blue for wayfinding. The panel and pages keep clear
of the Pocket tab inside the magazine.

### Integrated Residence — the building drives the editorial guide (`city3d/js/guide.js`, `city3d/js/guides/residence.js`)
Selecting the residence (in the city or by its pin) docks a guide beside the 3D model: photograph, title, introduction
and the spaces to explore (Private Residences = Apartments, Integrated Care, Shared Amenities, Neighborhood Clinic =
the ground-floor clinic & pharmacy, Everyday Services = the market). Choosing a space — in the model or in the list —
flies the camera there and shows that space's photograph, text and topics. Deeper pages open over the city: the
resident interview (*A Home of Her Own*, six questions in any order; Q4 links to the health system and integrated
care) and *What If Healthcare Came to You?* (system diagram with optional HOME DOT and a separate emergency line, the
"How would it work?" example in three paths, sections A–G). Back to the space / building overview / city. Quotes and
discoveries save to Pocket Notes. Photographs: `city3d/assets/stories/<asset id>.jpg` (ids in `ASSETS`); a missing
file shows a labelled placeholder. `residence_exterior` is defined but not shown (the overview uses the collage).

### Global Kitchen — a guide inside the residence (`city3d/js/guides/kitchen.js`)
The circular timber pavilion keeps its place in the Integrated Residence (location `global-kitchen`). Selecting it
shows its own overview (*There's always room at the table*, the feature *The Art of an Ordinary Meal*) and three
areas, each a camera view inside the pavilion: `gk-dining` (The Dining Room), `gk-kitchen` (The Open Kitchen),
`gk-chef` (Meet Today's Guest Chef → the interview, six questions in any order). The guide's `SCOPE` tells
js/guide.js which locations belong to it. Photographs: `kitchen_dining`, `kitchen_open`, `kitchen_guest_chef`
(the first set was replaced when the guest chef's portrait did not match the brief's description).


### Exchange Hub — a guide inside the shopping centre (`city3d/js/guides/exchange.js`)
Location `exchange-hub` (first floor of the mall) opens its overview: *Knowledge goes both ways*, the optional
"What would you like to learn?" (choose any; the last option can write a line into Pocket Notes), the concept and
"How participation works" as expandable sections. Five sections are camera views onto what the floor already holds:
`xh-life`, `xh-repair`, `xh-digital` (studios behind glass at the back), `xh-library`, `xh-mentor` → the mentor's
interview (seven questions, any order). Opening the interview stores `"mentor"` in localStorage `oldnews.met.v1`;
After Hours can read it to acknowledge an earlier meeting, and must work without it. Photographs:
`exchange_overview`, `exchange_life`, `exchange_workshop`, `exchange_digital`, `exchange_digital_help`,
`exchange_mentor` (the mentor photo is the character reference for After Hours).

### Bathhouse — a guide beside the bathhouse model (`city3d/js/guides/bathhouse.js`)
Selecting the bathhouse shows *Nothing to do. Nowhere else to be.*, six places and two expandable sections (*The Art
of Doing Nothing*, *Pleasure Is Part of Public Life*). Existing locations are renamed to the brief: `bath-pools`
(Bathing & Thermal Rooms), `bath-lounge` (Social Lounge), `bath-upper` (Massage & Relaxation); three camera views onto
the lounge's own corners: `bath-gaming`, `bath-dining`, `bath-regulars`. The PC gaming room is described, not
modelled. *Meet the Regulars* is a group conversation (`{ who, say }` lines; Maya, Eleanor, Daniel), eight questions
in any order, closing with "I'll stay a little longer" / "I'll keep exploring". Photographs: `bathhouse_overview`,
`bathhouse_lounge` (also used for the dining area), `bathhouse_gaming`, `bathhouse_thermal`,
`bathhouse_relaxation`, `bathhouse_regulars`.

### After Hours — the night (`city3d/js/guides/afterhours.js`)
By day the guide shows only the quiet front and "Let the evening come"; nothing has to be finished first (the day and
night chapters now advance by a manual offer, `advance.when: "manual"`). At night: *Past your bedtime?*, four rooms —
`club` (Dance Floor), `listening-bar` (Listening Bar), and two camera views onto what is already modelled: `ah-chill`
(the armchair corner) and `ah-dj` (the booth). *Meet the DJ* opens with "Oh. You again." if the reader met the mentor
at the Exchange Hub (`oldnews.met.v1` has `"mentor"`, or the Exchange encounter is done), otherwise with "Hello."; Q7
then adds one line of narration recalling the Exchange Hub. Closing choices: dance floor / listening bar / keep
exploring. Photographs: `afterhours_overview`, `afterhours_dancefloor`, `afterhours_listening` (also the chill room);
`afterhours_dj` (the interview), `afterhours_dj_booth` (the booth view); identity reference: `exchange_mentor` (a
first DJ photograph of a different person was not used, to keep the reveal true).

### Community Garden & the closing (`city3d/js/guides/garden.js`)
The garden guide is open at any time of day; the next-morning chapter still leads here after After Hours. Overview
*Another ordinary morning*, one space (`garden-beds`: four topics and a quote), the kindergarten and care home next
door. **Take a moment.** opens a photographic sequence (garden → infant's eye → crossfade → older person's eye, lines
added step by step; manual Continue, opacity only, no motion under `prefers-reduced-motion`), ending with
*Continue exploring* / *Finish your field visit*. Finishing marks the `garden` encounter done; nothing ends the city
by itself.

Iterations of the closing, in order: (1) the brief's final editorial *Back in my day...*, then **Your field notes**
(pass, Pocket Notes and Field Records listed as saved, or an empty notebook) and one optional question, *What would
you like growing older to feel like?*; (2) the editor's own letter *OLD NEWS, GOOD NEWS!* replaced the final
editorial; (3) a downloadable *Certificate of Field Reporting*; (4) the author's redesign: the Field Report and
*Dear older me* replaced the field-notes list, the question and the certificate; (5) the report became saveable as
an image. The last page: *See you when we're older!* over scattered pink stars of many sizes, with Return to the city
/ Revisit your field notes / Back to the cover (in the magazine). Photographs: `garden_overview`, `garden_everyday` (the first frame of the sequence), `garden_courtyard` (the garden
space), `ending_infant_eye` (cropped to the elder eye's 16:9 frame, eye at the same place), `ending_elder_eye`.

### Daylight follows exploration
The city opens in the morning. In the daytime chapter the light moves on one step each time the reader looks into a
new destination (`config.daylight`: residence, Global Kitchen, Exchange Hub, bathhouse, garden → morning, late morning,
midday, afternoon, early evening). Early evening already opens After Hours; "Let the evening come" is still there at
any time. Seen destinations are kept with the story state (restart clears them).

### The reader's certificate (closing page) — Superseded (removed)
After the field notes, the reader can make a *Certificate of Field Reporting*: their name (from the press pass, or
typed), and one line they choose from their own Pocket Notes (their answer to the closing question goes straight in).
Nothing is counted or scored. "Download certificate" draws it on a canvas in the browser and saves a PNG; nothing is
uploaded.

### Ways to the same ending
- **Natural:** closing the DJ's interview at After Hours (the first time) brings *A message from your editor* —
  "Meet me at the Community Garden in the morning." *See you in the morning* moves the story to the next morning,
  brings the camera near the garden and makes its pin call softly (until the reader goes in). *I'm not done exploring
  yet* just closes it.
- **Early:** **FILE YOUR REPORT** at the bottom of the Pocket (magazine; shown once the city is open — standalone: a
  button in the corner of the city). The Editor asks first: *One last stop* (only if the garden hasn't been visited)
  / *I'm ready to file my report* (the photographic sequence, then the closing) / *Keep exploring*.
- **The closing:** the eyes → the Editor: "Well, reporter… So, what's worth reporting?" → **the reader's Field
  Report**, built from their own Pocket Notes: *Words worth keeping* (saved quotes, with who said them), *Things I
  noticed* (saved discoveries), *From my notebook* (their own lines); an editable headline and byline (press-pass
  photo); click a line to leave it out; with nothing saved, one or two lines can be picked from the issue, or skipped;
  *Dear older me* (kept in Pocket Notes). Report state: localStorage `oldnews.report.v1`. **Save my field report** draws the page (without the lines left out) on a canvas and saves a PNG;
  nothing is uploaded. Then the editor's letter and *See you when we're older!*
- **Also:** walking into the Community Garden and choosing *Take a moment.* at any time.

## Publishing

- Two Claude artifacts during development: the magazine (with the city under `city3d/`) and the city on its
  own. Since Dec 15 the repository is published with GitHub Pages from `main` (root); `.nojekyll` keeps files
  as they are.
- Photographs are resized to at most 1600 px wide (JPEG, quality 82–88) and never cropped, except
  `ending_infant_eye`, cropped to the older eye's 16:9 frame so the crossfade lines up.

## Iteration history

From the commit log (`git log --reverse`), grouped:

- **Dec 4 — Cover and Editor's Note.** Gaze-tracking cover (four rounds on eye travel, lash line, crop); Editor's
  Note with focus reveal, footnotes, page turn; rewritten in the editor's own voice.
- **Dec 10 — The assignment and the 2D city.** Envelope, letter, briefing placeholder, lanyard press pass, photo
  booth; type roles, palettes, print effects, Print Lab; GO SEE FOR YOURSELF; the illustrated 2D map; Pocket Bar.
- **Dec 11–13 — From prototype to 3D city.** Integrated Residence in Three.js as a separate route; Blender GLB
  workflow; a visual-quality slice with CC0 materials; then the full 3D city with six places, story chapters,
  time of day and mobility, embedded in page 03. The approved Usher film. Many rounds of city art direction
  (homes in one language, landmarks, care pavilions, kindergarten, floor texture, toy figures, dog walkers,
  POP!/HOP! details) from the author's feedback.
- **Dec 14 — City systems.** Street sections, accessible crossings, HOP!/POP! routes, docks, the Rest Network,
  privacy at home, system layers; fixes for seating, wheelchairs and camera behaviour.
- **Dec 15 — Stories and the ending.** The Unexpected Guide as a reusable cinematic encounter (subtitles from
  the author's timed script); placeholder photo-and-text visits; the Integrated Residence guide, then Global
  Kitchen, Exchange Hub, Bathhouse, After Hours and Community Garden from one brief each; photographs as they
  arrived; ground flicker fix; daylight that follows exploration; the closing iterations above; the Field
  Report, Dear Older Me, the editor's invitation and FILE YOUR REPORT; the standalone city's films; publishing.
