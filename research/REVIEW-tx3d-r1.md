# Review: «المعرض: محوّل التوزيع» (3D transformer cutaway, #/gallery/tx), round 1

Reviewer: independent (Claude Code session), 2026-12-05.

- **Revision under review:** **c5786e0** (`claude/tayyar-platform`). The exhibit is `ready: false` in `src/rmu/places.ts`; it was opened with `gs.dev.labs=1`.
- **Setup:**
  - Temporary detached worktree at c5786e0 with `node_modules` symlinked.
  - Own build: `vite build --outDir` in the scratchpad.
  - Own preview on port 4291, which was confirmed to answer before Playwright started.
  - `--workers 1`.
- **Untouched:** nothing under `src/` or `tests/` was edited, and nothing was committed. The worktree, the build and the server were removed afterwards.
- **Scope:** the owner asked to save usage, so this round is narrow:
  - a read of the code and text: `src/rmu/TxPage.tsx`, `src/rmu/txStrings.ts`, `src/three/tx/*`, D-072, terms §B12 and T76/T16;
  - one run of `tests/e2e/tx3d.spec.ts`;
  - one per-character bidi pass in Arabic at 360 px.
  - There was no visual sweep.

## How it was checked

- **e2e:** `tests/e2e/tx3d.spec.ts`, one run with `--workers 1`: **6 of 6 passed** (28.5 s). The run covers:
  - the low tier under SwiftShader;
  - Tab reaching all 11 hotspots, with Enter opening each card;
  - reduced motion, where a view change is a cut;
  - no sideways scroll and axe serious/critical clean on `.rmu-page`, at 1280 and 360 px in both languages, with every `<details>` open and a part card shown;
  - dispose returning `renderer.info.memory` to 0, with one canvas after coming back;
  - the page with WebGL off.
- **Bidi:** chromium at 360 × 740 px in Arabic, with every `<details>` open. Each of the 11 part cards was opened in turn, which gives 748 visible `<bdi>` checks in total.
  - For each run, per-character `Range` rectangles checked three things:
    - the run's own characters go left to right;
    - the Arabic letter before the run sits to its right on the same line;
    - the Arabic letter after the run sits to its left.
  - `scrollWidth − clientWidth` was measured in each state.
- **Technical text:** checked against textbook transformer knowledge, IEC 60076-1/-2/-7 and IEC 60214-1 as publicly summarised, `src/data/constants.ts` `TR.*`, and docs/labs/tx.md §0.

## 1. Technical correctness of the hotspot texts (both languages)

| Part | Claim | Verdict |
|---|---|---|
| Tank | ONAN = oil natural, air natural; corrugated walls add surface; convection; no fans or pumps | Correct |
| Conservator | Takes oil expansion so the main tank stays full; level gauge; air through a silica-gel breather; a hermetic unit has no conservator and its corrugated walls flex | Correct (see M-2). **But the 3D model shows a gap above the oil in the main tank** (I-1) |
| Oil | Mineral oil insulates and carries heat; top oil; hot-spot hotter by a gradient; paper life follows the hot-spot | Correct (IEC 60076-7) |
| MV bushings | 3 bushings, sheds lengthen creepage; delta HV, so no neutral | Correct |
| LV bushings | a, b, c, n; star with neutral brought out (yn); 400 V phase to phase and 230 V phase to neutral; Dyn11 "LV leads MV by 30°" | Correct: Dyn11 puts the LV phasor at 11 o'clock, −330° = +30°. The Arabic «يتقدّم … بزاوية 30°» matches. The Arabic word for neutral is wrong (I-2) |
| Tap changer | 5 positions +5, +2.5, 0, −2.5, −5 % on the primary (HV) turns; brings the LV near 400 V | Correct; matches `TR.taps` and the plate's "TAPS ±2 × 2.5 %" |
| Core | Insulated silicon-steel laminations; 3 limbs, each with one phase's two windings; top and bottom yokes; P0 present whenever energised; 0.75 kW max for 500 kVA | Correct; 0.75 matches `TR.losses[0][0]` |
| LV winding | Inner winding because it is easier to insulate from the earthed core; few turns of foil or strip; ≈ 722 A | Correct: 500 / (√3 × 0.4) = 721.7 A. Geometry: LV radii 0.084–0.108 and HV radii 0.12–0.155 about a core of r 0.072, so LV is inside HV |
| HV winding | Outer winding, many turns, ≈ 21 A, carries the tappings; the gap to LV sets the leakage flux and so uk = 5 %; uk limits LV fault current and causes voltage drop | Correct: 500 / (√3 × 13.8) = 20.9 A, and uk matches `TR.uk[0]`. "sets" is slightly strong (M-3) |
| Rating plate | 500 kVA, 13.8 kV / 400 V, Dyn11, uk, ONAN, taps, 60 Hz; generic | Correct; the texture also says «نموذج تعليمي عام / GENERIC TEACHING MODEL» |
| Earthing terminal | A stud bonded to the substation earth; gives the fault current a path so the protection operates; the LV neutral is earthed per the approved system | Correct in substance; "stays at earth potential" is a simplification (M-4) |

## 2. Safety wording

- The tap-changer card (ar and en) and the page safety note both say the same thing:
  - operated only with the transformer de-energised on both sides, isolated, proved dead and earthed;
  - by an authorised person, under the employer's rules;
  - never in service.
- The note links «الميدان» (`#/field/isolate`), and the card also links the field page.
- The dial texture says "DE-ENERGISED ONLY". The scene has no tap operation or animation: the dial is pickable only to open the card.
- Nothing implies live work.
- The generic-model disclaimer is present on the page (`tx-generic`) and on the plate texture.
- Sources cite IEC 60214-1's de-energized tap changer.
- One wording gap (M-1): the exhibit names the part only «بلا حمل / off-load». It never names the IEC "de-energised" type, although T76 says the lab names it once.

## 3. Findings

### Critical

None.

### Important

**TX3D-I1. The model shows a free oil surface with air under the cover; that contradicts the conservator text.**
- What is wrong:
  - `txScene.ts:250–251` draws the oil as a plane at `OIL_Y = 1.1` under a cover at `TANK.y1 = 1.15`. That leaves about 5 cm of gas space in the main tank.
  - `model.ts` describes this as "full to just under the cover".
  - The conservator card says the opposite: «فيبقى الخزان الرئيسي ممتلئًا دائمًا» / "so the main tank always stays full".
  - In a conservator unit the tank and the cover pipe are full of oil, and the only free surface is in the conservator, which the gauge reads.
  - The cutaway teaches exactly the misconception the card corrects.
- **Fix:**
  1. Put the oil surface at the underside of the cover (`TANK.y1 − wall`), or show the oil as a tinted volume up to the cover. Optionally add a level line inside the conservator.
  2. Anchor the oil hotspot inside the oil, and adjust the `model.ts` comment.

**TX3D-I2. «المحايد» contradicts terms T16 «التعادل».**
- What is wrong:
  - The LV card says «والمحايد n». The earthing card says «محايد المنخفض يُؤرَّض». The page table carries the same text.
  - These are the only 5 uses of محايد in `src/`. The rest of the platform uses «التعادل» (38 uses), as T16 prescribes, with «النيوترال» as the open owner question.
- **Fix:** use «والتعادل n» and «نقطة تعادل المنخفض تُؤرَّض…» (or «التعادل»). Add the term to the unit test's term check if there is one.

**TX3D-I3. A value is split from its unit across lines at 360 px in Arabic.**
- What happens: the bidi pass found no reading-order errors in 748 runs. But three short runs wrap inside their `<bdi>`:
  - «0.75 | kW» in the parts table (core row);
  - «60 | Hz» in the parts table (plate row);
  - «500 | kVA» in the plate card.
  - The number ends one line, and the unit starts the next line at the opposite edge.
- Cause: the rule `bdi { white-space: nowrap }` (`src/styles.css:1091`) covers only `.lab-body p`, `h3`, `.k-opt` and `dialog.sheet`. It does not cover `.rmu-page`, so the "short runs never break" intent of `bidi()` does not hold here. The RMU gallery and field pages probably share this gap.
- **Fix:** add `.rmu-page bdi { white-space: nowrap } .rmu-page bdi.k-long { white-space: normal }`.
- The no-sideways-scroll check passed, so this is not an overflow.

### Minor

- **M-1:** T76 says the lab names IEC 60214-1's "de-energised" once next to SEC's "off-load". The exhibit's tap title does not. Add «(بلا جهد · de-energised)» once in the tap card, since «بلا حمل» alone can read as "fine when unloaded".
- **M-2:** "A hermetically sealed unit … its corrugated walls flex instead". Some hermetic units use a gas cushion instead. Adding «غالبًا» / "usually" would cover it.
- **M-3:** "The gap … sets the leakage flux, that is uk". The winding radial widths and height count too. Use «تحدّد في الغالب» / "largely sets".
- **M-4:** Earthing card: "the tank stays at earth potential" should be "is held near earth potential (it rises only briefly while the fault current flows)". In Arabic, «يبقى قريبًا من جهد الأرض».
- **M-5:** In the core card the Arabic «ثابتة تقريبًا طوال الوقت» (nearly constant) does not quite mirror the English "there nearly all the time". Both are true; pick one meaning.
- **M-6:** D-072's last bullet says `ready: true so the links show`, but HEAD has `galleryTx.ready: false` (commit c5786e0 "waits for its review"). Update D-072 when the flag flips.
- **M-7:** The `<summary>` of the parts table and the sources use `tx()` rather than `B()`. That is harmless today because the strings have no Latin runs.

## 4. Checks that passed

- **e2e (6 of 6):**
  - keyboard reaches all 11 hotspots;
  - reduced motion;
  - axe serious/critical 0 at 1280 and 360 px in both languages;
  - no sideways scroll;
  - dispose → 0;
  - the WebGL-off fallback.
- **Bidi at 360 px in Arabic:**
  - no reversed or misplaced Latin or number run, including the signed taps «‎+5 %», «Dyn11», «(yn)», «13.8 kV / 400 V» and «P0»;
  - no horizontal overflow in any of the 11 card states.
- **Terms §B12, T142–T150:** all used as listed. «مسمار تأريض» is used as a description of the stud, not as the rejected «مسمار الأرضي». T04 «مجموعة التوصيل», T74 «مفاقيد اللاحمل» and T89–T90 are consistent.
- **Values vs `src/data`:** uk 5 %, P0 0.75 kW, taps ±2 × 2.5 %, Dyn11 and 13.8/0.4 kV all match `TR.*`. The rated currents of 21 A and 722 A are correct.

## Verdict

**Not converged.** There are no Critical findings and three Important ones:
- I1: the oil level in the 3D model;
- I2: «المحايد» → «التعادل»;
- I3: `bdi` nowrap in `.rmu-page`.

All three are small, local fixes. Round 2 can be limited to verifying them, plus one bidi pass at 360 px and one e2e run.
