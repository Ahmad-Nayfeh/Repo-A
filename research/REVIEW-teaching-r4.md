# Review r4: teaching rules, phase 3 (3ph, power, load, earth, pv on the lab template)

_2026-12-15. Independent review of the diff 96c69fb..1071706 (D-100) on branch claude/tayyar-platform. Reviewer did
not change any file other than this one, did not deploy and did not run scripts/deploy-site.sh._

## Scope and method

**Scope.** The five labs moved onto the lab template: `src/lab/<lab>/teach.ts`, `<lab>.texmap`, the «افهم» step and
worked examples in `*Lab.tsx`, the string edits in `strings.ts`; one line in `src/lab/kit/template.css`; the tests
`tests/unit/teaching-rules.test.ts`, `tests/unit/bidi-strings.test.ts`, `tests/e2e/teaching.spec.ts`. Point 1 of the
brief also covers everything open in «تحقّق», «للمتقدمين» and «في الشبكة» before its screen, so findings there are
listed even where the text predates D-100 (marked **pre-existing**).

**Read first.** CLAUDE.md, docs/TEACHING-RULES.md, docs/METHOD-but-so.md, research/AUDIT-teaching-rules.md (phase 3
rows), docs/terms.md, docs/labs/3ph.md, power.md, load.md, earth.md, pv.md. I did not read the commit's decision record.
I read research/REVIEW-teaching-r3.md only after writing the findings below (comparison at the end).

**What I ran.**

| Check | Command | Result |
|---|---|---|
| Unit tests | `npx vitest run` | 57 files, 570 tests passed |
| Types | `npx tsc --noEmit` | exit 0 |
| Build | `npm run build` | exit 0 (only the existing chunk-size warning) |
| E2E | `PW_PORT=4410 npx playwright test tests/e2e/teaching.spec.ts tests/e2e/3ph-lab.spec.ts tests/e2e/power-lab.spec.ts tests/e2e/load-lab.spec.ts tests/e2e/earth-lab.spec.ts tests/e2e/pv-lab.spec.ts --trace off --workers 1` | 70 passed (4.3 min) |
| Open-text dump | throwaway Playwright script on `npx vite preview`, Chromium, deviceScaleFactor 1, EMPTY storage, ar and en: overview with the symbol table opened, «افهم», «تحقّق», «للمتقدمين», «في الشبكة» | read in full, see findings |
| Out-of-order gating | same script with some screens open: 3ph {1,3}, power {1,2,3}, load {1,2,4}, earth {2,3}, pv {2,3,4} | see C-2, M-3 |
| Worked examples | throwaway `vite-node` script printing every step of the 16 worked examples, each line recomputed by hand from the numbers it prints | all correct (see "Checked and correct") |
| Phone | throwaway Playwright script, 360 and 412 px, ar and en, screens closed and all open, every formula's symbol list opened and every step mode started | no sideways scroll, no text under 14 px, no target under 44 px in the template parts |

The throwaway scripts were not committed.

## Summary

| # | Severity | Lab | Finding |
|---|---|---|---|
| C-1 | Critical | pv | The open symbol table prints the symbol **ΔU_rise** (the row waits, but only its meaning is hidden): its name gives C1's key (the feeder end rises above the busbar). New in D-100. |
| C-2 | Critical | power | NOTES.same in topic 3 (opens with screen 3) says "in topics 3 and 4 the load's active power stays fixed": C10's key (screen 4). New in D-100. |
| C-3 | Critical, pre-existing | 3ph | «تحقّق» and «للمتقدمين» are open from the start: Q1/Q2 stems print "400/230 V" (C1's key), «للمتقدمين» prints In = 3·I0 with I0 = 11.55 A for 100/80/60 A (C5's key 34.64 A) and says the fundamentals cancel in the neutral (C4's reason). |
| C-4 | Critical, pre-existing | power | «تحقّق» and «في الشبكة» are open from the start: Q2's options and solution (losses fall with a better PF, ∝ 1/PF²) and g1 ("at PF 1 the same 680 kW would take only 28.4 A") give C7's direction and C9's rule. |
| I-1 | Important | power, 3ph, pv | Open symbol rows say what a quantity depends on, which is the reason that rules out an item's distractor: power I_L "from P, U_LL and PF" (C7 option a), 3ph U_br and I_L "from … and the connection" (C2/C3 distractors), pv I "from P_g, U and the power factor" (C11). |
| I-2 | Important | earth | Topic 4's case card and the how-to-use restate the fixes of the waiting chain steps `transfer` and `rules`, and cue C12/C13/Q4; topic 3's case card restates the `rods` fix. The 60 % word test does not catch these paraphrases. |
| I-3 | Important | 3ph | Formula `in` writes I_N = I_a + I_b + I_c with I_a, I_b, I_c defined in the table as currents in A (magnitudes): read literally it is the arithmetic sum, the distractor of C4/C5; `psum` then uses the same symbols as magnitudes. |
| I-4 | Important | load, pv | Rule 1: worked-example symbols with no table row: load EV example uses P and Q; pv E2 uses φ (tan φ). |
| I-5 | Important | 3ph, power, load | One printed form per symbol: item and solution strings print In, Ia, Vm, θh, τo, Qc, tanφ1 where the tables print I_N, I_a, U_m, θ_h, τ_o, Q_c, tan φ_1 (power's Vm is even another letter than U_m). Phase 2 fixed this for its labs. |
| I-6 | Important | tests | The M8 open-text test drops waiting rows entirely (so C-1 passed), does not cover «تحقّق»/«للمتقدمين»/«في الشبكة» (C-3, C-4), and does not check cross-screen gating (C-2); the CONSTANTS allow-list is global. |
| M-1 | Minor | load | Δθ_hr is «ارتفاع النقطة الأسخن فوق الزيت العلوي» / "hot-spot rise over the top oil" in teach.ts and S.st[3], but «فرق النقطة الأسخن» / "hot-spot gradient" in docs/terms.md T91 and the rest of the lab. |
| M-2 | Minor | earth | EPR's meaning waits for screen 1, but topic 1's open case card repeats it word for word. |
| M-3 | Minor | earth | Per-formula symbol tables ignore `wait`: with screen 2 answered before screen 1, topic 2's `ut` table shows EPR's meaning. |
| M-4 | Minor | earth | E2 takes r = 3 m and computes V(3 m), but that step feeds nothing; the touch voltage uses r_0 + d. |
| M-5 | Minor | earth | c7s (changed text) says the 56 % ratio is "Dwight's formula at 100 Ω·m"; the ratio does not depend on ρ. |
| M-6 | Minor, pre-existing | load | E1 (K = 0.8, 40 °C) is C9's lower operating point (c9s: 86.0 °C at 0.8, 40 °C) and opens after screens 1-2, before screen 4. |
| M-7 | Minor | load, pv | P_0, P_k (load) and R_T (pv) are entered as "routine test report" values, but they are the SEC specification's maximum losses. |

## Critical

### C-1 · pv · the symbol name ΔU_rise gives C1's key before screen 1

- Where: `src/lab/pv/teach.ts:40` (`sym('dUr', '\\Delta U_{rise}', 'ΔU_rise', …, 1)`), rendered by
  `src/lab/kit/template.tsx` `SymbolTable` (only the meaning and `from` are hidden for a waiting row; the symbol, unit,
  how and source stay).
- Seen: empty storage, en and ar, overview symbol table: `ΔUrise · Explained once you have answered the questions of
  screen 1 in «Try». · V · Calculated`.
- Why: C1 asks whether the feeder end is higher than, lower than or equal to the busbar when the houses export. A row
  named "ΔU rise" next to "ΔU" (drop) in a PV lab answers it (direction of change). The lab took care elsewhere: the
  screen title is the neutral "The feeder-end voltage", and the unit test lists "higher than the busbar" as a key.
- Related, out of order: with screen 2 answered before screen 1, ΔU_max's meaning opens: "Voltage headroom for the
  rise" (`teach.ts:27`). Lower impact, since screen 2's own items (C4, C5: a 420 V upper limit at the feeder end) already
  imply a rise, but it is the same word.
- Fix: give the waiting row a symbol that does not name the direction until screen 1 is answered: either print
  `show` only when `open(wait)` is true (a neutral placeholder such as «ΔU (2)» before), or rename the quantity to a
  neutral symbol (ΔU_g, "voltage difference with export") and keep "rise" for the prose after screen 1. Reword
  ΔU_max's meaning to "headroom from the busbar voltage up to the limit". Extend the unit test (I-6).

### C-2 · power · a topic 3 note answers C10 (screen 4)

- Where: `src/lab/power/teach.ts:175` NOTES.same, shown at `src/lab/power/PowerLab.tsx:374` inside topic 3
  (`op[2]`, screen 3).
- Seen: storage with screens 1-3 open and 4 not: «افهم» topic 3 prints "In topics 3 and 4 the load's active power stays
  fixed; what changes is the power factor."
- Why: C10 (screen 4) asks what happens to the load's kW when a capacitor bank is added; the key is "does not change".
  The note states it for topic 4 before screen 4 is attempted.
- Fix: limit the note to topic 3 ("In topic 3 the load's active power stays fixed…"), and say the same about topic 4 in
  a note inside topic 4 (which waits for screen 4).

### C-3 · 3ph · «تحقّق» and «للمتقدمين» are open from the start and hold C1, C4 and C5 keys (pre-existing)

- Where: `src/lab/3ph/ThreePhLab.tsx:298` (`check`, no `screenOpen` gate), `:300-308` (`advanced`, no gate);
  `src/lab/3ph/strings.ts:75`, `:98` (stems "400/230 V"), `:79` (adv.seq "In = 3·I0. For 100/80/60 A …"), `:82`
  (adv.harm "…add in the neutral instead of cancelling").
- Seen (empty storage, en): «تحقّق» shows "Resistive star load on 400/230 V…", Q2 "…on 400/230 V … P = √3 × 400 × 100";
  «للمتقدمين» shows "In = 3·I0" and "I0 = 11.55 A ∠−30°".
- Why: C1 (phase voltage 230 V: what is the line voltage?) is answered by "400/230 V"; C5 (|In| for 100/80/60 A) is 3 × 11.55 = 34.64 A;
  "instead of cancelling" tells C4 that balanced currents cancel. Q3's solution after a try also prints
  "I_line = √3 · I_branch" (C2). D-100's teach.ts states that nothing open "holds a key of C1-C8 or Q1-Q3", but this lab
  still opens «تحقّق» and «للمتقدمين» at once, unlike load, earth and pv.
- Fix: gate as load, earth and pv do: Q3 and the seeded Q1 with screen 1/2, Q2 with screen 3 (`lc(n)` and a
  `LockedCard`), and «للمتقدمين» paragraphs with the screen they cue (`o(2)` for seq and harm, `o(1)` for acb) plus the
  "more notes appear…" line.

### C-4 · power · «تحقّق» and «في الشبكة» are open from the start and hold C7 and C9 keys (pre-existing)

- Where: `src/lab/power/PowerLab.tsx:394` (`check`), `:404-411` (`inGrid`); `src/lab/power/strings.ts:147` (grid.g1),
  `:165-168` (Q2).
- Seen (empty storage, en): Q2 "…improves its power factor from 0.75 to 0.95 … They fall to about 62 % / 79 %"; g1
  "…33.5 A at 13.8 kV; at PF 1 the same 680 kW would take only 28.4 A."
- Why: C7 (PF 1.0 → 0.7 at the same kW: does the current change, rise 1.43 times, or fall?) is answered in direction by
  g1 and by Q2's options; Q2's solution "losses ∝ 1/PF²" is C9's rule; Q4's solution is C6's method. The screen 3
  title "Why Q loads the cable" already cues C7 (pre-existing too).
- Fix: gate «تحقّق» per screen (Q3 with 1, Q4 with 2, Q2 with 3, Q1 with 4) and g1 with screen 3, as in load/earth/pv;
  consider a neutral screen 3 title ("The power factor and the cable", as the topic title already is).

## Important

### I-1 · power, 3ph, pv · open symbol rows give the reason that rules out a distractor

- Where: `src/lab/power/teach.ts:36` (I_L, from "from P, U_LL and PF (topic 3)"); `src/lab/3ph/teach.ts:25` (U_br,
  "from U_LL and the connection"), `:30` (I_L, "from I_br and the connection"); `src/lab/pv/teach.ts:42` (I, "from
  P_g, U and the power factor").
- Why: power C7's option a is "does not change, because the active power is the same"; a row that says I_L is
  computed from P **and PF** is the reason against it. 3ph C3's distractor (20 A) is "line voltage on the phase
  impedance" and C2's is "line current = branch current"; rows saying both depend on the connection point at the
  answer. pv C11's option b ("the current falls too") is weakened the same way. None of these gives the full key, and
  power's screen title already cues C7, so I rate this Important, not Critical; by the brief's definition ("a reason
  that rules out a distractor") it is on the edge.
- Fix: `wait: 3` on power I_L, `wait: 1` on 3ph U_br and I_L, `wait: 4` on pv I, or a neutral `from` ("topic 3").

### I-2 · earth · open texts restate waiting chain fixes and cue C12, C13, Q4

- Where: `src/lab/earth/teach.ts:116-124` (topic 4 case card), `:143` (how-to-use item 5), `:106-114` (topic 3 case
  card); chain `src/lab/earth/strings.ts` CHAIN_EARTH steps `transfer`, `rules` (needs 4, rules also after Q4), `rods`
  (needs 3), `epr` (needs 1).
- Why:
  - `transfer` fix: "knowing what is bonded to the substation earth and what is kept apart from it, as the distribution
    code and the earthing specification ask"; case card «ما يدخل فيها»: "the earthing and bonding arrangement from the
    earthing specification and the Distribution Code".
  - `rules` fix: "fixed working rules for earth leads and portable earths, following the operator's procedure"; case
    card: "the operator's work procedure", "the order of work on earth leads"; how-to-use: "Before any work on earth
    leads, follow topic 4 and your employer's procedure". "The order … matters" rules out C13's option c ("any order");
    "follow … procedure" is the phrase only C12's and Q4's right option contains.
  - `rods` fix: "several rods spaced apart and joined together"; topic 3 card «ما الذي تقرّره»: "the rods it needs to meet
    the limit"; `epr` fix "a low earthing resistance that the code asks for"; card: "needs a low earthing resistance".
  - The unit test passes them because no single sentence shares 60 % of a fix's long words.
- Fix: keep the cards on the scenario and the inputs without the remedy: topic 4 «ما يدخل فيها» "the earthing
  arrangement drawings; the operator's documents", «ما الذي تقرّره» "what the fault means beyond the substation, and how
  a crew works near earth leads"; how-to-use item 5 "Before any work on earth leads, read topic 4"; topic 3 «ما الذي
  تقرّره» "the resistance of the electrode against the limit".

### I-3 · 3ph · the neutral formula reads as an arithmetic sum

- Where: `src/lab/3ph/3ph.texmap:5` (`in`: `I_N=I_a+I_b+I_c`), `:6` (`psum` uses I_a, I_b, I_c as magnitudes);
  `src/lab/3ph/teach.ts:31-33` (rows: "Current of phase A …", unit A, measured with a clamp meter).
- Why: with the table's definitions (clamp-meter magnitudes in A) the formula computes 240 A for 100/80/60 A, which is
  C5's wrong answer w01 and C4's 300 A. Only the step caption says "they add as phasors". Engineering-wise the same
  symbol cannot be a phasor in one formula and a magnitude in the next.
- Fix: write the phasors distinctly (`\underline{I}_a` …, or bold) in `in` with `|I_N| = |…|`, and add phasor rows
  ("I̲_a: current of phase A as a phasor, magnitude and angle; from I_a and the phase sequence"), keeping I_a for the
  magnitude used in `psum`. The rows' meaning may wait for screen 2 (the word "phasor" is a C4 key).

### I-4 · load, pv · worked-example symbols without a table row (rule 1)

- Where: `src/lab/load/LoadLab.tsx:246-248` (EV example: `P = S_0·cos φ_0 + n·P_ch`, `Q = S_0·sin φ_0`,
  `S_new = √(P² + Q²)`): load's SYMS has no P and no Q (only P_0, P_k, P_ch). `src/lab/pv/PvLab.tsx:407`
  (`Q_abs = P_g·tan φ`): pv's SYMS has no φ (the Q and Q_abs rows mention tan φ in their `from` only).
- Why: rule 1 asks every symbol a formula or worked example uses to be in the table with meaning, unit, how obtained
  and source. The unit test only reads texmap symbols, so it misses worked-example `sym` strings.
- Fix: add P and Q rows to load (or write P_new, Q_0 and add those), and a φ row to pv ("angle of the inverter's power
  factor; cos φ = PF"). Optionally extend the unit test to tokenise `NStep.sym` and `WInput.sym`.

### I-5 · 3ph, power, load · one printed form per symbol

- Where (examples): `src/lab/power/strings.ts:24` c1s "Vm = √2 × 230" (table: U_m); `src/lab/3ph/strings.ts:36` c5
  "|In|", `:35` c4s "Ia + Ib + Ic" (table: I_N, I_a); `src/lab/load/strings.ts:36` c2s "θh = …", `:77` c6s and `:138`
  adv.tau "τo" (table: θ_h, τ_o); power c11s, w15-w17 "Qc", "tanφ1", "tanφ2" (table: Q_c, tan φ_1).
- Why: TEACHING-RULES "a symbol's printed form is the same everywhere"; phase 2 fixed this for tprot and sc items
  through the symbol mapper (audit, "Done (D-099)"). Power's Vm is a different letter from the table's U_m.
- Fix: write the item and solution strings with underscores (U_m, I_N, θ_h, τ_o, Q_c, tan φ_1) and render them with
  `RxS` as the template texts do.

### I-6 · tests do not hold the gating they claim

- Where: `tests/unit/teaching-rules.test.ts` `open()` (filters `x.wait === undefined`), the five phase 3 key lists, the
  chain test (60 % rule), `CONSTANTS`.
- Why: (a) a waiting row still prints `show`, unit, how and source, so ΔU_rise (C-1) was never tested; (b) «تحقّق»,
  «للمتقدمين» and «في الشبكة» are not tested for 3ph and power (C-3, C-4); (c) cross-screen gating (C-2) is not tested;
  (d) the 60 % rule misses paraphrases (I-2); (e) `CONSTANTS` now allows `4\,`, `2^`, `1-` in every texmap, so a stray
  "4" margin in another lab would pass.
- Fix: include `show` of waiting rows in `open()`; add an e2e that, with empty storage, dumps «تحقّق», «للمتقدمين» and
  «في الشبكة» and checks each lab's key list; a unit or e2e check per lab with screens n-1 open that topic n-1's text
  holds no key of screen n; per-formula constants (Dwight's 4 only in `rod`, 2^ only in `v`).

## Minor

- **M-1 · load · two names for Δθ_hr.** `src/lab/load/teach.ts:28`, `:66`, `src/lab/load/strings.ts:127` S.st[3] say
  «ارتفاع النقطة الأسخن فوق الزيت (العلوي)» / "hot-spot rise over the (top) oil"; docs/terms.md T91 and the lab's u[1],
  Q5, adv.sec and w2grad say «فرق النقطة الأسخن» / "hot-spot gradient". Fix: use T91 everywhere, or change T91 and all
  strings together (owner sign-off is pending on T91).
- **M-2 · earth · EPR's meaning waits but the case card says it.** `src/lab/earth/teach.ts:27` (`wait: 1`) and `:93`
  (topic 1 «ما الذي تقرّره»: "The voltage of the electrode, and of everything bonded to it, against remote earth for the
  length of the fault"). The screen title already names EPR, so no key is lost, but the `wait` is moot. Fix: drop the
  `wait` or make the card "the electrode's voltage during the fault".
- **M-3 · earth · per-formula tables ignore `wait`.** `src/lab/kit/template.tsx` `StepFormula` renders
  `SymbolTable` without `open`, so topic 2's `ut` table shows EPR's meaning when screen 2 is answered before screen 1.
  Low impact (E2 already prints EPR = I_E·R_E since before D-100). Fix: pass the lab's `open` to `StepFormula`.
- **M-4 · earth · an input that feeds nothing.** `src/lab/earth/EarthLab.tsx:406` E2 step 3 computes V(3) = 1326.3 V
  from r = 3 m; step 4 (the blank, with evidence) uses r_0 + d only. Rule 4 lists the inputs a calculation uses. Fix:
  label the step as an aside, or add the step voltage at r = 3 m (U_S = V(3) − V(4)) so r is used; keep step 4's index
  and blank (evidence `earth.e2`).
- **M-5 · earth · c7s qualifies a ratio that does not depend on ρ.** `src/lab/earth/strings.ts:119` "(Dwight's formula
  at 100 Ω·m)". R(4.8 m)/R(2.4 m) = 22.49/40.39 = 0.557 for any ρ. Fix: "(Dwight's formula, any ρ)".
- **M-6 · load · E1 sits on C9's operating point (pre-existing).** `src/lab/load/LoadLab.tsx:339`: E1 (K = 0.8,
  θ_a = 40 °C, θ_h = 86.02 °C, V = 0.251) opens after screens 1-2; C9 (screen 4) is solved in c9s from "86.0 °C at 0.8"
  at 40 °C. With C2's rule (40 + 45 + 18 = 103 °C at K = 1) the learner can compute C9's 7.1 before predicting it. Fix:
  E1 at another load and air (K = 0.7, 35 °C).
- **M-7 · load, pv · source of the loss values.** `src/lab/load/LoadLab.tsx` `inSteady` (P_0 0.75 kW, P_k 4.7 kW,
  `src: 'test'`) and `src/lab/pv/PvLab.tsx` `inRT` (R_T from P_k, `src: 'test'`): the code comments and the chip say
  "SEC maximum (51-SDMS-04 Table 3)". The usual source of a unit's losses is its test report, so the label is defensible,
  but the value shown is a specification maximum. Fix: a note «(الحدّ الأعلى في مواصفة SEC)» / "(SEC maximum)" on the
  input.

## Checked and correct

- **Gating of «افهم» (D-100's own claim).** For all five labs, with empty storage in both languages, «افهم» shows only
  the topic list, titles, transition lines, case cards, the locked card and how-to-use; every formula, note, prose
  paragraph and worked example waits. Load keeps E1 behind screen 2 and E2 behind screen 1; pv keeps topic 4 behind
  screens 4 and 1 and the `qp` formula behind C14. Load, earth and pv gate «تحقّق» and «للمتقدمين» per screen.
- **Number keys in open texts.** None of the numeric keys (3ph 400, 34.64, 6400, 55.4, 10 Ω; power 325, 10.78, 1150,
  1992, 10 kVA, 270.6, 1.43, 2.04, 247.4, 247.9, 0.952; load 106.4, 2.83, 19 h, 16:43, 1.78, 496.9, 7.1, 180 min, 6 K;
  earth 2785, 6130, 886.5, 666, 81, 40.39, 22.49, 12.03; pv 15.6, 19.5, 98.8, 51.1, 61.3, 175.7, 1.30) appears in an
  overview, open symbol row, case card, bridge or how-to-use (read in the dumps, ar and en).
- **Waiting rows.** power Q (C5), load Δθ_d (C3/C4) and τ_o (C6), earth EPR (C1/C2), pv ΔU_max and P_net hide their
  meaning and `from` until their screen; apart from C-1 and M-2 the visible parts hold no key.
- **Earth chain.** The `earth`, `epr` (apart from the half-sentence in I-2) and `touch` fixes are not restated in open
  text; no text judges a voltage as safe or dangerous (O-1); the banner is on «افهم», «تحقّق» and «للمتقدمين».
- **Worked examples, recomputed from the printed numbers.**
  - 3ph E1: |Z| = √(20² + 15²) = 25 Ω; 400/√3 = 230.94 V; 230.94/25 = 9.238 A; 400/25 = 16 A; √3 × 16 = 27.71 A.
    E2: 125 − (95 + 45)/2 = 55; 0.8660 × (45 − 95) = −43.30; √(55² + 43.30²) = 70.00 A. E3: 230.94 × 265 × 0.90 =
    55.08 kW.
  - power EA: 2π × 60 × 0.035 = 13.195 Ω; √(12² + 13.195²) = 17.836 Ω; 230/17.836 = 12.895 A; arctan(13.195/12) =
    47.72°. EB: 230 × 12 × 0.76604 = 2114.3 W; × 0.64279 = 1774.1 var; √(2114.3² + 1774.1²) = 2760.0 VA; PF 0.766.
    EC: 200 000/(√3 × 400 × 0.75) = 384.90 A; 0.130 × 0.15 = 0.0195 Ω; 3 × 384.90² × 0.0195 = 8.667 kW.
    PFC 1500 kVA: 1200 kW, 0.75, 900, 0.32868, 394.42, 505.58 kvar, 1263.16 kVA. PFC 500 kVA: 375 kW, 0.88192,
    330.72, 0.32868, 123.26, 207.46 kvar, 394.74 kVA.
  - load E1: R = 4.7/0.75 = 6.267; (1 + 0.64 × 6.267)/7.267 = 0.6895; 45 × 0.6895^0.8 = 33.42 K; 18 × 0.8^1.6 =
    12.60 K; θ_h = 86.02 °C; V = 2^((86.02 − 98)/6) = 0.251. E2 (K = 1.2, 30 °C): 1.3795, 58.21 K, 24.10 K, 112.31 °C,
    V = 5.223. EV: 320 × 0.85 + 8 × 7.4 = 331.2 kW; 320 × 0.52678 = 168.57 kvar; √(331.2² + 168.57²) = 371.63 kVA.
  - earth E1: 600 A, 1200 V, 13 800/√3 = 7967 V, 15.1 %. E2: r_0 = 50/(8π) = 1.989 m; 2000 V; V(3) = 1326.3 V;
    U_T = 2000 × (1 − 1.989/2.989) = 669.1 V. E3: 200/(6π) = 10.610 Ω; ln 1500 = 7.3132; 10.610 × 6.3132 = 66.98 →
    67.0 Ω.
  - pv E1: 0.003008 + 0.130 × 0.3 = 0.042008 Ω; 80 000 × 0.042008/400 = 8.40 V; 2.10 %. E2: 100 × 0.32868 = 32.87
    kvar; R 0.068008 Ω; X 0.015715 + 0.05 = 0.065715 Ω; 17.00 V; 32 868 × 0.065715/400 = 5.40 V; 11.60 V. E3: R
    0.055008 Ω; 20 × 400/0.055008 = 145.4 kW. E4: 250 × 0.85 × 0.7353 = 156.25 kW; 200 − 156.25 = 43.75 kW.
  - The pv transformer values are consistent with the load lab and the 500 kVA unit: R_T = 4.7 kW × 400²/(500 kVA)² =
    3.008 mΩ; u_k = 5 % gives Z_T = 16.0 mΩ and X_T = √(16.0² − 3.008²) = 15.715 mΩ.
- **Formulas against the standards and the engine.** 3ph √3 relations and Δ/Y (IEC 60038 230/400 V); power X = 2πfL,
  P/Q/S, PF = P/|S| = cos φ for sine waves (the note says so), I_L = P/(√3·U_LL·PF), 3·I²·R_c, Q_c = P(tan φ_1 −
  tan φ_2); load IEC 60076-7 steady hot-spot, V = 2^((θ_h − 98)/6) for non-upgraded paper, the top-oil difference
  equation, Table 5 ONAN distribution x = 0.8, y = 1.6, k11 = 1, τ_o = 180 min, θ_ref and Δθ_d as symbols (audit rule 3
  closed); earth EPR = I_E·R_E, the hemisphere V(r) = ρI/(2πr), U_T = EPR − V(r_0 + d) = EPR·(1 − r_0/(r_0 + d)),
  Dwight R = ρ/(2πL)(ln(4L/a) − 1), d = 1 m (IEEE 80, EN 50522); pv ΔU ≈ (PR + QX)/U with signed P, Q,
  P_host ≈ ΔU_max·U/R, Q/P = r/x on the cable, I = P_g/(√3·U·PF), P_PV = P_p·(G/G_ref)·k with G_ref = 1000 W/m².
- **Rules 3, 8, 10, 11, 12.** Texmaps are symbols only (constants √2, √3, 2π, 2^, Dwight's 4); each topic has one case
  card; overview → topics → how-to-use order holds; assumptions and notes are labelled as such (e.g. 3ph NOTES.grid and
  samePf as «افتراض», power NOTES.sine as «ملاحظة», load S.honest, dayNote, evNote as «افتراض»); no en or em dash in
  any added line.
- **Rule 6 in new or changed text.** No «تقريبًا، قليلًا، نحو، بعض، غالبًا» / about, a little, some, usually without a value
  in teach.ts or in the changed strings (the "approximate formula" names are about the formula, not a vague value). The
  D-100 string edits remove hits (load 44 → 23, earth 37 → 25, pv 60 → 46 word-list hits across the whole file; most
  that remain are the lab's «≈ = … تقريبًا» convention, item options, or «نحو» meaning "towards").
- **Bidi.** Arabic symbol rows and inputs read in logical order (checked at deviceScaleFactor 2 on pv's U_lim row:
  «(400 V + 5 %)» is one LTR island); `bidi-strings.test.ts` covers the five new teach.ts files and passes.
- **Progress.** No stored key changed meaning: 3ph's new export `screenOpen` reads the existing `gs.lab3ph.open.N`;
  power keeps `gs.labpow.*` (the e2e uses `pow` correctly); `gs.labpv.c14` unchanged. Item ids (3ph.c8, power.c13,
  pv.c14) and evidence ids (earth.e2, earth.e3, load.e2, power.e2, pv.e2, pv.e3) are unchanged, and those examples keep
  their step count, order and blanks (earth [3], [0, 1, 2]; load [2, 3, 4, 5]; power [4, 5]; pv [0, 1], [4, 5]). The
  frac changes (earth E3 last step 2 → 1, power tan φ 4 → 5 decimals) only change the display: FadedSteps checks with
  tol or absTol, not frac.
- **Phone.** 360 and 412 px, ar and en, screens closed and all open, every formula's symbol list and step mode open:
  no sideways scroll, no text under 14 px, no target under 44 px in the overview, topics, case cards, formulas, variant
  tables, worked examples and how-to-use. The new `.k-var td .k-symt { white-space: normal }` keeps 3ph's
  `U_ph·(I_a + I_b + I_c)·cos φ` inside 360 px.
- **Sources and branding.** Public sources only (IEC 60038, 60076-7, 60831-1, 61215, IEEE 80, EN 50522, the Saudi Grid
  and Distribution Codes, SEC public specifications, PVGIS, OSHA as a published example). No employer, customer, real
  project, SCE or Qiyas branding in the diff; scenarios are typical ("a package substation 2 km out", "a housing
  district").

## Comparison with r3

_Written after reading research/REVIEW-teaching-r3.md._

- **Same class of leak, one level down.** r3's Criticals were word keys in open symbol meanings, case cards, bridges
  and how-to-use of concept labs; D-099 answered with `Sym.wait`, longer word lists and the chain-as-oracle test. Phase 3
  applies all three, and the open meanings, case cards and bridges are clean of numeric keys. What leaks now sits in the
  gaps of those fixes: `wait` hides a row's meaning but still prints its symbol (C-1, ΔU_rise), the oracle's 60 % rule
  misses paraphrases (I-2, like r3 C-3/I-4), and "depends on" wording in `from` cells (I-1) is the softer form of r3 I-4.
- **Places r3 did not look.** r3 dumped the overview, «جرّب» and «افهم». This round also dumped «تحقّق», «للمتقدمين» and
  «في الشبكة» and tried screens out of order: that found C-2 (a topic note answering a later screen) and the ungated
  steps of 3ph and power (C-3, C-4, pre-existing; load, earth and pv already gate them).
- **Arithmetic.** r3 m-1/m-2 (lines that do not follow from their printed numbers) do not recur: all 16 phase 3
  examples recompute from what they print.
- **Printed forms.** r3 m-4 accepted plain "Is", "In" in plot labels and slider labels; it noted that phase 2 prints
  item stems and solutions through the symbol mapper. Phase 3's items still print In, Vm, θh, τo (I-5), so that half of
  r2 I-3 has not reached these labs.
- **Tests.** r3 I-5 asked for the tests to hold the gating; they now pass while C-1, C-2, C-3, C-4 and I-2 stand, for
  the reasons in I-6.

## Resolution (author, D-100, 2026-12-15)

All Critical and Important findings are fixed, and every Minor finding is fixed as well. The tests that let them pass now
catch them (I-6). Verified after the fixes: `node scripts/gates.mjs` 9/9, Vitest 570, Playwright (Chromium,
`PW_PORT=4403 --workers 1 --trace off`): teaching (67 tests, including the new regression tests), 3ph, power, load, earth, pv,
tx, sc, idmt-chain, cable, tprot, labs, chrome, path, review, opening-chains, why-shift and layout (360/390/412/1280 px):
all pass; the phone check at 360 and 412 px (deviceScaleFactor 1, ar and en, screens closed and open) is clean.

| # | Outcome |
|---|---|
| C-1 | **Fixed.** pv's export rise is the neutral symbol ΔU_g (meaning still waits for screen 1); "rise" stays in the prose and formula names after screen 1. ΔU_max's meaning is "headroom from the no-load busbar voltage up to the limit". The unit test now includes every row's printed symbol in the open text, and pv's word list has "rise" / «ارتفاع». |
| C-2 | **Fixed.** NOTES.same speaks of its own topic only; topic 4 has its own note (P stays the same when the bank is added), which waits for screen 4. New e2e test: with every screen answered but one, no part of «افهم», «تحقّق» or the sheets holds that screen's keys (five labs, ar and en). It also found 3ph topics 2 and 3 printing 400 V and 34.64 A (screen 1 keys): they now wait for screen 1 too. |
| C-3 | **Fixed.** 3ph «تحقّق»: Q3 waits for screen 1, Q1 for screens 1 and 2, Q2 for screens 1 and 3 (locked card); «للمتقدمين»: the symmetrical-components, limit, harmonics and ACB notes wait for screens 1 and 2, the voltages note for screen 1, with the "more notes appear" line. |
| C-4 | **Fixed.** power «تحقّق»: Q3 with screen 1, Q4 with 2, Q2 with 3, Q1 with 4; «للمتقدمين»: everything but the capacitor-safety note waits for screens 2-4; «في الشبكة» g1 waits for screen 3. Screen 3's title is now "The power factor and the cable", as the topic title. **Same leak class in the other template labs (author's check):** tx's «تحقّق» (all six items) and «للمتقدمين», sc's «تحقّق» and «للمتقدمين» (the other-fault-types note printed 0.866) and idmt's «تحقّق» (Q3 asks C7a's reasoning) were open from the start; they now wait per screen (idmt Q3 also for C7a; «للمتقدمين» of tx and sc for all their screens, one shared wording `TPL.advLater`). tprot and cable already gated. E2e test for tx, sc and idmt with empty storage. |
| I-1 | **Fixed.** The `from` cells say only where the value is worked out ("topic 1/3/4"): power I_L, 3ph U_br and I_L, pv I; word keys added to the unit test. |
| I-2 | **Fixed.** earth topic 4 card: "the substation's earthing drawings; the operator's documents" / "what the fault means beyond the substation, and how a crew works near earth leads"; how-to-use 5: "Before any work near earth leads, read topic 4"; topic 3 card: "the electrode of a package substation in sandy soil" / "the resistance of the electrode against the limit". The paraphrase words (bonding, order of work, procedure, rods it needs, low earthing resistance) are in the earth word list. |
| I-3 | **Fixed.** The neutral formula is |I_N| = |I̲_a + I̲_b + I̲_c| with phasor symbols (underlined; kit: the combining low line U+0332 marks a phasor in tables and prose, and belongs to bidi runs); new rows I̲_a, I̲_b, I̲_c (their meaning says "phasor", so it waits for screen 2); I_a … and I_N are magnitudes, as `psum` uses them. |
| I-4 | **Fixed.** load has P and Q rows; pv has a φ row (cos φ = PF). |
| I-5 | **Fixed.** 3ph items and «للمتقدمين» print I_a, I_N, I_0, I_1, I_2; power prints U_m, Q_c, Q_1, Q_2, tan φ_1, tan φ_2; prompts, solutions and seeded solutions go through the symbol mapper (`RxS`, `SymProse`). load prints θ_h, τ_o, τ_w, k_11 in its solutions and «للمتقدمين». Slider and axis labels keep plain text (D-099 decision 7). |
| I-6 | **Fixed.** (a) waiting rows' symbols are in the open text; (b) e2e: «تحقّق» and both sheets with empty storage, per lab key lists (the five labs, tx, sc, idmt); (c) e2e: one screen unanswered at a time (five labs); (d) earth's paraphrase words; (e) per-formula constants: Dwight's 4 only in earth `rod`, the base 2 only in load `v`, 1 − PF² only in power `tan`. |
| M-1 | **Fixed.** Δθ_hr is «فرق النقطة الأسخن» / "hot-spot gradient" (T91) in the table, the step caption and E1/E2. |
| M-2 | **Fixed.** EPR's row no longer waits (the lab title names it); topic 1's card says "the electrode's voltage during the fault". |
| M-3 | **Fixed (kit).** `StepFormula` takes the lab's `open`, so a waiting row stays hidden in a formula's own table; all labs with waiting rows pass it. |
| M-4 | **Fixed.** E2 adds a last step, the step voltage at r = 3 m (U_S = V(3) − V(4) = 331.6 V), after the typed touch step, so the blank and `earth.e2` are unchanged. |
| M-5 | **Fixed.** "(Dwight's formula, any ρ)". |
| M-6 | **Fixed.** load E1 is at K = 0.7, 35 °C (θ_h 73.48 °C); E1 records no evidence. |
| M-7 | **Fixed.** The P_0, P_k and R_T inputs say "(SEC maximum)". |
