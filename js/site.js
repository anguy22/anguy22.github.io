import { initProjects } from "./projects.js?v=44";
import { initSkills } from "./skills.js?v=44";
import { initChess } from "./chess.js?v=44";
import { initExperience } from "./experience.js?v=46";
import { chime } from "./sound.js?v=44";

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

// The same control limits apply to every position of the slider.
const input = $("#reading");
function measure() {
  const value = input.valueAsNumber;
  const flag = Math.abs(value - 100) > 3;
  const y = n => 66 - (n - 100) * 10;
  const data = [99,101,100.5,98.5,99.5,101,100,101.5,99,100,99.5,value];
  const points = data.map((n,i) => [9 + i * 31, y(n)]);
  $("#nm").textContent = value + " nm";
  input.setAttribute("aria-valuetext", value + " nanometers");
  $("#finding").textContent = flag ? "Investigate this point" : "Within the limits";
  $("#finding").classList.toggle("alert", flag);
  $("#skills").classList.toggle("signal", flag);
  const color = flag ? "#ffc58a" : "#c4ceff";
  $("#spc").innerHTML = [97,100,103].map(n =>
    `<path d="M8 ${y(n)}h350" stroke="#80849f" stroke-dasharray="${n === 100 ? "none" : "3 5"}"/>
     <text x="366" y="${y(n)+5}" font-family="Mono" font-size="15" fill="#c7ccdb">${n}</text>`
  ).join("") + `<polyline points="${points.join(" ")}" fill="none" stroke="${color}" stroke-width="2"/>` +
    points.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="${i === 11 ? 5 : 3}" fill="${color}"/>`).join("");
}
input.oninput = measure;
input.onchange = () => chime(Math.abs(input.valueAsNumber - 100) > 3 ? 0 : 3, true);
measure();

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
initChess();
