import { impact } from "./sound.js?v=40";

const clamp = n => Math.max(0, Math.min(n, 1));
const motion = matchMedia("(prefers-reduced-motion: no-preference)");

export function initEducation() {
  const section = document.getElementById("education");
  const wrap = section.querySelector(".wrap");
  const record = section.querySelector(".record");
  const years = [...record.querySelectorAll(".year")];
  const [prev, next] = record.querySelectorAll(".year-nav button");
  const count = record.querySelector(".year-nav span");
  const canvas = record.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const nav = document.querySelector(".nav");
  const pad = i => String(i).padStart(2, "0");
  record.classList.add("enhanced");
  let active = 0, anchor, travel, length, depth, near = false, frame = 0;
  let pointer = null, current = 0, firstReveal = true;

  // Keep the impact local to the score, even when a visitor scrolls quickly.
  function stop(year) {
    year.getAnimations({ subtree: true }).forEach(a => a.cancel());
    year.querySelectorAll(".score i, .cap").forEach(fragment => fragment.remove());
  }
  function burst(year) {
    impact(active);
    if (!motion.matches) return;
    stop(year);
    const score = year.querySelector(".score");
    const number = score.querySelector("strong");
    number.animate([
      { transform: "scale(.38) rotate(-9deg)", opacity: .2 },
      { transform: "scale(1.19) rotate(3deg)", opacity: 1, offset: .26 },
      { transform: "scale(.94) rotate(-1deg)", offset: .52 },
      { transform: "scale(1.025)", offset: .76 },
      { transform: "none" }
    ], { duration: 540, easing: "ease-out" });
    const cap = document.getElementById("cap-art").content.firstElementChild.cloneNode(true);
    score.append(cap);
    cap.animate([
      { transform: "translate(60%,30%) rotate(40deg) scale(.3)", opacity: 0 },
      { transform: "translate(5%,-145%) rotate(-30deg)", opacity: 1, offset: .35 },
      { transform: "translate(-18%,-47%) rotate(-19deg)", offset: .56 },
      { transform: "translate(-18%,-55%) rotate(-15deg)", opacity: 1, offset: .83 },
      { transform: "translate(-26%,-85%) rotate(-25deg)", opacity: 0 }
    ], { duration: 1380, easing: "ease-out", delay: 90, fill: "backwards" }).onfinish = () => cap.remove();
    const width = number.offsetWidth, height = number.offsetHeight;
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      const x = Math.cos(angle) * width * .52;
      const y = Math.sin(angle) * height * .65;
      const piece = document.createElement("i");
      score.append(piece);
      const at = k => `translate(${x*k}px,${y*k}px) rotate(${angle + 1.57}rad) scale(${2-k})`;
      piece.animate([
        { transform: at(.65), opacity: 0 }, { transform: at(1), opacity: 1, offset: .25 },
        { transform: at(i%2 ? 1.32 : 1.53), opacity: 0 }
      ], { delay: 70, duration: 490, easing: "ease-out", fill: "backwards" }).onfinish = () => piece.remove();
    }
    year.querySelectorAll("li").forEach((award, i) => {
      award.animate([
        { transform: "translateY(-18px) rotate(-3deg)", opacity: 0 },
        { transform: "translateY(4px) rotate(1deg)", opacity: 1, offset: .56 },
        { transform: "translateY(-2px)", offset: .78 }, { transform: "none" }
      ], { delay: 110 + 145 * i, duration: 420, fill: "backwards", easing: "ease-out" });
    });
  }
  function show(index, play) {
    stop(years[active]);
    active = index;
    years.forEach((year, i) => {
      year.classList.toggle("current", i === index);
      year.inert = i !== index;
    });
    count.textContent = pad(index + 1) + " / " + pad(years.length);
    prev.disabled = index === 0;
    next.disabled = index === years.length - 1;
    if (play) { firstReveal = false; burst(years[index]); }
  }
  years.forEach(year => year.querySelector(".score").onclick = () => burst(year));
  show(0, false);

  function draw(position) {
    ctx.clearRect(0, 0, length, depth);
    const count = Math.round(length / 6);
    const step = length / count;
    const center = depth / 2;
    const height = depth;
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
  }

  function start() {
    return section.getBoundingClientRect().top + scrollY + padding - anchor;
  }
  function paint() {
    frame = 0;
    const progress = travel ? clamp((scrollY - start()) / travel) : active / (years.length - 1);
    const index = travel ? Math.min(years.length - 1, Math.floor(progress * years.length)) : active;
    if (active !== index) show(index, near && !firstReveal);
    if (near && firstReveal && record.getBoundingClientRect().top < innerHeight * .63) {
      firstReveal = false;
      burst(years[active]);
    }
    const target = motion.matches ? pointer ?? progress : .5;
    current = Math.abs(current - target) < .001 || !motion.matches ? target : current + (target - current) * .16;
    if (ctx) draw(current);
    if (current !== target) schedule();
  }
  function schedule() {
    if (near && !frame) frame = requestAnimationFrame(paint);
  }

  let padding;
  function measure() {
    const room = innerHeight - nav.offsetHeight;
    const spare = room - wrap.offsetHeight;
    padding = parseFloat(getComputedStyle(section).paddingTop);
    anchor = nav.offsetHeight + Math.min(padding, spare / 2);
    travel = motion.matches && spare >= 10 ? Math.round(innerHeight * .67 * years.length) : 0;
    section.classList.toggle("held", travel > 0);
    section.style.setProperty("--anchor", anchor + "px");
    section.style.setProperty("--travel", travel + "px");
    length = canvas.clientWidth;
    depth = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(length * ratio);
    canvas.height = Math.round(depth * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (frame) cancelAnimationFrame(frame);
    paint();
  }

  function go(index) {
    if (index < 0 || index >= years.length) return;
    if (travel) {
      scrollTo({ top: start() + travel * (index + .5) / years.length, behavior: "instant" });
    }
    show(index, true);
    schedule();
  }
  prev.onclick = () => go(active - 1);
  next.onclick = () => go(active + 1);
  record.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowRight","ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    go(active + (e.key === "ArrowRight" ? 1 : -1));
    years[active].querySelector(".score").focus({ preventScroll: true });
  });
  canvas.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    pointer = clamp(e.offsetX / length);
    schedule();
  });
  canvas.addEventListener("pointerleave", () => { pointer = null; schedule(); });
  new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    if (near) schedule();
  }).observe(record);
  addEventListener("scroll", () => { pointer = null; schedule(); }, { passive: true });
  addEventListener("resize", measure);
  new ResizeObserver(measure).observe(wrap);
  motion.addEventListener("change", () => { stop(years[active]); measure(); });
  measure();
}
