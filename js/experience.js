// Experience as one line, drawn downward like ink from a pen as the visitor
// scrolls. The line wavers a little between stops, the way a hand does, and
// loops once each time the story goes back to Boise (the Micron summers). A
// stop lights when the pen tip reaches it. The last stretch, to 20XX?, is dashed.
// Purdue is not on the line; it sits to one side as the ground it all happens on.
// Under reduced motion the line is drawn in full and every stop is lit.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function initExperience({ reduce } = {}) {
  const run = document.getElementById("xp-run");
  const svg = document.getElementById("xp-ink");
  const list = document.getElementById("xp-list");
  if (!run || !svg || !list) return;
  const steps = [...list.querySelectorAll(".xp-step")];
  if (steps.length < 2) return;
  run.classList.add("is-inked");

  let samples = [], total = 0, pins = [], ink, tail, ghost, bead, lastLen = -1;

  // A loop at depth y: the line comes down, swings once around a circle on its
  // right (down, out, up and over) and carries on down from the same point.
  function loop(x, y, R) {
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const a = Math.PI - (Math.PI * 2 * i) / 72;
      pts.push([x + R + R * Math.cos(a), y + R * Math.sin(a)]);
    }
    return pts.map(([px, py]) => `L${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  }

  function build() {
    const box = run.getBoundingClientRect();
    const narrow = innerWidth <= 860;
    const R = narrow ? 11 : 22, sway = narrow ? 5 : 9;
    pins = steps.map((li) => {
      const r = li.querySelector(".xp-pin").getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
    });
    const x = pins[0].x;
    let d = `M${x} ${pins[0].y}`, dTail = "";
    for (let i = 1; i < pins.length; i++) {
      const y0 = pins[i - 1].y, y1 = pins[i].y, D = y1 - y0;
      let seg;
      if (steps[i].hasAttribute("data-loop") && D > R * 4) {
        const mid = (y0 + D * 0.5 - R).toFixed(1);
        seg = `L${x} ${mid} ${loop(x, +mid, R)} L${x} ${y1.toFixed(1)}`;
      } else {
        // a hand's small waver, alternating sides
        const s = i % 2 ? sway : -sway;
        seg = `C${x + s} ${(y0 + D * 0.35).toFixed(1)} ${x - s} ${(y0 + D * 0.65).toFixed(1)} ${x} ${y1.toFixed(1)}`;
      }
      if (steps[i].classList.contains("is-future")) dTail = `M${x} ${y0.toFixed(1)} ${seg}`;
      else d += ` ${seg}`;
    }

    svg.setAttribute("viewBox", `0 0 ${box.width.toFixed(0)} ${box.height.toFixed(0)}`);
    svg.innerHTML = `<path class="xp-ghost" d="${d} ${dTail.replace(/^M[^ ]+ [^ ]+/, "")}"/>
      <path class="xp-line" d="${d}"/><path class="xp-tail" d="${dTail}"/>
      <circle class="xp-bead" r="${narrow ? 4.5 : 5.5}"/>`;
    ghost = svg.querySelector(".xp-ghost");
    ink = svg.querySelector(".xp-line");
    tail = svg.querySelector(".xp-tail");
    bead = svg.querySelector(".xp-bead");

    // Sample the drawn line once: for any depth, how much ink reaches it.
    total = ink.getTotalLength();
    samples = [];
    let maxY = -Infinity;
    for (let s = 0; s <= total; s += 3) {
      const p = ink.getPointAtLength(s);
      maxY = Math.max(maxY, p.y);
      samples.push({ s, x: p.x, y: p.y, maxY });
    }
    const end = ink.getPointAtLength(total);
    samples.push({ s: total, x: end.x, y: end.y, maxY: Math.max(maxY, end.y) });
    ink.style.strokeDasharray = `${total} ${total}`;
    lastLen = -1;
    update();
  }

  // The first sample whose depth reaches y (the line can climb inside a loop).
  function lengthAt(y) {
    let lo = 0, hi = samples.length - 1;
    if (y <= samples[0].maxY) return 0;
    if (y >= samples[hi].maxY) return hi;
    while (lo < hi) { const m = (lo + hi) >> 1; if (samples[m].maxY < y) lo = m + 1; else hi = m; }
    return lo;
  }

  let tick = false;
  function update() {
    tick = false;
    if (!samples.length) return;
    const top = run.getBoundingClientRect().top;
    // The pen tip rides 62% of the way down the screen.
    const tipY = reduce ? Infinity : innerHeight * 0.62 - top;
    const i = lengthAt(tipY), sm = samples[i];
    const len = tipY === Infinity ? total : sm.s;
    if (Math.abs(len - lastLen) > 0.5) {
      lastLen = len;
      ink.style.strokeDashoffset = (total - len).toFixed(1);
      const moving = !reduce && len > 0 && len < total;
      bead.classList.toggle("on", moving);
      if (moving) { bead.setAttribute("cx", sm.x.toFixed(1)); bead.setAttribute("cy", sm.y.toFixed(1)); }
    }
    const done = len >= total - 1;
    tail.classList.toggle("on", done && (reduce || tipY >= pins[pins.length - 1].y));
    let current = -1;
    steps.forEach((li, k) => {
      const reached = k < pins.length - 1 ? tipY >= pins[k].y - 1 : done && tipY >= pins[k].y - 1;
      li.classList.toggle("is-reached", reached);
      if (reached) current = k;
    });
    steps.forEach((li, k) => li.classList.toggle("is-current", k === current));
  }

  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  let rt = 0;
  const rebuild = () => { clearTimeout(rt); rt = setTimeout(build, 80); };
  addEventListener("resize", rebuild);
  if ("ResizeObserver" in window) new ResizeObserver(rebuild).observe(list);
  document.fonts?.ready.then(build);
  build();
}
