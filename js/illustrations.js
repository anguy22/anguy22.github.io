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

// Students connect through the traces on a shared chip carrier.
function alliance(c,t) {
  c.translate(0,23);
  const p = (x,y,z=0) => [(x-y)*.9,(x+y)*.6-z];
  const students = [];
  for (const a of [-1,1]) {
    for (const b of [-1,1]) {
      for (const swap of [false,true]) {
        const trace = (x,y) => swap ? p(b*y,a*x) : p(a*x,b*y);
        const points = [trace(88,44),trace(151,44),trace(197,90),trace(267,90)];
        for (const offset of [-16,0,16]) {
          const wire = [trace(88,44+offset),trace(151,44+offset),trace(197,90+offset),trace(267,90+offset)];
          path(c,wire,"#1a2342",9);
          path(c,wire,offset ? "#687bab" : gold,offset ? 1.6 : 3);
        }
        const progress = (t*.38+students.length*.37)%1;
        const u = (swap ? progress : 1-progress)*3;
        const i = Math.min(2,Math.floor(u));
        const [x,y] = points[i].map((v,j) => v+(points[i+1][j]-v)*(u-i));
        glow(c,x,y,24,gold);
        oval(c,x,y,4,4,"#fffbe3");
        students.push([...points[3], Math.max(0,1-Math.min(progress,1-progress)*5)]);
      }
    }
  }

  function layer(r,z,h,top,edge) {
    const corners = level => [p(-r,-r,level),p(r,-r,level),p(r,r,level),p(-r,r,level)];
    const lo = corners(z), hi = corners(z+h);
    path(c,[lo[1],lo[2],hi[2],hi[1]],edge,1,"#273458");
    path(c,[lo[2],lo[3],hi[3],hi[2]],edge,1,"#414f75");
    path(c,hi,edge,1.6,top);
  }
  layer(101,0,14,"#192440",ice);
  for (let n=-8; n<=8; n++) {
    for (const sign of [-1,1]) {
      path(c,[p(93*sign,n*10,15),p(110*sign,n*10,6)],gold,4);
      path(c,[p(n*10,93*sign,15),p(n*10,110*sign,6)],gold,4);
    }
  }
  layer(83,14,12,"#6576a4",ice);
  layer(69,26,6,"#171e38",ice);
  for (let i=-2; i<=2; i++) {
    for (let j=-2; j<=2; j++) {
      const block = (x,y) => p(i*24+x,j*24+y,33);
      const lit = sin(i*.6+j*.6-t*2) > .72;
      path(c,[block(-10,-10),block(10,-10),block(10,10),block(-10,10)],lit?gold:ice,1,lit?"#d69b56":"#485582");
    }
  }

  for (const [x,y,pulse] of students) {
    c.save();
    c.translate(x,y);
    const bright = pulse > .35;
    const edge = bright ? gold : ice;
    if (pulse) glow(c,0,-30,60+40*pulse,gold);
    oval(c,0,6,51,27,"#17213e","#61709b",2);
    oval(c,0,0,51,27,"#2e395a",edge,2);
    oval(c,0,0,42,21,"#141d33",edge);
    // Gown, collar, head and mortarboard.
    path(c,[[-28,3],[-25,-22],[-12,-30],[12,-30],[25,-22],[28,3],[0,12]],edge,2,bright?"#ad693d":"#576995");
    path(c,[[-15,-28],[0,-10],[15,-28]],edge,4);
    oval(c,0,-43,16,18,bright?"#ffdc9f":"#e1e6ff",edge);
    path(c,[[-28,-59],[0,-70],[28,-59],[0,-48]],edge,2,"#11192e");
    path(c,[[0,-59],[24,-55],[24,-39]],gold,2);
    oval(c,24,-38,2.5,4,gold);
    c.restore();
  }
}

const scenes = { fab, soccer, ranking, alliance };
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
