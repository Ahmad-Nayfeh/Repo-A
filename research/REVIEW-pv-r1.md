# Review: pv lab (rooftop PV on LV feeders: voltage rise, hosting capacity, reverse flow, inverter Q, protection and safety), round 1

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **6bd5818**. Testing used a `git worktree` in the scratchpad with `node_modules` symlinked. The build went to its own `--outDir`, and the review ran its own `vite preview` on port 4237, which was confirmed to answer (HTTP 200) before any Playwright run. One browser at a time. Nothing under `src/` or `tests/` was edited, and nothing was committed. The worktree and the server were removed afterwards.

**Verdict: not converged.** Two findings are Important: PV-I1 and PV-I2. There are no Critical findings. Every number, key and wrong-answer value matches my own model, the sign words are right, the safety teaching is right, and the predict-first gate holds in screen order in both languages.

## How it was checked

- **Build and tests** (worktree at 6bd5818):
  - `node scripts/build_docs.mjs && tsc --noEmit && vite build --outDir …/dist-pv`: passed.
  - `npx vitest run tests/unit tests/baseline tests/golden`: 36 files, 288/288 passed.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED. For pv this is 493 comparisons over 60 cases, 0 failed.
  - `PW_PORT=4237 npx playwright test tests/e2e/pv-lab.spec.ts --workers 1`: 6/6 passed.
  - `eslint` on `src/lab/pv`, `src/engine/pv.ts` and the two pv tests: clean.
- **Game unchanged.** `git diff 6bd5818~1 6bd5818 -- src/engine src/data/params.ts tests/baseline tests/golden` shows only the new file `src/engine/pv.ts`. `src/data/constants.ts` only gains lines (the PV block, 0 removed). The baseline and golden tests pass.
- **Numbers.** I wrote my own Python model (`math`/`cmath` only) without reading `check_pv.py`. It covers:
  - R_T and X_T from uk 5 % and Pk 4.7 kW;
  - a complex fixed-point solve of the constant-power end bus;
  - hosting by an upward 1 kW scan, then bisection;
  - the crossing length;
  - the Q(V) equilibrium by bisection on V;
  - the duck from the PVGIS profiles.

  Results are in §1.
- **Sources re-opened on 2026-12-04:**
  - SEC PV standard v3.2 (se.com.sa, 45 pp., `pdftotext -layout`);
  - SEC connection guidelines v3 (54 pp.; PDF created 21 Oct 2021);
  - uqn.gov.sa 4002392 (SERA decision) and 4002394 (regulation text), parsed from the HTML;
  - PVGIS 5.3 `DRcalc` for months 3, 6 and 12 at 25°/7°, and `PVcalc` (optimal and horizontal).
- **Browser.** Playwright chromium, `gs.dev.labs=1`, `gs.mode=engineer`.
  - **Leak walk, overflow and axe sweep.** 12 runs:
    - ar and en at 360 px, once with wrong answers and once with right answers, in natural order (1→5);
    - ar and en at 390 px;
    - ar and en at 1280 px;
    - reverse order (5→1) in ar at 360 and 1280 px and in en at 360 and 1280 px.

    Before each of C1–C17 (C14 in «افهم» after screen 4), the script dumped the `textContent` of all five screens, «افهم», «تحقّق» and both sheets. Hidden `<details>` were included, and the options of quizzes not yet answered were removed. It also dumped every aria-label, aria-valuetext, title and alt. It matched all of this against the key patterns of **every item not yet attempted**.

    After each gate opened, the script opened every `<details>`, moved every slider to End and Home, and checked every radio. Each time it measured `scrollWidth − clientWidth` and looked for any element outside the viewport that is not inside a clipping ancestor. axe (`.lab`, serious or critical) ran on every screen locked and open, after the controls were moved, on «افهم» after C14, on «تحقّق» and on both sheets.
  - **Bidi** (Arabic, 360 px, all screens open). I rebuilt every paragraph, label and `dt` in visual order from per-character `Range` rectangles, and every SVG axis text from `getStartPositionOfChar`. I also measured every plot legend span. I scanned the DOM for neutral-only text nodes between two `<bdi>` runs.
  - **Keyboard** (Arabic, 360 px). I answered C1 (Tab, Enter), C2 (typed 15.6, Enter) and C3 (Space), and the gate opened. The length slider moved with the arrow keys and the readouts followed (end voltage 420 V, 165.9 A).

Result of the sweep: **no key of any item appeared before its first attempt in screen order, in either language; axe found no serious or critical violation at 360, 390 or 1280 px in either language; nothing scrolled sideways at 360 or 390 px; there were no page or console errors.** The only pattern hits were the reverse-order and sheet cues listed under Minor (m-1, m-2).

---

## 1. Numbers: independent recomputation (all match)

| Item / value | My model | Lab / spec |
|---|---|---|
| Transformer | ur 0.9400 %, ux 4.9108 %, R_T 3.0080 mΩ, X_T 15.7147 mΩ | ✓ V-01 |
| C2 (0.4 km, 120 kW, PF 1, cable only) | **15.600 V** (3.90 %); W-02 27.130, W-03 9.0067, W-04 19.681 V | ✓ |
| C2 exact | cable only 414.873 V, 167.00 A; with transformer 415.561 V, busbar 400.711 V, 166.72 A | ✓ V-03/04 |
| C3 | load drop (Q 39.442 kvar) **19.544 V** vs rise 15.600 V; exact cable-only drop 20.675 V | ✓ |
| Hosting by voltage, PF 1, 400 V → 420 V (0.2/0.3/0.4/0.6/0.8/1.0 km) | 301.48 / 206.27 / 156.84 / 106.06 / 80.14 / 64.40 kW | ✓ V-06 |
| Hosting by current 310 A | 222.89 / 226.48 / 230.03 / 237.02 / 243.84 / 250.51 kW | ✓ V-07 |
| Crossing | 0.2729 km at 225.51 kW | ✓ V-08 |
| C4 (0.8 km) | voltage 80.1 kW ≪ thermal 243.8 kW; the transformer is far above both | ✓ key "voltage" |
| C5 | **98.756 kW**; W-07 102.564, W-08 197.511, W-06 214.774 kW | ✓ |
| PF 0.95 hosting (0.3/0.4/0.6/0.8/1.0 km) | 363.03 / 258.53 / 164.80 / 121.11 / 95.77 kW; thermal at 0.6 km 216.89 kW | ✓ V-10 |
| C6 (busbar 400/0.975 = 410.256 V, 0.6 km) | 51.05 kW, which is 48 % of 106.06 kW ("about half") | ✓ |
| E1 | P·R/U 8.4016 V; exact 8.1338 V | ✓ |
| E2 | Q 32.868 kvar; 17.0020 − 5.3998 = 11.6022 V; exact 10.7241 V; PF 1 exact 16.0347 V | ✓ |
| **E3** | **145.4334 kW**; exact 156.839 kW | Lab shows 145.4 ✓. **Spec V-14's "145.40" is a rounding slip; it should be 145.43** (D-064 is right; see m-14). |
| C11 / V-19 (0.6 km, 120 kW) | PF 1: 422.433 V, busbar 400.639, 164.007 A, 6.537 kW; PF 0.95 absorbing: 415.128 V, 399.050, 175.677 A, 7.500 kW; approx 24.302 → 16.837 V | ✓ |
| C12 | **175.731 A**; W-17 166.945, W-18 158.597, W-19 304.375 A | ✓ (and 415 V is the model's own PF 0.95 end voltage) |
| C13 / V-22 | Q(1.04) = 0; equilibrium **421.79 V, 3.548 kvar absorbed, 164.33 A** | ✓ |
| IEEE Cat B (S = 120 kVA) | 418.29 V, 22.637 kvar, 168.55 A | ✓ (see m-12 on the base) |
| C14 | R/X = **1.300** kvar/kW (W-21 0.769, W-22 1.00); PF at cancellation 0.6097; current ×1.640 ("about 64 %") | ✓ |
| Ratios | 1/0.95 = 1.05263; 1/0.95² = 1.10803 | ✓ |
| C8 (12:00) | 300 × 1.00342 × 0.86 = 258.88 kW → **−98.88 kW**; W-12 −141.03, W-13 −140.0, W-14 +418.88, sign +98.88 | ✓ |
| Duck, March, 300 kWp | minimum −98.88 at 12:00; peak 330 at 20:00; ramp 428.88; reverse at hours 10–14 | ✓ V-17 |
| Duck, June / Dec (March load), 300 kWp | June −89.21 at 12:00, reverse at hours **9–14 (6 h)**; Dec −70.92, hours 10–14 | not in spec; see m-6 |

**Sign conventions.**
- The engine uses the load convention: an inverter that absorbs draws q > 0. This agrees with the power lab's `conv` («في الحمل الحثّي Q موجبة»).
- The Q(V) plot axis is "absorbed + / produced −", the same convention.
- Inverter Q is always «يمتص / يُنتج». "leading/lagging" appears only in `adv.sign`, which quotes SEC fn. 4 correctly ("0.95 leading (inductive reactive power absorbed)").
- House load is «حثّي».
- `S.yQ` in Arabic shows the minus sign at the wrong word; see PV-I1.

## 2. Sources re-read (2026-12-04)

- **SEC v3.2** (Version 3.2, 3 Mar 2020, 45 pp.; §1.1 "may be superseded"):
  - §6.5 Table 2, 90–110 % continuous ✓.
  - §6.9.7.1 Table 3, 400/230 V → 380/218.5 … 420/241.5 ✓.
  - §6.8.1 and fn. 4 ✓ (triangle for ≤ 11 kW, rectangle for > 11 kW).
  - §6.8.2 modes, one at a time, SEC chooses ✓; §6.8.2.1 defaults Q = 0 and cos φ = 1 ✓.
  - §6.8.2.3 Q(V): "e.g. 0.33 Pnom", "Possible default values" 0.9/0.95/1.05/1.1 ✓. **This mode is only "for Small Scale Solar PV Systems with a Maximum Connected Capacity greater than 11kW"** (see m-11).
  - §6.8.3 ✓.
  - §6.9.3: reconnection after a trip needs 59.5–60.05 Hz and 95–105 % for ≥ 300 s, then ≤ 10 % Pnom/min ✓.
  - §6.9.4: LOM must "cease to energize … within two seconds of the formation of the island, unless differently specified by SEC", and all PV must be disconnected "before the attempt of reclosure" ✓.
  - Annex B Table 4: every value ✓. The table also lists 50/51/50N/51N defaults, which the lab rightly leaves out.
  - §6.4: the 1.2 × "PV panel" quote is verbatim ✓. The Arabic translation is faithful and says it is a translation.
  - The 16 A / 3.52 kW imbalance rule is in **§6.9.7.5**; `PV.imbalance` cites §6.9.7.2 (m-10).
- **SEC guidelines v3:**
  - §7.2.4 has the 3 % and 15 % ✓.
  - §7.2.6: technical assessment mandatory above 50 kW (ECRA V02/19) ✓.
  - The 3 % is "Small-Scale Solar PV Systems **aggregated capacity allowed in parallel with SEC** with reference to the peak load of the preceding year". It is not a per-transformer or per-feeder figure (m-9).
- **SERA 2026:**
  - 4002392: decision 9/68/2026; «تحل … محل» both the 2022 self-consumption framework (06/51/43) and the 2017 small-scale PV framework (182); "يعمل به من تاريخ نشره"; published 13-11-2026 ✓.
  - 4002394 Art. 1/2: the السعة الاستيعابية definition is **verbatim** ✓.
  - Other articles ✓:
    - 5/1/10: publish updated available hosting capacity, with GIS or heat maps where possible;
    - 6/1/4: ≤ contracted load;
    - 7/5 (and 3/6): the four categories;
    - 8/2 and 8/3.
  - No percentage-of-transformer limit was found ✓.

  The «قاعدة سابقة — استُبدلت في نوفمبر 2026» chip is honest. Spec §13 Q2 (a direct re-read is needed) is now done: the quote and the article numbers hold.
- **PVGIS 5.3:**
  - March, June and December hourly G(i) at 25°/7°, SARAH3: every frozen value matches to 0.01 W/m² ✓.
  - PVcalc: 2416.93 kWh/m²·a and 1777.24 kWh/kWp at 25°/7° (optimal), and 2248.2 and 1646.14 horizontal ✓.
  - The same output gives l_tg −11.49 %, l_aoi −2.43 % and l_spec −0.99 %, on top of the 14 % system loss (PV-I2).
- **Status chips.** These are honest:
  - SEC chips carry «(2020)»;
  - SERA is dated;
  - ECRA appears only as history;
  - IEEE is marked Vs and "comparison only";
  - assumptions are marked A (load profile, stiff MV, R at 90 °C, lumped houses, 410 V);
  - model values carry «ناتج النموذج».

  The exception is the derate label (PV-I2).

---

## 3. Findings

### PV-I1 · Important · The Arabic Q(V) axis puts the minus sign at «يمتص», and the plot legends reorder mixed labels (measured)

- **Where:** `S.yQ` = «(kvar) يمتص + / يُنتج −», drawn as the y-axis `<text>` of the Q(V) `LinPlot` on screen 4. The figure is `dir="ltr"` and the text has no direction of its own.
- **Measured** (ar, 360 px, `getStartPositionOfChar`, left to right): `(kvar) جتنيُ / + صتمي −`.
  - The trailing "−" is a neutral at the end of an LTR context, so it lands after the Arabic run, next to «يمتص».
  - The label is rotated −90°. Read from the top, as Arabic is read, it gives **«− يمتص + / يُنتج»**: the minus is attached to "absorbs", and "produces" has no sign.
  - This is the one place the lab states its sign convention for inverter Q (spec §8, W-26), so the label teaches the opposite pairing.
- **Same cause, smaller effect.** Legend spans in the LTR `figcaption` have no `dir`. Measured visual order, read right to left:
  - «حدّا 380 و 420 V» reads "V حدّا 380 و 420";
  - «حدّ الجهد 420 V» reads "V حدّ الجهد 420";
  - «حدّ تيار الكابل 310 A» reads "A … 310";
  - «500 kVA في الاتجاهين» reads "في الاتجاهين 500 kVA";
  - «SEC الافتراضي» reads "الافتراضي SEC";
  - «IEEE 1547 الفئة B» reads "B الفئة IEEE 1547".

  The units come loose from their numbers and the words swap. The cause is the kit's `LinPlot`, so other labs' mixed legends will behave the same way.
- **Fix:**
  - Give Arabic axis texts `direction="rtl"` (or wrap them in an RTL isolate), and write the label as «يمتص (+) / يُنتج (−) (kvar)». Alternatively, put the sign before each word inside one isolate.
  - Put `dir="auto"` on each `.lg` span in `LinPlot` (or `<bdi>`), so a label that starts with Arabic lays out RTL.
  - Add a unit test that no Arabic SVG/legend label ends with a neutral operator.

### PV-I2 · Important · The 0.86 "lumped" PV factor is labelled as PVGIS's loss, but PVGIS's own output gives about 0.735 for this site (assumption label not honest)

- **Where:** `PV.derate` says 'AC output per kWp per kW/m² (PVGIS default 14 % system loss as one factor)', with the chip «تقريب: فاقد 14 %». Spec PV-E27 says "temperature, inverter clipping and soiling are not modelled separately". `c8`, `w12` and `c8s` use × 0.86.
- **What the source says:**
  - PVGIS's 14 % "system loss" excludes the losses PVGIS computes itself. The PVcalc output that the lab cites (PV-E19) gives **l_tg −11.49 %** (temperature and low irradiance), **l_aoi −2.43 %** and **l_spec −0.99 %**, then the 14 %, for **l_total −26.47 %**.
  - The lab's own chips show this. The yearly in-plane irradiance (2416.93 kWh/m²) × 0.86 = 2078.6 kWh/kWp, while PVGIS gives **1777.24** kWh/kWp, a factor of **0.735**.
  - At a Riyadh noon the temperature loss is above the annual average, so the lab's noon PV is overstated by at least 15–17 %.
- **Effect:**
  - C8's net becomes about **−61 kW** instead of −98.9 kW with 0.735 (300 × 1.0034 × 0.735 = 221.3 kW). Reverse flow still happens, so **no key changes**.
  - The 300–400 kWp curves on screen 3 and the "Riyadh" framing present an overstated magnitude as if PVGIS supported it.
  - The chip is A, but its wording claims the factor is PVGIS's lumped loss, which the cited source contradicts.
- **Fix:** one of these.
  - **Relabel (cheap).** Chip/source: «فاقد النظام 14 % فقط؛ فاقد الحرارة (نحو 12 % سنويًا في الرياض حسب PVGIS، وأكثر ظهرًا) غير محسوب، فالإنتاج والسريان العكسي أعلى من الواقع». Correct PV-E27 and the en text the same way.
  - **Or model it.** Use a lumped 0.735 ("PVGIS total loss, Riyadh"), with C8 → −61.3 kW and the wrong models recomputed (W-12 −141.0, W-13 −140, W-14 +381.3). Re-check C7 and C10. Their keys hold: the minimum is still at noon and negative, and March noon is still lower than June noon.

### Minor

- **m-1 · Always-visible sheet text cues C1.** `adv.mitig` is rendered unconditionally in «للمتقدمين»: «خفض القدرة الفعّالة حين يرتفع الجهد» / "cutting active power as the voltage rises".
  - It is visible from the first load in every run, so before C1 ("end voltage higher than the busbar?").
  - The screen 1 title «الهبوط والارتفاع» / "Drop and rise" points the same way, and the screen 4 title «… وثمنها» / "… and its cost" points towards C11's "current rises".
  - **Fix:** gate `adv.mitig` (and `adv.hist`, for symmetry) on `o(1)`. Consider «الهبوط والتغيّر» or «جهد آخر المغذّي» for the screen 1 title.
- **m-2 · Reverse-order leaks** (measured; they are only reachable by visiting later screens first).
  - **Screen 3 first:** after C7–C10, the open `duckNote` says "the LV voltage rises" (C1).
  - **Screen 4 first:** after C11–C13, the readout «الارتفاع التقريبي من القضبان دون حمل 24.3 V» and the end voltage 422.4 V answer C1. The PV-hosting readouts are not shown there.
  - **«افهم» part 4** (E2, u[4]: "the rise becomes ΔU ≈ (P·R − Q·X)/U") also answers C1 before C1's attempt.
  - **intro2** names exactly two limits (420 V, 310 A) before C4, which rules out C4's third option (the transformer).
  - **Fix (optional, same as the cable/rel pattern):** open screen 3/4 controls only when screen 1 is also open, and gate «افهم» part 4 on `o(1) && o(4)`. Drop "Two limits hold it back" from intro2, or add the transformer as a third limit.
- **m-3 · Safety card before C16.** Spec §8 says "the safety card is always visible". D-064 instead shows only `safeLater` until C16 has an attempt.
  - This is a defensible departure. However, a learner who stops after C15 sees no safety content on screen 5.
  - `safeLater` («للعمل على مغذٍّ عليه ألواح شروط خاصة») already hints at C16's key.
  - The content, once shown, is correct and complete:
    - PV can keep a "dead" feeder live;
    - isolate and lock, prove dead and earth at the work site and at the house side;
    - the 2 s trip "is not relied on";
    - the rule «اتبع تعليمات جهة عملك».

    No string implies that the inverter's trip makes work safe (`c16w.b`, `c16s`, `caseTxt.c`, `Q5`, `u[5]` all checked).
  - **Owner decision:** either keep the D-064 departure and record it as a spec change, or show the full card from the start and make C16 a "why" item (for example "which of these makes the cable safe to touch?"), so that the safety rule is never withheld.
- **m-4 · Screen 1 plot clips at 360 V without saying so.**
  - At 1.0 km, 200 kW load and 0 PV, the model gives an end voltage of 269.5 V and 146 % loading. The readouts are right.
  - The profile flattens at 360 V and the end dot sits at 360 V (screenshot `plot1_extreme.png`).
  - At 1.0 km with 250 kW export the end is 466 V, which is above the 440 V top of the plot.
  - **Fix:** autoscale y, or mark clipped points with "off scale".
- **m-5 · Screen 1 term readouts mix signs.**
  - «حدّ P·R/U» shows −23.4 V for an export and «حدّ Q·X/U» shows +1.97 V.
  - The total is shown as an unsigned magnitude with «ارتفاع/هبوط».
  - The sign rule (positive = drop) is never stated. Add «(موجب = هبوط)» to the two labels, or show both terms unsigned with drop/rise words.
- **m-6 · C10's reasoning rests on a load difference the lab does not model.**
  - `c10w`/`c10s` say June's cooling load is "far larger" and that this is the main reason. The lab keeps the March load in all months (labelled A) and has no sourced profile (X-U7), so the claim carries no chip.
  - With the lab's own controls, June shows **more reverse-flow hours (6 h, 09:00–14:00) than March (5 h)**. Only the noon minimum is lower in March (−98.9 vs −89.2 kW), and that comes from irradiance alone.
  - The key (March, at noon) is right. **Fix:** say "even with the same load, March noon is slightly worse (1003 vs 966 W/m²); June's air-conditioning load, not modelled here, widens the gap". Mark the cooling-load clause as general knowledge.
- **m-7 · `c9w.b` "the sun sets before 18:00 in March".** In Riyadh (UTC+3), sunset is about 17:56 on 1 March and about 18:08 on 31 March. Say «قرابة 18:00».
- **m-8 · Q2 and C5 grade the same method differently.**
  - C5 accepts "transformer left out" (W-07, 3.85 % high) with a note.
  - In Q2, W-07 is a plain wrong answer. At 0.8, 0.9 and 1.0 km it is 2.3–2.9 % from the key, which is outside the 2 % tolerance but inside the 3 % filter, so it is graded wrong **with no explanation**. At 0.3–0.7 km it is graded wrong with `w07q`.
  - **Fix:** make Q2 consistent with C5 (accept W-07 with the note), or drop 0.8–1.0 km from Q2.
- **m-9 · History wording of the 3 % rule.**
  - `hist` and `adv.hist` say the total PV must stay "within … 3 % of the previous year's peak load", next to "15 % of the feeding transformer".
  - Guideline v3 §7.2.4 describes the 3 % as the aggregated small-scale PV capacity "allowed in parallel with SEC" against the previous year's peak load. Read beside the transformer rule, the lab's sentence suggests a local limit.
  - **Fix:** «… و 3 % من حمل الذروة للسنة السابقة لمجموع الأنظمة الصغيرة الموصولة بشبكة SEC».
- **m-10 · Clause citation.** `PV.imbalance` src "§6.9.7.2" should be **§6.9.7.5** (6.9.7.2 is the 3 % rapid voltage change). The chip text «§6.9.7» is fine.
- **m-11 · SEC Q(V) applies to systems > 11 kW.**
  - C13, screen 4 and `adv.qv` present "SEC's default Q(V)" for the lumped houses.
  - SEC §6.8.2.3 limits Q(V) to systems above 11 kW. Most rooftop houses are in category 1 (≤ 11 kW), where the triangle capability applies, with fixed cos φ / cos φ(P).
  - **Fix:** add «(للأنظمة فوق 11 kW)» to the mode label or the C13 stem, or call the 120 kW block "one larger system".
- **m-12 · IEEE Cat B base.**
  - With S = 120 kVA and P = 120 kW, absorbing 22.6 kvar gives S = 122.1 kVA, which is above the assumed rating.
  - Category B's 44 % at rated P implies S ≥ 1.09 P.
  - Either assume S = 131 kVA or note that the point exceeds the assumed rating. This is comparison only, so the effect is small.
- **m-13 · Terms.**
  - The lab writes «إثبات خلوّ من الجهد / يُثبت خلوّه» (c16, c16s, safe, caseTxt.c, Q5, u[5]). The same commit's §B10 T124 chooses **«التحقّق من غياب الجهد»** for "prove dead". Safety wording should use one term across the pv lab and the field pages.
  - T116 asks for «منحنى البطة» with «منحنى الحمل الصافي» on first use. The lab never uses «منحنى البطة»: the screen title is «البطة على المحوّل», and u[3] uses only «منحنى الحمل الصافي».
  - The other §B9 terms (السعة الاستيعابية, السريان العكسي للقدرة, العاكس, الحماية البينية, الانعزال, عمى الحماية, الفصل الخاطئ) are used as proposed.
  - «التغذية العكسية» does not appear ✓.
- **m-14 · Spec V-14** prints 145.40 kW; the value is 145.43 kW. Fix the spec line; the lab and validation are right.
- **m-15 · Key-option length cues** (TX m-2 class):
  - C17's key (74 characters in en) against 26 and 46;
  - Q5's key (77) against 55 and 25;
  - C16's key is also the longest (71/68/57).

  Shorten them, for example «بعد 300 s مستقرة على الأقل».

## 4. Items checked and fine

- **Predict-first, screen order 1→5, both languages:**
  - Items appear one after another.
  - Each screen's controls open only after all its items.
  - Wrong answers still open the gate.
  - «افهم», «تحقّق» and the «للمتقدمين» notes wait for their screens.
  - C14's R/X paragraph and formula wait for its attempt.
  - The full rise formula and the PF 0.95 option on screen 2 wait for screen 4.
  - Q4 excludes C12's own case.
  - SVG titles, aria labels and chip `title`s carry no key.
  - Option slots are spread out (key at a: 3, b: 7, c: 4 across 14 items).
- **Engineering:**
  - ΔU ≈ (P·R ± Q·X)/U with the right signs.
  - The rise is not a mirror of the drop.
  - Voltage before the thermal limit on long feeders, with the crossing at 0.273 km.
  - The tap raise halves hosting.
  - The duck: minimum at noon, evening peak unchanged, transformer bidirectional.
  - Q absorption lowers the voltage but raises the current by 1/PF and the losses by 1/PF².
  - R > X, so Q/P = 1.3.
  - The Q(V) dead band.
  - Blinding and sympathetic-tripping pictures, with the PV on the correct side of the fuse.
  - Anti-islanding 2 s and reconnection after 300 s.
  - The two voltage limits (±5 % supply band vs the 90–110 % inverter range) are never confused.
- **Accessibility and layout:**
  - axe is clean at 360, 390 and 1280 px in both languages in every state.
  - There is no sideways scroll and no element is cut at 360 or 390 px.
  - Keyboard operation works.
  - There are no duplicate ids (e2e).
- **Bidi** in paragraphs: the network line «500 kVA (13.8/0.4 kV، uk 5 %)», `adv.single`, `hist`, every solution and formula run, and the WordOut and `rev` readouts all read correctly. The «≈» and bracket runs stay inside one isolate (CABLE-I2 fix holds). Only SVG/legend labels fail (PV-I1).
- **Game:** unchanged.

## Reproduction scripts

The scripts are in the session scratchpad (not committed):
- `pvpw/walk.cjs` (leak, overflow and axe walk: `node walk.cjs <ar|en> <width> <right|wrong> <nat|rev>`);
- `pvpw/bidi.cjs` and `pvpw/lg.cjs` (visual order of paragraphs, axis texts and legends);
- `pvpw/kb.cjs` (keyboard run and the plot screenshots `plot1_extreme.png`, `qv_ar.png`);
- `pvmodel/m.py` and `pvmodel/duck.py` (independent numbers);
- `src-dl/` (the downloaded sources and their text).
