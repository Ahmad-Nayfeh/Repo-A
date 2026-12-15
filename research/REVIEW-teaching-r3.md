# REVIEW teaching-rules r3: phase 2 (idmt, cable, tx on the template; tprot, sc and kit leftovers)

_Independent review of commit 5202b6d ("D-099 teaching rules, phase 2"), diffed against 29ed9a2, on branch
`claude/tayyar-platform`. Written 2026-12-15. Findings were written before reading REVIEW-teaching-r1/-r2 and D-099;
the last section compares with them._

## Scope and method

- Read: CLAUDE.md, docs/TEACHING-RULES.md, docs/METHOD-but-so.md, research/AUDIT-teaching-rules.md (phase 2),
  docs/terms.md; the whole diff of the 31 files.
- Recomputed every worked example of idmt, cable and tx with the engine (a throw-away `vite-node` script, not
  committed), and recomputed each printed numeric line from the numbers it prints, as a learner would.
- Built (`npm run build`), served (`npx vite preview`), and drove Chromium with Playwright (deviceScaleFactor 1) at 360
  and 412 px, Arabic and English, **with empty storage** (a learner who has answered nothing), dumping the text of the
  overview (symbol table opened), «جرّب» and «افهم» to check what is visible before any attempt.
- Ran the touched suites: `tests/e2e/teaching.spec.ts` and `tests/e2e/idmt-chain.spec.ts` (25 passed),
  `npx vitest run` (57 files, 545 tests passed). Everything below is found **in spite of** green tests.

Severity: **Critical** = a learner gets a wrong answer or sees a key before its attempt; **Important** = breaks a
teaching rule or misleads; **Minor** = polish. Line numbers are at 5202b6d.

## Summary

| # | Sev | Lab | Finding |
|---|---|---|---|
| C-1 | Critical | tx | The overview symbol table states C14's key ("the two MV lines that carry the fault"). |
| C-2 | Critical | tx | The overview symbol table, the case card and how-to-use state C15's key (a circulating current flows at no load). |
| C-3 | Critical | tx | Topic 6's bridge, case card and how-to-use list the parallel conditions, which is Q6's key (and C17's reasoning); the chain withholds exactly this until Q6. |
| C-4 | Critical | cable | The overview, a bridge and how-to-use state "voltage drop is a check of its own, beside the heat check", which is C6's key; the chain withholds this sentence until screen 2. |
| I-1 | Important | idmt | How-to-use item 5 and topic 4's case card tell the learner that a different curve shape breaks the max-current margin: C7a's and Q3's key. |
| I-2 | Important | kit | A one-letter word with an apostrophe still renders as a prime with a subscript: "F′ₛ time", "T′ₛ curve" (idmt, 7 places), "11 o′_clock" inside C13's key option (tx), and, through the Quiz change, rel's released C1 stem ("feeder A′ₛ breaker"). |
| I-3 | Important | tx | The symbol mapper turned "In-phase" into "I_n-phase": the screen 2 readout and a formula label print "Iₙ-phase part A". |
| I-4 | Important | cable, tx | Other open texts hint keys the chains withhold: cable C9 (screen and earth-fault current), C3 (grouping); tx Q5 (what the MV side sees of an earth fault). |
| I-5 | Important | tests | The M8 key-word tests miss the leaks above; the word lists cover numbers and a few words only. |
| m-1 | Minor | cable | E3 step 3 prints 94.5 and gets 112.3; from its own printed numbers it is 112.2 (step 1 printed 94.48). |
| m-2 | Minor | tx | E1 steps A and B: printed inputs give 2.9867 and 4.0101, the page prints 2.9866 and 4.0100; E2 Δu: printed A, B give 3.2747, page prints 3.2748. |
| m-3 | Minor | tx | A and B are "pu" in the symbol table but "%" in the worked example. |
| m-4 | Minor | idmt, tx, cable | One printed form per symbol: "Is", "In", "Imax", "In/uk", "uk", "Iz" still plain in labels, axes, markers and table heads. |
| m-5 | Minor | all three | Vague or unsourced words left in new text; two of them differ between Arabic and English. |
| m-6 | Minor | cable | E1's inputs omit k_θ, k_ρ, k_d: the steps read them from a table the page does not show. |
| m-7 | Minor | cable | E3's last line prints "≥ 112.3 mm² = 120 mm²". |
| m-8 | Minor | cable | NOTES.catalogue (a source statement) sits in an «افتراض» box. |
| m-9 | Minor | tx | The "complete" regulation formula is attributed to IEC 60076-8; I could not confirm that form in a public source. |
| m-10 | Minor | idmt | The commit comment says topic 1 waits because it states the cap; the cap note and the cap formula are open. No leak, but the comment is wrong. |

## Critical

### C-1 tx: the overview states C14's key

- **Where:** `src/lab/tx/teach.ts:44` (`IHV`): «التيار في كل من خطّي الجهد المتوسط اللذين يحملان العطل» / "Current in
  each of the two MV lines that carry the fault". Shown in the overview symbol table above «جرّب», before any screen
  (seen in the browser with empty storage, both languages). Reinforced by `:192` (topic 5 case card, open):
  "which MV lines carry the fault current, and how much".
- **Why Critical:** C14 (`src/lab/tx/strings.ts:137-138`) asks what each MV line carries for an LV earth fault; the key
  is option b, "33.5 A in two lines and 0 in the third". The other two options are "three lines" and "nothing". The
  symbol meaning picks the key. The chain step `group` waits for screen 5 and Q5 for this reason (`strings.ts:310`).
- **Fix:** make the row neutral: «تيار خط الجهد المتوسط لعطل أرضي على الجهد المنخفض» / "MV line current for an LV earth
  fault"; move "two lines, the third carries nothing" into NOTES.turns (already gated). Case card `decides`: "what the
  MV lines carry for this fault". Add to the tx word list in `tests/unit/teaching-rules.test.ts`: `خطّي`, `two MV
  lines`, `two lines`, `الثالث`, `third line`.

### C-2 tx: the overview, case card and how-to-use state C15's key

- **Where:** `src/lab/tx/teach.ts:49` (`Ic`): "Circulating current between two units in parallel, at no load" (overview,
  open); `:202` (topic 6 case card, open): "the current circulating between them"; `:224` (how-to-use, open): "then
  the circulating current and the sharing".
- **Why Critical:** C15 (`strings.ts:151-152`): "Two identical units in parallel at no load, A on position 3, B on
  position 4. Does current flow?" Key: "Yes, a circulating current flows". The distractor "No; no load, no current"
  is exactly what "a circulating current … at no load" rules out.
- **Fix:** rule 1 (symbols from the start) and predict-first conflict here; resolve it in the kit, not by wording
  alone. Give `Sym` an optional `wait: n` (the screen that must be open), and let `SymbolTable` print such a row as
  «يُفتح مع الشاشة n» until `screenOpen(n)`. Use it for `Ic`, `IHV`, `EA`, `EB`, `zA`, `zB` (and C-1). Until then:
  `Ic` meaning "Current between two units in parallel" (no "at no load"), and drop "circulating" from the open case
  card and how-to-use (gate how-to-use item 6 like the chain step).

### C-3 tx: topic 6's open texts answer Q6 (and C17's reasoning)

- **Where:** `src/lab/tx/teach.ts:197` (bridge, open): «يجب أن يتّفقا في الزاوية والنسبة» / "must agree in angle and
  ratio"; `:201` (case card): "The ratio, the tap, the vector group and u_k from both nameplates"; `:224` (how-to-use):
  "check the vector group and the ratio first".
- **Why Critical:** Q6 (`strings.ts:237`): "Which is not a necessary condition for parallel operation?" options: same
  vector group / same ratio / exactly the same rated power. The open texts list the first two as conditions and leave
  rated power out, so the key is visible before the attempt. The chain step `par` (`strings.ts:316-319`) waits for
  screen 6 **and** `tx.q6` because "its list of conditions answers" Q6 (`strings.ts:241` comment): the template now
  prints that list ungated. "Agree in angle" is also C17's reasoning (Dyn1 with Dyn11 is forbidden).
- **Fix:** bridge as a question without the list: «محوّل واحد قد لا يكفي الحمل. ماذا يجب أن يشترك فيه محوّلان قبل
  توصيلهما على قضيب واحد؟» / "One unit may not carry the load. What must two units share before they go on one
  busbar?". Case card `involved`: "both nameplates and the load from the plan". How-to-use item 6: gate it on
  `screenOpen(6) && itemTried('tx.q6')`, or word it "Before paralleling, check the conditions of topic 6". Add `angle
  and ratio`, `الزاوية والنسبة`, `vector group and the ratio`, `مجموعة التوصيل والنسبة`, `circulat`, `الدائر` to the
  test list.

### C-4 cable: open texts state C6's key

- **Where:** `src/lab/cable/teach.ts:13-15` (overview): "chosen by three checks: the current it carries … the voltage
  drop along the feeder, and withstanding the fault heat"; `:123` (topic 3 bridge, open): "The rating and the drop are
  checks of daily operation"; `:133` (topic 4 bridge): "Each of the three checks gives its own minimum section";
  `:157-158` (how-to-use): "I_z … against I_B, then Δu against Δu_max … The first section that passes all three";
  `:40` (`Δu_max`, overview): "the primary feeder's voltage-drop allocation".
- **Why Critical:** C6 (`strings.ts:67-68`): "300 A, the cable's rating … allocation 1.5 %. What is the verdict?" Key:
  "Rejected on voltage, although the cable stays within its temperature". Distractors: "while the current is within
  the rating the voltage is fine" and "voltage drop matters only at low voltage". The open texts state the opposite of
  both distractors before the attempt. The lab's own chain step `vd` (`strings.ts`, CHAIN_CABLE, `needs: 2`) holds the
  same sentence ("A voltage-drop check along the feeder against its allocation, beside the heat check") until
  screen 2 has been answered.
- **Fix:** overview without the list of checks: «كيف يُختار مقطع كابل الجهد المتوسط لمغذٍّ، خطوة بعد خطوة …» and name
  the checks only in topic titles that already wait (titles stay; "Voltage drop along the feeder" alone is a topic,
  not a verdict). Bridges of topics 3 and 4 and how-to-use items 3-4: gate on `screenOpen(2)` (the template already
  gates topic prose; extend `HowTo` to accept per-item `wait`). `Δu_max` row: use the `wait` flag of C-2's fix.
  Add `three checks`, `ثلاثة فحوص`, `checks of daily operation`, `فحصان للتشغيل` to the test list.

## Important

### I-1 idmt: how-to-use and topic 4's case card hint C7a and Q3

- `src/lab/idmt/teach.ts:169` (how-to-use 5, open): "If the two curves differ in shape, work through topic 4 before you
  rely on the margin." `:148` (case card `decides`, open): "The TMS of F when T's curve has another shape".
- C7a (`strings.ts`, `c7a`): "margin at 12 189 A is 0.380 s. Is grading correct at every current?" key "No"; Q3 key
  "check the margin across the range". The prose that states this (`S.u[4]`) now correctly waits for C7a, but the
  how-to-use says the same thing in other words; "before you rely on the margin" tells the learner the max-current
  margin is not enough.
- **Fix:** how-to-use 5 → "For two curves of different shapes, follow topic 4." (no claim). Case card `decides` →
  "Whether the TMS of F from topic 3 still holds when T's curve has another shape." Add `rely on the margin`, `قبل أن
  تعتمد الهامش` to the idmt test list.

### I-2 kit: a one-letter possessive still renders as a prime with a subscript

- `src/lab/kit/teach.tsx:38` (`TOK`) and `:49-51`: the new guard skips an apostrophe only when the word has more than
  one letter. For one letter, `(?<=[″′'])([a-z0-9]+)` takes the following letters as a subscript.
- Seen in the browser (English, empty storage): the overview row `t_F1` prints "F′ₛ time at I_max", topic 3 case card
  "T′ₛ settings … F′ₛ curve", topic 4 bridge and case card "T′ₛ curve" (`idmt/teach.ts:41`, `:93`, `:95`, `:137`,
  `:143`, `:148`). In tx, C13's **key** option renders `11 <var>o′</var><sub>clock</sub>` (`tx/strings.ts:131`),
  because `Quiz` options now pass through `RxS` (kit change in this commit). The same kit change reaches labs outside
  phase 2: rel's C1 stem (`src/lab/rel/strings.ts:24`), a released lab, now renders "feeder
  <var>A′</var><sub>s</sub> breaker trips" (confirmed in the browser, `#/lab/rel?s=1`, English); rel's `c1s` (`:31`)
  and option `c8o` (`:114`) are in the same position.
- **Fix:** in `symTokens`, treat `'` (ASCII apostrophe) as a prime only when no lower-case letter follows it in the
  same word (`'s`, `'clock` are text); keep `′` and `″` as primes. Add a unit test: `RxS` of "F's time", "o'clock",
  "T's" contains no `<sub>`; "M'" and "S″k" still do. Or write the English with "the time of F" and avoid the case.

### I-3 tx: "In-phase" became "I_n-phase"

- `src/lab/tx/strings.ts:73` (`aL`, screen 2 readout) and `:187` (`fL.a`): 'I_n-phase part A', 'I_n-phase part (the
  approximation)'. At 29ed9a2 it was "In-phase". Rendered through `RxS`, it shows "Iₙ-phase": the lab's symbol for rated
  current in a label that means "along the voltage".
- **Fix:** 'In-phase part A' (or "Part along the voltage, A", as the Arabic says); grep the diff for other replacements
  of the words "In"/"Is" (none found besides these two).

### I-4 cable, tx: other open texts hint keys the chains hold back

- cable `teach.ts:128` (topic 3 case card): "and whether the metallic screen withstands the earth-fault current" is
  the chain's `screen` step (waits for screen 3) and leans towards C9's key ("earth-fault current returns through the
  screens"). `teach.ts:29` (`k_g`): "Grouping factor for neighbouring circuits; 1 for a cable alone" leans towards C3
  ("falls"); the chain's `group` step waits for screen 1.
- tx `teach.ts:187` (topic 5 bridge): "changes … what the MV side sees of an earth fault" leans towards Q5's key (no
  3I0 on the MV side); the chain's `group` step waits for Q5.
- **Fix:** neutral wording ("the screen's check", "Grouping factor (catalogue table)", "the delta-star connection and
  the angle between the sides"), or the `wait` flag of C-2.

### I-5 tests: the M8 lists do not catch the leaks

- `tests/unit/teaching-rules.test.ts`, tx list: has `zero-sequence` but not "two lines", "circulating", "angle and
  ratio"; cable list has numbers and remedies of Q4/Q5 but not "three checks"; idmt list lacks "rely on the margin".
  The e2e "worked examples wait" test checks worked examples only, not the overview rows or how-to-use.
- **Fix:** add the words of C-1…C-4 and I-1; better, build each lab's open-text list from the chain: every `so` of a
  chain step with `needs`/`afterItems` must not appear (word overlap ≥ 60 %) in the overview, symbol meanings, bridges,
  case cards or how-to-use. That makes the chain's own gating decisions the test oracle.

## Minor

- **m-1 cable E3 rounding** (`src/lab/cable/CableLab.tsx:311`): prints `15 000 A × 0.7071/94.5 = 112.3 mm²`; from the
  printed numbers 15000 × 0.7071 / 94.5 = 112.24 → 112.2. Step 1 of the same example prints k = 94.48. Fix: print
  `num(K_AL, 2)` (15000 × 0.7071 / 94.48 = 112.26 → 112.3).
- **m-2 tx E1/E2 rounding** (`src/lab/tx/TxLab.tsx:300-302`): E1 (500 kVA, k = 1, cos φ 0.90): A line
  `1.00 × (0.9400 × 0.90 + 4.9109 × 0.4359)` = 2.98666 → 2.9867, page prints 2.9866; B line
  `1.00 × (4.9109 × 0.90 − 0.9400 × 0.4359)` = 4.01006 → 4.0101, page prints 4.0100. E2 (1500 kVA, 0.75, 0.8): Δu
  line `|1 + 0.032271 + j0.031362| − 1` = 3.27473 % → 3.2747, page prints 3.2748. Fix: compute each step from the
  rounded numbers it prints (as cable E2 effectively does), or print 5 decimals for sin φ and u_X.
- **m-3 tx units of A and B** (`src/lab/tx/teach.ts:32-33` "pu"; `TxLab.tsx:300-301` "%"): the formula
  `|1 + A + jB| − 1` needs pu, the example prints % and divides by 100 in step 5 without saying so. Fix: either the
  table says "%" and the reg texmap reads `|1 + A/100 + jB/100| − 1`, or the example prints A, B in pu.
- **m-4 one printed form**: `idmt/strings.ts:12` slider label "Setting current Is" (plain) sits above the lamp
  "I_s ≥ 1.5·I_n" (rendered with subscripts; confirmed in the DOM); `:77-80` needBody "Is"; `:82` failRule "1.5·In";
  `IdmtLab.tsx:70` marker `Imax …`; `tx/strings.ts:41` `ikCurve` "In/uk", `:170` "uk of unit B"; `CableLab.tsx:256`
  table head "Iz (A)". Fix: `I_s`, `I_n`, `I_max`, `I_n/u_k`, `u_k`, `I_z` through `SymText`/`RxS` (SVG labels: Unicode
  subscripts or the plain form documented as the plot convention).
- **m-5 vague words in new text**: `cable/teach.ts:146` Arabic «نصف هذا الهبوط تقريبًا» vs English "half this drop"
  (the uniform-load result is exactly half under this formula: drop «تقريبًا»); `tx/teach.ts:210` Arabic «يكفي لأحمال
  التوزيع المعتادة» has no English counterpart and no value (give the difference: 0.0024 %-points in E1, or drop it);
  `idmt/teach.ts:154` "as many relays do" / «كما يفعل كثير من المرحّلات» (name the source, e.g. "as the relay manuals
  cited in PR.mCap"); `cable/teach.ts:123` "a far larger current" (give the ratio, or "the fault current").
- **m-6 cable E1 inputs** (`CableLab.tsx:271-284`): the inputs list θ_g, ρ_T, h, n, but the steps print k_θ = 0.85,
  k_ρ = 0.92, k_d = 0.96 as "k_θ (45 °C) = 0.85", read from a table the page does not show. Rule 4 wants every input
  first: add the three factors as inputs (source: the catalogue table, with `CB.sccF`) and make step 1 the product.
- **m-7 cable E3 last line** (`CableLab.tsx:312`): under the symbolic line "S ≥ S_min" the numeric line reads
  "≥ 112.3 mm² = 120 mm²", which is not an equation. Fix: formula "next standard section ≥ 112.3 mm²", value 120.
- **m-8 cable NOTES.catalogue** (`teach.ts:145`, rendered in `Note kind="assume"`, `CableLab.tsx:405`): "The values come
  from a published catalogue" is a source, not an assumption. Move it to «ملاحظة» or reword as an assumption ("the
  catalogue's reference trench is taken to match …").
- **m-9 tx regulation formula attribution** (`tx/teach.ts` FORMULAS `reg` name, `du` source "IEC 60076-8"): the page
  calls `|1 + A + jB| − 1` the IEC 60076-8 form. The widely quoted IEC form is the series `A + B²/200` (in %). They
  differ here by 0.0024 %-points (E1: 3.0670 vs 3.0646 %) and 0.0016 (E2). I could not check the standard's text
  (paywalled); I recommend verifying, or wording it "complete form (phasor); IEC 60076-8 gives the series A + B²/200".
- **m-10 idmt comment** (`IdmtLab.tsx:196-200`, `:277-279`): says topic 1's prose waits because it "states the cap and
  the start condition"; the cap note (`NOTES.cap`, "takes it as 20") and the `mc` formula are open in topic 1. This is
  not a leak (screen 2 shows the cap in its legend, readout and E1 before C3), but the comment misleads the next
  editor. Fix: "waits because `S.u[2]` states 1.1·I_s, the reasoning of C2".

## Checked and correct

**Engineering (recomputed with the engine and by hand):**
- idmt E1-E4 (2, 4, 5, 7 km; 11 369, 7 844, 6 764, 5 287 A): every printed line agrees with its own printed inputs
  (M, M′, M′^α − 1, t, t_c). C1 key 0.428 s, C3 key 0.400 s. `eNotice` (0.287 → 0.324 s, current falls by more than
  half) correct.
- idmt grading example: I_max = 12 189 A (c = 1.1, R at 20 °C), t_T = 0.340 s, t_T + CTI = 0.640 s, t_F1 = 2.267 s,
  0.640/2.267 = 0.2823, ⌈·/0.025⌉ × 0.025 = 0.300; equals `minTms` at 2 km and 5 km (0.3). I_n = 62.76 A, 1.5·I_n =
  94.1 A, 12·I_n = 753 A, I_LV = 1 040 A.
- IEC 60255-151 constants (SI 0.14/0.02, VI 13.5/1, EI 80/2, LTI 120/1); one formula with a variants table (rule 2);
  M_max labelled as a maker convention; CTI 0.2-0.4 s range; formulas `is`, `inr`, `lv`, `margin`, `tms` correct.
- cable E1 (0.85 × 0.92 × 0.96 × 1 = 0.7507; 340 × 0.7507 = 255.2 A) and E2 (sin φ 0.4359; 0.2360 Ω/km; 163.5 V;
  1.185 %; exact 1.185 %) agree line by line. IEC 60949: K = 148, β = 228 for aluminium, θ_i 90 °C, θ_f 250 °C (XLPE),
  k = 94.48 A·√s/mm²; S_min = I_k√t/k with I_k converted to A in the example. C10 table: 240 mm² decided by rating.
  `dup` no longer multiplies by 100 (Δu as a fraction written in %); `i2t` and `smin` split as the audit asked.
- tx: u_R = P_k/S_r, u_X = √(u_k² − u_R²), A, B, `loss`, `eta`, `km` = √(P_0/P_k), `tap`, `dyn` = I_f·U_LV/(√3·U_HV)
  (Dyn winding ratio), `ic`, `share` (IEC 60076-8 clause 6) are correct. E1 and E2 u_R, u_X and E2 A, B agree. SEC u_k
  500/1000/1500 = 5/6/6 %. P_k at 75 °C (IEC 60076-1 reference temperature). NOTES.share: magnitude formula 450.0 vs
  complex 450.08 kVA, "under 0.1 kVA" true.
- sc: I″k = m·c·U/(√3·|Z_k|) with m = 1, √3, 3 and Z_k = Z_1, Z_1 + Z_2, Z_1 + Z_2 + Z_0 reproduces IEC 60909-0's three
  formulas. The Z_0 step's π-model text matches `src/engine/shortcircuit.ts:197-220` (half the cable capacitance at
  each end, rest-of-busbar C_0 at the source). S_r in kVA with the MVA conversion written out.
- tprot: "2.2 % smaller" (418.4 vs 409.3 A), u_k + S/S″k = 0.05111, "2.5 V at 1 A for 2.5 VA" correct.

**Teaching rules:**
- Rule 1: symbol tables complete (meaning, unit, how obtained, source) for all three labs; e2e checks every column.
- Rule 3: texmaps in symbols only; the residue test passes with the new allowed commands (`approx`, `cos`, `sin`,
  `ln`, `\mathrm{j}`).
- Rule 4: inputs-first on every worked example (idmt E1-E4 and grading, cable E1-E3, tx E1-E2), each with a source;
  built limits marked (`limit: true`). Exception m-6.
- Rules 8, 10, 11: one case card per topic, overview → topics → how-to-use, bridges on every topic after the first,
  «افتراض» and «ملاحظة» distinct (e2e). Labels correct except m-8.
- Rule 12: no en or em dash (unit test).
- Gating: cable and tx topic prose, formulas, notes and worked examples wait for their screen; idmt topic 1 prose and
  E1 wait for C1, C3 and C2; idmt topic 4 prose waits for C7a. The numeric keys of all items are absent from every
  open text (checked in the browser dumps as well as by the unit test).

**Progress (point 4):** no `gs.*` key and no item id changed. Item ids in the diff appear once removed and once added
unchanged (`idmt.c1`, `idmt.c3`, `cable.c2`, `tx.c2` … `tx.c18`, `sc.c1/c2/c8`); evidence ids unchanged;
`gs.labidmt.chain`, `gs.labcable.open.N`, `gs.labtx.open.N`, `gs.labtx.chain2` unchanged. idmt's new `screenOpen(2)` reads
existing evidence (`itemTried`), so a returning player sees topic 1 open without redoing anything.

**Phone (point 5):** 360 and 412 px, ar and en, «جرّب» (chain) and «افهم» with empty storage: no sideways scroll; no
text under 14 px anywhere in `.lab` (the new MathML script rule holds); every target ≥ 44 px, the app's rule
(docs/TEACHING-RULES.md); one target is 47.x px high (cable topic-list button "4 اختيار المقطع"), so a 48 px rule would
fail there only. Arabic: inputs read «… · دراسة القصر … I_k = 15 kA» with the LTR run isolated, symbols with real
subscripts; bidi unit test passes.

**Sources (point 6):** no employer or customer name, no SCE/Qiyas branding in the diff; public sources only (IEC
numbers, the published SEC specification and DPS, a published catalogue).

## Compared with earlier rounds (read after the findings above were written)

- **r1** (self-review of the kit and pilots) left m-4 (sc rule 2), m-5 (sc source chips) and m-6 (older «نحو» wording)
  for phase 2. This commit closes all three: the general formula I″k = m·c·U/(√3·|Z_k|) with its variants table is
  correct (checked above), the three sc inputs carry chips, and the vague words in tprot and sc were replaced with
  values or sources in the hits I checked ("2.2 % smaller", "between 1600 and 2000 kVA by maker"); I did not re-audit every older string of tprot and sc.
- **r2** C-1 set the rule "topic prose and numeric examples wait for their screen", and I-2 accepted "formulas, case
  cards and notes stay open before the screens by design (symbols only, no keys)". Phase 2 applies the first half well
  (every `u-*` paragraph and worked example waits; idmt topic 4 prose now waits for C7a, which was open at 29ed9a2).
  The new leaks are in the half r2 declared safe: in the **concept** labs (cable, tx) the keys are words, not numbers,
  and the open parts (overview symbol meanings, bridges, case cards, how-to-use) now carry them (C-1…C-4, I-1, I-4).
  "Symbols only, no keys" held for tprot and sc, whose open texts name quantities; it does not hold where an item asks
  *which* lines, *whether* current flows, or *which* conditions apply. The chains of cable and tx had already drawn
  that line (`needs`, `afterItems`); the template should follow the chain's gating, which I-5 proposes as the test.
- r2 I-3 (symbols printed like the formulas) is now applied to quiz stems, options and solutions; its side effect is
  I-2 here (one-letter possessives), which also reaches rel, a lab outside this phase.
- D-099 is not yet in docs/DECISIONS.md at 5202b6d, so there was nothing to compare against there.

## Resolution (author, D-099, 2026-12-15)

All Critical and Important findings and the rounding Minors are fixed; the rest are fixed or accepted as below.
Verified after the fixes: `node scripts/gates.mjs` 9/9, Vitest 549, Playwright (Chromium, `--workers 1`) teaching,
idmt-chain, cable, tx, rel, sc, tprot, labs, opening-chains, why-shift, review, offline, chrome and layout (360, 390,
412, 1280 px) all pass; a scan of every screen and step of the five template labs, both languages, finds no raw
underscore or dash.

| # | Outcome |
|---|---|
| C-1 | **Fixed.** New kit field `Sym.wait`: a symbol whose meaning would answer an item prints «يُشرح بعد أن تجيب عن أسئلة الشاشة n» in the overview until that screen is open (`SymbolTable`/`LabOverview` take `open`). I_HV is "MV line current for an LV earth fault" and waits for screen 5; topic 5's case card says "what the MV lines carry in this fault". |
| C-2 | **Fixed.** I_c ("Current between two units in parallel"), E_A, E_B, z_A, z_B wait for screen 6; "circulating" removed from the open case card and how-to-use. |
| C-3 | **Fixed.** Topic 6's bridge is a question ("What must two units share before they go on one busbar?"); its case card names the nameplates only; how-to-use item 6 says "follow topic 6". |
| C-4 | **Fixed.** cable's overview lists the topics without "three checks"; bridges of topics 2-4 no longer state that voltage is a check of its own; how-to-use says "run the checks of topics 1-3 in order"; Δu_max waits for screen 2. |
| I-1 | **Fixed.** How-to-use 5: "For two curves of different shapes, follow topic 4"; case card: "Whether the TMS of F from topic 3 still holds…". |
| I-2 | **Fixed in the kit:** an ASCII apostrophe followed by letters is a possessive or contraction, never a prime with a subscript (′ and ″ stay primes). Covers idmt's "F's/T's", tx's C13 option "11 o'clock" and rel's C1. |
| I-3 | **Fixed.** "In-phase" restored in tx (both places). |
| I-4 | **Fixed.** cable: case card of topic 3 drops the screen clause; k_g is "Grouping factor (catalogue table)" and waits for screen 1; topic 1's case card names "the maker's catalogue tables". tx topic 5 bridge no longer says what the MV side sees. |
| I-5 | **Fixed.** Word lists extended (idmt, cable, tx) and checked against what is open (symbol rows with `wait` excluded); new test with the chain as oracle: no open sentence holds 60 % of the words of a waiting chain step's fix (cable, tx); new unit test that the prose mapper leaves "F's", "o'clock", "A's", "In-phase", "Is the…" as text and still maps M′, S″k, z'_L, c'_0L, I_n, k_θ, M^α. |
| m-1 | **Fixed:** k printed with 2 decimals (94.48); 15 000 × 0.7071/94.48 = 112.3. |
| m-2 | **Fixed:** tx regulation steps are computed from the rounded numbers they print (u_R, u_X, sin φ, A, B to 4 decimals); E1 A 2.9867, B 4.0101; E2 Δu 3.2747. |
| m-3 | **Fixed:** A and B are "%" in the table, "as a decimal fraction in the Δu formula" (like u_k). |
| m-4 | **Partly fixed:** idmt needBody and failRule print I_s, I_n. **Accepted:** slider labels, plot axes and markers, Choices labels and the cable table head are plain text or SVG and keep "Is", "Imax", "In/uk", "Iz" (no subscript in those renderers); recorded as the plot/label convention in D-099. |
| m-5 | **Fixed:** cable «تقريبًا» removed (exactly half for an even load); tx approximation note the same in both languages; idmt "as many relays do" now names the source (PR-05); cable topic 3 bridge no longer says "a far larger current". |
| m-6 | **Fixed:** cable E1 lists k_θ, k_ρ, k_d as inputs (catalogue tables, chip), the steps are the product and I_z. |
| m-7 | **Fixed:** "S = the next standard section ≥ 112.3 mm² = 120 mm²". |
| m-8 | **Fixed:** the catalogue note is a «ملاحظة». |
| m-9 | **Fixed:** the formula is named "complete (phasor) form"; Δu's source says IEC 60076-8 gives the series A + B²/200 and that the two differ here by under 0.003 % of the voltage. |
| m-10 | **Fixed:** the comments say topic 1 waits because S.u[2] states C2's reasoning (1.1·I_s). |
| phone | The topic-list buttons are 48 px (the 47.x px case at 360 px). |
