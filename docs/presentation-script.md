# IntelHunt 5-minute presentation script

Hessa Albaqami · December 2026

## Running order

Five parts, one minute each. The demo carries the talk: keep IntelHunt open and click as you speak.

| Time | Part | On screen |
| --- | --- | --- |
| 0:00–0:40 | The problem | Command Center |
| 0:40–1:30 | Alert Hunt | Search “LSASS”, scroll the insight map, hunt path and XQL |
| 1:30–2:30 | Log Lab and Log Parser | Replay “Phishing macro to credential theft”, click the lsass.exe line |
| 2:30–3:30 | From verdict to report | Verdict Copilot → Add verdict to report → quality coach grade |
| 3:30–4:30 | Intern Academy | Today’s challenge, Case Files, 30-day path |
| 4:30–5:00 | Close and the ask | Back to Command Center |

## English script

About 640 words, about five minutes at a calm pace. Lines in *\[brackets\]* are what you click; don’t read them aloud.

### 1. The problem (0:00–0:40)

*\[Command Center open\]*

Good morning. When an alert fires in XSIAM, an analyst has to answer three questions fast: what does it mean, where do I look, and is it real? Today that knowledge is spread across MITRE, documentation, runbooks and whoever is senior on shift. New analysts lose time, and experienced analysts repeat the same steps every day.

I built IntelHunt to put all of that in one place. It’s still under development, and I’d like your feedback.

### 2. Alert Hunt (0:40–1:30)

*\[Type “LSASS” in the search, open “Credential Dumping via LSASS Access”\]*

You type an alert name, and you get a complete hunting plan. Here is the category and the MITRE technique. This insight map shows what the alert can tell you once you investigate it.

*\[Scroll to the hunt path\]*

This is the part I care most about: exactly where to go in XSIAM, in order, and what to look for at each step. Then ready XQL queries. I type the host name once and every query fills in. There are 105 alerts across all twelve MITRE tactics.

### 3. Log Lab and Log Parser (1:30–2:30)

*\[Open Log Lab, pick “Phishing macro to credential theft”, press Replay attack\]*

Alerts tell you something happened. Logs tell you exactly what happened. The Log Lab has seven attack scenarios, written as realistic Windows and Linux logs: Sysmon, Security events, auth.log, auditd and web logs.

*\[Click the “lsass.exe opened with 0x1010” line\]*

Click any line and it’s decoded. Every field is explained, here GrantedAccess 0x1010 is the mask credential dumpers use, and you get the matching hunt guide and the XQL to find it in XSIAM. The Log Parser does the same for any log you paste from a real case.

### 4. From verdict to report (2:30–3:30)

*\[Open Verdict Copilot, tick two pieces of evidence, click Add verdict to report\]*

Once you’ve investigated, the Verdict Copilot turns your evidence into a score and a clear next step: contain, investigate further, or close.

*\[Report Builder opens; point at the quality coach\]*

One click sends it to the Report Builder. There are three templates: a full incident report, a one-page executive brief, and an intern case study. This quality coach grades the report as you write and tells you exactly what’s missing, so every report that reaches you is complete.

### 5. Intern Academy (3:30–4:30)

*\[Open Intern Academy\]*

This part is for our interns. Instead of reading documents, you learn by playing with real-looking logs. There’s a daily challenge to keep your streak, Log Detective questions, Spot the Attacker among normal logs, and seven Case Files to investigate and close.

*\[Point at the 30-day path\]*

There’s a 30-day path, from foundations to ready for shift. You earn XP, ranks and badges. Every wrong answer opens the exact log line so you learn from it. The final step is writing a case study that scores 90 percent.

### 6. Close and the ask (4:30–5:00)

*\[Back to Command Center\]*

So, IntelHunt helps analysts work faster, keeps reports consistent, and gives interns a clear way to grow. I’d like to ask for two things: let the interns use the Academy for the next month, and let me add our own alerts and use cases to the library. Thank you. I’m happy to take questions.

## السكربت بالعربي

نفس المحتوى ونفس التوقيت، بلهجة طبيعية والمصطلحات التقنية بالإنجليزي. اللي بين *\[أقواس\]* هو اللي تضغطين عليه، لا تقرينه.

### ١. المشكلة (0:00–0:40)

*\[افتحي Command Center\]*

صباح الخير. لما يطلع أليرت في XSIAM، المحلل لازم يجاوب على ثلاث أسئلة بسرعة: وش معناه؟ وين أدوّر؟ وهل هو حقيقي؟ هالمعلومات اليوم متوزعة بين MITRE والـ documentation والـ runbooks وخبرة الأشخاص اللي في الشفت. المحلل الجديد يضيع وقته، والمحلل القديم يكرر نفس الخطوات كل يوم.

عشان كذا سويت IntelHunt، يجمع كل هذا في مكان واحد. المنصة لسا تحت التطوير، ويهمني أسمع رأيكم.

### ٢. Alert Hunt (0:40–1:30)

*\[اكتبي "LSASS" في البحث وافتحي "Credential Dumping via LSASS Access"\]*

تكتب اسم الأليرت، ويطلع لك hunting plan كامل. هنا الكاتيجوري والـ MITRE technique، وهذي الـ insight map توضح وش المعلومات اللي يعطيك إياها الأليرت.

*\[انزلي للـ hunt path\]*

وهذا أهم جزء بالنسبة لي: وين تروح في XSIAM بالترتيب، ووش تدوّر عليه في كل خطوة. وبعدها استعلامات XQL جاهزة، أكتب اسم الجهاز مرة وحدة وكل الاستعلامات تتعبى. فيها 105 أليرت تغطي الـ 12 tactic كلها في MITRE.

### ٣. Log Lab و Log Parser (1:30–2:30)

*\[افتحي Log Lab، اختاري "Phishing macro to credential theft"، واضغطي Replay attack\]*

الأليرت يقولك إن فيه شي صار. اللوقز تقولك وش اللي صار بالضبط. الـ Log Lab فيها سبع سيناريوهات هجوم، مكتوبة كلوقز ويندوز ولينكس واقعية: Sysmon و Security events و auth.log و auditd والـ web logs.

*\[اضغطي على سطر "lsass.exe opened with 0x1010"\]*

تضغط على أي سطر ويتفك لك. كل field مشروح، مثلاً GrantedAccess 0x1010 هو الـ mask اللي تستخدمه أدوات سحب الـ credentials، ويعطيك الـ hunt guide المناسب والـ XQL عشان تلقاه في XSIAM. والـ Log Parser يسوي نفس الشي لأي لوق تلصقه من حالة حقيقية.

### ٤. من القرار إلى التقرير (2:30–3:30)

*\[افتحي Verdict Copilot، اختاري دليلين، واضغطي Add verdict to report\]*

بعد ما تحقق، الـ Verdict Copilot يحول الأدلة إلى score وخطوة واضحة: contain، أو كمّل التحقيق، أو سكّر الحالة.

*\[يفتح Report Builder، أشيري على الـ quality coach\]*

بضغطة وحدة يروح للـ Report Builder. فيه ثلاث قوالب: incident report كامل، و executive brief صفحة وحدة، و intern case study. والـ quality coach هذا يقيّم التقرير وأنت تكتب ويقولك وش الناقص بالضبط، فكل تقرير يوصلكم يكون كامل.

### ٥. Intern Academy (3:30–4:30)

*\[افتحي Intern Academy\]*

هذا الجزء للانترنز. بدل ما تقرون documents، تتعلمون وأنتم تلعبون على لوقز واقعية. فيه daily challenge تحافظون فيه على الـ streak، وأسئلة Log Detective، و Spot the Attacker بين لوقز طبيعية، وسبع Case Files تحققون فيها وتسكرونها.

*\[أشيري على الـ 30-day path\]*

وفيه خطة 30 يوم، من الأساسيات لين تكونون جاهزين للشفت. تجمعون XP ورتب و badges، وأي إجابة غلط تفتح لكم سطر اللوق نفسه عشان تتعلمون منه. والخطوة الأخيرة إنكم تكتبون case study ياخذ 90%.

### ٦. الخاتمة والطلب (4:30–5:00)

*\[ارجعي للـ Command Center\]*

باختصار، IntelHunt يخلي المحلل أسرع، ويخلي التقارير ثابتة وكاملة، ويعطي الانترنز طريق واضح يتطورون فيه. وعندي طلبين: نخلي الانترنز يستخدمون الـ Academy الشهر الجاي، وتسمحون لي أضيف أليرتاتنا والـ use cases حقتنا للمكتبة. شكراً لكم، وأسمع أسئلتكم.

## Demo checklist and backup plan

Do the night before and 10 minutes before you start. The platform runs offline from `index.html`, so Wi-Fi isn’t needed once the fonts are cached.

### The night before

- [ ] Unzip IntelHunt.zip on the presenting laptop and open `index.html` in Chrome
- [ ] Run the full demo once with a timer; cut words, not clicks, if you pass 5:00
- [ ] Copy the zip and the documentation PDF to a USB drive and your phone

### 10 minutes before

- [ ] Open IntelHunt in one tab, on Command Center, browser zoom at 110–125% so the back row can read it
- [ ] Close other tabs, mute notifications, turn on Do Not Disturb
- [ ] Academy: use Reset progress so interns see a fresh start, or keep a few badges to show what they can earn
- [ ] Open Log Lab once and replay “Phishing macro to credential theft” so it’s fast on stage
- [ ] Type a host name in Alert Hunt so the XQL fills in when you show it

### If something goes wrong

| Problem | What to do |
| --- | --- |
| Laptop or projector fails | Present from the documentation PDF; section 05 covers the Academy and Report Builder |
| A page looks broken | Refresh; progress stays in the browser |
| Running long at 3:30 | Skip Spot the Attacker and the 30-day path, go straight to the close |
| Search returns nothing | Clear the box and type “lsass” in lower case |

## Likely questions and answers

Short answers you can say in one breath, in English and Arabic.

| Question | Answer (English) | الجواب |
| --- | --- | --- |
| Is this real customer data? | No. Every log is fictional sample data: corp.example and documentation IP ranges. Nothing about clients or vendors. | لا، كل اللوقز أمثلة وهمية، وما فيها أي شي عن العملاء أو الـ vendors. |
| Does it connect to our XSIAM? | Not yet. It generates the XQL; you copy it into XSIAM and run it there. | لسا، هو يطلع الـ XQL وأنت تنسخه وتشغله في XSIAM. |
| Will the queries work as they are? | They use native fields: dataset = xdr\_data and the XDM data model. Test them on our tenant first, since field coverage depends on which data sources are onboarded. | تستخدم fields أصلية من xdr\_data و XDM، بس نجربها على الـ tenant حقنا أول. |
| Where is intern progress saved? | In each intern’s own browser. Clearing browser data or switching laptops starts over. | في متصفح كل انترن، لو مسح البيانات أو غيّر الجهاز يبدأ من جديد. |
| Can we add our own alerts? | Yes. Alerts are plain data files; adding one is a new entry, no rebuild. | إيه، الأليرتات في ملفات data بسيطة، نضيف entry جديد بدون build. |
| Does the Copilot use AI? | It’s rule-based scoring on the evidence you tick, so the same evidence always gives the same verdict. | يعتمد على rules و scoring للأدلة، فنفس الأدلة تعطي نفس النتيجة دايماً. |
| How do interns get it? | Share the zip; it opens in any browser with no install. | نرسل لهم الـ zip ويفتح في أي متصفح بدون تثبيت. |
| What’s next? | Add our own use cases, a shared leaderboard for interns, and feedback from this month’s pilot. | نضيف الـ use cases حقتنا، و leaderboard مشترك للانترنز، وناخذ ملاحظات التجربة هالشهر. |

If you don’t know an answer, say: “Good question, I’ll check and come back to you today.”
