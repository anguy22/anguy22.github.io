import { chime } from "./sound.js?v=36";

const clamp = n => Math.max(0, Math.min(n, 1));
const month = date => {
  const [year, m] = date.split("-").map(Number);
  return year * 12 + m;
};

export function initEducation() {
  const section = document.getElementById("education");
  const wrap = section.querySelector(".wrap");
  const nav = document.querySelector(".nav");
  const record = section.querySelector(".record");
  const calendar = record.querySelector(".calendar");
  const canvas = calendar.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const narrow = matchMedia("(max-width: 950px)");
  const events = [...calendar.querySelectorAll("ol > li")].map(node => ({
    node, month: month(node.dataset.date), award: node.classList.contains("milestone")
  }));
  const first = month(record.dataset.start);
  const last = Math.max(...events.map(e => e.month));
  const keys = [...record.querySelectorAll("button")];
  record.classList.add("drawn");

  // On desktop the spacing represents elapsed months. On phones the pins
  // follow the actual text rows, so a wrapped name never covers the next date.
  let length, depth, vertical, hold, anchor, padding;
  function measure() {
    vertical = narrow.matches;
    const room = innerHeight - nav.offsetHeight;
    const spare = room - wrap.offsetHeight;
    hold = !vertical && motion.matches && spare >= 28 ? Math.round(innerHeight * .7) : 0;
    padding = parseFloat(getComputedStyle(section).paddingTop);
    anchor = nav.offsetHeight + Math.min(padding, spare / 2);
    section.classList.toggle("held", hold > 0);
    section.style.setProperty("--anchor", anchor + "px");
    section.style.setProperty("--travel", hold + "px");
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    length = vertical ? box.height : box.width;
    depth = vertical ? box.width : box.height;
    // Draw in the same coordinate system in either orientation.
    if (vertical) ctx.setTransform(0, ratio, -ratio, 0, box.width * ratio, 0);
    else ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    for (const e of events) {
      if (vertical) {
        const label = e.node.querySelector("h4") || e.node;
        e.at = (e.node.offsetTop + label.offsetHeight / 2) / length;
      } else {
        e.at = .96 * (e.month - first) / (last - first);
        if (e.award) {
          const bounds = e.node.getBoundingClientRect();
          e.start = bounds.left - box.left;
          e.end = e.start + Math.max(...[...e.node.querySelectorAll("li > span")].map(label =>
            label.getBoundingClientRect().right - bounds.left));
        } else e.node.style.setProperty("--at", e.at * 100 + "%");
      }
    }
    if (frame) cancelAnimationFrame(frame);
    paint();
  }

  // Each sliver is one facet of a brushed-metal ribbon. The relief is
  // decorative. Only the dated pins and printed values encode results.
  function draw(position) {
    ctx.clearRect(0, 0, length, depth);
    const count = Math.round(length / (vertical ? 5 : 6));
    const step = length / count;
    const center = depth / 2 + (vertical ? 0 : 7);
    const height = depth - (vertical ? 0 : 20);
    for (let i = 0; i < count; i++) {
      const u = (i + .5) / count;
      const distance = (u - position) * 8;
      const light = Math.exp(-distance * distance);
      const phase = Math.PI * (u * 3.6 - position * .5);
      const fold = Math.cos(phase);
      const width = step * (.5 + .34 * Math.abs(fold));
      const h = height * (.1 + .43 * Math.abs(fold) + .16 * light);
      const y = center + height * .121 * Math.sin(phase * 2) - h / 2;
      const edge = .5 + .26 * Math.sin(phase + position * 2);
      const metal = ctx.createLinearGradient(0, y, 0, y + h);
      metal.addColorStop(0, "#92969c");
      metal.addColorStop(edge * .58, "#e8eaed");
      metal.addColorStop(edge, "#454950");
      metal.addColorStop(edge + .07, "#202328");
      metal.addColorStop(edge + .17, "#73777f");
      metal.addColorStop(1, "#d6d8dc");
      ctx.globalAlpha = .65 + .35 * light;
      ctx.fillStyle = metal;
      ctx.fillRect(u * length - width / 2, y, width, h);
    }
    ctx.globalAlpha = 1;

    for (const e of events) {
      const x = e.at * length;
      const fromTop = vertical || e.award;
      const active = e.award && (!record.dataset.focus || e.node.querySelector("." + record.dataset.focus));
      const proximity = Math.max(0, 1 - Math.abs(e.at - position) * 11);
      ctx.lineWidth = 1;
      if (e.award && !vertical) {
        ctx.strokeStyle = active ? "#ae915e99" : "#96999f66";
        ctx.beginPath();
        ctx.moveTo(e.start, 15);
        ctx.lineTo(Math.max(x, e.end), 15);
        ctx.stroke();
      }
      ctx.strokeStyle = active ? "#9b783b" : "#484c52";
      ctx.beginPath();
      ctx.moveTo(x, vertical ? 3 : fromTop ? 15 : depth - 5);
      ctx.lineTo(x, center);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, center, (active ? 5 : 3.5) + (motion.matches ? proximity * 2 : 0), 0, Math.PI * 2);
      ctx.fillStyle = active ? "#b18b49" : "#292b30";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  let pointer = null, frame = 0, inView = false, current;
  function paint() {
    frame = 0;
    // Sweep the reflection along the same axis as the timeline.
    const scroll = hold
      ? clamp((anchor - section.getBoundingClientRect().top - padding) / hold)
      : clamp((innerHeight * .78 - calendar.getBoundingClientRect().top) / calendar.offsetHeight);
    const target = motion.matches ? pointer ?? scroll : .5;
    if (current == null || !motion.matches || Math.abs(current - target) < .001) current = target;
    else current += (target - current) * .16;
    draw(current);
    if (current !== target) schedule();
  }
  function schedule() {
    if (inView && !frame) frame = requestAnimationFrame(paint);
  }
  calendar.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || !motion.matches) return;
    const box = canvas.getBoundingClientRect();
    pointer = clamp((vertical ? e.clientY - box.top : e.clientX - box.left) / length);
    schedule();
  });
  calendar.addEventListener("pointerleave", () => { pointer = null; schedule(); });
  keys.forEach((key, i) => {
    key.onclick = () => {
      const enable = key.getAttribute("aria-pressed") !== "true";
      for (const k of keys) k.setAttribute("aria-pressed", String(enable && k === key));
      if (enable) record.dataset.focus = key.dataset.kind;
      else delete record.dataset.focus;
      chime(i + 1, true);
      schedule();
    };
  });
  const enter = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    enter.disconnect();
    if (!motion.matches) return;
    const ease = "cubic-bezier(.16,1,.3,1)";
    const clip = vertical ? "inset(0 0 100% 0)" : "inset(0 100% 0 0)";
    canvas.animate([{ clipPath: clip }, { clipPath: "inset(0)" }], { duration: 1050, easing: "cubic-bezier(.3,0,.35,1)" });
    for (const e of events) {
      e.node.animate([{ opacity: 0, translate: "0 9px" }, { opacity: 1, translate: "0 0" }],
        { duration: 520, easing: ease, delay: e.at * 740, fill: "backwards" });
    }
  }, { rootMargin: "0px 0px -10%" });
  enter.observe(calendar);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) measure();
  }, { rootMargin: "100px" }).observe(calendar);
  const resize = new ResizeObserver(measure);
  resize.observe(wrap);
  resize.observe(calendar);
  addEventListener("resize", measure);
  addEventListener("scroll", () => {
    pointer = null;
    if (motion.matches) schedule();
  }, { passive: true });
  motion.addEventListener("change", measure);
  measure();
}
