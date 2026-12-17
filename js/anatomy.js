import data from "./anatomy-data.js";

const { title, items } = data;
const section = document.getElementById("anatomy");
const grid = section.querySelector(".wa-grid");
const stage = grid.querySelector(".wa-stage");
const lines = grid.querySelector(".wa-lines");
const row = grid.querySelector(".wa-cards");
const count = grid.querySelector(".wa-count");
const narrow = matchMedia("(max-width: 639px)");
const number = n => String(n).padStart(2, "0");
const range = n => { count.textContent = `( 01 – ${number(n)} )`; };
grid.querySelector("h2").textContent = title;
range(items.length);

function decorative(className) {
  const span = document.createElement("span");
  span.className = className;
  span.setAttribute("aria-hidden", "true");
  return span;
}

for (const [parent, axis] of [[stage, "horizontal"], [grid, "vertical"]]) {
  parent.prepend(decorative("wa-guide wa-" + axis));
  parent.append(decorative("wa-guide wa-" + axis));
}

const cards = items.map(item => {
  const li = document.createElement("li");
  const card = document.createElement(item.href ? "a" : "button");
  card.className = "wa-card";
  card.dataset.fishIgnore = "";
  if (item.href) card.href = item.href;
  else card.type = "button";

  const label = document.createElement("span");
  label.className = "wa-label";
  label.textContent = item.label;
  const frame = document.createElement("span");
  frame.className = "wa-frame";
  const img = new Image(640, 800);
  img.alt = item.alt;
  img.loading = "lazy";
  img.decoding = "async";
  if (/\.(svg|avif|webp|png|jpe?g)$/i.test(item.image)) {
    img.src = item.image;
  } else {
    img.sizes = "(max-width: 639px) 70vw, (min-width: 1350px) 248px, 18.4vw";
    img.srcset = [320, 640, 960].map(w => `${item.image}-${w}.webp ${w}w`).join(", ");
    img.src = item.image + "-640.webp";
  }
  frame.append(img);

  const handles = decorative("wa-handles");
  for (const x of [0, 50, 100]) {
    for (const y of [0, 50, 100]) {
      if (x === 50 && y === 50) continue;
      const square = document.createElement("i");
      square.style.left = x + "%";
      square.style.top = y + "%";
      handles.append(square);
    }
  }
  card.append(label, frame, handles);
  li.append(card);
  row.append(li);
  return card;
});

const paths = cards.slice(1).map(() => {
  const path = document.createElementNS(lines.namespaceURI, "path");
  path.setAttribute("pathLength", 1);
  lines.append(path);
  return path;
});

// Measure the stationary list items so lifts and reveals never affect the grid.
function drawFan() {
  if (narrow.matches) return;
  const bounds = lines.getBoundingClientRect();
  const boxes = cards.map(card => card.parentNode.getBoundingClientRect());
  const x = boxes[0].left - bounds.left;
  const y = boxes[0].bottom - bounds.top;
  paths.forEach((path, i) => {
    const box = boxes[i + 1];
    const endX = box.left + box.width / 2 - bounds.left;
    const endY = box.bottom - bounds.top;
    const depth = (bounds.height - Math.max(y, endY)) * (.46 + i * .22);
    path.setAttribute("d", `M${x} ${y} C${x} ${y + depth} ${endX} ${endY + depth} ${endX} ${endY}`);
  });
}
new ResizeObserver(drawFan).observe(stage);

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const star = grid.querySelector(".wa-star");
const entrance = [];
let observer;

function finish() {
  observer?.disconnect();
  entrance.forEach(animation => animation.cancel());
  entrance.length = 0;
  grid.style.opacity = "";
  range(items.length);
  section.classList.add("wa-ready");
}

function reveal() {
  grid.style.opacity = "";
  const ease = getComputedStyle(section).getPropertyValue("--ease-out").trim();
  function play(el, frames, duration, delay, easing = ease) {
    const animation = el.animate(frames, { duration, delay, easing, fill: "backwards" });
    entrance.push(animation);
    return animation;
  }
  function rise(el, y, delay, duration) {
    play(el, [
      { opacity: 0, transform: `translateY(${y}px)` },
      { opacity: 1, transform: "none" }
    ], duration, delay);
  }

  ["horizontal", "vertical"].forEach((axis, index) => {
    grid.querySelectorAll(".wa-" + axis).forEach((guide, i) => {
      play(guide, [
        { transform: index ? "scaleY(0)" : "scaleX(0)" },
        { transform: "none" }
      ], 220, (index * 2 + i) * 60);
    });
  });
  range(1);
  rise(grid.querySelector(".wa-head"), 8, 300, 300);
  cards.forEach((card, i) => {
    const start = 500 + 120 * i;
    const land = start + 420;
    play(card.querySelector(".wa-frame"), [
      { clipPath: "inset(100% 0 0 0)", transform: "translateY(24px)" },
      { clipPath: "inset(0% 0 0 0)", transform: "none" }
    ], 420, start).onfinish = () => range(i + 1);
    play(card.querySelector("img"), [{ transform: "scale(1.08)" }, { transform: "none" }], 540, start);
    rise(card.querySelector(".wa-label"), 4, land + 80, 280);

    const handles = card.querySelector(".wa-handles");
    play(handles, [
      { opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .82 }, { opacity: 0 }
    ], Math.min(1360, 2400 - land), land, "linear");
    for (const square of handles.children) {
      play(square, [{ transform: "scale(0)" }, { transform: "none" }], 150, land);
    }
  });
  if (!narrow.matches) {
    paths.forEach((path, i) => {
      play(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 800, 1200 + i * 100, "ease-in-out");
    });
  }
  play(star, [
    { opacity: 0, transform: "rotate(-90deg)" },
    { opacity: 1, transform: "rotate(0)" }
  ], 600, 1800).onfinish = finish;
}

if (reduce.matches || !window.IntersectionObserver || !grid.animate) {
  finish();
} else {
  grid.style.opacity = 0;
  observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting &&
      (entry.intersectionRatio >= .3 || entry.boundingClientRect.height * .3 > innerHeight))) return;
    observer.disconnect();
    reveal();
  }, { threshold: [0, .3] });
  observer.observe(section);
  // A visitor tabbing or tapping into the section can skip the entrance.
  section.addEventListener("focusin", finish, { once: true });
  section.addEventListener("pointerdown", finish, { once: true });
  reduce.addEventListener("change", finish, { once: true });
}

const caption = document.getElementById("wa-caption");
let selected = -1;
let hovered = -1;
let focused = -1;

function highlight() {
  const active = hovered >= 0 ? hovered : focused >= 0 ? focused : selected;
  row.classList.toggle("wa-inspecting", active >= 0);
  cards.forEach((card, i) => card.parentNode.classList.toggle("wa-active", i === active));
  paths.forEach((path, i) => {
    path.classList.toggle("wa-active", active === 0 || active === i + 1);
    path.classList.toggle("wa-dim", active > 0 && active !== i + 1);
  });
}

function select(index) {
  selected = index;
  cards.forEach((card, i) => {
    if (!items[i].href) card.setAttribute("aria-expanded", String(i === selected));
  });
  caption.textContent = items[selected]?.caption || "";
  highlight();
}

cards.forEach((card, i) => {
  const li = card.parentNode;
  li.addEventListener("pointerenter", e => {
    if (e.pointerType === "touch") return;
    hovered = i;
    highlight();
  });
  li.addEventListener("pointerleave", () => {
    hovered = -1;
    highlight();
  });
  card.addEventListener("focus", () => {
    if (!card.matches(":focus-visible")) return;
    hovered = -1;
    focused = i;
    highlight();
    if (narrow.matches) card.scrollIntoView({ block: "nearest", inline: "start", behavior: "instant" });
  });
  card.addEventListener("blur", () => {
    focused = -1;
    highlight();
  });
  if (!items[i].href) {
    card.setAttribute("aria-controls", caption.id);
    card.setAttribute("aria-expanded", "false");
    card.addEventListener("click", () => {
      if (narrow.matches) li.scrollIntoView({ inline: "start", block: "nearest", behavior: reduce.matches ? "instant" : "smooth" });
      select(selected === i ? -1 : i);
    });
  }
});

row.addEventListener("keydown", event => {
  if (event.key === "Escape") select(-1);
  const index = cards.indexOf(event.target);
  const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: cards.length - 1 }[event.key];
  if (cards[next]) {
    event.preventDefault();
    cards[next].focus();
  }
});

// Swiping away from an open detail should not leave a stale caption.
if (window.IntersectionObserver) {
  const visibility = new IntersectionObserver(entries => {
    if (!narrow.matches || selected < 0) return;
    if (entries.some(entry => entry.target === cards[selected] && entry.intersectionRatio < .5)) select(-1);
  }, { root: row, threshold: .5 });
  cards.forEach(card => visibility.observe(card));
}
