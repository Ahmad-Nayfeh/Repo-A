# Review round 2: IDMT lab (re-check) and short-circuit lab (first review)

Reviewer: independent (Claude Code session), 2026-12-04. Revision reviewed: `claude/tayyar-platform` at **7950013**.
While this review ran, another session committed `218e956` (3PH engine). It also left uncommitted edits in `src/styles.css`, `registry.ts` and the i18n files. None of those touch `src/lab/sc` or `src/lab/idmt`. N-1 below is judged at 7950013, where the bug is present. The working tree now carries an uncommitted fix for it.

How it was checked:
- Read `docs/labs/sc.md`, `docs/terms.md` (B2), D-043/D-044, `research/REVIEW-idmt-lab.md`, the two labs, the kit, and `shortcircuit.ts`.
- Recomputed in Python (no engine import; script in the session scratchpad, `round2/indep.py`):
  - I″k3 against distance (game and max case);
  - the 8 kA distance;
  - SLG with the NER, including source C0 and cable c0 (π model);
  - solid earthing;
  - LL and DLG;
  - the per-unit chain for three cases;
  - the IEC max case at LV with KT;
  - the Dyn11 MV-side currents;
  - κ and ip;
  - relay times;
  - W-01…W-10.
- Ran `npx tsx` on `src/lab/sc/model.ts` for every C11 toggle combination.
- `npm run build` and `vite preview --port 4190`. Playwright at 390 × 844 in `ar` and `en`: screenshots (1× full page, 2× per element), innerText, bdi segment dump, duplicate-id and target-size scan, and axe on all 3 screens and on the sheets.
- `npx vitest run`: 160/160 pass. `npx playwright test --trace off`: 22/22 pass. The tests do not catch N-1, S-C1 or S-I1…S-I5.

---

## 1. Verdict on the earlier IDMT findings (D-043)

| ID | Status | Evidence |
|---|---|---|
| R-1 `$<Rx…>` leaks | **fixed** | No `$<`, `{S.` or `NaN` in rendered text (ar/en). `IdmtLab.tsx:53,57,61` use `tx()`. The e2e test asserts it. |
| R-2 float tails | **fixed** | `IdmtLab.tsx:129` rounds TMS. The e2e regex `\d\.\d{9,}` would catch `0.22500000000000003`. |
| I-1 over-graded evidence | **fixed** | `IdmtLab.tsx:46-48`: `over` in steps; `ok` only when `over ≤ 1`; message per step count (`S.over(n)`). |
| I-2 C4 live lamps | **fixed** | `:80-93`: lamps show the last checked state; failure text per rule; help after 3 checks. |
| I-3 C1 readable before commit | **partly** | C1 now comes before the plot (`:190`). The slider and readout just below still give 0.428 s at 2000 A to anyone who scrolls and drags. Residual **Minor**: lock the readout and dot until C1 has an answer. |
| I-4 seeds and evidence | **fixed, with a regression** | `itemSeed` per learner (`evidence.ts:35`), `recordEvidence` keyed per item, steps kept mounted (`Shell.tsx:42`). Keeping the steps mounted caused **N-1** below. |
| I-5 duplicate ids | **fixed** | LogLog no longer emits ids (aria-label on the svg). The DOM scan finds 0 duplicate ids. |
| I-6 first mentions and refresher | **fixed** | First mentions of IDMT and TMS in `tryIntro`; «تحتاج هذا» `<details>` (`:189`); M defined; calculator note. |
| I-7 1.1·Is band | **fixed** | Bands on the grading plots (`:55`) and the family plot (`:247`). |
| I-8 advanced items 4 and 6 | **fixed** | `S.advMixed` text and a CT-ratio `Challenge` without evidence (`:248-250`). |
| I-9 terms | **partly** | All seven replacements are made except T50: «زمن المرحّل» remains in the C1 stem (`strings.ts:28`) and in `why.calc` (`:108`). Minor. Fix: «زمن التشغيل». |
| K-1 bidi class | **fixed** | `teach.tsx:16` adds √, \|, –, → and trailing `>`/`′`/`\|`. Unit test in `sc-lab.test.ts:84`. In the DOM dump every sc string segments correctly. |
| K-2 value-in-text helper | **partly** | No `fmtText` helper and no lint. The e2e leak checks are in place, and they guard the failure mode. Acceptable. |
| K-3 Challenge | **partly** | Three-state ✓, per-entry tolerance ✓, `enStem` ✓. Two gaps: (1) the slip rule is missing and D-043 does not list it as deferred; (2) after a first wrong answer the solution is collapsed (`teach.tsx:113`, `open` only when ok or on try ≥ 2), against "full worked solution after every answer". Minor. |
| K-4 FadedSteps | **partly** | Per-step tolerance ✓ and reveal on tap ✓. Multi-part entry deferred (K-4a). No per-step wrong map. No «أرني الحل» button. See the deferral judgement below. |
| K-5 evidence and state | **fixed in kit** | Quiz records per answer ✓, idempotent items ✓. `SeededQ` is still copied in each lab (`IdmtLab.tsx:113`, `ScLab.tsx:254`). Minor. |
| K-6 kit set-by-entry | **not fixed (behaviour fixed locally)** | GradeChallenge and TeeSettings are fixed in the lab. sc writes a third local copy (`ScLab.tsx:144` C3). Acceptable for now. Minor: move them to the kit before a third lab freezes the kit. |
| K-7 plot | **partly** | `LinPlot` added, ids unique, marker labels flip at the edge. LinPlot has no `bands`, and X-2 tables are deferred. Acceptable. |

**Judgement of the D-043 deferrals:**
- **Acceptable:** E-1 (verdicts unchanged), A-5, the generic `Plot`, X-2 (Minor; the status regions carry the result), and K-10 (badge and presets; the badge's absence misleads no one).
- **Acceptable only as Minor:** K-4a. It is why sc C2 and C8 collapse into "type the final number" (D-044), so the W-01/W-03 wrong methods are hard to trigger. Q1 covers the full hand calculation. Revisit with the `pu` lab.

### New in the kit / IDMT

**N-1 · Critical · `src/styles.css:980` with `src/lab/kit/Shell.tsx:42` (both labs).** `.lab-body { display: grid }` overrides the `hidden` attribute. All three steps («جرّب», «افهم», «تحقّق») therefore render on one page at once:
- computed `display: grid` on the hidden bodies;
- heights sc 2296/2162/1075 px, idmt 3485/3450/1054 px;
- the full-page screenshot of «جرّب» shows «الفكرة», C4, C11 and the seeded quiz below the try content.

The step bar does nothing visible. The worked grading solution in «افهم» and the «تحقّق» items sit under the predict items. A rule `.lab-body[hidden]{display:none !important}` exists only as an **uncommitted** edit in the working tree, made by another session.
Fix:
- commit that rule;
- add an e2e assertion that exactly one `.lab-body` is visible (`toBeHidden()` on the other two).

---

## 2. Short-circuit lab: engineering correctness

Every number shown was reproduced independently.

| Item | Lab / spec | Independent |
|---|---|---|
| I″k3 game / max, 0…7.5 km | 18.83/18.83 · 16.41/16.70 · 14.39/14.92 · 11.37/12.19 · 9.31/10.24 · 7.84/8.81 · 6.76/7.71 · 5.94/6.85 · 5.29/6.16 · 5.01/5.86 kA | identical |
| 8 kA distance | 3.877 km / 4.709 km | 3.8773 / 4.7093 |
| SLG, NER, with C0 | 1008.4 · 925.7 · 855.4 · 794.9 · 696.2 · 619.3 A | identical. Z0(2 km) 27.308 − j3.037 Ω; without C0, 842.5 A at 2 km |
| Solid earthing | 18 810 · 4 995 · 2 129 · 1 535 A | identical |
| LL / DLG at 2 km | 9.85 kA / 10.05 kA, 3I₀ 433 A | 9.846 / 10.051, 433.2 |
| Per-unit chain 1500 kVA, 2 km | 33.14 kA; 1000 kVA, 3 km: 22.47 kA | 33 137 / 22 474 A |
| IEC max at LV, 1500 / 1000 / 500 kVA | I″k3 35.87 / 24.64 / 15.06 kA; I″k1 36.95 / 25.15 / 15.25 kA; KT 0.963; κ 1.603; ip 81.3 kA | identical |
| Dyn11 MV side | 3PH 1039.6 A; SLG 618 / 618 / 0 A, 3I₀ 0 | identical |
| Relay times | earth 0.395 s and phase 0.914 s at 855 A; phase 1.600 s at 618 A | 0.3951 / 0.9139 / 1.5997 |
| W-01…W-04 at 3 km; W-07…W-10 | 15.71 / 16.12 / 8.57 / 18.83 kA; 285 kA / 651 A / 38.9 kA / 24.06 kA | identical |
| c cancels at the busbar; 21 kA at 501.9 MVA | — | ✓ |

**S-C1 · Critical · `src/lab/sc/strings.ts:71` (`ktNote`, shown in C11 and in «للمتقدمين»).** The note says «مع c = 1.05 و KT = 0.963 يكادان يلغيان بعضهما (c·KT = 1.011)». That is wrong:
- K_T multiplies the transformer impedance. K_T < 1 *raises* the current, and so does c.
- The two compound (≈ c/K_T), they do not cancel. The lab's own readout shows it: with R at 20 °C, c 1.0 without K_T gives 33.01 kA; c 1.05 with K_T gives 35.87 kA, **+8.7 %**.
- «يصحّح المبالغة» also gets the direction wrong.

The spec carries the same sentence (sc.md C11, which applies the PLAN §13 must "KT shown as a calculation correction"). An engineer who believes it will compute the LV maximum with c = 1.0 and no K_T, and will understate the breaking duty by about 8 %. That is the unsafe direction.
Fix (strings and sc.md):
«KT ليس جهازًا ولا خاصية للمحوّل، بل تصحيح حسابي في IEC 60909 يُطبَّق على ممانعة المحوّل في الحالة القصوى. قيمته أقل من 1، فيرفع التيار المحسوب، ويرفعه c = 1.05 أيضًا: معًا نحو +9 % (33.0 → 35.9 kA).»

**S-I1 · Important · `src/lab/sc/model.ts:53` with `ScLab.tsx:234-247` (C11).** The toggles do not do what their labels say:
- The «R عند 20 °C» checkbox is wired to `maxCase`, and the engine applies K_T only when `maxCase` is set. With R20 off, the «KT مفعّل» box is a silent no-op: c 1.0, K_T on/off gives 32.97 / 32.97 kA.
- `cQ` stays at 1.1 whatever the c toggle shows. The "game-like" setting (c 1.0, K_T off, operating R) therefore reads **32.97 kA**, against 33.14 kA on screen 3 and in sc.md §4C.
- K_T is computed with c_max = the chosen c (`ktCmax` defaults to `c`), so the c toggle also changes K_T (0.917 vs 0.963).

Fix:
- pass `maxCase: true` always and `thetaEndC: r20 ? 20 : <operating>`, or split R from the case;
- tie `cQ` to the c toggle (1.0 ↔ 1.0, 1.05 ↔ 1.1);
- pass `ktCmax: 1.05` fixed;
- add a unit test that (c 1.0, K_T off, R operating) = 33.14 kA.

**S-I2 · Important · `src/lab/sc/sc.texmap` (`ik1`) against the E1/E2 steps (`ScLab.tsx:57`, `strings.ts:34`).** The end formula is `√3·c·U / |2Z1 + Z0 + 3Rn|`, but the worked steps define Z0 as «المصدر + الكابل + 3Rn» (27.31 − j3.04 Ω). A learner who applies the formula to the Z0 the page just showed counts 3Rn twice and gets ≈ 0.46 kA. Fix: either write the formula as `|2Z1 + Z0|` with Z0 including 3Rn, or label the steps' value «Z0 + 3Rn». Update sc.md §10 too.

---

## 3. Short-circuit lab: spec coverage (§1–§14)

| § | Status | Note |
|---|---|---|
| 1 Objectives / skill ids | ✓ | `sc.ik3`, `sc.earth`, `sc.pu`, `sc.lv` recorded. |
| 2 Wrong-answer maps | ✓ | W-01…W-10 in C2, C8, Q1, Q3. W-06 and W-14 appear as MCQ distractors. |
| 3 Faded opening per screen | partly | E1 full with tap-to-reveal ✓ on all three screens. Screen 2's C5 sits between E1 and E2 (spec: E1, E2, then challenges); see S-I3. |
| 4A–4C worked values | ✓ | All match (§2). |
| 5 C1–C11 | partly | Gaps: C1, C5, C9 and C10 are answered on screen before commit (S-I3); C2 and C8 ask for the final number only (D-044, K-4a); C6 is text-only, with no ring view; C4's operating/20 °C toggle is merged into "calculation"; C3 has no help or solution after failures; C8 step 6 uses 3 % instead of abs 0.05 (`ScLab.tsx:208`). |
| 6 Q1–Q3; P1–P9 | Q ✓; P none | English stems ✓, seeded ✓. Practice templates are not in the build (as for IDMT). The trace gate for `sc.pu` relies on P6/P7 (§15), so in the build `sc.pu` has only C8. Minor while practice mode does not exist. |
| 7 «في الشبكة» | partly | G2 (s6), G5 (s28) and G4 text present. Missing: G6, G8, G11, G12 and G15. Links hard-code `v=1` (`ScLab.tsx:317-318`). Minor. |
| 8 Links | partly | No `dy-ef`/`cb`/`efi` codex links. No «لماذا؟» link into the lab (D-044, acceptable). |
| 9 Exam badge | missing | Deferred (K-10). Minor. |
| 10 Formulas / «للمتقدمين» | partly | Items 1, 3, 5, 6 and 7 present. Item 2 (Ith) is one sentence with no numbers. Item 4 (c max/min toggle) is text only. Formula conflict S-I2. |
| 11 «للمدرّس» presets | missing | Only `?screen=` is implemented. Minor. |
| 12 Opening state, «تحتاج هذا» | partly | Opens on screen 1 at 2 km, game call ✓, √3 reminder ✓. The **per-unit refresher before screen 3 is missing** (S-I4). |
| 13 Musts | partly | kA main unit with «0.86 kA (855 A)» ✓; I″k1 > I″k3 reason ✓ (¶5, C9); 3 screens ✓; per-unit on screen 3 ✓. The K_T must is met in form but wrong in content (S-C1, S-I1). |
| 14 Flow | partly | «جرّب»/«افهم»/«تحقّق» content ✓, but N-1 shows all three at once. |

---

## 4. Short-circuit lab: pedagogy

**S-I3 · Important · predict items are answered by the screen above them.** Evidence: Playwright readout and DOM text.
- **C5** (`ScLab.tsx:182`): the readout above shows «طور–أرض I″k1 0.86 kA (855 A)» at the default 2 km, and E1b (`:180`) has just worked the same fault to 855 A.
- **C9 and C10** (`:211`): the IEC readout (`:203-204`) shows I″k1 36.95 kA > I″k3 35.87 kA and «618 / 618 / 0 A · لا يفصل» by default.
- **C1** (`:133`): the curve beyond 2 km is hidden, but dragging the screen-1 slider to 4 km shows «7.84 kA» in the readout (tested). This last case is Minor alone, like idmt I-3.

All four record first-try evidence (`sc.earth`, `sc.lv`), so the evidence is meaningless.
Fix:
- put C5 before E1b, and C9/C10 before the screen-3 readouts;
- or hide the SLG/IEC/MV rows until the item is answered (a `revealed` flag per screen);
- for C1, hide the readout and dot beyond 2 km until C1 is answered.

**S-I4 · Important · beginner support (same class as idmt I-6).**
- The §12 per-unit refresher («تحتاج هذا»: three-phase base, I_base has √3, V_base changes at the transformer) is missing before screen 3.
- No bilingual first mention (terms R6) anywhere in the lab: `<Term>` is not used for تيار القصر, مستوى القصر, التتابع الصفري, نظام الوحدة النسبية, معامل الجهد or جهد الممانعة.
- K_T has no Arabic term at all: T31 «معامل تصحيح المحوّل» is missing.
- The calculation toggle shows «(c = 1.0)» before c is defined. It is first named in «افهم» C11.

Fix:
- add the refresher `<details class="k-need">` at the top of screen 3;
- use `<Term>` on the first mention of each term per screen;
- write «معامل الجهد c» on screen 1 and «معامل تصحيح المحوّل (KT)» in C11.

**New distribution engineer / engineer.** The screens tie the game well: s6/s28 links, 3.88 km against the IDMT cap, and 1040 A against the LV window. For an engineer the content is sound apart from S-C1 and S-I1. «للمتقدمين» is thin on Ith and the min case (Minor).

**Minor (pedagogy):**
- **M-1 · `strings.ts:60`, ¶3.** «يفصل هذا العطل عنصر العطل الأرضي، لا عنصر الطور» repeats idmt E-4: at 855 A the phase element also starts and trips at 0.914 s. Write «يفصله العنصر الأرضي أولًا (0.40 s) قبل عنصر الطور (0.91 s)».
- **M-2 · `ScLab.tsx:284-291`.** Switching screens unmounts them, so entries and fading state are lost. Evidence is safe (idempotent). Keep the screens mounted with `hidden`.
- **M-3 · `ScLab.tsx:34`.** «|Z_Q| = 13.8² / 450 → 0.0296 + j0.4222 = 0.4232 Ω» reads as complex = magnitude. Write «|Z_Q| = 13.8²/450 = 0.4232 Ω → Z_Q = 0.0296 + j0.4222 Ω».
- **M-4 · Q3 (`ScLab.tsx:275-279`).** The stem gives only |I″k| at the RMU, so the learner can only add magnitudes. The error is below 0.5 %, inside tolerance. The solution should say «جمع المقادير هنا تقريب مقبول لأن ممانعة المحوّل تهيمن».
- **M-5 · C3 (`:144-157`).** No hint or solution after failures (the spec's success note is the only text).
- **M-6 · Screen 3 readout (`:204`).** The MV-side values are IEC max-case values, but this is not labelled, and the phase-element time 1.600 s (spec §4C) is not shown.
- **M-7 · `strings.ts:73`.** κ 1.271 / ip 20.4 kA at 2 km are game-call values next to the breaker making rating, which is a max-case quantity (max case: κ 1.372, ip 23.6 kA). Label «حساب اللعبة» or quote the max case.

---

## 5. Arabic

- Western digits and Latin units throughout ✓. kA main unit ✓.
- The bdi dump shows correct isolation for every Latin run checked: «[1000 kVA (uk 6 %)]»، «[3×300 Al (0.130 + j0.108 Ω/km)]»، «[c·KT = 1.011]»، «[I″k3]»، «[13.8/0.4 kV]». K-1 works.
- Register: clean MSA.

**Minor (Arabic):**
- **M-8 · terms.** «قضيب المحطة» should be «قضيب التوزيع في المحطة» on first mention (T10). «مقنّن المهمات 21 kA» is not a term in terms.md; use «مقنّن قطع المفاتيح (21 kA)» or add the term. «يُبلغ» → «لا يُبلَغ … إلا فوق 501.9 MVA».
- **M-9 · `strings.ts:31`.** «لكن بين طور والأرض» → «لكنه بين طور والأرض».
- **M-10 · number grouping (A-5, deferred).** Within this one lab: «144 337.6 A» (C8 solution, `ScLab.tsx:210`), «144337.6» (Q3 solution, `:279`) and «4183.7 A». Pick one rule.
- **M-11 · readouts.** «0.26 + j0.216 Ω» next to «0.0296 + j0.4222 Ω» (trailing zeros dropped; `zs` uses max fraction). Use a fixed fraction count in `zs`.

---

## 6. Accessibility and mobile (390 px)

- No horizontal scroll on any screen or step, in ar or en ✓. No duplicate ids ✓. No console errors ✓. Sheets have no axe violations ✓.
- Each screen has one axe `heading-order` (moderate). Worked-example `h3` follows the page `h1` with no `h2`. Minor.

**Minor (accessibility and mobile):**
- **M-12 · `.k-readout` at 390 px.** Three columns make the values wrap mid-number: «0.0296 + / j0.4222 / Ω», «618 / / 618 / 0 / A», «3PH 1040 / A» (screenshots `e-readout1.png`, `e-readout3c.png`). Use 2 columns or `white-space: nowrap` with a full-width row for long values.
- **M-13 · `Choices` cards (C11, kVA, screen picker).** The radio sits above a wrapped label, with an empty 44 px-high input box beside it; «1500 / kVA» breaks. Inline the radio and set `white-space: nowrap` on short labels.
- **M-14 · `LinPlot`.** The aria-label gives one point only (X-2, deferred). Acceptable.

## 7. Safe practice

- C-18 label «عند أطراف المحوّل، لا عند نقطة توصيل المشترك» with no compliance claim ✓.
- The MV earth element is shown as blind to LV earth faults ✓.
- 21 kA against S″k ✓.
- The only unsafe content is **S-C1**: it leads to understating the LV maximum.

---

## Verdict

**Not converged.**
- Critical: **N-1** (all lab steps visible at once at 7950013; the fix is uncommitted), **S-C1** (K_T note teaches that c and K_T cancel, when they compound by +8.7 %).
- Important: **S-I1** (C11 toggles: K_T no-op without R20, hidden cQ 1.1, 32.97 vs 33.14 kA), **S-I2** (3Rn counted twice in the I″k1 formula against the steps), **S-I3** (C1, C5, C9 and C10 answered on screen before commit), **S-I4** (per-unit refresher, first mentions and the K_T term missing).
- IDMT: all Critical/Important items are fixed or acceptably partly fixed. I-3 and I-9 have Minor residuals.
