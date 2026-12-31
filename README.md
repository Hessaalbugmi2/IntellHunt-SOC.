# IntelHunt — SOC Threat Intelligence & Hunting Platform

© Hessa Albaqami. All rights reserved. Status: under development.

IntelHunt turns any alert name into a complete hunting plan for Cortex XSIAM: explanation, MITRE ATT&CK mapping, insights, the exact XSIAM views to check (and what to look for in each), ready XQL queries, false-positive notes, escalation criteria and a response playbook.

## Run it
No build step and no server needed.

1. Open this folder in Visual Studio Code.
2. Open `index.html` in a browser (double-click it), or install the **Live Server** extension and click **Go Live** for auto-reload while editing.

An internet connection is only used for Google Fonts; everything else is local.

### Publish on GitHub Pages
1. Push this folder to a GitHub repository (`index.html` stays at the root).
2. In the repository go to **Settings → Pages**, set **Source** to *Deploy from a branch*, pick `main` and `/ (root)`, then **Save**.
3. The site appears at `https://<your-username>.github.io/<repository-name>/` after a minute or two.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

## Documentation
| File | What it is |
|---|---|
| [`docs/IntelHunt-Documentation.pdf`](docs/IntelHunt-Documentation.pdf) | Full project documentation (66 pages) |
| [`docs/presentation-script.md`](docs/presentation-script.md) | 5-minute presentation script, English and Arabic |
| [`docs/presentation-script.pdf`](docs/presentation-script.pdf) | The same script as a themed PDF |

## Project structure
```
IntelHunt/
├── index.html                  Page layout and all views
├── assets/css/styles.css       Classic dark theme (tokens at the top)
├── assets/js/data-alerts.js    Alert library part 1, tactics, XSIAM locations, categories
├── assets/js/data-alerts-2.js  Alert library part 2 + category deep-dives & response playbooks
├── assets/js/data-knowledge.js XSIAM deep dive, XQL reference, Event IDs, guide, command-analyzer rules
├── assets/js/data-logs.js      Log Lab scenarios (sample Windows & Linux logs), field meanings, XSIAM field map
├── assets/js/diagrams.js       Diagram engine (mind maps, flows, chevrons, trees, timelines)
├── assets/js/app.js            Application logic
├── assets/js/logs.js           Log Lab and Log Parser logic
├── assets/js/data-academy.js   Case files, decoy logs, ranks, badges, 30-day path
├── assets/js/academy.js        Intern Academy games
├── docs/                       Documentation PDF and presentation script
├── LICENSE                     All rights reserved
└── .nojekyll                   Lets GitHub Pages serve the files as they are
```

## Features
| Area | Tool | What it does |
|---|---|---|
| Overview | Command Center | Stats, quick search, critical alerts, recently opened |
| Investigate | Alert Hunt | 105 alerts across 12 categories / 12 MITRE tactics with full hunt guides |
| Investigate | Log Lab | 7 attack scenarios as realistic Windows (Sysmon, Security, System, PowerShell, Defender) and Linux (auth.log, auditd, syslog, nginx, bash history) logs: replay, decode each line, hunt it |
| Investigate | Incident Correlator | Kill-chain coverage, attack hypothesis, attack story, what to hunt next |
| Investigate | Verdict Copilot | Evidence-weighted score and a decision path in XSIAM |
| Automate | Ask → XQL | Plain English to XQL, with every line explained |
| Automate | Command Analyzer | Decodes base64 / encoded PowerShell, scores it, maps findings to MITRE |
| Automate | Log Parser | Parses Windows XML / rendered events, JSON, syslog, auth.log, auditd (hex args decoded) and web logs; bulk mode summarizes IPs, accounts and brute-force success |
| Automate | IOC Hunter | Extracts and refangs indicators, builds fleet-wide hunts, copies defanged lists |
| Automate | Report Builder | Three templates (incident report, executive brief, intern case study), load any Log Lab scenario, text or Markdown output, live quality coach with grade |
| Train | Intern Academy | Daily challenge, Log Detective, Spot the Attacker, 7 Case Files, Event ID Sprint, Rebuild the Attack, field flashcards, XP ranks, 13 badges and a 30-day intern path |
| Knowledge | XSIAM Deep Dive | Every XSIAM module: where it is, what it does, insights, tips |
| Knowledge | XQL Reference | Stages, functions, key fields, hunting patterns |
| Knowledge | Event ID Reference | 40 Windows events with SOC context and one-click hunts |
| Knowledge | Platform Guide | Daily workflow, triage questions, pivot map, investigation notes |
| Knowledge | ATT&CK Map | All alerts on the MITRE matrix |

On phones the navigation is a compact top bar with a slide-in menu.

Shortcuts: `Ctrl+K` command palette, `/` focus search, `Esc` close.

## Adding an alert
Append an object to `A.push(...)` in `assets/js/data-alerts-2.js`:

```js
{n:"Alert name", k:"search keywords", c:"Category", ta:"TA0002", t:"T1059.001", tn:"Technique name", s:"High",
 sum:"What the alert means.",
 ins:["Insight 1","Insight 2","Insight 3"],
 w:[["cgo","What to look for in Causality View"],["xql","What to look for in Query Builder"]],
 x:[["Query title", X("24h") + `| filter ...`]],
 fp:"Common false positive.", esc:"When to escalate."}
```
Location keys for `w` are defined in the `L` object (`inc, art, cgo, tl, xql, tim, asset, ident, net, ac, lt, pb, ins, exec, rules, wr, vuln`).

## Notes
- Queries use native XSIAM data: `xdr_data` (agent telemetry) and the XDM data model. Field availability depends on the data sources enabled in your tenant.
- XSIAM menu names can differ slightly between versions.
- Saved items (recent alerts, shift log) stay in your browser's local storage.

## Sample data
All Log Lab logs are fictional samples: hosts and users under corp.example, IPs from the documentation ranges 198.51.100.0/24 and 203.0.113.0/24, generated hashes.

## License
© Hessa Albaqami. All rights reserved. See [LICENSE](LICENSE).
