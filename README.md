# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/).

## Illustrated experience

Edit the six `.role` articles in [index.html](index.html). The homepage takes each card’s short label from `data-label` and its illustration from the article. Supply a 4:5 WebP at 320, 640 and 960 pixels wide. Within each article, each topic button corresponds to a paragraph in the same order. Optional `data-image` paths omit the `img/` prefix, size and extension.

[experience.js](js/experience.js) handles scrolling, touch, keys and transitions. With reduced motion or limited space the two layouts stack. All entries remain readable without JavaScript. [sound.js](js/sound.js) synthesizes the interface tones locally after the visitor turns sound on.

## Education timeline

Edit the chronological list in `#education` in [index.html](index.html). Each `.result` contains a dated GPA. Update the current GPA in `.academic` when adding a result. Group scholarships and certifications from the same semester in a single `.milestone`. The month in `data-date` positions the pin within that semester. The visible heading gives the semester without implying a specific award date.

[education.js](js/education.js) draws the timeline from the start month to the last recorded result. The upper pins show awards and the lower pins show GPA dates. The silver shape is decorative. The timeline turns vertical on narrow screens and follows the text height. Use the two legend buttons to highlight scholarships or certifications.

## Skills

Each key in [index.html](index.html) selects a matching entry in [demos.js](js/demos.js) by its `data-skill` value. Edit its short explanation in `data-summary`. Examples use simulated data. [skills.js](js/skills.js) handles the buttons, number keys and arrow keys. Reduced motion displays the finished example immediately.
