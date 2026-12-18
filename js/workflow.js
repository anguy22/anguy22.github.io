// Simulated equipment checkout review. Decisions affect this illustration only.
import { chime } from "./sound.js?v=47";

const gold = "#ffcf90", silver = "#c6d2ef", red = "#ff927d", green = "#97e3bd";
const clamp = x => Math.max(0, Math.min(1, x));
function ease(x) {
  x = clamp(x);
  return x*x*(3-2*x);
}

export function createWorkflow(panel, update) {
  const status = panel.querySelector('[role="status"]');
  const buttons = [...panel.querySelectorAll("[data-choice]")];
  let phase, elapsed, round, clock;
  const durations = { build: 1.7, verify: 1.9, recycle: 1.65, go: 1.85 };
  const next = { build: "verify", verify: "review", recycle: "build", go: "approved" };

  function enter(state) {
    phase = state;
    elapsed = 0;
    const messages = {
      build: round === 1 ? "The builder adds equipment checkout." : "The builder updates the name check.",
      verify: "A separate agent runs seven checkout tests.",
      review: round === 1 ? "6 of 7 passed. A blank name was accepted." : "7 of 7 passed. Blank names are now rejected.",
      recycle: "Returning the defect list to the builder.",
      go: "Gate 2 opens for the version you signed.",
      approved: round === 1 ? "M2 approved with one failed test." : "M2 approved. The next milestone can start.",
      hold: "M2 is on hold until you resume the review.",
      kill: "M2 stopped. No work moves past the gate.",
      replan: "Three recycles at Gate 2. Replan this milestone."
    };
    status.textContent = messages[phase];
    const done = ["approved","kill","replan"].includes(phase);
    const suggestion = round === 1 ? "recycle" : "go";
    for (const button of buttons) {
      const key = button.dataset.choice;
      button.hidden = key === "reset" ? !done : key === "resume" ? phase !== "hold" : done || phase === "hold";
      button.disabled = !!next[phase];
      button.classList.toggle("suggested", !button.disabled && (done || phase === "hold" || key === suggestion));
    }
  }

  function reset() {
    round = 1;
    clock = 0;
    enter("build");
  }
  reset();
  buttons.forEach(button => {
    button.onclick = () => {
      const key = button.dataset.choice;
      if (key === "reset") reset();
      else if (key === "resume") enter("review");
      else if (key === "recycle" && round >= 3) enter("replan");
      else enter(key);
      chime(key === "go" ? 4 : 0, true);
      update();
    };
  });

  function advance(dt, instant) {
    clock += dt;
    elapsed += dt;
    // Paused and reduced-motion visitors can still make every decision.
    while (next[phase] && (instant || elapsed >= durations[phase])) {
      if (phase === "recycle") round++;
      enter(next[phase]);
    }
  }

  function draw(c) {
    const pass = round > 1;
    const build = phase === "build", verify = phase === "verify";
    const back = phase === "recycle", go = phase === "go" || phase === "approved";
    const stopped = phase === "kill" || phase === "replan";
    const waiting = phase === "review" || phase === "hold";
    const u = next[phase] ? elapsed / durations[phase] : 0;
    const gate = phase === "approved" ? 1 : go ? ease(u*2.6) : 0;
    const level = go ? green : back || stopped ? red : waiting ? gold : silver;
    const x = build ? 132 + 238*ease((u-.43)/.57)
      : verify ? 370 + 208*ease((u-.48)/.52)
      : back ? 578 - 446*ease((u-.18)/.64)
      : go ? 578 + 282*(phase === "approved" ? 1 : ease((u-.32)/.68)) : 578;
    const y = back ? 310 + 148*(ease(u/.18)-ease((u-.82)/.18)) : 310;
    const verdict = go ? "Go" : back ? "Recycle" : stopped ? (phase === "kill" ? "Kill" : "Replan")
      : phase === "hold" ? "Hold" : waiting ? "Review" : "Waiting";

    // Rail above the machine shows where this example sits in the project.
    c.fillStyle = "#10121c";
    c.fillRect(0,0,800,480);
    const locations = [80,208,336,464,592,720];
    const cursor = phase === "approved" ? 4 : build || verify || back ? 2 : 3;
    line(c,80,49,720,49,"#42495d",3);
    line(c,80,49,locations[cursor],49,level,3);
    locations.forEach((px,i) => {
      const current = i === cursor;
      const ink = current ? level : i < cursor ? "#b2bfd9" : "#727c98";
      if (current) glow(c,px,49,58,level);
      c.save();
      c.translate(px,49);
      if (i%2) {
        c.rotate(Math.PI/4);
        rect(c,-23,-23,46,46,5,current ? ink : "#171c29",ink,2);
      } else circle(c,0,0,31,current ? ink : "#171c29",ink,2);
      c.restore();
      text(c,(i%2 ? "G" : "M") + (1+Math.floor(i/2)),px,50,current ? "#10121c" : ink,25);
    });

    // A pair of independent workstations and a human approval gate.
    const light = c.createRadialGradient(380,310,12,380,310,360);
    light.addColorStop(0,"#242c41");
    light.addColorStop(1,"#10121c");
    c.fillStyle = light;
    c.fillRect(0,92,800,388);
    station(c,132,"Builder",build,clock,gold);
    station(c,370,"Verifier",verify,clock,silver);
    text(c,verdict,635,126,level,31);
    const frame = gradient(c,170,315,["#abb7d0","#515d79","#2a3249"]);
    for (const post of [521,736]) {
      rect(c,post,183,14,131,3,frame);
      rect(c,post-5,294,24,19,3,"#636b82");
    }
    rect(c,510,164,251,41,7,frame,"#c2cde4");
    rect(c,516,170,239,29,4,"#151b29");
    text(c,"G2",635,186,"#f0f2ff",25);
    glow(c,716,184,35,level);
    circle(c,716,184,8,level);
    conveyor(c,back ? 578 : x);
    // The verifier reports each test in order. Keep the result visible at review.
    const tested = build ? 0 : verify ? Math.min(7, Math.floor(u*15)) : 7;
    rect(c,276,319,188,38,12,"#101625","#76839e",2);
    for (let i=0; i<7; i++) {
      const color = i >= tested ? "#47536b" : i === 6 && !pass ? red : green;
      circle(c,298+i*24,338,8,color);
    }

    if (build || verify) {
      const center = build ? 132 : 370;
      glow(c,center,277,91,build ? gold : silver);
    }
    if (!back && phase !== "approved") parcel(c,x,y,1,round,stopped ? red : gold);
    if ((build || verify) && u < .48) {
      const center = build ? 132 : 370;
      const scan = 230 + 73*(.5-.5*Math.cos(u/.48*2*Math.PI));
      c.shadowBlur = 12;
      c.shadowColor = "#a5e8ff";
      line(c,center-61,scan,center+61,scan,"#d2f6ff",3);
      c.shadowBlur = 0;
    }
    if (waiting || stopped) {
      const good = pass && !stopped;
      const color = good ? green : red;
      circle(c,612,238,17,"#141721",color,3);
      if (good) {
        line(c,604,238,610,244,color,3);
        line(c,610,244,621,231,color,3);
      } else {
        line(c,606,232,618,244,color,3);
        line(c,618,232,606,244,color,3);
      }
    }
    // The arm pivots up only for Go. A rejected package takes the return belt.
    c.save();
    c.translate(716,220);
    c.rotate(gate*Math.PI/2);
    rect(c,-13,0,26,90,4,"#e2e7f0","#242b41",2);
    for (let j=0;j<4;j++) {
      const dy = 10+j*19;
      polygon(c,[[-12,dy], [12,dy+6],[12,dy+15],[-12,dy+9]],go?green:"#bd5b49");
    }
    circle(c,0,0,16,"#333c52",silver,2);
    circle(c,0,0,6,level);
    c.restore();

    const route = back ? red : "#65718b";
    c.save();
    c.setLineDash([11,10]);
    c.lineDashOffset = back ? -clock*90 : 0;
    c.beginPath();
    c.moveTo(578,369);
    c.lineTo(578,434);
    c.lineTo(132,434);
    c.lineTo(132,387);
    c.strokeStyle = route;
    c.lineWidth = 3;
    c.stroke();
    c.restore();
    polygon(c,[[123,389],[132,373],[141,389]],route);
    text(c,back ? "Defect list" : "Recycle",355,390,back ? red : "#aab4ca",28);
    text(c,"Round "+round,692,417,silver,28);
    if (back) parcel(c,x,y,1-.45*Math.sin(Math.PI*u),round,red);
  }
  return {
    advance, draw,
    get moving() { return !!next[phase]; },
    get reviewing() { return phase === "review"; },
    replay() { enter("build"); }
  };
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
  text(c,label,x,126,active?color:"#d2d9e7",31);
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
    if (x>265 && x<475) continue;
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
  text(c,"v"+round,-10,-29,"#332334",26);
  c.restore();
}
