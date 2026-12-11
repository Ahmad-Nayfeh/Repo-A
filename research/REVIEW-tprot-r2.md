# Review: transformer protection lab `tprot` and the "but… so…" chain, round 2

Reviewer: independent (Claude Code session), 2026-12-11. Revision: `claude/tayyar-platform` at **1bb639f** (D-085). I tested it from a fresh temporary `git worktree` (detached) in the scratchpad, with `node_modules` symlinked. Nothing under `src/` or `tests/` was edited and nothing was committed.

**Verdict: converged for Critical and Important.** All 21 round-1 findings are resolved, apart from one Minor that was only partly applied (n-7). The fresh pass found no Critical and no Important, and 8 Minor (n-1 to n-8). None of them blocks the owner's sign-off on the terms or `ready: true`. Fixing them is a text change of under an hour.

## How it was checked

- **Build and tests**
  - `node scripts/build_docs.mjs && tsc --noEmit && vite build --outDir …/scratchpad/dist-tprot2` passed. My own preview ran on port 4298 and was confirmed to answer before Playwright started.
  - `npx vitest run tests/unit` passed 340/340. eslint on the lab, kit and engine was clean.
  - `esbuild dump_tprot.ts` + `check_tprot.py` gave **1 242 comparisons, 0 failed**.
  - `PW_PORT=4298 npx playwright test tests/e2e/tprot-lab.spec.ts --workers 1` passed **8/8**, including the two new transient-leak and focus tests.
- **My round-1 scripts, re-run** (Playwright chromium, `gs.dev.labs=1`):
  - **Chain**: walked in ar and en at 360 px, once keyboard-only and once by mouse. A MutationObserver watched for any unanswered `.bs-q` holding feedback or a pressed or marked option. After each reveal I logged `activeElement`. On the mouse walk a wrong option was picked where possible, so the per-option notes appear.
  - **Leak walk**: in ar and en, in screen order (A, 360 px) and in reverse order (B, 4 → 3 → 2, 1280 px). Every item was answered wrong. Every radio and every slider was taken to Home and End. «افهم», «تحقّق» and both sheets were dumped at each stage. In pass B, «سؤال جديد» was pressed 12 times per item after screen 4 and after screen 3, to draw the 500 kVA q2 cases.
  - **axe-core** (serious and critical) and **sideways scroll** were checked at 360 and 1280 px in both languages, on the chain at start and complete, each screen locked and open, «افهم» and «تحقّق».
  - **Arabic reading order**: the per-character `Range` detector (validated in round 1) at 360 px. It covered every chain question with its feedback and note, the complete chain and the summary cards, the three open screens, «افهم» and «تحقّق».
- **Numbers**: my own Python model, plus the engine bundled with esbuild for the lamp recipes.

## 1. Round-1 findings, re-verified

| R1 | Status | Evidence |
|---|---|---|
| **C-1** transient answer of the next question | **Fixed** | The MutationObserver logged 0 events in ar and en, by keyboard and by mouse, over all 15 steps (round 1: 6 per language). The new e2e test covers it. |
| **I-1** earth lamp at Ie> = 20 A | **Fixed** | Engine: Ie> 20 gives earth = false, Ie> 15 gives earth = true (1.1 × 15 = 16.5 ≤ 20). Recipe SI 65 A, TMS 0.15, I>> 900, Ie> 15, feeder 0.15: all six lamps are on. The worst margin is 0.340 s at 8005 A. The CT wake check now uses the 20 A fault: 50/1 0.4 A ✓, 100/1 0.2 A ✓, 200/1 0.1 A ✗. The e2e test now asserts that Ie> 20 is red. |
| **I-2** flat curve above 20·Is | **Fixed** | C4 0.211 s and c4s 0.316 s match the formula (0.2105, 0.3158). The flat-curve values 0.227/0.340 are named. capNote: uncapped at 12 189 A, TMS 0.15 gives 0.297 s (fails) and TMS 0.175 gives 0.346 s (passes). The TMS 0.175 claim is right, and 0.175 is the smallest slider step that passes. The `TP.cap` A chip is on screen 3 and in «افهم». |
| **I-3** LV terminal fault vs LV breaker | **Fixed** | Lamp, intro3, c3s, the chain step and its note now say «عطل بعد قاطع الجهد المنخفض مباشرة». intro3 says the terminal fault is the tee-off's job, covered by the withstand lamp. |
| **I-4** one break → one fix | **Fixed** (see n-4 for a residue) | Re-cut to 15 steps. The earth fault is left to step 10, the control room to step 13, and the two trip paths have their own step 14. The fixed-delay clause is gone. §2 has the per-step check. |
| **I-5** correct option longest; strawmen; notes | **Fixed** (see n-5) | The correct option is the longest in **0/10** chain checks (ar). Lengths are 26–55 characters, close together. Every wrong option has its own note, shown on a wrong pick (`bs-note` seen on all 7 wrong picks in each language). C4 [40, 35, 36] and QA [40, 49, 39, 45] are balanced. The strawmen are replaced by real misconceptions. |
| **I-6** reverse-order leak of 409.3 A | **Fixed** | Pass B with 24 new draws gave no match. q2 shows a locked card until screen 2 is also open. QA's solution no longer prints 1004 A. |
| **I-7** focus lost after reveal | **Fixed** | Focus goes to the newly opened `li[data-bs]` after all 15 reveals in both languages. The keyboard walk took 43 Tabs (round 1: 129). |
| m-1 502.1 / 502.0 | Fixed | c2s «12 × 41.837 = 502.0 A». The e2e keys hold both forms. |
| m-2 name before need | Fixed | The start box names the grid station's breaker and relay. The test now checks core nouns in both languages. My manual pass found no part named before its fix (§2). |
| m-3 fuse lamp; transfer current | Fixed | The lamp says «عند هذا التيار». `adv.transfer` names IEC 62271-105. |
| m-4 vacuum arc | Fixed | "goes out at the first current zero, because the metal vapour condenses quickly". |
| m-5 fuse speed | Fixed | en "within tens of milliseconds"; ar «أجزاء من الثانية». Both are true. |
| m-6 withstand wording | Fixed | |
| m-7 LBS and safety | Fixed | The break is now "to change the load or to isolate it". `adv.isolate` (isolate, earth, lock) and a link to `#/field/isolate` (the route exists, used by the earth lab and the RMU page). |
| m-8 terms and Arabic | **Partly**: see n-7 | «قاطع فراغ (VCB)», the IDMT long form in the chain name, «مضاعف ضبط الزمن (TMS)» at first mention (intro2), «مُشغِّل فصل منخفض الطاقة», «يعمل مرة واحدة ثم يُستبدل» and «دليل صاحب المنصّة» are all in. «المصهر المنصهر» is still in step 3's break and in its note. |
| m-9 progress and label | Fixed | "Step 1 of 15" on load. The section is labelled «السلسلة: من المحوّل إلى الحماية». |
| m-10 records | Fixed | P-14 in check_tprot computes both readings. |
| m-11 «في الشبكة» g1 | Fixed | Now credits the fuses. |
| m-12 not computed | Fixed | CT thermal duty and the false residual current on inrush are in `notModel` and LIMITS. |
| m-13 result qualified | Fixed, but see n-1 | |

The fresh walks found **no key before its attempt** in either order or language, including text, aria and title attributes, hidden step bodies, sheets and seeded draws. They found **no axe serious or critical violation**, **no sideways scroll**, **no Arabic reading-order fault** and no page errors.

## 2. Fresh pass on the re-cut chain

Each step's break is caused or left by the previous fix, with one fix per step:

| # | Break (caused / left by) | Fix | |
|---|---|---|---|
| 1 | cannot switch it off without the street (start) | LBS | ✓ |
| 2 | LBS cannot break fault current (1) | MV fuses | ✓ |
| 3 | one fuse leaves two phases (2) | striker, fuse-switch | ✓ |
| 4 | small fuse melts on inrush (2) | selection rule | ✓ |
| 5 | large transformers: no fuse fits (4) **and** "works once, replaced on site" (2) | VCB | n-4 |
| 6 | breaker has no senses (5) | relay | ✓ |
| 7 | 1 A electronics vs 13.8 kV (6) | CT | ✓ |
| 8 | one threshold cannot ignore inrush and see overload (6) | IDMT | ✓ |
| 9 | large MV fault still waits (8) | I>> | ✓ |
| 10 | earth fault below load (left by 8) | 50N/51N | ✓ |
| 11 | CT saturates at large current (9) | class, ALF | ✓ |
| 12 | no power, no protection; battery (left by 6) | self-powered | ✓ |
| 13 | minimum current to wake; no comms at no load (12) | dual power | ✓ |
| 14 | trip coil needs DC too (13) | low-energy actuator, two paths | ✓ |
| 15 | feeder relay sees the same fault (left by 8) | grading | ✓ |

**Nothing is named before its need**: the breaker and relay come from the start box, the capacitor in fix 14, «3I₀» in fix 10 and «5P10» in fix 11.

**The Arabic** is natural and clear throughout. The new notes are good teaching, for example «يستطيع أن يغلق على عطل، لا أن يفتحه» and «المحوّل لا يضخّم: عند التشبّع يُفقد جزء من النسخة».

**Terms** follow §B15 (T174–T184), T06, T09, T43, T47 and T52.

## Minor

- **n-1. The result sentence points to the wrong step.** It reads «كثير من RMU، ومنها تفرّعات اللعبة، تبقى على المفتاح والمصهر حتى الخطوة 5» / "stop at the fuse-switch of step 5". Step 5 is now the vacuum breaker; the fuse-switch is steps 3–4 (striker, selection rule). Write «عند الخطوة 4» / "of steps 3–4". (`strings.ts` `result`.)
- **n-2. Step 5's question: the explanation and one note.**
  - The `why` «والمصهر الأكبر ثقيل التقنين» / "the larger fuse is heavy" is unclear. Write «والمصهر الأكبر يحتاج تقنينًا لا يتّسع له الحامل».
  - The note on option 3 says that relative to In "the inrush stays about 10 to 12 times". Vendor guides give a range: «5 to 15 times», R17-01; 8–12×, R17-04. The multiple tends to fall a little with size, so the distractor «يقلّ الاندفاع في المحوّلات الكبيرة» is half true in multiples.
  - Better note: «كمضاعف لـ In قد يقلّ قليلًا، لكن In يكبر أسرع: بالأمبير، اندفاع 2000 kVA نحو ضعف اندفاع 1000 kVA».
- **n-3. Step 1 note on the tap changer.** «هبوط الجهد له مبدّل جهد» / "handled by the tap changer". A distribution transformer's tap changer is off-circuit: it is set once for the site and does not follow load. Write «هبوط الجهد صغير ويُراعى في الاختيار (ومبدّل الجهد يُضبط مرة للموقع)».
- **n-4. Step 5's break still carries two breaks.** "No fuse fits" is caused by fix 4 and is what the question asks. "Works once and is replaced on site" is a second break, left by fix 2. The VCB answers both, so this is close to acceptable. Either drop the second clause (it is in `vcb.so` as «مرة بعد مرة» anyway), or say in METHOD that a fix may answer a break that is "left" when it is named in the same sentence.
- **n-5. Lengths over-corrected into a reverse cue.** In Arabic the correct option is never the longest (0/10) and is the middle length in 8 of 10 checks. Exceptions: `idmt` and `grade`, where it is the shortest. The spread is small (≤ 20 characters), so the cue is weak. The unit test only bounds "longest ≤ half". Add "and not always the middle", or let 2–4 correct options be the longest.
- **n-6. The wake lamp passes at exactly its threshold.** The earth lamp now demands a 1.1 margin. The wake lamp (`wakeSec >= WAKE_A − 1e-12`) passes 100/1 at exactly 0.2 A, and c6s offers «100/1 تعطي 0.2 A» as a fix. Either apply the same margin, which leaves 50/1 (0.4 A) as the fix, or say «تكفي بالكاد» and keep 50/1 as the safe choice.
- **n-7. «المصهر المنصهر» is still in two places** (round-1 m-8 was only applied in the fix): the step-3 break («المصهر المنصهر يفصل طوره فقط») and the second note («المصهر المنصهر لا يعود»). Use «المصهر بعد انصهاره» / «المصهر الذي انصهر».
- **n-8. Double announcement after a reveal.** The focused `li` has `aria-label="n. لكن… <break>"`. The polite live region also announces «لكن… <break> فتضيف… <fix>». A screen-reader user therefore hears the break twice. The `aria-label` also hides the fix, the name chip and the sim button from the item's accessible name. Drop the `aria-label`, so the item reads its content, or drop the live text when focus moves.

## Appendix: scripts (in the scratchpad worktree, removed)

- `chain.mjs`: the keyboard and mouse walks, the MutationObserver transient check, the focus log and note presence, at 360 px in ar and en.
- `walk.mjs`: the leak passes A and B with the key regexes from round 1, plus «سؤال جديد» redraws in pass B; axe and overflow at every stage; the per-character reading-order detector.
- `len.ts` (esbuild): option lengths, notes per option, and `relayCheck` / `ctCheck` for the Ie> 15 and 20 recipes and the 50/100/200 CTs.
