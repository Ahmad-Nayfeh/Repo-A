# 25 — Round 2 pedagogy: misconception evidence, the game→lab "why?" link, practice scheduling, simulator evidence, checkers, Arabic accessibility

Scope: this round settles the open questions left by `19-pedagogy.md` (PED-xx) and `18-learners-gap.md` (LRN-xx). It does not repeat their findings. It cites them only where a new result changes or sharpens them. Source IDs here are R2P-xx (table at the end).

Labels: **[V]** = I read the primary text (full PDF or the relevant section). **[V-sec]** = I read a secondary source that reports the primary. **[S]** = snippet-only (search result, abstract fragment, or a page that refused the fetch). **[D]** = our design inference, not a finding.

---

## Q1. Power-engineering misconceptions: what evidence actually exists

### 1.1 Bottom line

- **No validated concept inventory exists for power-engineering topics.** That covers AC power, reactive power, power factor, three-phase, per-unit, symmetrical components, protection and transformers, as far as these searches could find. The Foundation Coalition's concept-inventory programme (FIE 2003) covered electromagnetics, signals and systems, circuits, thermodynamics, strength of materials, fluids, materials, dynamics, statistics, chemistry, computer engineering, electronics and heat transfer. It had no power or machines inventory (R2P-30) [V].
- The nearest instruments are the **Electromagnetics Concept Inventory**, which Rowe & Smaill planned to extend to "magnetic circuits, single-phase transformers and induction machines" (R2P-22) [V], and **circuits inventories** (DIRECT, reDIRECT, a 20-item instructor/student instrument; R2P-31, R2P-32) [V, header and abstract only]. Neither covers three-phase, per-unit or protection.
- Repeated searches for a "power systems / electric power / machines / energy conversion concept inventory" found nothing beyond these. The same holds for misconception studies of per-unit, symmetrical components or relay coordination. What exists for those topics is **instructor reports of difficulty**, not measured student misconceptions (R2P-25, R2P-28) [V].
- So the labs' feedback has to rest on three kinds of evidence, ranked by strength. Grade **A** is measured student responses, for example LRN-01 (Gazi) and R2P-21 (Smaill & Rowe). Grade **B** is instructor or course reports. Grade **C** is textbook and conceptual analyses. The table below keeps those grades visible.

### 1.2 Misconception table for lab feedback (new items only; M1–M10 in `18-learners-gap.md` A1.2 still stand)

| # | Misconception / difficulty | Evidence (grade) | Source | Lab that can target it [D] |
|---|---|---|---|---|
| N1 | **Induced voltage follows the flux, not the rate of change of flux.** Students given a flux-vs-time graph pick an EMF graph that copies the flux shape. | **A.** Year-2 EE pretest (Auckland): 47% answered the flux question correctly, but only 25% the induced-voltage question; 29% "equat[ed] flux with induced voltage". Of students correct on the first question, only 29% were correct on the second. Upper-secondary groups in Turkey and England showed the same pattern. | R2P-21 [V] | Transformer lab: plot φ(t) and e(t) together. Apply a DC step to the primary to show the EMF only at the transition, and connect this to why a transformer cannot run on DC and to inrush. |
| N2 | **Direction of cause = direction of effect** (induced EMF direction reversed; field direction taken as force direction). | **A.** Only 28% correct on an induced-EMF direction item in the year-1 pretest; 29% reversed it. In the year-1 test, 29% equated field direction with force direction. | R2P-21 [V] | Transformer polarity / dot convention and CT polarity: make the player predict secondary polarity before showing it. |
| N3 | **Electricity is "a substance that can be used up"**, and the water-flow analogy persists from first year to senior year. Senior misconceptions are "disguised by well-developed technical vocabulary". | **A.** n = 20 novices, 22 seniors (EET). Seniors had *more* confusion than novices on charge and field. | R2P-24 [V] | Underlies M1 ("reactive power is consumed") and "the load uses up current". In the reactive-power lab, show the *energy* integral, not just "power". Since vocabulary hides misconceptions, use *prediction* items, not definition items, for practising engineers. |
| N4 | **Reactive power is "troublesome knowledge"** (a threshold concept). | **C.** Listed by Land as the engineering example of a threshold concept. Expert opinion, no data. | R2P-27 [V] | Treat the reactive-power lab as gatekeeper content: more variants and a delayed retest (Q3). |
| N5 | **"Three-phase reactive power" has no direct time-domain meaning**: Q₃φ does not appear in balanced three-phase instantaneous power, which is constant. Elgerd: Q₃φ "makes as [little sense as]" a three-phase current; it exists for "formula symmetry". | **C.** Conceptual analysis in an ASEE education paper. | R2P-26 [V] | Pairs with M7 (`18`). Plot p_a, p_b, p_c and their sum: the sum is flat, while each phase still carries its own oscillating Q term. Teach Q₃φ as a bookkeeping sum of per-phase Q, which answers the "where did Q go?" question. |
| N6 | **Transformer textbook errors** that students then learn: primary and secondary voltages "have a different sign"; "the higher the load current, the easier a transformer goes into saturation"; "the higher the number of turns at the primary coil, the larger the magnetic flux"; the core "stores energy". | **C.** Textbook analysis (German), not student data. | R2P-23 [V, abstract] | Transformer lab challenge: hold V₁ fixed, raise the load current, and show that the core flux stays about constant (V ≈ 4.44 f N Φ). Raise N₁ and show that the flux *falls*. These two counter-intuitive results make good «توقّع» predict-then-reveal items. |
| N7 | **Symmetrical components are "the first, and most difficult obstacle"** in protection courses. Students lack linear algebra; the instructor's fix is *graphical* decomposition (draw the three sequence sets, add them per phase). | **B.** Instructor report, n = 8 (one cohort). | R2P-25 [V] | Sequence-component lab: drag unbalanced phasors and watch the sequence sets update, with phasor addition shown graphically. Defer the matrix form to «للمتقدمين». |
| N8 | **Protection becomes "prescriptive"**: without the concepts, relay testing reduces to "the specific steps outlined by the relay manufacturer". Knowing "output X was set when input Y reached a certain level is not sufficient". | **B.** Same instructor report. | R2P-25 [V] | Coordination challenges must ask *why* (which fault, which margin), not only "set TMS = x". See Q5. |
| N9 | **AC is forced into a DC mental framework**, and voltage and current are treated "as the same concept". | **B/C.** Position paper drawing on earlier literature. | R2P-28 [V] | The phasor lab should open by contrasting a DC case with an AC case at the same RMS value. |
| N10 | **Phase relationships between AC signals** are a reported difficulty in first-year DC/AC courses (TU Hamburg). | **A** (reported), but findings not read. | R2P-33 [S] | Confirms M4 in `18`. |
| N11 | **"The sinusoidal waveform is a spatial property of voltage and current in a wire."** | **A** (reported in a project summary citing Holton/Verma/Biswas 2008); the PDF text was unextractable. | R2P-29 [S] | The waveform lab should label the horizontal axis as *time at one point*, and never draw a sine *along* a conductor. |
| N12 | **Per-unit base errors**: S_base is three-phase and V_base is line-to-line, so I_base and Z_base need the √3 handled. V_base changes at each transformer. | **B.** Course notes only (Utah ECE 3600), not a study. | R2P-56 [S] | The per-unit lab checker should detect the specific wrong-√3 answers (Q5 §5.3). |

**What this does to `18`'s M-list:** M6 (line/phase, √3) and M9 (per-unit) still have no grade-A evidence. M1, M2 and M8 keep their grade-A support from LRN-01. N1–N3 are the strongest *new* items, and they come from electromagnetics, not power-systems courses.

### 1.3 How feedback should use this table [D]

- **Wrong-answer matching** (the STACK pattern, PED-40). Compute the answer each misconception would produce, for example:
  - N1: the EMF waveform drawn with the flux's shape;
  - N6: flux rising with load current;
  - M6/N12: ×√3 or ÷√3 applied in the wrong place.

  When the learner's answer matches one, give that misconception's targeted message.
- **Tag every challenge** with the N/M codes it tests. That enables the "nudge" feedback in §5.4 and the review scheduling in §3.
- For the grade-B/C items, treat feedback text as a hypothesis. Log anonymised local counts of each matched wrong answer (no network), so a future version can check whether the predicted errors actually occur.

---

## Q2. Just-in-time explanation launched from game failure vs separate lessons

### 2.1 What instructional support in games does (Wouters & van Oostendorp 2013, full text read)

29 studies, 107 pairwise comparisons, games *with* vs *without* added support (R2P-01 [V]; German summary R2P-02 [V-sec]):

| Support type | d | k | Notes |
|---|---|---|---|
| **Overall** | 0.34 | 107 | |
| Outcome = **skills** (transfer) | **0.62** | 32 | Larger than for knowledge (0.33) or in-game performance (0.19). |
| Supports *selection* of relevant information | 0.46 | 51 | vs organisation/integration 0.16 (significant difference). |
| **Feedback** ("whether and/or why an answer is correct") | **0.49** | 4 | All comparisons in biology, all with college students (confounded). |
| **Modeling** (showing how to solve; includes worked examples) | **0.46** | 10 | All with students. |
| **Reflection** (self-explanation, prompts to think about answers) | **0.29** | 15 | The only organisation-type support that worked well. |
| Modality (spoken explanation) | 1.24 | 10 | Biology only. |
| Personalization | 1.06 | 4 | |
| Advice | 0.13 (n.s.) | 16 | Generic hints did not help. |
| Narrative | 0.11 (n.s.) | 7 | |
| Collaboration | 0.14 | 14 | |
| Schematic visuals | 0.45 | 66 | vs cartoon 0.18, (photo)realistic 0.01 (n.s.). |
| Peer-reviewed journals | 0.44 | 76 | vs proceedings 0.08, unpublished 0.14: publication bias. |
| Pre–post designs | 0.16 | 59 | vs post-test only 0.56: stricter designs show smaller effects. |

**The single most relevant row for Tayyar** is in R2P-01's Table 4. Lang & O'Neil (2008) compared a **just-in-time worked example** in a problem-solving game (skills outcome, d = 0.56) with a worked example not given just-in-time (d = 0.06), both against a no-example control (R2P-07 [V-sec]). This is one unpublished AERA paper, so it is suggestive only. It is the only direct "just-in-time vs not" contrast these searches found.

Wouters & van Oostendorp also cite Leutner (1993): without support, players "learned how to play the game, but only acquired limited domain-specific knowledge"; players with support learned the domain (R2P-01 [V]). That is the argument for the game→lab link in one sentence.

### 2.2 Mayer's value-added studies (electricity games specifically)

- **Fiorella & Mayer 2012, Circuit Game (electric circuits)** [V] (R2P-04):
  - Exp. 1: students prompted during Levels 1–9 to attend to the relevant features, and given a printed list of the eight underlying principles to relate to their actions, did better on the embedded transfer level. Transfer **d = 0.77**; perceived difficulty was lower. Self-reported understanding: d = 1.84.
  - Exp. 2: students had to *fill in* the principles themselves. This helped transfer **only for those who filled them in correctly** (d = 0.53).
  - [D] → Give the principle; ask the player to *apply* it. Do not make them discover the principle unaided at the moment of failure.
- **Pilegard & Mayer (eScholarship manuscript), *Cache 17*, an adventure game where players build wet-cell batteries/electromechanical devices** [V] (R2P-03):
  - Exp. 1: pre-game plus in-game worksheets beat the control: explanation d = 0.92, comprehension d = 0.67, transfer d = 0.74.
  - Exp. 2: **the in-game worksheet alone** beat the control (explanation d = 0.59, transfer d = 0.67), while **the pre-game worksheet alone did not beat the control on any measure**.
  - [D] → Prompts tied to the moment of play work; a separate lesson read *before* playing did not.
- **Johnson & Mayer 2010** (self-explanation in the Circuit Game) [S/V-sec] (R2P-05):
  - R2P-01's Table 4 codes three of its comparisons as "reflection": Exp. 1 d = 1.10; Exp. 2 d = 0.65 and 0.07.
  - Secondary sources report that **choosing an explanation from a menu** beat open-ended self-explanation on transfer. I could not verify which Exp. 2 row is which condition.
- **Mayer & Johnson 2010** (Circuit Game, explanative feedback and reflection): a garbled abstract fragment gives d = 0.68 for explanative feedback (R2P-06) [S].
- **Mayer 2014 / 2019 synthesis** [S] (R2P-08):
  - Five "promising" value-added features: modality, personalization, pretraining, coaching (in-game advice and feedback) and self-explanation.
  - "Promising" means at least +0.4 SD on average across at least five experiments.
  - A secondary review gives personalization d ≈ 1.54, pretraining ≈ 0.75 and coaching ≈ 0.68. Not verified.
  - Narrative themes showed no learning benefit (also in R2P-03's introduction [V]).

### 2.3 Productive failure: the fidelity moderator, and the procedural caveat (Sinha & Kapur 2021, full text read)

R2P-10 [V] (this supersedes PED-17/18's snippet-level summary):

- 53 studies, 166 comparisons. Problem solving then instruction (PS-I) beat instruction then problem solving (I-PS) on **conceptual knowledge and transfer**: g = 0.36 [0.20, 0.51]. Corrected for publication bias, the estimate is g = 0.87.
- **Procedural knowledge: g = −0.03 (n.s.), n = 51 comparisons.** Failing first does *not* help calculation procedures.
- Fidelity criteria (Table 3) that mattered:
  - **Instruction building on student solutions:** g = 0.56 with it vs 0.20 without (significant).
  - Evidence of multiple solution attempts: 0.47 vs 0.16 (marginal).
  - Group work: 0.49 vs 0.19 (significant).
  - Dialogue-dominant instruction phase: 0.55 vs monologue 0.24 (marginal).
  - Affective draw of the problem: 0.44 vs 0.19 (n.s.).
- Age: 2nd–5th graders favoured I-PS (g = −0.09). Undergraduates g = 0.28; "Others" (postgraduates and professionals) g = 1.03.
- Domain-general skills also favoured I-PS.

**Plass, Homer & Kinzer 2015** frame games around cognitive, motivational, affective and sociocultural foundations. A secondary summary says games allow "graceful failure" and that scaffolding should be added, changed or faded through dynamic evaluation (R2P-09) [S; the full text failed to download]. Read it as support for low-stakes failure in the game, not as evidence about its size.

### 2.4 Debriefing

- **Tannenbaum & Cerasoli 2013** (46 samples, N = 2,136) (R2P-11) [V]:
  - Debriefs improved performance by d = 0.67 (≈25%). Simulated settings d = 0.70; real settings 0.56. Teams and individuals were similar.
  - **Facilitated debriefs d = 0.75 vs non-facilitated d = 0.25.** The non-facilitated figure rests on only k = 2.
  - **Alignment mattered.** When an individual debrief focused on individual performance, d = 0.71; when it focused on team improvement, 0.39.
  - Structure: high 0.69, medium 0.54, inconclusive. Multimedia aids made no difference (0.66 vs 0.62).
- **Kriz 2010** gives debriefing phases and methods from a systemic-constructivist view. Only the bibliographic record was read, so the phase names are not verified (R2P-12) [S].
- **Chernikova et al. 2020** (simulation-based learning in higher education, 145 studies) (R2P-13) [V]:
  - Overall g = 0.85.
  - Scaffolding: examples only 0.66; **prompts only 0.44 (n.s.)**; examples + reflection 0.95; prompts + reflection 0.10 (n.s.).
  - In familiar contexts (high prior knowledge), reflection phases g = 0.74 and examples 0.85. In unfamiliar contexts, examples g = 0.72 and reflection 0.49.
  - The authors conclude that low-prior-knowledge learners do better with examples, and high-prior-knowledge learners benefit more from reflection.

### 2.5 Concrete design for the "why?" button (game fault → lab)

These are [D], each tied to the evidence above.

1. **Trigger at the failure moment, not before the shift.** The in-game support worked and pre-game material alone did not (R2P-03). The only just-in-time contrast found favoured just-in-time (R2P-07). So offer «لماذا؟» on the failure screen itself: wrong breaker opened, relay did not trip, overload trip, and similar.
2. **Open the lab pre-loaded with the player's own case.** Use the same feeder, the same fault location and the player's actual settings and numbers. This puts the "instruction builds on student solutions" criterion (g 0.56 vs 0.20, R2P-10) into the product. Show the player's choice beside the correct one; do not show a generic example.
3. **Lead with selection-type support.** Highlight the one quantity that decided the outcome (for example "fault current at relay R2 = 4.1 kA; R1 operated first by 0.12 s") and give a 3–5-step worked example of the correct reasoning. Modeling (d 0.46) and feedback (0.49) beat generic advice (0.13, n.s.) (R2P-01). Low-prior-knowledge learners need examples (R2P-13).
4. **Then one self-explanation item, menu-based.** Ask "Which principle explains this?" with 3–4 options built from the misconception table (§1.2). Selection-style self-explanation is the format with Circuit Game support (R2P-05 [S], R2P-04 [V]). Prompts without examples did not help (R2P-13).
5. **Give the principle, ask for application.** Show the rule (e.g. "grading margin = t_upstream − t_downstream at the maximum fault current seen by both") and ask the player to apply it to their case. Do not ask them to induce the rule (R2P-04 Exp. 2).
6. **Keep it short and return to the game.** The "why?" flow should be one explanation, one worked example, one menu question and one retry, ending with a "back to the shift" button with the same fault replayed. The skills/transfer outcome benefits most (d 0.62, R2P-01), and the retry is that transfer.
7. **Failure-first is for concepts only.** For *calculation procedures* (per-unit conversion, fault MVA, PSM/TMS arithmetic), PS-I gives nothing (g −0.03). Those labs should open with a worked example and fade it (PED-16), not with a challenge to fail at.
8. **No narrative in explanations.** Narrative support gave d 0.11 (n.s.) and seductive story content hurt in *Cache 17* (R2P-01, R2P-03). The game's story stays in the game; the lab explanation is schematic (schematic visuals 0.45 vs realistic 0.01).
9. **End-of-shift debrief with a fixed structure.** Without a human facilitator, the evidence predicts a weak effect (non-facilitated d 0.25, k = 2, R2P-11). Substitute structure: (a) what happened, a timeline of the player's own actions; (b) one key decision with its consequence; (c) the principle; (d) one "next time" choice. Align the debrief with what the player will be scored on next (R2P-11 alignment finding).
10. **Fade the button with expertise.** Learners in familiar contexts benefit more from reflection than from examples (R2P-13; expertise reversal, PED-15). When a skill is at "mastered" (§3), the "why?" flow should skip the worked example and go straight to the self-explanation question.

---

## Q3. Spacing, interleaving and mastery for procedural calculation skills

### 3.1 Interleaving and spacing for maths procedures

- **Rohrer, Dedrick, Hartwig & Cheung (J. Ed. Psych., online 2019, print 2020)** (R2P-14) [V]:
  - Preregistered cluster RCT, 54 Grade-7 classes, 4 months of interleaved vs blocked assignments, then the same interleaved review for both groups.
  - Unannounced test **one month later: 61% vs 38%, d = 0.83.** A positive effect was found for each of the 15 teachers.
  - **Mechanism:** interleaving forces students to *choose* a strategy, not only execute it. It also guarantees spacing and retrieval.
  - **The authors' four caveats, all relevant to Tayyar:**
    1. Interleaving takes more time per problem.
    2. The benefit may be smaller at short test delays.
    3. Some initial blocked practice is probably needed for a new skill.
    4. **Interleaving may work only with corrective feedback.** Every interleaving study gave solutions.
- **Rohrer & Hartwig 2023** (APA Div. 2 chapter) (R2P-15) [V]:
  - In "nearly every study cited", the best performers had **at least two-thirds of practice problems spaced or interleaved**. There is "no magic proportion"; weaker students may need more blocked practice first.
  - Show the solution to every practice problem soon after the attempt.
  - Consecutive interleaved problems can be **superficially similar but fundamentally different** (Law of Sines vs Law of Cosines).
  - Example: in Lyle et al. 2020, a pre-calculus course spread practice over **three sessions one week apart**, and students scored higher on the final exam and on a test four weeks later.
- **Spacing gap.** Cepeda et al. 2008 (n > 1,350; verbal facts): the best gap is "about 20% of the test delay for delays of a few weeks, falling to about 5% when delay was one year" (R2P-16) [V, author page]. These are facts, not procedures. Spacing does have maths support (Rohrer & Taylor 2006/2007, Lyle 2020, cited in R2P-15), but no source gives procedure-specific optimal intervals.

### 3.2 Mastery thresholds

- **N consecutive correct (N-CCR)** (Kelly, Wang, Thompson & Heffernan, EDM 2015, ASSISTments) (R2P-17) [V]:
  - After 3 consecutive correct, **80%** of students got both the next two items right.
  - Three in a row was "adequate" for next-problem correctness, and N-CCR was *more accurate than knowledge tracing* at a 0.95 threshold.
  - For a **transfer question** (small RCT, ≈37 students), **5-CCR** classified mastery better than 3-CCR. With 3-CCR, 43% met the threshold but failed transfer.
  - Of students reaching 5-CCR, 90% did so without an error.
- **Bayesian knowledge tracing:**
  - Four parameters: initial knowledge, learning rate, guess and slip (Corbett & Anderson 1995, R2P-20 [S]).
  - The usual mastery threshold is P(L) ≥ 0.95. Zhang et al. (EDM 2025, R2P-18) [V] constrained guess and slip to 0.01–0.3. They found 0.95 "remains relevant", while **0.98 gave additional benefits** for the next lesson.
  - They also note that N-CCR "cannot account for … slips": one typo forces extra practice.
- **Khan Academy:** levels Attempted → Familiar → Proficient → Mastered. Per the help centre snippet, Proficient needs all questions on the skill correct in an exercise/quiz/test, and Mastered needs all correct again on a unit test or course challenge. Skills can level *down* (R2P-19) [S; 403 on fetch]. PED-30 already noted the up/down levels; these promotion rules are new but unverified.

### 3.3 A simple offline rule for Tayyar [D]

Per skill (for example "per-unit base conversion", "TMS for a given operating time", "√3 line↔phase"), each skill tagged to N/M codes:

1. **Learning phase (blocked).**
   - The first 2 items after the lab explanation are the same skill, with a faded worked example.
   - Reason: blocked practice is needed at first (R2P-14 caveat 3); calculation procedures do not benefit from failure-first (R2P-10).
2. **Proficient = 3 consecutive correct** on randomized variants, with no hint used (R2P-17).
   - A wrong answer that matches a known misconception resets the streak and queues the targeted explanation.
   - A wrong answer that is within the tolerance band of a slip (sign, unit prefix) counts as **half**: it does not reset the streak but does not add to it. This answers the slip critique in R2P-18.
3. **Mastered = proficient + correct on 2 spaced, interleaved reviews**, plus 1 transfer item (a game-context question).
   - This approximates the 5-CCR transfer result (R2P-17) and the "mastered needs a test" pattern (R2P-19).
4. **Review schedule** (local clock, no account). After proficiency, review at **+2 days, +7 days, +21 days, then +60 days**.
   - Reasoning: about 20–30% of the next interval for retention over weeks (R2P-16), and Lyle et al.'s weekly spacing (R2P-15).
   - A correct review advances one step; a wrong review moves back one step, and the skill drops from Mastered to Proficient.
   - This is the Leitner logic of PED-23, with intervals fixed rather than learned.
5. **Review sessions are interleaved.**
   - At least two-thirds of items come from different skills (R2P-15), and **pairs are superficially similar but need different strategies**: line vs phase current; kVA vs kW sizing; star vs delta; definite-time vs IDMT; transformer % impedance vs per-unit on a new base.
   - Every item shows the full worked solution after the answer (R2P-14 caveat 4).
6. **Show the time cost honestly.** Interleaved items take longer (R2P-14 caveat 1). Review sessions should be short: 5–8 items, about 5–10 minutes.

---

## Q4. Do power-system / protection / operator training simulators work? Controlled evidence

- **Dispatcher training simulators (DTS):** the literature found is **experience reports and evaluation-tool designs, not controlled trials.**
  - Vadari et al. (ESCA / Virginia Power): a scenario-evaluation tool that shifts evaluation "from the evaluation of the trainee to the evaluation of training scenarios". It reports no learning-outcome comparison (R2P-34) [V].
  - New York Power Pool "experiences using the DTS" is a case study (R2P-35) [S].
  - A 2025/26 MDPI paper ("intelligent simulation training system", 24 licensed Guangxi dispatchers) reports a pilot deployment without a randomized control group (R2P-36) [S].
- **Utility VR training:** an IEEE Access 2025 study of live-line maintenance training had 124 participants in 4 groups. VR followed by traditional training gave the highest retention and skill. The snippet does not say whether assignment was randomized (R2P-37) [S].
- **Protection courses:** Shahnia et al. (IEEE Trans. Educ. 2015) used PSCAD/ETAP relay-coordination activities. They evaluated them by satisfaction, comments and scores, with no control (R2P-38) [S]. Wrate's relay course (R2P-25) [V] reports objective attainment for 8 students and no comparison.
- **Power-grid games:** Griddle (secondary-school power-system design and operation game) was evaluated with 178 students; the snippet does not say whether there was a control group (R2P-39) [S]. LRN-11 (`18`) already found that only 37–42% of power GBL papers evaluated learning at all.
- **Nuclear control-room simulators:** these are standard practice (IAEA TECDOC-1963). The NRC/PNNL literature is mostly policy and survey; no controlled transfer study turned up (R2P-57) [S].
- **Adjacent controlled evidence (the best available):**
  - Simulation-based learning in higher education: g = 0.85 over 145 studies. Technical performance g = 1.06; diagnostic skills 0.82; problem solving 0.88 (R2P-13) [V].
  - Debriefs after simulation: d = 0.70 (R2P-11) [V].
  - Flight-simulator meta-analysis (Hays et al. 1992): cited for positive transfer to aircraft; results not read (R2P-40) [S].

**Conclusion:** there is **no controlled evidence specific to power-system operator or protection simulators.** Tayyar's case rests on general simulation-based-learning evidence, which is strong, and on debriefing evidence. That is a gap worth stating plainly in any claims the app makes. [D] If the owner ever runs a pilot, use a pre/post design with a delayed test, since post-test-only designs inflate effects threefold in R2P-01 (0.56 vs 0.16).

---

## Q5. Checker design in puzzle games, and what it means for auto-checked challenges

### 5.1 What the games do (verified where marked)

- **Opus Magnum** (R2P-41 [V], R2P-42 [V]):
  - A puzzle is solved once the machine delivers the required products. That is correctness.
  - Solutions are then **scored separately on cost, cycles and area**. Each score is shown **on a histogram of all players and against Steam friends**.
  - After the campaign, a "Top Percentile" view shows the value 1% down the sorted list, because the very top "may very well be a cheated score".
  - **Invalid states** (atoms colliding, two arms pulling one atom) **stop the machine** and the player must readjust.
  - Solutions export as looping GIFs.
- **TIS-100** (R2P-43 [V]; R2P-44 [S]):
  - The puzzle shows the input streams and the expected output streams. Unexpected output means the solution must be reworked.
  - Scoring is by nodes, instructions and cycles, against leaderboards.
  - The community leaderboard runs each solution "under thousands of seeds". A solution that fails any random test, or that special-cases the fixed test, counts as cheating.
- **SHENZHEN I/O:** during early access, verification moved from 3 fixed + 1 random test run to 8 fixed runs, and the developer said it was still being worked out (R2P-45) [S].
- **Turing Complete / Nandgame:** I could not verify from any source how their checkers display failing test vectors (no help pages found; wiki page 404). PED-36/37 stand as they were. [Gap]

### 5.2 Evidence from automated assessment (the closest learning research)

- **Hao et al. 2019** (VL/HCC; 46 CS2 students) (R2P-46) [V]: "simply knowing what failed did not help students sufficiently" and may have encouraged gaming the system. Hints were "not found to be impactful".
- **Zamprogno, Holmes & Baniassad 2020** (SPLASH-E; a course with over 600 students) (R2P-47) [V]:
  - Students tried "to debug their solution into existence by making many rapid changes in hopes of causing a test to pass".
  - Returning **high-level, learning-objective-mapped "nudges"** instead of every test failure got students revisiting the specification and the learning outcomes.
  - "decreased feedback did not notably decrease student understanding or performance."
  - Mapping failures to objectives also exposed unbalanced test suites.

### 5.3 Design for challenges like "grade two relays with ≥ 0.3 s margin" [D]

1. **Check against test vectors, not one case.**
   - The checker evaluates the player's settings at a defined set of fault cases: maximum and minimum fault at each relay location, 3-phase and phase-earth, plus 2–4 **randomized** fault levels or locations drawn per attempt.
   - This blocks special-casing the one visible fault (TIS-100 random tests, R2P-44).
   - The fixed cases are listed to the player (the TIS-100 pattern: inputs and targets visible); the random ones are revealed only when they fail.
2. **Show the failing case concretely, as a gap.**
   - On failure, name the case ("phase-earth fault at bus B, I = 2.3 kA") and draw a vertical line at that current on the time-current plot.
   - Show the two operating times and the margin: "0.18 s < 0.30 s required".
   - Expected-vs-actual "gap" feedback is the variant that goes beyond "what failed" (R2P-46).
3. **Then nudge to the concept, not the fix.**
   - Map each failure type to a learning objective and lab section: margin too small at maximum fault → IDMT curve shape / TMS; downstream slower at low current → pickup/PSM; earth-fault relay never sees the fault → zero sequence / transformer vector group (N7).
   - Do not say "set TMS to 0.25" (R2P-47). After 3 failed attempts, offer the "why?" flow (§2.5) with a worked example.
4. **Invalid states halt the simulation** (the Opus Magnum pattern). If the player's settings make a relay trip on load current, or never trip for an in-zone fault, stop the run and highlight the relay. Do not let a run end in an ambiguous "fail".
5. **Separate "correct" from "optimal".**
   - Correct means all vectors pass. Then score on 1–3 engineering metrics, such as total clearing time at the maximum fault, the slowest clearing time, or the margin spread.
   - Show the player's value **against their own best and against a precomputed reference optimum**, not against other players. Tayyar is offline with no global data, and PED-28 advises against normative comparison anyway.
   - A "within x% of optimum" badge stands in for the Top-Percentile view.
6. **Tolerance bands for numeric answers.** Accept ±2% (or one unit in the last displayed digit) and give known-mistake answers their own message (§1.3). For slips, see §3.3 rule 2.
7. **Shareable result.** An offline-exportable image of the final time-current plot with the margins marked is the GIF analogue. It is optional, and adds social value without a leaderboard.

---

## Q6. Accessibility: PhET description, Arabic screen readers, offline Arabic TTS

### 6.1 PhET's description design (new detail beyond PED-06)

- **Description Design Framework** (Smith & Moore, CHI 2020) (R2P-48) [V]:
  - **State Descriptions**, available on demand, are split into *Static State* (entities that never change) and *Dynamic State* (the current values).
  - **Responsive Descriptions**, delivered automatically, are split into *Object Responses* (value, identity and role of the control being operated) and *Context Responses* (what changed elsewhere as a result, delivered after the Object Response).
  - Their running example is a Resistance-in-a-Wire simulation (sliders driving a formula), which is close to Tayyar's labs.
- **Verbosity lesson** (Smith, Lewis & Moore 2017, Balloons and Static Electricity) (R2P-49) [V]:
  - Describing every state change gave "lengthy and repetitive descriptions", which users "often ignored", plus silence when nothing changed.
  - The fix was short **Interactive Alerts** ("Sim screen restarted. Everything reset") announced only at the moment of the event and hidden from the review hierarchy. The full Dynamic Descriptions stay available for review.
- PhET's QA test matrix lists JAWS+Chrome, NVDA+Firefox, VoiceOver+Safari (macOS) and VoiceOver+Safari (iOS, only when an issue specifies it). **TalkBack is not listed** (R2P-50) [S]. I found no PhET statement of Android/TalkBack support.

### 6.2 Arabic screen reader and TTS on Android

- **Google's engine lists Arabic.** The Wikipedia article on Speech Recognition & Synthesis (formerly Google TTS) lists "Arabic (Saudi Arabia)" among its languages and says users "must install voice data for each language" (R2P-53) [V].
- Google's ML Kit GenAI Text-to-Speech (alpha, minSdk 26) lists **ar-XA** among 21 locales. Voices must be **downloaded** (`download()`), and failures are attributed to having no network. The page does not say outright that synthesis then works offline (R2P-52) [V].
- **Web Speech on Chrome for Android is unreliable for language selection** (Readium testing on Pixel devices) (R2P-51) [V]:
  - Chrome on Android "returns an unfiltered list of languages/regions", so voice packs *not installed* still appear.
  - Choosing one that is not installed silently **falls back to an English voice**.
  - The user may need to set a default voice per region first.
  - `default` does not identify the user's language.
  - Voice lists "may vary greatly based on OEM, device and Android version".
  - **Edge on Android returns an empty list.**
  - The ChromeOS notes say most Android voices have offline and online variants. `localService` is the per-voice offline flag (R2P-54) [S].
- **TalkBack + Arabic behaviour** (reading order of mixed Arabic/Latin text, digits, unit symbols): **no authoritative source found.** The only results were general RTL complaints about digits flipping and mixed-script reading on other platforms. [Gap]

### 6.3 What this means [D]

1. **Voicing (Web Speech) cannot be the primary accessibility path on Android.** An Arabic voice can be missing, can be online-only, and can silently fall back to English (R2P-51). Ship proper semantic HTML/ARIA following the State/Responsive model (R2P-48) so TalkBack does the speaking. Offer Voicing as an extra only where `getVoices()` returns an `ar*` voice with `localService === true`, and verify by speaking a test phrase.
2. **Speech checks must be device-tested, not assumed.** Build a hidden diagnostic screen that lists `getVoices()` (lang, localService) and speaks an Arabic test sentence. It should include digits, "كيلو فولت", "13.8 kV" and "√3". Run it on 3–4 common KSA Android devices (Samsung and Pixel at least), with and without network.
3. **Write Arabic description strings so they survive any TTS.**
   - Spell units in Arabic words in the description layer ("ثلاثة عشر فاصلة ثمانية كيلوفولت"); the visual layer keeps "13.8 kV".
   - Avoid bare symbols (√, φ, Δ, %) in spoken strings. Wrap Latin runs in `lang="en"` / `dir="ltr"` spans.
   - This follows from the mixed-script and digit problems seen elsewhere and the symbol-reading differences between TTS engines. These are [S]-level hints, not TalkBack-specific evidence.
4. **Use Interactive-Alert-style short announcements** for game events (breaker trip, relay pickup, fault) through one polite `aria-live` region. Keep full state on demand behind an "overview" control (R2P-49).

---

## Sources

| ID | Title | Author(s), year, venue | URL | Status | Used in |
|---|---|---|---|---|---|
| R2P-01 | A meta-analytic review of the role of instructional support in game-based learning | Wouters & van Oostendorp, 2013, Computers & Education 60(1) 412–425 | https://cddoc.uc.cl/wp-content/uploads/2020/03/Metaanalytic_review_rol_instructio.pdf | verified (full PDF; Tables 4–5, Discussion) | Q2, Q4 |
| R2P-02 | Lernen mit digitalen Spielen: Wie lassen sich Lernende am besten unterstützen? (Kurzreview of R2P-01) | Clearing House Unterricht, TU München, 2018 | https://www.clearinghouse.edu.tum.de/wp-content/uploads/2018/12/CHU_KR-2_Wouters1_2013_Spielbasiertes-Lernen.pdf | verified (secondary) | Q2 |
| R2P-03 | Improving academic learning from computer-based narrative games | Pilegard & Mayer (author manuscript, submitted 2015) | https://escholarship.org/content/qt64s5j71f/qt64s5j71f_noSplash_75534b7f0f6158349747c69407895c5f.pdf | verified (abstract, intro, Exp. 2 table) | Q2 |
| R2P-04 | Paper-based aids for learning with a computer-based game | Fiorella & Mayer, 2012, J. Ed. Psych. 104(4) 1074–1082 | https://hillkm.com/EDUC_715/Unit_7/fiorella_mayer_2012.pdf | verified (full text) | Q2 |
| R2P-05 | Applying the self-explanation principle to multimedia learning in a computer-based game-like environment | Johnson & Mayer, 2010, Computers in Human Behavior 26 | (via R2P-01 Table 4; ERIC/secondary snippets) | snippet-only / secondary (effect sizes from R2P-01 Table 4) | Q2 |
| R2P-06 | Adding instructional features that promote learning in a game-like environment | Mayer & Johnson, 2010, J. Ed. Computing Research 42(3) | https://www.bohrium.com/paper-details/adding-instructional-features-that-promote-learning-in-a-game-like-environment/811795040002113538-7249 | snippet-only (garbled abstract) | Q2 |
| R2P-07 | The effect of presenting just-in-time worked examples for problem solving in a computer game | Lang & O'Neil, 2008, AERA paper | (via R2P-01 Table 4 and reference list) | secondary (read in R2P-01) | Q2 |
| R2P-08 | Computer Games for Learning (book) / Computer Games in Education (Annu. Rev. Psychol. 70) | Mayer, 2014 / 2019 | https://www.annualreviews.org/content/journals/10.1146/annurev-psych-010418-102744 | snippet-only (403) | Q2 |
| R2P-09 | Foundations of game-based learning | Plass, Homer & Kinzer, 2015, Educational Psychologist 50(4) | https://twiki.di.uniroma1.it/pub/CSeduD/WebHome/EJ1090277-_game_based_learning_fouindations.pdf | snippet-only (503 / proxy failure) | Q2 |
| R2P-10 | When problem solving followed by instruction works: evidence for productive failure | Sinha & Kapur, 2021, RER 91(5) 761–798 | https://janfasen.nl/wp-content/uploads/2023/05/Sinha-and-Kapur-PS-I.pdf | verified (abstract, criteria, Tables 3–4, procedural result) | Q2, Q3 |
| R2P-11 | Do team and individual debriefs enhance performance? A meta-analysis | Tannenbaum & Cerasoli, 2013, Human Factors 55(1) | https://cebma.org/assets/Uploads/Tannenbaum-Cerasoli.pdf | verified (Table 3, results) | Q2, Q4 |
| R2P-12 | A systemic-constructivist approach to the facilitation and debriefing of simulations and games | Kriz, 2010, Simulation & Gaming 41(5) 663–680 | https://ideas.repec.org/a/sae/simgam/v41y2010i5p663-680.html | snippet-only (bibliographic; full text 404) | Q2 |
| R2P-13 | Simulation-based learning in higher education: a meta-analysis | Chernikova, Heitzmann, Stadler, Holzberger, Seidel, Fischer, 2020, RER 90(4) | https://epub.ub.uni-muenchen.de/84298/1/0034654320933544.pdf | verified (Table 1) | Q2, Q4 |
| R2P-14 | A randomized controlled trial of interleaved mathematics practice | Rohrer, Dedrick, Hartwig, Cheung, J. Ed. Psych. (online 2019; 112(1) 2020) | https://www.gwern.net/doc/psychology/spaced-repetition/2019-rohrer.pdf | verified (full text incl. caveats) | Q3 |
| R2P-15 | Spaced and interleaved mathematics practice | Rohrer & Hartwig, 2023, APA Div. 2 e-book chapter | https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-spaced-and-interleaved-mathematics-practice-rohrer-hartwig.pdf | verified | Q3 |
| R2P-16 | Spacing effects in learning: a temporal ridgeline of optimal retention | Cepeda, Vul, Rohrer, Wixted, Pashler, 2008, Psych. Science 19(11) | https://www.yorku.ca/ncepeda/publications/CVRWP2008.html | verified (author-page abstract) | Q3 |
| R2P-17 | Defining mastery: knowledge tracing versus N-consecutive correct responses | Kelly, Wang, Thompson, Heffernan, 2015, EDM poster pp. 630–631 | https://www.educationaldatamining.org/EDM2015/proceedings/poster630-631.pdf | verified (full) | Q3 |
| R2P-18 | How much mastery is enough mastery? | Zhang, Vanacore, Baker et al., EDM 2025 short paper | https://learninganalytics.upenn.edu/ryanbaker/edm25_short_bkt%20threshold_CR_final.pdf | verified (abstract, method) | Q3 |
| R2P-19 | How do Khan Academy's Mastery levels work? | Khan Academy Help Center | https://support.khanacademy.org/hc/en-us/articles/5548760867853 | snippet-only (403) | Q3 |
| R2P-20 | Knowledge tracing: modeling the acquisition of procedural knowledge | Corbett & Anderson, 1995, UMUAI 4 | (cited in R2P-17, R2P-18) | snippet-only (cited) | Q3 |
| R2P-21 | Electromagnetics misconceptions: how common are these amongst first- and second-year EE students? | Smaill & Rowe, 2012, ASEE AC 2012-4051 | https://peer.asee.org/electromagnetics-misconceptions-how-common-are-these-amongst-first-and-second-year-electrical-engineering-students.pdf | verified (full) | Q1 |
| R2P-22 | Development of an electromagnetics course concept inventory | Rowe & Smaill, 2008, ASEE AC 2008-242 | https://peer.asee.org/development-of-an-electromagnetics-course-concept-inventory.pdf | verified (scope sections) | Q1 |
| R2P-23 | Coils and transformers — often used but seldom explained correctly (German) | Lenz & Schmidt, 2011/2012, arXiv:1107.2684 | https://arxiv.org/abs/1107.2684 | verified (abstract) | Q1 |
| R2P-24 | How EET students understand concepts of electricity: comparison of misconceptions of freshmen, sophomores and seniors | Goris & Dyrenfurth, 2013, ASEE (Paper #5849) | https://peer.asee.org/how-electrical-engineering-technology-students-understand-concepts-of-electricity-comparison-of-misconceptions-of-freshmen-sophomores-and-seniors.pdf | verified (abstract, background) | Q1 |
| R2P-25 | Teaching protective relaying concepts and testing methods | Wrate, 2016, ASEE (Paper #17139) | https://peer.asee.org/26048.pdf | verified (full) | Q1, Q4 |
| R2P-26 | On three-phase reactive power | Manhire, 2004, ASEE Annual Conference | https://peer.asee.org/on-three-phase-reactive-power.pdf | verified (abstract, Elgerd passages) | Q1 |
| R2P-27 | Threshold concepts and troublesome knowledge: an introduction (slides) | Land, 2011, NAIRTL, University College Cork | https://pdfs.semanticscholar.org/b713/5e98a2439ccebdc5e281069554428a240afb.pdf | verified | Q1 |
| R2P-28 | Increasing students' conceptual understanding of AC circuits: an application of Licht's model | Pitterson & Streveler, 2014, ASEE (Paper #9657) | https://peer.asee.org/increasing-students-conceptual-understanding-of-ac-circuits-an-application-of-licht-s-model.pdf | verified | Q1 |
| R2P-29 | Assessing student difficulties in understanding the behavior of AC and DC circuits | Holton, Verma, Biswas, 2008, ASEE AC 2008-542 | https://peer.asee.org/assessing-student-difficulties-in-understanding-the-behavior-of-ac-and-dc-circuits | snippet-only (PDF text unextractable; page 403) | Q1 |
| R2P-30 | Progress on concept inventory assessment tools | Evans et al., 2003, FIE T4G | https://people-ece.vse.gmu.edu/kwage/research/ssci/papers/evans_etal_fie03.pdf | verified | Q1 |
| R2P-31 | Understanding potential misconceptions shared between instructors and students in fundamental electric circuits | Espera et al., 2020, ASEE (Paper #29791) | https://peer.asee.org/35425.pdf | verified (header, method sections only) | Q1 |
| R2P-32 | reDIRECT — modernising concept inventories: a case study in electrical circuits | Ridgway, Cox, Baneham, Westby, Piga, 2025, SEFI | https://doras.dcu.ie/32448/1/SEFI2025_187.pdf | verified (citation page only) | Q1 |
| R2P-33 | Kautz, student understanding of Kirchhoff's laws and AC phase relationships | Kautz, 2011, SEFI | https://www.hrk-nexus.de/fileadmin/_migrated/content_uploads/Kautz_Int_Eng_Conf.pdf | snippet-only | Q1 |
| R2P-34 | Training session evaluation — a system level perspective using a DTS | Vadari, Lubash, Morris, Arsanjani (ESCA / Virginia Power), IEEE | http://antares.cs.kent.edu/~mikhail/Download/Monitel/Simulator.Papers/experiencesWithDTS.pdf | verified (year not in extracted text) | Q4 |
| R2P-35 | Experiences using the dispatcher training simulator as a training tool | (New York Power Pool), IEEE Trans. Power Systems | https://ieeexplore.ieee.org/document/260885/ | snippet-only | Q4 |
| R2P-36 | An intelligent simulation training system for power grid control and operations | MDPI BDCC 10(3) 68 | https://www.mdpi.com/2504-2289/10/3/68 | snippet-only | Q4 |
| R2P-37 | VR vs traditional live-line maintenance training (124 participants) | IEEE Access, Jan 2025 | https://doaj.org/article/49b1b113a2564804a21baec4cb0c78d1 | snippet-only | Q4 |
| R2P-38 | Motivating power system protection course students by practical and computer-based activities | Shahnia, Moghbel, Yengejeh, 2015, IEEE Trans. Educ. | https://espace.curtin.edu.au/handle/20.500.11937/35808 | snippet-only | Q4 |
| R2P-39 | Griddle educational power-system game, classroom evaluation (178 students) | search-result summary only; authors not confirmed | (URL not confirmed; candidate https://core.ac.uk/download/80777125.pdf returned HTML) | snippet-only | Q4 |
| R2P-40 | Flight simulator training effectiveness: a meta-analysis | Hays, Jacobs, Prince, Salas, 1992, Military Psychology 4(2) | https://journals.sagepub.com/doi/10.1177/001872089303500403 | snippet-only | Q4 |
| R2P-41 | Opus Magnum | Wikipedia | https://en.wikipedia.org/wiki/Opus_Magnum_(video_game) | verified | Q5 |
| R2P-42 | Tracking the global Opus Magnum records | biggieblog (community) | https://biggieblog.com/tracking-the-global-opus-magnum-records/ | verified | Q5 |
| R2P-43 | TIS-100 | Wikipedia | https://en.wikipedia.org/wiki/TIS-100 | verified | Q5 |
| R2P-44 | TIS-100 community leaderboard wiki (seeds, random tests, cheating rules) | r/tis100 | https://redlib.hbubli.cc/r/tis100/wiki/index | snippet-only (403) | Q5 |
| R2P-45 | SHENZHEN I/O leaves early access | PC Gamer | https://pcgamer.com/shenzhen-io-leaves-early-access | snippet-only | Q5 |
| R2P-46 | Investigating the essential of meaningful automated formative feedback for programming assignments | Hao et al., 2019, IEEE VL/HCC (arXiv:1906.08937) | https://arxiv.org/abs/1906.08937 | verified (abstract) | Q5 |
| R2P-47 | Nudging student learning strategies using formative feedback in automatically graded assessments | Zamprogno, Holmes, Baniassad, 2020, SPLASH-E | https://www.cs.ubc.ca/~rtholmes/papers/splash_2020_zamprogno.pdf | verified (abstract, case 2, RQ1) | Q5 |
| R2P-48 | Storytelling to sensemaking: a systematic framework for designing auditory description display for interactives | Smith & Moore, 2020, CHI | https://par.nsf.gov/servlets/purl/10216127 | verified | Q6 |
| R2P-49 | Description strategies to make an interactive science simulation accessible | Smith, Lewis, Moore, 2017, J. Technology & Persons with Disabilities | https://openresearch.ocadu.ca/1576/1/Smith_Description_2017.pdf | verified (alerts section) | Q6 |
| R2P-50 | PhET QA accessibility-bugs / test matrix | phetsims/qa (GitHub) | https://github.com/phetsims/qa/blob/master/documentation/accessibility-bugs.md | snippet-only (404 on fetch) | Q6 |
| R2P-51 | SpeechSynthesis in browsers and OSes | Readium | https://readium.org/speech/docs/WebSpeech.html | verified | Q6 |
| R2P-52 | GenAI Text to Speech API (Android) | Google ML Kit docs | https://developers.google.com/ml-kit/genai/text-to-speech/android | verified | Q6 |
| R2P-53 | Speech Recognition & Synthesis | Wikipedia | https://en.wikipedia.org/wiki/Speech_Recognition_%26_Synthesis | verified (first 100k chars) | Q6 |
| R2P-54 | SpeechSynthesisVoice.localService | MDN | https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService | snippet-only | Q6 |
| R2P-55 | Turing Complete wiki level page (checker behaviour) | turingcomplete.wiki | https://turingcomplete.wiki/wiki/Level/NAND_Gate | not found (404) | Q5 gap |
| R2P-56 | ECE 3600 power system diagrams (per-unit bases) | University of Utah course notes | https://my.ece.utah.edu/~ece3600/ECE3600_Week06_F22.pdf | snippet-only | Q1 |
| R2P-57 | Simulators for training and authorization of NPP personnel (TECDOC-1963) and NRC/PNNL simulator-fidelity reports | IAEA 2021; NRC/PNNL | https://www-pub.iaea.org/MTCD/Publications/PDF/TE-1963web.pdf | snippet-only | Q4 |

---

## Remaining unknowns

1. **A grade-A study of line/phase (√3), per-unit, symmetrical-component or relay-coordination misconceptions.** None found. M6, M9, N7, N8 and N12 rest on instructor reports or exam-prep sources. To close this, the owner (or a teaching partner) would need to collect Tayyar's own anonymised wrong-answer counts.
2. **Johnson & Mayer 2010 condition labels:** which Exp. 2 effect (0.65 or 0.07) belongs to menu-selected vs generated self-explanation. The original article (Computers in Human Behavior 26, 1246–1252) was not read.
3. **Mayer 2014 value-added table:** exact d and experiment counts per feature, unverified (403 on Annual Reviews).
4. **Kriz 2010 debrief phases, and Plass et al. 2015 full text:** not retrieved.
5. **Procedure-specific spacing intervals:** no source gives optimal gaps for calculation skills. The +2/+7/+21/+60-day schedule is a design choice extrapolated from Cepeda (facts) and Lyle (weekly sessions).
6. **Khan Academy's current promotion rules** (help centre blocked). The rules quoted are snippet-level and may be pre-"Khan Academy Reimagined".
7. **Turing Complete / Nandgame checker UI:** whether failing vectors are shown row by row. Not verified.
8. **TalkBack with Arabic:** reading order for mixed Arabic/Latin/digits, handling of `lang` spans, and number reading (Arabic-Indic vs Western digits). No source found; needs device testing.
9. **Offline Arabic TTS:** whether "Arabic (Saudi Arabia)" Google voice data, once installed, synthesises with no network on typical KSA devices, including Samsung's own TTS engine. Documentation implies downloadable voice data but does not state offline operation for Arabic.
10. **Any controlled trial of power-system operator or protection simulators.** None found.

## Design decisions this enables

1. **Add a "why?" (لماذا؟) button on every game failure screen.** It opens the matching lab **pre-loaded with the player's own case and settings**, not a generic example (R2P-03, R2P-07, R2P-10 "builds on student solutions" g 0.56 vs 0.20).
2. **Fix the "why?" flow to: decisive quantity highlighted → 3–5-step worked example → one menu-based "which principle?" question → retry the same fault in the game.** No free-text self-explanation and no narrative in the explanation (R2P-01 feedback 0.49, modeling 0.46, advice 0.13 n.s., narrative 0.11 n.s.; R2P-04; R2P-13 prompts-only n.s.).
3. **Make concept labs (reactive power, three-phase power, transformer flux, sequence components) open with a predict-or-try challenge.** Make procedure labs (per-unit, fault MVA, TMS/PSM arithmetic) open with a faded worked example (R2P-10: procedural g −0.03).
4. **Skip the worked example in the "why?" flow once a skill is Mastered**, and go straight to the principle question (R2P-13 high-prior-knowledge result; PED-15).
5. **End each game shift with a 4-part structured debrief:** timeline of own actions → one key decision → principle → one "next time" choice, aligned with what the next shift scores (R2P-11).
6. **Use this mastery rule per skill:**
   - 2 blocked items with a faded example;
   - **Proficient = 3 consecutive correct on randomized variants without hints**;
   - a misconception-matched error resets the streak; a slip-type error freezes it;
   - **Mastered = Proficient + 2 correct spaced reviews + 1 game-context transfer item**;
   - a wrong review demotes one level (R2P-17, R2P-18, R2P-19).
7. **Run the review schedule +2 d, +7 d, +21 d, +60 d** on the local clock: correct advances one step, wrong moves back one step (R2P-15, R2P-16, PED-23).
8. **Make review sessions 5–8 items, at least two-thirds interleaved across skills, deliberately pairing look-alike problems** (line vs phase current, kVA vs kW, star vs delta, DT vs IDMT, %Z vs pu on a new base). Show the full worked solution after every item (R2P-14, R2P-15).
9. **Tag every challenge and quiz template with misconception codes (M1–M10, N1–N12).** Compute the known-wrong answers for each numeric item and map each to a targeted message (§1.2–1.3; PED-40).
10. **Add these new transformer-lab «توقّع» items:**
    - flux vs EMF shape, including a DC step on the primary (N1);
    - "raise load current — does core flux rise?" (N6);
    - "raise N₁ at fixed V₁ — flux up or down?" (N6);
    - secondary polarity prediction (N2).
11. **Use a graphical-first sequence-component lab** (drag phasors, watch three sequence sets), with the matrix form only in «للمتقدمين» (N7, R2P-25).
12. **Have the coordination checker evaluate all fixed fault cases plus 2–4 randomized fault levels or locations per attempt.** Show the fixed cases in advance and reveal a random case only when it fails (R2P-43, R2P-44).
13. **On a checker failure, show the specific failing case as a gap** (fault type and location, current line on the time-current plot, both operating times, margin vs the 0.30 s requirement). Then give an objective-level nudge linking to the lab section, never the setting value. Offer the "why?" flow after 3 failed attempts (R2P-46, R2P-47).
14. **Have any misoperation (trip on load, no trip for an in-zone fault) halt the simulation** and highlight the offending relay (Opus Magnum invalid-state pattern, R2P-41).
15. **Score optimisation separately from correctness**, against the player's own best and a precomputed engineering optimum, with a "within x% of optimum" mark. No cross-player histograms or leaderboards (R2P-41/42 pattern adapted; PED-28).
16. **Build the accessibility layer as semantic HTML/ARIA** on the State (on demand) and Responsive (Object, then Context) model, with one polite live region for short event alerts. TalkBack, not Web Speech, is the primary Android path (R2P-48, R2P-49, R2P-51).
17. **Enable Web Speech "Voicing" only after a runtime check** finds an `ar*` voice with `localService === true` and a test utterance succeeds. Otherwise hide the feature, and never fall back to an English voice for Arabic text (R2P-51, R2P-54).
18. **Write the Arabic spoken strings with units and symbols spelled in words, and wrap Latin runs in `lang="en"` spans.** Add a hidden TTS diagnostic screen, and test on 3–4 common KSA Android devices online and offline before release (Remaining unknowns 8–9).
19. **Make no claim in the app or its information page that Tayyar has been shown to improve operator or protection performance.** Claims may only cite general simulation-based-learning evidence (g 0.85, R2P-13), because no power-specific controlled evidence exists (Q4).
20. **Store anonymised local counts of which known-wrong answer each item drew**, with no network use, so a later version can test the grade-B/C misconception hypotheses against real learners (Remaining unknown 1).
