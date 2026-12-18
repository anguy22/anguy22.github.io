// Sample artifacts for the portfolio. No project or service is contacted.
export const milestones = [
  {name:"Site setup", tier:"T1", kind:"Light", goal:"Start a local site and a test runner.",
    checks:["The local page loads", "The title says Daybreak Coffee", "The test runner starts"],
    evidence:"setup.test.txt", files:"index.html · tests.js"},
  {name:"Menu & hours", tier:"T2", kind:"Full", goal:"Show drink prices and daily opening hours.",
    checks:["The menu lists three drinks and prices","Weekdays run from 7 am to 4 pm","Saturday and Sunday run from 8 am to 2 pm"],
    evidence:"hours.test.txt", files:"index.html · hours.js"},
  {name:"Release", tier:"T3", kind:"Dual", goal:"Audit the files before the site goes public.",
    checks:["The bundle matches the reviewed site","The package contains only public files","Codex independently reviews the release"],
    evidence:"audit.md", files:"dist/index.html · dist/hours.js"}
];

const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const weekday = "7 am – 4 pm", weekend = "8 am – 2 pm";
const expected = [weekend,weekday,weekday,weekday,weekday,weekday,weekend];
// These are the two versions shown on the code slide and run in the preview.
const original = day => day === 6 ? weekend : weekday;
const revised = day => day === 0 || day === 6 ? weekend : weekday;
const hours = state => state.fixed ? revised : original;
export function results(state) {
  return expected.map((value,day) => hours(state)(day) === value);
}

const list = lines => '<ul>'+lines.map(item=>'<li>'+item+'</li>').join("")+'</ul>';
const title = (label,heading) => '<small>'+label+'</small><h4>'+heading+'</h4>';
const badge = passed => passed ? '<strong class="passed">Pass</strong>' : '<strong class="failed">Fail</strong>';

function cafe(state) {
  const shop = state.milestone>0;
  return `<div class="coffee">
    <div class="coffee-word">Daybreak<span>COFFEE</span></div>
    <svg viewBox="0 0 168 129" aria-hidden="true">
      <g stroke="#ffbe76" stroke-width="3" stroke-linecap="round">
        ${Array.from({length:15},(_,i)=>'<path transform="rotate('+(i*12-84)+' 78 78)" d="M78 12v12"/>').join("")}
      </g>
      <circle cx="78" cy="78" r="45" fill="#f59b56"/>
      <path d="M122 72c40-10 28 29-4 28" fill="none" stroke="#ffe8bd" stroke-width="9"/>
      <path d="M23 63h110q-3 50-55 50T23 63" fill="#ffefd5"/>
      <ellipse cx="78" cy="64" rx="54" ry="11" fill="#713824" stroke="#fff2da" stroke-width="5"/>
      <path d="M16 112h124q-1 8-62 8t-62-8" fill="#ffcb8a"/>
      <path d="M66 53q-6-5-1-11t-2-12m17 23q-5-5 0-12t-2-15m17 27q-4-4 0-10t-1-10" stroke="#fff1d4" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>
    ${shop ? '<div class="coffee-menu">Espresso $3 <i>·</i> Latte $5 <i>·</i> Mocha $6</div>' : ''}
  </div>
  ${shop ? '<div class="hours"><span>Mon–Fri <b>'+hours(state)(1)+'</b></span><span>Sat <b>'+hours(state)(6)+'</b></span><span class="'+(state.failed?"failed":"")+'">Sun <b>'+hours(state)(0)+'</b></span></div>' : ''}`;
}

function plan(count) {
  return title("Daybreak Coffee","Proposed milestones")+
    milestones.map(({name,tier,kind,goal},i)=>`
      <div class="plan-row${i<count?"":" pending"}">
        <div><b>M${i} · ${name}</b> <span>G${i} / ${tier} · ${kind}</span></div><p>${goal}</p>
      </div>`).join("");
}

function tests(state, card) {
  if (state.milestone !== 1) return title("Required checks",card.name)+
    card.checks.map(check=>'<div class="check">'+check+badge(true)+'</div>').join("")+
    '<p class="ref">Evidence · '+card.evidence+'</p>';
  const checks = results(state);
  return title("Required checks",checks.filter(Boolean).length+" of 7 days passed")+
    '<div class="day-results">'+checks.map((ok,i)=>'<span>'+days[i]+'<b class="'+(ok?"passed":"failed")+'">'+(ok?"✓":"×")+'</b></span>').join("")+'</div>'+
    (state.failed ? '<p><b class="failed">D1 · Sunday</b> shows weekday hours. Expected 8 am – 2 pm, got 7 am – 4 pm.</p>' :
    '<p>Both weekend days now show 8 am – 2 pm. Weekday hours stayed the same.</p>')+
    '<p class="ref">Evidence · hours.test.txt · defects.md</p>';
}

// A compact version of the plugin’s lab-report slides. Open on the evidence.
export const slides = ["Objective","Results","Key code","Required checks","Decision","Contributions"];
function slide(state, card) {
  const {page,milestone:m, failed} = state;
  switch (page) {
    case 0: return title("Objective & methods",card.name)+'<p>'+card.goal+'</p>'+
      list(["Builder changed "+card.files+".",...(m===1?["Requested hours · 7–4 weekdays, 8–2 weekends."]:[]),"Verifier checked the milestone card in a fresh context.",...(m===2?["Codex reviewed the package independently."]:[])]);
    case 1: return title("Results · "+(m===2?"Release candidate":"Local preview"),"Daybreak Coffee")+cafe(state);
    case 2: {
      const code = m===0 ? '&lt;title&gt;Daybreak Coffee&lt;/title&gt;' : hours(state).toString().replace("=>","=&gt;");
      return title("Results · "+(m===0?"index.html":"hours.js"),m===0?"Page title":"Opening hours")+
        '<pre>'+code+'</pre><p>'+(m===0?"The test runner opens the local page and compares the browser title to the café name.":failed?"Sunday is day 0. This version only checks for Saturday, day 6.":"The weekend schedule applies to Sunday (0) and Saturday (6).")+'</p>';
    }
    case 3: return tests(state,card);
    case 4: return title("Discussion & next steps",failed?"Recycle recommended":"Go recommended")+
      '<p>'+(failed?"Sunday still shows the wrong hours. Recycle returns defect D1 to the builder. Go accepts the open defect.":
      ["Go starts the café page. Recycle sends the setup back for another pass.","The menu and all seven days are ready. Go starts the release review.","The package passed the checks and the independent audit. Both reviewers must sign the same version before publication."][m])+'</p>'+
      '<p class="ref">G'+m+' · '+card.tier+' · Round '+state.round+' · '+state.version+'</p>';
    case 5: return title("AI contribution & references","Evidence files")+
      list(["Builder · gated/progress.md","Verifier · "+card.evidence,...(m===2?["Codex auditor · audit.md"]:[]),"Explainer · walkthrough.md","Scribe · gated/ai-log.md after your decision"])+
      '<p class="ref">gated/evidence/M'+m+'/</p>';
  }
}

export function artifact(state) {
  const {phase,milestone:m,page,round,version,failed} = state;
  if (m<0) return ["gated/plan.md",plan(phase==="prompt"?0:phase==="plan"?state.rows:3)];
  const card = milestones[m];
  const evidence = "gated/evidence/M"+m+"/";
  if (["review","second","hold"].includes(phase)) {
    const nav = '<div class="deck-nav"><button type="button" data-action="prev" aria-label="Previous slide">←</button><span>'+(page+1)+' / '+slides.length+'</span><button type="button" data-action="next" aria-label="Next slide">→</button></div>';
    return ["localhost:8765 · G"+m+" / "+card.tier+' · R'+round,slide(state,card),nav];
  }
  if (phase==="build") return ["gated/milestones/M"+m+".md",title("Milestone "+m+" · "+card.tier,card.name)+
    '<p>'+card.goal+'</p>'+list(card.checks)];
  if (phase==="verify" || phase==="internal") return [evidence+card.evidence,tests(state,card)];
  if (phase==="audit") return [evidence+"audit.md",title("Codex · Read only","Independent audit")+list(card.checks)+
    '<p>'+(failed?"D1 remains open from the previous review.":"No open defects in the reviewed version.")+'</p>'];
  if (phase==="explain") return ["gated/gates/G"+m+"/deck/",title("Explainer","Building the review deck")+list(["Site preview and key code","Test results and open defects","Recommendation and next steps"])];
  if (phase==="complete") return ["Simulated release · "+version,title("Daybreak Coffee","Website released")+cafe(state)];
  if (phase==="recycle" || phase==="replan") return [evidence+"defects.md",title("G"+m+" · Round "+round,phase==="replan"?"Replan this milestone":"Back to the builder")+
    '<p>'+(failed?"D1 · Make Sunday use the weekend schedule, then rerun all seven checks.":"Review the milestone again against the original acceptance criteria.")+'</p>'+
    (failed?'<pre><span class="failed">− Sun   7 am – 4 pm</span>\n<span class="passed">+ Sun   8 am – 2 pm</span></pre>':'')];
  if (phase==="log") return ["gated/ai-log.md",title("Scribe · "+version,"AI contribution")+
    list(["Builder · "+card.files,"Verifier · "+card.evidence,...(m===2?["Codex · Independent release audit"]:[]),"Explainer · Gate "+m+" review deck"])+
    '<p class="ref">Decision · Go · '+(m===2?"Two reviewers":"You")+'</p>'];
  return ["gated/gates/G"+m+"/record.md",title("Gate "+m+" · "+card.tier,phase==="kill"?"Milestone stopped":"Version approved")+
    list(["Signed by you"+(m===2 && phase!=="kill"?" and the second reviewer":""),"Decision · "+state.decision,"Version · "+version+" · Round "+round,"Open defects · "+(failed?"D1":"None")])];
}
