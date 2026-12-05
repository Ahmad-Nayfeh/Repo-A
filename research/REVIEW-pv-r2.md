# Review: pv lab (rooftop PV on LV feeders), round 2

Reviewer: independent (Claude Code session), 2026-12-05. Revision: `claude/tayyar-platform` at **4483af7**. This is a focused round. It checks the round-1 fixes recorded in D-064 "Review round 1" against research/REVIEW-pv-r1.md. The owner asked to save usage, so each check was run once.

**Verdict: converged.** There is no Critical or Important finding. PV-I1 and PV-I2 are fixed, and m-3 is settled as the owner decided. Three Minor notes follow.

## How it was checked

- **Setup.**
  - The review used a temporary `git worktree` of 4483af7 with `node_modules` symlinked.
  - The build (`build_docs`, `tsc --noEmit`, `vite build`) went to its own `--outDir` and passed.
  - The review started its own `vite preview` on port 4291 and confirmed it answered (HTTP 200) before any Playwright run.
  - Playwright ran with chromium and `--workers 1`, with `gs.dev.labs=1` and `gs.mode=engineer`.
- **e2e.** `PW_PORT=4291 npx playwright test tests/e2e/pv-lab.spec.ts --workers 1`: **6/6 passed** in one run.
- **Bidi pass (one per language, 360 px).**
  - The script visited all nine labs: idmt, sc, 3ph, power, tx, rel, load, cable and pv. It went through every screen after answering the gate items, then «افهم» and «تحقّق».
  - For every visible SVG `<text>` and every `.k-legend .lg` span with Arabic letters, it measured each character's position: `getStartPositionOfChar`/`getEndPositionOfChar` for SVG text, and per-character `Range` rectangles for legend spans.
  - It split each label into logical tokens: each Latin/number run (the kit's `BIDI_RUN`) is one token, and the rest are split at whitespace.
  - It checked two things: that consecutive tokens go right to left, and that the letters and digits inside each Latin run go left to right.
- **Leak, axe and overflow walk (one per language, 360 px).**
  - The walk took the screens in order 1→5, with C14 in «افهم» after screen 4.
  - Before each attempt, it took the `textContent` of the whole `.lab`. That includes hidden `<details>` and every aria-label, aria-valuetext, title and alt. The options of quizzes not yet answered were removed.
  - It matched that text against the keys of **every item not yet attempted**. A key is either the full key-option text (for keys of 10 characters or more) or a numeric key: 15.6, 19.5, 98.7/98.8, 51.1, 61.3, 175.7, 1.30, 145.4/156.8 and 300 s.
  - axe (serious or critical) ran on each screen while locked and again once open with every `<details>` open, and also on «تحقّق». The walk checked `scrollWidth − clientWidth` at every step.
- **Numbers.** The changed values were recomputed with Python's `math` from the frozen PVGIS profiles and the load profile in `src/data/constants.ts`, without reading `check_pv.py`.

## 1. PV-I1: Arabic plot labels (fixed)

- **Code.** `svgText()` (teach.tsx) returns the text unchanged when the language is not Arabic or the text has no Arabic letter. Otherwise it moves a leading «(unit)» to the end, wraps the label in RLI…PDI and puts each `BIDI_RUN` match in LRI…PDI.
  - `LinPlot` and `LogLog` use it for axis titles and marker labels. Their legend spans go through `bidi()`, which also returns the text unchanged in English.
  - `[dir=rtl] .k-legend .lg` gets `direction: rtl; unicode-bidi: isolate`.
- **Measured (Arabic, 360 px, nine labs):** 96 distinct labels (119 instances), **0 failures** and no page errors. Examples of measured visual order, read right to left:
  - pv Q(V) axis: «يمتص (+) / يُنتج (−) (kvar)». Each sign is beside its own word, and the label reads top-down on the rotated axis.
  - pv legends: «حدّا 380 و 420 V», «حدّ الجهد 420 V», «حدّ تيار الكابل 310 A», «500 kVA في الاتجاهين», «SEC الافتراضي», «IEEE 1547 الفئة B». The units stay with their numbers and the words stay in order.
  - Other labs:
    - idmt: «مرحّل المغذّي F · SI 400 A · TMS 0.1»;
    - sc: «الحالة القصوى IEC 60909 (c = 1.1)»;
    - load: «الحمل k» (load's deferred m-15 is settled);
    - tx: «مفاقيد الحمل k²·Pk»;
    - rel: «5 دقائق (IEEE 1366)»;
    - cable: «الموصل k·S/√t».
- **English.** The same pass in English found no isolate characters in any SVG label. Both helpers return the input unchanged outside Arabic, so the English output is unchanged by construction.
- The sc lab's SVG label `tx(S2.gs)` («محطة التحويل») does not go through `svgText`. It is pure Arabic and reads correctly, so nothing needs to change.

## 2. PV-I2: output factor 0.7353 (fixed; numbers recomputed)

- **Factor.** 1777.24 / 2416.93 = 0.735330, so **0.7353** to 4 digits. The `PV.derate` source string spells out the derivation (PVGIS total −26.47 %). The chip reads «تقريب: عامل سنوي 0.735 من PVGIS», which is honest about the source. The engine's `pvOutput` and `transformerDay` no longer have a 0.14 default.
- **Recomputed** (300 kWp, load profile as in `PV.load`):

| Quantity | Mine | Lab / D-064 |
|---|---|---|
| Noon PV, March (G = 1003.42) | 221.344 kW | 221.34 ✓ |
| C8: net at 12:00 (minimum) | −61.344 kW | −61.34 ✓ |
| Ramp (330 at 20:00 minus the minimum) | 391.34 kW | 391.34 ✓ |
| W-14: load + PV | +381.34 kW | +381.34 ✓ |
| W-27: factor 0.86 only | −98.88 kW | −98.88 ✓ (`C8W.w15`, own feedback `w15`) |
| W-12: no factor | −141.03 kW | ✓ (unchanged) |
| June noon net | −53.072 kW (PV 213.07) | −53.07 ✓ |
| December noon net | −37.44 kW | (not shown in D-064) |
| Reverse-flow hours, March | 10–14 | 10–14 ✓ |

- **C7's key holds.** The minimum is at 12:00 and is negative, so power goes back to MV.
- **C10's key holds.** March noon (−61.34) is lower than June noon (−53.07).
- The spec (docs/labs/pv.md PV-E27, W-27 and V-17) matches.
- No stale 0.86-based value is left in `src/lab/pv` or the engine. The only 0.86 left is the deliberate W-27 model.

## 3. m-3: safety card and C16 (settled)

- **Card.** On screen 5 the card is visible before any attempt in both languages; the walk read it before C15. It sits above the questions and is not gated. Its text:
  - «البيت الذي فيه ألواح قد يُبقي مغذّيًا «ميتًا» حيًّا. قبل لمس الكابل: عزل وقفل، والتحقّق من غياب الجهد، وتأريض في موقع العمل، ومن جهة البيوت أيضًا. توقّف العاكس خلال 2 s مطلوب منه، لكنه لا يُعتمد عليه.»
  - It carries the SEC v3.2 §6.9.4 chip and the line «إجراء عام تعليمي — اتبع تعليمات جهة عملك».

  The English text matches. Every required point is there:
  - a PV house can keep a dead LV feeder live;
  - isolate and lock;
  - verify the absence of voltage (T124 wording);
  - earth at the work site and at the house side;
  - the inverter trip is not relied on.

  No string implies that the inverter's stop makes work safe. I checked `c16w.b`, `c16s` and Q5.
- **C16** is now an applied question. Feeder 2 is open and locked, the tester shows no voltage, and houses with PV are on the feeder: what is the next step before touching the cable?
  - The key is "earth at the work site, on the house side too".
  - The distractors are "nothing: the tester showed no voltage" and "open the breaker again".
  - The feedback explains why each distractor is wrong: a test describes only its own moment, and the danger comes from the house end. The question applies the card to a scene, so it is fair.
- **Option lengths:** en 55 / 51 / 44 characters, ar 48 / 44 / 32. The key is the longest, but only by 4 characters over the strong distractor. That is not a usable cue (compare r1 m-15: 74 against 26 and 46).

## 4. Key gate, axe, overflow

- **Leak walk (ar and en, 360 px, order 1→5, 30 checks per language):** no key of any item appeared before its first attempt. The pattern matched two strings, and neither is a leak:
  - **51.1** appeared after C6. It is C6's own solution text ("hosting falls from 106.1 kW to 51.1 kW"), so it is not another item's key.
  - **"about half"** (en only) appeared from the first load. It is in the `title` of the `PV.lumped` source chip: "spread evenly the end rise is about half". That chip is about distributed rather than lumped PV, not about C6's hosting at 410 V, so it is a coincidence of wording. The Arabic chip text has no «النصف».
- **axe** found no serious or critical violation on any screen, locked or open, or on «افهم» or «تحقّق», in either language.
- **Overflow:** nothing scrolled sideways at 360 px. There were no page or console errors.

## Findings

No Critical. No Important.

### Minor

- **m-16 · `PV.lumped` title text shares C6's key phrase (en).** The chip source "…spread evenly the end rise is about half" is in the DOM from the start, while C6's key option is "falls to about half". The topics differ, so a learner is unlikely to be cued. Rewording the chip ("…roughly halves the end rise") would remove the overlap.
- **m-17 · The yearly factor is used at noon.** 0.7353 is PVGIS's annual average. At a Riyadh noon the temperature loss is higher, so noon PV is still somewhat optimistic. The chip says «عامل سنوي», which is honest, and no key depends on it. One could add «وظهرًا أقل قليلًا» to the chip or `c8s` if wanted.
- **m-18 · r1 m-6 has partly changed.** With the 0.7353 factor, June and March now have the same reverse-flow hours (10–14), so r1's point "June has more reverse hours" no longer holds. The rest of m-6 still applies: the cooling-load reasoning in `c10w`/`c10s` is not modelled. It remains deferred.

The deferred round-1 minors (m-1, m-2, m-4, m-6, m-8, m-12, m-15 for C17/Q5) were not re-examined in this round.

## Reproduction scripts

The scripts were in the session scratchpad and were removed with the worktree:
- `r2/bidi.cjs` (per-character pass over all labs: `node bidi.cjs <ar|en>`);
- `r2/walk.cjs` (leak, axe and overflow walk at 360 px);
- `r2/keys.ts` (dumps the key options and numeric keys through `vite-node`).
