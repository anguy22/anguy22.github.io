// Experience as a Gantt chart, the industrial engineer's own diagram. It is built
// from the dates on the list below it, so the list stays the single source (and
// what screen readers read); the chart is a picture of it. Pointing at a bar or a
// list item lights both.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const toIndex = (s) => { const [y, m] = s.split("-").map(Number); return y * 12 + (m - 1); };

export function initExperience({ reduce }) {
  const host = document.getElementById("gantt"), list = document.getElementById("xp-list");
  if (!host || !list) return;
  const items = [...list.querySelectorAll(".xp-item[data-start]")];
  const now = new Date(), today = now.getFullYear() * 12 + now.getMonth() + now.getDate() / 31;

  const rows = items.map((li) => {
    const start = toIndex(li.dataset.start);
    const open = !li.dataset.end; // "Present"
    const end = open ? today : toIndex(li.dataset.end) + 1; // through the end of the last month
    return { li, start, end, open, incoming: li.classList.contains("is-incoming"), label: li.dataset.short };
  });
  // Range: from the first January to one month past the last end (or today).
  const first = Math.floor(Math.min(...rows.map((r) => r.start)) / 12) * 12;
  const last = Math.ceil(Math.max(today, ...rows.map((r) => r.end))) + 1;
  const pct = (m) => ((m - first) / (last - first)) * 100;

  let ticks = "";
  for (let m = first; m <= last; m++) {
    const mon = m % 12;
    if (mon === 0) ticks += `<span class="g-tick year" style="left:${pct(m)}%"><span>${Math.floor(m / 12)}</span></span>`;
    else if (mon % 3 === 0) ticks += `<span class="g-tick" style="left:${pct(m)}%"><span>${MONTHS[mon]}</span></span>`;
  }

  host.innerHTML = `<div class="g-rows">${rows.map((r, i) => `
      <div class="g-row" data-row="${i}">
        <span class="g-label">${r.label}</span>
        <span class="g-lane"><span class="g-bar${r.open ? " open" : ""}${r.incoming ? " incoming" : ""}"
          style="left:${pct(r.start)}%;width:${pct(r.end) - pct(r.start)}%;--i:${i}"></span></span>
      </div>`).join("")}
    </div>
    <div class="g-axis"><span class="g-lane">${ticks}</span></div>`;
  host.querySelector(".g-rows").insertAdjacentHTML("beforeend", `<span class="g-today-line" style="--x:${pct(today)}"><span>Today</span></span>`);

  // Bars grow from their start the first time the chart comes into view.
  if (reduce) host.classList.add("in");
  else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { host.classList.add("in"); io.disconnect(); } }, { threshold: 0.3 }).observe(host);

  // Linked highlight between the chart and the list.
  const light = (i) => {
    host.querySelectorAll(".g-row").forEach((row) => row.classList.toggle("lit", row.dataset.row === String(i)));
    items.forEach((li, k) => li.classList.toggle("lit", k === i));
    host.classList.toggle("has-lit", i !== null);
    list.classList.toggle("has-lit", i !== null);
  };
  host.querySelectorAll(".g-row").forEach((row) => {
    const i = Number(row.dataset.row);
    row.addEventListener("pointerenter", () => light(i));
    row.addEventListener("pointerleave", () => light(null));
    row.addEventListener("click", () => light(i)); // touch: tap to light
  });
  items.forEach((li, i) => {
    li.addEventListener("pointerenter", () => light(i));
    li.addEventListener("pointerleave", () => light(null));
  });
}
