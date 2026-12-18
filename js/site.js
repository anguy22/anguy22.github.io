import { initTank } from "./tank.js?v=32";
import { initChess } from "./chess.js?v=32";
import { initExperience } from "./experience.js?v=34";
import { initEducation } from "./education.js?v=34";
import { chime } from "./sound.js?v=34";

const EMAIL = "nguy1051@purdue.edu";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

initExperience();
initEducation();

// The companion lives in Skills. Defer its canvas work until the tank is near.
const skills = $("#skills");
let fish;
const tankObserver = new IntersectionObserver(async ([entry]) => {
  document.body.classList.toggle("tank-active", entry.isIntersecting);
  if (entry.isIntersecting && !fish) {
    const { createFish } = await import("./fish.js?v=33");
    fish ??= createFish({ back: $("#fish-back"), front: $("#fish-front"), reduce });
  }
}, { rootMargin: "80px" });
tankObserver.observe(skills);

/* ---------- Copy email ---------- */
// A label that changes meaning arrives through a short blur, not a snap.
const swap = (el, text) => {
  el.textContent = text;
  if (!reduce) el.animate([{ opacity: .2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 180, easing: "ease-out" });
};
$$("[data-copy-email]").forEach((btn) => {
  let timer = 0;
  btn.addEventListener("click", async () => {
    const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    try { await navigator.clipboard.writeText(EMAIL); }
    catch { location.href = `mailto:${EMAIL}`; return; }
    btn.style.minWidth = `${btn.offsetWidth}px`; // hold the width while the label changes
    clearTimeout(timer);
    if (!btn.classList.contains("copied")) swap(btn, "Copied");
    btn.classList.add("copied");
    chime(2, true);
    timer = setTimeout(() => { swap(btn, label); btn.classList.remove("copied"); }, 2000);
  });
});

/* ---------- Nav ---------- */

// Picking a section moves focus to its heading as well as scrolling there.
$$('#nav-links a:not([href="#experience"])').forEach((a) => a.addEventListener("click", () => {
  const heading = $(`${a.getAttribute("href")} .section-title`);
  if (heading) setTimeout(() => heading.focus({ preventScroll: true }), 0);
}));
// Active link: the last section whose top has passed 40% of the viewport.
const navMap = new Map($$("#nav-links a").map((a) => [a.getAttribute("href").slice(1), a]));
const sections = $$("#experience, main > .section[id]");
let navTick = false, current = null;
function markNav() {
  navTick = false;
  const line = innerHeight * 0.4;
  let id = null;
  for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
  if (id === current) return;
  current = id;
  navMap.forEach((a, key) => (key === id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
addEventListener("scroll", () => { if (!navTick) { navTick = true; requestAnimationFrame(markNav); } }, { passive: true });
addEventListener("resize", markNav);
markNav();

// Carry the stagger from the index into the sections below it.
if (!reduce && window.IntersectionObserver) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) continue;
      const parts = $$(".section-title, .university, .semesters, .credentials > div, .contact-email, .contact-actions", entry.target);
      parts.forEach((part, i) => part.animate([
        { opacity: 0, transform: "translateY(18px)" },
        { opacity: 1, transform: "none" }
      ], { duration: 600, delay: 65 * i, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" }));
    }
  }, { rootMargin: "0px 0px -6%" });
  $$("main > .section").forEach(section => reveal.observe(section));
}

/* ---------- Skills tank ---------- */
initTank({ reduce });
skills.addEventListener("click", event => {
  const skill = event.target.closest("[data-skill]")?.dataset.skill;
  if (!skill) return;
  const index = $$(".chip", skills).findIndex(button => button.dataset.skill === skill);
  if (index >= 0) chime(index, true);
});

/* ---------- Chess (live) ---------- */
initChess();
