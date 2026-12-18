# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/).

## Illustrated experience

Edit the six `.role` articles in [index.html](index.html). The homepage takes each card’s short label from `data-label` and its illustration from the article. Supply a 4:5 WebP at 320, 640 and 960 pixels wide. Within each article, each topic button corresponds to a paragraph in the same order. Optional `data-image` paths omit the `img/` prefix, size and extension.

[experience.js](js/experience.js) handles scrolling, touch, keys and transitions. With reduced motion or limited space the two layouts stack. All entries remain readable without JavaScript. [sound.js](js/sound.js) synthesizes the interface tones locally after the visitor turns sound on.

## Education

Each `.year` article in [index.html](index.html) contains one academic year, its GPA, scholarships and certifications. Add the next year when its results are available. [education.js](js/education.js) derives the navigation count and scroll distance from those articles.

Scroll or use the previous and next controls to change years. Click the GPA to replay the cap toss. Audio follows the site sound switch. Reduced motion and short screens use the controls without pinning. All years remain visible without JavaScript.

## Skills

Each key in [index.html](index.html) selects a matching entry in [demos.js](js/demos.js) by its `data-skill` value. Edit its short explanation in `data-summary`. Examples use simulated data. [skills.js](js/skills.js) handles the buttons, number keys and arrow keys. Reduced motion displays the finished example immediately.
