// Depth gauge: the page is read as a dive, and scroll position is shown as depth
// below the surface. Each section is 10 m deeper than the last. On wide screens a
// gauge sits in the left margin (its marks jump to sections); everywhere, the nav's
// bottom edge fills with the same progress.

const STEP = 10; // metres between sections

export function initGauge() {
  const gauge = document.getElementById("gauge");
  const marks = gauge ? [...gauge.querySelectorAll("a[href^='#']")] : [];
  const targets = marks.map((a) => document.querySelector(a.getAttribute("href")));
  const fill = gauge?.querySelector(".gauge-fill"), read = gauge?.querySelector(".gauge-read"), m = gauge?.querySelector(".gauge-m");
  const root = document.documentElement;
  let tick = false;

  // Marks are evenly spaced; the reading interpolates between the section tops.
  marks.forEach((a, i) => { a.style.setProperty("--y", `${(i / (marks.length - 1)) * 100}%`); });

  function update() {
    tick = false;
    const max = Math.max(1, root.scrollHeight - innerHeight);
    const y = scrollY;
    root.style.setProperty("--progress", Math.min(1, y / max).toFixed(4));
    if (!gauge) return;
    const line = innerHeight * 0.4;
    const tops = targets.map((t, i) => (i === 0 ? 0 : t.getBoundingClientRect().top + y - line));
    let f = 0;
    for (let i = 0; i < tops.length - 1; i++) {
      if (y >= tops[i]) f = i + Math.min(1, (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
    }
    if (y >= max - 2) f = tops.length - 1; // the last section may be too short to reach the line
    const frac = f / (tops.length - 1);
    fill.style.transform = `scaleY(${frac.toFixed(4)})`;
    read.style.top = `${(frac * 100).toFixed(2)}%`;
    m.textContent = String(Math.round(f * STEP));
    const at = Math.round(f);
    marks.forEach((a, i) => a.classList.toggle("passed", i <= f + 0.001));
    marks.forEach((a, i) => a.classList.toggle("at", i === at));
  }
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  addEventListener("load", update);
  update();
}
