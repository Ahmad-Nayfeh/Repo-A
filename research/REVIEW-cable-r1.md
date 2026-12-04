# Review: cable lab (MV cable sizing: rating × factors, voltage drop, I²t withstand), round 1

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **af1db4e**. Testing used a `git worktree` in the scratchpad with `node_modules` symlinked. The build went to its own `--outDir`, and the review ran its own `vite preview` on port 4211, which was confirmed to answer before any Playwright run. Nothing under `src/` or `tests/` was edited, and nothing was committed.

**Verdict: not converged.** Three findings are Important: CABLE-I1, CABLE-I2 and CABLE-I3. There are no Critical findings. The physics, the tables and the keys are all correct.

## How it was checked

- **Build and tests** (worktree at af1db4e):
  - `node scripts/build_docs.mjs && tsc --noEmit && vite build --outDir …/dist-cable`: passed.
  - `npx vitest run tests/unit tests/baseline tests/golden`: 35 files, 267/267 passed.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED. For the cable lab this is 94 comparisons over 29 cases, 0 failed.
  - `PW_PORT=4211 npx playwright test tests/e2e/cable-lab.spec.ts --workers 1`: 4/4 passed.
  - `eslint` on the lab, the engine, the data and the two tests: clean.
- **Game unchanged.** `git diff af1db4e~2 af1db4e -- src/engine/sim.ts src/engine/thermal.ts src/data/params.ts tests/baseline tests/golden` is empty. The baseline and golden tests pass. The game's `ampacity40C` is still 278.
- **Numbers.** I wrote my own Python model using `math` only, without reading `check_cable.py` or importing the engine (§1).
- **Sources re-opened on 2026-12-04** with `pdftotext -layout`:
  - the SCC MV catalogue (saudicable.com, `MV-CATALOGUE-NEW.pdf`, 39 MB);
  - SEC DPS 2004 (mm4design host);
  - the Saudi Distribution Code June 2026 (se.com.sa);
  - the Dafalla 2008 abstract (scholarsmine.mst.edu).
- **Browser.** Playwright chromium, one browser at a time, `gs.dev.labs=1`.
  - **Leak walk and overflow sweep.** Eight runs:
    - ar and en at 360 px, once with wrong answers and once with right answers;
    - ar and en at 390 px;
    - ar at 360 px, in reverse screen order (4 → 1);
    - en at 1280 px, in reverse order;
    - ar and en at 1280 px.

    Before each of C1–C10, the script dumped the following and matched them against the key patterns of every item not yet attempted:
    - the «جرّب» text, with the options of open quizzes removed and hidden parts included;
    - «افهم» and «تحقّق»;
    - both sheets;
    - every aria-label, aria-valuetext and title;
    - SVG title and desc.

    After each gate opened, the script moved every slider to End and Home and checked every radio. It also filled «افهم» and «تحقّق» and opened both sheets. Each time, it measured `scrollWidth − clientWidth` and looked for any element outside the viewport that is not inside a scroll container.
  - **axe-core** (`.lab`, serious or critical) ran on every screen, locked, open and with the controls moved, plus «افهم», «تحقّق» and both sheets. It ran at 360, 390 and 1280 px in ar and en.
  - **Bidi** (Arabic, 360 px). I rebuilt each mixed block in visual order from per-character `Range` rectangles. This covered every screen with solutions open, «افهم», «تحقّق» and both sheets. I also scanned the DOM for operator text nodes at paragraph level between two `<bdi>` runs.
  - **Keyboard** (Arabic, 360 px). I answered C1, C2 and C3 by Tab, Enter and Space only, and the gate opened. The ground-temperature slider moved with the arrow keys, and Iz followed (293.2 → 262.3 A).
  - **Targeted runs** for CABLE-I1 and CABLE-I3: screen 4 opened before screens 1–3, and the screen 3 plot at 18 kA.

Result of the sweep: **no leak pattern matched; axe found no serious or critical violation; nothing scrolled sideways at 360/390 px.** The three Important findings come from the targeted runs and from the bidi scan.

---

## 1. Numbers: independent recomputation (all match)

| Item / value | My model | Lab / spec |
|---|---|---|
| C2: 384 × 0.95 × 0.82 × 0.98 | 293.153 A (product 0.76342) | ✓ |
| C2 wrong answers | none 384; added 288.0; soil only 314.88; ground only 364.80; DPS 300 | ✓ |
| C3 (two touching, 0.80) | 234.52 A | ✓ |
| Game at 40 °C | SCC 277.72 A (→ 278); DPS 300 × 0.95 = 285 A | ✓ |
| C5 (0.130/0.108, 300 A, 4 km, PF 0.85) | sinφ 0.52678; 0.16739 Ω/km; ΔU 347.92 V; **2.5212 %**; full phasor 2.5218 % | ✓ (2.521 / 2.522) |
| C5 wrong answers | no √3 1.4556; R only 1.6643; phase voltage 4.3668; \|Z\| 2.5455 | ✓ |
| C6 | 1.5 % reached at 2.380 km | ✓ |
| k (IEC 60949, XLPE 90 → 250 °C) | Al K 148, β 228 → **94.484**; Cu K 226, β 234.5 → 143.08; SCC p. 82 gives 93.7 (0.8 % lower) | ✓ |
| Game relay at 11.369 kA (SI, 400 A, TMS 0.1, M capped at 20) + 0.06 s | 0.28674 s (without the cap it would be 0.2622 s) | ✓ (0.287, the idmt lab's value) |
| C8 | **64.433 mm²** (with the stem's rounded 11.37/0.287/94.5: 64.457, inside the 1 % tolerance) | ✓ |
| C8 wrong answers | t instead of √t 34.50; 1 s 120.33; Cu k 42.55 | ✓ |
| 300 mm² withstand | 52.93 kA at 0.287 s; 28.35 kA for 1 s | ✓ |
| E1 (240, 45 °C, 1.5, 1.25 m) | 0.85 × 0.92 × 0.96 = 0.75072 → 255.24 A | ✓ |
| E2 (185, 200 A, 2 km, PF 0.9) | 0.23605 Ω/km; 163.54 V; 1.1851 % | ✓ |
| E3 (15 kA, 0.5 s) | 112.26 mm² → 120 | ✓ |
| C10 load current | 4500/(√3 · 13.8) = 188.27 A; relay at 20 kA 0.2867 s; minimum section 113.35 mm² | ✓ |
| C10 table Iz | 70 105.5, 95 125.2, 120 143.1, 150 160.3, 185 176.5, 240 204.2, 300 230.6 A | ✓ |
| C10 table Δu | 3.226, 2.432, 1.969, 1.668, 1.392, **1.1046**, 0.944 % | 240 is printed "1.11" in c10s and the spec, see m-1 |
| C10 key | 240 mm² (185 fails the rating; 150 and smaller fail the rating and the drop) | ✓ |

**Sources re-read on 2026-12-04.**

- **SCC catalogue:**
  - p. 155, 3-core Al unarmoured in ground: 171/203/232/260/294/340/384 A. The basis is 90 °C, ground 30 °C, 0.8 m, 1.2 K·m/W. ✓
  - p. 79: ground factors 1.09…0.80 ✓; depth factors up to 300 mm², 1…0.90 ✓.
  - p. 80: soil factors, multicore "up to 25-150" 1.14…0.76 and "185-400" 1.16…0.74 ✓.
  - p. 81: multicore flat grouping 2–6 × 5 spacings ✓.
  - p. 82: 0.0937·q (Al) and 0.148·q (screen, 80 → 250 °C) ✓.
  - p. 151: R AC at 90 °C, 8.5/15 kV column ✓. The page footer reads "1C", but the table is 3-core aluminium.
  - p. 157: X at 60 Hz, 3-core, 8.5/15 kV ✓.
  - The aluminium section repeats the factor pages (pp. 159–161). On p. 161 the multicore soil rows are mislabelled "up to 25" and "from 16-150". The lab's citation of the coherent pp. 79–81 is the right choice.
- **SEC DPS 2004:**
  - App. A and Table 1.5: 13.8 kV 3 × 300 Al gives 300 A at 35 °C, 2.0 °C·m/W, 1.0 m, 0.30 m spacing, loss-load factor 0.8 ✓.
  - Tables 1.6–1.8 ✓.
  - Table 1.9: 0.1300 / 0.1080 in the column headed "RAC 20 °C" (the misprinted header) ✓.
  - Table 1.3: primary feeders 1.5 % ✓.
  - §2.4.2: the kVA form of the formula ✓.
  - The note under Table 1.7 about the 50 °C isotherm ✓.
- **Distribution Code June 2026:**
  - PC.5.1.3.3: ±5 % "at all points" ✓.
  - PC.5.2.9 Table 12: 11/13.8 kV, 20 kA ✓. The same clause says "the preferred value of rated duration of short-circuit is 1 second" (see m-4).
- **Dafalla 2008 abstract:**
  - It says major cable failures happened during summer times in Riyadh.
  - SEC asked for the study, and 5 % cement was found optimal and "used … as part of the specifications".
  - This supports adv.hot ✓. (The paper is about "high voltage cables", and the lab applies it to MV bedding; that is acceptable.)
- **Status chips.** These are honest:
  - 278 A is marked «قيمة اللعبة الحالية», with a D chip and 285 A beside it, on screen 1 and in «في الشبكة».
  - 1.5 % is labelled a 2004 planning guideline, with ±5 % as the binding band.
  - The screen's 7.0 kA is labelled A, and k is labelled D.

  For the screen value see m-3 and m-6.

---

## 2. Findings

### CABLE-I1 · Important · Screen 4 shows the keys of C2 and C3 before their attempts (measured)

- **Where:** `Screen4` in `CableLab.tsx`. Its gate is `useGate(4, ['c10'])`, so any attempt at C10 opens it. Its controls cover ground temperature, soil, number of cables and spacing (the depth is fixed at 1.0 m). The table prints the derated Iz of every section, the 300 mm² row included.
- **What happens:** the screen selector lets the learner go to screen 4 first. Measured in en at 1280 px from a fresh state:
  1. Choose screen 4 and enter "1" in C10.
  2. Set the soil temperature to 35 °C, the soil to 2.0 and the cables to 1. The 300 mm² row reads **«293.2 ✓»**, which is C2's key.
  3. Set the cables to 2 and the spacing to touching. The row reads **«234.5»**, which is C3's key.

  Screen 1 is still locked at that point: `[data-test=locked]` is present and C2 is not shown. The table also shows the direction of C1 (the rating falls below 384 A) and of C3 (it falls with a neighbour).
- **Why it matters:** this is the REL-I1 class: a later screen's open table names an earlier screen's key before its attempt. The spec (§3) says C10 is "alone on its screen". However, its open controls are a full calculator for screen 1.
- **Fix:** do one of these:
  - Open screen 4's controls only when the C10 attempt is made **and** screens 1–3 are open. For example, the gate is `['c10']` plus `screenOpen(1..3)`, with a note «تظهر أدوات التصميم بعد أن تجيب عن أسئلة الشاشات 1–3».
  - Hide Iz for the C2/C3 laying (single cable at 35 °C/2.0, or two touching at 35 °C/2.0) until screen 1 is open.

  The first option is simpler and matches the design task's place as the last screen. Then add an e2e step: screen 4 first, attempt C10, set 35/2.0/1, and expect no «293.2».

### CABLE-I2 · Important · The C5 stem and «افهم» show the drop formula split by «≈» in Arabic (LOAD-I2 class, measured)

- **Where:**
  - `S.c5`: «… احسب هبوط الجهد بالصيغة ΔU ≈ √3·I·L·(R cosφ + X sinφ) نسبةً إلى 13.8 kV …»;
  - `S.u[1]` (the «افهم» part for screen 2): «… على مغذٍّ شعاعي: ΔU ≈ √3·I·L·(R cosφ + X sinφ). …».
- **Cause:** `bidi()` splits the expression into `<bdi>ΔU</bdi> ≈ <bdi class="k-long">√3·I·L·(R cosφ + X sinφ)</bdi>`. The "≈" stays at paragraph level (RTL), so the two sides are laid out right to left. The long run then wraps.
- **What is on screen:** the C5 stem at 360 px was checked by per-character rectangles and a 2× element screenshot (`c5stem.png` in the scratchpad). Line 5 reads, left to right, **«√3·I·L·(R ≈ ΔU»**, and line 6 starts with **«cosφ + X sinφ)»**:
  - The bracket opens on one line and closes on the next.
  - "≈ ΔU" sits inside it.
  - Read as an LTR equation, the line is unreadable.

  This is the formula the learner must apply in C5, the numeric drop item, at the moment they compute it. «افهم» u[1] shows the same split.
- **Same pattern, harmless only because "≈" is symmetric:**
  - c7s «√2 ≈ 1.41» is shown as «1.41 ≈ √2».
  - u[2] «k ≈ 94.5» is shown as «94.5 ≈ k».
- **Fix:**
  - Treat "≈" (and "≤", "≥") like "=" inside the run, so that `ΔU ≈ √3·…` is one `<bdi>`.
  - Or write the strings so the expression starts and ends with Latin text, for example «بالصيغة التقريبية: ΔU ≈ √3·I·L·(R cosφ + X sinφ)» with the whole expression inside one isolate.
  - Extend `tests/unit/bidi-strings.test.ts` so that no "≈ ≤ ≥ = / × ^" text node sits between two `<bdi>` runs. The current check missed "≈".

### CABLE-I3 · Important · Screen 3's plot compares the phase-fault current with the screen's curve (measured)

- **Where:** `Screen3`, the LogLog plot. For 300 mm² it draws the screen curve `7.0/√t` ("Screen (game, assumed)", dashed). It has one dot only, at (clearing time, **phase-fault current `ik`**). The earth-fault current `ie`, the current that actually flows in the screens, is not plotted.
- **What happens:**
  1. Open screen 3 and set the fault current to 18 kA.
  2. The dot sits clearly above the dashed screen curve (13 kA at 0.29 s; screenshot `plot3.png` in the scratchpad).
  3. At the same time, the status line under it reads **"The screen is within its limit."** (ie = 1 kA).

  The plot invites the reading "a phase fault overheats the screen". C9, on the same screen, teaches the opposite: the game checks the screen on earth faults only, and a phase fault hardly flows in the screens.
- **The time is mixed up too:**
  - The screen readout scales the 7.0 kA rating with the phase-fault clearing time `t` (default 0.29 s).
  - In the game (`sim.ts` `doTrip`) the screen is checked with the earth-fault current and the **earth element's** actual clearing time.
  - At about 1 kA (the NER limit), the game's earth element (Is 150 A, TMS 0.1, SI) plus the breaker takes **0.422 s**. The screen limit is then 7.0/√0.422 = 10.8 kA, not 13.1 kA.

  The verdict is unchanged at 1 kA. But the lab checks the screen against the right current and the wrong time, and draws it against the wrong current.
- **Fix:**
  - Plot the screen check as its own dot at (t_earth, ie) in the screen curve's colour, and do not compare the phase-fault dot with the dashed curve (for example, draw the screen curve only together with its own dot).
  - Compute t_earth from the game's earth element (`PROTECTION.earthPickupA`, `earthTms`) at `ie`, or say in the label that the time is the phase-fault time.
  - Add one sentence near the screen readout: «تيار العطل الأرضي وحده يمرّ في الشاشات؛ تيار عطل الأطوار لا يُقارن بمنحنى الشاشة».

### Minor

- **m-1 · c10s and the spec print Δu = 1.11 % for 240 mm².** The value is 1.1046 %, so 1.10 %. The table on screen 4 shows «1.1», right under the solution that says «Δu = 1.11 %». Change c10s and the cable.md §3 design-case line to 1.10.
- **m-2 · Seeded items that cannot tell a wrong method from the right one.** I enumerated every draw:
  - **Q1:** in **214 of the 560 draws (38 %)**, adding the reductions comes within 1 % of the product, so W-02 (M2, the item's main misconception) is graded correct. Examples are 25 °C/1.0/0.8 m (1.1128 against 1.11) and 35 °C/1.5/1.0 m. In 263 draws (47 %), the filter also removes W-02 from the map. **Fix:** draw only combinations where |sum − product| > 2 %, for example by dropping the 25 °C and 1.0 K·m/W points, whose factors are above 1.
  - **Q3:** with t = 1.0 s (1 draw in 6), W-09 (t instead of √t) and W-10 (1 s) both equal the key. **Fix:** remove 1.0 from the t set.
- **m-3 · The screen value: honest chip, but the lab's own catalogue gives half of it.**
  - The chip says «قيمة مستعارة من كتالوج (افتراض اللعبة)» (A), which is fair. Its source line names NKT 3×240/50.
  - The catalogue the lab cites lists the 3-core Al 300 mm² as **300/25** (p. 155, "Conductor/Screen").
  - adv.sc gives the catalogue rule I = 0.148 × screen area, which makes **3.7 kA for 1 s**.
  - A learner who combines the two lab facts will find that the game's 7.0 kA is about twice the catalogue cable's value.
  - **Fix:** add one sentence to adv.sc, or to the chip's text: «كابل الكتالوج 300/25 يعطي 0.148 × 25 = 3.7 kA لمدة 1 s؛ قيمة اللعبة 7.0 kA مستعارة من كابل 240/50».
  - This is only an honesty gap. With the 1 kA NER, the game's earth fault still passes even at 3.7 kA.
- **m-4 · The C8 and C10 fault cases use the less severe values without saying so.**
  - C8 takes 11.37 kA, the sc lab's c = 1.0 value. The sc lab itself gives the maximum case as 12.19 kA (sc.md step 4), and a withstand check normally uses the maximum current: 69.1 mm² instead of 64.4.
  - C8 and C10 use the main-protection time (0.287 s, with M capped at 20). The Distribution Code clause that sets the 20 kA (PC.5.2.9) also says the preferred rated duration is 1 s. At 1 s the 20 kA fault needs 211.7 mm², and the key stays 240 mm².
  - adv.sc mentions the backup time and the 1 s rating, but only on screen 3.
  - **Fix:** add one clause to c8s («بتيار الحالة القصوى 12.19 kA يصير 69 mm²») and to c10s («بمدة 1 s يحتاج القصر 212 mm²، و240 ما يزال يكفي»).
- **m-5 · C10's wrong-answer map.**
  - The "table rating only" model (M16) gives **95 mm²** (203 A ≥ 188.3 A), and 95 is not in the map, so it is graded "no" without an explanation.
  - **150** has no single wrong model: table rating plus fault gives 120, and table rating plus drop gives 185. w13 only lists why 150 fails.
  - The stem does not say that the second circuit carries the same load, which the grouping factor assumes (LIMITS: "equally loaded").
  - **Fix:** map 95 to «سعة الجدول دون تصحيح…». Add «دائرتان متماثلتان بالحمل نفسه» to the stem.
- **m-6 · Chips repeat the word "assumption".** `SourceChip` appends « · افتراض» / " · assumed" to every A chip. The texts of CB.screen and CB.relay already contain «افتراض». On screen 3 this shows as «قيمة مستعارة من كتالوج (افتراض اللعبة) · افتراض» and "borrowed datasheet value (game assumption) · assumption" (LOAD m-6 class). Drop the word from the chip texts.
- **m-7 · 40 °C is not only the daily «حرّ».** game2 and «في الشبكة» g1b say the game uses 278 A "in the daily «Heat» condition". `district.ts:72` also sets 40 °C on every **hard** network (`stressed: true`). **Fix:** «في التحدي اليومي «حرّ» وفي المستوى الصعب (تربة 40 °C)».
- **m-8 · The C6 verdict is more categorical than its source.** The C6 key says «مرفوض للجهد». DPS Table 1.3 calls the allocations "guideline voltage drops". Its notes say the primary-feeder figure applies where no regulation is used downstream, and that spare allocation of other components "may be availed of". The chip is honest. **Fix:** add one clause to c6s: «التخصيص إرشاد: قد يُنقل إليه ما لم يُستعمل من تخصيص المحوّل، لكن الحدّ الملزم يبقى ±5 % عند المستهلك».
- **m-9 · Terms (docs/terms.md §B8).**
  - The metallic screen is written «الغلاف المعدني (الشاشة)» in the C9 stem and «الغلاف المعدني (شاشة نحاسية)» in the drawing legend. T106 chose «الشاشة المعدنية», and the same legend uses «الغلاف الخارجي» for the sheath. «الغلاف المعدني» reads as a metallic *sheath* (a lead or aluminium sheath), which is a different layer. Use «الشاشة المعدنية».
  - adv.cyc uses «التحميل الدوري» and «السعة الدورية», while T108 is «التصنيف الدوري».
  - c9s says «محدِّد التعادل», while T17 is «مقاومة تأريض التعادل (NER)».
  - game1 says «معامل حمل يومي» ("daily load factor"), but DPS gives a *loss*-load factor of 0.8 (equivalent load factor 0.88). adv.cyc gets this right.
  - The strings.ts header cites §B7; the cable terms are §B8.
- **m-10 · C9's key option is the longest.** In en the key is 98 characters, against 60 and 80 for the other two. Ar shows the same pattern (TX m-2 / LOAD m-4 class). Shorten it to «لأن تيار العطل الأرضي يعود عبر الشاشات».
- **m-11 · Pure-Latin y-axis labels in Arabic are written backwards.** y1 «(A) Iz» and y2 «(%) Δu» contain no Arabic, and the figure is `dir="ltr"`, so they show as "(A) Iz" and "(%) Δu". Use «Iz (A)» and «Δu (%)». The reversed pattern is only needed when Arabic words lead the label.
- **m-12 · Note (not a defect).** C5's solution (shown before C6) prints 2.521 %. That makes C6 a direct comparison with 1.5 %. This follows the spec's order, and C6 is about the interpretation (thermal against voltage limit), so I record it only.

## 3. Items checked and fine

- **Predict-first:**
  - Every screen's items appear one after another, and no stem gives a later item's key.
  - The intros state no direction.
  - «افهم» parts, formulas and E1–E3, the «للمتقدمين» notes, the 278 A line in «في الشبكة», and Q1–Q5 all wait for their screens.
  - C1–C3 answered wrong still open the gate.
  - SVG and aria texts carry no key.
- **Engineering:**
  - The thermal, voltage and fault limits are correctly separated (u[1], u[3], C6, Q4, Q5).
  - Adiabatic √t scaling (C7).
  - Screen current on earth faults only, as `sim.ts` does it.
  - NER about 1 kA.
  - The DPS kVA form agrees with the √3 form to within 1 % (DPS Table 2.2 K = 11282 against 11377 from Table 1.9).
  - The 50 °C isotherm note is quoted correctly.
- **Accessibility and layout:**
  - axe is clean at 360, 390 and 1280 px in both languages in every state, including the focusable `table-wrap` region on screen 4 and «افهم» formulas at 360 px.
  - Nothing scrolls sideways.
  - Keyboard operation works.
- **Game:** the game is unchanged (baseline and golden tests pass, and the engine diff is empty).

## Reproduction scripts

The scripts are in the session scratchpad (not committed): `cabpw/walk.cjs` (leak, axe and overflow sweep), `cabpw/targets.cjs` (CABLE-I1, CABLE-I3), `cabpw/bidi.cjs` (visual order and split runs), `cabpw/kb.cjs` (keyboard), and `cabmodel/m.py` (independent numbers).
