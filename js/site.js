import { initProjects } from "./projects.js?v=48";
import { initWorkflow } from "./workflow.js?v=48";
import { initSkills } from "./skills.js?v=47";
import { initChess } from "./chess.js?v=44";
import { initExperience } from "./experience.js?v=49";
import { chime } from "./sound.js?v=47";

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const menu = $("#menu");
const nav = $("#nav-links");

function openMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
  if (open) nav.querySelector("a").focus({ preventScroll: true });
}
menu.onclick = () => openMenu(!nav.classList.contains("open"));
document.addEventListener("focusin", e => {
  if (nav.classList.contains("open") && e.target !== menu && !nav.contains(e.target)) openMenu(false);
});
document.addEventListener("click", e => {
  if (nav.classList.contains("open") && e.target !== menu) openMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    openMenu(false);
    menu.focus();
  }
});

const preference = matchMedia("(prefers-reduced-motion: reduce)");
const motion = new EventTarget();
const noMotion = () => preference.matches || !!navigator.connection?.saveData;
function setPaused(paused) {
  motion.matches = paused;
  root.classList.toggle("still", paused);
  root.classList.toggle("optin", !paused);
  const label = paused ? "Enable motion" : "Pause motion";
  $("#motion").title = label;
  $("#motion").setAttribute("aria-label", label);
  motion.dispatchEvent(new Event("change"));
}
$("#motion").onclick = () => setPaused(!motion.matches);
preference.addEventListener("change", () => setPaused(noMotion()));
setPaused(noMotion());

const copy = $("#copy");
let reset;
copy.onclick = async () => {
  const email = $(".email");
  try {
    await navigator.clipboard.writeText(email.textContent);
    copy.textContent = "Copied";
    chime(3, true);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = "Address selected";
  }
  clearTimeout(reset);
  reset = setTimeout(() => { copy.textContent = "Copy email"; }, 2400);
};

root.classList.add("ready");
initExperience(motion);
initSkills(motion);
initProjects(motion);
initWorkflow(motion);
initChess();
