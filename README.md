# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/).

## Illustrated experience

Edit the five `.role` articles in [index.html](index.html). The homepage takes each card’s short label from `data-label` and its illustration from the article. Supply a 4:5 WebP at 320, 640 and 960 pixels wide. Within each article, each topic button corresponds to a paragraph in the same order. Optional `data-image` paths omit the `img/` prefix, size and extension.

[experience.js](js/experience.js) handles scrolling, touch, keys and transitions. With reduced motion or limited space the two layouts stack. All entries remain readable without JavaScript. [sound.js](js/sound.js) synthesizes the interface tones locally after the visitor turns sound on.

## Education

Update the degree, GPA, scholarships and certificates directly in [index.html](index.html). Dates use academic semesters.

## Projects

Each project in the showcase corresponds to a scene in [projects.js](js/projects.js), in order. The graphics use illustrative data. Playback pauses offscreen and starts paused for reduced motion.

The Gated Agent Workflow demo only changes the illustration. The sample review is a mobile-adapted copy of the plugin’s equipment checkout deck, including its two screenshots and MIT license in [gated-agent-workflow](gated-agent-workflow). Keep this example separate from real project reviews.

## Skills

Each key in [index.html](index.html) selects a matching entry in [demos.js](js/demos.js) by its `data-skill` value. Edit its short explanation in `data-summary`. Examples use simulated data. [skills.js](js/skills.js) handles the buttons, number keys and arrow keys. Reduced motion displays the finished example immediately.
