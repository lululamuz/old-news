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

- **Gaze**: base portrait and iris sprites share one 1160×1355 SVG viewBox; each iris is clipped
  to its eye aperture, offset up to 15 / 8 source px, smoothed by lerp. Touch, reduced motion,
  or a failed image load fall back to the static master portrait.
- **Dots**: each column is its own looping track (pattern duplicated, wrapped by one period);
  neighbouring columns move in opposite directions. About 10% of dots (at least one per column)
  are price bursts, seeded per browser session.
- **Bursts**: hover / keyboard focus pauses only that column and scales the burst to 1.15.
  Click / tap / Enter grows it into a saying; its column stays paused until Close, Escape or a click
  outside. Bursts behind the portrait's opaque pixels don't react.
- **Keyboard**: only bursts currently on screen are tab stops, so Tab never scroll-jumps the page.
- **Pages**: native scrolling with scroll-snap; the chevron scrolls to Page 02.

## Asset notes

- `assets/usher-portrait.png` and `assets/usher-eye-base.png` are the approved originals, unchanged.
- The page uses `*.clean.png` copies: identical pixels except near-invisible background haze
  (alpha ≤ 4 everywhere, alpha ≤ 14 away from the subject) set to fully transparent. The haze made a
  faint rectangle/smudges visible on the yellow ground.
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
- Sclera retouch and the iris edge are a little flat/crisp at full zoom.
- The dots' scale was set by eye; the fashion polka-dot reference wasn't part of this handoff.
- Reserved later-page palettes (Retro Pop, Electric Maximalism, blue/red dots) are not applied.
