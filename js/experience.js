// Experience as a scroll-driven timeline. The section is tall and its frame is
// pinned while the visitor scrolls through it. Scroll position picks the active
// step: its text comes into full ink while the others recede, and the diagram on
// the left gains that step's station: a pill stepping down and to the right (a
// descent), joined to the one before by an arrow that draws itself in. The last
// step is the open question, 20XX?.
// Without JS it is a plain list. Under reduced motion the same states apply
// without transitions.

const ICONS = {
  // database: the Data Mine
  db: `<ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6"/><path d="M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6"/>`,
  // wafer with dies: Micron
  wafer: `<path d="M8.5 19.7A8.5 8.5 0 1 1 15.5 19.7Z"/><path d="M7 8h10M5.6 12h12.8M7 16h10M9 5v14M12 3.5v16M15 5v14" opacity=".55"/>`,
  // ball: Purdue Soccer
  ball: `<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2l3.2 2.3-1.2 3.8h-4l-1.2-3.8Z"/><path d="M12 8.2V3.6M15.2 10.5l4.1-1.4M14 14.3l2.6 3.6M10 14.3l-2.6 3.6M8.8 10.5L4.7 9.1"/>`,
  // chip: Semiconductor Student Alliance
  chip: `<rect x="6.5" y="6.5" width="11" height="11" rx="1.6"/><rect x="9.5" y="9.5" width="5" height="5" rx=".6"/><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/>`,
  // the open question
  next: `<path d="M9.2 9.2a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.8v.8"/><circle cx="12" cy="17.6" r=".6" fill="currentColor"/>`,
};

export function initExperience({ reduce }) {
  const scroller = document.getElementById("xp-scroll"), stage = document.getElementById("xp-stage"), list = document.getElementById("xp-list");
  if (!scroller || !stage || !list) return;
  const steps = [...list.querySelectorAll(".xp-step")];
  const n = steps.length;
  scroller.style.setProperty("--n", n);
  scroller.classList.add("is-scrolly");

  // The diagram: one pill per step, plus the connectors between them.
  stage.innerHTML = `<div class="xp-track"><svg class="xp-links"></svg>${steps.map((li, i) => `
      <div class="xp-pill${li.classList.contains("is-incoming") ? " incoming" : ""}${li.classList.contains("is-future") ? " future" : ""}" style="--i:${i}">
        <span class="xp-ico"><svg viewBox="0 0 24 24">${ICONS[li.dataset.icon] || ""}</svg></span>
        <span class="xp-pill-text"><b>${li.dataset.tag}</b><small>${li.dataset.sub}</small></span>
      </div>`).join("")}</div>`;
  const track = stage.querySelector(".xp-track"), links = stage.querySelector(".xp-links");
  const pills = [...stage.querySelectorAll(".xp-pill")];
  let active = -1;

  // Elbow arrows: down from under the previous pill's icon, then across into the next pill.
  function drawLinks() {
    const W = track.offsetWidth, H = track.offsetHeight;
    links.setAttribute("viewBox", `0 0 ${W} ${H}`);
    links.setAttribute("width", W); links.setAttribute("height", H);
    let d = "";
    for (let i = 0; i < pills.length - 1; i++) {
      const a = pills[i], b = pills[i + 1];
      const x0 = a.offsetLeft + 27, y0 = a.offsetTop + a.offsetHeight;
      const y1 = b.offsetTop + b.offsetHeight / 2, x1 = b.offsetLeft - 7, r = Math.min(10, (x1 - x0) / 2, (y1 - y0) / 2);
      d += `<path class="xp-link" data-to="${i + 1}" pathLength="1" d="M${x0} ${y0 + 3} V${y1 - r} Q${x0} ${y1} ${x0 + r} ${y1} H${x1}"/>
        <path class="xp-head" data-to="${i + 1}" d="M${x1 - 5} ${y1 - 4} L${x1} ${y1} L${x1 - 5} ${y1 + 4}"/>`;
    }
    links.innerHTML = d;
    lightLinks();
    fit();
  }

  // Shrink the diagram to fit short screens rather than clip it.
  function fit() {
    stage.style.setProperty("--fit", 1);
    const room = stage.clientHeight, need = track.offsetHeight;
    const w = stage.clientWidth, needW = track.offsetWidth;
    const k = Math.min(1, room / need || 1, w / needW || 1);
    stage.style.setProperty("--fit", k.toFixed(3));
  }

  function set(k) {
    if (k === active) return;
    active = k;
    steps.forEach((li, i) => { li.dataset.state = i < k ? "done" : i === k ? "active" : "upcoming"; });
    pills.forEach((p, i) => { p.dataset.state = i < k ? "done" : i === k ? "active" : "upcoming"; });
    lightLinks();
  }
  // Also run after drawLinks rebuilds the paths (fonts loading, resize).
  function lightLinks() {
    links.querySelectorAll("[data-to]").forEach((el) => el.classList.toggle("on", Number(el.dataset.to) <= active));
  }

  let tick = false;
  function update() {
    tick = false;
    const r = scroller.getBoundingClientRect();
    const frameH = scroller.querySelector(".xp-frame").offsetHeight;
    const run = Math.max(1, r.height - frameH);
    const p = Math.max(0, Math.min(0.9999, -r.top / run));
    set(Math.floor(p * n));
  }
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", () => { drawLinks(); update(); });
  if (document.fonts?.ready) document.fonts.ready.then(drawLinks);
  drawLinks();
  update();
  if (reduce) scroller.classList.add("reduce");
}
