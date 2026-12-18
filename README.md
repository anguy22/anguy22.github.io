# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/).

## Illustrated experience

Edit the six `.role` articles in [index.html](index.html). The homepage takes each card’s short label from `data-label` and its illustration from the article. Supply a 4:5 WebP at 320, 640 and 960 pixels wide. Within each article, each topic button corresponds to a paragraph in the same order. Optional `data-image` paths omit the `img/` prefix, size and extension.

[experience.js](js/experience.js) handles scrolling, touch, keys and transitions. With reduced motion or limited space the two layouts stack. All entries remain readable without JavaScript. [sound.js](js/sound.js) synthesizes the interface tones locally after the visitor turns sound on.

## Education scale

Add a finished term as another `<li>` in the `.terms` list in [index.html](index.html), with the date grades posted (`data-date`) and the GPA after that term (`data-gpa`). Also update the GPA in `.academic`, which shows without JavaScript. [education.js](js/education.js) draws the four-year scale from that list. The section holds still while the scroll moves the playhead to today's date. If the section is too tall for the screen, it scrolls normally and the playhead still follows the scroll.

Scholarships and certifications appear as the playhead reaches their term. Each `<li>` in `.credentials` takes a `data-date` near the middle of its term, which sets when it drops in. Its `<span>` gives the term name shown beside it.

## Skills

Each key in [index.html](index.html) selects a matching entry in [demos.js](js/demos.js) by its `data-skill` value. Edit its short explanation in `data-summary`. Examples use simulated data. [skills.js](js/skills.js) handles the buttons, number keys and arrow keys. Reduced motion displays the finished example immediately.
