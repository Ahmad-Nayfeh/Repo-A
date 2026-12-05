# Review: earth lab (earthing, EPR, touch and step), round 1

Reviewer: independent (Claude Code session), 2026-12-05. Revision: `claude/tayyar-platform` at **ae2f2b4**. This is a focused round. The owner asked to save usage, so each check was run once.

**Verdict: not converged.** There is one Important finding, EARTH-I1: the EPR model leaves R_E out of the fault loop. The owner's hard rule (voltages only, no verdict) holds everywhere I looked. The bidi change, the leak walk, axe and overflow are clean. Three Minor notes follow.

## How it was checked

- **Setup.**
  - The review used a temporary `git worktree` of ae2f2b4 with `node_modules` symlinked.
  - The build (`build_docs`, `tsc --noEmit`, `vite build`) went to its own `--outDir` and passed.
  - The review started its own `vite preview` on port 4297 and confirmed it answered (HTTP 200) before any Playwright run.
  - Playwright ran with chromium and `--workers 1`, with `gs.dev.labs=1` and `gs.mode=engineer`.
  - The worktree, build and server were removed afterwards.
- **e2e.** `tests/e2e/earth-lab.spec.ts`: **6/6 passed** in one run.
- **Numbers.**
  - I recomputed the values with my own Python sequence-network model from `params.ts`: source 450 MVA, R/X 0.07, NER 1000 A, 3×300 Al with Z1 0.13 + j0.108 and Z0 1.9 + j0.08 Ω/km, rest-of-busbar C0, and IEC SI Is 150 A TMS 0.1. I did not read `check_earth.py`.
  - The hemisphere, rod and wrong-answer values were recomputed in the same way.
- **Bidi.**
  - **Offline.** Every Arabic string reachable from all ten labs' `strings.ts` and from `constants.ts` (2025 strings, with function strings called with sample arguments) was split with the old and the new `BIDI_RUN`.
  - **In the browser.** Each string whose split changed was rendered at 360 px, both as `bidi()` HTML and as `svgText()` SVG. Each character was measured: runs must read left to right, and runs and Arabic words must follow each other right to left.
- **Walk (one per language, 360 px).**
  - The walk took screens 1→4 in order and answered each item at its turn.
  - Before every attempt, it took the `textContent` of `.lab`. That includes hidden `<details>` and every aria-label, aria-valuetext, title and alt. The options of quizzes not yet answered were removed.
  - It matched that text against the keys of every item not yet attempted: option texts and the numbers 4275/4277, 25000/24977/5.85, 1361, 1022, 124 V, 56 %, 22.49, 40.39, 12.03/8.85/1.36 and 354.
  - After each screen it also visited «افهم» and «تحقّق», with details open, and ran the same match.
  - axe (serious or critical) ran on each screen while locked and once open with details open, and at the end on «افهم» and «تحقّق».
  - It checked `scrollWidth − clientWidth` at every step, the banner on all four screens, and the «الميدان» link.

## 1. Safety and the owner's hard rule: holds

- **Banner.** «لم يُحدِّد مالك المشروع معيار أمان بعد؛ …» (EN "has not chosen a safety criterion") is on all four screens in both languages. It is also on «للمتقدمين».
- **No verdict anywhere.** No text, aria, plot or sheet gives a "safe" verdict, a tolerable voltage, a body current, a probability or a red/green colour.
  - The touch/step plot has one trace, a feet marker and the EPR dot (`c1`/`c2`/`c4` series colours, not a verdict colour), with no limit line. The note «لا خطّ حدّ على هذا الرسم» is present.
  - The only limit lines are SEC's 5 Ω and 10 Ω **resistance** targets, on the rod plot. They are labelled «حدّ مقاومة موصى به (تصميم)», and `reNote`/`noteE1` say "a resistance limit, not a safety verdict".
- **Standards table.** It is descriptive only: what each method gives, its body model and its time input, with "no verdict" in its heading.
  - Dalziel k = 0.116 (50 kg) and 0.157 (70 kg) are correct for IEEE 80.
  - It mentions body current and curve c2 as inputs of each method. It computes nothing, and `stdNeeds` says so.
  - The 50 V LV note warns the reader not to carry it to MV.
- **Safety card.** «لا تفصل موصل تأريض عن جهاز حيّ أبدًا. التأريض المؤقت: تحقّق من غياب الجهد، اربط الطرف الأرضي أولًا، وفُكّه آخرًا», prefixed "general teaching procedure — follow your employer's instructions and the permit to work".
  - This is correct and matches OSHA 1910.269(n).
  - p3 (isolate → verify dead → earth end → line end with an insulated tool → permit; in reverse at the end) is correct.
  - c12/Q4 (do not touch an earth lead found open; keep away, report) and c13 (earth end first, off last) are correct.
- **No unsafe implication.** Nothing says a low R_E makes a site safe. `adv.soil` says the opposite (touch depends on soil, not only on R_E), with correct numbers: 51 % / 2187 V at 30 Ω·m and 9.5 % at 300 Ω·m. The shown SEC objectives chip is SEC's own wording.

## 2. Numbers

| Quantity | Mine | Lab |
|---|---|---|
| 3I₀ at 2 km, NER, bolted (rest C0 included) | 855.4 A (842.5 A without C0) | 855.4 (readout), key 855 ✓ |
| 3I₀ at 2 km, solid | 4995 A | 4995 → «5.00 kA» ✓ |
| 3PH at 2 km (W-04) | 11 369 A | 11 370 ✓ |
| Earth element, IEC SI, 855.4 A | 0.395 s + 0.06 = 0.455 s | ✓ |
| EPR NER (key / readout) | 4275 / 4277 V | ✓ (see m-1) |
| EPR solid, ratio | 24 977 V, 5.85× | ✓ against the model, but see **EARTH-I1** |
| r₀ (100 Ω·m, 5 Ω) | 3.183 m | ✓ |
| V(10 m) / W-07 edge / W-08 full space | 1360.8 / 1996.2 / 680.4 V | 1361 ✓ |
| Touch (feet r₀ + 1) | 1022.0 V | ✓; W-09 4275, W-06 linear 4021 |
| Step at 5 / 10 / 20 m | 453.6 / 123.7 / 32.4 V | ✓ (124 V) |
| Dwight 2.4 m, a 8 mm | 40.386 Ω (6.631 × (7.090 − 1)) | 40.39 ✓; W-12 35.79 ✓ |
| 4.8 m rod, ratio | 22.49 Ω, 0.557 | ✓ («56 %») |
| SEC parallel crowding, 4 rods | 12.03 / (35.38/4) = 1.36 | ✓ |
| E2: r₀, V(3), touch | 1.989 m, 1326.3 V, 669.0 V | ✓ |
| E3: 200 Ω·m, 3 m, 8 mm | 66.99 Ω | ✓ |

**Dwight vs SEC (40.39 vs 35.38 Ω).** This is handled honestly. The C8 stem fixes a = radius 8 mm. The solution says SEC's method is not stated. The spec note records that 35.38 is near the diameter-for-radius result (35.79). Nothing more is needed.

**4277 vs 4275.** The readout uses the engine's 855.4 A, and the key uses the stem's rounded 855 A. The gap is 2 V (0.05 %), well inside the 1 % tolerance. The stem states 855 A, so a learner computes 4275. This is not a problem (m-1).

## 3. Bidi change (teach.tsx: ρ, π, one nested bracket level)

- **Split changes.** Of 2025 Arabic strings, **19 changed split, and all are earth strings.** No other lab's split changed, so the change cannot cause a regression elsewhere. The new runs include «ρ = 100 Ω·m», «R = ρ/(2πL)·(ln(4L/a) − 1)», «V(r) = ρ·I_E/(2πr) = …», «3ρ_s» and «ρ = 30 Ω·m (r₀ = 0.95 m)».
- **Per-character pass at 360 px**, HTML and SVG forms: 19 strings, **0 failures**.

## 4. Keys, axe, overflow, link

- **No key before its attempt**, in either language. That covers each screen before each item and «افهم»/«تحقّق» after each screen.
  - The safety card gives the gist of C12/C13 from the start of screen 4. That is by design, since safety text is not held back (m-3).
- **axe** serious/critical: clean on every screen (locked and open), on «افهم» and on «تحقّق», in both languages.
- **Sideways scroll**: 0 px at every step, in both languages.
- **«الميدان»**: `#/field/isolate` loads «الميدان: عزل قسم من الحلقة وإعادته» (EN "Field: isolating and restoring a ring section"), with no page errors.

## Findings

### Important

**EARTH-I1. The EPR is computed from the bolted fault current, with R_E left out of the fault loop, so it can exceed the phase voltage.**

- **What the model does.** `s1()` multiplies the engine's bolted 3I₀ by R_E. With the default share of 100 %, all of 3I₀ flows through R_E, so R_E is in series with the loop: I = 3E/|Z1 + Z2 + Z0 + 3R_E|, and EPR = I·R_E is always below E = 7967 V.
- **What the lab shows instead:**
  - **Solid, 2 km, 5 Ω:** EPR **24 977 V**, and the readout "as a share of the 7967 V phase voltage" shows **≈ 313 %**. C3's solution says "25000 V, 5.85 times".
  - **NER, R_E slider at 25 Ω:** 21.4 kV, **≈ 268 %**.
  - These contradict the lab's own C1 feedback, which says the electrode cannot reach 13.8 kV because the voltage is shared with the NER and the cable.
- **Self-consistent values** (my model, R_E in the loop):

  | Case | 3I₀ | EPR | Share of phase voltage |
  |---|---|---|---|
  | NER, 5 Ω | 557 A | 2784 V | 35 % |
  | Solid, 5 Ω | 1226 A | 6130 V | 77 % |
  | NER, 25 Ω | 232 A | 5807 V | — |

  So solid earthing raises the EPR about **2.2×**, not 5.85×.
- **Why it matters.** The direction is conservative (it overstates), so it is not a safety hazard. But it is a physics error in the headline numbers: C2 4275 and C3 25000 / 5.85×. An engineer will notice it the moment the "% of phase voltage" readout passes 100 %.
- **The spec.** Spec §11 does state "fault current … with no fault resistance", but it does not address the consequence.
- **Fix options (spec and owner decision):**
  1. Put share·R_E (3·R_E in sequence terms) into the SLG loop. Recompute 3I₀, C2, C3, W-03/W-05, the touch and step cases and the Q1 space.
  2. Or keep the bolted current but limit R_E and the solid case so EPR ≪ E. State the approximation, remove the "% of phase voltage" readout, and change C3 to a qualitative "several times" without 5.85.

  Option 1 is the honest one.

### Minor

- **m-1.** 4277 V (readout) vs 4275 V (key): consistent, as each uses its own source current (855.4 A vs the stem's 855 A), and the gap is within tolerance. Optional: add «≈» or "with 855.4 A" to the readout's note.
- **m-2.** The correct C12 option says "treat it as possibly at a dangerous voltage". This is a hazard warning about an open earth lead, not a verdict on a computed voltage, and I would keep it. It is listed only because the hard rule is worded "no … verdict anywhere", in case the owner wants that word avoided too.
- **m-3.** The screen-4 safety card is visible before C12/C13 and states their gist ("never disconnect an earth on live equipment", "earth end first, off last"). No key option text leaks. This is intended: safety text is never gated. I record it here so later rounds do not report it as a leak.
