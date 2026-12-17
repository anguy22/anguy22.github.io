# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/).

## Illustrated experience

Edit the five `.role` articles in [index.html](index.html). The homepage takes each card’s short label from `data-label` and its illustration from the article. Supply a 4:5 WebP at 320, 640 and 960 pixels wide. In the Micron article, each topic button corresponds to a paragraph in the same order. Optional `data-image` paths omit the `img/` prefix, size and extension.

[experience.js](js/experience.js) handles scrolling, touch, keys and transitions. With reduced motion or limited space the two layouts stack. All entries remain readable without JavaScript. [sound.js](js/sound.js) synthesizes the interface tones locally after the visitor turns sound on.
