// Load once as the section approaches. Keep only the numbers displayed.
const formats = { rapid: "Rapid", bullet: "Bullet", blitz: "Blitz", classical: "Classical" };
const read = key => {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
};
function store(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ }
}

function snapshot({ perfs, count }) {
  const ratings = [];
  for (const [key, label] of Object.entries(formats)) {
    const p = perfs?.[key];
    if (Number.isInteger(p?.rating) && Number.isInteger(p.games) && p.games > 0) {
      ratings.push([label, p.rating + (p.prov ? "?" : ""), p.games]);
    }
  }
  if (!ratings.length) throw Error("Missing ratings");
  const record = [count?.win, count?.draw, count?.loss];
  return { ratings, record: record.every(Number.isInteger) ? record : null, time: Date.now() };
}

function render({ ratings, record }) {
  const stats = document.querySelector("#c-stats");
  stats.replaceChildren();
  function row(label) {
    const item = document.createElement("div");
    const title = document.createElement("dt");
    const value = document.createElement("dd");
    title.textContent = label;
    item.append(title, value);
    stats.append(item);
    return value;
  }
  function value(host, number, label) {
    const group = document.createElement("span");
    const sub = document.createElement("small");
    sub.textContent = label;
    group.append(number.toLocaleString(), sub);
    host.append(group);
  }
  for (const [label, rating, games] of ratings) {
    value(row(label), rating, games.toLocaleString() + (games === 1 ? " game" : " games"));
  }
  if (record) {
    const total = record.reduce((a,b) => a + b);
    const rate = total ? " · " + Math.round(100 * record[0] / total) + "% wins" : "";
    const summary = row(total.toLocaleString() + " games" + rate);
    summary.parentElement.className = "record";
    record.forEach((n,i) => value(summary, n, ["Wins","Draws","Losses"][i]));
  }
}

async function load() {
  const note = document.querySelector("#c-note");
  const cached = read("etude.lichess");
  if (cached?.ratings?.length) {
    render(cached);
    note.textContent = "";
    if (Date.now() - cached.time < 300000) return;
  }
  const previous = cached?.time ? " Showing stats from " + new Date(cached.time).toLocaleString() + "." : "";
  const busy = "Lichess is busy." + previous;
  if (Date.now() < read("etude.retry")) {
    note.textContent = busy;
    return;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  const slow = setTimeout(() => { note.textContent = "Waiting for Lichess." + previous; }, 3000);
  try {
    const response = await fetch("https://lichess.org/api/user/an_d22", {
      credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    if (response.status === 429) {
      store("etude.retry", Date.now() + 61000);
      note.textContent = busy;
      return;
    }
    if (!response.ok) throw Error("Lichess unavailable");
    const data = snapshot(await response.json());
    store("etude.lichess", data);
    render(data);
    note.textContent = "";
  } catch {
    note.textContent = "Live ratings are unavailable." + previous;
  } finally {
    clearTimeout(timeout);
    clearTimeout(slow);
  }
}

export function initChess() {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    load();
  }, { rootMargin: "400px" });
  observer.observe(document.getElementById("chess"));
}
