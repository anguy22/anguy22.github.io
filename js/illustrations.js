// Orthographic studies of the four roles. Layouts and trajectories are illustrative.
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const gold = "#ffcf8e";
const ice = "#cbd9ff";

function path(c, points, stroke, width = 1, fill) {
  c.beginPath();
  for (const p of points) c.lineTo(...p);
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function oval(c, x, y, rx, ry, fill, stroke, width = 1) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
function glow(c, x, y, size, color) {
  const light = c.createRadialGradient(x,y,0,x,y,size);
  light.addColorStop(0, color + "c0");
  light.addColorStop(.24, color + "55");
  light.addColorStop(1, color + "00");
  c.fillStyle = light;
  c.fillRect(x-size,y-size,size*2,size*2);
}
function metal(c, x, width, warm) {
  const shade = c.createLinearGradient(x-width/2,0,x+width/2,0);
  const stops = warm
    ? ["#573620","#ffc472","#ffedcf","#ae6532","#36201b","#ffaa68"]
    : ["#33384c","#919cbe","#fafaff","#596283","#111528","#939dc6"];
  stops.forEach((color,i) => shade.addColorStop(i/5, color));
  return shade;
}

// Locate a candidate tool among the aisles, then outline its floor space.
function fab(c,t) {
  const a = .57 + .1 * sin(.36*t);
  const p = (x,y,z=0) => [x*cos(a)-y*sin(a), 42 + (x*sin(a)+y*cos(a))*.62-z];
  function box(x,y,w,d,z,h,accent=false) {
    const corners = level => [p(x,y,level),p(x+w,y,level),p(x+w,y+d,level),p(x,y+d,level)];
    const b = corners(z), top = corners(z+h);
    const edge = accent ? "#ffe1ac" : "#a7b6e4ad";
    path(c,[b[1],b[2],top[2],top[1]],edge,.85,accent?"#aa5a33":"#1c223b");
    path(c,[b[2],b[3],top[3],top[2]],edge,.85,accent?"#764422":"#364261");
    path(c,top,edge,1.4,accent?"#ffc976":"#7886a9");
  }
  box(-286,-199,572,398,-17,14);
  path(c,[p(-286,-199),p(286,-199),p(286,199),p(-286,199)],ice,1.6,"#111831");
  for (let i=-11; i<=11; i++) path(c,[p(i*25,-199),p(i*25,199)],"#839fea68");
  for (let i=-7; i<=7; i++) path(c,[p(-286,i*25),p(286,i*25)],"#839fea68");
  const cycle = t/3;
  const pick = [9,2,13,6][Math.floor(cycle)%4];
  const pulse = sin(PI * (cycle%1))**2;
  for (let j=0; j<3; j++) {
    const y = j*133-169;
    for (let i=0; i<5; i++) {
      const x = i*108-254, on = pick === i+j*5;
      const z = on ? 14+60*pulse : 1;
      const h = 42 + (i*7+j*13)%29;
      if (on) {
        path(c,[p(x,y),p(x+76,y),p(x+76,y+66),p(x,y+66)],gold,2,"#ffa25c66");
        for (const u of [x,x+76]) for (const v of [y,y+66]) path(c,[p(u,v),p(u,v,z)],gold);
        glow(c,...p(x+38,y+33,z),108,"#ff9940");
      }
      box(x,y,76,55,z,h,on);
      box(x+6,y+6,38,37,z+h,9,on);
      for (let n=0; n<6; n++) {
        path(c,[p(x+50,y+10+n*5,z+h),p(x+70,y+10+n*5,z+h)],"#151b34",1.8);
      }
      for (let n=0; n<3; n++) {
        const u = x+5+n*23;
        box(u,y+55,19,12,z+3,24,on);
        path(c,[p(u+2,y+67,z+20),p(u+17,y+67,z+20)],"#090e20",4);
      }
      path(c,[p(x+6,y+55,z+h-7),p(x+68,y+55,z+h-7)],on?"#fff":"#a2dcff",2);
      if (on) {
        const center = p(x+38,y+28,z+h+12);
        oval(c,...center,63,38,null,gold,2);
        path(c,[center,[center[0],center[1]-64]],gold);
        glow(c,center[0],center[1]-64,23,gold);
        oval(c,center[0],center[1]-64,4,4,"#fff");
      }
    }
  }
}

function soccer(c,t) {
  c.rotate(-.28 + .035*sin(t*.45));
  c.transform(1,0,-.18,.8,0,0);
  const field = c.createLinearGradient(-300,-180,300,180);
  ["#0c2237","#195458","#132a45"].forEach((s,i) => field.addColorStop(i/2,s));
  c.fillStyle = field;
  c.fillRect(-308,-200,616,400);
  for (let i=0; i<6; i++) {
    c.fillStyle = "#a6ffde0c";
    c.fillRect(-308+i*616/6,-200,616/12,400);
  }
  c.strokeStyle = "#c2fff1";
  c.lineWidth = 2;
  c.strokeRect(-308,-200,616,400);
  c.strokeRect(0,-200,0,400);
  oval(c,0,0,54,54,null,"#cefff3",2);
  for (const side of [-1,1]) {
    c.strokeRect(side*308,-118,-side*96,236);
    c.strokeRect(side*308,-54,-side*32,108);
    c.strokeRect(side*308,-22,side*14,44);
    oval(c,243*side,0,3,3,ice);
    c.beginPath();
    c.arc(side*243,0,53,(side===1?PI:0)-.94,(side===1?PI:0)+.94);
    c.stroke();
  }
  const formation = [[-278,0],[-168,-139],[-180,-48],[-170,65],[-150,152],[-58,7],[7,-110],[28,90],[149,-156],[166,17],[149,151]];
  const players = formation.map(([x,y],i) => [x+12*sin(.9*t+i),y+13*cos(t*.7+3*i)]);
  const passes = [2,5,7,10,9,8,6,1].map(i => players[i]);
  const leg = (.62*t+1.3)%passes.length;
  const from = passes[Math.floor(leg)], to = passes[(Math.floor(leg)+1)%passes.length];
  c.setLineDash([5,8]);
  path(c,[...passes,passes[0]],"#ffedbf99",2);
  c.setLineDash([]);
  for (const [x,y] of players) {
    oval(c,-x,-y+18,9,9,"#222d48",ice,2);
    glow(c,x,y,28,gold);
    oval(c,x,y,10,10,gold,"#fff5dd",2);
  }
  const u = (1-cos(PI*(leg%1)))/2;
  const [x,y] = from.map((v,i) => v+(to[i]-v)*u);
  path(c,[from,[x,y]],gold,3);
  oval(c,x,y,21,21,null,"#fff",2);
  glow(c,x,y,40,"#ffffff");
  oval(c,x,y,8,8,"#fff");
}

// 200 sample profiles sorted into ten columns. The top 30 stay lit.
function ranking(c,t) {
  const sort = .5-.5*cos(t*.85+2);
  const dots = [];
  for (let i=0; i<200; i++) {
    const a = i*2.4 + t*.22;
    const radius = 24+225*Math.sqrt(i/200);
    const x = (i%10-4.5)*52;
    const y = (Math.floor(i/10)-9.5)*23-(i<30 ? 32 : 0);
    const depth = (1-sort)*sin(a)*radius;
    dots.push({ x: (1-sort)*cos(a)*radius+sort*x, y: (1-sort)*sin(i*1.7)*radius+sort*y, depth, selected:i<30 });
  }
  c.rotate(-.16);
  c.transform(1,.12,-.19,1,0,0);
  dots.sort((a,b) => a.depth-b.depth);
  for (const {x,y,depth,selected} of dots) {
    const r = 5.5+depth/82;
    const color = selected ? gold : ice;
    if (selected) glow(c,x,y,30,gold);
    oval(c,x,y,r*2.65,r*1.35,null,selected?gold:"#9eaefa55");
    oval(c,x,y,r,r,color);
  }
}

function drone(c,t) {
  // A flight track beneath the quadrotor, with a moving ground fix.
  const arc = u => [300*cos(u),155+108*sin(u*2)];
  const points = Array.from({length:161},(_,i) => arc(tau*i/160));
  path(c,points,"#afbfe080",1.4);
  for (let j=0;j<8;j++) oval(c,...arc(PI*j/4),6,6,"#111529",gold,1.5);
  const u = t*.56+.8;
  path(c,Array.from({length:31},(_,i) => arc(u-.02*(30-i))),gold,3);
  glow(c,...arc(u),29,gold);
  oval(c,...arc(u),5,5,"white");

  c.translate(16*sin(.7*t),-66+14*cos(1.1*t));
  c.rotate(.065*sin(t)-.075);
  const yaw = .31+.13*sin(t*.55);
  const p = (x,y) => [x*cos(yaw)-y*sin(yaw),.52*(x*sin(yaw)+y*cos(yaw))];
  const hubs = [-1,1].flatMap(i => [-1,1].map(j => p(i*154,j*145))).sort((a,b) => a[1]-b[1]);
  function rotor([x,y],i) {
    path(c,[[0,0],[x,y]],"#b2c1e6",25);
    path(c,[[0,0],[x,y]],"#242d49",21);
    path(c,[[0,-5],[x,y-5]],"#63739d",5);
    c.translate(x,y);
    for (let j=0; j<3; j++) {
      const r = [27,21,25][j];
      const paint = metal(c,0,r*2,j===1);
      c.fillStyle = paint;
      c.fillRect(-r,-j*13-8,r*2,15);
      oval(c,0,-j*13-8,r,11,"#24283c",ice);
    }
    c.translate(0,-41);
    c.scale(1,.52);
    oval(c,0,0,111,111,"#becaff14","#c7dbff8c",1.4);
    c.rotate((i%2 ? -1 : 1)*t*13+i);
    for (let j=0;j<3;j++) {
      c.rotate(tau/3);
      path(c,[[0,-5],[68,-14],[111,-4],[106,2],[42,9],[0,5]],"#c4cff2",1,"#8f9fc7a1");
      c.beginPath();
      c.arc(0,0,107,0,.64);
      c.strokeStyle = "#fff9";
      c.lineWidth = 4;
      c.stroke();
    }
    oval(c,0,0,13,13,metal(c,0,26,true),gold);
  }
  hubs.forEach((hub,i) => {
    c.save();
    rotor(hub,i);
    c.restore();
  });
  path(c,[[-69,-26],[0,-56],[66,-28],[63,34],[22,59],[-46,32]],ice,2,metal(c,0,141,false));
  path(c,[[-69,-26],[0,-56],[66,-28],[18,6]],ice,2,"#28314d");
  path(c,[[-46,-26],[0,-45],[44,-27],[13,-7]],"#8192bb",2,"#111625");
  for (let i=0;i<4;i++) path(c,[[-26+i*10,-22+i*4],[-4+i*10,-33+i*4]],ice,2);
  for (const r of [34,29,22,17,10]) {
    oval(c,31,47,r,r,r===34?metal(c,31,68,false):"#0d1020",r===22?gold:ice,1.5);
  }
  glow(c,26,42,15,"#899cff");
  oval(c,26,42,4,4,"#fff");
}

const scenes = { fab, soccer, ranking, drone };
export function drawRole(canvas, id, time) {
  const c = canvas.getContext("2d");
  if (!c) return;
  c.clearRect(0,0,canvas.width,canvas.height);
  c.save();
  c.translate(canvas.width/2,canvas.height/2);
  c.scale(canvas.width/900,canvas.width/900);
  c.lineJoin = "round";
  scenes[id](c,time);
  c.restore();
}
