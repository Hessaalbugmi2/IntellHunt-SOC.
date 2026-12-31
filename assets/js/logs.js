/* IntelHunt — Log Lab (sample attack logs) and Log Parser
   © Hessa Albaqami. All rights reserved. */
{
/* ---------------- helpers ---------------- */
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\\\$&");
const qEsc=s=>String(s).replace(/\\/g,"\\\\").replace(/"/g,'\\"');
const base=p=>String(p||"").split(/[\\/]/).pop();
const xmlEsc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const xmlUn=s=>String(s).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&");
const fmtN=n=>n.toLocaleString("en-US");
const LINUX_KEYS=new Set(["rhost","user","result","method","invalid_user","sudo_user","run_as","command","cron_user","auid","uid","comm","exe","key","cmdline","name","nametype","syscall","laddr","lport","client_ip","path","query_decoded","status","user_agent","UID","program","message"]);

const VALUE_NOTE=(k,v)=>{
  v=String(v).trim().toLowerCase();
  if(k==="LogonType")return({2:"Interactive (at the keyboard)",3:"Network (share, service, remote tool)",4:"Batch (scheduled task)",5:"Service",7:"Unlock",8:"Network cleartext",9:"New credentials (runas /netonly, pass-the-hash)",10:"Remote interactive (RDP)",11:"Cached domain credentials"})[v];
  if(k==="SubStatus"||k==="Status")return({"0xc000006a":"Wrong password for an existing account","0xc0000064":"Username does not exist","0xc000006d":"Bad username or password","0xc0000234":"Account locked out","0xc0000072":"Account disabled","0xc000006f":"Logon outside allowed hours","0xc0000071":"Password expired","0x0":"Success"})[v];
  if(k==="GrantedAccess"&&/^0x1(0|4)10$/.test(v))return"VM_READ + QUERY_LIMITED_INFORMATION: the mask credential dumpers request on lsass.exe";
  if(k==="GrantedAccess"&&v==="0x1fffff")return"PROCESS_ALL_ACCESS: full control of the target process";
  if(k==="TicketEncryptionType")return({"0x17":"RC4-HMAC: weak, crackable offline (Kerberoasting)","0x12":"AES256: normal","0x11":"AES128: normal"})[v];
  if(k==="IntegrityLevel")return({medium:"Standard user rights",high:"Elevated administrator",system:"SYSTEM: highest local privilege"})[v];
  if(k==="CallTrace"&&v.includes("unknown"))return"Contains UNKNOWN: call came from memory not backed by a file (injected code)";
  if(k==="AccessMask")return({"0x2":"WriteData: a file was written","0x1":"ReadData: a file was read","0x100180":"Read attributes / delete"})[v];
  if(k==="auid"&&v==="4294967295")return"Unset: no login session, the command came from a service (for example the web server)";
  if((k==="uid"||k==="UID")&&v==="0")return"Root";
  if(k==="invalid_user"&&v==="yes")return"The username does not exist on this server";
  if(k==="TargetFilename"&&/\\users\\public\\|\\programdata\\|\\temp\\/.test(v))return"User-writable folder often used by malware";
  if(k==="Image"&&/\\users\\public\\svchost\.exe/.test(v))return"svchost.exe outside System32: masquerading";
  return"";
};

/* ---------------- parser ---------------- */
function parseXml(t){
  const g=(re)=>(t.match(re)||[])[1];
  const f=[];const eid=g(/<EventID[^>]*>(\d+)</),ch=g(/<Channel>([^<]*)</),comp=g(/<Computer>([^<]*)</),tm=g(/SystemTime=["']([^"']+)/),prov=g(/Provider Name=["']([^"']+)/);
  if(eid)f.push(["EventID",eid]);if(ch)f.push(["Channel",ch]);if(prov)f.push(["Provider",prov]);if(comp)f.push(["Computer",comp]);if(tm)f.push(["TimeCreated",tm]);
  const re=/<Data Name=["']([^"']+)["']\s*(?:\/>|>([\s\S]*?)<\/Data>)/g;let m;
  while((m=re.exec(t)))f.push([m[1],xmlUn(m[2]||"")]);
  return {fmt:"Windows event (XML)",f,eid:eid?+eid:null,ch:ch||"",ts:tm||"",prog:ch||"Windows"};
}
function decodeAuditArg(v){
  if(/^[0-9A-F]+$/.test(v)&&v.length%2===0&&v.length>=4&&!/^\d+$/.test(v)){
    let s="";for(let i=0;i<v.length;i+=2)s+=String.fromCharCode(parseInt(v.slice(i,i+2),16));
    if(/^[\x20-\x7e\t]+$/.test(s))return {v:s,hex:true};
  }
  return {v};
}
function parseLine(l){
  let m;
  if((m=l.match(/^type=(\S+)\s+msg=audit\(([\d.]+):(\d+)\):\s*(.*)$/))){
    const f=[["type",m[1]],["time",new Date(parseFloat(m[2])*1000).toISOString().replace(".000","")],["serial",m[3]]];
    const re=/([\w-]+)=("([^"]*)"|\{[^}]*\}|\S+)/g;let k;const args=[];
    while((k=re.exec(m[4]))){let val=k[3]!==undefined?k[3]:k[2];
      if(/^a\d+$/.test(k[1])&&m[1]==="EXECVE"){const d=k[3]!==undefined?{v:val}:decodeAuditArg(val);args.push(d.v);f.push([k[1],d.v+(d.hex?"   (decoded from hex)":"")]);continue}
      if(k[1]==="SADDR"){(val.match(/(\w+)=(\S+)/g)||[]).forEach(p=>{const [a,b]=p.split("=");f.push([a,b])});continue}
      f.push([k[1],val]);
    }
    if(args.length)f.push(["cmdline",args.join(" ")]);
    const o=Object.fromEntries(f);
    return {fmt:"Linux auditd",f,ts:o.time,prog:"auditd "+m[1],summary:m[1]+": "+(o.cmdline||o.name||(o.comm?o.comm+" ("+(o.exe||"")+")":"")||(o.laddr?o.laddr+":"+o.lport:""))};
  }
  if((m=l.match(/^(\S+) \S+ (\S+) \[([^\]]+)\] "(\S+) (\S+) ([^"]+)" (\d{3}) (\d+|-) "([^"]*)" "([^"]*)"/))){
    const f=[["client_ip",m[1]],["user",m[2]],["time",m[3]],["method",m[4]],["path",m[5]],["protocol",m[6]],["status",m[7]],["bytes",m[8]],["referrer",m[9]],["user_agent",m[10]]];
    const q=m[5].split("?")[1];if(q){try{f.push(["query_decoded",decodeURIComponent(q.replace(/\+/g," "))])}catch(e){}}
    return {fmt:"Web access log (combined)",f,ts:m[3],prog:"http",summary:`${m[4]} ${m[5].length>70?m[5].slice(0,70)+"…":m[5]} → ${m[7]}`};
  }
  if((m=l.match(/^([A-Z][a-z]{2}\s+\d{1,2}\s\d\d:\d\d:\d\d|\d{4}-\d\d-\d\dT\S+)\s(\S+)\s([^\s:\[]+)(?:\[(\d+)\])?:\s?(.*)$/))){
    const msg=m[5],f=[["time",m[1]],["host",m[2]],["program",m[3]]];if(m[4])f.push(["pid",m[4]]);
    let s=msg,k;
    if((k=msg.match(/(Failed|Accepted) (password|publickey|keyboard-interactive\/pam) for (invalid user )?(\S+) from (\S+) port (\d+)/))){
      f.push(["result",k[1]],["method",k[2]],["invalid_user",k[3]?"yes":"no"],["user",k[4]],["rhost",k[5]],["port",k[6]]);s=`${k[1]} ${k[2]} for ${k[3]?"invalid user ":""}${k[4]} from ${k[5]}`;
      const fp=msg.match(/SHA256:\S+/);if(fp)f.push(["key_fingerprint",fp[0]]);
    }else if((k=msg.match(/Invalid user (\S+) from (\S+)/))){f.push(["result","Invalid user"],["user",k[1]],["rhost",k[2]]);s=`Invalid user ${k[1]} from ${k[2]}`}
    else if((k=msg.match(/^\s*(\S+) : (?:.*?;\s*)?TTY=(\S+) ; PWD=(\S+) ; USER=(\S+) ; COMMAND=(.*)$/))){f.push(["sudo_user",k[1]],["tty",k[2]],["pwd",k[3]],["run_as",k[4]],["command",k[5]]);s=`sudo ${k[1]} → ${k[4]}: ${k[5]}`}
    else if((k=msg.match(/^\((\S+)\) CMD \((.*)\)$/))){f.push(["cron_user",k[1]],["command",k[2]]);s=`cron (${k[1]}): ${k[2]}`}
    else if(/new user:/.test(msg)){(msg.match(/(\w+)=([^,]+)/g)||[]).forEach(p=>{const i=p.indexOf("=");f.push([p.slice(0,i),p.slice(i+1)])});s=msg}
    f.push(["message",msg]);
    return {fmt:"Linux syslog",f,ts:m[1],prog:m[3],summary:s.length>110?s.slice(0,110)+"…":s};
  }
  const kv=[...l.matchAll(/([\w.-]+)=("([^"]*)"|\S+)/g)];
  if(kv.length>=2){const f=kv.map(k=>[k[1],k[3]!==undefined?k[3]:k[2]]);return {fmt:"Key=value",f,summary:l.slice(0,110)}}
  return {fmt:"Shell command",f:[["command",l.trim()]],prog:"shell",summary:l.trim().slice(0,110)};
}
function flatJson(o,p="",out=[]){for(const [k,v] of Object.entries(o)){const kk=p?p+"."+k:k;if(v&&typeof v==="object"&&!Array.isArray(v))flatJson(v,kk,out);else out.push([kk,Array.isArray(v)?v.join(", "):String(v)])}return out}
function parseLog(text){
  const t=text.trim();if(!t)return null;
  if(/<Event[\s>]|<EventData>/.test(t))return parseXml(t);
  if(/^[{[]/.test(t)){try{const j=JSON.parse(t);const o=Array.isArray(j)?j[0]:j;const f=flatJson(o);const eid=+(o.EventID||o.event_id||o.winlog?.event_id||0)||null;return {fmt:"JSON",f,eid,ch:o.Channel||o.channel||o.winlog?.channel||"",summary:t.slice(0,110)}}catch(e){}}
  const lines=t.split(/\r?\n/).filter(x=>x.trim());
  if(lines.length>1){
    const kvLines=lines.filter(x=>/^\s*[A-Za-z][\w ]{1,40}:\s+\S/.test(x)).length;
    const sys=lines.filter(x=>/^([A-Z][a-z]{2}\s+\d{1,2}\s\d\d:|type=\S+ msg=audit|\S+ \S+ \S+ \[)/.test(x)).length;
    if(kvLines/lines.length>=.5&&!sys){
      const f=[];lines.forEach(x=>{const k=x.match(/^\s*([A-Za-z][\w ]{1,40}):\s+(.*)$/);if(k)f.push([k[1].replace(/\s+/g,""),k[2].trim()])});
      const o=Object.fromEntries(f);const eid=+(o.EventID||o.EventId||0)||null;
      return {fmt:"Windows event (rendered text)",f,eid,ch:o.LogName||"",summary:lines[0]};
    }
    return {bulk:lines.map(parseLine)};
  }
  return parseLine(lines[0]);
}

/* ---------------- analysis ---------------- */
const KW_ALERT=[[/sshd.*Failed password|Failed password for/,"Brute Force: Multiple Failed Logons"],[/Invalid user/,"Brute Force: Multiple Failed Logons"],[/COMMAND=/,"Linux Sudo / SUID Abuse"],
 [/UID=0\b|useradd.*-u\s*0/,"Local Account Created"],[/authorized_keys|ssh_authkeys/,"SSH Authorized Keys Modified"],[/CRON.*CMD|\/etc\/cron|crontab/,"Systemd Service or Cron Job Created"],
 [/systemd\/system\/.*\.service|Started .*\.service/,"Systemd Service or Cron Job Created"],[/\.php\?\w+=/,"Web Shell Detected"],[/lsass\.exe/i,"Credential Dumping via LSASS Access"],
 [/stratum\+tcp|xmrig|--donate-level/,"Cryptominer Activity"],[/rclone/,"Exfiltration via Sync / Transfer Tool"],[/mysqldump|zip\s+.*-P|7z.*-p/,"Data Staged in Archive"],
 [/wp-config\.php|DB_PASSWORD|grep.*passw/i,"Credentials Searched in Files"],[/PSEXESVC/i,"Remote Execution over SMB (PsExec-style)"],[/vssadmin|shadowcopy/i,"Shadow Copy Deletion"],
 [/\.lck\d|README_RESTORE|ransom/i,"Ransomware Mass File Encryption"],[/WINWORD\.EXE|EXCEL\.EXE/i,"Document Application Spawned a Shell"],[/\\Users\\Public\\svchost/i,"Masquerading System Binary"]];
function genXql(o,ctx){
  const q=[];
  const proc=o.Image||o.NewProcessName||o.exe||"";
  const cmd=o.CommandLine||o.cmdline||o.command||o.ScriptBlockText||"";
  if(cmd){
    const tok=(cmd.match(/(-enc\w*|downloadstring|minidump|comsvcs|vssadmin|bcdedit|schtasks|reg\s+save|useradd|\/dev\/tcp|stratum\+tcp|rclone|mysqldump|authorized_keys|set-mppreference|net\s+user|taskkill|whoami|grep -i DB_PASSWORD|zip -q -P|shred -u|curl -fsSL)/i)||[])[1]||cmd.replace(/^"?[^"\s]+"?\s*/,"").slice(0,32)||cmd.slice(0,32);
    const b=base(proc)||cmd.trim().split(/\s+/)[0].replace(/^"/,"");
    q.push(["Same command on all hosts",X("30d")+`| filter event_type = ENUM.PROCESS${b?`\n| filter action_process_image_name ~= "(?i)${reEsc(base(b))}"`:""}\n| filter action_process_image_command_line contains "${qEsc(tok.trim())}"\n| comp count() as runs, min(_time) as first_seen by agent_hostname, actor_effective_username\n| sort desc runs`]);
  }
  const img=!cmd&&(o.SourceImage||o.Image);
  if(img)q.push(["Where else "+base(img)+" ran",X("30d")+`| filter event_type = ENUM.PROCESS and action_process_image_path = "${qEsc(img)}"\n| comp count() as runs, min(_time) as first_seen by agent_hostname, action_process_image_sha256`]);
  if(o.TargetImage&&/lsass/i.test(o.TargetImage))q.push(["Dump tools near this access",X("24h")+`| filter event_type = ENUM.PROCESS\n| filter action_process_image_command_line ~= "(?i)(lsass|minidump|comsvcs|procdump|sekurlsa)"\n| fields _time, agent_hostname, actor_process_image_name, action_process_image_command_line`]);
  const dst=o.DestinationIp||o.laddr;
  if(dst)q.push(["Every host that contacted "+dst,X("30d")+`| filter event_type = ENUM.NETWORK and action_remote_ip = "${dst}"\n| comp count() as conns, min(_time) as first_seen, max(_time) as last_seen by agent_hostname, actor_process_image_name`]);
  const src=(o.IpAddress||o.rhost||o.client_ip||"").replace(/^::ffff:/,"");
  if(src&&src!=="-"&&!/^(127\.|::1)/.test(src)){
    if(o.path)q.push(["All requests from "+src,DM("7d")+`| filter xdm.source.ipv4 = "${src}"\n| fields _time, xdm.network.http.method, xdm.network.http.url, xdm.network.http.response_code, xdm.source.user_agent\n| sort asc _time`]);
    else q.push(["Authentication from "+src,DM("7d")+`| filter xdm.source.ipv4 = "${src}"\n| comp count() as events by xdm.source.user.username, xdm.target.user.username, xdm.event.outcome\n| sort desc events`]);
  }
  if(o.QueryName)q.push(["Hosts that resolved "+o.QueryName,X("30d")+`| filter dns_query_name = "${o.QueryName}"\n| comp count() as lookups, min(_time) as first_seen by agent_hostname, actor_process_image_name`]);
  const file=o.TargetFilename||(o.nametype?o.name:"");
  if(file)q.push(["File "+base(file)+" across hosts",X("30d")+`| filter event_type = ENUM.FILE and action_file_path contains "${qEsc(base(file))}"\n| comp count() as writes, min(_time) as first_seen by agent_hostname, actor_process_image_name`]);
  if(ctx.eid&&!/sysmon/i.test(ctx.ch||"")){
    const u=o.TargetUserName&&o.TargetUserName!=="-"?`\n| filter action_evtlog_message contains "${qEsc(o.TargetUserName.split("@")[0])}"`:"";
    q.push([`Event ${ctx.eid} over time`,X("7d")+`| filter event_type = ENUM.EVENT_LOG and action_evtlog_event_id = ${ctx.eid}${u}\n| bin _time span = 1h\n| comp count() as events by _time, agent_hostname\n| sort asc _time`]);
  }
  return q.slice(0,3);
}
function analyze(p){
  const o=Object.fromEntries(p.f);
  const all=p.f.map(x=>x[0]+"="+x[1]).join("\n");
  const vals=p.f.map(x=>x[1]).join("\n");
  const hits=CMD_RULES.filter(r=>r[0].test(vals));
  const ch=p.ch||o.Channel||"";
  const isSys=/sysmon/i.test(ch)||/sysmon/i.test(o.Provider||"");
  let ev=null;
  if(p.eid){ev=isSys?(SYSMON_IDS[p.eid]?["Sysmon "+p.eid,SYSMON_IDS[p.eid]]:null):(()=>{const e=EVENTS.find(x=>x[0]===p.eid);return e?[`${e[1]} ${e[0]}`,`${e[2]}. ${e[3]}`]:null})()}
  const al=new Set();
  if(p.eid&&!isSys&&EID_ALERT[p.eid])al.add(EID_ALERT[p.eid]);
  hits.filter(r=>r[3]>5).forEach(r=>{const a=A.find(x=>x.t===r[2])||A.find(x=>x.t.startsWith(r[2]+"."));if(a)al.add(a.n)});
  KW_ALERT.forEach(([re,n])=>{if(re.test(all)&&byName(n))al.add(n)});
  if(p.eid===4624&&o.LogonType==="9")al.add("Pass-the-Hash Detected");
  if(p.eid===4624&&o.LogonType==="10")al.add("RDP Lateral Movement Anomaly");
  return {o,hits,ev,alerts:[...al].slice(0,6),iocs:extract(vals),xq:genXql(o,{eid:isSys?null:p.eid,ch})};
}

/* ---------------- shared renderers ---------------- */
function fieldRows(pairs,keys=[]){
  return `<div class="fl2">${pairs.map(([k,v])=>{const isK=keys.includes(k);const note=VALUE_NOTE(k,v);const help=FIELD_HELP[k];const xm=XMAP[k];
    return `<div class="fl2-r${isK?" key":""}"><span class="fl2-k">${esc(k)}</span><span class="fl2-v">${esc(v)||'<span class="dim">(empty)</span>'}${note?`<em class="fl2-n">${esc(note)}</em>`:""}${isK&&help?`<small class="fl2-h">${esc(help)}</small>`:""}</span><span class="fl2-x">${xm?esc(xm):""}</span></div>`}).join("")}</div>`;
}
function srcBadge(src){const s=LOG_SOURCES[src];return `<span class="lsrc ${s&&s.os==="Linux"?"lin":"win"}">${esc(src)}</span>`}

/* ---------------- Log Lab ---------------- */
const EPOCH=(d,t)=>{const [h,mi,s]=t.split(":").map(Number);const [y,mo,da]=d.split("-").map(Number);return Math.floor(Date.UTC(y,mo-1,da,h,mi,Math.floor(s))/1000)};
let recId=48211;
LOG_SCEN.forEach(sc=>{
  sc.date=(sc.lines.find(l=>l.f&&l.f.UtcTime)||{f:{UtcTime:"2026-12-21"}}).f.UtcTime.slice(0,10);
  sc.lines.forEach(l=>{
    l.host=l.h||sc.host;
    if(sc.os==="Windows"){
      const S=LOG_SOURCES[l.src],fq=l.host+".corp.example",rid=recId+=Math.floor(3+Math.random()*40);
      l.pairs=[["EventID",String(l.eid)],["Channel",S.ch],["Computer",fq],["TimeCreated",`${sc.date}T${l.t}Z`],...Object.entries(l.f)];
      l.raw=`<Event xmlns="http://schemas.microsoft.com/win/2004/08/events/event">\n  <System>\n    <Provider Name="${xmlEsc(S.prov)}" />\n    <EventID>${l.eid}</EventID>\n    <Level>${l.m==="crit"?"4":"4"}</Level>\n    <TimeCreated SystemTime="${sc.date}T${l.t}0000Z" />\n    <EventRecordID>${rid}</EventRecordID>\n    <Channel>${xmlEsc(S.ch)}</Channel>\n    <Computer>${fq}</Computer>\n  </System>\n  <EventData>\n${Object.entries(l.f).map(([k,v])=>`    <Data Name="${xmlEsc(k)}">${xmlEsc(v)}</Data>`).join("\n")}\n  </EventData>\n</Event>`;
      l.parsed={fmt:"Windows event (XML)",f:l.pairs,eid:l.eid,ch:S.ch};
    }else{
      l.raw=l.raw.replace("{EP}",EPOCH(sc.date,l.t));
      l.parsed=parseLine(l.raw);l.pairs=l.parsed.f;
    }
  });
});

let llOs="All",llSc=LOG_SCEN[0],llSel=null,llSrcF="All",llShown=Infinity,llTimer=null,llTab="fields";
const markLbl={crit:"Malicious",sus:"Suspicious",info:"Context"};
function llList(){
  const list=LOG_SCEN.filter(s=>llOs==="All"||s.os===llOs);
  $("#llOs").innerHTML=["All","Windows","Linux"].map(o=>`<button class="seg${o===llOs?" on":""}" data-o="${o}">${o}<span>${o==="All"?LOG_SCEN.length:LOG_SCEN.filter(s=>s.os===o).length}</span></button>`).join("");
  $$("#llOs .seg").forEach(b=>b.onclick=()=>{llOs=b.dataset.o;llList()});
  $("#llList").innerHTML=list.map(s=>{const n=s.lines.reduce((a,l)=>a+(l.rep||1),0);const tac=new Set(s.lines.map(l=>{const a=byName(l.al);return a&&a.ta})).size;
    return `<button class="llc${s===llSc?" on":""}" data-id="${s.id}"><span class="llc-top"><span class="os ${s.os==="Linux"?"lin":"win"}">${s.os}</span><span class="sev ${s.sev}">${s.sev}</span></span><b>${esc(s.title)}</b><span class="muted small">${esc(s.brief)}</span><span class="llc-m mono">${esc(s.host)} · ${fmtN(n)} events · ${tac} tactics</span></button>`}).join("");
  $$("#llList .llc").forEach(b=>b.onclick=()=>{openScen(b.dataset.id,true)});
}
function openScen(id,scroll,idx){
  llSc=LOG_SCEN.find(s=>s.id===id)||LOG_SCEN[0];llSrcF="All";llShown=Infinity;clearInterval(llTimer);
  llSel=idx!=null&&llSc.lines[idx]?llSc.lines[idx]:llSc.lines.find(l=>l.m==="crit")||llSc.lines[0];
  if(idx!=null)setTimeout(()=>{const d=document.getElementById("llDet");d&&d.scrollIntoView({behavior:"smooth",block:"start"})},80);llList();llHead();llConsole();llDetail();llQ();
  if(scroll)$("#llHead").scrollIntoView({behavior:"smooth",block:"start"});
}
function llHead(){
  const sc=llSc,srcs=[...new Set(sc.lines.map(l=>l.src))];
  const taSet=new Set(sc.lines.map(l=>{const a=byName(l.al);return a&&a.ta}).filter(Boolean));
  const n=sc.lines.reduce((a,l)=>a+(l.rep||1),0),crit=sc.lines.filter(l=>l.m==="crit").length;
  $("#llHead").innerHTML=`<div class="dtitle"><div style="display:grid;gap:6px;min-width:0"><div class="eyebrow">${sc.os} sample · ${esc(sc.host)}</div><h2>${esc(sc.title)}</h2></div>
   <div class="row"><button class="btn" id="llPlay">▶ Replay attack</button><button class="btn ghost" id="llAll">Show all</button></div></div>
   <p class="summary">${esc(sc.brief)}</p>
   <div class="ll-stats"><div><b>${fmtN(n)}</b><span>events</span></div><div><b>${sc.lines.length}</b><span>distinct log lines</span></div><div><b>${crit}</b><span>malicious</span></div><div><b>${srcs.length}</b><span>log sources</span></div><div><b>${sc.lines[0].t.slice(0,5)}–${sc.lines[sc.lines.length-1].t.slice(0,5)}</b><span>UTC, ${sc.date}</span></div></div>
   <div class="dg-cap" style="margin-top:14px">Kill chain covered by these logs</div>
   ${DG.chevrons(t=>({cls:taSet.has(t[0])?"hit":"",badge:sc.lines.filter(l=>{const a=byName(l.al);return a&&a.ta===t[0]}).length||"·"}))}`;
  $("#llPlay").onclick=replay;$("#llAll").onclick=()=>{clearInterval(llTimer);llShown=Infinity;llConsole()};
  $$("#llHead .cv").forEach(b=>b.onclick=()=>{const l=llSc.lines.find(x=>{const a=byName(x.al);return a&&a.ta===b.dataset.ta});if(l){llSel=l;llConsole();llDetail();$("#llDet").scrollIntoView({behavior:"smooth",block:"nearest"})}});
}
function replay(){
  clearInterval(llTimer);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){llShown=Infinity;llConsole();return}
  llShown=0;llSrcF="All";llConsole();
  llTimer=setInterval(()=>{llShown++;const l=llSc.lines[llShown-1];if(l&&l.m!=="info"){llSel=l;llDetail()}llConsole(true);if(llShown>=llSc.lines.length){clearInterval(llTimer);llShown=Infinity}},700);
}
function llConsole(stream){
  const sc=llSc,srcs=[...new Set(sc.lines.map(l=>l.src))];
  const vis=sc.lines.filter((l,i)=>i<llShown&&(llSrcF==="All"||l.src===llSrcF));
  $("#llCon").innerHTML=`<div class="con-h"><div class="con-tabs">${["All",...srcs].map(s=>`<button class="ctab${s===llSrcF?" on":""}" data-s="${esc(s)}">${esc(s)}<span>${s==="All"?sc.lines.length:sc.lines.filter(l=>l.src===s).length}</span></button>`).join("")}</div><span class="con-path mono">${esc(llSrcF==="All"?(sc.os==="Windows"?"Event Viewer · merged channels":"/var/log · merged"):(LOG_SOURCES[llSrcF].ch||LOG_SOURCES[llSrcF].path))}</span></div>
   <div class="con-b" id="conB">${vis.map(l=>{const i=sc.lines.indexOf(l);return `<button class="crow ${l.m}${l===llSel?" sel":""}" data-i="${i}"><span class="c-dot" title="${markLbl[l.m]}"></span><span class="c-t mono">${l.t.slice(0,8)}</span>${srcBadge(l.src)}<span class="c-e mono">${l.eid?l.eid:(l.parsed.prog||"").split(" ").pop()}</span><span class="c-s">${esc(l.s)}</span>${l.rep?`<span class="c-rep mono">×${fmtN(l.rep)}</span>`:""}${l.h&&l.h!==sc.host.split(" ")[0]?`<span class="c-h mono">${esc(l.h)}</span>`:""}</button>`}).join("")}${llShown<sc.lines.length&&llShown!==Infinity?`<div class="c-cursor mono">waiting for events<i></i></div>`:""}</div>
   <div class="con-f"><span><i class="c-dot crit"></i>Malicious</span><span><i class="c-dot sus"></i>Suspicious</span><span><i class="c-dot info"></i>Context</span><span class="dim">Click a line to decode it</span></div>`;
  $$("#llCon .ctab").forEach(b=>b.onclick=()=>{llSrcF=b.dataset.s;llConsole()});
  $$("#llCon .crow").forEach(b=>b.onclick=()=>{llSel=sc.lines[+b.dataset.i];llConsole();llDetail();if(innerWidth<1100)$("#llDet").scrollIntoView({behavior:"smooth",block:"start"})});
  if(stream){const cb=$("#conB");cb.scrollTop=cb.scrollHeight}
}
function llDetail(){
  const l=llSel,sc=llSc;if(!l){$("#llDet").innerHTML="";return}
  const an=analyze(l.parsed),a=byName(l.al);
  const evName=l.eid?(l.src==="Sysmon"?SYSMON_IDS[l.eid]:(EVENTS.find(e=>e[0]===l.eid)||[,,l.s])[2]):l.parsed.fmt;
  $("#llDet").innerHTML=`<div class="det-h"><div class="row">${srcBadge(l.src)}<span class="mono dim">${l.eid?"Event "+l.eid:esc(LOG_SOURCES[l.src].path)}</span><span class="cmark ${l.m}">${markLbl[l.m]}</span></div>
     <h3 class="det-t">${esc(l.s)}</h3><div class="mono small muted">${sc.date} ${l.t} UTC · ${esc(l.host)}${l.rep?` · repeated ${fmtN(l.rep)} times`:""}${l.eid?` · ${esc(evName||"")}`:""}</div></div>
   <div class="why"><b>What this line tells you</b><span>${esc(l.why)}</span></div>
   <div class="row" style="margin:12px 0">
     <a class="chip on" href="https://attack.mitre.org/techniques/${l.tech.replace(".","/")}/" target="_blank" rel="noopener">${l.tech}</a>
     ${a?`<button class="chip" id="llOpenA">Hunt guide: ${esc(a.n)} →</button>`:""}
     <button class="chip" id="llToP">Open in Log Parser →</button>
   </div>
   <div class="tabs2"><button class="${llTab==="fields"?"on":""}" data-t="fields">Parsed fields</button><button class="${llTab==="raw"?"on":""}" data-t="raw">Raw ${sc.os==="Windows"?"XML":"line"}</button><button class="${llTab==="hunt"?"on":""}" data-t="hunt">Hunt in XSIAM</button></div>
   <div id="llTabB"></div>`;
  const tb=()=>{
    if(llTab==="fields")$("#llTabB").innerHTML=`<div class="fl2-hd"><span>Field</span><span>Value</span><span>Typical XSIAM field</span></div>`+fieldRows(l.pairs,l.key||[])+(an.hits.length?`<div class="dg-cap" style="margin-top:14px">Patterns detected in this line</div><div class="row">${an.hits.map(h=>`<span class="tag">${esc(h[1])} · ${h[2]}</span>`).join("")}</div>`:"");
    else if(llTab==="raw"){$("#llTabB").innerHTML=`<div class="xql"><div class="xqlh"><span>${esc(LOG_SOURCES[l.src].ch||LOG_SOURCES[l.src].path)}</span><button class="btn ghost sm" id="llCopyRaw">Copy</button></div><pre class="code rawlog">${esc(l.raw)}</pre></div>`;$("#llCopyRaw").onclick=()=>copyText(l.raw,$("#llTabB pre"))}
    else{const q=an.xq.length?an.xq:[["Search this host",X("24h")+`| filter agent_hostname = "${l.host}"\n| sort desc _time\n| limit 100`]];$("#llTabB").innerHTML=`<p class="muted small" style="margin:0 0 10px">Queries built from this line's values. Run them in Query Builder.</p><div id="llX"></div>`;xqlBlocks($("#llX"),q)}
    $$("#llDet .tabs2 button").forEach(b=>b.classList.toggle("on",b.dataset.t===llTab));
  };
  $$("#llDet .tabs2 button").forEach(b=>b.onclick=()=>{llTab=b.dataset.t;tb()});tb();
  if(a)$("#llOpenA").onclick=()=>openAlert(a);
  $("#llToP").onclick=()=>{$("#lpIn").value=l.raw;runParse();go("logparse")};
}
function llQ(){
  const sc=llSc,srcs=[...new Set(sc.lines.map(l=>l.src))];
  $("#llQ").innerHTML=`<div class="panel-h"><h3>Analyst exercise</h3><span class="muted small">Answer from the logs, then check</span></div>
   <ol class="qlist">${sc.qs.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>
   <details class="ans"><summary>Reveal the answer and verdict</summary><p>${esc(sc.story)}</p>
   <div class="dg-cap" style="margin-top:12px">Malicious steps in order</div>${DG.stepper(sc.lines.filter(l=>l.m==="crit").map(l=>({k:l.t.slice(0,8)+" · "+l.src+(l.eid?" "+l.eid:""),t:l.s,tone:"crit"})))}</details>`;
  $("#llSrc").innerHTML=`<div class="panel-h"><h3>Log sources in this scenario</h3></div><div class="stack" style="gap:10px">${srcs.map(s=>{const S=LOG_SOURCES[s];return `<div class="srcc">${srcBadge(s)}<div><b class="mono small">${esc(S.ch||S.path)}</b><span class="muted small">${esc(S.d)}</span><span class="dim small">${sc.lines.filter(l=>l.src===s).length} lines in this scenario</span></div></div>`}).join("")}</div>`;
}
function llGloss(){
  const w=Object.keys(FIELD_HELP).filter(k=>!LINUX_KEYS.has(k)),li=Object.keys(FIELD_HELP).filter(k=>LINUX_KEYS.has(k));
  const col=(t,ks)=>`<div><div class="dg-cap">${t}</div><div class="gl">${ks.map(k=>`<div><code class="inline">${esc(k)}</code><span>${esc(FIELD_HELP[k])}</span>${XMAP[k]?`<small class="mono">→ ${esc(XMAP[k])}</small>`:""}</div>`).join("")}</div></div>`;
  $("#llGloss").innerHTML=`<div class="two">${col("Windows fields",w)}${col("Linux fields",li)}</div>`;
}

/* ---------------- Log Parser view ---------------- */
const LP_SAMPLES=[
 ["Sysmon 10 (XML)",()=>LOG_SCEN[0].lines[9].raw],
 ["Security 4625 (XML)",()=>LOG_SCEN[1].lines[0].raw],
 ["Kerberos 4769 (XML)",()=>LOG_SCEN[2].lines[0].raw],
 ["auth.log burst",()=>{const b=[];for(let i=0;i<6;i++)b.push(`Dec 21 03:0${2+i}:1${i} db-backup-01 sshd[228${10+i}]: Failed password for invalid user ${["admin","oracle","test","ubuntu","git","postgres"][i]} from 203.0.113.45 port 511${20+i} ssh2`);b.push("Dec 21 03:11:52 db-backup-01 sshd[23410]: Failed password for deploy from 203.0.113.45 port 51877 ssh2","Dec 21 03:12:40 db-backup-01 sshd[23412]: Failed password for deploy from 198.51.100.61 port 40112 ssh2","Dec 21 03:19:44 db-backup-01 sshd[23991]: Accepted password for deploy from 203.0.113.45 port 52011 ssh2","Dec 21 03:20:37 db-backup-01 sudo:   deploy : TTY=pts/0 ; PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/bash");return b.join("\n")}],
 ["auditd EXECVE (hex)",()=>LOG_SCEN[5].lines[4].raw],
 ["nginx web shell",()=>LOG_SCEN[5].lines[3].raw],
 ["sudo",()=>LOG_SCEN[4].lines[4].raw],
 ["JSON event",()=>JSON.stringify({"@timestamp":"2026-12-21T09:02:14.517Z",EventID:4769,Channel:"Security",Computer:"DC01.corp.example",TargetUserName:"j.harrison@CORP.EXAMPLE",ServiceName:"svc_sql",TicketEncryptionType:"0x17",IpAddress:"::ffff:10.20.4.142"},null,2)]
];
let lpBulk=null;
function runParse(){
  const p=parseLog($("#lpIn").value);
  if(!p){$("#lpOut").innerHTML='<div class="panel"><p class="muted" style="margin:0">Paste a log line, a Windows event XML, or many lines at once.</p></div>';return}
  if(p.bulk){lpBulk=p.bulk;renderBulk();return}
  lpBulk=null;renderOne(p,$("#lpOut"));
}
function renderOne(p,target,append){
  const an=analyze(p);
  const html=`<div class="cols">
   <div class="panel"><div class="panel-h"><h3>Parsed fields</h3><span class="tag">${esc(p.fmt)}</span></div><div class="fl2-hd"><span>Field</span><span>Value</span><span>Typical XSIAM field</span></div>${fieldRows(p.f,Object.keys(an.o).filter(k=>FIELD_HELP[k]&&/CommandLine|cmdline|command|GrantedAccess|LogonType|SubStatus|TicketEncryptionType|rhost|result|query_decoded|TargetFilename|ParentImage|QueryName|DestinationIp|auid|ScriptBlockText|TaskContent/.test(k)))}</div>
   <div class="stack">
     <div class="panel"><div class="panel-h"><h3>What this is</h3></div>${an.ev?`<p style="margin:0"><b>${esc(an.ev[0])}</b><br><span class="muted">${esc(an.ev[1])}</span></p>`:`<p style="margin:0" class="muted">${esc(p.fmt)}${p.prog?" · "+esc(p.prog):""}</p>`}
       ${p.summary?`<p class="mono small" style="margin:8px 0 0;color:var(--steel)">${esc(p.summary)}</p>`:""}</div>
     <div class="panel"><div class="panel-h"><h3>Findings</h3><span class="score">${an.hits.length} patterns</span></div>${an.hits.length?`<ul class="flags">${an.hits.sort((a,b)=>b[3]-a[3]).map(r=>`<li><span class="wt">+${r[3]}</span><span><b>${esc(r[1])}</b><span class="muted small" style="display:block">${esc(r[4])}</span></span><span class="mono small">${r[2]}</span></li>`).join("")}</ul>`:'<p class="muted" style="margin:0">No command-line patterns matched. Check the event meaning and the suggested guides.</p>'}</div>
     <div class="panel"><div class="panel-h"><h3>Suggested hunt guides</h3></div>${an.alerts.length?`<div class="row">${an.alerts.map(n=>`<button class="chip" data-go="alert:${esc(n)}">${esc(n)} →</button>`).join("")}</div>`:'<p class="muted" style="margin:0">No direct match in the library. Search the alert name in Alert Hunt.</p>'}</div>
     <div class="panel"><div class="panel-h"><h3>Indicators</h3></div><div class="iocs">${iocHtml(an.iocs)}</div></div>
   </div></div>
   <div class="panel"><div class="panel-h"><h3>Hunt in XSIAM</h3><span class="muted small">Built from this event's values</span></div><div class="lpx"></div></div>`;
  const box=document.createElement("div");box.className="stack";box.innerHTML=html;
  if(append){target.querySelectorAll(".lp-one").forEach(x=>x.remove());box.classList.add("lp-one");target.appendChild(box)}else{target.innerHTML="";target.appendChild(box)}
  const lx=box.querySelector(".lpx");if(an.xq.length)xqlBlocks(lx,an.xq);else lx.innerHTML='<p class="muted" style="margin:0">Not enough values to build a query.</p>';
}
function renderBulk(){
  const L=lpBulk,fm={};L.forEach(p=>fm[p.fmt]=(fm[p.fmt]||0)+1);
  const get=(p,k)=>(p.f.find(x=>x[0]===k)||[])[1];
  const fail=L.filter(p=>/Failed|Invalid/.test(get(p,"result")||"")).length,ok=L.filter(p=>get(p,"result")==="Accepted").length;
  const ipc={};L.forEach(p=>{const ip=get(p,"rhost")||get(p,"client_ip")||get(p,"laddr");if(ip)ipc[ip]=(ipc[ip]||0)+1});
  const users={};L.forEach(p=>{const u=get(p,"user")||get(p,"sudo_user");if(u)users[u]=(users[u]||0)+1});
  const top=Object.entries(ipc).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const okIps=new Set(L.filter(p=>get(p,"result")==="Accepted").map(p=>get(p,"rhost")));
  const success=top.filter(([ip])=>okIps.has(ip)&&L.some(p=>get(p,"rhost")===ip&&/Failed|Invalid/.test(get(p,"result")||"")));
  $("#lpOut").innerHTML=`<div class="stack">
   ${success.length?`<div class="why crit"><b>Brute force succeeded</b><span>${success.map(s=>esc(s[0])).join(", ")} failed and then logged in successfully. Treat the accepted account as compromised.</span></div>`:""}
   <div class="stats">${[[L.length,"Lines parsed"],[Object.keys(fm).length,"Formats"],[fail,"Failed logins"],[ok,"Accepted logins"],[Object.keys(ipc).length,"Source IPs"],[Object.keys(users).length,"Accounts"]].map(s=>`<div class="stat"><div class="n">${s[0]}</div><div class="l">${s[1]}</div></div>`).join("")}</div>
   <div class="two"><div class="panel"><div class="panel-h"><h3>Top source IPs</h3></div>${top.length?DG.bars(top.map(([t,v])=>({t,v,c:okIps.has(t)?"var(--crit)":"var(--gold)"})),top[0][1]):'<p class="muted" style="margin:0">No IPs found.</p>'}</div>
   <div class="panel"><div class="panel-h"><h3>Accounts</h3></div>${Object.keys(users).length?DG.bars(Object.entries(users).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([t,v])=>({t,v})),Math.max(...Object.values(users))):'<p class="muted" style="margin:0">No accounts found.</p>'}</div></div>
   <div class="panel"><div class="panel-h"><h3>Lines</h3><span class="muted small">Click a line to analyze it below</span></div><div class="con-b bulk">${L.map((p,i)=>`<button class="crow ${/Accepted|COMMAND=|UID=0/.test(p.summary||"")?"crit":/Failed|Invalid/.test(p.summary||"")?"sus":"info"}" data-i="${i}"><span class="c-dot"></span><span class="c-t mono">${esc((p.ts||"").toString().slice(-8))}</span><span class="lsrc lin">${esc((p.prog||p.fmt).split(" ")[0])}</span><span class="c-s">${esc(p.summary||"")}</span></button>`).join("")}</div></div>
  </div>`;
  $$("#lpOut .crow").forEach(b=>b.onclick=()=>{$$("#lpOut .crow").forEach(x=>x.classList.toggle("sel",x===b));renderOne(L[+b.dataset.i],$("#lpOut"),true);$("#lpOut .lp-one").scrollIntoView({behavior:"smooth",block:"start"})});
}

/* ---------------- init ---------------- */
$("#lpEx").insertAdjacentHTML("beforeend",LP_SAMPLES.map((s,i)=>`<button class="chip" data-i="${i}">${esc(s[0])}</button>`).join(""));
$$("#lpEx .chip").forEach(c=>c.onclick=()=>{$("#lpIn").value=LP_SAMPLES[+c.dataset.i][1]();runParse()});
$("#lpGo").onclick=runParse;
$("#lpClear").onclick=()=>{$("#lpIn").value="";$("#lpOut").innerHTML="";$("#lpIn").focus()};
llGloss();openScen(LOG_SCEN[0].id);
$("#lpIn").value=LP_SAMPLES[3][1]();runParse();
LOG_SCEN.forEach(s=>PAL.push({k:"Log Lab",t:s.title,s:s.os+" logs "+s.host,run:()=>{go("logs");openScen(s.id)}}));
window.openScen=openScen;
}
