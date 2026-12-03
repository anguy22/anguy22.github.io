// Live chess: headline ratings and the overall record from the public Lichess API.
// The last numbers fetched are kept in this browser. A returning visitor sees them
// at once, and when the live numbers arrive (and the section is on screen) the
// ratings roll per digit to the new values: up when a rating rose, down when it fell.
// Slow and failed requests say so plainly.

const USER = "an_d22";
const SHOW = [["rapid", "Rapid"], ["bullet", "Bullet"], ["blitz", "Blitz"], ["classical", "Classical"]];
const KEY = "anguy.chess.v1";
const $ = (s, el = document) => el.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

async function getJSON(url) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  } finally { clearTimeout(t); }
}

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };

// Keep only what the section shows.
function pick(u) {
  const p = u.perfs || {}, perfs = {};
  for (const [k] of SHOW) if (p[k] && p[k].games > 0) perfs[k] = { rating: p[k].rating, prov: !!p[k].prov, games: p[k].games };
  const c = u.count || {};
  return { t: Date.now(), perfs, count: c.all ? { win: c.win, draw: c.draw, loss: c.loss, all: c.all } : null };
}
const ratingText = (r) => `${r.rating}${r.prov ? "?" : ""}`;

function render(stats, d, from) {
  const shown = SHOW.filter(([k]) => d.perfs[k]);
  stats.innerHTML = shown.map(([k, label]) => {
    const now = ratingText(d.perfs[k]);
    return `<div class="stat${k === "rapid" ? " lead" : ""}" data-perf="${k}">
      <p class="stat-label">${label}</p>
      <p class="stat-value num"><span class="sr-only">${now}</span><span class="roll" aria-hidden="true">${from?.perfs[k] ? ratingText(from.perfs[k]) : now}</span></p>
      <p class="stat-sub">${d.perfs[k].games.toLocaleString()} games</p></div>`;
  }).join("");
  const c = d.count;
  if (c) {
    const w = c.win, dr = c.draw, l = c.loss, all = w + dr + l || 1;
    const p = from?.count, pall = p ? (p.win + p.draw + p.loss || 1) : 0;
    const start = (v, pv) => (p ? (pv / pall) * 100 : 0);
    stats.insertAdjacentHTML("beforeend", `<div class="stat record">
      <p class="stat-label">Record</p>
      <div class="record-bar" aria-hidden="true"><span class="rb-w" style="width:${start(w, p?.win)}%"></span><span class="rb-d" style="width:${start(dr, p?.draw)}%"></span><span class="rb-l" style="width:${start(l, p?.loss)}%"></span></div>
      <p class="record-key num"><span><i class="k-w"></i>${w.toLocaleString()} W</span><span><i class="k-d"></i>${dr.toLocaleString()} D</span><span><i class="k-l"></i>${l.toLocaleString()} L</span></p>
      <p class="stat-sub">${Math.round((w / all) * 100)}% wins across ${c.all.toLocaleString()} games</p></div>`);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $(".rb-w", stats).style.width = `${(w / all) * 100}%`; $(".rb-d", stats).style.width = `${(dr / all) * 100}%`; $(".rb-l", stats).style.width = `${(l / all) * 100}%`;
    }));
  }
}

// Per-digit roll: compare old and new from the right; only changed characters move.
// The value sets the direction for every changed digit, carries included.
function roll(el, from, to) {
  if (from === to) { el.textContent = to; return; }
  const up = parseFloat(to) >= parseFloat(from);
  const n = Math.max(from.length, to.length);
  const a = from.padStart(n, " "), b = to.padStart(n, " ");
  el.textContent = "";
  const EASE = "cubic-bezier(0.33, 1, 0.68, 1)", D = 340, dir = up ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const cell = document.createElement("span");
    cell.className = "dg";
    if (a[i] === b[i]) { cell.textContent = b[i]; if (b[i] !== " ") el.append(cell); continue; }
    const next = document.createElement("span"); next.textContent = b[i] === " " ? "" : b[i];
    cell.append(next); el.append(cell);
    if (reduce) {
      next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      continue;
    }
    if (a[i] !== " ") {
      const old = document.createElement("span"); old.className = "dg-old"; old.textContent = a[i];
      cell.append(old);
      old.animate([
        { transform: "translateY(0)", filter: "blur(0)", opacity: 1 },
        { transform: `translateY(${-0.42 * dir}em)`, filter: "blur(0.07em)", opacity: 0, offset: 0.7 },
        { transform: `translateY(${-0.6 * dir}em)`, filter: "blur(0.1em)", opacity: 0 },
      ], { duration: D, easing: EASE, fill: "forwards" }).finished.then(() => old.remove(), () => {});
    }
    next.animate([
      { transform: `translateY(${0.6 * dir}em)`, filter: "blur(0.1em)", opacity: 0 },
      { transform: "translateY(0)", filter: "blur(0)", opacity: 1 },
    ], { duration: D, easing: EASE });
  }
}

export async function initChess() {
  const stats = $("#c-stats"), note = $("#c-note"), section = $("#chess");
  if (!stats) return;
  const cached = load();
  if (cached && Object.keys(cached.perfs || {}).length) render(stats, cached, null);

  // Say when Lichess is slow, instead of sitting on "Loading".
  const slow = setTimeout(() => { note.textContent = cached ? "Checking Lichess for newer numbers." : "Waiting for Lichess."; }, 3500);
  let fresh;
  try { fresh = pick(await getJSON(`https://lichess.org/api/user/${USER}`)); }
  catch { fresh = null; }
  clearTimeout(slow);

  if (!fresh || !Object.keys(fresh.perfs).length) {
    const when = cached ? new Date(cached.t).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : null;
    if (!cached) stats.innerHTML = "";
    note.innerHTML = cached
      ? `Lichess didn&rsquo;t respond, so these are the ratings from ${when}. The <a href="https://lichess.org/@/${USER}" target="_blank" rel="noopener">profile</a> has the live numbers.`
      : `Lichess didn&rsquo;t respond. The <a href="https://lichess.org/@/${USER}" target="_blank" rel="noopener">profile</a> has the live numbers.`;
    return;
  }

  save(fresh);
  note.textContent = "";
  document.querySelectorAll(".chess-live").forEach((s) => s.classList.add("is-live"));
  const sameSet = cached && SHOW.every(([k]) => !!cached.perfs?.[k] === !!fresh.perfs[k]);
  if (!sameSet) { render(stats, fresh, null); return; }

  // Show the old numbers until the section is on screen, then roll to the new ones.
  render(stats, fresh, cached);
  const go = () => stats.querySelectorAll(".stat[data-perf]").forEach((s) => {
    const k = s.dataset.perf;
    roll($(".roll", s), ratingText(cached.perfs[k]), ratingText(fresh.perfs[k]));
  });
  const r = section.getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) go();
  else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); setTimeout(go, 250); } }, { threshold: 0.4 }).observe(stats);
}
