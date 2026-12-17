# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/). Scroll past Experience to see the wafer sequence.

## Wafer anatomy

Edit [js/anatomy-data.js](js/anatomy-data.js) to change the title and five cards. Each card takes a label, alt text, a caption and an image path. An optional `href` makes the card a link.

Use a single local file such as `img/wafer/substrate.svg` or supply three 4:5 WebP files. For example, `img/wafer/substrate` loads `substrate-320.webp`, `substrate-640.webp` or `substrate-960.webp` from that folder.
