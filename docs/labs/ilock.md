# Lab spec: `ilock` (Interlocking: from the mechanical interlock to blocking logic · التعشيق: من القفل الميكانيكي إلى منطق الحجب)

Status: **released 2026-12-13 (D-094)** after independent review rounds 1–3 (research/REVIEW-ilock-r1.md, -r2.md, -r3.md; the last with no Critical or Important).
Type: **concept lab** (predict first), opened by a "but… so…" chain screen (docs/METHOD-but-so.md), like `tprot`.
Engine: `src/engine/interlock.ts` (deterministic, integers and booleans only). Cross-check: `validation/check_ilock.py` (L-01…L-05, B-01, Q-01…Q-03; about 42 600 comparisons).
Terms: docs/terms.md §B16 (new rows, pending owner sign-off); T173 «القفل الميكانيكي» reused.
Owner request (2026-12-13): "Add the interlock concept. If interlocking has several meanings or types (mechanical, key/trapped-key, electrical, protection/logic interlocks such as blocking schemes), cover them all, in the same 'but… so…' build-up style."

## 0. Values, rules, sources and status

| Rule or value | Used as | Source | Status (chip) |
|---|---|---|---|
| Disconnector only with the CB open; CB only with the disconnector in a definite position; interlock-controlled compartment only dead and earthed; padlock provisions; earthing through the CB secured against opening; 50-attempt type test | chain 1–3, screen 2 mechanical layer, «للمتقدمين» | OP-45: IS/IEC 62271-200:2003 cl. 5.11, 5.102.3, 6.102.2 (read; same file as research/15 R15-09) | V `IL.mandatory` |
| No direct ON↔Earth; cable box only when earthed; no switching ON with the cover open | mechanical layer | KSA-08 / R15-01: SEC 32-SDMS-01 Rev.03 §5.5 | V `IL.sec` |
| Non-mechanical interlocks: no improper situation on lack of auxiliary supply; emergency manual means identified, with procedures | chain 8, screen 2 electrical layer (aux supply, design) | OP-45 cl. 5.11 last paragraph | V `IL.aux` |
| Prove dead with a tested detector before earthing and at the point of work, whatever interlocks are fitted; VPIS is an indication | screen 3 procedure step, result sentence, «افهم» table | OP-08 §10.5, OP-13 | V `IL.prove` |
| Interlocks not overridden; override by separate approved procedure | bypass option, «للمتقدمين» | OP-08 §10.2 | V `IL.override` |
| A key is freed only in the safe state and trapped while the next device is unsafe; exchange box for several entry points | chain 4–6, screens 2–3 | OP-43 Castell transformer interlocking application note (read); OP-15/OP-44 (snippet) | Vs `IL.keyNote` |
| The exact locks: key L in the LV breaker lock; the earthing lock takes L and frees S; the door opens with S | screens 2–3 | lab assumption (one public pattern; real schemes differ) | A `IL.keyLocks` |
| Smart RMU: low SF6 blocks closing / all electrical operation; Local blocks remote | «للمتقدمين» | R15-03 SEC 32-SDMS-13 | V `IL.smart` |
| Reverse blocking: the incomer trips with a short delay unless a feeder that picks up blocks it; time-graded stage stays as backup | chain 9, screen 4 | PR-33 Siemens 7SK80 (read), PR-34 SEL fast bus tripping (read) | Vs `IL.blocking` |
| Short delay > block arrival (start, output contact, channel, input recognition) + margin; blocking leans to dependability, permissive to security | chain 10, screen 4, «افهم», «للمتقدمين» | PR-35 Pond/Lu/Mack (read), PR-32 ABB REX 521 (read, scrambled) | Vs `IL.race` |
| Lost block → the bus relay trips on its fast element; revert to backup on missing data; monitor the channel | chain 11, screen 4 (wire cut) | PR-34 | Vs `IL.lossOfBlock` |
| Times: start 40 ms, output 5 ms, aux relay 10 ms, network message 4 ms, input 10 ms, margin 20 ms, CB 60 ms, graded incomer 500 ms | screen 4 defaults, «افهم» E1 | lab assumption shaped on PR-32 (40 ms start, 10 ms input, 20 ms margin, ≈100 ms) | A `IL.times`, `IL.lan` |
| Intertripping trips the remote breaker when local protection cannot | chain 12 | PR-37 NPAG (snippet) | S `IL.intertrip` |
| Auto-reclose not applied on cables (cable faults permanent) | chain 13, screen 5 | PR-19, PR-20 (snippet), PR-18 | S `IL.reclose` |
| Synchronism check: live/live, ΔU, slip, angle, held for a time | chain 14, screen 5 | PR-38 (snippet) | S `IL.sync` |
| A relay cannot tell a failed VT supply from a true dead bus | chain 15 | PR-36 Calero/Danninger/Manson, IEEE PCIC 2023 (read) | V `IL.deadBus` |

Nothing from any employer; no SEC/Qiyas branding beyond citing SEC's public specifications as the other labs do. Safety wording as the RMU pages: generic training, never live work, never defeat an interlock (banner on «جرّب»).

## 1. Objectives → SkillIds

| SkillId | Objective (ar) | Objective (en) |
|---|---|---|
| `ilock.chain` | تشرح لماذا يوجد كل نوع من التعشيق: الكسر الذي يصلحه. | Explain why each kind of interlock exists: the break it fixes. |
| `ilock.seq` | تتنبّأ أيّ طبقة تمنع أيّ عملية خطأ على خط تغذية، وما لا يصل إليه القفل الميكانيكي. | Predict which layer refuses which wrong operation on a line-up, and what the mechanical interlock cannot reach. |
| `ilock.key` | تنفّذ تسلسل نقل المفاتيح المحتجزة لدخول المحوّل وإعادته. | Carry out a trapped-key transfer sequence to enter a transformer and restore it. |
| `ilock.block` | تحسب أقصر تأخير انتقائي في الحجب العكسي، وما يوفّره، وأطول قناة مسموحة. | Compute the shortest selective delay of reverse blocking, what it saves, and the longest channel allowed. |
| `ilock.pick` | تختار الطبقة المناسبة لكل خطر، ومتى يبقى الإجراء وحده. | Pick the right layer for each hazard, and when only the procedure remains. |

## 2. The chain (screen 1)

Goal: stop the wrong move at the wrong time, by a person or by the protection (no earthing of a live part, no disconnector under load, no access to a part that may be live, no tripping wider or slower than needed, no fault left fed, no closing onto a fault or between two sides that disagree). Simplest build: equipment operated by hand and a trained operator with a written switching schedule.

| # | But… | So you add… | Name | Predict | Screen |
|---|---|---|---|---|---|
| 1 | One human slip at the wrong moment and nothing stops it | a mechanism in the switch making the wrong move impossible | القفل الميكانيكي | ✓ | — |
| 2 | In a breaker panel the disconnector can open under load (two devices) | a mechanical link between breaker and disconnector | تعشيق القاطع ومفتاح العزل | ✓ | 2 |
| 3 | Covers are free: opened before earthing, or the earth removed behind them | cover tied to the earthing | تعشيق الغطاء: حجرة محكومة بالتعشيق | ✓ | 2 |
| 4 | Mechanical interlocks reach one panel; door and LV breaker are separate; LV backfeed | metal keys freed in the safe state, trapped while unsafe | التعشيق بالمفاتيح المحتجزة | waits for screen 2 (C1, C2) | 2 |
| 5 | One key proves one condition; access needs two | a lock that takes one key and gives another | تبادل المفاتيح | waits for screen 3 (C3, C4) | 3 |
| 6 | A spare key defeats the system | unique codes, no uncontrolled copies, master key held | مفاتيح مرمّزة مضبوطة | ✓ | 3 |
| 7 | Keys are slow, need a hand on site; remote commands have none | auxiliary contacts in operating circuits, bay/station logic | التعشيق الكهربائي | ✓ | — |
| 8 | Lost auxiliary supply removes a "block when energised" interlock | permit only on a positive energised condition; emergency means marked | تصميم يفشل إلى المنع | ✓ | 2 |
| 9 | (left break) Protection decides alone; a graded incomer leaves a busbar fault burning | feeder relays signal the incomer to wait; no signal → short delay | الحجب العكسي لحماية القضبان | ✓ | 4 |
| 10 | The short delay races the signal | delay > worst arrival + margin | هامش زمن الحجب | waits for screen 4 (C5, C6) | 4 |
| 11 | A cut wire or a feeder relay out of service: no block, overtrip | continuous channel supervision | مراقبة قناة الحجب | waits for screen 4 | 4 |
| 12 | Blocking trips the right breaker fast, but another source on the feeder keeps feeding the fault or an island | a trip command to a distant breaker | الفصل البيني (Intertrip) | ✓ | — |
| 13 | The fault is cut off from every source, but the feeder breaker recloses onto a permanent cable fault | reclose banned on cable sections and after a manual close onto a fault | حجب إعادة الإغلاق | ✓ | — |
| 14 | Closing between two live parts out of step | synchronism check before every close | فحص التزامن (25) | ✓ | — |
| 15 | "No voltage" may be a blown VT fuse | dead-side closing only with independent confirmation | الإشراف على الإغلاق على قضبان ميتة | ✓ | — |

11 of 15 steps carry a predict check (keys spread over positions 0/1/2 and length ranks; each wrong option has its own note); the other four wait for the screen whose items predict them (`ButSoStep.needs`, METHOD §5.1). Result: four layers, each with its reach and failure, each designed to fail safe; the procedure stays above them all, not after them: the switching schedule, proving dead before earthing and at the point of work every time (an interlock refuses a wrong order, it never proves a conductor dead), the permit to work, and what no layer can see (the far end of the cable) (review r1 C-1). Summary table at the end and in «افهم».

## 3. Simulator screens

- **Screen 2, the line-up.** Predict (MCQ, `ilock.seq`): C1 mechanical interlocks only, LV breaker closed, generator running, open CB and disconnector, earth the cable side → **you earth a cable the generator feeds back**; C2 what can tie the transformer door to the RMU earthing → **a metal key freed by the earthing and trapped in the door lock**. The LV-side generator runs in parallel with the grid (it synchronises itself when it starts) and keeps feeding the board, and through a closed LV breaker the transformer, when the grid side opens (review r2 N-1); closing the CB onto the transformer it backfeeds, or the LV breaker while both run, is an unsynchronised close (hazard `close-unsync`, refused only by the electrical layer: review r1 I-1). Then: layer toggles (mechanical, electrical, and keys only once screen 3 is open, because the locks' refusals answer C3/C4: review r1 I-2; with electrical: auxiliary supply healthy/lost, design "permits only when energised"/"prevents when energised", bypass), six device cards (tee-off CB, 3-position disconnector, cable cover, transformer door, LV breaker, LV-side generator (in parallel with the grid)) with their operations, the keys L and S, and live chips (transformer, tee-off cable). Every operation answers: refused (by which layer first, and which others), done, or **allowed and dangerous** (named hazard). Five "see for yourself" lamps: mechanical refuses the disconnector under load; backfeed earthing passes with mechanical only; keys refuse earthing without L; lost supply + "prevents" design lets a mistake through; lost supply + "permits" design refuses.
- **Screen 3, the keys.** Predict (`ilock.key`): C3 first step from normal service → **open the LV breaker to free key L**; C4 what stops closing the LV breaker with the door open → **L trapped in the earthing lock, which stays on while S is in the door**. Then the task (mechanical + keys, LV generator running in parallel with the grid): reach the open door and restore with no hazard. On top of the keys the procedure: proving dead at the tee-off cable before earthing and at the transformer before the door (a dead reading stays valid while CB, disconnector, LV breaker and generator are unchanged), so the keys never stand in for proving dead (review r1 C-1). Goal lamps; moves, refusals and hazards counted; evidence on the first safe door opening with ≤ 2 refusals; the restore must stop the generator before closing the LV breaker (I-1); after a hazard during the restore a note asks for a fresh start (r2 m-5); the detector panel sits above the line-up (r2 m-6). An uncontrolled spare key option shows the defeat (closing the LV breaker onto the earth with the door open).
- **Screen 4, blocking.** Predict (`ilock.block`): C5 start 30 ms, output 5 ms, wire 0 ms, input 10 ms, margin 20 ms → **65 ms** (wrong map: 45 without margin, 35 without start); C6 the blocking wire of feeder 3 is cut, the fault is on feeder 2 → **feeder 2's block arrives, it trips alone, and the defect stays hidden** (it bites only on a feeder-3 fault; reworded after review r1 I-3, as the glossary and the chain state the overtrip principle). Then sliders (start, output, input, margin, incomer delay), path (wire 0 / auxiliary relay 10 / network message 4 ms), a time bar (LTR in both languages) and legend, readouts (arrival, shortest selective delay, busbar clearing with blocking, without blocking), lamps (selective, full margin), and a fault option (none / wire cut / feeder breaker fails) with the outcome sentence (selective, no margin, overtrip, backup).
- **Screen 5, which interlock?** Seven hazards, one select each (mechanical, keys, electrical, protection logic, procedure alone); check gives each row its key, accepted alternatives and reason (`ilock.pick`, one evidence item per row).

## 4. «افهم»

On the lab template since D-101 (docs/TEACHING-RULES.md; data in `src/lab/ilock/teach.ts`): overview and symbol table (the keys L and S, the blocking times t_start, t_out, t_path, t_in, t_arr, m, T_min, T, t_CB, t_bus, T_g, Δt; the meanings that answer an item wait: L for screen 3, S for screens 2 and 3, the timing results for screen 4, T_g also for the chain). The interlock kinds are terms, named by the chain when their break is seen and defined in the topics, not in the overview. Five topics, each with a case card and a transition line:
1. **The chain** (waits for screens 1-4): one paragraph per layer and the chain's summary table.
2. **The line-up** (screen 2): what the mechanical interlock reaches, the LV backfeed, the electrical interlock's two designs on a lost supply.
3. **The task** (screens 2 and 3): the key sequence and its reverse; proving dead stays with the operator; the key scheme is a lab assumption (NEEDS-AHMAD §12); an uncontrolled spare defeats it.
4. **The timing of a blocking scheme** (screen 4): t_arr = t_start + t_out + t_path + t_in, T_min = t_arr + m, T ≥ T_min, t_bus = T + t_CB, Δt = T_g − T; E1 with its inputs first (aux relay path): arrival **65 ms**, shortest delay **85 ms** (blank), busbar fault **160 ms**, saving over a 500 ms graded incomer **400 ms** (blank); evidence `ilock.e1` unchanged.
5. **Which layer for which hazard** (screens 2-5): the layers table (reach · fails when · what guards the failure) and the procedure above every layer.
Then «كيف تستخدم هذا».

## 5. «تحقّق»

QA (MCQ, `ilock.chain`): why the RMU's mechanical interlock is not enough for the transformer door (waits for screen 1). Seeded (`ilock.block`, wait for screen 4): q1 shortest selective delay (C5's exact numbers excluded from the space), q2 how much earlier a busbar fault clears with blocking, q3 the longest channel time allowed (cases with ≥ 2 ms left). All three feed the spaced review (src/review/bank.ts).

## 6. Links

- Into the lab: catalogue (icon `lab-ilock`, after `tprot` in every start order); map place «المختبر»; the RMU gallery and field refusal box («القفل الميكانيكي يمنع ذلك», and the two dangers an interlock cannot see) → «لماذا؟ أنواع التعشيق في المختبر» `#/lab/ilock?s=2`; the RMU parts "operating-shaft sockets" and "cable compartment"; the package substation's "MV doors and interlocks"; the codex card «أنواع التعشيق» (topic safety, unlocked with the inspection question on the 3-position switch) opens the lab; glossary entries «التعشيق», «الحجب العكسي».
- «في الشبكة»: the game's own refusals («تعشيق اللوحة…», the permit block) explained by layer; links to the field procedure, the RMU and substation galleries, `tprot`, `idmt` and the control room.

## 9. Limits

See docs/LIMITS.md (row "Interlocking lab"): one generic line-up; three simplified layers; key locks assumed; no motors, closing coils, making capacity, gas interlocks or local/remote selector; illustrative times; no relay time spread; intertripping, reclose blocking and synchronism check taught in the chain only (no simulator).

## 11. Cross-check (validation/check_ilock.py)

L-01/L-02 every operation in every state reachable under 11 layer sets (63 992 rows) recomputed by a Python restatement of §0 (refusing layers in order, the reason, the hazard, the next state) · L-03 the reachable state sets and the hazards met, recomputed by a Python breadth-first search · L-04 the safety property (all layers healthy, fail-safe on lost supply, electrical only, a spare key with all layers: no hazard; mechanical + keys: only the unsynchronised close; mechanical only: backfeed earthing, the live door, energising onto the earth; a spare with mechanical + keys: the live door; lost supply with the "prevents" design: the live door) · L-05 a refusal leaves the state unchanged · B-01 7 776 timing cases (arrival, shortest delay, outcome, busbar clearing, longest path) · Q-01…Q-03 every dumped seeded instance recomputed from its own prompt and checked to be in its space (C5 excluded from Q1).
