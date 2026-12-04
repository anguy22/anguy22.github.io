// Experience as one line through the roles, drawn like ink from a pen. The line
// wavers a little between stops, the way a hand does, and makes one round loop
// each time the story goes back to Boise (the Micron summers). A stop lights when
// the pen reaches it.
//
// Pinned: the section holds still under the nav while the visitor scrolls, and
// scrolling draws the line from the first stop to the last. If the roles (and, on
// wide screens, the Purdue tile beside them) do not fit the screen, the section
// scrolls normally instead and the pen tip rides 62% of the way down the screen.
// On narrow screens the Purdue tile moves below the pinned part.
// Under reduced motion the line is drawn in full and every stop is lit.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function initExperience({ reduce } = {}) {
  const scroller = document.getElementById("xp-scroll");
  const frame = scroller?.querySelector(".xp-frame");
  const layout = frame?.querySelector(".xp-layout");
  const run = document.getElementById("xp-run");
  const svg = document.getElementById("xp-ink");
  const list = document.getElementById("xp-list");
  const after = document.getElementById("xp-after");
  const purdue = layout?.querySelector(".xp-purdue");
  if (!scroller || !frame || !layout || !run || !svg || !list) return;
  const steps = [...list.querySelectorAll(".xp-step")];
  if (steps.length < 2) return;
  run.classList.add("is-inked");
  scroller.style.setProperty("--n", steps.length);

  let samples = [], total = 0, pins = [], ink, bead, lastLen = -1;
  let pinned = false, travel = 1, stickyTop = 0;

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

  function draw() {
    const box = run.getBoundingClientRect();
    const narrow = innerWidth <= 860;
    const R = narrow ? 11 : 20, sway = narrow ? 5 : 8;
    pins = steps.map((li) => {
      const r = li.querySelector(".xp-pin").getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
    });
    const x = pins[0].x;
    let d = `M${x} ${pins[0].y.toFixed(1)}`;
    for (let i = 1; i < pins.length; i++) {
      const y0 = pins[i - 1].y, y1 = pins[i].y, D = y1 - y0;
      if (steps[i].hasAttribute("data-loop") && D > R * 4) {
        const top = (y0 + D * 0.5 - R).toFixed(1);
        d += ` L${x} ${top} ${loop(x, +top, R)} L${x} ${y1.toFixed(1)}`;
      } else {
        // a hand's small waver, alternating sides
        const s = i % 2 ? sway : -sway;
        d += ` C${x + s} ${(y0 + D * 0.35).toFixed(1)} ${x - s} ${(y0 + D * 0.65).toFixed(1)} ${x} ${y1.toFixed(1)}`;
      }
    }

    svg.setAttribute("viewBox", `0 0 ${box.width.toFixed(0)} ${box.height.toFixed(0)}`);
    svg.innerHTML = `<path class="xp-ghost" d="${d}"/><path class="xp-line" d="${d}"/><circle class="xp-bead" r="${narrow ? 4.5 : 5.5}"/>`;
    ink = svg.querySelector(".xp-line");
    bead = svg.querySelector(".xp-bead");

    // Sample the line once: for any depth, how much ink reaches it.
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
  }

  // The first sample whose depth reaches y (the line climbs inside a loop).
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
    let tipY;
    if (reduce) tipY = Infinity;
    else if (pinned) {
      // hold a moment at each end, draw in between
      const p = clamp((stickyTop - scroller.getBoundingClientRect().top) / travel);
      const q = clamp((p - 0.04) / 0.88);
      tipY = pins[0].y + (pins[pins.length - 1].y - pins[0].y) * q;
    } else tipY = innerHeight * 0.62 - run.getBoundingClientRect().top;

    const sm = samples[lengthAt(tipY)];
    const len = tipY === Infinity ? total : sm.s;
    if (Math.abs(len - lastLen) > 0.5) {
      lastLen = len;
      ink.style.strokeDashoffset = (total - len).toFixed(1);
      const moving = !reduce && len > 0 && len < total - 1;
      bead.classList.toggle("on", moving);
      if (moving) { bead.setAttribute("cx", sm.x.toFixed(1)); bead.setAttribute("cy", sm.y.toFixed(1)); }
    }
    let current = -1;
    steps.forEach((li, k) => {
      const reached = tipY >= pins[k].y - 1;
      li.classList.toggle("is-reached", reached);
      if (reached) current = k;
    });
    steps.forEach((li, k) => li.classList.toggle("is-current", k === current));
  }

  function arrange() {
    // the Purdue tile: beside the roles when wide, below the pinned part when narrow
    const narrow = innerWidth <= 860;
    if (purdue && after) {
      if (narrow && purdue.parentElement !== after) after.append(purdue);
      if (!narrow && purdue.parentElement !== layout) layout.append(purdue);
    }
    scroller.classList.add("is-pinned");
    pinned = !reduce && layout.offsetHeight <= frame.clientHeight;
    scroller.classList.toggle("is-pinned", pinned);
    stickyTop = parseFloat(getComputedStyle(frame).top) || 0;
    travel = Math.max(1, scroller.offsetHeight - frame.offsetHeight);
    draw();
    update();
  }

  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  let rt = 0;
  const rearrange = () => { clearTimeout(rt); rt = setTimeout(arrange, 80); };
  addEventListener("resize", rearrange);
  document.fonts?.ready.then(arrange);
  arrange();
}
