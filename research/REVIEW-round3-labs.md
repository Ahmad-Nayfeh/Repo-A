# Review round 3: sc lab re-check (D-045) and three-phase lab (first review)

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **1165678** (working tree: only `docs/VALIDATION.md` modified, not touching the labs).

How it was checked:
- `npm run build` ✓; `npx vitest run` 164/164 ✓; `npx playwright test --trace off` 25/25 ✓; `bash validation/run_all.sh` ✓ (3PH 416 comparisons, 0 failed).
- Independent Python (no engine import; scratchpad `round3/indep.py`) for: Y/Δ in ABC and ACB, the neutral current, Fortescue, unbalance, S and p(t), Δ→Y and Q2.
- `npx tsx` probes of `sinCosDeg`/`atan2Deg` (`round3/trig.ts`) and of the sc `lvIec` settings (`round3/sc.ts`).
- Bidi segmentation of every `ar` string in both labs through `BIDI_RUN` (`round3/runs.ts`).
- Playwright at 360 and 390 px, ar/en, all screens and steps:
  - screenshots;
  - overflow scan;
  - bdi dump;
  - phasor `dir`/transform and aria-label;
  - console errors (none).

---

## 1. Round-2 findings against D-045 (sc lab)

| ID | Status | Evidence |
|---|---|---|
| N-1 (Critical) steps all visible | **fixed** | `src/styles.css:1085` `.lab-body[hidden]{display:none !important}` is committed. The e2e test `tests/e2e/3ph-lab.spec.ts:38-44` asserts one visible `.lab-body` for idmt, sc and 3ph, and it passes. |
| S-C1 (Critical) KT "cancels" c | **fixed** | `src/lab/sc/strings.ts:71` now says both raise the current, and `docs/labs/sc.md:137` is corrected. Unit test `sc-lab.test.ts:60` checks KT on > KT off. Measured KT effect: +3.48 % (1500 kVA), +3.59 % (1000), +3.09 % (500). Residual Minor: the note quotes «KT = 0.963 … 3.5 %» for every size while C11 lets the learner change the size. Fix: «لمحوّل 1500 kVA». |
| S-I1 (Important) C11 toggles | **fixed** | `model.ts:57-60` has two named settings and KT in the max case only. Game call at 1500 kVA, 2 km: 33 137 A, which equals the per-unit chain (`sc-lab.test.ts:59`). Max: 35 868 A with KT, 34 662 A without. The checkbox is disabled outside the max case (`ScLab.tsx:245`). |
| S-I2 (Important) 3Rn counted twice | **fixed** | `sc.texmap`: `|2Z1+Z0|`, Z0 = Z0Q + Z0L + 3Rn, consistent with the E1b/E2b steps. |
| S-I3 (Important) predict items answered above | **fixed, Minor residual** | C5 now comes before the plot and E1b (`ScLab.tsx:180`). C9/C10 come before the readouts (`:200`). C1 comes before the plot (`:123`), with the curve cut at 2 km. Residual (as idmt I-3): dragging the slider still shows I″k3(4 km) in the readout (`:135`) before C1 is answered. |
| S-I4 (Important) beginner support | **partly → Minor** | Done: the per-unit refresher (`:199`), c defined before the toggles (`:122`, `strings.ts:121`), «معامل تصحيح المحوّل KT» and «مستوى القصر (fault level)». Still open: `<Term>` is used nowhere. التتابع الصفري, نظام الوحدة النسبية and جهد الممانعة have no bilingual first mention. Acceptable as Minor. |

New in sc, found while checking 3ph: Greek/angle runs break bidi in sc too (`sc.S.c2`, C5/Q2 solutions). See **T-I2**.

---

## 2. Three-phase lab: engineering correctness

Every value in the lab reproduces independently:

| Quantity | Lab | Independent |
|---|---|---|
| Vab, ABC / ACB | 400 V ∠+30° / ∠−30° | 400.000 ∠30.000° / ∠−30.000° |
| Y, 16 + j12 Ω | I 11.547 A ∠−36.87°; S 6400 W + j4800 | identical |
| Δ | I_branch 20 A; I_line 34.641 A, lags Iab by 30° (ABC), leads by 30° (ACB); P 19 200 W | identical |
| Neutral 100/80/60 A, ABC / ACB | 34.641 A ∠−30° / ∠+30° | identical |
| Sequence, ABC | I0 11.547 ∠−30°, I1 80 ∠0°, I2 11.547 ∠+30° | identical |
| Unbalance, ABC / ACB (supply-referenced) | 14.434 % | 14.434 % / 14.434 % |
| Screen 3 balanced, PF 0.6 / 0.8 / 1 | p(t) constant 41.57 / 55.43 / 69.28 kW | identical, ripple < 1e-10 |
| Screen 3 unbalanced, PF 0.8 | P 44.34 kW, p 36.35…52.33 kW; greyed shortcut 55.43 kW | identical |
| Δ→Y | 30 → 10 Ω; E3.3 5 / 3.333 / 10 Ω | identical |
| Q2 | 55.43 kW; distractors 69.28 / 166.28 kW | identical |

The following are correct:
- the `deltaLoad` cyclic line currents;
- `starToDelta`;
- `instantPower` (√2·Re(V·e^{jθ}));
- Fortescue with `A120`/`A240`;
- `unbalance` swapping the components for ACB.

The «للمتقدمين» numbers (I1 80 A, I2 11.55 A, 14.43 %) and the PQ.unbal limits (research/27) match.

**T-I1 · Important · `src/engine/math/dmath.ts:170` `sinCosDeg`.** For −2.8e-14 < deg < 0, `d = deg % 360 + 360` rounds to exactly 360. That gives q = 4 and r = 0, so the function returns [−1, 0], which is 270° instead of ≈0°.
- Probe: `sinCosDeg(-1e-15)` → `[-1, 0]`; `polar(100, -1e-14)` → `{re: 0, im: -100}`.
- The lab does not reach it today: every angle passed is exact, and `ang(v[0])` is exactly 0.
- It is reachable, though, through any `polar(m, ang(z) − φ)` where `ang` returns −1e-15 from a noisy phasor (`atan2Deg` of a near-zero negative imaginary part). That is exactly the pattern `powerCase` uses.
- Neither the tests nor `check_3ph.py` probe the wrap.

Fix:
- after reduction, add `if (d >= 360) d -= 360;`;
- add unit and validation rows for −1e-15, −0, 359.99999999999994, 720 and −360.

Minor in the same file:
- `atan2Deg(-1e-300, -1)` returns −180, outside the documented (−180°, 180°] (`:193`). Use `y < 0 && a !== 180`.
- The "≤ 2e-16 absolute" accuracy claim (`:151`) is not met against Math.sin: max 2.6e-15 over ±720°. The comparison is limited by Math.sin's own argument rounding, so the claim is unproven. State "≤ 1e-14" or verify it with a high-precision reference.

---

## 3. Pedagogy

**T-I3 · Important · every check item on the «جرّب» screens is answered on screen at the default state** (same class as round-2 S-I3, but lab-wide; the lab type is "predict first").

| Item | What answers it, and where |
|---|---|
| C1 «جهد الخط؟» | Readout «جهد الخط 400 V» (`ThreePhLab.tsx:50`), and intro1 says «400/230 V» (`strings.ts:10`). |
| C2 Δ line current | Toggle Δ → readout 20.000 / 34.641 A (`:51`). |
| C3 Y line current | Default readout «تيار الخط 11.547 A» (`:51`). |
| C7 total P | Default readout on screen 1, «6400 W» (`:51`). |
| C4 balanced neutral | Set the three sliders above it to 100 → readout 0 (`:82-86`). |
| C5 |In| for 100/80/60 | Default readout «34.64 A ∠−30°» (`:86`), and the phasor aria-label (`:79`). |
| C6 balanced p(t) | The flat «المجموع» line in the plot directly above it, default balanced (`:106-112`), and intro3. |

All of these record first-try evidence (`3ph.yd`, `3ph.neutral`, `3ph.power`), so the skill evidence measures reading, not understanding.

Fix (as in sc):
- move C1/C2 above the connection toggle and the readouts;
- give each screen a `revealed` flag: hide the readouts, the In arrow and the sum curve (show phases only) until the predict item is answered;
- place C3/C7 in «افهم», or hide the I_L and P rows until answered;
- drop «400/230 V» from intro1 (say «شبكة الجهد المنخفض»), or change C1's numbers (e.g. 127 V → 220 V legacy);
- keep In out of the aria-label until C5 is answered;
- add an e2e check that the C-item keys are absent from `.lab-body` text before the first answer.

Evidence is recorded once per item: ✓ (kit idempotent; fixed item ids, seeded ids for Q1/Q3).

Minor (pedagogy and spec):
- **M-1** Q1 has no W-03 (0 A) in its wrong map (`ThreePhLab.tsx:146`). The spec lists W-01…W-03. Add `{value: 0, why: S.w03, absTol: 0.5}`.
- **M-2** Spec §3 says "a time strip shows v, i and p" on all screens, but only screen 3 has one. §6 asks for live I0/I1/I2 bars for screen 2; the lab shows static text for 100/80/60 (`:186`). Implement both, or narrow the spec.
- **M-3** Changing screens unmounts them (`:164-166`), so the learner's state is lost (same as sc M-2).
- **M-4** `strings.ts:78` says «اللعبة تحلّ الشبكة متوازنة … إلا عند الأعطال الأرضية». The game also has LL faults (`src/engine/scenario/district.ts:193`). Write «إلا أثناء الأعطال غير المتماثلة (طور–أرض، طور–طور، طوران–أرض)», and the same in 3ph.md §7.
- **M-5** `tests/e2e/3ph-lab.spec.ts:4`: the header comment says "Short-circuit lab".

## 4. Arabic, terms and bidi

**T-I2 · Important · `src/lab/kit/teach.tsx:16` (`RUN`): Ω, φ and ∠ are not in the run classes.** The Latin runs therefore split around them. Rendered (ar, 360/390 px screenshots):

| String | Rendered |
|---|---|
| `3ph.short`, `sumP`, `u[3]` | «φ√3·U·I·cos», «φΣ U·I·cos» (the formula is reversed) |
| `3ph.c3` | «Ω (\|Z\| = 20 Ω) 16 + j12» |
| `3ph.c4s` | «[Ia + Ib + Ic = 100]∠[0° + 100]∠−[120° …]», scrambled after the answer |
| Other affected strings | `c1s`, `c6s`, `c7`, `c8`, `c8s`, `intro1`, `q3` |

In sc: `S.c2` «([Z_Q = 0.0296 + j0.4222] Ω، …)», and the C5 and Q2 solutions.

The round-2 K-1 claim ("every sc string segments correctly") missed these. Fix:
- add `Ωφθ∠ω` to the start, inner and end classes of `RUN`;
- add a unit test that runs every `ar` string of every lab through `BIDI_RUN` and asserts that no Ω/φ/∠ is left outside a run (the probe is `round3/runs.ts`).

Minor (Arabic and terms):
- **M-6** «الفرق الطوري» (`strings.ts:19` c1w.a, `:58` u[1]) reads as "phase(-angle) difference", the very confusion the item targets. Use «فرق المتّجهين (Va − Vb)».
- **M-7** T36: `adv.seq` (`:71`) «مجموعة صفرية/موجبة/سالبة» → «التتابع الصفري (I0) والموجب (I1) والسالب (I2)».
- **M-8** R6/T16: no `<Term>` and no English first mention in the lab, for example «تيار التعادل (neutral current)» with «نقطة التعادل (النيوترال)» per T16, and «مخطط المتّجهات (phasor diagram)». `docs/terms.md` has no rows for these:
  - متّجه/مخطط المتّجهات;
  - نجمة/مثلث;
  - تسلسل الأطوار;
  - معامل القدرة;
  - القدرة الفعّالة/الظاهرية/اللحظية;
  - عدم التوازن;
  - التوافقيات الثلاثية.

  Add them («owner sign-off pending»).
- **M-9** C1 option «690 V (3 مرات)» → «690 V (ثلاثة أضعاف)».

## 5. Phasor diagram, accessibility and mobile

Good:
- `Phasors.tsx`: `dir="ltr"`, no transform, y up, 0° to the right, counter-clockwise (Vb at −120° lower left, Vc upper left; ACB swaps them).
- Not mirrored in ar.
- Labels are mono 11 px.
- Marker ids are unique per instance (dup-id scan: 0).
- No horizontal overflow at 360 or 390 px on any screen or step (ar/en).
- No console errors.
- Axe serious/critical: 0 (e2e).

**T-I4 · Important · `src/lab/kit/Phasors.tsx:28` with `ThreePhLab.tsx:73-74`: screen 2 labels collide in the default state.**
- The polygon's Ic tip and the In tip are the same point. The In arrowhead covers the «Ic» label: only «I» is visible (`ph-ar-360-s1.png`).
- In the balanced case In = 0, and the «In» label sits on the origin over the Ic arrowhead.

This is the lab's key diagram. Fix:
- offset a label that shares a tip with an earlier arrow;
- or place polygon-side labels at the side's midpoint (normal offset);
- hide the «In» label when |In| is below the draw threshold (`long` false), or write «In = 0» in the legend.

Minor:
- **M-10** `.k-greyed` (`styles.css:1084`) is opacity .45 with a line-through. That is low contrast, and "invalid" is conveyed only visually. Add text, for example «غير صالح: الأحمال مختلفة», and keep the value contrast at or above 4.5:1.
- **M-11** The LinPlot y tick shows «−0» (`LinPlot.tsx:13`: `Math.ceil(-10/20)*20 = -0`; `format.ts:16`). Normalise with `v + 0` / `Object.is(n,-0)`.
- **M-12** The screen 3 plot has 11 SVG text nodes rendered below 11 px at 360–390 px: tick and axis labels, with the rotated Arabic y label hard to read. Use a larger tick font, or put the y label above the axis.
- **M-13** The screen-picker cards wrap «2 · تيار / التعادل» (same as sc M-13).

---

## Verdict

- Round-2 sc: both Critical items fixed; S-I1 and S-I2 fixed; S-I3 fixed with a Minor residual; S-I4 partly fixed, Minor residual.
- 3ph engineering: the lab numbers are correct throughout. One latent engine bug in degree trig (T-I1).
- Important: **T-I1** (`sinCosDeg` wraps tiny negative angles to 270°), **T-I2** (Ω/φ/∠ break bidi in 3ph and sc), **T-I3** (every 3ph check item answered on screen before commit), **T-I4** (Ic/In labels collide in the default phasor polygon).

Not converged
