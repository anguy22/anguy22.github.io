import { chime, bonk } from "./sound.js?v=36";

// Education: a four-year scale. While the section holds still under the nav, the scroll moves the
// playhead from the first day to today. Each finished term drops its GPA onto the scale, and the
// readout takes the dips like hits in a game. Scholarships and certifications drop into their
// lists when the playhead reaches their term.
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const ease = "cubic-bezier(.16, 1, .3, 1)";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CLASSES = ["Freshman", "Sophomore", "Junior", "Senior"];
// The plot starts at 3.85, so a dip of a few hundredths looks like a cliff.
const LOW = 3.85;
// The pinned run lasts 1.8 screen heights of scroll, and its last 12% holds at today.
const RUN = 1.8, HOLD = .12;
const clamp = v => Math.max(0, Math.min(1, v));
const month = date => {
  const [y, m, d = 1] = date.split("-").map(Number);
  return y * 12 + m - 1 + (d - 1) / 31;
};
const make = (tag, name, parent) => {
  const node = document.createElement(tag);
  if (name) node.className = name;
  parent?.append(node);
  return node;
};

export function initEducation() {
  const box = document.querySelector(".semesters");
  const section = box?.closest("section");
  const row = section?.querySelector(".university");
  if (!box || !row) return;
  const wrap = box.parentElement;
  const title = section.querySelector(".section-title");
  const bar = document.querySelector(".nav");
  const first = month(box.dataset.start), span = month(box.dataset.end) - first;
  const at = date => (month(date) - first) / span;
  const terms = [...box.querySelectorAll(".terms li")].map(li => ({
    x: at(li.dataset.date), gpa: +li.dataset.gpa, name: li.firstChild.textContent.trim()
  }));
  if (!terms.length) return;
  // Scholarships and certifications. Entries from the same term land a beat apart, left to right.
  const awards = [...section.querySelectorAll(".credentials li[data-date]")].map(li => ({ li, x: at(li.dataset.date), on: false }));
  const dates = [...new Set(awards.map(a => a.x))].sort((a, b) => a - b);
  awards.forEach((a, i) => {
    const before = awards.slice(0, i).filter(b => b.x === a.x).length;
    if (before) a.li.style.setProperty("--lag", `${before * .12}s`);
  });
  const now = new Date();
  const today = at(`${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`);
  // The playhead stops at today, and always far enough along to show the latest entry.
  const end = Math.min(1, Math.max(today, ...[...terms, ...awards].map(e => e.x + .001)));
  const level = gpa => 22 + 78 * (4 - gpa) / (4 - LOW);

  const chart = make("div", "chart", box);
  chart.setAttribute("aria-hidden", "true");
  const plot = make("div", "plot", chart);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "trend");
  svg.setAttribute("viewBox", "0 0 1000 100");
  svg.setAttribute("preserveAspectRatio", "none");
  const line = document.createElementNS(svg.namespaceURI, "path");
  line.setAttribute("vector-effect", "non-scaling-stroke");
  // A straight line from each result to the next.
  line.setAttribute("d", terms.map((t, i) => `${i ? "L" : "M"}${t.x * 1000} ${level(t.gpa)}`).join(" "));
  svg.append(line);
  plot.append(svg);
  const points = terms.map((t, i) => {
    const point = make("span", "pt", plot);
    point.style.left = t.x * 100 + "%";
    point.style.top = level(t.gpa) + "%";
    // After a drop the line comes in from above, so the label goes underneath.
    if (i && terms[i - 1].gpa > t.gpa) point.classList.add("under");
    make("b", "", point).textContent = t.gpa.toFixed(2);
    return point;
  });

  const rule = make("div", "rule", chart);
  for (let i = 0; i <= span; i++) {
    const m = (first + i) % 12;
    const tick = make("i", m === 7 ? "year" : m === 0 || m === 4 ? "term" : "", rule);
    tick.style.left = i / span * 100 + "%";
    if (m === 5 || m === 6) tick.classList.add("summer");
    if (i / span > today) tick.classList.add("later");
  }
  make("span", "fill", rule);
  const years = make("div", "years", chart);
  const classes = CLASSES.map((name, k) => {
    const label = make("span", "", years);
    const from = 12 * k / span, to = (12 * k + 9) / span;
    label.style.left = (from + to) / 2 * 100 + "%";
    label.textContent = name;
    return { label, from };
  });
  const ends = make("div", "ends", chart);
  const stamp = m => `${MONTHS[Math.floor(m) % 12]} ${Math.floor(Math.floor(m) / 12)}`;
  make("span", "", ends).textContent = stamp(first);
  make("span", "", ends).textContent = stamp(first + span);
  const needle = make("div", "needle", chart);
  const kick = make("div", "kick", needle);
  const tag = make("span", "tag", kick);

  const hud = make("div", "gpa", row);
  hud.setAttribute("aria-hidden", "true");
  const head = make("span", "gpa-head", hud);
  make("span", "", head).textContent = "GPA";
  const max = make("span", "gpa-max", head);
  max.textContent = "Max";
  const value = make("span", "gpa-value", hud);
  const slots = [0, 1, 2, 3].map(() => make("span", "slot", value));
  const shine = make("span", "shine", value);
  const caption = make("span", "gpa-term", hud);
  // "still" keeps the first state from animating in.
  section.classList.add("scaled", "still");
  const probe = make("div", "edu-probe", document.body);
  probe.setAttribute("aria-hidden", "true");

  // Each character rolls on its own, like a mechanical counter: up for gains, down for drops.
  function digits(text, dir) {
    [...text].forEach((char, i) => {
      const slot = slots[i], old = slot.lastElementChild;
      if (old?.textContent === char) return;
      const next = make("span", "", slot);
      next.textContent = char;
      if (!old) return;
      if (!dir || !motion.matches) return old.remove();
      const from = dir > 0 ? 100 : -100, delay = i * 45;
      next.animate([{ transform: `translateY(${from}%)` }, { transform: "none" }], { duration: 460, delay, easing: ease, fill: "backwards" });
      old.animate([{ transform: "none" }, { transform: `translateY(${-from}%)` }], { duration: 460, delay, easing: ease, fill: "forwards" })
        .onfinish = () => old.remove();
    });
  }

  function float(text, kind, point) {
    const note = make("span", `pop ${kind}`, plot);
    note.textContent = text;
    note.style.left = point.style.left;
    note.style.top = point.style.top;
    note.animate([
      { opacity: 0, transform: "translate(-50%, -80%) scale(.5)" },
      { opacity: 1, transform: "translate(calc(-50% + 4px), -170%) scale(1.25)", offset: .2 },
      { opacity: 1, transform: "translate(calc(-50% + 8px), -205%) scale(1)", offset: .7 },
      { opacity: 0, transform: "translate(calc(-50% + 10px), -250%) scale(1)" }
    ], { duration: 1200, easing: "cubic-bezier(.2, .7, .3, 1)" }).onfinish = () => note.remove();
  }

  const shake = [0, -9, 8, -6, 4, -2, 0].map(x => ({ transform: `translateX(${x}px)` }));
  const blink = [1, .15, 1, .15, 1].map(opacity => ({ opacity, easing: "step-end" }));
  function hit(drop, point, fromMax) {
    bonk();
    float(`−${drop.toFixed(2)}`, "hit", point);
    value.animate(shake, { duration: 480, easing: "ease-out" });
    value.animate(blink, { duration: 520 });
    kick.animate([{ transform: "none" }, { transform: "translateX(-16px)", offset: .16 },
      { transform: "translateX(4px)", offset: .55 }, { transform: "none" }], { duration: 620, easing: "ease-out" });
    if (!fromMax) return;
    // The Max badge falls off on the first hit.
    const badge = max.cloneNode(true);
    badge.classList.add("on", "falling");
    badge.style.left = max.offsetLeft + "px";
    badge.style.top = max.offsetTop + "px";
    badge.style.right = "auto";
    head.append(badge);
    badge.animate([{ transform: "none", opacity: 1 }, { transform: "translate(10px, 30px) rotate(24deg)", opacity: 1, offset: .55 },
      { transform: "translate(18px, 72px) rotate(44deg)", opacity: 0 }], { duration: 900, easing: "cubic-bezier(.5, 0, .9, .5)" })
      .onfinish = () => badge.remove();
  }
  function heal(gain, point) {
    bonk(true);
    float(`+${gain.toFixed(2)}`, "heal", point);
    value.animate([{ transform: "none" }, { transform: "translateY(-12px)", offset: .35 },
      { transform: "translateY(3px)", offset: .7 }, { transform: "none" }], { duration: 560, easing: ease });
    for (const [dx, dy] of [[-16, -14], [16, -14], [-22, 2], [22, 2]]) {
      const spark = make("i", "spark", plot);
      spark.style.left = point.style.left;
      spark.style.top = point.style.top;
      spark.animate([{ transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.3)`, opacity: 0 }],
        { duration: 560, easing: ease }).onfinish = () => spark.remove();
    }
  }
  function perfect() {
    chime(4, true);
    shine.animate([{ transform: "translateX(-110%)" }, { transform: "translateX(110%)" }], { duration: 950, delay: 220, easing: "ease-in-out" });
    max.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1.2)", opacity: 1, offset: .6 }, { transform: "none" }],
      { duration: 420, delay: 260, easing: ease, fill: "backwards" });
  }

  let shown = -2, live = false;
  function show(i, forward) {
    const before = shown >= 0 ? terms[shown].gpa : null;
    shown = i;
    const gpa = i >= 0 ? terms[i].gpa : null;
    points.forEach((point, k) => point.classList.toggle("on", k <= i));
    caption.textContent = i >= 0 ? terms[i].name : "No grades yet";
    max.classList.toggle("on", gpa === 4);
    const dir = gpa === null ? -1 : before === null ? 1 : Math.sign(gpa - before);
    digits(gpa === null ? "–.––" : gpa.toFixed(2), live ? dir : 0);
    if (!live || !forward || !motion.matches || gpa === null) return;
    const point = points[i];
    point.animate([{ transform: "scale(2.4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: ease });
    // A jump straight past the first term skips the celebration unless it lands on 4.00.
    if (before === null) { if (gpa === 4) perfect(); }
    else if (gpa < before) hit(before - gpa, point, before === 4);
    else if (gpa > before) heal(gpa - before, point);
  }

  // Pin only when the section fits under the nav: all of it if it can, otherwise with the title
  // tucked under the nav. Screens too short for either scroll through the scale as before.
  let pinned = false, top = 0, run = 1, pad = 0;
  function measure() {
    const view = probe.offsetHeight, nav = bar ? bar.offsetHeight : 0, room = view - nav;
    const full = wrap.offsetHeight, lead = row.offsetTop, stage = full - lead;
    const gap = lead - (title ? title.offsetTop + title.offsetHeight : 0);
    let y = null;
    if (motion.matches && full + 24 <= room) y = nav + (room - full) / 2;
    else if (motion.matches && stage + 16 <= room) y = nav - lead + Math.min(gap, (room - stage) / 2);
    pinned = y !== null;
    section.classList.toggle("pinned", pinned);
    if (pinned) {
      top = Math.round(y);
      run = Math.round(RUN * view);
      section.style.setProperty("--edu-top", `${top}px`);
      section.style.setProperty("--edu-run", `${run}px`);
    }
    pad = parseFloat(getComputedStyle(section).paddingTop) || 0;
  }

  function progress() {
    if (!motion.matches) return 1;
    // Pinned: how far the page has moved since the section stopped under the nav.
    if (pinned) return clamp((top - section.getBoundingClientRect().top - pad) / run);
    // Otherwise the scale plays while it rises from the bottom of the screen to the upper third.
    return clamp((.95 * innerHeight - chart.getBoundingClientRect().top) / (.75 * innerHeight));
  }
  let tick = 0, place = -1;
  function paint() {
    tick = 0;
    const x = end * Math.min(1, progress() / (1 - HOLD));
    if (x !== place) {
      place = x;
      chart.style.setProperty("--x", x);
      tag.textContent = stamp(first + x * span);
      classes.forEach(({ label, from }, k) => label.classList.toggle("now", x >= from && (k === 3 || x < classes[k + 1].from)));
    }
    const passed = terms.filter(t => x >= t.x).length - 1;
    if (passed !== shown) show(passed, passed > shown);
    let landed = -1;
    for (const a of awards) {
      const on = x >= a.x;
      if (on === a.on) continue;
      a.on = on;
      a.li.classList.toggle("got", on);
      if (on) landed = Math.max(landed, dates.indexOf(a.x));
    }
    // Each term that brings an award rings a note, a step higher each time.
    if (landed >= 0 && live && motion.matches) chime(1 + landed, true);
    live = true;
  }

  let near = false;
  new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    if (near) paint();
  }, { rootMargin: "120px 0px" }).observe(section);
  addEventListener("scroll", () => { if (near && !tick) tick = requestAnimationFrame(paint); }, { passive: true });
  const refit = () => { measure(); if (near) paint(); };
  addEventListener("resize", refit);
  new ResizeObserver(refit).observe(wrap);
  motion.addEventListener("change", () => { measure(); paint(); });
  measure();
  live = false;
  paint();
  // Commit the first state, then let later changes animate.
  void section.offsetWidth;
  requestAnimationFrame(() => section.classList.remove("still"));
}
