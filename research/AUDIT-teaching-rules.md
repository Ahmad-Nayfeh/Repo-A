# Audit: Tayyar against the teaching rules (D-097)

_2026-12-14. Rules: docs/TEACHING-RULES.md (12 rules + focus aids). Phase 1 of the retrofit: the kit, the checks, this
audit and the two pilot labs (`tprot`, `sc`). This file lists what is still to fix and when._

## How it was measured

- **Script** (repeatable, numbers below): every `*.texmap` (formulas, numbers left in them), every `<FadedSteps>` /
  `<WorkedExample>` (inputs block or not), `<SourceChip>` counts, template parts (`LabOverview`, `CaseCard`,
  `StepFormula`, `Note`, `HowTo`), a word list for vague wording (rule 6: «تقريبًا، قليلًا، نحو، بعض، عادةً، غالبًا»,
  "about, roughly, a little, some, typically, usually") and assumptions written as prose ("افتراض/assum" outside a
  labelled note). The word list is a heuristic: «نحو 10 أضعاف» next to a source is often correct; every hit needs a
  reader's decision (keep with a stated tolerance, or replace with the value and its source).
- **Reading**: each lab's «افهم» step and its spec in docs/labs/; the app pages named in the request.
- **Automated from now on**: rule 12 (whole app) and rules 1/3 for labs on the template (tests/unit/teaching-rules.test.ts;
  the `LATER` list there is this audit's list of labs still to retrofit and shrinks as each one is done).

## Summary per lab

| Lab | Formulas (stepped) | Numbers left in formulas (R3) | Worked examples without inputs block (R4) | Source chips (R5) | Overview / how-to / case cards (R10, R8) | Vague-word hits (R6) | Assumptions as prose (R11) | Phase |
|---|---|---|---|---|---|---|---|---|
| tprot | 11 (11) | 0 | 0 of 3 | 45 | yes / yes / 3 → 4 | 38 → 0 left without a value, tolerance or source (D-099 pass) | 2 | **done (pilot)** |
| sc | 10 (10) → 11 (11) | 0 (KT's two standard constants are allowed) | 0 of 9 | 0 → 5 (S″k, R/X, I_N on the inputs and the NER note) | yes / yes / 4 | 8 → 0 | 0 | **done (pilot)**; leftovers done in phase 2 (D-099) |
| idmt | 3 (0) → 9 (9) | 3 → 0 (`live` moved to screen 2 as a worked line, own texmap) | 2 → 0 of 6 | 5 → 12 | yes / yes / 4 | 13 → 0 | 1 → 0 | **done (phase 2, D-099)** |
| cable | 5 (0) → 7 (7) | 1 → 0 (Δu as a fraction written in %) | 3 → 0 of 3 | 27 → 37 (chips in the lab file; the audit counted 17) | yes / yes / 4 | 10 → 0 | 3 → 0 | **done (phase 2, D-099)** |
| tx | 8 (0) → 14 (14) | 0 | 2 → 0 of 2 | 13 → 24 | yes / yes / 6 | 12 → 0 | 1 → 0 | **done (phase 2, D-099)** |
| earth | 7 (0) → 7 (7) | 1 → 0 (Dwight's 4 is a constant of `rod`, allowed there only) | 3 → 0 of 3 | 34 → 63 | yes / yes / 4 | 19 → 0 in the changed text | 8 → 0 | **done (phase 3, D-100)** |
| load | 4 (0) → 6 (6) | 1 → 0 (θ_ref, Δθ_d) | 2 → 0 of 3 | 15 → 31 | yes / yes / 4 | 17 → 0 in the changed text | 2 → 0 | **done (phase 3, D-100)** |
| pv | 6 (0) → 10 (10) | 0 | 3 → 0 of 4 | 37 → 79 | yes / yes / 5 | 27 → 0 in the changed text (the «≈ = … تقريبًا» convention of approximate formulas stays) | 10 → 0 | **done (phase 3, D-100)** |
| power | 4 (0) → 14 (14) | 0 | 2 → 0 of 5 | 6 → 13 | yes / yes / 4 | 4 → 0 (quiz options kept) | 0 | **done (phase 3, D-100)** |
| 3ph | 3 (0) → 6 (6) | 0 | 0 → 0 of 3 (three new) | 0 (sources in the symbol table; no canonical 3ph values) | yes / yes / 3 | 1 → 0 | 0 | **done (phase 3, D-100)** |
| rel | 4 (0) → 8 (8) | 0 (ENS's 1/60 is a unit constant, allowed there only) | 2 → 0 of 4 (two new: E0, E3) | 14 → 24 (the audit counted 14; 20 at D-100) | yes / yes / 3 | 6 → 0 (the word test now reads rel's strings) | 2 → 0 | **done (phase 4, D-101)** |
| ilock | 0 → 5 (5) | 0 | 1 → 0 of 1 | 15 → 44 (the audit counted 15; 36 at D-100) | yes / yes / 5 | 17 → 0 (chain-check wrong options kept) | 2 → 0 | **done (phase 4, D-101)** |

Rule 12 is closed for the whole app: 292 dashes in 265 user-facing strings across 41 files were replaced with "-"
(`node scripts/dashes.mjs --fix`), and the unit test now fails on any new one. Rule 9 holds where the template is used;
the 44 px rule now holds for every choice button in every lab (`.k-choice` 40 → 44 px, found by the pilot's phone check:
the layout guard skips the hidden radio inside each label).

## Findings per lab (rule × finding × planned fix)

Line numbers are at commit time of this audit. "All labs except pilots" findings are listed once under **Every lab**.

### Every lab not yet on the template (idmt, cable, tx, earth, load, pv, power, 3ph, rel, ilock)

| Rule | Finding | Fix |
|---|---|---|
| 1 | No symbol table: symbols are introduced in prose («Is»، «TMS»، «Iz») or only in formulas; units and where a value comes from are scattered across chips. | `teach.ts` per lab with `SYMS` (meaning, unit, how obtained, usual source); `LabOverview` in `LabShell`; per-formula tables via `StepFormula`. Remove the lab from `LATER` in the test. |
| 3 | Formulas without `\st` steps; some carry numbers (below). | Rewrite each texmap entry with `\st{n}{…}`, symbols only; numbers move to the worked example's inputs. |
| 4 | `FadedSteps` without `inputs`: the numbers appear inside the step formulas only, with sources in a sentence above (e.g. «المصدر 450 MVA و uk = 6 % (SEC)»). | Add `inputs` (symbol = value unit · source) and `sym` per step; mark built limits (`limit: true`). |
| 8 | No case cards; the scenario is a sentence in the screen intro. | One `CaseCard` per topic. |
| 10 | «افهم» opens on «الفكرة» and paragraphs, then formulas, then examples; no topic list, no section per topic, no how-to-use summary. | `TopicList` → `Topic` (with a `bridge` line) → `HowTo`. |
| 11 | Assumptions are chips (`st-A`) or prose; stricter checks are plain `k-note` paragraphs that look the same as explanations. | `Note kind="assume"` / `kind="note"`. Chips stay as the source marker. |
| Focus | No step-by-step formula; worked examples had no current-step highlight. | Highlight is now in `FadedSteps` for every lab (kit fix); `StepFormula` per lab. |

Status 2026-12-15 (D-101): the phase 4 findings below (rel, ilock and the app pages) are fixed too; the retrofit is complete.

Status 2026-12-15 (D-100): the phase 3 findings below (earth, load, pv, power, 3ph) are fixed as well.

Status 2026-12-14 (D-099): the phase 2 findings below (idmt, cable, tx and the pilots' leftovers) are fixed; the
tables are kept as the record of what was found. Vague-word counts are "after" counts of hits left without a value,
a tolerance or a source; «نحو» meaning "towards" is not a hit.

### idmt (phase 2: continues tprot)

| Rule | Finding (file:line) | Fix |
|---|---|---|
| 3 | `src/lab/idmt/idmt.texmap:2` `law` writes "M ≤ 20" (the curve cap) inside the formula; `:4` `margin` writes "CTI = 0.3 s". | Symbols `M_cap`, `CTI` with sources (maker convention, IEEE 242 range); numbers to the examples. `live` (`:3`, slots) is a live readout, kept but labelled as the worked values. |
| 4 | `src/lab/idmt/IdmtLab.tsx:224`, `:253` worked examples without inputs. | Inputs block (k, α from IEC 60255-151; Is, TMS from the setting sheet; I from the fault study). |
| 5 | 5 chips for a lab whose every number is a setting or a standard constant. | Sources through the symbol table and the inputs. |
| 6 | `src/lab/idmt/strings.ts:32` «يقصر كلما كبر التيار» fine; `:34`, `:35`, `:93` "about/نحو" values without tolerance. | State the value and its source, or the tolerance. |
| 2 | SI, VI, EI as one formula with a constants table: already true; make the variants table explicit (rule 2 example). | Variant table under the formula. |

### cable (phase 2)

| Rule | Finding | Fix |
|---|---|---|
| 3 | `src/lab/cable/cable.texmap:4` `dup` multiplies by "100" (percent). | Write Δu in per unit, or define the percent as a unit; no bare number. `i2t` (`:5`) is two formulas in one (I²t = k²S² and S = I√t/k): split (rule 2: one general form, the section as a variant). |
| 4 | `src/lab/cable/CableLab.tsx:383-385` three examples without inputs. | Inputs (I0 from the datasheet, k factors from the catalogue tables, I and t from the fault study). |
| 6 | `src/lab/cable/strings.ts:27` «أبرد قليلًا» ("slightly cooler"); `:82`, `:84`, `:96`. | Quote the table value or drop the comparative. |
| 11 | `src/lab/cable/strings.ts:111`, `:152`, `:156` assumptions in prose. | `Note kind="assume"`. |

### tx (phase 2)

| Rule | Finding | Fix |
|---|---|---|
| 1 | 8 formulas, symbols such as u_R, u_X, P0, Pk defined only in the step labels. | Symbol table (nameplate, test report). |
| 4 | `src/lab/tx/TxLab.tsx:356-357` examples without inputs. | Inputs block. |
| 6 | `src/lab/tx/strings.ts:20` option «بنحو 34.5 مرة» is a quiz option (keep: it is the ratio); `:52`, `:80`, `:164` review. | Per hit. |
| 11 | `src/lab/tx/strings.ts:268` assumption in prose. | `Note kind="assume"`. |

### earth (phase 3)

| Rule | Finding | Fix |
|---|---|---|
| 3 | `src/lab/earth/earth.texmap:8` `rod` has "4" inside ln(4L/a) (a constant of the formula: allowed, but name the source). | Source in the symbol table. |
| 4 | `src/lab/earth/EarthLab.tsx:447`, `:456`, `:462`. | Inputs (ρ from a soil survey, rod length from the drawing). |
| 11 | 8 assumptions in prose (`src/lab/earth/strings.ts:72`, `:201`, `:202` …); the owner banner (no shock criterion, O-1) stays as is. | `Note kind="assume"`. |
| 8 | The kiosk scenario is implicit. | Case cards: substation earth, kiosk touch voltage, transferred potential. |

### load (phase 3)

| Rule | Finding | Fix |
|---|---|---|
| 3 | `src/lab/load/load.texmap:3` `v` = 2^((θh − 98)/6): 98 °C and 6 K are IEC 60076-7 constants written as numbers. | Symbols θ_ref and Δθ_double with the standard as source. |
| 4 | `src/lab/load/LoadLab.tsx:307-308`. | Inputs (R, x, y, τo from the transformer's test report or IEC 60076-7 Table 5). |
| 6 | `src/lab/load/strings.ts:25`, `:47`, `:56`, `:70`. | Per hit. |

### pv (phase 3)

| Rule | Finding | Fix |
|---|---|---|
| 4 | `src/lab/pv/PvLab.tsx:454`, `:460`, `:469`. | Inputs. |
| 6 | 27 hits (`src/lab/pv/strings.ts:7`, `:33`, `:42`, `:49` …), most "about" with a cited value. | Per hit. |
| 11 | 10 assumptions in prose (`src/lab/pv/strings.ts:23`, `:166`, `:190` …). | `Note kind="assume"`. |

### power (phase 3)

| Rule | Finding | Fix |
|---|---|---|
| 4 | `src/lab/power/PowerLab.tsx:294-295`. | Inputs. |
| 5 | 6 chips. | Symbol table sources (meter readings, nameplate PF). |

### 3ph (phase 3)

| Rule | Finding | Fix |
|---|---|---|
| 5 | **No source chip at all** (`src/lab/3ph/ThreePhLab.tsx`). | Symbol table with sources (most values are definitions: √3, 120°). |
| 6 | `src/lab/3ph/strings.ts:95` «ثلاث مرات تقريبًا». | Exact factor. |

### rel (phase 4)

| Rule | Finding | Fix |
|---|---|---|
| 4 | `src/lab/rel/RelLab.tsx:378`, `:380`. | Inputs (failure rates, crew times: assumptions from research). |
| 11 | `src/lab/rel/strings.ts:53`, `:200` assumptions in prose (crew times not public). | `Note kind="assume"`. |

### ilock (phase 4)

| Rule | Finding | Fix |
|---|---|---|
| 1 | No formulas; terms (trapped key, reverse blocking) are the "symbols": a term table instead of a symbol table. | `SymbolTable` used as a term table (unit "-"). |
| 4 | `src/lab/ilock/IlockLab.tsx:485` the blocking-timing example without inputs. | Inputs. |
| 11 | `src/lab/ilock/strings.ts:24`, `:192` (the assumed key sequence, pending NEEDS-AHMAD §12). | `Note kind="assume"`. |

### Pilots: what remains (phase 2, small)

| Lab | Rule | Finding | Fix |
|---|---|---|---|
| sc | 5 | No `SourceChip` in the lab; sources now travel with the inputs and the symbol table, but S″k, R/X and the NER rating have canonical entries in src/data/params.ts with source IDs that are not shown. | Chips next to the three inputs. |
| sc | 2 | Three-phase, phase-to-phase and phase-to-earth faults share one sequence-network form, I = c·U·m/(√3·|Z_path|); the lab shows them as separate formulas. | One general formula with a variants table (m and Z_path per fault type), the current formulas as its rows. |
| tprot, sc | 6 | Vague-word hits in the older strings (`src/lab/tprot/strings.ts:41`, `:72`, `:93`; `src/lab/sc/strings.ts:62`, `:70`, `:93`). | Per hit, in the phase 2 review round. |
| tprot, sc | 10 | «جرّب» screens keep their own intro paragraphs; only «افهم» has the topic frame. | Accepted: the screens are the simulators; the chain is the build-up (D-095 keeps it). |
| tprot, sc | 1, 6 | Item strings printed `In`, `uk`, `Is` (review r2 M-10); S_r in kVA in tprot and MVA in sc (M-12); no case card on tprot's chain topic (M-7); sc C4's two findings shown before exploring. | **Done (D-099):** items print I_n, u_k, I_s through the symbol mapper; S_r in kVA in both, the MVA conversion written in the steps; chain case card; C4's findings after the learner moves the slider or the setting. |

## App pages

| Page | Rule | Finding (file:line) | Fix | Phase |
|---|---|---|---|---|
| Path home «المسار» (src/path/) | 10 | Already overview-first (one next step, units). No symbols. | None beyond rule 12 (done). | - |
| Control room / game help (src/ui/notes.ts, src/i18n) | 11 | Model notes mix assumptions and facts in one list (`src/ui/notes.ts:12` "Fault-type mix is an assumption…", `:13`, `:17`, `:18`). | Label each note «افتراض» or «ملاحظة» with the same kit wording. | **done (D-101)**: kit callouts; vague values replaced |
| Control room grading help | 3, 5 | `src/i18n/en.ts:168` `grNote` writes the rules with numbers in one sentence ("inrush 12 × In for 100 ms (ABB); margin 0.3 s…"). | A rule table: rule · symbol · value · source; assumptions labelled. | **done (D-101)**: values from the engine |
| Gallery «المعرض» (src/rmu/*Strings.ts) | 6, 5 | 57 vague-word hits (`src/rmu/strings.ts:36`, `src/rmu/txStrings.ts:17`, `:37` …); part cards quote values with chips. | Per hit; keep chips. | **done (D-101)**: values, sources, a word test |
| Field «الميدان» (src/rmu/RmuPage.tsx:37, src/engine/switching.ts texts) | 8, 10 | Procedures already list steps; no "what this decides" line per procedure. | A case card per procedure (scenario: isolate or restore; involved; decides). | **done (D-101)** |
| Encyclopedia «الموسوعة» (src/career/codex.ts) | 6, 11 | `src/career/codex.ts:52` «نحو 10 أضعاف… بعض المصنّعين يذكر حتى 12 ضعفًا» (two values, which one the app uses is said only at the end); `:55`, `:81`, `:85`. | Lead with the value the app uses and its source; the range as a «ملاحظة». | **done (D-101)**: card `note` |
| Website (information page, in the site repository: content/apps/details/grid-shift.ts) | 12, 10 | Not in this repository; not audited here. | Same rules when the site text is next edited (owner's repository). | **done (D-101)**: local commits in the site repository, not pushed |
| Published docs (public/docs/*.html from docs/*.md) | 12 | Engineering records, generated; en and em dashes throughout. | Out of scope for user-facing teaching text; leave. | - |

## Phases

- **Phase 2 (formula-heavy protection family): done (D-099, 2026-12-14).** `idmt`, `cable`, `tx`; the small pilot
  leftovers (sc chips, sc general fault formula, vague words in tprot/sc). Each lab: `teach.ts`, stepped texmap, inputs
  on every worked example, case cards, notes, how-to-use; removed from `LATER`; independent review round r3
  (research/REVIEW-teaching-r3.md).
- **Phase 3 (network and thermal): done (D-100, 2026-12-15).** `earth`, `load`, `pv`, `power`, `3ph`: `teach.ts`,
  stepped texmaps, inputs on every worked example, case cards, notes, how-to-use; removed from `LATER`; «تحقّق»,
  «للمتقدمين» and «في الشبكة» gated per screen in every template lab; independent review round r4
  (research/REVIEW-teaching-r4.md), all findings fixed.
- **Phase 4 (operations and the app): done (D-101, 2026-12-15).** `rel`, `ilock` on the template; control room model
  notes and grading help, gallery strings, field procedure case cards, encyclopedia entries; the website text (site
  repository, local commits); lab subtitles checked for keys; independent review round r5
  (research/REVIEW-teaching-r5.md), all Critical and Important findings fixed.
