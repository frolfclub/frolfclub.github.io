# FrolfClub.com 🥏

A 2003-style portal on a 1983 disc golf course. Plain HTML/CSS/JS, no build step. Deploy the folder as-is
to GitHub Pages with the custom domain (CNAME = frolfclub.com). Paths are root-absolute (`/css/...`), so it
must be served from a domain root (custom domain or a `username.github.io` repo).

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000

## Layout
- `js/layout.js` wraps every page's `<div id="content">` in the banner, nav, ticker, sidebars and footer. Edit nav/ticker/ads here.
- `js/frolf.js` click-to-throw discs, toasts, Easter eggs. `js/quiz.js` quiz engine (define `window.QUIZ`).
- `css/site.css` all styling. `vendor/leaflet/` map library (BSD-2) for Guess the Course.

## Sections
- Games: `games/arcade/` (Frolf Club Super Arcade: full 9-hole round, top-down throws + side-view putting inside 20 m; separate copy, shares no files with putt), `games/putt/` (putting game), `games/guess-the-course/` (37 DGPT courses 2021–2025 in `courses.js`, map tiles from CARTO/OSM), `games/pin-the-disc/`
- Tools: `tools/putting-practice/` (JYLY, Ladder, Circle 1×100), `tools/skins/`, `tools/spice/` (rules list in `rules.js`)
- Quizzes: `quizzes/alter-ego/`, `quizzes/which-disc/` (placeholder for the find-your-disc quiz)
- Interactive: `interactive/bag-tags/`, `interactive/wall/`, `interactive/hall-of-fame/` (local-only storage for now)
- Frolf World: `world/` links

## Easter eggs (shh)
Konami code · type `ace`, `fore`, `vhs`, `1983`, `chains`, `mulligan`, `beer`, `frolf` · click the banner sky 5x ·
poke the tree 10x · throw 100 discs · click the fake ad · rare secret rule in Spice · put "frisbee" in your bag tag name ·
wander 10,000 px on the wall · ace Guess the Course (within 15 mi).
