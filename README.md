# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/).

## Étude in Si

The opening plays silently once per tab on a visit without a fragment. [experience.js](js/experience.js) runs the opening, selects a video size at 800 px, and moves the illustration between sections. The MP4s and WebP posters live in [img/etude](img/etude). The typefaces and their licenses live in [fonts/etude](fonts/etude). [sound.js](js/sound.js) plays the interface tones only after the visitor enables sound.

Edit the native disclosures in [index.html](index.html). Each employer’s `data-art` selects a drawing from [illustrations.js](js/illustrations.js). Both Micron terms share the fab layout. All diagrams use illustrative data. With reduced motion or data saving enabled, the page starts with stills. Deep links skip the opening.

## Education

Update the degree, GPA, scholarships and certificates directly in [index.html](index.html). Dates use academic semesters.

## Projects

Each project in the showcase corresponds to a scene in [projects.js](js/projects.js), in order. The graphics use illustrative data. Playback pauses offscreen and starts paused for reduced motion.

The Gated Agent Workflow demo only changes the illustration. The sample review is a mobile-adapted copy of the plugin’s equipment checkout deck, including its two screenshots and MIT license in [gated-agent-workflow](gated-agent-workflow). Keep this example separate from real project reviews.

## Skills

The thickness chart in [site.js](js/site.js) uses illustrative readings and fixed limits of 97 and 103 nm. Readings exactly on either limit are within bounds.

Each key in [index.html](index.html) selects a matching entry in [demos.js](js/demos.js) by its `data-skill` value. Edit its short explanation in `data-summary`. Examples use simulated data. [skills.js](js/skills.js) handles the buttons, number keys and arrow keys. Reduced motion displays the finished example immediately.

## Chess

[chess.js](js/chess.js) fetches the public Lichess profile as the section approaches. It reuses ratings for five minutes in the same tab and labels older figures if a refresh fails. The profile link works without scripts.
