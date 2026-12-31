/* IntelHunt — Intern Academy: games, case files, badges, ranks and the 30-day path.
   © Hessa Albaqami. All rights reserved. */
{
const KEY="ih_academy";
const S=Object.assign({name:"",xp:0,correct:0,total:0,det:0,spot:0,sprintBest:0,perfectOrder:0,report90:0,dailies:0,streak:0,lastDay:"",dailyDone:"",known:[],cases:{},closed:{},path:{},pathDone:0,badges:[]},store.get(KEY,{}));
const save=()=>store.set(KEY,S);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=s=>String(s).trim().toLowerCase().replace(/^corp\\|^[a-z0-9-]+\\(?=[^\\]+$)/,"").replace(/^::ffff:/,"").replace(/\s+/g," ");
const markLbl={crit:"Malicious",sus:"Suspicious",info:"Context"};
const rankOf=xp=>{let r=RANKS[0],n=null;RANKS.forEach((x,i)=>{if(xp>=x[0]){r=x;n=RANKS[i+1]||null}});return {r,n}};
const ALL=LOG_SCEN.flatMap(sc=>sc.lines.map((l,i)=>({sc,l,i})));
const techName=t=>(A.find(a=>a.t===t)||{}).tn||TECH_NAMES[t]||"";

/* ---------- XP, streak, badges ---------- */
function award(n,why){
  const before=rankOf(S.xp).r[1];S.xp+=n;
  const d=today();if(S.lastDay!==d){const y=new Date();y.setDate(y.getDate()-1);const yd=`${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,"0")}-${String(y.getDate()).padStart(2,"0")}`;S.streak=S.lastDay===yd?S.streak+1:1;S.lastDay=d}
  const after=rankOf(S.xp).r[1];
  checkBadges();save();renderHero();
  if(before!==after)toast(`Rank up: ${after}`);else toast(`+${n} XP · ${why}`);
}
function checkBadges(){
  if(PATH.every(w=>w.tasks.every(t=>taskDone(t))))S.pathDone=1;
  BADGES.forEach(b=>{if(!S.badges.includes(b[0])&&b[3](S)){S.badges.push(b[0]);setTimeout(()=>toast(`Badge unlocked: ${b[1]}`),900)}});
}
function result(ok){S.total++;if(ok)S.correct++}
window.academyEvent=(k)=>{if(k==="report90"&&!S.report90){S.report90=1;award(60,"Case study written")}};

/* ---------- hero ---------- */
function renderHero(){
  const {r,n}=rankOf(S.xp),pct=n?Math.round((S.xp-r[0])/(n[0]-r[0])*100):100;
  const acc=S.total?Math.round(S.correct/S.total*100):0;
  $("#acRank").innerHTML=`<div class="ac-badge">${r[1].split(" ").map(w=>w[0]).join("").slice(0,2)}</div>
   <div style="min-width:0;display:grid;gap:6px"><small class="eyebrow">${S.name?esc(S.name):"Intern"} · current rank</small><b class="ac-rt">${esc(r[1])}</b>
   <div class="ac-xp"><i style="width:${pct}%"></i></div><span class="muted small">${S.xp} XP${n?` · ${n[0]-S.xp} XP to ${esc(n[1])}`:" · top rank reached"}</span></div>`;
  $("#acStats").innerHTML=[[S.xp,"XP"],[acc+"%","Accuracy"],[S.streak,"Day streak"],[S.badges.length+"/"+BADGES.length,"Badges"],[Object.values(S.closed).filter(Boolean).length+"/7","Cases closed"]].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
  $("#acLadder").innerHTML=`<div class="ladder">${RANKS.map(x=>`<div class="${S.xp>=x[0]?"on":""}${r===x?" now":""}"><b>${esc(x[1])}</b><span class="mono">${x[0]} XP</span></div>`).join("")}</div>`;
  $("#acBadges").innerHTML=`<div class="badges">${BADGES.map(b=>{const on=S.badges.includes(b[0]);return `<div class="bdg${on?" on":""}" title="${esc(b[2])}"><span class="bdg-i">${on?"★":"☆"}</span><b>${esc(b[1])}</b><span>${esc(b[2])}</span></div>`}).join("")}</div>`;
  renderPath();renderModes();
}
$("#acName").value=S.name;
$("#acName").addEventListener("input",e=>{S.name=e.target.value.slice(0,40);save();renderHero()});

/* ---------- modes ---------- */
const MODES=[
 ["daily","Today's challenge","One log question a day. Keeps your streak alive.","+30 XP"],
 ["detective","Log Detective","Read a real-looking log line and answer what it shows.","+10–15 XP"],
 ["spot","Spot the Attacker","Five log lines. One is malicious. Find it.","+20 XP"],
 ["cases","Case Files","Seven investigations. Find the answers in the Log Lab and close the case.","+25 XP each"],
 ["sprint","Event ID Sprint","60 seconds. How many Windows Event IDs do you know?","+5 XP each"],
 ["order","Rebuild the Attack","Put the attacker's steps back in the right order.","+5 XP per step"],
 ["cards","Field Flashcards","Flip cards to learn what every log field means.","+2 XP each"],
 ["write","Write a Case Study","Turn a Log Lab scenario into a report and get it graded.","+60 XP"]
];
let mode="daily";
function renderModes(){
  $("#acModes").innerHTML=MODES.map(m=>{const done=m[0]==="daily"&&S.dailyDone===today();return `<button class="acm${m[0]===mode?" on":""}" data-m="${m[0]}"><span class="acm-x mono">${done?"Done today ✓":m[3]}</span><b>${esc(m[1])}</b><span>${esc(m[2])}</span></button>`}).join("");
  $$("#acModes .acm").forEach(b=>b.onclick=()=>{mode=b.dataset.m;renderModes();play();$("#acGame").scrollIntoView({behavior:"smooth",block:"start"})});
}
function play(){clearInterval(sprintT);({daily,detective,spot,cases,sprint,order,cards,write})[mode]()}

/* ---------- log rendering ---------- */
function logBox(l,sc){
  if(sc&&sc.os==="Windows"||l.f&&!l.raw){
    const keys=(l.key&&l.key.length?l.key:Object.keys(l.f)).slice(0,5);
    const extra=["Image","CommandLine","ParentImage","TargetUserName","IpAddress"].filter(k=>l.f[k]&&!keys.includes(k)).slice(0,Math.max(0,5-keys.length));
    return `<div class="lgx"><div class="lgx-h">${`<span class="lsrc win">${esc(l.src)}</span><span class="mono dim">Event ${l.eid}</span>`}</div><div class="lgx-b mono">${[...keys,...extra].filter(k=>l.f[k]!==undefined).map(k=>`<div><span class="k">${esc(k)}</span><span class="v">${esc(l.f[k])}</span></div>`).join("")}</div></div>`;
  }
  return `<div class="lgx"><div class="lgx-h"><span class="lsrc lin">${esc(l.src)}</span></div><pre class="lgx-r mono">${esc(l.raw)}</pre></div>`;
}

/* ---------- question generator ---------- */
function makeQ(item){
  const {sc,l}=item,o=Object.fromEntries(l.pairs);
  const qs=[];
  qs.push({k:"verdict",q:"How should this line be classified?",o:["Malicious","Suspicious","Context"],ans:["crit","sus","info"].indexOf(l.m)});
  const techs=shuffle([...new Set(ALL.map(x=>x.l.tech))].filter(t=>t!==l.tech)).slice(0,3);
  const to=shuffle([l.tech,...techs]);qs.push({k:"tech",q:"Which MITRE ATT&CK technique fits this line best?",o:to.map(t=>`${t} ${techName(t)}`.trim()),ans:to.indexOf(l.tech)});
  const al=shuffle(A.filter(a=>a.n!==l.al)).slice(0,3).map(a=>a.n),ao=shuffle([l.al,...al]);qs.push({k:"guide",q:"Which hunt guide should you open for this line?",o:ao,ans:ao.indexOf(l.al)});
  const ip=(o.IpAddress||o.rhost||o.client_ip||o.DestinationIp||o.laddr||"").replace(/^::ffff:/,"");
  if(ip&&ip!=="-"&&ip!=="127.0.0.1")qs.push({k:"text",q:o.DestinationIp||o.laddr?"Which remote IP address does this line show?":"Which source IP address does this line show?",a:[ip]});
  const acct=o.TargetUserName&&o.TargetUserName!=="-"?o.TargetUserName.split("@")[0]:(o.sudo_user||o.user);
  if(acct&&!/^(invalid|-)$/.test(acct))qs.push({k:"text",q:"Which account is this line about?",a:[acct]});
  const proc=o.Image||o.NewProcessName||o.SourceImage||o.exe;
  if(proc)qs.push({k:"text",q:"Which process (file name) performed this action?",a:[proc.split(/[\\/]/).pop(),proc]});
  if(l.eid)qs.push({k:"text",q:"What is the Event ID of this record?",a:[String(l.eid)]});
  const lt=o.LogonType;if(lt)qs.push({k:"choice",q:`LogonType ${lt} means…`,...(()=>{const m={2:"Interactive (at the keyboard)",3:"Network (share, service, remote tool)",9:"New credentials (runas /netonly, pass-the-hash)",10:"Remote interactive (RDP)"};const c=m[lt]||"Other";const op=shuffle(Object.values(m));return {o:op,ans:op.indexOf(c)}})()});
  return pick(qs);
}
function askUI(target,item,q,{xp=10,onDone,label="Log Detective"}={}){
  let hinted=false;
  target.innerHTML=`<div class="acg-h"><span class="eyebrow">${esc(label)}</span><span class="mono dim small">${esc(item.sc.title)} · ${esc(item.l.host)}</span></div>
   ${logBox(item.l,item.sc)}
   <h3 class="acq">${esc(q.q)}</h3>
   ${q.o?`<div class="opts">${q.o.map((x,i)=>`<button class="opt" data-i="${i}"><span class="mono">${"ABCD"[i]}</span>${esc(x)}</button>`).join("")}</div>`:`<form class="ans-f" id="acForm"><input class="field" id="acAns" autocomplete="off" spellcheck="false" placeholder="Type your answer"><button class="btn">Check</button></form>`}
   <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="acHint">Hint (−5 XP)</button><button class="btn ghost sm" id="acSkip">Skip</button></div>
   <div id="acFb"></div>`;
  const finish=(ok,given)=>{
    result(ok);
    const right=q.o?q.o[q.ans]:q.a[0];
    $("#acFb",target)||0;
    target.querySelector("#acFb").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b>${ok?"Correct":"Not quite"}</b><span>${ok?"":`Answer: <code class="inline">${esc(right)}</code>. `}${esc(item.l.why)}</span>
      <div class="row" style="margin-top:8px"><button class="btn sm" id="acNext">Next →</button><button class="btn ghost sm" id="acOpen">Open this line in the Log Lab</button>${byName(item.l.al)?`<button class="btn ghost sm" id="acGuide">Hunt guide</button>`:""}</div></div>`;
    target.querySelectorAll(".opt").forEach(b=>{b.disabled=true;const i=+b.dataset.i;if(i===q.ans)b.classList.add("right");else if(String(i)===String(given))b.classList.add("wrong")});
    const f=target.querySelector("#acForm");if(f)f.querySelectorAll("input,button").forEach(x=>x.disabled=true);
    target.querySelector("#acHint").disabled=target.querySelector("#acSkip").disabled=true;
    target.querySelector("#acNext").onclick=()=>onDone?onDone():play();
    target.querySelector("#acOpen").onclick=()=>{go("logs");window.openScen(item.sc.id,false,item.i)};
    const g=target.querySelector("#acGuide");if(g)g.onclick=()=>openAlert(byName(item.l.al));
    if(ok)award(Math.max(2,xp-(hinted?5:0)),label);else{save();renderHero()}
    target.querySelector("#acNext").focus({preventScroll:true});
    return ok;
  };
  target._finish=finish;
  target.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const ok=+b.dataset.i===q.ans;finish(ok,b.dataset.i);target._after&&target._after(ok)});
  const f=target.querySelector("#acForm");
  if(f){f.onsubmit=e=>{e.preventDefault();const v=norm($("#acAns").value);if(!v)return;const ok=q.a.some(a=>norm(a)===v||norm(a).split(/[\\/]/).pop()===v);finish(ok);target._after&&target._after(ok)};setTimeout(()=>$("#acAns")&&$("#acAns").focus({preventScroll:true}),50)}
  target.querySelector("#acHint").onclick=e=>{hinted=true;e.target.disabled=true;const keys=(item.l.key||[]).join(", ");target.querySelector("#acFb").innerHTML=`<div class="fb hint"><b>Hint</b><span>${q.hint?esc(q.hint):`Look at ${keys?`the ${esc(keys)} field${(item.l.key||[]).length>1?"s":""}`:"the highlighted fields"}. ${esc(FIELD_HELP[(item.l.key||[])[0]]||"")}`}</span></div>`};
  target.querySelector("#acSkip").onclick=()=>onDone?onDone(true):play();
}

/* ---------- games ---------- */
function daily(){
  const d=today(),seed=[...d].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
  const item=ALL[seed%ALL.length];
  const saved=Math.random;let x=seed;Math.random=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648};const q=makeQ(item);Math.random=saved;
  const g=$("#acGame");
  if(S.dailyDone===d){g.innerHTML=`<div class="acg-h"><span class="eyebrow">Today's challenge</span></div><div class="fb ok"><b>Done for today</b><span>Come back tomorrow to keep your ${S.streak}-day streak. Meanwhile, try Log Detective or a Case File.</span><div class="row" style="margin-top:8px"><button class="btn sm" data-m="detective">Play Log Detective</button><button class="btn ghost sm" data-m="cases">Open Case Files</button></div></div>`;g.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;renderModes();play()});return}
  askUI(g,item,q,{xp:30,label:"Today's challenge",onDone:()=>{mode="detective";renderModes();play()}});
  g._after=()=>{S.dailyDone=d;S.dailies++;checkBadges();save();renderModes()};
}
function detective(){
  const g=$("#acGame"),item=pick(ALL),q=makeQ(item);
  askUI(g,item,q,{xp:q.k==="text"?15:10});g._after=ok=>{if(ok){S.det++;checkBadges();save()}};
}
function spot(){
  const g=$("#acGame"),bad=pick(ALL.filter(x=>x.l.m==="crit")),os=bad.sc.os;
  const decoys=shuffle(BENIGN[os]).slice(0,4).map(b=>({sc:{os,title:"Normal activity"},l:b,benign:true}));
  const rows=shuffle([bad,...decoys]);
  g.innerHTML=`<div class="acg-h"><span class="eyebrow">Spot the Attacker</span><span class="mono dim small">${os} · 5 lines · 1 malicious</span></div>
   <h3 class="acq">One of these ${os} log lines is part of an attack. Which one?</h3>
   <div class="spot">${rows.map((r,i)=>`<button class="spot-i" data-i="${i}"><span class="spot-n mono">${i+1}</span>${logBox(r.l,r.sc)}</button>`).join("")}</div><div id="acFb"></div>`;
  g.querySelectorAll(".spot-i").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i,ok=!rows[i].benign;result(ok);
    g.querySelectorAll(".spot-i").forEach((x,j)=>{x.disabled=true;x.classList.add(rows[j].benign?"benign":"evil");x.insertAdjacentHTML("beforeend",`<span class="spot-why">${rows[j].benign?"Normal: ":"Malicious: "}${esc(rows[j].benign?rows[j].l.note:rows[j].l.why)}</span>`)});
    $("#acFb").innerHTML=`<div class="fb ${ok?"ok":"no"}"><b>${ok?"Found it":"That one was normal"}</b><span>The attack line comes from “${esc(bad.sc.title)}”. Read why each line is normal or malicious above.</span><div class="row" style="margin-top:8px"><button class="btn sm" id="acNext">Next round →</button></div></div>`;
    $("#acNext").onclick=spot;
    if(ok){S.spot++;award(20,"Spot the Attacker")}else{save();renderHero()}
  });
}
let caseId=null;
function cases(){
  const g=$("#acGame");
  const card=id=>{const sc=LOG_SCEN.find(s=>s.id===id),c=CASES[id],got=c.qs.filter((q,i)=>(S.cases[id]||{})[i]).length,closed=S.closed[id];
    return `<button class="case${closed?" closed":""}" data-id="${id}"><span class="mono dim small">${c.code} · ${sc.os}</span><b>${esc(c.tag)}</b><span class="muted small">${esc(sc.title)}</span><span class="case-p"><i style="width:${got/c.qs.length*100}%"></i></span><span class="mono small">${got}/${c.qs.length} answered</span>${closed?`<span class="stamp">Case closed</span>`:""}</button>`};
  if(!caseId){g.innerHTML=`<div class="acg-h"><span class="eyebrow">Case Files</span><span class="muted small">Open the case's logs in the Log Lab, find the evidence, answer.</span></div><div class="cases">${Object.keys(CASES).map(card).join("")}</div>`;
    g.querySelectorAll(".case").forEach(b=>b.onclick=()=>{caseId=b.dataset.id;cases()});return}
  const sc=LOG_SCEN.find(s=>s.id===caseId),c=CASES[caseId];S.cases[caseId]=S.cases[caseId]||{};
  g.innerHTML=`<div class="acg-h"><button class="btn ghost sm" id="acBack">← All cases</button><span class="mono dim small">${c.code}</span></div>
   <div class="casehead"><div><span class="eyebrow">${esc(c.tag)}</span><h3 class="acq" style="margin-top:4px">${esc(sc.title)}</h3><p class="muted" style="margin:0">${esc(sc.brief)}</p></div><button class="btn" id="acLogs">Open the evidence in Log Lab →</button></div>
   <ol class="cq">${c.qs.map((q,i)=>{const done=S.cases[caseId][i];return `<li class="${done?"done":""}"><b>${esc(q.q)}</b>${done?`<span class="fb ok mini"><b>Solved</b><span>${esc(q.o?q.o[q.ans]:q.a[0])}</span></span>`:q.o?`<div class="opts sm">${q.o.map((x,j)=>`<button class="opt" data-q="${i}" data-i="${j}"><span class="mono">${"ABCD"[j]}</span>${esc(x)}</button>`).join("")}</div>`:`<form class="ans-f" data-q="${i}"><input class="field" id="cq${i}" autocomplete="off" spellcheck="false" placeholder="Answer"><button class="btn sm">Check</button></form>`}
     ${done?"":`<div class="row"><button class="linkbtn small" data-h="${i}">Hint</button><button class="linkbtn small" data-l="${q.l}">Show me the log line →</button></div><div class="cq-fb" id="cqf${i}"></div>`}</li>`}).join("")}</ol>
   ${S.closed[caseId]?`<div class="fb ok"><b>Case closed</b><span>${esc(sc.story)}</span></div>`:""}`;
  $("#acBack").onclick=()=>{caseId=null;cases()};
  $("#acLogs").onclick=()=>{go("logs");window.openScen(caseId,false)};
  const solve=(i,ok)=>{result(ok);if(ok){S.cases[caseId][i]=true;const all=c.qs.every((q,j)=>S.cases[caseId][j]);if(all&&!S.closed[caseId]){S.closed[caseId]=true;award(25+50,"Case closed")}else award(25,"Case File");cases()}else{$("#cqf"+i).innerHTML=`<span class="fb no mini"><b>Not yet</b><span>Check the log again. Use the hint if you're stuck.</span></span>`;save();renderHero()}};
  g.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const q=c.qs[+b.dataset.q];solve(+b.dataset.q,+b.dataset.i===q.ans)});
  g.querySelectorAll("form.ans-f").forEach(f=>f.onsubmit=e=>{e.preventDefault();const i=+f.dataset.q,v=norm(f.querySelector("input").value);if(!v)return;solve(i,c.qs[i].a.some(a=>norm(a)===v))});
  g.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{$("#cqf"+b.dataset.h).innerHTML=`<span class="fb hint mini"><b>Hint</b><span>${esc(c.qs[+b.dataset.h].hint)}</span></span>`});
  g.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{go("logs");window.openScen(caseId,false,+b.dataset.l)});
}
let sprintT=null;
function sprint(){
  const g=$("#acGame");let left=60,score=0,qn=0;
  g.innerHTML=`<div class="acg-h"><span class="eyebrow">Event ID Sprint</span><span class="mono dim small">Best: ${S.sprintBest}</span></div>
   <div class="sprint-start"><p class="muted" style="margin:0">60 seconds. Each card shows an Event ID or a description. Pick the match. Best so far: <b>${S.sprintBest}</b>.</p><button class="btn" id="acGo">Start sprint</button></div>`;
  $("#acGo").onclick=()=>{
    const next=()=>{
      qn++;const e=pick(EVENTS),rev=Math.random()<.4;const others=shuffle(EVENTS.filter(x=>x[2]!==e[2])).slice(0,3);
      const op=shuffle([e,...others]);
      $("#spQ").innerHTML=rev?`<span class="eyebrow">Which Event ID?</span><b class="sp-big">${esc(e[2])}</b><span class="muted small">${esc(e[1])} log</span>`:`<span class="eyebrow">What is…</span><b class="sp-big mono">${e[0]}</b><span class="muted small">${esc(e[1])} log</span>`;
      $("#spO").innerHTML=op.map((x,i)=>`<button class="opt" data-ok="${x===e}"><span class="mono">${"ABCD"[i]}</span>${rev?`<b class="mono">${x[0]}</b>`:esc(x[2])}</button>`).join("");
      $$("#spO .opt").forEach(b=>b.onclick=()=>{const ok=b.dataset.ok==="true";result(ok);b.classList.add(ok?"right":"wrong");if(ok){score++;$("#spS").textContent=score}else{const r=$("#spO .opt[data-ok='true']");r&&r.classList.add("right")}setTimeout(next,ok?180:650)});
    };
    g.innerHTML=`<div class="acg-h"><span class="eyebrow">Event ID Sprint</span><span class="sp-meta mono"><span>Score <b id="spS">0</b></span><span>Time <b id="spT">60</b>s</span></span></div><div class="sp-bar"><i id="spB"></i></div><div class="sp-q" id="spQ"></div><div class="opts" id="spO"></div>`;
    next();
    sprintT=setInterval(()=>{left--;$("#spT").textContent=left;$("#spB").style.width=(left/60*100)+"%";if(left<=0){clearInterval(sprintT);
      const best=score>S.sprintBest;if(best)S.sprintBest=score;
      g.innerHTML=`<div class="acg-h"><span class="eyebrow">Event ID Sprint</span></div><div class="fb ${score>=10?"ok":"hint"}"><b>${score} correct${best?" · new best":""}</b><span>${score>=15?"Excellent recall.":score>=8?"Solid. Review the Event ID Reference to go faster.":"Spend ten minutes on the Event ID Reference, then try again."}</span><div class="row" style="margin-top:8px"><button class="btn sm" id="acAgain">Run again</button><button class="btn ghost sm" data-go="events">Event ID Reference</button></div></div>`;
      $("#acAgain").onclick=sprint;if(score)award(score*5,"Event ID Sprint");else{save();renderHero()}}},1000);
  };
}
function order(){
  const g=$("#acGame"),sc=pick(LOG_SCEN);
  let steps=sc.lines.filter(l=>l.m!=="info");if(steps.length>6)steps=steps.filter((l,i)=>i%Math.ceil(steps.length/6)===0).slice(0,6);
  const sh=shuffle(steps.map((l,i)=>({l,i})));let seq=[];
  const draw=()=>{
    g.innerHTML=`<div class="acg-h"><span class="eyebrow">Rebuild the Attack</span><span class="mono dim small">${esc(sc.title)}</span></div>
     <h3 class="acq">Click the steps in the order the attacker did them.</h3>
     <div class="two"><div><div class="dg-cap">Shuffled evidence</div><div class="ord">${sh.map((x,k)=>`<button class="ord-i" data-k="${k}" ${seq.includes(k)?"disabled":""}>${srcTag(x.l)}<span>${esc(x.l.s)}</span></button>`).join("")}</div></div>
     <div><div class="dg-cap">Your timeline</div><ol class="ord-seq">${seq.map(k=>`<li>${srcTag(sh[k].l)}<span>${esc(sh[k].l.s)}</span></li>`).join("")||'<li class="dim">Click a step on the left</li>'}</ol>
     <div class="row" style="margin-top:8px"><button class="btn ghost sm" id="acUndo" ${seq.length?"":"disabled"}>Undo</button><button class="btn ghost sm" id="acNew">New attack</button></div></div></div><div id="acFb"></div>`;
    g.querySelectorAll(".ord-i").forEach(b=>b.onclick=()=>{seq.push(+b.dataset.k);if(seq.length===sh.length)grade();else draw()});
    $("#acUndo").onclick=()=>{seq.pop();draw()};$("#acNew").onclick=order;
  };
  const srcTag=l=>`<span class="lsrc ${sc.os==="Linux"?"lin":"win"}">${esc(l.src)}${l.eid?" "+l.eid:""}</span>`;
  const grade=()=>{
    draw();const right=seq.filter((k,pos)=>sh[k].i===pos).length,perfect=right===sh.length;result(perfect);
    $$(".ord-seq li").forEach((li,pos)=>li.classList.add(sh[seq[pos]].i===pos?"ok":"no"));
    $("#acFb").innerHTML=`<div class="fb ${perfect?"ok":"hint"}"><b>${right}/${sh.length} in the right place</b><span>The real order:</span>${DG.stepper(steps.map(l=>({k:l.t.slice(0,8),t:l.s,tone:l.m==="crit"?"crit":"high"})))}<div class="row" style="margin-top:8px"><button class="btn sm" id="acNext">Another attack →</button></div></div>`;
    $("#acNext").onclick=order;g.querySelectorAll(".ord-i").forEach(b=>b.disabled=true);
    if(perfect)S.perfectOrder++;
    if(right)award(right*5+(perfect?20:0),"Rebuild the Attack");else{save();renderHero()}
  };
  draw();
}
let cardI=0,cardFlip=false;
function cards(){
  const g=$("#acGame"),keys=Object.keys(FIELD_HELP),todo=keys.filter(k=>!S.known.includes(k));
  const list=todo.length?todo:keys;cardI=cardI%list.length;const k=list[cardI];
  g.innerHTML=`<div class="acg-h"><span class="eyebrow">Field Flashcards</span><span class="mono dim small">${S.known.length}/${keys.length} known</span></div>
   <div class="case-p" style="margin-bottom:14px"><i style="width:${S.known.length/keys.length*100}%"></i></div>
   <button class="flash${cardFlip?" flip":""}" id="acCard" aria-label="Flip card"><span class="fc-f"><small class="eyebrow">What does this field mean?</small><b class="mono">${esc(k)}</b><span class="dim small">Tap to flip</span></span><span class="fc-b"><b class="mono">${esc(k)}</b><span>${esc(FIELD_HELP[k])}</span>${XMAP[k]?`<small class="mono">XSIAM: ${esc(XMAP[k])}</small>`:""}</span></button>
   <div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" id="acAgain2">Show again later</button><button class="btn" id="acKnew">I knew it</button></div>
   ${todo.length?"":'<p class="muted small" style="text-align:center">All cards known. You are reviewing.</p>'}`;
  $("#acCard").onclick=()=>{cardFlip=!cardFlip;$("#acCard").classList.toggle("flip",cardFlip)};
  $("#acAgain2").onclick=()=>{cardI++;cardFlip=false;cards()};
  $("#acKnew").onclick=()=>{cardFlip=false;if(!S.known.includes(k)){S.known.push(k);award(2,"Flashcard")}else cardI++;cards()};
}
function write(){
  const g=$("#acGame");
  g.innerHTML=`<div class="acg-h"><span class="eyebrow">Write a Case Study</span></div>
   <p style="margin:0 0 12px">Pick a Log Lab scenario. The Report Builder loads its alerts, hosts, timeline and indicators, switches to the intern case-study template and grades your report live. Reach 90% to earn the Report writer badge.</p>
   <div class="cases">${LOG_SCEN.map(s=>`<button class="case" data-id="${s.id}"><span class="mono dim small">${s.os}</span><b>${esc(s.title)}</b><span class="muted small">${esc(s.host)}</span></button>`).join("")}</div>`;
  g.querySelectorAll(".case").forEach(b=>b.onclick=()=>{window.loadReportScenario(b.dataset.id,"intern");go("report")});
}

/* ---------- 30-day path ---------- */
function taskDone(t){return !!(t[3]?t[3](S):S.path[t[0]])}
function renderPath(){
  const all=PATH.flatMap(w=>w.tasks),done=all.filter(taskDone).length;
  $("#acPathP").textContent=`${done}/${all.length} tasks`;
  $("#acPath").innerHTML=`<div class="path">${PATH.map(w=>{const d=w.tasks.filter(taskDone).length;return `<div class="pw"><div class="pw-h"><span class="mono">${w.w}</span><b>${esc(w.t)}</b><span class="case-p"><i style="width:${d/w.tasks.length*100}%"></i></span></div>
   ${w.tasks.map(t=>{const ok=taskDone(t);return `<div class="pt${ok?" ok":""}"><label><input type="checkbox" data-t="${t[0]}" ${ok?"checked":""} ${t[3]?"disabled":""}><span>${esc(t[1])}${t[3]?' <em class="dim small">(auto)</em>':""}</span></label><button class="linkbtn small" data-go="${t[2]}">Open →</button></div>`}).join("")}</div>`}).join("")}</div>`;
  $$("#acPath input[data-t]").forEach(c=>c.onchange=()=>{S.path[c.dataset.t]=c.checked;if(c.checked)award(10,"Path task");else{save();renderPath()}});
}

/* ---------- init ---------- */
$("#acReset").onclick=()=>{const b=$("#acReset");if(b.dataset.sure){Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,{name:"",xp:0,correct:0,total:0,det:0,spot:0,sprintBest:0,perfectOrder:0,report90:0,dailies:0,streak:0,lastDay:"",dailyDone:"",known:[],cases:{},closed:{},path:{},pathDone:0,badges:[]});save();$("#acName").value="";delete b.dataset.sure;b.textContent="Reset progress";renderHero();play()}else{b.dataset.sure=1;b.textContent="Tap again to reset";setTimeout(()=>{delete b.dataset.sure;b.textContent="Reset progress"},3000)}};
renderHero();play();
PAL.push({k:"Academy",t:"Intern Academy",run:()=>go("academy")});
MODES.forEach(m=>PAL.push({k:"Academy",t:m[1],run:()=>{mode=m[0];go("academy");renderModes();play()}}));
}
