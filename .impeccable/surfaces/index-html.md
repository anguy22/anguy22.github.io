---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: home (index.html)

Mode: Experience. Audience: peers and network first (phone, from a shared link); recruiters second.
Job: know who Andrew is in one screen, browse experience and projects, open the toolbox, see live chess, write to him.
Pinned by the user (2026-11-24): ryanrana.com's feel (black ground, quiet nav, lowercase bio with inline footnotes, plain lists, one handmade section), glossy black metal with dark green accents, white type; Apple "hello"-style handwriting of the name; bookshelf replaced by a tool chest; 3D ride retired. Classy, modern, clean.

## Direction contract

THESIS: A quiet black page with one handmade object: a glossy black tool chest whose drawers hold Andrew's skills as objects in green foam. Refuses the category's card-grid portfolio and the old site's 3D spectacle.

OWN-WORLD: Near-black ground tinted green, white ink, muted green-gray secondary text. Glossy black enamel and polished chrome as the only materials (chest, drawer fronts, handles, tools, hero particles, name stroke). Dark green appears as foam liner, the live dot, focus rings, the fitted normal curve and active states, never as a page fill. One grotesk (Host Grotesk), lowercase prose, bold sentence-case section heads.

STORY: The visitor watches his name write itself, reads a short lowercase bio whose phrases open footnotes, scans experience and projects, opens drawers to see what he works with, sees his live chess rating, copies his email.

FIRST VIEWPORT: Thin nav (name left, five links right). Left column: the cursive "andrew nguyen" drawn as one chrome pen stroke about 560px wide, then bio with two-column dash list of footnoted roles, a live Lichess line, then copy-email pill plus icon buttons. Right half: a canvas where chrome balls fall through an invisible peg field into a histogram while a green normal curve fits over it; n counts up.

FORM: User-pinned direction (reference: ryanrana.com, translated, no code or assets copied). Toolbox form chosen: tool chest drawers. Hero: chrome bell curve. Lettering: custom monoline script. seed:573b038834836d6f (roll superseded by the user's pin).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Signature interaction and motion grammar

Signature (updated 2026-11-24): a goldfish companion swims through the hero copy (behind text, in front in open water), follows scroll in the right margin, and darts to any clicked control to look at it. A skills aquarium holds one symbolic object per skill (eel, database coral, sunken knight, kelp bar chart, ...) at varied sizes and depths; selecting one spotlights it, fills a brushed-steel placard, and the goldfish swims over to stay beside it. Motion grammar: name stroke draws once on load (~4s total); the fish steers with a limited turn rate and eased speed; under reduced motion the fish rests in one pose. No pause control, by Andrew's decision.

## Dive layer (2026-12-03)

The page reads as a dive. Hero: a still sea gradient with grain blooms in (0.6 s), then WebGL caustics (js/water.js, own shader, half resolution, paused off screen, one still frame under reduced motion) fade in over the open water at 1.5 s; both scroll away with the hero. A depth gauge in the left margin (≥1440 px wide; js/gauge.js, 10 m per section) jumps to sections; narrower screens get the same progress as a hairline under the nav. Intro, kicker ("Industrial engineering and statistics at Purdue") and links show at once while the name writes; "Explore skills" is the primary hero action, Copy email secondary.
Experience: a pinned scroll timeline (js/experience.js), after Andrew's reference (anthropic.com/institute/recursive-self-improvement, its 2021–20XX? diagram; pattern only, nothing copied). It replaces the Gantt chart and a later sounding line, both rejected on 2026-12-03. The section is tall and its frame sticks under the nav; scroll position picks the active role. Left: one pill per role (icon, employer, year) stepping down and right, oldest first, each joined to the last by an elbow arrow that draws in; past pills dim, the active pill is water blue, the 2027 role and the closing "Next · 20XX?" pill are dashed. Right: date, role and "employer · place" for every role, with all but the active one at 32% ink. Under 860 px the diagram sits above and scales to fit, and only the active role's text shows. Without JS it is a plain list; under reduced motion the same states switch without transitions. Education follows as one wide card (header plus three chip groups in a row at ≥1000 px).
Skills: selection updates at once, the chosen object's outline flies into the demo window, the demo plays once and holds with Replay (data-fish-ignore). A hand taps the SQL coral until the first touch (sessionStorage). Under 1100 px the skill buttons sit directly above the demo.
Chess: last numbers cached in localStorage; ratings roll per digit to live values when the section is on screen; slow and failed requests say so (with the cached date).
Copy email: label blurs to "Copied", the fish swims over and blows three bubbles.
Greys are one cool temperature (blue-grey) to match the water; no coloured glow shadows.

## Unresolved

Project images: none exist; projects carry drawn chrome diagrams instead. Dates for the Solar PV and bridge regression projects are unknown and are not shown.
