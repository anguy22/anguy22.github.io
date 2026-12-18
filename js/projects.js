import { chime } from "./sound.js?v=44";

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

// Look down the shaft at a shallow angle. Draw the far halves first so
// the filaments pass through the aperture and behind the near rims.
function ring(c, radius, width, phase, front) {
  const a = front ? -PI/2 : PI/2;
  const barrel = front ? radius : radius - 11;
  const squeeze = .48 + .11*sin(phase*.65);
  const metal = c.createLinearGradient(0,-radius,0,radius);
  ["#fff","#646975","#191c24","#828891","#ffffff","#9ca1a7","#343841","#08090b",
   "#454a54","#a5a9b1","#f3f5f9","#505963","#11151c","#81858b","#e1e4eb"]
    .forEach((color,i) => metal.addColorStop(i/14,color));
  c.save();
  c.rotate(.12*sin(phase));
  c.scale(squeeze,1);
  c.lineCap = "butt";
  const offset = width/squeeze;
  // Bevel, milled barrel and a thin, bright rim.
  c.beginPath();
  c.arc(0,0,barrel,a,a+PI);
  c.arc(offset,0,barrel,a+PI,a,true);
  c.closePath();
  c.fillStyle = metal;
  c.fill();
  for (const side of [0,offset]) {
    c.beginPath();
    c.arc(side,0,barrel,a,a+PI);
    c.lineWidth = 2;
    c.strokeStyle = "#fafcffac";
    c.stroke();
  }
  c.beginPath();
  c.arc(0,0,radius,a,a+PI);
  c.arc(0,0,radius-11,a+PI,a,true);
  c.closePath();
  const face = c.createLinearGradient(-radius,-radius,radius,radius);
  face.addColorStop(0,"#edf1f6");
  face.addColorStop(.23,"#424855");
  face.addColorStop(.5,"#e9ecf0");
  face.addColorStop(.8,"#151820");
  face.addColorStop(1,"#aaaeb7");
  c.fillStyle = face;
  c.fill();
  c.lineWidth = 1;
  c.strokeStyle = "#ffffffa0";
  c.stroke();

  // Alternating etched ticks make the rotation visible.
  for (let i = 0; i < 96; i++) {
    const angle = i*PI/48+phase;
    if ((cos(angle)>0) !== front) continue;
    const x = barrel*cos(angle), y = barrel*sin(angle);
    c.beginPath();
    c.moveTo(x+.12*offset,y);
    c.lineTo(x+(i%6 ? .4 : .88)*offset,y);
    c.strokeStyle = i%6 ? "#0b0d1275" : "#14161a";
    c.lineWidth = i%6 ? .8 : 1.8;
    c.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const angle = phase + 2*PI*i/3 - a;
    const start = (angle % (2*PI) + 2*PI) % (2*PI);
    const lo = Math.max(0,start-.54);
    if (lo >= PI) continue;
    c.beginPath();
    c.arc(0,0,radius-6,a+lo,a+Math.min(PI,start));
    c.strokeStyle = "#ffce79";
    c.lineWidth = 4;
    c.stroke();
  }
  c.restore();
}

function workflow(c,t,open) {
  const spread = 46+open*44;
  const rings = [
    [-spread,139,16,t*.67],
    [0,177,26,-t*.44+1.3],
    [spread,143,14,t*.89+2.2]
  ];
  const bg = c.createRadialGradient(420,226,12,420,226,402);
  bg.addColorStop(0,"#5a5551");
  bg.addColorStop(.46,"#272c34");
  bg.addColorStop(1,"#0b0e13");
  c.fillStyle = bg;
  c.fillRect(0,0,800,480);
  c.translate(413,233);
  c.rotate(-.24);

  // Particles of dust catch the light behind the mechanism.
  for (let i = 0; i < 165; i++) {
    const x = (i*379.7+t*6)%1000-500;
    dot(c,x,282*sin(i*308.9),.45+i%4*.2,"#fff4");
  }
  function rims(front) {
    for (const [x,r,w,phase] of rings) {
      c.save();
      c.translate(x,0);
      ring(c,r,w,phase,front);
      c.restore();
    }
  }
  rims(false);
  c.globalCompositeOperation = "lighter";
  function stream(out) {
    const sign = out ? 1 : -1;
    const alpha = out ? open : 1;
    if (alpha < .001) return;
    for (let i = 0; i < 38; i++) {
      const angle = i*2.4 + t*(.48+.07*(i%4));
      const height = 54+(i%12)*11;
      const y = u => height*(.022+u*u) * sin(angle+u*3.4) + 24*u*cos(6*u-t+i%3);
      c.beginPath();
      for (let j = 0; j <= 48; j++) c.lineTo(sign*j*10,y(j/48));
      c.globalAlpha = alpha*(i%4 ? .13 : .34);
      c.lineWidth = i%4 ? .65 : 1.25;
      c.strokeStyle = i%3 ? "#f4b35e" : "#d4e3ff";
      c.stroke();

      const travel = (i*.617 + t*(.17+.024*(i%6)))%1;
      const u = out ? travel : 1-travel;
      const x = sign*u*480;
      c.globalAlpha = alpha*.92;
      dot(c,x,y(u),1+i%3*.55,i%3 ? "#ffe7c0" : "#ffffff");
      c.globalAlpha = alpha*.23;
      dot(c,x,y(u),3+i%3,"#ffae4e");
    }
  }
  stream(true);
  c.globalCompositeOperation = "source-over";
  rims(true);
  c.globalCompositeOperation = "lighter";
  stream(false);
  c.globalAlpha = 1;
  const size = 94+sin(t*3)*9+open*27;
  const glow = c.createRadialGradient(0,0,1,0,0,size);
  glow.addColorStop(0,"#ffffed");
  glow.addColorStop(.12,"#ffaa38db");
  glow.addColorStop(.46,"#ff831535");
  glow.addColorStop(1,"#ff902200");
  c.fillStyle = glow;
  c.fillRect(-size,-size,2*size,2*size);
  c.scale(1,.055);
  c.fillRect(-size,-size,2*size,2*size);
}

export function initProjects(reduce) {
  const root = document.querySelector(".showcase");
  const canvas = root.querySelector("canvas");
  const c = canvas.getContext("2d");
  if (!c) return;
  const background = document.createElement("canvas");
  background.width = 0;
  const toggle = root.querySelector(".playback");
  const buttons = [...root.querySelectorAll("h3 button")];
  const scenes = [workflow, flight, match, ranking];
  const gate = root.querySelector(".gate-action");
  const caption = root.querySelector("figcaption");
  let approved = false, progress = 0;
  let active = 0, visible = false, playing = !reduce.matches;
  let frame, last, time = 0;

  function draw() {
    c.save();
    if (scenes[active] === flight) {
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
    scenes[active](c,time,progress);
    c.restore();
  }
  function advance(now) {
    const dt = Math.min(50, now - last) / 1000;
    time += dt;
    progress += (Number(approved) - progress) * (1 - Math.exp(-dt*4.5));
    last = now;
    draw();
    frame = requestAnimationFrame(advance);
  }
  function sync() {
    cancelAnimationFrame(frame);
    toggle.textContent = playing ? "Pause" : "Play";
    if (!playing && progress !== Number(approved)) {
      progress = Number(approved);
      draw();
    }
    if (!visible || !playing || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(advance);
  }
  function setGate(value) {
    approved = value;
    gate.textContent = value ? "Reset demo" : "Approve gate";
    gate.setAttribute("aria-label", value ? "Reset demo" : "Approve gate in demo");
    if (!playing || reduce.matches) {
      progress = Number(value);
      draw();
    }
  }
  gate.onclick = () => {
    setGate(!approved);
    chime(approved ? 4 : 0, true);
  };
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
    gate.hidden = scenes[active] !== workflow;
    caption.textContent = gate.hidden ? "Illustration" : "Review demo";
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
  sync();
}
