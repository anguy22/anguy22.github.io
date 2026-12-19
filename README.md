# anguy22.github.io

Run `./serve.ps1 -NoOpen` or `python -m http.server 8123 --bind 127.0.0.1` and open [the local site](http://localhost:8123/).

## Intro and illustrations

[opening.js](js/opening.js) and [opening.css](css/opening.css) animate the Enter key when the page becomes visible. Press Enter or Space, or tap the key, to trigger it early. Skip, scrolling or Escape dismisses the intro. The click and whoosh in [enter.wav](img/etude/enter.wav) follow the sound setting and browser autoplay rules. Reduced motion and data saving skip the intro and start the illustrations paused.

[experience.js](js/experience.js) moves the illustration between sections. The reflection follows the beam in the six-second lithography loop. The videos and WebP posters live in [img/etude](img/etude). The typefaces and their licenses live in [fonts/etude](fonts/etude). [sound.js](js/sound.js) plays interface tones on interaction.

Edit the native disclosures in [index.html](index.html). Each employer’s `data-art` selects a drawing from [illustrations.js](js/illustrations.js). Both Micron terms share the fab layout. All diagrams use illustrative data.

## Education

Update the degree, GPA, scholarships and certificates directly in [index.html](index.html). Dates use academic semesters.

## Projects

Each project in the showcase corresponds to a scene in [projects.js](js/projects.js), in order. The graphics use illustrative data. Playback pauses offscreen and starts paused for reduced motion.

The [Gated Agent Workflow demo](js/workflow.js) walks through a fictional Daybreak Coffee website. It models plan approval, three milestones, two internal attempts to fix a Sunday-hours bug, human review, and a dual-signature release. [The conveyor](js/workflow-line.js) and [the review slides](js/workflow-deck.js) read the same state. The café preview and seven daily checks use the same JavaScript function. Other evidence, versions, agent activity and publication are simulated. Nothing leaves the browser.

Test the main path with **Go** on the plan and setup, **Recycle** on the café page, then **Go** on the revised page and release. Sign as the second reviewer to finish. Arrow keys switch slides while focus is inside the walkthrough. Skip animation and reduced motion stop at each decision. Three recycles at one gate trigger replanning.

The sample review is a mobile-adapted copy of the plugin’s equipment checkout deck, including its two screenshots and MIT license in [gated-agent-workflow](gated-agent-workflow). Keep this example separate from real project reviews.

## Skills

Each key in [index.html](index.html) selects a matching entry in [demos.js](js/demos.js) by its `data-skill` value. Edit its short explanation in `data-summary`. Examples use simulated data. [skills.js](js/skills.js) handles the buttons, number keys and arrow keys. Reduced motion displays the finished example immediately.

## Chess

[chess.js](js/chess.js) fetches the public Lichess profile as the section approaches. It reuses ratings for five minutes in the same tab and labels older figures if a refresh fails. The profile link works without scripts.
