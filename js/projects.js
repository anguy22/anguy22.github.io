import { createWorkflow } from "./workflow.js?v=47";
import { chime } from "./sound.js?v=47";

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

export function initProjects(reduce) {
  const root = document.querySelector(".showcase");
  const canvas = root.querySelector("canvas");
  const c = canvas.getContext("2d");
  if (!c) return;
  const toggle = root.querySelector(".playback");
  const buttons = [...root.querySelectorAll("h3 button")];
  const film = root.querySelector(".project-film");
  const panel = root.querySelector(".gate-panel");
  const caption = root.querySelector("figcaption");
  let active = 0, visible = false, playing = !reduce.matches;
  let frame, last, time = 0;

  const workflow = createWorkflow(panel, () => {
    workflow.advance(0, !playing);
    draw();
    sync();
  });
  const scenes = [workflow.draw, match, ranking];

  function draw() {
    c.save();
    c.scale(canvas.width/800, canvas.height/480);
    scenes[active](c,time);
    c.restore();
  }
  function advance(now) {
    const dt = Math.min(50, now - last) / 1000;
    time += dt;
    if (active === 0) workflow.advance(dt, false);
    last = now;
    draw();
    if (active === 0 && !workflow.moving) return sync();
    frame = requestAnimationFrame(advance);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const waiting = active === 0 && !workflow.moving;
    toggle.hidden = waiting && !workflow.reviewing;
    toggle.textContent = waiting ? "Replay" : playing ? "Pause" : "Play";
    if (waiting || !visible || !playing || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(advance);
  }
  toggle.onclick = () => {
    if (active === 0 && workflow.reviewing) {
      workflow.replay();
      playing = true;
    } else playing = !playing;
    sync();
  };
  reduce.addEventListener("change", () => {
    playing = !reduce.matches;
    if (!playing) {
      workflow.advance(0, true);
      draw();
    }
    sync();
  });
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
    film.classList.toggle("is-gate", index === 0);
    panel.hidden = index !== 0;
    caption.textContent = panel.hidden ? "Illustration" : "Equipment checkout";
    if (index === 0 && !playing) workflow.advance(0, true);
    buttons.forEach((button,i) => {
      button.setAttribute("aria-expanded", i === index);
      document.getElementById(button.getAttribute("aria-controls")).hidden = i !== index;
    });
    sync();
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
  function linkedProject() {
    return buttons.findIndex(button => "#" + button.getAttribute("aria-controls") === location.hash);
  }
  root.classList.add("ready");
  select(Math.max(0, linkedProject()));
  window.addEventListener("hashchange", () => {
    const target = linkedProject();
    if (target < 0) return;
    select(target);
    draw();
    buttons[target].scrollIntoView({ block: "start" });
  });
}
