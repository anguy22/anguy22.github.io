// The line is a view of the same state as the review deck.
const gold = "#ffcf90", silver = "#c6d2ef", red = "#ff927d", green = "#97e3bd";
const clamp = x => Math.max(0, Math.min(1, x));
function ease(x) {
  x = clamp(x);
  return x*x*(3-2*x);
}


export function drawLine(c, state, u) {
  const { phase, milestone: m, round, clock, failed, decision } = state;
  const planning = m < 0;
  const returning = phase === "recycle" || phase === "internal";
  const signed = ["sign","log","ship","complete"].includes(phase);
  const after = ["log","ship","complete"].includes(phase);
  const rejected = returning || phase === "kill" || phase === "replan";
  const signal = rejected ? red : signed ? green : gold;
  const progress = phase === "prompt" ? 0 : phase === "plan" ? u*3 : 3;
  const motion = ease((u-.28)/.72);

  c.save();
  c.scale(c.canvas.width/800,c.canvas.height/410);
  c.clearRect(0,0,800,410);
  // Milestones are circles. Each diamond needs a human signature.
  line(c,54,47,741,47,"#414960",3);
  if (!planning || progress) {
    const end = planning ? 54+687*progress/3 : 54+m*267+(signed?153:phase==="build"?0:110);
    line(c,54,47,end,47,planning?"#b7c6eb":green,3);
  }
  for (let i=0; i<3; i++) {
    const x = 54+i*267;
    const done = i<m || i===m && signed;
    const bright = done || i===m || planning && i<progress;
    const ink = done ? green : bright ? gold : "#7a85a2";
    const onGate = i===m && (["review","second","hold","sign","kill","replan","recycle"].includes(phase));
    if (i===m) glow(c,x+(onGate?153:0),47,48,signal);
    ovalNode(c,x,47,"M"+i,ink,i===m&&!onGate);
    c.save();
    c.translate(x+153,47);
    c.rotate(Math.PI/4);
    rect(c,-23,-23,46,46,5,onGate?signal:"#171d2c",onGate?signal:ink,2);
    c.restore();
    text(c,"G"+i,x+153,48,onGate?"#111322":ink,25);
    if (done) text(c,"✓",x+77,24,green,28);
  }
  const stations = after ? [["Scribe",215,"log"],...(m===2?[["Publisher",564,"ship"]]:[])]
    : m===2 ? [["Builder",81,"build"],["Verifier",247,"verify"],["Auditor",411,"audit"],["Explainer",579,"explain"]]
    : [["Builder",110,"build"],["Verifier",324,"verify"],["Explainer",538,"explain"]];
  const start = stations[0][1], finish = 677;
  let x = start;
  let y = 310;
  let scale = 1;
  if (after) {
    x = phase==="log" ? 215*ease(u*1.7) : phase==="ship" ? 215+672*ease(u) : 890;
  } else if (returning) {
    const from = phase==="internal" ? stations[1][1] : finish;
    x = from-(from-start)*ease((u-.2)/.6);
    y += 86*(ease(u/.2)-ease((u-.8)/.2));
    scale -= .47*Math.sin(Math.PI*u);
  } else if (phase==="sign") {
    x = finish+185*motion;
  } else if (!planning) {
    const index = stations.findIndex(([, ,step]) => phase===step);
    x = index===-1 ? finish : stations[index][1]+((stations[index+1]?.[1]??finish)-stations[index][1])*motion;
  }
  c.globalAlpha = planning ? .64 : 1;
  if (after && m<2) text(c,"Next  →  M"+(m+1),560,215,silver,32);
  for (const [label,px,step] of stations) {
    const active = phase===step || phase==="complete" && step==="ship";
    station(c,px,label,active,clock,step==="audit"?silver:gold);
    if (active) glow(c,px,269,79,step==="log"||step==="ship"?green:gold);
  }
  if (!after) {
    const arm = phase==="sign"?ease(u*3.2):0;
    const light = signed?green:rejected?red:planning?silver:gold;
    rect(c,628,164,154,42,6,"#52627e",silver,2);
    rect(c,633,169,144,32,3,"#13192a");
    text(c,planning?"Gate":"G"+m,691,186,light,26);
    circle(c,751,185,8,light);
    rect(c,632,206,9,104,1,"#63708d");
    rect(c,763,206,12,104,1,"#63708d");
    c.save();
    c.translate(750,216);
    c.rotate(arm*Math.PI/2);
    rect(c,-12,0,24,94,4,"#e2e7f0","#242b41",2);
    for (let j=0;j<4;j++) {
      const dy=10+j*19;
      polygon(c,[[-11,dy],[11,dy+6],[11,dy+16],[-11,dy+10]],signed?green:"#b65a48");
    }
    circle(c,0,0,14,"#26354c",silver,2);
    circle(c,0,0,6,light);
    c.restore();
    text(c,planning?"You":phase==="second"?"2 of 2":phase==="review"?"You":decision||"You",704,126,light,28);
  }
  conveyor(c,returning ? finish : x);
  c.globalAlpha = 1;
  if (returning) {
    c.save();
    c.setLineDash([10,9]);
    c.lineDashOffset = -clock*88;
    pathBack(c,phase==="internal"?stations[1][1]:finish,start);
    c.restore();
  }
  if (!planning) {
    parcel(c,x,y,scale,"v"+round,rejected?red:signed?green:gold);
    if (phase==="verify" || phase==="audit" || phase==="build") {
      const scan = y-78+72*(.5-.5*Math.cos(u*2*Math.PI));
      line(c,x-51,scan,x+51,scan,"#cff8ff",3);
    }
    if (["review","hold","second"].includes(phase)) {
      circle(c,x+32,235,18,"#171e2f",failed?red:green,3);
      text(c,failed?"×":"✓",x+32,236,failed?red:green,28);
    }
  }
  c.restore();
}

function ovalNode(c,x,y,label,ink,active) {
  circle(c,x,y,30,active?ink:"#171d2c",ink,2);
  text(c,label,x,y+1,active?"#111322":ink,26);
}
function pathBack(c,from,start) {
  c.beginPath();
  c.moveTo(from,365); c.lineTo(from,388);
  c.lineTo(start,388); c.lineTo(start,372);
  c.strokeStyle=red;
  c.lineWidth=3;
  c.stroke();
  polygon(c,[[start-8,379],[start,366],[start+8,379]],red);
}

function gradient(c,y,end,colors) {
  const g = c.createLinearGradient(0,y,0,end);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
function rect(c,x,y,w,h,r,fill,edge,width=1) {
  c.beginPath();
  c.roundRect(x,y,w,h,r);
  c.fillStyle=fill;
  c.fill();
  if (edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(); }
}
function circle(c,x,y,r,fill,edge,width=1) {
  c.beginPath();
  c.arc(x,y,r,0,2*Math.PI);
  c.fillStyle=fill;
  c.fill();
  if (edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(); }
}
function line(c,x,y,x2,y2,color,w) {
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(x2,y2);
  c.lineWidth=w;
  c.strokeStyle=color;
  c.stroke();
}
function polygon(c,points,fill) {
  c.beginPath();
  points.forEach(([x,y]) => c.lineTo(x,y));
  c.closePath();
  c.fillStyle=fill;
  c.fill();
}
function text(c,label,x,y,color,size) {
  c.textAlign="center";
  c.textBaseline="middle";
  c.font=size+"px Sans, Arial, sans-serif";
  c.fillStyle=color;
  c.fillText(label,x,y);
}
function glow(c,x,y,r,color) {
  const light = c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color+"88");
  light.addColorStop(1,color+"00");
  c.fillStyle=light;
  c.fillRect(x-r,y-r,2*r,2*r);
}
function station(c,x,label,active,t,color) {
  text(c,label,x,126,active?color:"#d2d9e7",30);
  const bob = active ? 3*Math.sin(t*6) : 0;
  const beam = gradient(c,200,310,[color+(active?"88":"23"), color+"00"]);
  polygon(c,[[x-31,200],[x+31,200],[x+91,310],[x-91,310]],beam);
  c.save();
  c.translate(x,184+bob);
  line(c,0,-21,0,-31,color,4);
  circle(c,0,-33,5,color);
  rect(c,-50,-9,100,19,7,"#59617a");
  rect(c,-42,-23,84,47,15,gradient(c,-23,24,["#fffffc",color,"#656982"]),color,2);
  rect(c,-34,-15,68,30,11,"#141822");
  for (const side of [-1,1]) {
    rect(c,side*15-4+(active?3*Math.sin(t*5):0),-7,8,14,4,color);
  }
  c.restore();
}
function conveyor(c,offset) {
  rect(c,23,311,754,54,25,gradient(c,311,365,["#8b97ad","#343e56","#161d30"]),"#818da4",2);
  rect(c,30,319,740,38,19,"#0d111e");
  for (let i=0; i<19; i++) {
    const x=49+i*39;
    circle(c,x,338,15,gradient(c,323,353,["#727d95","#202636"]),"#9aa6be");
    circle(c,x,338,6,"#151929");
    line(c,x,338,x+11*Math.cos(offset/15),338+11*Math.sin(offset/15),silver,2);
  }
  for (let x=57+offset%27;x<748;x+=27) rect(c,x,310,15,4,2,"#c4cada");
}
function parcel(c,x,y,scale,round,color) {
  c.save();
  c.translate(x,y);
  c.scale(scale,scale);
  rect(c,-45,-65,70,65,2,gradient(c,-65,0,[color,"#c78549"]),"#31263a",2);
  polygon(c,[[-45,-65],[-25,-82],[45,-82],[25,-65]],"#ffebc6");
  polygon(c,[[25,-65],[45,-82],[45,-17],[25,0]],"#98603c");
  polygon(c,[[-17,-65],[3,-82],[17,-82],[-3,-65]],"#a26f43");
  rect(c,-17,-65,14,15,0,"#966538");
  text(c,round,-10,-29,"#332334",26);
  c.restore();
}
