const cover = document.getElementById("opening");
const strike = document.getElementById("strike");
const enter = document.getElementById("enter");
const bypass = document.getElementById("bypass");
let pending = true;
let pressTimer, exitTimer, fadeTimer;
export let showing = false;

export function finishOpening(fast = true) {
  pending = false;
  if (!showing) return;
  showing = false;
  clearTimeout(pressTimer);
  clearTimeout(exitTimer);
  document.body.classList.remove("playing");
  if (fast) {
    strike.pause();
    cover.hidden = true;
  } else {
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    cover.classList.add("out");
    fadeTimer = setTimeout(() => { cover.hidden = true; }, 480);
  }
  cover.dispatchEvent(new Event("openingchange"));
}

function press() {
  if (!showing || cover.classList.contains("pressed")) return;
  clearTimeout(pressTimer);
  cover.classList.add("pressed");
  exitTimer = setTimeout(() => finishOpening(false), 640);
  // The visual transition also runs when audible autoplay is blocked.
  if (document.getElementById("audio").getAttribute("aria-pressed") === "true") {
    if (strike.currentTime) strike.currentTime = 0;
    strike.play().catch(() => {});
  }
}

export function openIntro() {
  pending = false;
  if (document.documentElement.classList.contains("still") ||
      (!document.documentElement.classList.contains("optin") &&
        (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData))) return;
  clearTimeout(fadeTimer);
  showing = true;
  cover.classList.remove("out", "pressed");
  cover.hidden = false;
  document.body.classList.add("playing");
  cover.dispatchEvent(new Event("openingchange"));
  pressTimer = setTimeout(press, 1050);
}

enter.onclick = press;
bypass.onclick = () => finishOpening();
window.addEventListener("keydown", event => {
  if (!showing || event.target === bypass) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    press();
  } else {
    finishOpening();
  }
});
for (const event of ["wheel", "touchmove", "hashchange", "pagehide"]) {
  window.addEventListener(event, () => finishOpening(), { passive: true });
}

function startWhenVisible() {
  if (!document.hidden && pending) openIntro();
  else if (document.hidden && showing) finishOpening();
}
document.addEventListener("visibilitychange", startWhenVisible);
startWhenVisible();
