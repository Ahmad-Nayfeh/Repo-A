# Review r2: teaching template kit and the pilots tprot and sc (D-097)

_Independent review of commit 98255e2 on `claude/tayyar-platform`, 2026-12-14. Scope: src/lab/kit/template.tsx,
template.css, templateText.ts, scripts/vite/texsteps.mjs, the FadedSteps changes in src/lab/kit/teach.tsx, and the
retrofit of `tprot` and `sc` (teach.ts, *.texmap, «افهم»). Checked against docs/TEACHING-RULES.md (12 rules + focus
aids), the engine (src/engine/tprot.ts, shortcircuit.ts, perunit.ts, protection.ts), src/data/params.ts, docs/labs/*.md
and the glossary docs/terms.md. Written before reading research/REVIEW-teaching-r1.md._

Method: read every symbol, formula, step text and worked example; recomputed the worked examples with the engine
(a throw-away vitest probe); built the app and looked at both labs at 390×844 and 360×740, Arabic and English
(overview, step-by-step formula, worked examples); measured sideways scroll, text size and target size; ran axe through
tests/e2e/teaching.spec.ts. Line numbers are those of 98255e2.

Severity: **Critical** = a learner gets a wrong answer, or an item's key before its attempt; **Important** = breaks a
teaching rule or misleads; **Minor** = polish.

## Critical

**C-1 · sc «افهم» prints the keys of C9 and C10 before they are attempted.** src/lab/sc/ScLab.tsx:359 shows S.u[3] and
S.u[4] in topic 3 with no gate. S.u[4] (src/lab/sc/strings.ts:62) says a phase-to-earth fault at the Dyn11 LV terminals
is «أكبر قليلًا» / "slightly larger" than the three-phase fault (C9's key word, which the chain texts are tested never to
print) and that the 13.8 kV relay sees "current in two phases only, with no residual current" (C10's key, option b). The
M8 unit test only scans teach.ts, so it did not catch this. The paragraph was ungated before D-097 too, but the new topic
layout makes it the first thing under the case card.
_Fix:_ each topic's prose waits for its screen, like the worked example: S.u[0..1] behind screen 1, S.u[2] behind
screen 2, S.u[3..4] behind screen 3 (data-test `u-*`). teaching.spec.ts now checks that no `u-*` paragraph is shown
while the screens are unanswered. **Fixed.**

## Important

**I-1 · sc topic 2 prose points at C5 before it is attempted.** ScLab.tsx:351, S.u[2]: "the NER limits the current
strongly near the station, and it falls with distance" rules out C5's options a and c. _Fix:_ gated with C-1. **Fixed.**

**I-2 · tprot topics' prose was ungated by the retrofit.** TprotLab.tsx:366, 374, 382 show S.u[0..2], which before
98255e2 waited for screens 2-4. S.u[1] ("faster than the feeder relay by a margin") leans on C4. _Fix:_ each paragraph
waits for its screen again (no number keys were involved). **Fixed.** The formulas, case cards and notes stay open
before the screens by design (symbols only, no keys); see M-14.

**I-3 · Symbols print as raw ASCII with underscores** («I_tf», «u_k», «S″k» in monospace) in the symbol tables, the step
caption («نضيف u_k»), the worked-example inputs and the symbolic step lines (template.tsx:50, 89; teach.tsx:212, 219).
They do not look like the formula above them, and a screen reader reads "I underscore t f". (Also raised by the
coordinator from the author's screenshot.) _Fix:_ new `SymText` in src/lab/kit/teach.tsx renders a symbol or a
symbolic step as an italic letter (upright for ALF, TMS, max) with a real `<sub>`/`<sup>`, in the math font, subscripts
never under 14 px; `RxS` does the same for symbols inside prose (step captions, case cards, notes, how-to, symbol
sources) through a new optional mapper in `bidi()`; the live region speaks «I tf» (`symSay`). Used in SymbolTable,
StepFormula, FadedSteps inputs and step lines. Tests: no `_` in the overview table, step captions or inputs. **Fixed.**

**I-4 · I_tf mixes kVA and MVA without saying so.** tprot/teach.ts:20 gives S_r in kVA and :24 S″k in MVA, but the
formula `I_tf = I_n/(u_k + S_r/S″k)` needs both in the same unit; the worked example converts silently
(TprotLab.tsx:285, `0.06 + 1/450`). A learner who substitutes the table's units gets 2.22 instead of 0.00222 and a fault
current about 30 times too small. _Fix:_ S_r's row says "kVA in the I_n formula, MVA in the I_tf formula"; steps 4 and 5
of the I_tf build say "in MVA… the same unit above and below"; the worked step prints `1 MVA/450 MVA`. **Fixed.**

**I-5 · sc earth worked example: the Z_0 step's formula does not give its number, and an input is missing.**
ScLab.tsx:61 labels the step `Z_0 = Z_0Q + Z_0L + 3R_N` but prints the engine's Z_0, which also holds the rest of the
network's zero-sequence capacitance (16.38 µF, params.ts:33) in parallel: at the busbar 23.540 − j3.065 Ω, against
23.932 + j0.422 Ω from the stated formula and inputs (the sign of X even flips; I″k1 differs by 1.4 %). C_0 is neither an
input (rule 4) nor a symbol (rule 1); and the SLG inputs drop R/X (ScLab.tsx:90) although 2Z_1 needs it.
_Fix:_ step reads `Z_0 = (Z_0Q + 3R_N) ∥ C_0 + Z_0L`; C_0 is an input (value from params, assumption, with the cable's
0.273 µF/km) and a symbol; R/X kept in the SLG inputs; the note on C_0 says "under 2 %" and is now an «افتراض».
**Fixed.**

**I-6 · Symbols used in worked examples but never defined (rule 1), and English inside the Arabic step line.**
`M` (TprotLab.tsx:300), `R/X`, `z'_0L`, `Z_0Q/Z_1Q` (Z_1Q undefined), `P_k`, `u_R`, `|Z|` (ScLab.tsx:38-41, 76, 86-91)
have no table row; ScLab.tsx:76 shows «z_T on S_r: u_k, with u_R from P_k» to Arabic readers. _Fix:_ rows added for
M, R/X, z'_0L, Z_0Q/Z_Q, C_0, P_k, u_R (with M = I/I_s, u_R = P_k/S_r, x_T = √(u_k² − u_R²) in "how obtained"); step
lines rewritten in symbols only (`u_R = P_k/S_r; z_T(S_r) = u_R + j√(u_k² − u_R²)`, `|Z_Q + Z_L|`,
`I = I_b/|z_Q + z_C|`); the numeric lines no longer repeat raw `Z_Q =`/`I_base =` labels. **Fixed.**

**I-7 · English overview text uses the Arabic step names** «جرّب», «افهم», «تحقّق» (tprot/teach.ts:14,
sc/teach.ts:13) and «للمتقدمين» (sc/teach.ts:158); the English tabs are Try, Understand, Check, Going further.
**Fixed.**

**I-8 · Rule 2 not applied where the rule itself names the case.** The IEC curves SI/VI/EI share `t` and differ in k
and α, but tprot shows the formula without its variants (TprotLab.tsx:375). _Fix:_ new kit piece `VariantTable`
(template.tsx, label in templateText.ts) and `VARIANTS` in tprot/teach.ts (k, α from IEC 60255-151, matching
engine/protection.ts:14-16), under the formula. Test: three rows. **Fixed.**

**I-9 · Rule 6 words without a value.** tprot NOTES.source «يزيد… قليلًا» / "a little over t_k"
(tprot/teach.ts:164); sc NOTES.cap «أثرها صغير» / "matters little" (sc/teach.ts:156). _Fix:_ "exceeds t_k by the square
of the factor 1 + S_r/(u_k·S″k)" (exact, no key); "changes I″k1 here by under 2 %". **Fixed.**

**I-10 · Terms that differ from the glossary (docs/terms.md).** u_k «جهد القصر النسبي» (T39: «جهد الممانعة»,
tprot/teach.ts:23, sc/teach.ts:37); «هامش التدرّج» (T52 rejects it: «هامش التنسيق», tprot/teach.ts:167); «زمن الفصل»
for a relay (T50: «زمن التشغيل», tprot/teach.ts:143, sc/teach.ts:117); «خسائر النحاس» (T74: «مفاقيد الحمل»,
sc/teach.ts:44); «قدرة/جهد/تيار الأساس» (T38: «القدرة الأساس…»). **Fixed.**

**I-11 · Symbol cards too long on phones.** Each card stacked five labelled lines (template.css:39-57); a 3-symbol
formula's table in step mode was about 600 px tall. (Coordinator's point 2; rated Important because step mode opens the
table automatically.) _Fix:_ a two-line card under 600 px: symbol and meaning, then unit · how (with its detail) ·
source, 15 px, the highlighted row marked by border and an edge bar; explicit table roles so the table semantics survive
the phone display. **Fixed.**

## Minor

- **M-1** sc WORKED.e1 says «كل الخطوات معروضة؛ اقرأها» / "every step is shown" while the steps open one at a time with
  «الخطوة التالية» (sc/teach.ts:171). **Fixed** ("worked for you; open them one by one").
- **M-2** The overview and formula `<summary>` use `display:flex`, which drops the disclosure marker (template.css:8).
  **Fixed** (an arrow that follows the reading direction and turns down when open).
- **M-3** S_b is "chosen" but its source says «يُحسب في هذا المختبر»; R_w's source is "calculated in this lab" though the
  lab never shows that calculation. **Fixed**: new DOC `choice`; R_w names its assumption (3 m loop, 4 mm², 75 °C, from
  engine/tprot.ts:155).
- **M-4** sc `c` «يكبّر جهد المصدر» is wrong for c = 1 and c_min. **Fixed** («يحدّد… حسب الحالة»).
- **M-5** I″k3 meaning lacks «المتماثل» (T23). **Fixed.**
- **M-6** «وحدة الحلقة (RMU)» at first mention; T13 says «وحدة الحلقة الرئيسية». **Fixed** in the tprot overview.
- **M-7** tprot topic 4 «السلسلة كاملة» has no case card (rule 8 says one per topic). Left: it is the chain's summary
  table, not a case; the owner may want rule 8 to say so.
- **M-8** "short wires" (rule 6) in the CT case. **Fixed** (3 m of 4 mm², labelled an assumption).
- **M-9** sc NOTES.cap is a modelling assumption shown as «ملاحظة». **Fixed** (moved into the «افتراض»).
- **M-10** The items and solutions in strings.ts still print `In`, `uk`, `Is`, `Z_Q` while the template prints I_n, u_k,
  I_s (writing rule "one printed form"). Left for phase 2: item keys and their tests are out of this retrofit.
- **M-11** sc step 1 and 4 numbers drop c although the symbolic line has it. **Fixed** (`1.0 × …`).
- **M-12** S_r is kVA in tprot and MVA in sc under the same printed symbol. Left; both tables state the unit, and I-4
  states it where it matters.
- **M-13** The live region read "I underscore tf". **Fixed** with I-3.
- **M-14** tprot's formulas (symbols only) are now visible before the screens' predictions, where the code before 98255e2 kept them
  behind each screen. No key leaks, but it softens "predict first". Left as the author's design (TEACHING-RULES
  checklist step 3); flagged for the owner.
- **M-15** HOWTO step 4 ("faster than the feeder relay by a margin") is a mild hint for C4; the C4 stem itself states
  the margin. Left.

## Checked and correct

- **Formulas against the engine and standards.** I_n = S_r/(√3·U_r); I_tf = I_n/(u_k + S_r/S″k) (engine
  `throughFaultA`); I_inr = k_inr·I_n (12 × I_n, 0.1 s); t_w = t_k·((I_n/u_k)/I)² with t_k = 2 s (IEC 60076-5);
  IEC 60255-151 `t = TMS·k/((I/I_s)^α − 1)`; R_n = S_ct/I_sn²; R_b = S_rel/I_sn² + R_w; ALF_eff; I_acc; I_req rule (shown as
  an assumption). sc: Z_Q = c·U²/S″k, Z_L = z'_L·ℓ, I″k3 = c·U/(√3|Z_Q+Z_L|), R_N = U/(√3·I_N), Z_0 = Z_0Q + Z_0L + 3R_N,
  I″k1 = √3·c·U/|2Z_1 + Z_0|, I_b = S_b/(√3·U_b), z_T = u_k·S_b/S_r, K_T = 0.95·c_max/(1 + 0.6x_T) (IEC 60909-0).
- **Worked examples recomputed:** tprot E1 (41.84 A, 672.4 A, 502.0 A, t_w 2.151 s), E2 (M 10.344, 0.04784, high-set
  874 A → 900 A setting), E3 (R_n 2.5 Ω, R_b 0.116 Ω, ALF_eff 48.70, 4870 A, I_req 1800 A); sc E1/E1b/E1c against
  `zParts`, `fault`, `puChain` (u_R 0.933 % for 1500 kVA from P_k). Built limits (I_inr, t_w, I>>, I_req) are marked.
- **Answer leaks in teach.ts texts:** none (the M8 key list holds); worked examples wait for their screens.
- **texsteps.mjs:** correct steps, highlight and empty boxes; the unit test checks order and symbols-only residue.
- **Accessibility:** step-by-step keyboard walk keeps focus, aria-disabled ends, one polite live region; axe clean at
  390 px and desktop in both languages; no sideways scroll at 390 and 360 px; template text ≥ 14 px and targets ≥ 44 px.

## Verification after the fixes

- `node scripts/gates.mjs`: all 9 gates pass.
- Playwright (`PW_PORT=4401 --workers 1 --trace off`): tprot-lab, sc-lab, teaching, opening-chains, layout, offline,
  labs: 65 passed (layout rerun after the fixes).
- Looked again at 390×844 and 360×740, ar and en: no sideways scroll, no text under 14 px in the lab body.

## Compared with r1 (read after the findings above were written)

r1 (self-review) fixed a C5 phrase in S.u[2] but kept the topic prose ungated, so it missed C-1 (S.u[4] states the keys of
C9 and C10) and I-2. Its "one printed form" check passed because every place printed the same raw ASCII (I-3). It did
not recompute the Z_0 step against its symbolic line (I-5) or check the kVA/MVA mix in I_tf (I-4). Its open items m-4
(sc rule 2), m-5 (canonical source IDs in sc) and m-6 (older «نحو» wording) stay open for phase 2; I-8 here closes the
rule 2 case that tprot already had.
