# REVIEW — PLAN.md (draft 1), seen by a skeptical teacher and learning designer

_Reviewer stance: power-systems teacher of Arabic-speaking EE students in Saudi Arabia, and learning designer. Reviewed 2026-12-04 against `PLAN.md` (197 lines), research/19, 25, 18, 23, 28, AUDIT.md, and the code players use today (`src/ui/Pages.tsx`, `src/career/Hub.tsx`, `src/career/Codex.tsx`, `src/ui/Game.tsx`, `src/ui/Results.tsx`, `src/i18n/ar.ts`, `src/i18n/i18n.ts`). PLAN.md was not edited._

**Bottom line in one paragraph.** The engineering half of the plan is strong: one engine, recomputed «لماذا؟» numbers, test vectors and gates. The learning half is mostly *borrowed principles* (predict, worked example, M/N codes, spacing) that are never turned into anything a lab must contain. The "Must have" column of §3.1 lists only engine features (curve families, KT, Ith, c-factor), and the only quality gates (§8) are technical. As written, the likely result is five accurate, well-drawn **calculators with text**, released as a fourth tab. The links that would make it one app come last (round 4), after the labs. The findings below fix that without adding much scope. Several of them *remove* scope.

Severity: **Critical** = the plan as written is unlikely to teach, or will read as two apps; fix before build. **Important** = a real gap that will cost learning or trust; fix in the plan. **Minor** = worth doing; can be decided during build.

---

## Findings

### 1. No lab has learning objectives or a content spec, so "Must have" is a calculator spec — **Critical**

**Evidence.**
- PLAN §3.1 "Must have" lists only engine scope. For `idmt` it is 7 curve families, pickup/TMS, instantaneous, a grading checker and a fuse. For `sc` it is S″k max/min, Dyn11 with KT, LV faults, κ, ip, Ith at 60 Hz and a c-factor toggle. None of these is a learning outcome.
- §3.2 gives one generic six-part template for all labs. No lab-specific objective, skill ID, misconception, worked example or predict item is required anywhere.
- research/28 §6 item 5 says the skill IDs and M/N tags "belong in each lab's content spec". The plan has no such document and no gate that checks one.
- research/19 B1.3 #10 says "unproductive exploration paths must be designed out". That needs a designer to say in advance what the learner should discover.
- §8 has eight gates. Seven are technical. The eighth (Arabic) checks wording, not learning.

**Why it matters.** Breadth such as "all 7 IEC/IEEE curves + fuse" or "Ith at 60 Hz" is what a calculator needs and what a 5–10-minute lab cannot teach. Without written objectives, «جرّب» challenges and «اختبر نفسك» items will be written to whatever the engine can compute, not to what the student must be able to do.

**Fix to the plan.**
- Add a **Lab content spec** (one page per lab, in `docs/labs/<id>.md`) as the first step of every lab round. Each spec contains:
  - 3–5 objectives, each written as an observable "after this lab you can…" and each mapped to a `SkillId`;
  - the M/N codes it targets;
  - the opening move (a predict item for a concept lab, a faded worked example for a procedure lab);
  - one worked example that uses the game's own district numbers (see #13);
  - the challenge list, each with its predicate *and the objective it tests*;
  - the quiz templates, each with the wrong-answer map;
  - the «في الشبكة» situations, using research/28 §1.1 IDs.
- Add a §8 gate, **"Pedagogy spec"**: every challenge and quiz item traces to an objective, and every objective has at least one challenge and one quiz item.
- Move engine breadth that serves no objective (KT, Ith, LTI, IEEE families, fuse, c-factor toggle) to «للمتقدمين» or to a later lab version. Engine *capability* may stay in the engine round; *UI exposure* must be justified by an objective.

### 2. The links come last, so for three rounds the labs are a separate app, and the links are what gets cut — **Critical**

**Evidence.**
- PLAN §7 runs the link round (4) after all lab rounds (3). §3.1 admits labs 6–10 may not ship, so time pressure is expected, and round 4 is the round that time pressure cuts.
- research/28 §4.3–§4.4 designs the parts that make one app: the **next-step card** rule, the inbox kinds «تدريب» and «مراجعة», the **skills strip**, XP from labs into the same rank, OR-routes for certificates, soft gates (`Hub.tsx:27` SLD level by certificate, `Hub.tsx:33` protection job behind `op1`), codex **idea** cards, and the game additions from labs (fault-level readout, trip prediction in the evidence panel).
- PLAN mentions the next-step card only in passing (§2), and none of these items appears in any build round.
- Today, `Hub.tsx:19-34` builds the only "what do I do next" list, and it knows nothing about labs.

**Fix to the plan.**
- **Platform round** must include: the next-step card with the research/28 §4.3 rule, the two new inbox kinds, lab XP into `career.xp`, certificate OR-routes, the soft gates, and the codex idea/term kinds.
- **Each lab's definition of done** must include its own links, not wait for a link round:
  - its «لماذا؟» entry (if it has a game kind);
  - its «في الشبكة» list with working seeds;
  - its codex idea card;
  - its game addition from research/28 §1.3;
  - its transfer items.
- Round 4 then shrinks to the debrief and cross-lab polish.
- State in §3.1 that a lab **without its links does not ship**. That is the same rule the plan already applies to half-finished labs.

### 3. Build order is being used as learner order, and it inverts the prerequisites — **Critical** (for students), Important (for engineers)

**Evidence.**
- PLAN §3.1 orders the labs idmt → sc → power → tx → 3ph → … → pu (7) → phasor (8). It gives no separate *recommended learner order*. research/28 §4.3 does give one (C1 → C2 → C3 → C4 → C5 → C6 → D1 → D2…).
- **Dependency inversions inside the core:**
  - `sc` (#2) needs per-unit (#7, "taught inside it") and, for SLG, sequence networks (from `3ph`, #5).
  - `tx` (#4) needs line/phase, √3 and star/delta for "Dyn11 clock diagram" and In = S/(√3·U), all from `3ph` (#5).
  - `power` (#3) includes "PF correction capacitor (1φ, Y, Δ)", which needs Y/Δ from `3ph` (#5).
  - `idmt` operating time is a function of fault current (M = I/Is), which comes from `sc`.
- **For (a) a KSA EE student preparing for exams:**
  - The first two labs carry *no* exam value (research/18 A3.3: not in FE, ETEC or Qiyas; research/28 §5.1 "none (beyond FE)").
  - Phasors and AC basics (FE area 6, 11–17 of 110 questions, *larger* than Power Systems' 8–12; Jahiziyah SKU 1.2 SLO 4–5, research/18 A3.2, research/23 §1.4) sit at #8, outside the guaranteed core.
  - If labs are released as they finish, the first releases offer a student nothing for the exam.
- **For (b) a new distribution engineer:** idmt and sc first is right for relevance. But sc should come before idmt in the *learning* sequence, and cable loading/voltage drop (`cable`, game link ★★★: G7, G9, G10, G13) matters more to day-one work than `3ph` (research/28 §5.2 states this trade-off openly).

**Fix to the plan.**
- Keep the build order (it is the right engineering call: lowest risk, highest reuse). Add a separate **recommended learner order per start mode**, shown in the catalogue and used by the next-step card:
  - student: `power` (with its phasor/AC opening screen) → `3ph` → `tx` → `sc` → `idmt`;
  - new to distribution: `sc` → `idmt` → `cable` → `tx`;
  - engineer: «لماذا؟» and checkrides only.
- **Swap labs 4 and 5 in the build order** (`3ph` before `tx`). Both are closed-form and cost about the same, and it removes the tx→3ph inversion.
- Make each lab **self-sufficient for its prerequisites** with a one-screen "you need this" refresher (√3 and line/phase in `tx` and `power`; a per-unit screen in `sc`). It links to the full lab and never blocks.
- Widen `power`'s opening screen in "Must have" to cover the FE 6.E–G core: RMS, impedance R/L/C, and phase lead/lag with a time cursor (M4, M5, N9, N11). Then the student path is exam-complete within the core five.

### 4. The «لماذا؟» flow is aimed at the wrong moments and pulls the player out of the game, so it will mostly be skipped — **Important** (close to Critical: it is the platform's premise)

**Evidence.**
- research/25 §2.5 rule 1: trigger "at the failure moment". The plan's first kind is `trip` (§6). In this game every shift *starts* with the feeder trip, because the fault is the scenario (`Results.tsx:45`, `faultWas`). It is not the player's failure, so there is no productive-failure gap to fill.
- The real player failures are mostly **operational**:
  - closing onto the fault (`tripped_again`, `Game.tsx:119`; its message, `ar.ts:203`, already says "you re-energised the fault", an *isolation* error);
  - backfeed overload (`h3_unbackfeed`);
  - safety star events;
  - CML above par.
- The principle behind those failures is the operating rule in `hints.ts` tier 2 (`h2_isolate`, `h2_restore`, `ar.ts:232-237`), not short-circuit or IDMT physics. Sending a player who closed onto a fault to the `sc` lab answers a question they did not ask.
- PLAN §3.3 says «لماذا؟» goes on "results / trip screens", but there is no trip screen: `tripped_again` is a transient toast.
- The results screen already shows a 10-row metrics table, a "what happened" paragraph, share text and 4 buttons (`Results.tsx:30-54`). A «لماذا؟» button plus a 4-part debrief added to that is easy to scroll past.
- A full lab jump costs a context switch, a lazy chunk and a return trip. Non-facilitated debriefs are weak (d 0.25, research/25 §2.4).
- `ProgressV2.why.skipped` is recorded (research/28 §4.4), but the plan sets no target and no review of it.

**Fix to the plan.**
- **Prioritise the kinds that are real failures with a physics cause:**
  1. `gradingCheck` (failed margin: the best case, with the player's own settings, research/25 §5.3);
  2. `overload` (backfeed above ampacity, once `cable` exists);
  3. `tripAgain` explained as *both* the operating rule and the physics.
- Keep `trip` as an optional «اشرح هذا الفصل» (curiosity), not as the flagship «لماذا؟».
- **Answer inline first:** a one-card panel on the results screen showing:
  - the decisive quantity;
  - a 3-step worked example with the player's numbers;
  - one menu-based "which principle?" question.

  «افتح المختبر» is the secondary button. This keeps the research/25 flow but drops the context switch for the 80 % who will not leave the game.
- **Merge the debrief and «لماذا؟» into one results section.** The key decision and its principle reuse the existing `h2_*` principle strings for operational errors and the lab idea card for physics errors. The timeline goes behind a disclosure.
- Add a target: log locally the share of results screens where «لماذا؟» was opened. Review it after release with the owner's own sessions.

### 5. «جرّب» challenges checked as state predicates can be passed by wiggling sliders — **Important**

**Evidence.**
- PLAN §3.2 item 3 checks challenges "as predicates on simulation state". With sliders, a student can drag until the check turns green. This is the "debug it into existence" behaviour in research/25 §5.2 (Zamprogno 2020).
- PhET's own rule: "sliders for exploring; numeric entry for set tasks" (research/19 B1.3 #3).
- research/19 B4.1 asks for debounced checks, but that only stops passing by luck mid-drag, not passing by search.

**Fix to the plan.** Every challenge must be one of three types:
- **(i) predict-then-set:** the student commits a number or a choice first (numeric entry), then the sim runs;
- **(ii) set-by-entry with a cost:** count attempts, show the optimum only after success (research/19 B4.1), and after 3 failed checks offer the worked example (research/25 §5.3 rule 3);
- **(iii) open exploration** with no pass/fail.

Only (i) and (ii) count as skill evidence for `SkillState`. Add this rule to the `Challenge` kit component spec.

### 6. The six-part lab is too heavy for a phone and does not fit the claimed 5–10 minutes — **Important**

**Evidence.**
- PLAN §3.2 has six sections plus «توقّع» and a worked example. research/28 §4.1 lists seven screen IDs. 3–5 challenges plus 5–10 quiz items plus ≤ 5 paragraphs plus the advanced screen add up to about 30–45 minutes of honest work.
- Yet research/19 B5 #17 and research/28 §4.3 promise «٥–١٠ دقائق» per lab, and short sessions are what the evidence supports (multiple sessions g 0.44 vs a single session 0.08).
- Seven tabs in `LabShell` will not fit a 390 px bar. PhET finds students hesitate past about 3 control groups (research/19 B1.3 #3).
- The current app already puts a 10-row table on the phone results screen. More stacking is the default failure mode.

**Fix to the plan.**
- Replace the tab bar with a **3-step linear flow**:
  1. «جرّب» (sim + predict + first challenge);
  2. «افهم» (الفكرة with the worked example, then the other challenges);
  3. «تحقّق» (3 quiz items).
- «للمتقدمين» and «في الشبكة» become links or bottom sheets, not steps.
- Move the remaining quiz items into `#/practice` (spaced review) instead of the lab.
- Restate the time claim per step ("~5 min each"), not per lab.
- Add to the Phone gate: *one-thumb completion of step 1 at 390 × 844 with the sim and its controls visible together without scrolling.*

### 7. Formulas are hidden in «للمتقدمين», but for exam students the formula *is* the content — **Important**

**Evidence.**
- PLAN §3.2: «الفكرة» is ≤ 5 paragraphs with terms. Formulas, assumptions and limits are in «للمتقدمين», and Temml is loaded lazily "only in the «للمتقدمين» screen (and in the few inline formulas)" (§5).
- FE, the SCE local test and Jahiziyah are calculation MCQs (research/18 A3.2; research/23 §1.2, where 50 % of items are apply/analyse).
- A student who never opens "advanced" never sees P = √3·V_L·I_L·cos φ in the lab that claims «FE 10.A».

**Fix to the plan.** Each «الفكرة» ends with the **1–2 working formulas** of the lab, in display MathML, each with every symbol named once via `<Term>`. «للمتقدمين» keeps derivations, assumptions, exact-vs-approximate comparisons and standard clauses. Load Temml with the «الفكرة» step, not only the advanced one, and re-check the 25 KB kit budget.

### 8. Worked examples and feedback are named but not specified — **Important**

**Evidence.**
- PLAN §3.2 says "procedure labs open with a faded worked example" but does not say which labs are procedure labs.
- research/25 decision 3 makes the per-unit, fault-MVA and TMS/PSM labs procedure labs, which makes `idmt` and `sc` (labs 1 and 2) procedure labs. They therefore must *not* open with a predict-and-fail item (PS-I gives procedural g −0.03).
- The quiz spec does not require showing the **full worked solution after every item**, which every interleaving study gave (research/25 §3.1 caveat 4, §3.3 rule 5).
- Challenge failure "never gives the value", and the plan has no escape hatch after repeated failure. research/25 §5.3 rule 3 says to offer the worked example after 3 failures.
- research/19 B5 #10 (backward fading: hide the last step first) is not in the plan.
- research/25 §3.3 rule 2 (a slip freezes the streak and does not reset it) is not in the plan.

**Fix to the plan.**
- Tag each lab «مفهوم» or «حساب» in §3.1: `power`, `3ph` and the flux part of `tx` are concept; `idmt`, `sc`, `pu` and the regulation/efficiency part of `tx` are procedure.
- Make the quiz rule explicit: **every item shows the full worked solution after the answer**, right or wrong.
- Add the escape hatch: after 3 failed checks, show the worked example.
- Add the backward-fading sequence: the first quiz item shows all steps but the last, the next hides two, and so on.
- Add the slip rule.

### 9. Misconception feedback is weakest exactly in the first two labs, and the plan gives no list — **Important**

**Evidence.**
- PLAN §3.2 item 5 gives two examples ("missing √3, wrong base, …").
- research/28 §5.1 grades the misconception evidence for D2 as M10 [S] and N8 [B], and for D1 as "none graded". research/19 B4.2 lists only one candidate each.
- The labs built first therefore have the least basis for targeted messages, and a lab built on guesses will mostly produce generic "try again" feedback.

**Fix to the plan.**
- Each lab spec (#1) carries at least 5 wrong-answer models, marked as hypotheses [D] where they are not graded. Seed lists from teaching practice:
  - **`idmt`:**
    - grading margin taken at each relay's own fault current, not the maximum *through* fault both see;
    - TMS read as seconds, or "higher TMS = faster";
    - pickup confused with TMS;
    - PSM from primary current when a CT ratio is given;
    - breaker opening time left out of the CTI;
    - the SI constant used for a VI curve;
    - the M = 20 cap ignored.
  - **`sc`:**
    - % impedances added on different bases;
    - source impedance forgotten (infinite bus);
    - V_LL used where V_LN is needed (missing √3);
    - "SLG is always the largest fault" (false here: NER limits it to about 1 kA, `params.ts`);
    - "fault current is the same anywhere on the feeder";
    - load current added to fault current;
    - c = 1.1 vs 1.0 for the max vs min case.
  - **`tx`:**
    - In computed without √3;
    - I_sc = In/Z% read with Z% as a fraction vs a percentage;
    - N6 (flux rises with load);
    - the sign convention for regulation.
  - **`3ph`:**
    - delta phase current = line current;
    - neutral current = arithmetic sum of magnitudes.
  - **`power`:** M1–M3, plus kVAr computed from the *new* PF only.
- Wrong-answer matching must also cover **categorical** items (predict choices), not only numerics.
- Keep research/25 decision 20 (local `miss` counts) and add an owner task: review the counts after release.

### 10. The mastery and spaced-review model is over-built for v1, has an unreachable state, and will lose data on iPhones — **Important**

**Evidence.**
- PLAN §5 makes "Mastered = Proficient + 2 spaced reviews (+2/+7/+21/+60 d) + 1 game-context transfer item".
- research/28 §4.4 lists transfer sources only for `idmt.*`, `sc.path`, `tx.in` and `idmt.highset`. **`power.*` and `3ph.*` skills have no game transfer item**, so a student, who is exactly the audience of those labs, can never reach Mastered.
- The intervals are a design guess for procedures (research/25 remaining unknown 5).
- There are no push reminders (offline web, no account), so a +21 or +60-day review is seen only if the learner happens to open the app.
- Safari deletes script-written storage for non-installed sites after about 7 days without interaction, and iPhones are common in KSA. `navigator.storage.persist()` is in research/28 §4.4 step 6 but is not in PLAN §5, and it does not prevent this on iOS Safari for a site that is not installed.
- With 10 labs × 3–5 skills, 4 levels, 5 boxes and a transfer flag, there is a lot of state to migrate and test, on top of a v1→v2 migration of 13 legacy key families (AUDIT §5).

**Fix to the plan.**
- **v1 ships:** Familiar → Proficient (3 in a row, slip rule) and **one due-review queue** with the four fixed intervals, interleaved, 5–8 items (research/25 decision 8).
- **Mastered (and the transfer flag) is deferred** to v2, after real `miss` data. If it is kept, add lab-side transfer items: a «في الشبكة» question set in the game's district, such as "the SCADA I reading at R2 is 180 A; what is P?". That makes it reachable for `power` and `3ph`.
- Show the honest storage note next to the transfer code: «تقدمك محفوظ على هذا الجهاز فقط». Prompt install (PWA/APK) after the first completed lab.
- Keep `skills` in the schema so v2 needs no migration.

### 11. Terminology and conventions: the plan fixes the labs but leaves the game breaking the same rules, and has no term list — **Important**

**Evidence.**
- The game's own Arabic strings break the research/23 §4.2 rules the labs will follow:
  - the app's tagline is «لعبة واقعية لتشغيل شبكات التوزيع 13.8 ك.ف» (`ar.ts:6`; 6 uses of «ك.ف» in `ar.ts`);
  - units are Arabic words or abbreviations: «أمبير» (`ar.ts:132,135`), «(أ)», «(ث)», «م.ث» in grading (`ar.ts:145-160`), and «٪»;
  - `t()` converts *every* template digit, quantities included, to Arabic-Indic when `gs.digits = 'arab'` (`i18n.ts:38`). That contradicts §5's "`-u-nu-latn` explicit" for quantities and research/23's "toggle prose-only".
- PLAN only moves the 15 inline glossary rows (`Pages.tsx:117-133`).
- The result is one app with two number styles: a player with digits = arab sees ١٣٫٨ in the game and 13.8 in the lab.
- PLAN has no **term decision list**. Choices that must be made once and used everywhere include:
  - phase: طور (used 7× in `ar.ts`) vs فاز;
  - relay: مرحّل vs ريليه;
  - short circuit: قصر vs دائرة قصر vs تيار القصر;
  - power factor: معامل القدرة vs عامل القدرة;
  - per-unit: نظام الوحدة النسبية vs القيمة النسبية;
  - pickup: تيار الالتقاط (`ar.ts:145`) vs تيار الضبط;
  - TMS (مضاعف ضبط الزمن?).
- Some current choices are calques no Saudi engineer says. «مرحّل زمن عكسي محدد أدنى» for IDMT (`Pages.tsx:132`) is one; practitioners say "IDMT".
- The §8 Arabic gate ("no English except `<Term>`/symbols") conflicts with how the game already writes (RMU, NOP, SCADA, RTU inside Arabic, `ar.ts:290,306,315`) and with how Saudi engineers talk. It also conflicts with the exams, which are **in English** (research/23 §1.3, decision 2).

**Fix to the plan.**
- Add a **terms decision table** to `src/content/glossary.ts` *before* the first lab. Every term gets an Arabic choice, an English term, the accepted acronym and a justification (a Saudi source where one exists, research/23 §4.1).
- Review the table with the owner and 2–3 Saudi engineers or students (the research/28 §6 hallway test).
- Make the Arabic gate: "the term table is used consistently; standard acronyms (RMU, IDMT, TMS, CT, NER, FPI, SCADA) are allowed in Arabic text".
- In the platform round, apply research/23 §4.2 to **all** of `ar.ts`:
  - kV, A, s and ms in readouts;
  - the tagline written with kV;
  - the digits toggle limited to prose ordinals, so quantities are always Western.

### 12. Exam badges: honest on paper, but the format and language do not match the exams, and the plan is silent on both — **Important**

**Evidence.**
- research/28 §4.3's badge table is careful: tap shows document, date and label, SCE is marked «غير مؤكَّد», and protection, SC and pu are labelled «تطبيقي».
- PLAN §3.2 adopts it by reference but drops the "badge opens a source sheet" rule.
- The bigger issues are format and language:
  - all three exams are **English-language multiple choice** (research/23 §1.3; R2S-08), while the labs use Arabic numeric entry;
  - a badge «FE 10.A» on a lab whose items never use the English stem vocabulary, nor the MCQ distractor format, implies a readiness it does not build;
  - the NCEES spec cited is "effective July 2020" (LRN-46); its currency in 2026 was not re-checked;
  - PLAN §3.4 rules out "presenting the app as official exam prep", yet the student start mode and the «للاختبار» filter will read as exam prep.

**Fix to the plan.**
- Badge wording is «مرتبط بـ FE 10.A», never «يغطي».
- Tapping a badge opens the source sheet: document, version and date, and the label [V] or [S].
- Re-check the NCEES E&C spec date before release.
- Every quiz item has an **English-stem view** (one tap), and each core lab has at least 2 MCQ items with misconception-built distractors, in the exam's format.
- Put one honest line in the «للاختبار» filter: «ليس إعدادًا رسميًا للاختبار؛ يغطي الفهم لا شكل الأسئلة كله».

### 13. Labs do not start from the player's own network, which weakens the "same numbers" promise — **Important**

**Evidence.**
- PLAN §1 promises "a number in the game is the same number in the lab", but only the «لماذا؟» payload carries game values.
- §3.1 describes generic presets ("SEC/Tier-2 presets", "grid S″k").
- The game's district is fixed and sourced: S″k 450 MVA, R/X 0.07, NER 1000 A, 3×300 Al cable, and 500/1000/1500 kVA Dyn11 units (`params.ts`; research/28 G2, G11).
- research/28 §4.2 already has a hand-checked fixture: 3PH at 2 km gives ≈ 11.4 kA, M capped at 20, and ≈ 0.29 s.

**Fix to the plan.** The **default state of every core lab is the game's district** («شبكتك»), with a visible «من غرفة التحكم» tag. The first worked example of `sc` and `idmt` is the research/28 §4.2 case. Generic or textbook presets come second.

### 14. Existing players: no plan for what they see after the update, or how they find the labs — **Important**

**Evidence.**
- PLAN §2 has a first-run question «من أين تبدأ؟». Existing players are not on first run, and the plan does not say whether they get the question, which mode they default to, or what changes on their home screen.
- Today the home hero is "continue lesson N" or "Daily" (`Pages.tsx:33-35`), and the Hub inbox has no lab items (`Hub.tsx:19-34`).
- A new fourth tab alone is weak discovery: research/28 P2 says "do not make the learner find a tab".

**Fix to the plan.**
- After migration, infer the mode: `career.done` with all lessons gives 'engineer'; certificates give 'engineer'; otherwise ask once.
- Show the question as a dismissible card, not a modal.
- Put a one-time next-step card «جديد: المختبر» in the hero slot that opens the lab explaining **the player's last shift** (built from their last results: `idmt` with their trip numbers).
- On the next results screen, the «لماذا؟» inline panel (#4) is the main discovery path.
- Add an e2e test: an existing `TY1` profile lands on home and sees exactly one lab entry point in the hero and one in the inbox.

### 15. The `sc` lab is overloaded for a 5–10-minute lab — **Important**

**Evidence.** PLAN §3.1 puts all of this in one lab:
- MV and LV faults;
- 3PH and SLG;
- the Dyn11 transformer with KT;
- max/min S″k;
- κ, ip and Ith at 60 Hz;
- the c-factor toggle;
- a per-unit screen.

That is a semester topic. research/19 B1.1 ("start simple, then add messiness") and B1.2 (screens that relax constraints) call for staging it.

**Fix to the plan.** Stage it as three screens:
- **(1)** 3PH on the game feeder, fault current vs distance (one slider). Objective: source plus cable impedance sets I″k.
- **(2)** SLG vs 3PH with the NER (one toggle). Objective: earthing sets the earth-fault current; the earth-only FPI connection.
- **(3)** Through the transformer to LV, with per-unit as the tool.

κ, ip, Ith, KT and the c-factor go to «للمتقدمين». Max/min appears only where `idmt` grading needs it.

### 16. No learner ever tries a lab before release, and the Arabic review is done by agents — **Important**

**Evidence.**
- PLAN §7–§9: every review is by an agent team, and no gate involves a learner.
- PhET's design rules come from 600+ think-aloud interviews (research/19 B1). research/28 §6 item 1 (a 5-person label test) is still open. research/19 B5 #13 says feedback text must be "written by an engineer, not machine-translated".
- No power-specific evidence exists that any of this works (research/25 Q4), so the plan cannot claim it teaches without some test.

**Fix to the plan.**
- Add an owner task and a soft gate for the first lab only: 3–5 Saudi EE students or new engineers do the lab think-aloud, either in person or by screen recording, using research/19 B1's method.
- Record the observed misconceptions and the points where they got stuck. Fix before building lab 2.
- The owner, a native-speaking engineer, signs off the terms table (#11) and one lab's feedback strings.
- List this in §11 as an owner task if it cannot be done in the build.

### 17. The 4-part debrief after every shift is too long for routine use — **Minor**

**Evidence.**
- PLAN §3.3 asks for a structured debrief on every shift (timeline → decision → principle → next time).
- The non-facilitated debrief effect is weak (research/25 §2.4: d 0.25, k = 2).
- Daily players will see it every day.

**Fix to the plan.**
- Show it in full only when stars were lost or a «لماذا؟» kind fired. Otherwise show a one-line «القرار الأهم».
- Merge it with #4.

### 18. "Nothing is ever locked" is not yet true in the UI the plan keeps — **Minor**

**Evidence.**
- Certificates render a lock icon (`Hub.tsx:43`).
- Codex cards are locked «تُفتح عندما تقابلها في مهمة» (`Codex.tsx:38`, `ar.ts:306`).
- Two hard gates exist (`Hub.tsx:27`, `Hub.tsx:33`).
- PLAN §2 promises no locks but lists none of these as changes. research/28 §4.4–§4.5 has the fixes: OR-routes, «اعرض على أي حال».

**Fix to the plan.**
- List these four changes in the platform round.
- Change the certificate icon from a lock to an empty circle.

### 19. Teachers are the strongest lever, and the plan ignores them — **Minor**

**Evidence.**
- Teacher scaffolding has the largest effect (g 0.58, research/19 B2.1), and games work better with supplementary instruction (d 0.41 vs 0.20).
- Saudi students learn in courses. `#/lab/<id>?p=` links already allow shareable presets.

**Fix to the plan.** A short «للمدرّس» sheet per lab containing 2–3 discussion questions and copyable preset links (for example, "the same feeder with a solidly earthed source"). It needs no accounts and no server.

### 20. English lab content is implied but not planned — **Minor**

**Evidence.**
- §8 requires Lighthouse in Arabic *and* English, which implies an English lab UI.
- About 42 % of SCE members are not Arabic speakers (research/18 A4).
- Nothing says who writes the English lab text or whether it is full parity.

**Fix to the plan.** State it: full EN parity for UI and quiz stems; English «الفكرة» written from the Arabic master by the same author; the English review is part of the Arabic/Pedagogy gate.

---

## What would make it feel like two apps glued together (summary of #2, #11, #13, #14, #18)

1. The labs arrive as a tab with no links for three rounds (#2).
2. The labs use Western digits, kV and A while the game says ١٣٫٨ ك.ف, أمبير and ث (#11).
3. The labs open on textbook presets instead of «شبكتك» (#13).
4. Lab XP, skills and certificates do not show on the control-room screen (#2).
5. Existing players get no bridge from their last shift (#14).
6. The codex stays a locked collectible while the labs are open reference (#18).

Each of these is cheap compared with a lab. Together they decide whether this is one product.

## Verdict

**Not ready to build as written. Approve the architecture, revise the learning plan.**

The engine design (§4), the payload integrity rule (§6) and the gates (§8) are sound, and research/28 already contains most of the missing integration design. The plan needs four changes before round 1:
- per-lab content specs with objectives and a pedagogy gate (#1);
- links and integration inside each lab's definition of done and in the platform round (#2);
- a learner order separate from build order, with `3ph` before `tx` and an AC/phasor opening screen that makes the core exam-complete (#3);
- the «لماذا؟» flow aimed at real failures and answered inline (#4).

It should also cut v1 scope where research does not support the cost:
- defer Mastered (#10);
- move the `sc` and `idmt` breadth to «للمتقدمين» (#1, #15);
- use a 3-step lab flow (#6).

With those changes, a student or new engineer is likely to learn from the labs. Without them, the likely result is five accurate calculators in a fourth tab.
