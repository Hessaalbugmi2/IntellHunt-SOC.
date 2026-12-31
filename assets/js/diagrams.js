/* IntelHunt — diagram engine
   Mind maps, flows, steppers, chevron kill chains, funnels, trees, timelines, graphs, waterfalls.
   All diagrams are HTML/SVG built from theme tokens so they stay readable and responsive. */

const DG={};
const _e=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ARROW='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* Mind map: core in the middle, branches left and right, curved connectors drawn after layout */
DG.mindmap=(center,items,o={})=>{
  const Lc=[],Rc=[];const half=Math.ceil(items.length/2);items.forEach((it,i)=>(o.num?(i<half?Rc:Lc):(i%2?Lc:Rc)).push([it,i]));
  const box=([it,i])=>`<div class="mm-n${it.go?" clk":""}" ${it.go?`data-go="${_e(it.go)}" tabindex="0" role="button"`:""}>${o.num?`<span class="mm-num">${i+1}</span>`:`<span class="mm-dot"></span>`}<div><b>${_e(it.t)}</b>${it.s?`<span>${_e(it.s)}</span>`:""}</div></div>`;
  return `<div class="mm" data-mm><svg class="mm-lines" aria-hidden="true"></svg><div class="mm-col mm-l">${Lc.map(box).join("")}</div><div class="mm-c"><div class="mm-core">${o.kicker?`<small>${_e(o.kicker)}</small>`:""}<b>${_e(center)}</b>${o.sub?`<span>${_e(o.sub)}</span>`:""}</div></div><div class="mm-col mm-r">${Rc.map(box).join("")}</div></div>`;
};
DG.drawMM=mm=>{
  const svg=mm.querySelector(".mm-lines"),r=mm.getBoundingClientRect();
  if(!r.width||innerWidth<760){svg.innerHTML="";return}
  const c=mm.querySelector(".mm-core").getBoundingClientRect();
  svg.setAttribute("viewBox",`0 0 ${r.width} ${r.height}`);
  const cy=c.top+c.height/2-r.top;
  svg.innerHTML=[...mm.querySelectorAll(".mm-n")].map(n=>{
    const b=n.getBoundingClientRect(),left=b.right<=c.left+2;
    const x1=(left?c.left:c.right)-r.left,x2=(left?b.right:b.left)-r.left,y2=b.top+b.height/2-r.top,dx=(x2-x1)*.55;
    return `<path d="M${x1},${cy} C${x1+dx},${cy} ${x2-dx},${y2} ${x2},${y2}"/><circle cx="${x2}" cy="${y2}" r="3.2"/>`}).join("")+`<circle cx="${c.left-r.left}" cy="${cy}" r="3.2"/><circle cx="${c.right-r.left}" cy="${cy}" r="3.2"/>`;
};

/* Horizontal flow with arrows; stacks vertically on narrow screens */
DG.flow=(steps,o={})=>`<div class="fl${o.compact?" fl-c":""}">${steps.map((s,i)=>`${i?`<div class="fl-a">${ARROW}</div>`:""}<div class="fl-n ${s.tone||""}${s.go?" clk":""}" ${s.go?`data-go="${_e(s.go)}" tabindex="0" role="button"`:""}>${o.num?`<span class="fl-num">${i+1}</span>`:""}${s.k?`<small>${_e(s.k)}</small>`:""}<b>${_e(s.t)}</b>${s.s?`<span>${_e(s.s)}</span>`:""}${s.list?`<ul>${s.list.map(x=>`<li>${_e(x)}</li>`).join("")}</ul>`:""}</div>`).join("")}</div>`;

/* Vertical stepper with connecting rail */
DG.stepper=(steps,o={})=>`<ol class="vt">${steps.map((s,i)=>`<li class="${s.tone||""}"><span class="vt-dot">${o.icons&&s.ic?s.ic:i+1}</span><div class="vt-b">${s.k?`<small>${_e(s.k)}</small>`:""}<b>${_e(s.t)}</b>${s.s?`<span>${_e(s.s)}</span>`:""}${s.chips?`<div class="vt-chips">${s.chips.map(c=>`<button class="chip" data-go="${_e(c[1])}">${_e(c[0])} →</button>`).join("")}</div>`:""}</div></li>`).join("")}</ol>`;

/* Kill-chain chevrons */
const TSHORT={"Initial Access":"Initial Access","Execution":"Execution","Persistence":"Persistence","Privilege Escalation":"Priv. Escalation","Defense Evasion":"Defense Evasion","Credential Access":"Credential Access","Discovery":"Discovery","Lateral Movement":"Lateral Movement","Collection":"Collection","Command and Control":"Command & Control","Exfiltration":"Exfiltration","Impact":"Impact"};
DG.chevrons=(state)=>`<div class="cvw"><div class="cvs">${TACTICS.map((t,i)=>{const st=state(t,i)||{};return `<button class="cv ${st.cls||""}" data-ta="${t[0]}" title="${_e(t[1])}${st.title?" · "+_e(st.title):""}"><span>${_e(TSHORT[t[1]]||t[1])}</span>${st.badge!=null?`<b>${st.badge}</b>`:""}</button>`}).join("")}</div></div>`;

/* Funnel: bars that narrow toward the outcome */
DG.funnel=(rows)=>`<div class="fn">${rows.map((r,i)=>`<div class="fn-r" style="--w:${r.w}%"><div class="fn-bar${i===rows.length-1?" last":""}"><b>${_e(r.t)}</b>${r.v?`<span class="mono">${_e(r.v)}</span>`:""}</div>${r.s?`<span class="fn-s">${_e(r.s)}</span>`:""}</div>`).join("")}</div>`;

/* Process tree */
DG.tree=(node)=>{
  const rec=n=>`<li><div class="tr-n ${n.tone||""}"><span class="tr-k">${_e(n.k||"")}</span><b>${_e(n.t)}</b>${n.s?`<span>${_e(n.s)}</span>`:""}${n.tag?`<em>${_e(n.tag)}</em>`:""}</div>${n.c?`<ul>${n.c.map(rec).join("")}</ul>`:""}</li>`;
  return `<ul class="tr">${rec(node)}</ul>`;
};

/* Event timeline with alternating labels */
DG.timeline=(events,o={})=>`<div class="tl2"><div class="tl2-axis"></div>${events.map((e,i)=>`<div class="tl2-e ${i%2?"dn":"up"} ${e.tone||""}" style="--x:${e.x}%"><span class="tl2-dot"></span><div class="tl2-c"><small class="mono">${_e(e.at)}</small><b>${_e(e.t)}</b></div></div>`).join("")}${o.labels?`<div class="tl2-lbl"><span>${_e(o.labels[0])}</span><span>${_e(o.labels[1])}</span></div>`:""}</div>`;

/* Hub-and-ring entity graph (SVG, scales to width) */
DG.graph=(hub,nodes,edges)=>{
  const W=900,H=440,nw=210,nh=78;
  const pos=Object.fromEntries(nodes.map(n=>[n.id,n]));
  const line=(a,b,cls)=>`<line class="${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  const wrap=(t,m)=>{const w=t.split(" ");const ls=[];let l="";w.forEach(x=>{if((l+" "+x).trim().length>m){ls.push(l);l=x}else l=(l+" "+x).trim()});if(l)ls.push(l);return ls.slice(0,2)};
  return `<div class="gr"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${_e(hub)} pivot map">
   ${nodes.map(n=>line({x:W/2,y:H/2},n,"gr-hub")).join("")}
   ${edges.map(([a,b])=>line(pos[a],pos[b],"gr-e")).join("")}
   <g class="gr-core"><rect x="${W/2-80}" y="${H/2-30}" width="160" height="60" rx="30"/><text x="${W/2}" y="${H/2+6}" text-anchor="middle">${_e(hub)}</text></g>
   ${nodes.map(n=>`<g class="gr-n" ${n.go?`data-go="${_e(n.go)}"`:""}><title>${_e(n.learn||"")}</title><rect x="${n.x-nw/2}" y="${n.y-nh/2}" width="${nw}" height="${nh}" rx="12"/><text class="gr-t" x="${n.x}" y="${n.y-14}" text-anchor="middle">${_e(n.t)}</text>${wrap(n.s,32).map((l,i)=>`<text class="gr-s" x="${n.x}" y="${n.y+6+i*15}" text-anchor="middle">${_e(l)}</text>`).join("")}</g>`).join("")}
  </svg></div>`;
};

/* Waterfall of score contributions */
DG.waterfall=(rows,o={})=>{
  let acc=0;
  const html=rows.map((r,i)=>{
    const cl=v=>Math.max(0,Math.min(100,v));
    const from=i===0?0:cl(acc); acc=i===0?r.v:acc+r.v; const to=cl(acc);
    const l=Math.min(from,to),w=Math.max(1.5,Math.abs(to-from));
    const cls=i===0?"base":r.v>=0?"pos":"neg";
    return `<div class="wf-r"><span class="wf-l">${_e(r.t)}</span><span class="wf-t"><i class="${cls}" style="left:${l}%;width:${w}%"></i></span><span class="wf-v mono ${cls}">${i===0?r.v:(r.v>0?"+":"")+r.v}</span></div>`}).join("");
  return `<div class="wf">${html}<div class="wf-r total"><span class="wf-l">Final score</span><span class="wf-t"><i class="tot" style="left:0;width:${Math.max(0,Math.min(100,acc))}%"></i></span><span class="wf-v mono">${Math.max(0,Math.min(100,acc))}</span></div></div>`;
};

/* Ring of stages (clickable) */
DG.ring=(center,steps)=>{
  const n=steps.length;
  return `<div class="ring"><svg class="ring-svg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="36"/>${steps.map((s,i)=>{const a=(i+.5)/n*2*Math.PI-Math.PI/2;const x=50+36*Math.cos(a),y=50+36*Math.sin(a);return `<path d="M${x},${y} l${2*Math.sin(a)-1.2*Math.cos(a)},${-2*Math.cos(a)-1.2*Math.sin(a)} M${x},${y} l${2*Math.sin(a)+1.2*Math.cos(a)},${-2*Math.cos(a)+1.2*Math.sin(a)}"/>`}).join("")}</svg>
  <div class="ring-c"><small>Your shift</small><b>${_e(center)}</b></div>
  ${steps.map((s,i)=>{const a=i/n*2*Math.PI-Math.PI/2;return `<button class="ring-n" data-go="${_e(s.go)}" style="left:${50+36*Math.cos(a)}%;top:${50+36*Math.sin(a)}%"><span class="mono">${i+1}</span><b>${_e(s.t)}</b><small>${_e(s.s)}</small></button>`}).join("")}</div>`;
};

/* Layered architecture */
DG.layers=(layers)=>`<div class="ly">${layers.map((l,i)=>`${i?`<div class="ly-a">${ARROW}</div>`:""}<div class="ly-r ${l.tone||""}"><div class="ly-h"><small class="mono">${String(i+1).padStart(2,"0")}</small><b>${_e(l.t)}</b><span>${_e(l.s)}</span></div><div class="ly-chips">${l.chips.map(c=>`<button class="ly-c${c[1]?" clk":""}" ${c[1]?`data-x="${_e(c[1])}"`:""}>${_e(c[0])}</button>`).join("")}</div></div>`).join("")}</div>`;

/* Horizontal bars */
DG.bars=(rows,max)=>`<div class="hb">${rows.map(r=>`<div class="hb-r"><span>${_e(r.t)}</span><span class="hb-t"><i style="width:${r.v/max*100}%;background:${r.c||"var(--gold)"}"></i></span><span class="mono">${r.v}</span></div>`).join("")}</div>`;

/* Wiring: connectors + click navigation */
DG.redraw=(root=document)=>root.querySelectorAll("[data-mm]").forEach(DG.drawMM);
let _rt;addEventListener("resize",()=>{clearTimeout(_rt);_rt=setTimeout(()=>DG.redraw(),80)});
document.addEventListener("click",e=>{
  const g=e.target.closest("[data-go]");if(g&&!g.closest(".sugg")&&typeof window.dgGo==="function"){window.dgGo(g.dataset.go)}
  const x=e.target.closest("[data-x]");if(x&&x.classList.contains("ly-c")&&typeof openX==="function")openX(x.dataset.x);
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"){const g=e.target.closest&&e.target.closest("[data-go][tabindex]");if(g&&typeof window.dgGo==="function")window.dgGo(g.dataset.go)}});
