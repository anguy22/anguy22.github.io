import { chime } from "./sound.js?v=40";

const gold = "#ffdc91";
const { sin, cos, PI } = Math;

function dot(c, x, y, r, color, ring = false) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  if (ring) {
    c.strokeStyle = color;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}

function sky(c, color) {
  const g = c.createRadialGradient(470, 137, 4, 470, 137, 490);
  g.addColorStop(0, color);
  g.addColorStop(.6, "#222932");
  g.addColorStop(1, "#0c0e12");
  c.fillStyle = g;
  c.fillRect(0, 0, 800, 480);
}

// Render the terrain once per resolution. The aircraft and wake move independently.
function terrain(c) {
  sky(c, "#cfaf84");
  dot(c, 470, 146, 36, "#fff5da");
  for (let j = 0; j <= 86; j++) {
    const z = j / 86;
    const y = 172 + z * 420;
    c.beginPath();
    for (let x = -10; x <= 810; x += 5) {
      const dx = x - 430 - 114 * cos(z * 9 + 1);
      const ridge = Math.exp(-(((Math.abs(dx) - 290 - 110 * z) / 152) ** 2));
      const height = 135 + 42 * sin(x / 36 + 7 * z) + 17 * cos(x / 13 - z * 9) + 6 * sin(x / 4 + z * 10);
      c.lineTo(x, y - ridge * height * (.45 + .55 * sin(z * 14 + .55)) - 13 * cos(dx / 60));
    }
    c.lineTo(810, 600);
    c.lineTo(-10, 600);
    c.fillStyle = j < 12 ? "#505257" : "#191e26";
    c.fill();
    c.lineWidth = .85;
    c.strokeStyle = j % 6 ? "#cbd9eb69" : "#f2f6ffb0";
    c.stroke();
  }
}

function flight(c, t) {
  const point = u => [170 + 300 * u + 156 * sin(PI * 2 * u - .24) * (1 - u), 508 - 333 * u];
  const head = (t / 10 + .45) % 1;
  c.beginPath();
  for (let i = 0; i <= 160; i++) c.lineTo(...point(i / 160));
  c.lineWidth = 2;
  c.strokeStyle = "#ffda88bb";
  c.stroke();
  for (const u of [.12,.35,.59,.79,1]) {
    dot(c, ...point(u), 5, "#191e26");
    dot(c, ...point(u), 5, gold, true);
  }
  const visibility = Math.min(1, (1 - head) * 18, head * 18);
  c.shadowColor = "#ffbc50";
  c.shadowBlur = 14;
  for (let i = 0; i < 60; i++) {
    c.globalAlpha = visibility * (1 - i / 60);
    dot(c, ...point(Math.max(0, head - .002 * i)), 3, gold);
  }
  c.globalAlpha = visibility;
  dot(c, ...point(head), 7, "#fff");
  dot(c, ...point(head), 17 + sin(4*t)*3, gold, true);
}

function match(c, t) {
  sky(c, "#47665f");
  c.translate(400,245);
  c.rotate(-.15);
  c.transform(1,0,-.26,.74,0,0);
  for (let i = -5; i < 5; i++) {
    c.fillStyle = i % 2 ? "#6ce3ab11" : "#6ce3ab20";
    c.fillRect(i*60,-190,60,380);
  }
  c.lineWidth = 2;
  c.strokeStyle = "#c1ede3aa";
  c.strokeRect(-300,-190,600,380);
  c.strokeRect(0,-190,0,380);
  dot(c,0,0,54,c.strokeStyle,true);
  for (const side of [-1,1]) {
    c.strokeRect(side*300,-112,-side*92,224);
    c.strokeRect(side*300,-50,-side*30,100);
    dot(c,side*234,0,3,"#fff9");
  }
  const team = [[-210,20],[-120,-115],[50,-70],[-50,65],[102,132],[190,15]];
  const players = team.map(([x,y],i) => [x+18*sin(t+i),y+16*cos(.8*t+i)]);
  const leg = (t * .75 + 2.5) % players.length;
  const a = players[Math.floor(leg)], b = players[(Math.floor(leg)+1)%players.length];
  c.setLineDash([6,8]);
  c.beginPath();
  players.forEach(p => c.lineTo(...p));
  c.closePath();
  c.strokeStyle = "#ffdc91a8";
  c.stroke();
  c.setLineDash([]);
  players.forEach(([x,y]) => {
    dot(c,-x,-y+16,10,"#afc7d2");
    dot(c,x,y,11,gold);
  });
  const u = (1 - cos(PI * (leg % 1))) / 2;
  const [x,y] = a.map((v,i) => v + (b[i]-v)*u);
  c.shadowColor = "white";
  c.shadowBlur = 16;
  dot(c,x,y,8,"white");
  dot(c,x,y,24,"white",true);
}

function ranking(c,t) {
  sky(c, "#454554");
  c.lineWidth = 1.2;
  for (let i = 0; i < 60; i++) {
    const selected = i % 7 === 0;
    const y = 216 * sin(i * 2.4 + t*.22);
    const point = u => {
      const spread = 1 - Math.exp(-(((u - .56) * 5) ** 2));
      const exit = selected ? (i-28)*2 : 310 + i*4;
      return [u*800, 240 + spread * (u < .56 ? y : exit) + 20*sin(7*u+t*.6+i*.1)];
    };
    c.beginPath();
    for (let j = 0; j <= 100; j++) c.lineTo(...point(j/100));
    c.strokeStyle = selected ? "#ffda8e95" : "#bacce540";
    c.stroke();
    dot(c,...point((t*.18 + i*.618)%1),selected ? 5 : 3,selected ? gold : "#d6e7ff");
  }
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.ellipse(410+24*i,240,18,66 + 15*cos(t-i),0,0,PI*2);
    c.strokeStyle = "#fff9";
    c.stroke();
  }
}

export function initProjects() {
  const root = document.querySelector(".showcase");
  const canvas = root.querySelector("canvas");
  const c = canvas.getContext("2d");
  if (!c) return;
  const background = document.createElement("canvas");
  background.width = 0;
  const toggle = root.querySelector(".playback");
  const buttons = [...root.querySelectorAll("h3 button")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = [flight, match, ranking];
  let active = 0, visible = false, playing = !reduce.matches;
  let frame, last, time = 0;

  function draw() {
    c.save();
    if (!active) {
      if (background.width !== canvas.width) {
        background.width = canvas.width;
        background.height = canvas.height;
        const bg = background.getContext("2d");
        bg.scale(background.width/800, background.height/480);
        terrain(bg);
      }
      c.drawImage(background,0,0);
    }
    c.scale(canvas.width/800, canvas.height/480);
    scenes[active](c,time);
    c.restore();
  }
  function advance(now) {
    time += Math.min(50, now - last) / 1000;
    last = now;
    draw();
    frame = requestAnimationFrame(advance);
  }
  function sync() {
    cancelAnimationFrame(frame);
    toggle.textContent = playing ? "Pause" : "Play";
    if (!visible || !playing || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(advance);
  }
  toggle.onclick = () => { playing = !playing; sync(); };
  reduce.addEventListener("change", () => { playing = !reduce.matches; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new ResizeObserver(() => {
    canvas.width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio,2));
    canvas.height = Math.round(canvas.width*.6);
    draw();
  }).observe(canvas);

  function select(index) {
    active = index;
    buttons.forEach((button,i) => {
      button.setAttribute("aria-expanded", i === index);
      document.getElementById(button.getAttribute("aria-controls")).hidden = i !== index;
    });
  }
  buttons.forEach((button,i) => {
    button.onclick = () => {
      if (active === i) return;
      select(i);
      time = 0;
      draw();
      chime(i,true);
      if (!reduce.matches) canvas.animate([{opacity:.3},{opacity:1}], {duration:360,easing:"ease-out"});
    };
    button.onkeydown = e => {
      if (!["ArrowDown","ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      buttons[(i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length].focus();
    };
  });
  root.classList.add("ready");
  select(0);
  sync();
}
