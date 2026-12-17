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
  img.sizes = "(max-width: 639px) 70vw, (min-width: 1350px) 248px, 18.4vw";
  img.srcset = [320, 640, 960].map(w => `${item.image}-${w}.webp ${w}w`).join(", ");
  img.src = item.image + "-640.webp";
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
drawFan();
