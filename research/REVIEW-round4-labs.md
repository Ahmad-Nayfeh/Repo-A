# Review round 4: labs convergence check (idmt, sc, 3ph)

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **d1c8733**. Nothing under `src/` or `tests/` was edited.

How it was checked:
- `npx vite build` passed. `npx vitest run`: 167/167 passed. `bash validation/run_all.sh`: CROSS-CHECK PASSED (3PH 416 comparisons, 0 failed).
- `npx tsx` probes of `sinCosDeg` and `atan2Deg`:
  - edge cases −1e-15, −1e-14, −2.8e-14, −1e-300, −5e-324, −0, ±360, ±720, ±3600, ±359.99999999999994;
  - 200 000 random angles in ±720°.
- Every Arabic string in the three labs was split through `BIDI_RUN`, and the long runs were listed.
- Independent Python (`python3 -I`, no engine import) for the sample numbers in §3.
- Playwright (chromium, preview on :4181) at 360 px in Arabic and English:
  - every «جرّب» screen of 3ph, both locked and opened;
  - every screen and step of idmt, sc and 3ph after answering every item and opening every solution (`<details>` forced open);
  - both bottom sheets;
  - checks for overflow, readouts, aria-labels, phasor label positions and console errors. There were no console errors.

---

## 1. Round-3 Important items

| ID | Status | Evidence |
|---|---|---|
| T-I1 `sinCosDeg` wrap | **Fixed** | `dmath.ts:170` now has `if (d >= 360) d -= 360`. `sinCosDeg(-1e-15)` returns [0, 1]. So do −1e-14, −2.8e-14, −1e-300, −5e-324, −0, ±360, ±720 and ±3600. `sinCosDeg(-1e-13)` returns [−1.98e-15, 1], which is continuous. `sinCosDeg(359.99999999999994)` returns [−9.9e-16, 1]. `atan2Deg(-1e-300, -1)` returns 180 (fixed). `atan2Deg(-0, -1)` returns 180 and `atan2Deg(-0, -0)` returns 0, both inside (−180°, 180°]. The worst error against Math.sin/cos over ±720° is 2.55e-15. The worst `atan2Deg` error is 5.7e-14°. Unit tests were added (`tests/unit/dmath.test.ts`). |
| T-I2 Ω/φ/∠ bidi | **Fixed** (but see N-I1) | `teach.tsx:16` RUN now covers Ω, φ, θ and ∠. `tests/unit/bidi-strings.test.ts` passes on every `ar` string of the three labs. In the browser (ar, 360 px), these now read in the right order: «16 + j12 Ω (\|Z\| = 20 Ω)», «Σ U·I·cosφ», «√3·U·I·cosφ», «Vab = Va − Vb = √3 · 230.9 V ∠+30° = 400 V» and «Ia + Ib + Ic = 100∠0° + …». Side effect: the runs are now longer, and `.lab-body p bdi {white-space: nowrap}` (`styles.css:1088`) stops them wrapping. That is N-I1. |
| T-I3 answers on screen before the first attempt (3ph) | **Partly fixed** | The gate works. With an empty store, each 3ph «جرّب» screen shows only the intro, the predict note and the items. There are no readouts and no diagram. The aria-labels are only «إجابتك». The gate opens after one attempt on each item, and the open state persists. intro1 no longer says 400 V. Two leaks remain (N-I2): **C1** is answered by the C3 stem in the same predict block, and **C7** is answered by screen 1's readout, which opens before C7 is reached. In sc and idmt only Minor residuals remain (§4). |
| T-I4 neutral polygon labels | **Fixed** | Ib, Ic and In are placed at the side midpoints (`Phasors.tsx:13-18`, `ThreePhLab.tsx:73-75`). Default 100/80/60 at 360 px: the «Ia», «Ib», «Ic» and «In» labels are distinct and legible, and none sits under an arrowhead. Balanced 100/100/100: the In arrow and its label are both hidden (only Ia/Ib/Ic text nodes remain). The readout shows 0 A. |

Round-3 Minor items claimed in D-047:
- Done: Q1 has a «0 A» wrong answer (`ThreePhLab.tsx:146`), and the game is described as balanced except during unbalanced faults (`strings.ts` grid.g1).
- Still open: the "≤ 2e-16 absolute" claim in `dmath.ts:151`. The measured error is 2.55e-15 against Math.sin, so the claim is still unproven.

---

## 2. New findings

### N-I1 · Important · 3ph worked solutions overflow the page at 360 px in Arabic (horizontal scroll, text cut off)

- **Where:** `src/styles.css:1088` `.lab-body p bdi, .lab-body h3 bdi, .k-opt bdi { white-space: nowrap; }`, together with the longer runs from the T-I2 fix (`teach.tsx:16`).
- **What is wrong:** each equation is now a single unbreakable LTR run of 42–49 characters, which is wider than the 300 px card.
- **Measured** (ar, 360 px, `document.scrollWidth`):

| Where | Run | Page width |
|---|---|---|
| Screen 1 after C1 is answered | «Vab = Va − Vb = √3 · 230.9 V ∠+30° = 400 V» (`strings.ts` c1s) | 394 px |
| Screen 2 after C4 is answered | «Ia + Ib + Ic = 100∠0° + 100∠−120° + 100∠+120° = 0» (`c4s`) | 472 px |
| «افهم» after C8 | «Za = Zab·Zca/(Zab + Zbc + Zca) = 30·30/90 = 10 Ω» (`c8s`) | 412 px |

- Other runs of 30 characters or more (`c7s`, Q2 solution, `c5s`) fit at 360 px. sc and idmt have no run of 30 characters or more and no overflow on any screen or step.
- **Failure scenario:** a learner on a 360 px phone answers C4. The whole page scrolls sideways by 112 px. The quiz card's options and «التالي» button spill outside the card, and the right edge of the Arabic text is cut. That includes the start of the stem, «الأطوار الثلاثة…», and of the next item (screenshot: scratchpad `r4/vp-s2-fb.png`). The worked solution, which is the feedback the item exists to give, can only be read by panning.
- English is not affected: there are no bdi elements there.
- **Fix** (any one):
  - allow wrapping inside long runs, for example `white-space: normal` for bdi of more than about 24 characters, or put the nowrap rule only on short `num unit` runs;
  - render solution equations as a `.k-ltr` block, as sc and idmt already do;
  - add `overflow-wrap: anywhere` on `.k-fb p`.
- **Also add:** an e2e assertion that `scrollWidth <= clientWidth` after answering each item (the current overflow test only checks the unanswered state).

### N-I2 · Important · T-I3 residual: two 3ph predict items are still answered on screen before their first attempt

1. **C1 «كم جهد الخط؟» is answered by C3's stem.**
   - **Where:** `ThreePhLab.tsx:61-67` (C1 and C3 sit in the same `<Predict>` block), `strings.ts:25` `c3`: «في النجمة على 400 V …» / "In star on 400 V …". This is visible in the locked state (Playwright dump of the locked screen 1).
   - **Scenario:** the intro says phase voltage 230 V. C1 offers 230 / 400 / 690 V, and the item directly below says "In star on 400 V". A learner who does not know √3 picks 400 V, and `3ph.yd` records a first-try success.
   - **Fix:** drop the voltage from C3 ("the same star load, |Z| = 20 Ω, phase voltage 230.9 V"), or show C3 only after C1 has been answered.
2. **C7 (total P of the screen-1 star load) is answered by screen 1's readout.**
   - **Where:** `ThreePhLab.tsx:84` shows «القدرة الفعّالة الكلية 6400 W» once screen 1 is opened. C7 (`:121`, `strings.ts` c7) asks exactly for "the star load of screen 1" on screen 3, which has its own gate.
   - **Scenario:** in the natural order (screen 1, then 2, then 3) the learner has seen «6400 W» for that exact load before C7. `3ph.power` records a first-try success for reading back a number.
   - **Fix:** change C7's load, for example 12 + j16 Ω (P = 3·(230.94/20)²·12 = 4800 W), or drop the P row from screen 1's readout.
- Both items record first-try skill evidence, so the mastery model is misled. This is the class D-047 says it fixed.

### Minor

- **m-1 · sc, answers reachable with the controls before the first attempt (same class, needs deliberate action).**
  - **Where:** `ScLab.tsx:125-135` and `:213`.
  - **C1** (I″k3 at 4 km): drag the slider to 4 km and the readout shows 7.84 kA. This is the round-3 residual, unchanged.
  - **C2** (3 km): the slider at 3 km shows 9.31 kA.
  - **C8** (1000 kVA, 3 km): set kVA to 1000 and the RMU distance to 3 km, and the readout «puRes» shows 22.47 kA.
  - None of these shows in the default state. A predict-first gate like the 3ph one would close them.
- **m-2 · idmt C3, answer printed directly above it.**
  - **Where:** `IdmtLab.tsx` tryStep. `eNotice` (`strings.ts:24`) says «…زمن الإزالة تغيّر من 0.287…; وعند 2 km …», right above C3 («توقّع زمن إزالة العطل», 2 km, key 0.287 s, `idmt.time` evidence). E1 also shows the answer.
  - The spec designs C3 as "retrieval after E1", but copying a number from the line above is not retrieval.
  - **Fix:** drop "0.287" from eNotice, or move the notice after C3.
- **m-3 · 3ph advanced sheet answers C5.** It shows `I0 = 11.55 A ∠−30°` with «In = 3·I0» for exactly 100/80/60 A, and it can be opened from the footer on the locked screen.
- **m-4** · C2 and C5 have the same key (34.64 A), so a learner who memorised C2 gets C5 right by coincidence. Change C5's currents, for example 100/70/40.
- **m-5** · The gate gives no announcement. When the controls appear, nothing tells a screen-reader user that new content is now available. Add `role="status"` on the locked note, or announce the change.
- **m-6** · The `bidi-strings` test only walks `ar` properties of objects. Template functions (`S.q1`, `S.q3`, idmt `S.why.*`, `S.E`) are not covered. Call them with sample arguments in the test.
- **m-7** · The screen-3 plot description gives the p(t) range from the sampled curve as «36.4–52.3 kW». The true range (Python, 0.1° grid) is 36.34–52.34 kW, so it should read «36.3–52.3». The cause is the coarse sampling.
- **m-8** · The `dmath.ts:151` accuracy comment is still "≤ 2e-16". The measured error is 2.55e-15 against Math.sin, limited by Math.sin's own argument rounding.
- The other round-3 Minor items (M-2, M-3, M-5 to M-9, M-12, M-13) are unchanged, as D-047 says.

---

## 3. Physics: independent recomputation (Python, no engine import)

| Quantity | Lab (engine via model) | Independent |
|---|---|---|
| sc I″k3 at 2 / 3 / 4 km (450 MVA, X/R 14.29, 0.130 + j0.108 Ω/km) | 11 369.3 / 9 307.4 / 7 844.4 A | 11 369.3 / 9 307.4 / 7 844.4 A |
| sc LV terminals, 1000 kVA, 3 km (uk 6 %, ukr 0.9 %, c = 1.0) | 22 474.1 A; z_RMU 0.22031 + j0.39181 pu | 22 474.1 A; 0.22031 + j0.39181 pu |
| idmt SI 400 A, TMS 0.1: t(2000), t(4000), clearing at 11 369 A | 0.42797, 0.29706, 0.28674 s | identical |
| 3ph screen 3, unbalanced 100/80/60, PF 0.8: P, shortcut | 44 340.5 W, 55 425.6 W | identical |
| 3ph Δ ACB, Z = 16 + j12: Ia, P | 27.713 − j20.785 A (34.641 A), 19 200 W | identical |
| 3ph neutral 130/40/90 A, ACB: In, unbalance (ACB swap) | 65 − j43.30 A; 30.04 % | identical |

These match: the sc numbers, the idmt times and every 3ph value shown. The SLG `ipA` returned by the engine uses the 3PH basis, as documented at `shortcircuit.ts:74`. No lab displays it.

---

## 4. Other checks
- Locked 3ph screens: the body text and every aria-label contain none of the keys 400 / 34.64 / 11.547 / 6400 / 0 A. The only exceptions are the stems in N-I2.
- After the gate opens: phasor `dir="ltr"`, not mirrored. Screen 1 labels Va, Vb, Vc, Vab, Ia, Ib, Ic are all distinct. No console errors in any lab.
- The `.lab-body[hidden]` rule still holds: only one step is visible at a time.

---

## Verdict

- Fixed: T-I1, T-I2 and T-I4.
- T-I3 is partly fixed. Two predict items in the 3ph lab are still answered before their first attempt (N-I2).
- The T-I2 fix exposed a new Important layout fault: 3ph worked solutions overflow at 360 px in Arabic (N-I1).
- The numbers are correct throughout.

Not converged
