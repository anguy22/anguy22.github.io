// Experience as a story told on a map of threads. The section is tall and its
// frame is pinned while the visitor scrolls through it; scroll position picks the
// chapter, and the chapter's thread draws itself in as the visitor keeps going.
//
// The map has lanes. Boise on the left, where it started (Sawtooth UAV) and where
// the line loops back to each summer (Micron). Purdue is the trunk; at Purdue the
// line branches: recognition, certifications, data. The data branch winds on into
// Purdue Soccer, the semiconductor branch into SSA. Threads weave: the semiconductor
// line passes under the first Micron loop and over the second. Every thread meets
// at 20XX?.
//
// Short viewports and reduced motion keep the plain, chronological list.

const VB_W = 600, VB_H = 810;
const L = { boise: 56, semi: 186, trunk: 316, data: 446 };

// Where each chapter sits. side: where its label goes.
const NODES = {
  sawtooth: { x: L.boise, y: 60, side: "right", at: "start" },
  purdue: { x: L.trunk, y: 160, side: "right" },
  scholar: { x: L.data, y: 235, side: "right" },
  certs: { x: L.semi, y: 310, side: "left" },
  datamine: { x: L.data, y: 385, side: "right" },
  micron26: { x: L.boise, y: 465, side: "right" },
  soccer: { x: L.data, y: 545, side: "right" },
  ssa: { x: L.semi, y: 615, side: "left" },
  micron27: { x: L.boise, y: 690, side: "right", dashed: true },
  next: { x: L.trunk, y: 770, side: "right", dashed: true },
};

// The threads each chapter draws. lead: the one the bead rides along.
const PATHS = {
  sawtooth: [{ id: "saw", d: "M56 60 V118", lead: true }],
  purdue: [{ id: "move", d: "M56 118 C56 150 86 160 136 160 H316", lead: true }],
  scholar: [
    { id: "t2", d: "M316 160 V235" },
    { id: "sch", d: "M316 190 C316 222 336 235 376 235 H446", lead: true },
  ],
  certs: [
    { id: "t3", d: "M316 235 V310" },
    { id: "cer", d: "M316 265 C316 297 296 310 256 310 H186", lead: true },
  ],
  datamine: [
    { id: "t4", d: "M316 310 V385" },
    { id: "dm", d: "M316 340 C316 372 336 385 376 385 H446", lead: true },
  ],
  micron26: [
    { id: "t5", d: "M316 385 V512" },
    { id: "m26", d: "M316 404 C316 424 304 428 284 428 H100 Q56 428 56 465 Q56 502 100 502 H284 C304 502 316 506 316 520", lead: true },
  ],
  soccer: [
    { id: "t6", d: "M316 512 V545" },
    { id: "dat", d: "M446 385 C446 425 414 440 414 465 C414 490 446 505 446 545", lead: true },
  ],
  ssa: [
    { id: "t7", d: "M316 545 V615" },
    { id: "sem", d: "M186 310 V615", lead: true },
  ],
  micron27: [
    { id: "t8", d: "M316 615 V745" },
    { id: "m27", d: "M316 628 C316 648 304 652 284 652 H100 Q56 652 56 690 Q56 728 100 728 H284 C304 728 316 732 316 745", lead: true, dashed: true },
  ],
  next: [
    { id: "t9", d: "M316 745 V770", lead: true },
    { id: "sem2", d: "M186 615 V700 C186 744 236 770 302 770" },
    { id: "dat2", d: "M446 545 V700 C446 744 396 770 330 770" },
  ],
};

// [over, under]: where the threads cross, the under thread breaks for the over one.
const WEAVES = [["m26", "sem"], ["sem2", "m27"]];

const NS = "http://www.w3.org/2000/svg";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;
const pad = (v) => String(v).padStart(2, "0");

export function initExperience() {
  const scroller = document.getElementById("xp-scroll");
  const frame = scroller?.querySelector(".xp-frame");
  const content = frame?.querySelector(".xp-frame-inner");
  const stage = document.getElementById("xp-stage");
  const list = document.getElementById("xp-list");
  if (!content || !stage || !list) return;
  const steps = [...list.querySelectorAll(".xp-step")];
  const keys = steps.map((li) => li.dataset.node);
  if (steps.length < 2 || keys.some((k) => !NODES[k])) return;
  const n = steps.length;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  scroller.style.setProperty("--n", n);

  // ---- build the map ----
  const threads = [];
  keys.forEach((k, i) => (PATHS[k] || []).forEach((p) => threads.push({ ...p, step: i })));
  const z = new Map(threads.map((t) => [t.id, 0]));
  WEAVES.forEach(([over, under]) => { z.set(over, 1); z.set(under, -1); });
  const unders = new Set(WEAVES.map(([, u]) => u));
  const order = [...threads].sort((a, b) => z.get(a.id) - z.get(b.id));

  const masks = order.filter((t) => t.dashed || unders.has(t.id)).map((t) => `
      <mask id="xpm-${t.id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${VB_W + 40}" height="${VB_H + 40}">
        ${t.dashed ? `<path class="xp-mdraw" d="${t.d}"/>` : `<rect x="-20" y="-20" width="${VB_W + 40}" height="${VB_H + 40}" fill="#fff"/>`}
        <g class="xp-gaps"></g>
      </mask>`).join("");
  const paths = order.map((t) => {
    const masked = t.dashed || unders.has(t.id);
    return `<path class="xp-thread${t.dashed ? " dashed" : ""}" data-id="${t.id}" d="${t.d}"${masked ? ` mask="url(#xpm-${t.id})"` : ""}/>`;
  }).join("");
  const nodes = keys.map((k, i) => {
    const nd = NODES[k];
    return `<g class="xp-node${nd.dashed ? " dashed" : ""}" data-i="${i}" transform="translate(${nd.x} ${nd.y})"><circle class="xp-halo" r="16"/><circle class="xp-dot" r="7"/></g>`;
  }).join("");
  const labels = keys.map((k, i) => {
    const nd = NODES[k], li = steps[i];
    return `<span class="xp-lab is-${nd.side}" data-i="${i}" style="left:${pct(nd.x, VB_W)};top:${pct(nd.y, VB_H)}"><b>${li.dataset.tag}</b><small>${li.dataset.sub}</small></span>`;
  }).join("");

  stage.innerHTML = `<div class="xp-map">
      <svg class="xp-svg" viewBox="0 0 ${VB_W} ${VB_H}" preserveAspectRatio="xMidYMid meet">
        <defs>${masks}</defs>
        <path class="xp-guide" d="M${L.boise} 34 V790"/>
        <g class="xp-ghost">${threads.map((t) => `<path${t.dashed ? ' class="dashed"' : ""} d="${t.d}"/>`).join("")}</g>
        <g>${paths}</g>
        <g>${nodes}</g>
        <circle class="xp-bead" r="5"/>
      </svg>
      <span class="xp-lane" style="left:${pct(L.boise, VB_W)};top:0">Boise, ID</span>
      <span class="xp-lane" style="left:${pct(L.trunk, VB_W)};top:0">West Lafayette, IN</span>
      ${labels}
    </div>`;

  const svg = stage.querySelector(".xp-svg");
  const bead = svg.querySelector(".xp-bead");
  const nodeEls = [...svg.querySelectorAll(".xp-node")];
  const labEls = [...stage.querySelectorAll(".xp-lab")];
  threads.forEach((t) => {
    t.el = svg.querySelector(`.xp-thread[data-id="${t.id}"]`);
    t.draw = t.dashed ? svg.querySelector(`#xpm-${t.id} .xp-mdraw`) : t.el;
    t.amt = -1;
  });
  const byId = new Map(threads.map((t) => [t.id, t]));
  const counter = document.createElement("p");
  counter.className = "xp-count num";
  counter.setAttribute("aria-hidden", "true");
  list.before(counter);

  // Lengths and crossings need the map rendered, so they are measured on first pin.
  let measured = false;
  const gaps = [];
  function measure() {
    if (measured) return;
    measured = true;
    threads.forEach((t) => {
      t.len = t.el.getTotalLength();
      t.draw.style.strokeDasharray = `${t.len} ${t.len}`;
    });
    const sample = (t) => {
      const pts = [];
      for (let s = 0; s <= t.len; s += 2) { const p = t.el.getPointAtLength(s); pts.push({ x: p.x, y: p.y, t: s / t.len }); }
      return pts;
    };
    WEAVES.forEach(([o, u]) => {
      const over = byId.get(o), under = byId.get(u);
      if (!over || !under) return;
      const A = sample(over), B = sample(under), hits = [];
      for (const a of A) for (const b of B) {
        if (Math.abs(a.x - b.x) < 2.2 && Math.abs(a.y - b.y) < 2.2 && !hits.some((h) => Math.hypot(h.x - a.x, h.y - a.y) < 16)) hits.push(a);
      }
      const holder = svg.querySelector(`#xpm-${u} .xp-gaps`);
      hits.forEach((h) => {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", h.x.toFixed(1)); c.setAttribute("cy", h.y.toFixed(1)); c.setAttribute("r", "0"); c.setAttribute("fill", "#000");
        holder.append(c);
        gaps.push({ c, over, t: h.t });
      });
    });
  }

  // ---- state ----
  let active = -1, lastE = -1;
  const stateOf = (i, k) => (i < k ? "done" : i === k ? "active" : "upcoming");
  function render(k, e) {
    if (k === active && Math.abs(e - lastE) < 0.002) return;
    const changed = k !== active;
    active = k; lastE = e;

    threads.forEach((t) => {
      const amt = t.step < k ? 1 : t.step > k ? 0 : e;
      if (amt !== t.amt) {
        t.amt = amt;
        t.draw.style.strokeDashoffset = (t.len * (1 - amt)).toFixed(2);
        t.el.style.opacity = amt > 0 ? "" : "0";
      }
      if (changed) t.el.classList.toggle("act", t.step === k);
    });
    gaps.forEach((g) => g.c.setAttribute("r", g.over.amt >= g.t ? "7" : "0"));

    const arrived = (i) => i < k || (i === k && (NODES[keys[i]].at === "start" || e >= 0.9));
    nodeEls.forEach((el, i) => { el.dataset.state = stateOf(i, k); el.classList.toggle("on", arrived(i)); });
    labEls.forEach((el, i) => { el.dataset.state = stateOf(i, k); el.classList.toggle("on", arrived(i)); });

    const lead = threads.find((t) => t.step === k && t.lead);
    if (lead && e > 0.02 && e < 0.98) {
      const p = lead.el.getPointAtLength(lead.len * e);
      bead.setAttribute("cx", p.x.toFixed(1)); bead.setAttribute("cy", p.y.toFixed(1));
      bead.classList.add("on");
    } else bead.classList.remove("on");

    if (changed) {
      steps.forEach((li, i) => { li.dataset.state = stateOf(i, k); });
      counter.textContent = `${pad(k + 1)} / ${pad(n)}`;
    }
  }

  let tick = false, travel = 0, stickyTop = 0;
  const isPinned = () => scroller.classList.contains("is-scrolly");

  function update() {
    tick = false;
    if (!isPinned()) return;
    const raw = clamp((stickyTop - scroller.getBoundingClientRect().top) / travel, 0, 0.99999) * n;
    const k = Math.floor(raw), f = raw - k;
    // A chapter's thread draws over the first half of its scroll, then holds.
    const x = clamp((f + 0.08) / 0.55);
    render(k, 1 - (1 - x) * (1 - x));
  }

  function layout() {
    scroller.classList.toggle("is-scrolly", !motion.matches);
    if (!isPinned()) return;
    if (content.offsetHeight > frame.clientHeight) {
      scroller.classList.remove("is-scrolly");
      return;
    }
    measure();
    stickyTop = parseFloat(getComputedStyle(frame).top);
    travel = Math.max(1, scroller.offsetHeight - frame.offsetHeight);
    active = -1;
    update();
  }

  list.addEventListener("focusin", (event) => {
    if (!isPinned() || !event.target.matches(":focus-visible")) return;
    const index = steps.indexOf(event.target.closest(".xp-step"));
    if (index < 0) return;
    const frameBounds = frame.getBoundingClientRect();
    if (active === index && frameBounds.top >= stickyTop && frameBounds.bottom <= innerHeight) return;

    // The entries share one visual slot. Give the focused link its chapter.
    const start = scrollY + scroller.getBoundingClientRect().top - stickyTop;
    const stepCenter = (index + 0.6) / n;
    scrollTo({ top: start + travel * stepCenter, behavior: "instant" });
    update();
  });

  addEventListener("scroll", () => {
    if (!tick && isPinned()) {
      tick = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  addEventListener("resize", layout);
  motion.addEventListener("change", layout);
  document.fonts?.ready.then(layout);
  layout();
}
