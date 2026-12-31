/* IntelHunt — Intern Academy data: case files, benign decoy logs, ranks, badges, 30-day path.
   All logs are fictional samples. */

const TECH_NAMES={"T1033":"System Owner/User Discovery","T1569.002":"System Services: Service Execution","T1005":"Data from Local System","T1053.003":"Scheduled Task/Job: Cron","T1041":"Exfiltration Over C2 Channel","T1566.001":"Phishing: Spearphishing Attachment","T1078":"Valid Accounts","T1110":"Brute Force","T1110.003":"Brute Force: Password Spraying"};

/* Case Files: one mission per Log Lab scenario. a = accepted answers (text) or o/ans (choice). l = Log Lab line index that holds the answer. */
const CASES={
 "win-phish-lsass":{code:"CASE-0142",tag:"Operation Invoice",qs:[
  {q:"Which file did the user open that started the attack? (file name)",a:["invoice_dec2026.docm"],l:0,hint:"Look at TargetFilename in the first Sysmon 11 event, or ParentCommandLine of the cmd.exe event."},
  {q:"Stage 2 was downloaded from which IP address?",a:["198.51.100.7"],l:3,hint:"The PowerShell 4104 script block shows the decoded download URL."},
  {q:"What is the process ID of lsass.exe on this host?",a:["712"],l:9,hint:"Sysmon 10 → TargetProcessId. The MiniDump command uses the same number."},
  {q:"Which signed Windows DLL was abused to dump LSASS memory?",a:["comsvcs.dll","comsvcs"],l:10,hint:"Read the rundll32 command line."},
  {q:"What does GrantedAccess 0x1010 on lsass.exe usually indicate?",o:["A normal antivirus scan","Credential dumping (VM_READ + QUERY_LIMITED_INFORMATION)","A process crash report","A user logging off"],ans:1,l:9,hint:"Check the value note under GrantedAccess."}]},
 "win-rdp-backdoor":{code:"CASE-0207",tag:"Night Shift Knock",qs:[
  {q:"Which external IP ran the brute force?",a:["203.0.113.45"],l:0,hint:"IpAddress in the 4625 events."},
  {q:"Which account did the attacker finally compromise?",a:["backup_admin"],l:2,hint:"TargetUserName of the successful 4624."},
  {q:"What logon type proves the attacker used RDP?",a:["10"],l:2,hint:"LogonType field of event 4624."},
  {q:"What is the name of the backdoor account they created?",a:["support_svc"],l:5,hint:"Event 4720, TargetUserName."},
  {q:"Which event ID shows the attacker cleared the Security log?",a:["1102"],l:8,hint:"The last line of the scenario."}]},
 "win-kerb-psexec":{code:"CASE-0311",tag:"Roasted Service",qs:[
  {q:"Which TicketEncryptionType value (hex) points to Kerberoasting?",a:["0x17"],l:0,hint:"Event 4769 on DC01."},
  {q:"Which service account was used to move to SRV-SQL-01?",a:["svc_sql"],l:1,hint:"TargetUserName of the 4624 on SRV-SQL-01."},
  {q:"Which administrative share did the attacker write to?",a:["admin$","\\\\*\\admin$"],l:2,hint:"ShareName in event 5145."},
  {q:"What service name was installed to run commands as SYSTEM?",a:["psexesvc"],l:3,hint:"System event 7045."},
  {q:"Which registry hive holding local account hashes was saved first?",a:["sam","hklm\\sam"],l:6,hint:"reg save command line."}]},
 "win-ransom":{code:"CASE-0419",tag:"Locked Shares",qs:[
  {q:"What is the file name of the ransomware binary?",a:["lck.exe","c:\\programdata\\lck.exe"],l:2,hint:"ParentImage of vssadmin."},
  {q:"Which extension was added to encrypted files?",a:[".lck8","lck8"],l:5,hint:"TargetFilename in the mass Sysmon 11 events."},
  {q:"Which built-in tool deleted the shadow copies?",a:["vssadmin","vssadmin.exe"],l:2,hint:"The command after Defender was disabled."},
  {q:"How many files were rewritten?",a:["18422","18,422"],l:5,hint:"The repeat count on the .lck8 line."},
  {q:"Which event gave the earliest warning to contain?",o:["Ransom note dropped","Defender real-time protection disabled","Volume Shadow Copy service stopped","Files rewritten as .lck8"],ans:1,l:0,hint:"Defense evasion comes before impact."}]},
 "lin-ssh-root":{code:"CASE-0522",tag:"Root by Morning",qs:[
  {q:"Which real account was compromised by the brute force?",a:["deploy"],l:2,hint:"The Accepted password line."},
  {q:"What UID was given to the new account?",a:["0"],l:6,hint:"useradd line in auth.log."},
  {q:"What is the name of the backdoor account?",a:["sysupd"],l:6,hint:"name= in the useradd line."},
  {q:"Which file was written so the attacker can log in without a password?",a:["/root/.ssh/authorized_keys","authorized_keys"],l:7,hint:"The audit rule key names it."},
  {q:"auid=1001 on a root process tells you…",o:["The command was run by a cron job","The original login user was deploy (UID 1001), even after sudo","The process belongs to the kernel","Audit logging is disabled"],ans:1,l:7,hint:"Read the field decoder for auid."}]},
 "lin-webshell-miner":{code:"CASE-0630",tag:"Avatar Upload",qs:[
  {q:"What is the file name of the web shell?",a:["avatar.php"],l:1,hint:"The path in the GET request."},
  {q:"Which IP received the reverse shell?",a:["198.51.100.23","198.51.100.23:4444"],l:4,hint:"Decode the hex a2 argument of the EXECVE record."},
  {q:"What name is the miner disguised as?",a:["kswapd0"],l:7,hint:"a0 of the last EXECVE."},
  {q:"Which systemd unit keeps the miner alive after reboot?",a:["dbus-sync.service","dbus-sync"],l:5,hint:"The PATH record with nametype=CREATE."},
  {q:"auid=4294967295 on the web shell's commands means…",o:["The attacker is root","There is no login session: a service (the web server) ran it","The audit log is corrupted","The user has UID 4294967295"],ans:1,l:2,hint:"Field decoder: auid."}]},
 "lin-exfil":{code:"CASE-0711",tag:"Midnight Backup",qs:[
  {q:"Which file did the attacker read the database password from?",a:["wp-config.php","/var/www/html/wp-config.php"],l:0,hint:"The first command in .bash_history."},
  {q:"Which tool uploaded the archive?",a:["rclone"],l:3,hint:"audit EXECVE a0."},
  {q:"What password protects the zip? (you will need it as evidence)",a:["n0tyours!"],l:2,hint:"The zip -P argument."},
  {q:"Which IP received the upload?",a:["198.51.100.90"],l:4,hint:"laddr in the SOCKADDR record."}]}
};

/* Normal activity used as decoys in "Spot the attacker" */
const BENIGN={
 Windows:[
  {src:"Sysmon",eid:1,s:"svchost.exe started by services.exe",note:"svchost.exe from System32 with services.exe as parent is how Windows normally starts services.",f:{Image:"C:\\Windows\\System32\\svchost.exe",CommandLine:"C:\\Windows\\system32\\svchost.exe -k netsvcs -p -s Schedule",ParentImage:"C:\\Windows\\System32\\services.exe",User:"NT AUTHORITY\\SYSTEM"}},
  {src:"Security",eid:4624,s:"Interactive logon at the desk",note:"Logon type 2 from the user's own workstation at the start of the day is ordinary.",f:{TargetUserName:"j.harrison",LogonType:"2",WorkstationName:"WS-FIN-0142",IpAddress:"127.0.0.1",AuthenticationPackageName:"Negotiate"}},
  {src:"Sysmon",eid:11,s:"Spreadsheet downloaded by Edge",note:"A browser saving an .xlsx to Downloads is normal; nothing executed.",f:{Image:"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",TargetFilename:"C:\\Users\\j.harrison\\Downloads\\Q4_report.xlsx",User:"CORP\\j.harrison"}},
  {src:"Sysmon",eid:1,s:"Excel opened by the user",note:"Excel started by explorer.exe (a double-click) with a document argument is expected.",f:{Image:"C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE",CommandLine:"\"EXCEL.EXE\" \"C:\\Users\\j.harrison\\Downloads\\Q4_report.xlsx\"",ParentImage:"C:\\Windows\\explorer.exe",User:"CORP\\j.harrison"}},
  {src:"Sysmon",eid:22,s:"Outlook resolves Microsoft 365",note:"Outlook looking up its own mail service is routine.",f:{Image:"C:\\Program Files\\Microsoft Office\\root\\Office16\\OUTLOOK.EXE",QueryName:"outlook.office365.com",QueryStatus:"0"}},
  {src:"System",eid:7036,s:"Windows Update service running",note:"Update services changing state during patch windows is expected.",f:{param1:"Windows Update",param2:"running"}},
  {src:"Security",eid:4634,s:"User logged off",note:"Logoffs pair with logons; on their own they say nothing suspicious.",f:{TargetUserName:"j.harrison",LogonType:"2"}},
  {src:"Sysmon",eid:3,s:"Teams connects over 443",note:"A signed collaboration app talking HTTPS to its vendor is normal traffic.",f:{Image:"C:\\Users\\j.harrison\\AppData\\Local\\Microsoft\\Teams\\current\\Teams.exe",DestinationHostname:"teams.microsoft.com",DestinationPort:"443",Initiated:"true"}},
  {src:"Security",eid:4688,s:"Group Policy refresh",note:"gpupdate run by the system on schedule keeps policies current.",f:{NewProcessName:"C:\\Windows\\System32\\gpupdate.exe",CommandLine:"gpupdate /target:computer",SubjectUserName:"WS-FIN-0142$"}}
 ],
 Linux:[
  {src:"auth.log",s:"Ansible logs in with its key from the bastion",note:"Automation accounts using keys from an internal bastion host are expected.",raw:"Dec 21 06:00:02 db-backup-01 sshd[1182]: Accepted publickey for ansible from 10.20.0.5 port 44102 ssh2: ED25519 SHA256:p2Lw0Xh1cY8mVb3TqN7eR4uK6sJ9dZ1aF5gH0iO2kE4"},
  {src:"syslog",s:"Hourly cron jobs",note:"run-parts executing /etc/cron.hourly is a standard system job.",raw:"Dec 21 07:17:01 db-backup-01 CRON[2210]: (root) CMD (cd / && run-parts --report /etc/cron.hourly)"},
  {src:"syslog",s:"apt daily download",note:"Package update timers start every day.",raw:"Dec 21 06:25:11 web-prod-03 systemd[1]: Starting apt-daily.service - Daily apt download activities..."},
  {src:"access.log",s:"Visitor loads the home page",note:"A browser GET of the home page with a 200 is ordinary web traffic.",raw:"10.20.8.14 - - [21/Dec/2026:10:02:44 +0000] \"GET /index.php HTTP/1.1\" 200 5320 \"-\" \"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36\""},
  {src:"audit.log",s:"Admin lists the web root",note:"Listing a directory is harmless.",raw:"type=EXECVE msg=audit(1766311200.101:4401): argc=3 a0=\"ls\" a1=\"-la\" a2=\"/var/www/html\""},
  {src:"auth.log",s:"Ansible runs apt-get update with sudo",note:"Configuration management updating packages through sudo is expected for this account.",raw:"Dec 21 06:00:05 db-backup-01 sudo:  ansible : TTY=unknown ; PWD=/home/ansible ; USER=root ; COMMAND=/usr/bin/apt-get update"},
  {src:"auth.log",s:"Cron session opened",note:"PAM sessions for cron are created every time a job runs.",raw:"Dec 21 07:17:01 db-backup-01 CRON[2209]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)"},
  {src:"syslog",s:"Filesystem remounted",note:"Kernel messages about mounts are routine at boot.",raw:"Dec 21 05:58:40 app-db-02 kernel: [    4.123551] EXT4-fs (sda1): re-mounted. Opts: errors=remount-ro. Quota mode: none."}
 ]
};

const RANKS=[[0,"Rookie"],[150,"Analyst Trainee"],[400,"SOC Analyst I"],[800,"Threat Hunter"],[1400,"Senior Hunter"],[2200,"IntelHunt Master"]];

const BADGES=[
 ["first","First catch","Answer your first question correctly",s=>s.correct>=1],
 ["det10","Log reader","10 correct answers in Log Detective",s=>s.det>=10],
 ["det50","Log whisperer","50 correct answers in Log Detective",s=>s.det>=50],
 ["spot5","Sharp eye","Win Spot the Attacker 5 times",s=>s.spot>=5],
 ["case1","Case closed","Close your first Case File",s=>Object.values(s.closed||{}).filter(Boolean).length>=1],
 ["case7","Chief detective","Close all seven Case Files",s=>Object.values(s.closed||{}).filter(Boolean).length>=7],
 ["sprint15","Sprinter","15 or more correct in one Event ID Sprint",s=>s.sprintBest>=15],
 ["order","Storyteller","Rebuild an attack in perfect order",s=>s.perfectOrder>=1],
 ["cards","Field expert","Mark every field flashcard as known",s=>(s.known||[]).length>=Object.keys(FIELD_HELP).length],
 ["report","Report writer","Score 90% or more on an intern case study",s=>s.report90>=1],
 ["streak3","On fire","Practice three days in a row",s=>s.streak>=3],
 ["daily5","Habit","Solve five daily challenges",s=>s.dailies>=5],
 ["path","Ready for shift","Complete the 30-day intern path",s=>s.pathDone>=1]
];

/* 30-day path. auto(state) marks a task done automatically; otherwise interns tick it. */
const PATH=[
 {w:"Week 1",t:"Foundations",tasks:[
  ["p11","Read the Platform Guide","guide"],["p12","Study Incidents and Causality View in the XSIAM Deep Dive","x:causality"],["p13","Learn the logon types and 10 Event IDs","events"],
  ["p14","Get 10 correct in Log Detective","academy",s=>s.det>=10],["p15","Mark 20 field flashcards as known","academy",s=>(s.known||[]).length>=20]]},
 {w:"Week 2",t:"Reading logs",tasks:[
  ["p21","Replay all four Windows scenarios in the Log Lab","logs"],["p22","Replay all three Linux scenarios","logs"],["p23","Close two Case Files","academy",s=>Object.values(s.closed||{}).filter(Boolean).length>=2],
  ["p24","Parse an auth.log burst in the Log Parser","logparse"],["p25","Win Spot the Attacker five times","academy",s=>s.spot>=5]]},
 {w:"Week 3",t:"Hunting",tasks:[
  ["p31","Write three hunts with Ask → XQL","ask"],["p32","Run every pattern in the XQL Reference","xql"],["p33","Decode three command lines in the Command Analyzer","cmd"],
  ["p34","Study the eight critical alerts on the Command Center","home"],["p35","Rebuild an attack in perfect order","academy",s=>s.perfectOrder>=1]]},
 {w:"Week 4",t:"Ready for shift",tasks:[
  ["p41","Correlate a full incident in the Incident Correlator","correlate"],["p42","Score three verdicts in the Verdict Copilot","copilot"],["p43","Write an intern case study that scores 90%","report",s=>s.report90>=1],
  ["p44","Close all seven Case Files","academy",s=>Object.values(s.closed||{}).filter(Boolean).length>=7],["p45","Present one case to your mentor","academy"]]}
];
