// Run before the rest of the portfolio so its scripts don't delay the film.
const cover = document.getElementById("opening");
const take = document.getElementById("take");
let pending = true;
let deadline, fade;
export let showing = false;

export function finishOpening(fast = true) {
  pending = false;
  if (!showing) return;
  showing = false;
  clearTimeout(deadline);
  take.pause();
  if (!fast && !location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  document.body.classList.remove("playing");
  cover.classList.remove("sliding");
  if (fast || document.documentElement.classList.contains("still")) {
    cover.hidden = true;
  } else {
    cover.classList.add("out");
    fade = setTimeout(() => { cover.hidden = true; }, 560);
  }
  cover.dispatchEvent(new Event("openingchange"));
}

export function openFilm() {
  pending = false;
  showing = true;
  clearTimeout(fade);
  cover.classList.remove("out", "sliding");
  cover.hidden = false;
  document.body.classList.add("playing");
  cover.dispatchEvent(new Event("openingchange"));
  take.muted = document.getElementById("audio").getAttribute("aria-pressed") !== "true";
  take.volume = .75;
  if (take.error || take.networkState === take.NETWORK_NO_SOURCE) take.load();
  take.currentTime = 0;
  // Give slow starts time to buffer, but never leave a stalled cover in place.
  deadline = setTimeout(finishOpening, 8000);
  take.play().catch(error => {
    if (!showing) return;
    // A browser can deny audible autoplay while still permitting silent video.
    if (error.name === "NotAllowedError" && !take.muted) {
      take.muted = true;
      return take.play().catch(() => finishOpening());
    }
    finishOpening();
  });
}

take.ontimeupdate = () => {
  if (showing && take.currentTime > 1.4) cover.classList.add("sliding");
};
take.onended = () => finishOpening(false);
take.onerror = () => finishOpening();
// With nested sources a failed fetch can fire only on the source element.
take.lastElementChild.onerror = () => finishOpening();
document.getElementById("bypass").onclick = () => finishOpening();
for (const event of ["wheel", "touchmove", "hashchange", "keydown", "pagehide"]) {
  window.addEventListener(event, () => finishOpening(), { passive: true });
}

// An opening in a background tab should start when the visitor can see it.
function startWhenVisible() {
  if (!document.hidden && pending) openFilm();
  else if (document.hidden && showing) finishOpening();
}
document.addEventListener("visibilitychange", startWhenVisible);
startWhenVisible();
