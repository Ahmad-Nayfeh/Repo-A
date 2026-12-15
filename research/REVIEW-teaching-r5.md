# Review r5: teaching rules, phase 4 (rel and ilock on the lab template; app texts; site text)

_2026-12-15. Independent review of the diff 3092080..e2f5762 (D-101) and of the unpushed site change in
research/r5-input/site-grid-shift.diff. The reviewer changed no file other than this one, did not deploy and did not run
scripts/deploy-site.sh. Public sources only._

## Scope and method

**Scope.** (1) The two labs moved onto the template: `src/lab/rel/*`, `src/lab/ilock/*`, `src/lab/kit/template.tsx`
(`wait` as a list), `src/lab/kit/templateText.ts` (`records` document type). Everything open before a screen is
answered was read, whether new in D-101 or older (older text is marked **pre-existing**). (2) The app texts: model notes
(`src/ui/notes.ts`, `TextPages.tsx`), grading help (`src/ui/gradingRules.ts`, `Grading.tsx`), gallery strings
(`src/rmu/*Strings.ts`, `strings.ts`), field case cards (`RmuPage.tsx`), encyclopedia (`src/career/codex.ts`,
`Codex.tsx`), `src/workshop/bigpicture.ts`. (3) The tests (`tests/unit/teaching-rules.test.ts`,
`tests/e2e/teaching.spec.ts`). (4) The site text diff, checked against the app in this repository.

**Read first.** CLAUDE.md, docs/TEACHING-RULES.md, docs/METHOD-but-so.md, research/AUDIT-teaching-rules.md (phase 4
rows), docs/labs/rel.md, docs/labs/ilock.md. No decision record exists for this phase. research/REVIEW-teaching-r4.md was
read only after the findings below were written (format and comparison at the end).

**What I ran.**

| Check | Command | Result |
|---|---|---|
| Install | `npm ci` | ok |
| Unit tests | `npx vitest run` | 57 files, 584 tests passed |
| Build (docs, `tsc --noEmit`, vite) | `npm run build` | exit 0 (only the existing chunk-size warning) |
| E2E | `PW_PORT=4410 npx playwright test tests/e2e/teaching.spec.ts tests/e2e/rel-lab.spec.ts tests/e2e/ilock-lab.spec.ts --workers 1 --trace off` | 106 passed (3.9 min) |
| Open-text dump | throwaway Playwright script on `vite preview` (Chromium), every `<details>` opened, the page header, overview and symbol table, «جرّب», «افهم», «تحقّق», «للمتقدمين», «في الشبكة»: rel and ilock, ar and en, EMPTY storage | read in full, see findings |
| Out-of-order gating | same script with one screen open only: rel {2}, {3}; ilock {2}, {3}, {4}, {5}; plus ilock {4} with the formula tables opened | see C-1, M-1, M-7 |
| Item ids, evidence ids, `gs.*` keys | `git show 3092080:<file>` vs the working tree, grep of `gs.*`, `recordEvidence(…)`, `item=`, `skill=`, `mcq('…'`, `id: '…'`, `SeededQ id=` in RelLab, IlockLab, both strings.ts, ilock items.ts | identical sets |
| Worked examples | each printed line recomputed by hand from its own printed numbers | all correct (see "Checked and correct") |
| Model-note numbers | compared with `src/engine/scenario/district.ts`, `src/data/params.ts` | all match |
| Site claims | `src/lab/registry.ts`, `src/path/*`, `src/rmu/places.ts`, `src/ui/NavBar.tsx`, `src/app.tsx`, `src/sw-register.ts`, `tests/e2e/layout.spec.ts` | see I-5, M-9 |

The throwaway scripts were not committed.

## Summary

| # | Severity | Where | Finding |
|---|---|---|---|
| C-1 | Critical | ilock | C2's key (a metal key carries "earthed" from the earthing switch to the transformer door) is printed before screen 2: the overview ("then a task with metal keys"), topic 3's transition line and case card (new in D-101); the lab subtitle and the model line in «جرّب» (pre-existing), which also cue QA and three screen-5 picks. Both leak tests pass. |
| I-1 | Important | ilock | Topic 4's open case card states the fix of the chain step `block` ("each feeder relay sends a blocking signal to the incomer relay") before its check is answered, and cues screen-5 pick h4. |
| I-2 | Important | rel | Topic 3's open case card ("how much supply can come back before the repair") and the open rows I_F, I_j, I_z restate the waiting chain fix `cap` and rule out two of C10's options. The 60 % word test misses the paraphrase. |
| I-3 | Important | grading help, encyclopedia | "IEEE 242: 0.25 to 0.4 s" is misattributed: the repository's own source record says IEEE 242 gives 0.3-0.4 s and 0.25 s is GE's figure for digital relays. The new encyclopedia note then quotes a third range, "0.2-0.4 s in an IEEE seminar". |
| I-4 | Important | grading help | The rule table claims each check with its engine value, but the tee-off pickup check uses 1.5 × I_n (`T_OVERLOAD`, an assumption) and the row prints "largest load current" with value "-". |
| I-5 | Important | site | FAQ: "the path starts from the basics if you choose "Engineering student"". The path ignores the start mode; that choice only reorders the lab catalogue. |
| I-6 | Important | tests | The leak tests cannot see C-1: the unit test reads teach.ts only and its ilock list has no "metal key"; the e2e test reads `.lab-body` (not the page header) and its screen-2 keys are other phrases. The chain-fix test runs only for waiting steps (I-1) and only on near-verbatim wording (I-2). The rule-6 test skips the lab strings and misses "many", "likely", «نحو» before a non-digit. |
| M-1 | Minor | ilock | T_g waits for screens 1 and 4: with screen 4 open, topic 4's formula Δt = T_g − T prints "explained after screen 1" for T_g while the prose, E1's inputs and Q2 use it. |
| M-2 | Minor | rel | E3 writes the unit currents I_1, I_2, I_3, which read as I_i (a group's current) in the table; E0 enters P_1, P_2 as record values although topic 1 builds P_i = √3·U_n·I_i·PF just above. |
| M-3 | Minor | rel, ilock | Vague words left in the lab strings: rel c4s "about 6 %", adv.med "about 2.3 days", adv.sec "likely"; ilock "a few times", "about 100 ms", "almost always", "some interlocks", "some compact substations". |
| M-4 | Minor | gallery | "keyed on many designs", "Many package-substation designs", "Many compact units" (subStrings.ts) have no value or source. |
| M-5 | Minor | rel | SAIDI, SAIFI and CAIDI give "The standard (IEC or IEEE)" as the usual source of their value; the standard defines them, the value comes from the records. |
| M-6 | Minor, pre-existing | rel | Q3 (energy not supplied, taught in topic 1 after screen 1) waits for screen 2. |
| M-7 | Minor, pre-existing | rel | Answering screen 3 first shows C1's key (the whole feeder goes off) in screen 3's own C8 stem and in topic 3's prose. The old code gated that paragraph on screens 1 and 3. |
| M-8 | Minor | field cards | The case card says "cable end"; the procedure's intro and refusals say "cable termination". |
| M-9 | Minor | site | Unit names differ from the app's own labels; "each unit mixes lessons, labs, 3D exhibits and short checks" is not true of units 1 and 7; the Arabic and English IDMT glosses say different things. |
| M-10 | Minor, pre-existing | app pages | Model note S-F6-02 and the glossary entry "Interlock" state the reach of each interlock layer, i.e. ilock's QA and screen-5 keys, on pages open at any time. |
| M-11 | Minor | grading help | Symbols t_T, t_LV, t_min and S″k,min are not defined; rule 4 says "every MV fault" but the engine applies the 2 s check to the LV-terminal cases too; the TMS upper bound "1.0" is typed, not read from the engine. |

## Critical

### C-1 · ilock · C2's key is open before screen 2 (new and pre-existing texts)

- **Where (new in D-101):** `src/lab/ilock/teach.ts:17-20` OVERVIEW «…ثم مهمة بالمفاتيح المعدنية…» / "…then a task
  with metal keys…"; `:95` topic 3 bridge «…بالمفاتيح المعدنية وبالإجراء» / "…with the metal keys and the procedure";
  `:99` topic 3 case card «مخطّط المفاتيح من المصنّع» / "the maker's key scheme drawing". All three render with empty
  storage (dump: "metal key" twice, "key scheme" twice in en; «المفاتيح المعدنية» twice in ar).
- **Where (pre-existing, same page):** `src/i18n/en.ts:339` / `ar.ts:328` `lab_ilock_d`, printed under the lab title:
  "the mechanical interlock inside the panel, trapped keys between equipment, the electrical interlock, and blocking
  logic between relays"; `src/lab/ilock/strings.ts:24` `S.model`, always open under «جرّب»: "The key locks and their
  order are a lab assumption…".
- **What is wrong.** C2 (screen 2) asks which means can tie the transformer door to the RMU earthing switch, "two
  separate pieces of equipment metres apart"; the key is b, "a metal key freed by the earthing and trapped in the door
  lock". The chain withholds the trapped key on purpose (`keys` has `needs: 2`), and teach.ts's own header promises
  "not … the key freed by earthing (C2)". The overview and topic 3 now tell the learner, before screen 2, that the
  transformer task is done with metal keys. The subtitle also answers QA ("cannot see equipment outside the panel"
  against "inside the panel") and screen-5 picks h1 (inside one panel: mechanical), h2 (between equipment: keys) and
  h4 (between relays: protection logic).
- **Why it matters.** Predict-first is the lab's method (METHOD M7, M8); a key in the overview turns C2 into reading.
- **Fix.** Overview: "…then a task in which you open a transformer for a crew…" (no means named). Topic 3 bridge: "Next:
  the task itself, step by step." Topic 3 case card "involved": "the maker's interlock drawing, a tested voltage
  detector and the switching schedule". Subtitle `lab_ilock_d`: name the four layers without their reach ("four kinds
  of interlock, from a lock on one switch to logic between relays…") or move the reach sentence into a part that waits
  for screens 2 and 5. `S.model`: "The lab's interlock scheme and its order are an assumption…", or show it after
  screen 2. Add «المفاتيح المعدنية», "metal key", «مفتاح معدني», "inside the panel", «داخل اللوحة», "between
  equipment", «بين المعدّات» to the ilock lists (see I-6).

## Important

### I-1 · ilock · topic 4's open case card states the `block` fix and cues pick h4

- **Where:** `src/lab/ilock/teach.ts:108` scenario «مرحّل كل مغذٍّ يرسل إشارة حجب إلى مرحّل القاطع الوارد حين يرى
  عطلًا» / "Each feeder relay sends a blocking signal to the incomer relay when it sees a fault"; `:110` decides "The
  incomer relay's short delay…".
- **What is wrong.** Chain step `block` (strings.ts, no `needs`) asks why the incomer waits so long and only then opens
  its fix: "the feeder that sees the fault sends a signal to the incomer relay, which then waits… trips after a short
  delay". The case card says the same before the check. Screen-5 pick h4 ("a busbar fault cleared slowly because the
  incomer is graded with the feeders", key: protection logic) is answered by the same sentence. The chain-fix test runs
  only for steps that wait, so `block` is not checked. Smaller cue of the same kind: topic 2's case card "and what gets
  through" (`:90`) says that some wrong operation passes, which is C1's key direction.
- **Fix.** Scenario: "An MV switchboard with an incomer and four feeders, each with its own overcurrent relay; a fault
  can be on a feeder or on the busbar." Decides: "How long a fault on the busbar lasts, and what sets it." Topic 2
  decides: "Which wrong operation each layer can refuse."

### I-2 · rel · topic 3's case card and three open rows restate the `cap` fix and cue C10

- **Where:** `src/lab/rel/teach.ts:125` decides «…وكم من التغذية يعود قبل الإصلاح» / "…and how much supply can come back
  before the repair"; `:124` involved "the other feeder's head current from SCADA, and its cable rating from the
  datasheet"; open rows `:37` I_F "before the open point closes", `:38` I_j "units past the isolated cable", `:40` I_z
  "current rating of the other feeder's cable (… 300 A)".
- **What is wrong.** C10 (screen 3): with 305 A against 300 A, what does FLISR do? Key b restores part (A3 and A4) and
  leaves A2 off; distractor a closes anyway, c restores none until the repair. "How much supply can come back before
  the repair", next to "the other feeder's head current and its cable rating", says that some, not all and not none,
  comes back, limited by the other cable: it rules out a and c. It is also the fix of the waiting chain step `cap` ("a
  check of the other feeder's capacity before closing, so what it can carry comes back and the rest stays off until
  the repair"), paraphrased, so the 60 % word test passes.
- **Fix.** Decides: "Where the fault is, what to open, and what to do with the customers past the fault." Involved:
  "The fault passage indicators, the switch positions and the feeder currents from SCADA, and the cable datasheets."
  Give I_F, I_j and I_z `wait: 3` (their meanings describe the transfer), or word them without the transfer ("head
  current of feeder B", "load current of unit j", "current rating of feeder B's cable").

### I-3 · grading help and encyclopedia · the IEEE 242 range is misattributed

- **Where:** `src/ui/gradingRules.ts:20` src "IEEE 242: 0.25 to 0.4 s (via GE GET-8398)"; `src/career/codex.ts:64`
  body "inside the IEEE 242 range of 0.25 to 0.4 s" and its new note "0.2-0.4 s in an IEEE seminar".
- **What is wrong.** research/03-protection.md:83 (PR-22, verified): "IEEE 242-1986 via GE: 0.3-0.4 s …; between digital
  relays 0.25 s". So 0.3-0.4 s is IEEE 242, and 0.25 s is GE's recommendation for its digital relays. The old grNote had
  the same mistake; the new table and card repeat it with a source name that now looks verified, and the card's note
  adds a third "IEEE" range without saying which document.
- **Why it matters.** Rule 5 (the source names where the value comes from) and factual accuracy; the CTI is the number
  the grading mode scores.
- **Fix.** "IEEE 242: 0.3-0.4 s; GE GET-8398: 0.25 s between digital relays." Card body: "The grading mode uses 0.3 s,
  the lower end of IEEE 242's 0.3-0.4 s (via GE GET-8398)." Note: name the seminar's document or drop that range. The
  engine comment `src/engine/grading.ts:11` says "verified range 0.25-0.4 s [PR-22]" and needs the same fix.

### I-4 · grading help · the tee-off pickup rule hides its value

- **Where:** `src/ui/gradingRules.ts:15-16` (rule "Each relay's pickup current is above the largest load current
  through it", value "-", source the ABB handbook); `src/engine/grading.ts:96` (`T: T_OVERLOAD * g.inT`, 1.5).
- **What is wrong.** For the tee-off relay the engine's "load" is 1.5 × I_n, a game rule labelled an assumption in
  `src/data/constants.ts:277` ("makers set from about 1.1-1.3·In"). The table's header comment says each row reads its
  value from the engine; this row has none, and the 1.5 is not labelled. A learner who sets 1.2 × I_n meets
  "pickup … is not above the maximum load" with no rule that says why.
- **Fix.** Split the row: feeder and incomer "I_s > I_load" (ABB handbook); tee-off "I_s,T > k_ol·I_n", value
  `k_ol = ${T_OVERLOAD}`, «افتراض», with the makers' 1.1-1.3 range as a note. Add `T_OVERLOAD` to the unit test's list.

### I-5 · site · the "Engineering student" claim is false

- **Where:** research/r5-input/site-grid-shift.diff, FAQ "Do I need experience with electricity?": "…and the path
  starts from the basics if you choose "Engineering student"" (ar: «ويبدأ المسار من الأساسيات إن اخترت «طالب هندسة»»).
- **What is wrong.** `src/path/path.ts:2-4`: "Everyone starts at lesson 1 and walks the same ordered units"; no file in
  `src/path/` reads the start mode. The mode (`src/lab/ModePicker.tsx`, `registry.ts:45`) only orders the lab
  catalogue (power, 3ph, tx… first). The basics are unit 7 of the path.
- **Fix.** "…and in the labs catalogue the choice "Engineering student" puts the basics (power, three-phase, the
  transformer) first." Or drop the clause.

### I-6 · tests · the leak tests cannot see C-1, I-1, I-2

- `tests/unit/teaching-rules.test.ts:174` `open()` reads only teach.ts (overview, symbol rows without `wait`, topics,
  how-to). Texts that are open on the same page are not read: the lab subtitle (`lab_*_d`), `S.model`, the chain's
  intro/goal/start, the screen labels, the always-open paragraphs of «في الشبكة» (rel `grid.g3`) and «للمتقدمين»
  (ilock `adv.notModel`).
- `:211` the ilock list has no "metal key"/«المفاتيح المعدنية»/«مفتاح معدني» (C2's key) and none of "inside the panel",
  "between equipment" (QA, h1, h2).
- `tests/e2e/teaching.spec.ts:48` `body()` is `.lab-body`, so the page header (subtitle) is never read; `:205` ilock
  screen-2 keys are "feeds back" and "earthing frees key S", which C-1's texts do not contain.
- `:222` the chain-fix test only covers steps with `needs`/`afterItems` (ilock `block` has a check but no `needs`) and
  counts shared words, so paraphrases pass (I-2).
- `:268` the rule-6 test reads the app files only, not `src/lab/rel/strings.ts` or `src/lab/ilock/strings.ts` (M-3), and
  its lists miss "many", "likely", "near", "almost", and «نحو» before a non-digit.
- `:287` the grading test checks five constants; a missing `T_OVERLOAD` row passes (I-4).
- **Fix.** Read the rendered page header and «جرّب»'s always-open notes in the e2e test with empty storage, and assert
  each screen's key list against it; add the key words above; run the chain-fix test for every step with a check as
  well (its fix is open only after its check); extend the vague-word test to every `src/lab/*/strings.ts` and
  `teach.ts` with the extra words; list every exported constant of `src/engine/grading.ts` in the grading test.
- **What is good.** The new "with every screen answered, each screen's keys appear" test (`:245`) makes the lists
  non-vacuous, and the "one screen unanswered" test now handles a chain as screen 1. Both are worth keeping.

## Minor

### M-1 · ilock · T_g waits for screen 1 although topic 4 uses it
`src/lab/ilock/teach.ts:39` `wait: [1, 4]`. With only screen 4 answered, topic 4 opens; the formula `save` table
(`data-test=sf-syms-save`) prints for T_g "Explained once you have answered the questions of screen 1", while
PROSE.block ("…instead of the time-graded delay T_g"), E1's inputs (T_g = 500 ms) and Q2's stem ("time-graded
incomer") state it. The wait hides nothing and leaves a symbol undefined (rule 1). Fix: `wait: 4`.

### M-2 · rel · worked-example symbols
`src/lab/rel/RelLab.tsx:331-345` E3 prints I_1, I_2, I_3 and "ΣI_j = I_1 + I_2 + I_3"; the table defines I_i (current of
group i, topic 1) and I_j (current of unit j), so I_1 reads as a group current. Print I_j1… or I_A2, I_A3, I_A4.
`:299-310` E0 enters P_1 = 900 kW and P_2 = 540 kW with source "records", while topic 1 has just built
P_i = √3·U_n·I_i·PF and the table says P_i is calculated: add a first step that computes P_1, P_2 from I_i (or say in
the intro that the loads are read as kW).

### M-3 · rel, ilock · vague words left in the lab strings
rel `strings.ts:76` c4s «بنحو 6 %» / "about 6 %" (the engine gives the exact fall), `:191` adv.med «قرابة 2.3 يوم» /
"about 2.3 days a year" (say "2.3 days a year on average, by the 2.5β construction"), `:197` adv.sec «غالبًا» /
"likely distribution-only" (say "the report does not state the scope"). ilock `strings.ts:55` «بعض المحطات المدمجة»,
`:123` "a few times" (E1 2, E2 5: the classes are in the same lab), `:192` timesNote «نحو 100 ms», `:238` "some
interlocks" (name them or "the interlocks listed in §5.11"), `:386`, `:388` «دائم تقريبًا» / "almost always permanent".
Phase 3 brought its labs to 0; these two labs were not passed through the word list.

### M-4 · gallery · "many" without a source
`src/rmu/subStrings.ts:99` "the outer door is keyed on many designs", `:101` "Many package-substation designs also key
the outer MV door…", `:111` "Many compact units use a hermetically sealed corrugated tank…". Name the maker examples read,
or "on some makers' designs (example: …)".

### M-5 · rel · source of the index values
`src/lab/rel/teach.ts:34-36` SAIDI, SAIFI, CAIDI: `src: ['standard']`. The table column is "usual source" of the value;
the value comes from the outage log and customer register (`records`), the standard gives the definition (already in
`from`). Use `['records']`.

### M-6 · rel · Q3 gated on the wrong screen (pre-existing)
`src/lab/rel/RelLab.tsx:455` `{op[1] ? <SeededQ id="rel.q3" …/> : null}`. Q3 is energy not supplied, taught in topic 1
(screen 1). Gate on `op[0]`, or say why screen 2.

### M-7 · rel · answering screen 3 first shows C1's key (pre-existing)
Screen 3's intro and C8 (A1 off until the breaker recloses) and topic 3's prose `S.u[4]` ("recloses the breaker so the
units between it and the fault come back") imply that the whole feeder went off, C1's key. The old code gated the
paragraph that said so on screens 1 and 3 (`uOpen = [op[0] && op[2], …]`); the new topic 3 waits for screen 3 only.
The screen itself states it, so the fix is to ask screen 1 before screen 3 (or gate topic 3 on 1 and 3 as before).

### M-8 · field case card · one printed form
`src/rmu/strings.ts:278-285` "cable end" / «نهاية كابل»; the procedure (`:19`, `:152`) says "cable termination". Use one
term.

### M-9 · site · names and claims that do not match the app
- Unit names: site "the first shift, faults, protection, safety, cables and restoration, the transformer, and the
  basics"; app (`src/path/strings.ts:34-40`) "First shift, Fault current, Protection, Safety and earthing, Cables and
  reliability, Transformers and loads, Under the hood" («ما تحت الغطاء»). A reader looks for "the basics" and finds
  "Under the hood". Use the app's labels.
- "Each unit mixes lessons, labs, 3D exhibits and short checks": unit 1 has no lab or check, unit 7 has no lesson or
  exhibit (`src/path/path.ts:35-41`). Say "The units mix…".
- IDMT: en "inverse definite minimum time relays", ar «مرحّلات زمنها يقصر كلما كبر التيار»: one expands the acronym,
  the other explains the behaviour. Give both in both languages.

### M-10 · app pages · ilock keys on always-open pages (pre-existing)
`src/ui/notes.ts:29` S-F6-02 "Interlocks act within one panel only; the remote end of a cable is protected by
procedure" and `src/ui/TextPages.tsx:67` glossary "Interlock: … mechanical inside a panel, trapped keys between
equipment…" state ilock's QA, h1, h2 and h5 keys. These pages are reference pages, so a leak there is a trade-off; at
least the glossary can drop the reach of each layer and link the lab.

### M-11 · grading help · symbols and scope
`src/ui/gradingRules.ts:36` `GR_TEXT.syms` does not define t_T, t_LV, t_min or S″k,min (k_in, t_in and k_hs are only
defined inside the rule text). Rule 4 (`:21-22`) says "every MV fault"; `evaluate` applies the 2 s primary check to every
case including the LV-terminal ones. `:30` the TMS upper bound "1.0" is a literal; read it from the engine's grid.

## Checked and correct

- **Worked examples (rule 4), each line from its own numbers.** rel E0: 150 × 45 + 90 × 120 = 17550 customer·min;
  (900 × 45 + 540 × 120)/60 = 1755 kWh. E1: 12000 + 15000 + 36000 = 63000; 63000/10000 = 6.30 min; 600/10000 = 0.060;
  63000/600 = 105.0 min. E2: 3000 + 7500 + 10800 = 21300; 10.65 min; 460/2000 = 0.230; 21300/460 = 46.3 min (blanks 2
  and 4 as the spec says). E3: 40 + 35 + 50 = 125 A; 150 + 125 = 275 A; 300 − 275 = 25 A. ilock E1: 40 + 5 + 10 + 10 =
  65 ms; 65 + 20 = 85 ms; 100 + 60 = 160 ms; (500 + 60) − (100 + 60) = 400 ms. Every example lists its inputs, each with
  a document type, before the first step; built steps print the symbolic form first.
- **No progress lost.** Item ids, evidence ids (`rel.e2`, `ilock.e1`, `rel.c11`…), skills and every `gs.labrel.*` /
  `gs.labilock.*` key are the same sets before and after.
- **Template change.** `wait` as a list: `waits()`/`firstClosed()` keep the old behaviour for a number and for
  `open === undefined`; the note names the first closed screen.
- **Gating in rel.** Topic 1 waits for 1, topic 2 for 1 and 2 (C3's threshold), topic 3 for 3; «تحقّق», «للمتقدمين»
  and «في الشبكة» follow their screens. With empty storage none of 21240, 320 (as a key), "momentary", MAIFI, 5 min,
  143.9, 2.73, 52.7, "rises/falls", "last one that flagged", "recloses", 305, 245, "proving dead" or "permit" is open,
  in either language. The overview hides t_s, CMI, N_T, SAIDI, SAIFI, CAIDI, I_T, ΔI.
- **Gating in ilock.** Topic 1 waits for 1-4, topic 3 for 2 and 3, topic 5 for 2-5; with only screen 3 or only screen 5
  open, nothing of C3, C4 or the picks shows. L and S meanings wait for their screens.
- **Formulas (rule 3).** Both texmaps are symbols only; `{60}` in ENS is the one allowed constant (minutes to hours),
  allowed for that formula only.
- **Assumptions labelled (rule 11).** rel: restoration times, ring data, the illustrative year, FLISR step times.
  ilock: the key scheme (pending the owner), the blocking times, the generic model. Notes of the stricter kind
  (CAIDI, safe work, spare key, supervision, procedure) are «ملاحظة».
- **Model notes.** Every note has a kind; the new numbers match the engine: fault mix 85/15, 30/40/30, 50/20/15/15
  (`params.ts:134-136`), fault resistance 0-3 Ω and 0-0.5 Ω (`district.ts:196`), stale FPIs 15 % on Hard (`:28`),
  148 A = 3·377·(10·6·273 nF)·7967 V, 1.4 A ≥ 2.46 A/km × 0.55 km.
- **Encyclopedia.** LV earth fault through Dyn11: current in two HV phases, 1/√3 = 57.7 % in per unit, correct. Inrush
  12 × I_n for 0.1 s from the ABB fuse catalogue (PR-08), with the 10 × UK figure as a note. ANSI 50/51 glossed.
  Unpublished items moved into labelled notes.
- **Gallery.** 722 A = 500 kVA/(√3·400 V), 20.9 A = 500 kVA/(√3·13.8 kV); the vague words listed in the audit are gone.
- **Field case cards.** One per procedure, both languages, consistent with the procedure (section between A and B fed
  from both ends, work at RMU A); no step order given away.
- **Rule 12.** No en or em dash in the diff or in the site diff.
- **Site, verified.** 12 labs, the list matches `registry.ts` (all `ready`); 4 exhibits ready (`places.ts`); 7 path
  units, nothing locked, one next step, "Start lesson 1" (`src/path/strings.ts:8`); five field rules; theme follows the
  device ("auto", `app.tsx:96`); reduced motion follows the device (`src/ui/motion.ts`); service worker for offline
  (`sw-register.ts`); bottom tab bar (`NavBar.tsx:105`); layout checks at 360 px with text ≥ 14 px and targets ≥ 48 px
  (`layout.spec.ts`, so "at least 44 px" is true); grading mode offers the IEC 60255-151 curves; customer-minutes from
  3 min (model note S-F7-01). Terms MV, LV, RMU, RTU, FPI, SLD now defined on first use.

## Comparison with r4 (read after the findings)

Same classes as r4: open case cards that paraphrase a chain fix (r4 I-2 → here I-1, I-2), open symbol rows that rule
out a distractor (r4 I-1 → I-2's rows), and tests that do not read every open text (r4 I-6 → I-6). New here: a key in
the overview itself and in the lab subtitle (C-1), which neither r4 test reads; and accuracy findings in the app texts
(I-3, I-4) and the site (I-5). r4's M-3 (per-formula tables ignore `wait`) is fixed: the formula tables now pass
`open`, which is how M-1 became visible.

## Outcomes (added by the author of D-101 after the review)

| # | Outcome |
|---|---|
| C-1 | **Fixed.** ilock overview: "a task in which you open a transformer for a crew" (no means named); topic 3 transition line "the task itself, step by step"; topic 3 case card "the maker's interlock drawing"; how-to-use "its interlock drawing". `lab_ilock_d` (catalogue card and page header) is now neutral: "from a lock on one switch to logic between relays"; `S.model`: "the lab's interlock scheme and its order". QA (its option b names metal keys) now waits for the chain and screen 2. The lab subtitles of all twelve labs were checked as asked: four more were leaks and are now neutral: 3ph ("why total power is constant", C6), power ("why capacitors are fitted up to 0.95 lagging", the lag key), cable ("the smallest section that passes all three", C6's three checks), pv ("why the feeder end rises at noon", C1). The lab title "from the mechanical interlock to blocking logic" stays (it names the first and the last layer, not a reach or a key). |
| I-1 | **Fixed** as suggested: topic 4 case card "a board with an incomer and four feeders, each with its own overcurrent relay; a fault can be on a feeder or on the busbar", decides "how long a fault on the busbar lasts, and what sets it"; topic 2 decides "which wrong operation each layer can refuse". |
| I-2 | **Fixed** as suggested: topic 3 case card "the feeder currents from SCADA, and the cable datasheets" / "what to do with the customers past the fault"; I_F, I_j, I_z rows name feeder B and unit j without the transfer. |
| I-3 | **Fixed.** Grading table: "IEEE 242: 0.3 to 0.4 s; GE GET-8398: 0.25 s between digital relays"; encyclopedia: "0.3 s, the lower end of IEEE 242's 0.3 to 0.4 s (via GE GET-8398)", the note names GE instead of the unnamed seminar range, PR-22 added to the card's sources; the engine comment in src/engine/grading.ts corrected. |
| I-4 | **Fixed.** The pickup row is split: feeder and incomer `I_s > I_load` (ABB handbook); tee-off `I_s,T > k_ol·I_n`, `k_ol = 1.5`, «افتراض». The unit test now lists every exported number of src/engine/grading.ts (a new constant fails until the help shows it). |
| I-5 | **Fixed** in the site text (local commit c6ea4e2): "in the lab catalogue the choice "Engineering student" puts the basics (AC power, three-phase systems, the transformer) first". |
| I-6 | **Fixed.** Unit test: the open texts of every lab now include its subtitle in both languages, and for rel and ilock the texts open on every screen (`S.model`, `S.safety`, `adv.notModel`, `grid.g3`, `grid.note`, the title); new key words (metal key, key scheme, inside the panel, between equipment, blocking signal, before the repair, other feeder…); the chain oracle runs for every step with a check as well as every waiting step; the rule-6 test reads rel's and ilock's strings and teach files and adds many/likely/almost (a chain check's wrong options are exempt). E2E: with empty storage the test reads the page header, the overview with its symbol table, «جرّب» without its predict items, «افهم», «تحقّق» and both sheets; the phase 2 test (tx, sc, idmt) also reads the header and «افهم». ilock's screen-2 list adds "metal key". The extended e2e test found one more, pre-existing leak, fixed: sc's C11 explorer in topic 4 printed the LV phase-to-earth and three-phase currents side by side (C9's key) before screen 3; it now waits for screen 3. |
| M-1 | **Fixed:** T_g waits for screen 4 only. |
| M-2 | **Fixed:** E3 lists I_j = 40 · 35 · 50 A as one input; E0's intro says the loads come from the feeder's records (or from P_i = √3·U_n·I_i·PF). |
| M-3 | **Fixed:** rel c4s gives SAIDI's fall as 6.3 % (from the engine; the absolute 143.9 min is C5's key, which follows C4, so it is not printed), adv.med "2.3 days a year on average", adv.sec "the report does not state the indices' scope"; ilock "four breaks", "twice (E1) or five times (E2)", "100 ms in total in its example, rounded", "three interlocks mandatory", "a cable fault is treated as permanent". Chain-check wrong options ("after a few minutes", "operated often") are kept: they state a misconception on purpose. |
| M-4 | **Fixed:** "in makers' designs (not in SEC's specification)", "Makers' package-substation designs can also key…", "Compact units can also use a hermetically sealed corrugated tank". |
| M-5 | **Fixed:** SAIDI, SAIFI and CAIDI take `records` as their usual source; the standard stays in `from`. |
| M-6 | **Fixed:** Q3 waits for screen 1. |
| M-7 | **Fixed:** topic 3 waits for screens 1 and 3, as the old code did. |
| M-8 | **Fixed:** the English case cards say "cable termination", as the procedure does; the Arabic already said «نهاية الكابل» as the procedure does. |
| M-9 | **Fixed** in the site text: the app's own unit names in both languages; "The units mix … field procedures and short checks"; IDMT expanded and explained in both languages. |
| M-10 | **Partly fixed:** the glossary entry "Interlock" no longer states each layer's reach (it points to the lab). Model note S-F6-02 is kept: it describes the game's simplification on a reference page, and the trade-off the review names is accepted. |
| M-11 | **Fixed:** every symbol of the table is defined under it (k_ol, k_in, t_in, t_T, t_LV, k_hs, S″k,min, t_min); rule 4 reads "in every fault case, and the backup relay does too on MV faults"; the TMS bound is read from the engine (`TMS_MAX`, exported from the end of the search grid). |
