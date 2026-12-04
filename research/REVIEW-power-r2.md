# Review: power lab, round 2 (convergence check)

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **6b73690** ("Power lab review round 1 fixes (D-053)"). Nothing under `src/` or `tests/` was edited, and nothing was committed.

The working tree also holds another session's uncommitted `tx` lab work: `src/lab/tx/`, `src/engine/transformer.ts`, additions to `constants.ts`, `registry.ts` and `i18n`, and `vite.config.ts`. It is all additive, and none of it touches `src/lab/power/` or `PF.*`. The build tested below includes it.

## How it was checked

- **Build and server.** `npx vite build --outDir <scratchpad>/pw-r2-dist`, then `vite preview` on port 4184.
- **Tests.** `tests/e2e/power-lab.spec.ts`: 4/4 passed with `PW_PORT=4184`. `tests/unit/power-lab.test.ts`: 7/7 passed.
- **Physics.** Every key and wrong-map value was recomputed again in Python, using `math` and `cmath` only.
- **Q3 seeds.** Python reproduces `splitmix32` and `q3()` from `PowerLab.tsx:270–278`. It applies the `SeededQ` wrong-map filter (drop an entry within 3 % of the key) and the `Challenge` acceptance rule (`|x − key| ≤ 0.02·key`, `teach.tsx:96–99`). Its (R, L) draws for seeds 1..200 are byte-identical to the same generator run in Node.
- **Leak walk** (Playwright, `chromium.launch()`, 360 px, ar and en, empty store).
  - On each screen, before each item, the script dumped the visible lab body. The quiz options were removed. Arabic mode also includes the English stems.
  - The dump also took every aria-label, aria-valuetext and title, the SVG `title`/`desc`, and the header.
  - The dump was matched against regexes for the key of this item and of every later item on the screen. The script then answered wrongly.
  - It covered screens 1–4, «افهم» (before E1 and E2, at E2's Qc step, and before C13) and «تحقّق» (before each of Q1–Q4, with Q1/Q3 keys computed from the drawn prompt).
- **Overflow sweep** (ar and en; 360 and 390 px; a pass with wrong answers and a pass with right ones). Each pass did the following:
  - answered every item on screens 1–4;
  - opened every `<details>`;
  - moved every slider to both ends and chose the 300 µF capacitor;
  - completed E1, E2 and C13;
  - answered Q1 and Q3 on 11 seeds each, plus Q2 and Q4;
  - opened both sheets.

  It measured `scrollWidth − clientWidth` after each action (364 measurements) and looked for visible elements outside the viewport that are not inside a clipping scroller.
- **Bidi in Arabic** (360 and 390 px, everything open).
  - For each `p`, `h2`, `h3`, `dt`, `dd`, `li`, `summary`, `label`, legend and SVG `text`, the script joined the element's text nodes.
  - It found every Latin/math run in the joined text, including runs that cross `bdi` boundaries.
  - It took a per-character `Range` rectangle for each run and flagged any run whose characters are not left-to-right on a line.
  - The detector was validated on the known m-6 case (r1), which it finds.
- **axe-core** (serious/critical) on each screen, locked and open, and on «افهم» (before and after), «تحقّق» (before and after) and both sheets, ar and en.

## 1. Round-1 fixes: verified

| Item | Evidence | Result |
|---|---|---|
| **P1-I1**: no «متأخر»/"lagging"/sign convention on screen 1 before C1 and C2 | `S.conv` now renders only inside `g.open` (`PowerLab.tsx:84–86`). In a fresh ar and en load, screen 1's body has no «اصطلاحات»/"conventions" and no «متأخر»/"lagging", both initially and after C1. After C1 the body has no «متأخر/يتأخر/lagging/lags» outside the C2 options. The leak walk found no C2 key before C2 in either language. The note appears once the screen opens (checked). The e2e test now asserts "lagging" is absent before C1 and C2. | **Fixed** |
| **Rule card not visible before C12** | The `<aside>` moved into the opened part (`PowerLab.tsx:219–224`). A fresh load, with C10 and C11 answered and before C12, has no «PC.5.2.5»/«القاعدة»/"The rule" in the body or in any `title` attribute, in ar or en. After C12 the card is visible. | **Fixed** |
| **C7's solution no longer gives C8's intermediate** | `c7s` (`strings.ts:69`) is now "1/0.7 = 1.43, so the current rises by 43 %", with no amperes. The leak walk found no `270.6` (C8) and no `PF²`/`2.04` (C9) before C8 and C9, after a wrong C7. | **Fixed** (see m-2 residue below) |
| **Seeded Q3 never accepts a 50 Hz answer** | Seeds 1..200 give 21 (R, L) combinations with R ∈ {5, 10, 15} and L ∈ {40…100} mH. The smallest relative gap between the 50 Hz value and the key is **8.69 %** (R 15, L 40: key 10.814, 50 Hz 11.754). That is well outside the 2 % acceptance band, so no seed accepts a 50 Hz answer, and none does when it is rounded to 0.1 A or 1 A either. The 50 Hz entry is never removed by the 3 % filter, so W-05's message is always shown. No other wrong-map value falls inside 2 % on any seed. | **Fixed** |

## 2. Physics: independent recomputation (all match the lab)

| Item | Python | Lab |
|---|---|---|
| C1 | 325.27 V | 325.3 |
| C2/C3 | Z = 10 + j18.850, 21.338 Ω ∠62.05°, I 10.779 A | ✓ |
| C4 | P 1150 W, Q 1991.9 var | ✓ |
| C6 | 10 kVA | ✓ |
| C7 / C8 / W-11 / C9 | ×1.4286; 270.63 A; 468.75 A; 2.0408 | ✓ |
| Loss at PF 0.8 | 5.713 kW | ✓ |
| C11 | 247.40 kvar (Q1 526.78) | ✓ |
| C12 | Q −273.22 kvar, \|S\| 892.83 kVA, PF 0.9520 leading; 0.95 leading marker 806.16 kvar | ✓ |
| C13 | 247.93 kvar | ✓ |
| E1 | 1200, 0.75, 900, 394.42, 505.58, 1263.16 | ✓ |
| E2 | 375, 0.8819, 330.72, 123.26, 207.46, 394.74 | ✓ |
| Q2 / Q4 | 0.6233 / 72 kvar | ✓ |
| Q3 (all 21 combinations) | for example (10, 60) 9.300 A; (15, 40) 10.814 A | prompt-derived keys accepted in the sweep |
| Advanced: Δ/Y µF | 1367.2 / 4101.6 µF | ✓ |
| Advanced: THD | 0.8821, ceiling 0.9285 | ✓ |
| Advanced: resonance | h 8.165 (489.9 Hz); detuned 3.780 (226.8 Hz) | ✓ |
| «في الشبكة» | 33.47 A / 28.45 A | ✓ |

## 3. Fresh pass: results

- **Gating and leaks.** No key of a current or later item appeared on its own screen before its attempt. This holds in ar and en, on screens 1–4, on «افهم» (C13, and E2's Q2 and Qc) and on «تحقّق» (Q1–Q4). There is one exception, which is an intermediate and not a key (m-12 below). Every screen stayed locked until all its items were tried, and then opened.
- **Overflow.** In 364 measurements the largest `scrollWidth − clientWidth` was **0 px**, and no visible element lay outside the viewport. There were no page errors or console errors.
- **Bidi (Arabic).** Every math run reads LTR in place, including the new `c7s` «1/0.7 = 1.43». The only out-of-order run is r1's m-6 (`I ∝ 1/PF` displayed as «1/PF ∝ I» in Q2's solution), which is still open. The other flags were the detector catching an Arabic colon or parenthesis at a run edge, which is correct RTL placement.
- **axe.** There were no serious or critical violations in any state.

### Minor (new or still open; none blocks convergence)

- **m-12 (new) · C2's solution gives C3's reactance.**
  - `c2s` (`strings.ts:30`), shown after C2, reads «Z = 10 + j18.85 Ω، زاويتها +62.05°».
  - C3 then needs only |Z| and I, and the 50 Hz habit (W-05) can no longer appear in C3, because X at 60 Hz has already been given.
  - This is the same class as r1 m-2. **Fix:** give the angle without the reactance in c2s (e.g. «التيار متأخر بزاوية 62°»), or say "the coil's reactance makes Z inductive".
- **m-13 (new) · The advanced sheet states C11's key.**
  - `adv.yd` (`strings.ts:138`) says «لـ 247.4 kvar على 400 V». The «للمتقدمين» sheet can be opened from the footer at any time, including before C11.
  - It is not tied to C11's setup (850 kW, 0.85), so it is a weak cue.
  - **Fix:** use another kvar value, or point to "the bank from screen 4".
- **m-2 residue · C7's wrong feedback still gives C8's formula.** C7's wrong feedback a (`c7w.a`) still gives I = P/(√3·U·PF), so W-11 (missing √3) cannot be observed for learners who chose a.
- **m-3 (still open, more frequent) · Seeded items can repeat a Try item whose answer is printed.**
  - Q3 can still draw R 10, L 50, which is C3 exactly (key 10.779, printed in C3's solution). Seeds 4, 11, 144, 171 and 193 do this, 5 of 200. The narrower set (21 combinations) raises the chance from 1/54 to 1/21.
  - Q1 can still draw 850 kW at 0.85, which is C11.
  - **Fix:** exclude (10, 50) in `q3` and (850, 0.85) in `q1`.
- **m-10 extended · «افهم» states two Try keys.** The «افهم» tab can be opened before the Try items.
  - Paragraph 2 (`strings.ts:119`) «في الملف يتأخر التيار عن الجهد» states C2's key.
  - Paragraph 5 «ولا تتغيّر P» states C10's key.
  - This is a separate step and is consistent with how earlier reviews grade it.
- **Still open from r1:** m-5 (history scope), m-6 (∝ order), m-7 (English words in Arabic aria-labels), m-8 («سعة المكثّفات»), m-9 (wording), m-11 (moderate heading-order).

## Verdict

No Critical or Important findings. All four round-1 checks are fixed, and the 200-seed Q3 check shows a margin of at least 8.69 % against the 2 % band. The fresh pass found no wrong number, no answer on screen before its attempt, no sideways scroll at 360 or 390 px, no reading-order fault beyond the known Minor m-6, and no serious or critical axe violations. What remains is Minor.

Converged
