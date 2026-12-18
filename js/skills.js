import { createDemoPlayer } from "./demos.js?v=37";
import { chime } from "./sound.js?v=36";

export function initSkills() {
  const section = document.getElementById("skills");
  const keys = [...section.querySelectorAll("[data-skill]")];
  const screen = section.querySelector(".scope");
  const index = screen.querySelector(".scope-index");
  const summary = screen.querySelector(".demo-summary");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const player = createDemoPlayer(screen, motion);
  const pad = n => String(n).padStart(2, "0");

  function select(key, play = true) {
    const pos = keys.indexOf(key);
    for (const button of keys) button.setAttribute("aria-pressed", String(button === key));
    index.textContent = pad(pos + 1) + " / " + pad(keys.length);
    summary.textContent = key.dataset.summary;
    player.play(key.dataset.skill, key.querySelector(".key-name").textContent);
    if (play) {
      chime(pos, true);
      const top = document.getElementById("nav").getBoundingClientRect().bottom;
      if (screen.getBoundingClientRect().top < top - 10) {
        screen.scrollIntoView({ block: "start", behavior: motion.matches ? "instant" : "smooth" });
      }
    }
  }

  keys.forEach((key, i) => {
    key.onclick = () => select(key);
    key.onkeydown = e => {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
      if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const next = keys[(i + step + keys.length) % keys.length];
      next.focus({ preventScroll: true });
      select(next);
    };
  });
  // Numeric shortcuts are local to this section, including after nav selection.
  document.addEventListener("keydown", e => {
    if (e.repeat || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !/^[1-9]$/.test(e.key)) return;
    if (e.target !== document.body && !section.contains(e.target)) return;
    const bounds = screen.getBoundingClientRect();
    if (bounds.top > innerHeight * .6 || bounds.bottom < innerHeight * .4) return;
    select(keys[Number(e.key) - 1]);
  });
  screen.querySelector(".demo-replay").addEventListener("click", () => chime(0, true));
  select(keys[0], false);
}
