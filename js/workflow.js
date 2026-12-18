import { chime } from "./sound.js?v=47";
import { drawLine } from "./workflow-line.js?v=48";
import { artifact, milestones, results, slides } from "./workflow-deck.js?v=48";

const prompt = "hey claude build me a website";
const durations = {
  prompt: 2.8, plan: 1.65, build: 1.75, verify: 1.55, internal: 1.05,
  audit: 1.9, explain: 1.4, recycle: 1.65, sign: 1.15, log: 1.4, ship: 2
};
const actions = {
  proposal: [["approve","Go · Approve plan"]],
  review: [["go","Go"],["recycle","Recycle"],["hold","Hold"],["kill","Kill"]],
  second: [["cosign","Sign as second reviewer"],["hold","Hold"]],
  hold: [["resume","Resume review"]]
};

function caption(s) {
  const {milestone:m,round,failed,phase,attempt} = s;
  const name = milestones[m]?.name;
  const first = round===1;
  switch (phase) {
    case "prompt": return ["Claude","Clarifying the request before writing a plan."];
    case "plan": return ["Claude","Splitting the brief into three milestones and assigning each gate a review tier."];
    case "proposal": return ["Claude","I’ll set up the site first, then build the page. Release needs two signatures."];
    case "build": return ["Builder",attempt ? "Trying another fix for Sunday’s hours." : !first && m>0 ? "Revising the site and preparing a new version." :
      ["Setting up the site and the test runner.","Adding three drinks and the daily opening hours.","Packaging the approved site for release."][m]];
    case "verify": return ["Verifier",m===1?"Checking all seven days against the brief in a fresh context.":"Testing the package against the milestone card."];
    case "internal": return ["Verifier","Sunday failed. Sending D1 back for internal fix "+(attempt+1)+" of 2."];
    case "audit": return ["Auditor","Codex checks the release independently, with read-only access."];
    case "explain": return ["Explainer","Turning the site preview, code and test results into a slide deck."];
    case "review": return ["Your review","G"+m+" · "+name+" · Round "+round+" · "+s.version];
    case "recycle": return ["Recycle",failed?"The builder gets D1 and your decision. Sunday needs the weekend schedule.":"Sending the package back for another build and review."];
    case "hold": return ["Hold","The gate stays closed until you resume the review."];
    case "kill": return ["Kill","Work stopped at G"+m+". Nothing was released."];
    case "replan": return ["Claude","Three recycles at this gate. Stop and split the milestone into smaller tasks."];
    case "second": return ["Second review","Your Go is recorded. A second person must sign "+s.version+" before release."];
    case "sign": return ["Go","Gate "+m+" opens for "+s.version+" only."];
    case "log": return ["Scribe","Recording who did what and how it was checked in gated/ai-log.md."];
    case "ship": return ["Publisher","Both reviewers signed. Releasing the approved package in this demo."];
    case "complete": return ["Publisher","The demo is complete. All three gates have been signed."];
  }
}

function note(s) {
  const m = s.milestone;
  switch (s.phase) {
    case "proposal": return "";
    case "review": return s.failed ? (m===1?"Sunday shows 7–4 instead of 8–2. Recycle to fix it.":"D1 is still open. Recycle to fix the Sunday hours.") :
      ["Setup passed. Go starts the menu and hours.","All seven days passed. Go starts release review.","Audit complete. Go adds your signature."][m];
    case "second": return "T3 requires two people. Play the second reviewer in this demo.";
    case "hold": return "You can still read the deck while work is on hold.";
    case "kill": case "replan": return "No further work will run.";
    case "complete": return s.failed?"Released in the demo with D1 accepted.":"Three milestones approved. No open defects.";
    case "prompt": case "plan": return "No code has been written yet.";
    default: return "M"+m+" · "+milestones[m].name+" · Round "+s.round;
  }
}

export function initWorkflow(motion) {
  const root = document.querySelector(".workflow");
  const $ = selector => root.querySelector(selector);
  const canvas = $("canvas");
  const c = canvas.getContext("2d");
  if (!c) return;
  const paper = $(".paper"), path = $(".review-path"), choices = $(".decisions");
  const controls = action => $('[data-action="'+action+'"]');
  const brief = [...root.querySelectorAll(".brief p")];
  const jobs = [...root.querySelectorAll("[data-job]")];
  const s = {};
  let visible = false, frame, last, paused = false, elapsed, length;
  root.hidden = false;

  function render() {
    const [file,body,nav=""] = artifact(s);
    const focus = root.contains(document.activeElement) ? document.activeElement.dataset.action : null;
    path.innerHTML = "<span>"+file+"</span>"+nav;
    paper.innerHTML = body;
    $(".brief").hidden = s.milestone>=0;
    $(".assignments").hidden = s.milestone<0;
    for (const job of jobs) {
      const phase = job.dataset.job;
      const active = phase===s.phase || (phase==="verify" && s.phase==="internal");
      job.classList.toggle("working",active);
      job.classList.toggle("finished",!active && s.worked.has(phase));
    }
    const [who,what] = caption(s);
    $(".run-caption").innerHTML = "<b>"+who+"</b> "+what;
    $(".decision-note").textContent = note(s);
    const options = actions[s.phase] || (length ? [] : [["restart","Run again"]]);
    const suggestion = s.phase==="review" && s.failed ? "recycle" : options[0]?.[0];
    choices.innerHTML = options.map(([id,label]) =>
      '<button type="button" data-action="'+id+'" class="'+(id===suggestion?"suggested":"")+'">'+label+'</button>').join("");
    controls("motion").hidden = !length;
    controls("motion").textContent = paused?"Play":"Pause";
    controls("skip").hidden = !length;
    if (focus) {
      const target = !length && ["skip","motion"].includes(focus)
        ? choices.querySelector(".suggested")
        : controls(focus) || choices.querySelector(".suggested") || controls("skip");
      target?.focus({preventScroll:true});
    }
  }

  function enter(phase) {
    s.phase = phase;
    elapsed = 0;
    length = durations[phase] || 0;
    s.worked.add(phase);
    if (s.attempt && (phase==="build" || phase==="verify")) length = .72;
    if (phase==="build") {
      if (s.round>1 && s.milestone>0) s.fixed=true;
      s.failed = s.milestone>0 && !results(s).every(Boolean);
      // The demo uses illustrative version labels, never the host repository's HEAD.
      s.version = "M"+s.milestone+"-v"+s.round;
      s.decision = "";
    }
    if (phase==="review") s.page = s.milestone===0 ? 3 : 1;
    if (phase==="proposal") s.rows=3;
    render();
  }
  function reset() {
    Object.assign(s,{milestone:-1,round:1,attempt:0,clock:0,rows:0,failed:false,fixed:false,decision:"",version:"",page:0,worked:new Set()});
    paused=false;
    enter("prompt");
  }
  function startMilestone() {
    s.worked.clear();
    s.milestone++;
    s.round=1;
    s.attempt=0;
    enter("build");
  }
  function next() {
    switch (s.phase) {
      case "prompt": return enter("plan");
      case "plan": return enter("proposal");
      case "build": return enter("verify");
      case "verify":
        if (s.milestone===1 && s.failed && s.attempt<2) return enter("internal");
        return enter(s.milestone===2?"audit":"explain");
      case "internal": s.attempt++; return enter("build");
      case "audit": return enter("explain");
      case "explain": return enter("review");
      case "recycle": s.round++; s.attempt=0; s.worked.clear(); return enter("build");
      case "sign": return enter("log");
      case "log": return s.milestone===2 ? enter("ship") : startMilestone();
      case "ship": return enter("complete");
    }
  }

  function draw() {
    const u = length ? elapsed/length : 1;
    const typing = s.phase==="prompt";
    if (s.milestone<0) {
      const typed = typing ? prompt.slice(0,Math.ceil(u*60)) : prompt;
      if ($(".prompt").textContent!==typed) $(".prompt").textContent = typed;
      brief[1].style.visibility = typing && u<.55?"hidden":"visible";
      brief[2].style.visibility = typing && u<.78?"hidden":"visible";
    }
    if (s.phase==="plan" && Math.ceil(u*3)!==s.rows) {
      s.rows=Math.ceil(u*3);
      paper.innerHTML = artifact(s)[1];
    }
    drawLine(c,s,u);
  }
  function tick(now) {
    const dt = Math.min(.08,Math.max(0,(now-last)/1000));
    last=now;
    elapsed+=dt;
    s.clock+=dt;
    if (elapsed>=length) next();
    draw();
    if (length) frame=requestAnimationFrame(tick);
  }
  function sync(skip=false) {
    cancelAnimationFrame(frame);
    // Jump only to the next human decision, never through it.
    if (skip || motion.matches) {
      while (length) next();
      paused=false;
    }
    draw();
    if (length && visible && !paused && !document.hidden) {
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  function turn(direction) {
    s.page=(s.page+direction+slides.length)%slides.length;
    render();
  }
  root.addEventListener("keydown",event=>{
    if (!["review","hold","second"].includes(s.phase)) return;
    if (event.key!=="ArrowRight" && event.key!=="ArrowLeft") return;
    event.preventDefault();
    turn(event.key==="ArrowRight"?1:-1);
  });
  root.addEventListener("click",event=>{
    const action = event.target.closest("button")?.dataset.action;
    if (!action) return;
    switch (action) {
      case "motion": paused=!paused; controls("motion").textContent=paused?"Play":"Pause"; break;
      case "skip": return sync(true);
      case "restart": reset(); break;
      case "approve": startMilestone(); break;
      case "next": return turn(1);
      case "prev": return turn(-1);
      case "go": s.decision="Go"; enter(s.milestone===2?"second":"sign"); break;
      case "cosign": enter("sign"); break;
      case "hold": s.previous=s.phase; s.decision="Hold"; enter("hold"); break;
      case "resume": s.decision=s.previous==="second"?"Go":""; enter(s.previous); break;
      case "kill": s.decision="Kill"; enter("kill"); break;
      case "recycle": s.decision="Recycle"; enter(s.round===3?"replan":"recycle"); break;
    }
    chime(action==="go" || action==="approve" ? 4 : 0,true);
    sync();
  });
  reset();
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }).observe(root);
  document.addEventListener("visibilitychange",()=>sync());
  motion.addEventListener("change",()=>sync());
  sync();
}
