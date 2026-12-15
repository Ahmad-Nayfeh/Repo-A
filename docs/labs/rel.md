# Lab spec: `rel` (reliability indices and FLISR · مؤشرات الموثوقية واستعادة التغذية)

Type: **procedure lab, predict first** (research/EXPANSION.md item 7, research/X1 §X-U3). It covers customer interruptions and customer minutes lost, the IEEE 1366 indices SAIDI, SAIFI and CAIDI (with MAIFI for momentary interruptions), energy not supplied, and fault location, isolation and service restoration (FLISR) on the open-ring RMU feeder of the game. Engine: `src/engine/reliability.ts`. The game's own CML/CI rule moved there unchanged (`customerMinutes`; `sim.ts` calls it, and the baseline, golden and replay tests pin the game outputs). Cross-check: `validation/check_rel.py` (14 named cases). Terms: docs/terms.md §B6. Badge: none claimed.

## 0. Sources and status

- **IEEE 1366 definitions** (Vs: via LBNL 2018 summary, OP-01, and US DOE SGIG FLISR report, OP-04): sustained interruption > 5 min; momentary ≤ 5 min (counted in MAIFI); SAIDI = Σ N·r / NT, SAIFI = Σ N / NT, CAIDI = SAIDI / SAIFI. NT is every customer served, not only those interrupted. Chip «IEEE 1366 (عبر LBNL 2018)».
- **Ofgem** (V, OP-02/OP-03): CI per 100 customers and CML, counted from 3 min, restorations shorter than 3 min merged. This is the rule the game scores with (`thresholdMin` 3, merge on).
- **ENS = Σ P·t** (D): derived, not an IEEE 1366 index. Load in kW = √3 · 13.8 kV · I · 0.85.
- **FLISR timing** (V, OP-04): automatic < 1 min; operator-validated ≥ 5 min. **EPB** (V, OP-01): SAIDI 112 → 61.8 min, SAIFI 1.42 → 0.69 (2010 → 2015), shown in «للمتقدمين» only.
- **Saudi Arabia.** SEC distribution automation 36.4 % at end 2024 (V, KSA-13, SEC FY2024 results, re-read 2026-12-04; that document gives no SAIDI). Press reports of SAIDI −17 % and SAIFI −19 % in 2024 (S, OP-27, snippet only). **SEC's absolute SAIDI/SAIFI are not public** as far as we found, so the lab shows none. The Distribution Code PC.5.2.14 asks for restoration "as soon as practicable" with no number (V, STD-17).
- **Lab values are illustrative** (status A, chip «قيم توضيحية» / «أزمنة افتراضية»): the ring, the customer counts, the loads, the step times and the year of faults. The cable rating of 300 A is SEC DPS 2004 for 3×300 Al (V, KSA-02).

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `rel.ci` | تعرف أن العطل يفصل قاطع المغذّي فينقطع كل ما خلفه، وتحسب دقائق انقطاع المشتركين Σ N·t على مراحل الاستعادة، وتفرّق بين الانقطاع المستمر (> 5 min) واللحظي. | 1, «افهم» |
| `rel.idx` | تحسب SAIDI و SAIFI و CAIDI و ENS على سنة، وتشرح أن التقسيم بقاطع محمي يخفض SAIFI وأن الاستعادة الأسرع تخفض SAIDI، وأن CAIDI قد يرتفع مع FLISR. | 2, «افهم» |
| `rel.flisr` | تحدد موقع العطل من مؤشرات مرور العطل، وتعزله بمفتاحي طرفي الكابل، وتعيد التغذية من القاطع ثم من نقطة الفتح بعد فحص سعة المغذّي الآخر، وتعرف أن العزل لا يجعل الكابل آمنًا للعمل. | 3 |

## 2. Misconceptions and wrong-answer models

| # | Wrong model | Value for the lab case |
|---|---|---|
| W-01 | Only the customers past the fault (or at the cable ends) go off; RMU switches "trip" | categorical (C1) |
| W-02 | Everyone waits for the last restoration step | **24640** vs 21240 customer·min |
| W-03 | Everyone comes back with the first step | **19200** vs 21240 |
| W-04 | Only one stage counted | **12000** / **9240** vs 21240 |
| W-05 | Plain average of the stage times, not weighted by customers | **21920** vs 21240 |
| W-06 | A sub-5-min interruption still counts in SAIFI / counts in proportion to its time | categorical (C3) |
| W-07 | Sectionalising does nothing because the number of faults is the same | categorical (C4) |
| W-08 | SAIDI divided by the customers interrupted (that is CAIDI) | **52.66** vs 143.93 min |
| W-09 | SAIFI given as SAIDI / SAIDI divided by the number of events | **2.733** / **23.99** vs 143.93 |
| W-10 | CAIDI falls whenever service improves | categorical (C6: it rises 52.7 → 300 min) |
| W-11 | The flagged FPI's RMU holds the fault | categorical (C7) |
| W-12 | Supply returns to upstream RMUs via the NOP, or by closing onto the isolated cable | categorical (C8) |
| W-13 | Only the transferred load counts on the other feeder / its own load before transfer | **135 A** / **170 A** vs 305 A |
| W-14 | Upstream RMU added to the transfer | **350 A** vs 305 A |
| W-15 | Automatic logic may overload "a little" / all or nothing | categorical (C10) |
| W-16 | Momentary interruptions counted in SAIFI/SAIDI | C11 **0.225**; Q1 cmiAll / NT |
| W-17 | SAIFI divided by those interrupted | C11 **0.444** vs 0.1 |
| W-18 | ENS without √3, without PF, or with minutes as hours | Q3: ÷√3, ÷0.85, ×60 |
| W-19 | Remote opening of switches makes a cable safe to work on; an FPI reset means dead | categorical (Q4) |

## 3. Screens («جرّب»)

Predict first: each screen's items appear one after another; controls, timeline, plots and readouts open after every item has had one attempt (`gs.labrel.open.N`, attempts `gs.labrel.done.N`). Intros do not state an answer.

The ring (illustrative): feeder A from grid station A through RMUs A1 (80 customers, 45 A), A2 (120, 60 A), A3 (40, 30 A), A4 (80, 45 A); feeder B through B1 (80, 55 A), B2 (120, 60 A), B3 (80, 55 A); normally open point at A4 towards B3. NT = 600. Cable 3×300 Al, 300 A. Night load = 62 % of peak. Every RMU has three-phase FPIs and load-break switches; only the feeder breaker breaks fault current.

1. **One fault, three ways.** Night, permanent fault on cable A2–A3. Mode choice: manual (crew: dispatch 10, drive 15, 6 per hop, 2 per FPI read, 5 per switch; control centre recloses remotely in 1), remote (review 3, 2 per switch, check 2), automatic FLISR (0.25 locate, 0.125 per action). Off-times: manual A1/A2 60 min, A3/A4 77 min (CMI 21240, SAIDI share 35.4 min, ENS 2535 kWh); remote 9 / 13 min (CMI 3360); FLISR 0.625 / 0.875 min (all momentary, 320 to MAIFI). Timeline bars with the 5-min marker and the step list.
2. **A year.** Six events: cable A2–A3 night, cable A1–A2 peak, cable B2–B1 night, cable A4–B3 (NOP) peak, transformer B2 (fuse, 240 min) peak, cable A3–A4 peak; repair 360 min. Choices: mode; protected breaker after the 2nd RMU of each feeder.

| Mode | breaker | SAIFI | SAIDI (min) | CAIDI (min) |
|---|---|---|---|---|
| manual | no | 2.733 | 270.87 | 99.1 |
| manual | yes | 1.733 | 199.7 | 115.2 |
| remote | no | 2.733 | 143.93 | 52.66 |
| remote | yes | 1.733 | 134.8 | 77.8 |
| FLISR | no / yes | 0.400 | 120.0 | 300 |

   Remote, no breaker: CMI 86360, CI 1640, ENS 14.54 MWh.
3. **FLISR on the ring.** Fault cable (CB–A1, A1–A2, A2–A3, A3–A4), night or peak, and a stage stepper: before, trip, locate, isolate, restore upstream, restore downstream with capacity check. Peak, cable A1–A2: feeder B 170 A; all downstream would make 305 A > 300 A; A3.L opened, A3 and A4 moved (245 A); A2 (120 customers) waits for the repair. Night: all moved (189.1 A). Safety aside on isolation vs safe to work.

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `rel.ci` | Feeder A's breaker trips: who goes off first? | every customer on feeder A | only A3 / A2 and A3 (W-01), whole ring |
| C2 | 1 | (ii) numeric | `rel.ci` | 200 back at 60 min, 120 at 77 min: customer·min | 21240 | W-02, W-03, W-04 ×2, W-05 |
| C3 | 1 | (i) predict | `rel.ci` | FLISR restores all in < 1 min: SAIFI? | not counted, momentary → MAIFI | 320 interruptions, by time (W-06) |
| C4 | 2 | (i) predict | `rel.idx` | Add a protected mid-feeder breaker: which index falls clearly? | SAIFI | SAIDI only, nothing (W-07) |
| C5 | 2 | (ii) numeric | `rel.idx` | 86360 customer·min, 1640 CI, 600 served: SAIDI | 143.93 min | W-08, W-09 ×2 |
| C6 | 2 | (i) predict | `rel.idx` | Remote → FLISR: CAIDI? | rises | falls (W-10), unchanged |
| C7 | 3 | (i) predict | `rel.flisr` | A1 flagged, A2–A4 not: where is the fault? | cable A1–A2 | inside A1 (W-11), CB–A1, A2–A3 |
| C8 | 3 | (i) predict | `rel.flisr` | Faulted cable isolated: how does A1 come back? | reclose feeder A's breaker | via NOP, re-close onto cable (W-12) |
| C9 | 3 | (ii) numeric | `rel.flisr` | Feeder B 170 A; A2, A3, A4 at 60, 30, 45 A: head of B if NOP closed for all | 305 A | 135, 170 (W-13), 350 (W-14) |
| C10 | 3 | (i) predict | `rel.flisr` | B rated 300 A: FLISR does? | restores A3, A4 only, opens A3.L, reports | close anyway, nothing, reclose onto fault (W-15) |
| C11 | «افهم» | (ii) numeric | `rel.ci` | 4000 served: 500 at 1 min, 300 at 12, 100 at 200: SAIFI | 0.1 | 0.225 (W-16), 0.025, 0.444 (W-17) |

## 4. «افهم»

On the lab template since D-101 (docs/TEACHING-RULES.md; data in `src/lab/rel/teach.ts`): overview and symbol table above the steps (N_i, r_i, t_s, CMI, P_i, U_n, I_i, PF, ENS, N_T, SAIDI, SAIFI, CAIDI, I_F, I_j, I_T, I_z, ΔI; the meanings of t_s, CMI, N_T, SAIDI, SAIFI, CAIDI, I_T and ΔI wait for the screens whose items they answer), then three topics, each with a case card and a transition line; a topic's prose, formulas, notes and worked examples wait for its screen:
1. **One fault** (screen 1): the breaker trips the whole feeder, restoration in stages, Σ N_i·r_i, the 5-min IEEE threshold t_s and momentary interruptions; formulas CMI, P_i = √3·U_n·I_i·PF, ENS = Σ P_i·r_i/60; E0 (full): 150 at 45 min and 90 at 120 min, 900 and 540 kW → 17550 customer·min, 1755 kWh.
2. **A year of faults** (screens 1 and 2): SAIDI = CMI/N_T, SAIFI = Σ N_i/N_T with MAIFI as its variant (r_i ≤ t_s), CAIDI = SAIDI/SAIFI; E1 (full) and E2 (SAIDI and CAIDI blank, evidence `rel.e2`) as before, with their inputs first; then C11.
   - **E1:** 10000 served; 300 at 40 min, 200 at 75, 100 at 360 → 63000 customer·min, SAIDI 6.3, SAIFI 0.06, CAIDI 105 min.
   - **E2:** 2000 served; 250 at 12, 150 at 50, 60 at 180 → 21300, **10.65**, 0.23, **46.30** min.
3. **FLISR** (screen 3): locate between the last flagged and the first unflagged FPI, isolate, reclose, close the open point as far as I_T ≤ I_z; formulas I_T = I_F + Σ I_j and I_T ≤ I_z; E3 (full): I_F 150 A, loads 40, 35 and 50 A → 275 A, ΔI = 25 A against 300 A.
Then «كيف تستخدم هذا». Neither example equals a check answer.

## 5. «تحقّق»

- **Q1 · `rel.idx` · numeric, seeded.** NT 1000–5000; group a off 4 min (momentary), groups b and c sustained → SAIDI. Wrong map W-16 (momentary included), W-08 (÷ interrupted).
- **Q2 · `rel.ci` · MCQ.** Back after 4 min: (a) sustained in both; (b) **momentary under IEEE 1366, counts for Ofgem**; (c) neither.
- **Q3 · `rel.idx` · numeric, seeded.** Substation I ∈ 20–60 A at 13.8 kV, PF 0.85, off 30–180 min → ENS kWh. Wrong map W-18 ×3.
- **Q4 · `rel.flisr` · MCQ (safety).** What makes the faulted cable safe to repair? (a) FLISR opened both switches; (b) **confirmed isolation and locking, proving dead, earthing, permit to work, under the operator's rules**; (c) FPIs reset (W-19).

## 6. «للمتقدمين»

Major event days (T_MED = exp(α + 2.5·β), 2.5-β method); FPI types (relying on "not flagged" needs three-phase FPIs); lost communications (FLISR stops, fails safe); re-energising after a cable fault follows the operator's rules; Ofgem CI/CML; EPB published results; Saudi status (§0).

## 7. «في الشبكة»

In the game the player is the FLISR logic: read FPIs, isolate, reclose, close the open point after checking the loading. The shift score is Ofgem CML (same `customerMinutes` code as this lab); the shift report also gives the IEEE 1366 figure. Automated RMUs operate remotely in one minute; 60 / 40 / 25 % automated on easy / normal / hard. Honest note: times are assumptions; the game has no automatic FLISR and no yearly SAIDI. Link: `#/play?v=1&s=6&d=easy`.

## 8. Lab-specific musts

- Every illustrative number carries the «قيم توضيحية» / «أزمنة افتراضية» chip; no SEC absolute SAIDI/SAIFI anywhere.
- The automatic logic never exceeds the set limit; overloads are the operator's decision (C10).
- Isolation is not safe-to-work (screen 3 aside, Q4, «افهم» §5).
- The 5-min boundary: exactly 5.0 min is momentary (IEEE 1366 "greater than five minutes"); the game uses 5 + 1e-9.

## 9. Limits

Illustrative ring, loads and step times; one repair time (6 h); load scales by one night factor; no lost communications, no failed switches, no second fault; no MED; ENS uses a constant load during the outage; the capacity check uses head current only (no voltage drop). Recorded in docs/LIMITS.md.

## 10. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Gate |
|---|---|---|---|
| `rel.ci` | C1 (i), C2 (ii), C3 (i), C11 (ii) | Q2 | pass |
| `rel.idx` | C4 (i), C5 (ii), C6 (i), E2 | Q1, Q3 | pass |
| `rel.flisr` | C7 (i), C8 (i), C9 (ii), C10 (i) | Q4 | pass |

## Method

Every number above was computed by `src/engine/reliability.ts` (via `src/lab/rel/model.ts`) and independently in plain Python (`validation/check_rel.py`, which restates the ring, the step timings, the FPI/isolation/capacity logic and the index formulas without importing the engine). `tests/unit/rel-lab.test.ts` pins the lab values; `tests/e2e/rel-lab.spec.ts` checks the gate, the no-leak order, axe and 360 px Arabic layout.

## Opening "but… so…" chain (D-093, docs/METHOD-but-so.md)

«جرّب» opens on «السلسلة», listed before screens 1–3, which keep their numbers, addresses (`?s=1…3`), items, keys and gates. A «لماذا؟» restoration case or a payload opens screen 1 as before. The chain gates nothing and records no evidence; its progress is `gs.labrel.chain2` (renamed after review r1 reordered the steps, so a count saved under the old order cannot open a step early).

Goal: after a permanent cable fault, bring supply back to as many customers as possible, as fast as possible, without closing onto the fault. Simplest build: one radial feeder with a breaker at its head; repair, then reclose.

| # | But… | So you add… | Name | Waits for |
|---|---|---|---|---|
| 1 | No other path reaches past the fault; its customers wait hours for the repair | a second feeder through a normally open switch | normally open point (NOP) | — (predict check) |
| 2 | The feeder is one piece and the station breaker is the only device that breaks fault current: the whole feeder goes off, and closing the open point would feed the fault | RMU load-break switches that isolate the faulted cable alone; staged return | isolating the faulted cable | screen 1 |
| 3 | The crew drives and switches by hand, one RMU at a time | switching from the control centre, select-before-execute | remote switching | screen 1 |
| 4 | One fault says nothing about the year | yearly indices over every customer served | SAIDI and SAIFI | screen 2 |
| 5 | The indices show the break left from step 2: every fault still reaches every customer on the feeder | a protected breaker half-way | extra protected breaker | screen 2 |
| 6 | Even remotely, and with the extra breaker, the outage counts as sustained | logic that runs the same steps (location, isolation, restoration) in seconds, so the outage counts as momentary | automatic FLISR | screen 3 |
| 7 | The logic knows the breaker tripped, not which cable | an FPI in every RMU: last flagged, first not flagged | fault passage indicators | screen 3 |
| 8 | Closing the open point can overload the other feeder | a capacity check; what fits comes back | checking the other feeder's capacity | screen 3 |

No digit, no MCQ key text, no CAIDI, no interruption thresholds and none of Q4's safe-work steps appear (unit test `opening-chains`, row `rel`). Review r1 (research/REVIEW-chains-sc-tx-rel-r1.md) moved the automatic logic next to the FPIs that tell it where the fault is (the year steps now come first) and named step 5 as a break left from step 2.
