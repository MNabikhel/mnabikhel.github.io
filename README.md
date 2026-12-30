# mnabikhel.github.io
Portfolio — finance, accounting, and AI-directed builds.

## Structure

- `index.html` — portfolio homepage (hero, featured build, work, projects, credentials, contact)
- `northgate.html` — Northgate Constructors case study, including the interactive WIP Mini-Lab
- `styles.css` — shared design system for both pages (no frameworks, no build step)
- `op.css`, `op.js` — the opening scene of the homepage
- `wk.css`, `wk.js` — work, projects, background and contact on the homepage
- `cue6.css`, `cue6.js` — the CanUEven scene; pictures in `img/cue/`
- `cd6.css`, `cd6.js` — the CloseDesk scene; pictures in `img/desk/`
- `more.css`, `more.js` — the two "Learn more" parts: the button, opening and closing in place, links straight to them (`#canueven-more`, `#closedesk-more`)
- `share.jpg` — the picture shown when the site is shared as a link
- `cue7.css`, `cue7.js` — what opens under CanUEven; pictures in `img/cue7/`
- `cd7.css`, `cd7.js` — what opens under CloseDesk (its laptop uses the `cd8-` names); pictures in `img/cd7/`
- `turn.js` — keeps the reader's place when a phone is turned
- `screenshot-*.png`, `excel-*.png`, `headshot-4.jpg` — images used by the pages
- `Northgate_*.pdf / .xlsx / .pbit` — downloadable case-study files (`Northgate_WIP_Dashboard.pbix` is an incomplete upload that does not open; the `.pbit` template replaces it)

Fonts (Instrument Sans, Instrument Serif, JetBrains Mono) load from Google Fonts with system fallbacks.
Open `index.html` directly or serve the folder with any static server to preview locally.
