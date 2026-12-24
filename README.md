# mnabikhel.github.io

Muntaz Nabikhel's portfolio: finance software that shows its work.

## Structure

- `index.html`, `site.css`: the homepage. The opening film is a set of still frames in `assets/film/`, picked by scroll position (`d` for wide screens, `m` for phones). The place and time in the lens come from the visitor's own device; `lens.js` says where the lens is in each frame
- `northgate.html`, `styles.css`, `northgate.css`: the Northgate case study and its WIP calculator (`northgate.css` brings it into the homepage's look)
- `assets/`: the film frames (rendered in Blender), product screens (all made-up data), the share image and the Mona Sans font (SIL Open Font License, see `mona-sans-LICENSE.txt`)
- `Northgate_*.pdf` / `.xlsx`: case study downloads

No frameworks and no build step. Preview with `python3 -m http.server`, then open http://localhost:8000.
