# OLD NEWS — Interactive Magazine Cover (V1)

The first screen of OLD NEWS: an interactive magazine cover with The Usher on a moving polka-dot field.
Open `index.html` directly in a browser, or serve the folder (`python3 -m http.server`) for the most
accurate behaviour.

## Structure

```
index.html            page shell: cover (Page 01) + blank Page 02 placeholder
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
- `js/store.js`: everything is localStorage in this browser only (`oldnews.identity.v1`, `oldnews.notebook.v1`).
  Notebook entries: `{ kind: interview|quote|observation|reflection, text, who, where, at }` — interviews
  can call `OLDNEWS.store.addNote(...)` later.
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
- **Interview places** are just ids in `config.city.interviews` (placeholders now: care, kitchen, dogpark,
  afterhours). They get a PRESS sticker, hover lift, keyboard access; everything else is simply city.
- **Interview scene** (`js/interview.js`): placeholder title card in the place's own identity; records the
  visit. Future scripts call `NS.interview.recordChoice(type, text)` → Field Records.
- **Pocket Bar** (`js/pocket.js`, `css/pocket.css`): right edge, hidden in cinematic scenes.
  Pocket Notes (one blank page, autosaved, no prompts) · Reporter Pass (turn over to edit / delete / reset)
  · Field Records (visits, choices, first assumptions, answers — no quotes, scores or achievements).
  Old notebook entries are folded into Pocket Notes once.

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
- Cover V1 code was built with Claude from `HOMEPAGE-BRIEF.md`.

## Open items for review

- Masthead uses Anton stretched 2.1× vertically as a temporary stand-in for the custom/licensed face.
- The sclera retouch is still a flat tone and the iris sprite edge is crisp at full zoom.
- The dots' scale was set by eye; the fashion polka-dot reference wasn't part of this handoff.
- Reserved later-page palettes (Retro Pop, Electric Maximalism, blue/red dots) are not applied.

## 3D prototype — Integrated Residence (`proto-3d/`)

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

**Flow:** City overview → building focus → cutaway → interior location → encounter. A building click never starts a video. Only locations with an `encounter` offer "Go in".

**Places** (`city3d/js/config.js → places`, models in `js/model/places/`): Integrated Residence (Blender slice + procedural fallback), Global Kitchen (inside the Residence), Exchange Hub (mall), Bathhouse, After Hours, Community Garden (outdoors; kindergarten and care home). Background buildings (`js/model/city/background.js`) have no interiors.

**Swapping a model for a Blender GLB:** each place is a module that returns a `THREE.Group` plus cutaway specs. Replace the builder with a `loadGltf()` call (`js/model/source.js`). The artifact host does not serve `.glb`, so convert with `tools/glb_to_gltf_json.py`.

**Story** (`config.chapters`): intro → day → night → morning. Each chapter lists which places are `open`, plus an `advance` rule (`auto`, `{ encounters: n }`, or an `offer` button that the reader presses). None of these triggers is final. Edit them in config; no code changes are needed.

**Encounters** (`config.encounters`): `{ src, poster, duration, subtitles: [{ from, to, text }], stops: [{ at, prompt, choices: [{ label, clip? }] }] }`. With `src: null` a placeholder film leader plays. A choice is recorded, then plays its optional `clip`, then resumes the main video. All the intro's choices resume the same film on purpose. No dialogue has been written: every line is a placeholder.

**Records:** visits and choices go to the magazine's Field Records (`NS.store.record`). When the city runs standalone they go to `localStorage oldnews.records.v1`.

**Time of day** (`config.times`) is driven by the story, not by a real clock. Review keys: Shift+T cycles the time of day, Shift+1–4 jumps to morning/day/evening/night, Shift+N moves to the next chapter.

**Mobility** (`config.mobility`): POP! (one person), HOP! Mini (1–2 passengers), HOP! Plus (ramp unfolds at stops).

## The Usher's film (page 03 briefing)

- Master: 4096×2650, 24 fps, 29.9 s (not in the repo). Web encodes are in `assets/video/`: `usher-briefing.mp4` is 1920×1242 (H.264 CRF 20, preset slow, faststart, AAC 128k); `usher-briefing-1280.mp4` is for narrow screens and Save-Data; there is also a poster JPG.
  `ffmpeg -i master.mp4 -vf "scale=1920:1242:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -crf 20 -tune film -movflags +faststart -c:a aac -b:a 128k -ac 1 usher-briefing.mp4`
- The frame follows the film's own aspect ratio (`config.briefing.aspect`), so nothing is cropped.
- Subtitles come from `config.briefing.script`, timed to the pauses in the audio. `usher-briefing.en.vtt` holds the same lines. Readers can turn subtitles on or off with CC; the choice is remembered.
- At `cueAt` (28.4 s) the pass drops in and interrupts the Usher: her voice fades out over `cutFade` and the frame freezes behind the pass. Set `cueAt: "end"` to hold the last frame for `holdEnd` seconds instead. Replay is available as ↺ in the player and as "Watch the Usher again" on the pass scene.

## Homes: integrated living is the norm (`city3d/js/model/city/homes.js`)

The Integrated Residence is one of many homes in the same system, not a special project. Every background housing block uses one of three typologies, with one 2060 design language. Plans are soft and curved. White slab edges wrap round as continuous balconies behind glass balustrades. Homes sit behind frosted glass (bright, never see-through; a soft glow at night) with slim mullions and warm timber bands. Entrances are level, with 1:12 ramps and canopies, and each building has a small forecourt and restrained planting. Older brick blocks keep their character and gain curved new parts.
- `vertical()`: a larger mixed-use block. A grocer, a pharmacy and a care station sit behind curved glass at street level, under a white canopy ring. The shared floor (kitchen, lounge, care team) is timber. Homes stack above, and each floor shifts slightly so the block turns as it rises. On the roof are a garden, solar panels and a round glass pavilion.
- `horizontal()`: two or three small curved buildings with green roofs, a round timber-and-glass community kitchen, and a white canopy on slender posts linking every entrance.
- `adapted()`: an older brick block renovated and connected. It has an added round glass lift, a level entrance, bolted-on balconies with screens, and solar panels.

Each block is pickable, and its card gives the typology and a line about how it shares in care, kitchens and services.
