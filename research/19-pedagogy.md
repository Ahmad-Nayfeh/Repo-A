# 19 — Pedagogy research: how interactive labs and a serious game teach, and how to connect them

_Round 1, researched 2026-12-04. Scope: B1 PhET design research, B2 game-based learning evidence, B3 products that connect theory and practice, B4 assessment design, B5 synthesis for Tayyar / تيّار labs and the game↔lab link._
_Every claim cites a source ID (PED-xx, table at the end). Labels follow the project convention: **[V]** read in the primary source; **[V-sec]** read in a faithful secondary write-up (news article, help page, encyclopedia); **[S]** search snippet or abstract only; **[D]** our own inference or design opinion, not a finding._
_Related notes: 08-game-design.md §3–4 (learning science, explorables), 13-onboarding-ftue.md §3–4 (teach by doing, hints, worked examples). This note goes deeper on labs, assessment and the game↔lab link, and does not repeat those._

---

## B1. PhET design research: what makes an interactive simulation teach

PhET (University of Colorado Boulder) is the best-documented body of design research on teaching simulations. The rules below come from think-aloud interviews: over 200 interviews with 89 students across 52 sims (PED-02, PED-03) [V], more than 250 by 2008 (PED-05) [V], and "over 600" by 2013 across 125 sims (PED-01) [V].

### B1.1 Core findings on learning

- **Students learn by interacting, not by watching.** Students notice animation first, but when they only observe they "do not ask questions" or make new connections (PED-04, PED-02) [V]. Wieman et al. put it as "they must interact actively with the simulation" (PED-05) [V].
- **The learner's own questions drive learning.** Sims work when interaction is "directed by the student's own questioning" (PED-02) [V]. Most learning happens when the student "is asking herself questions" that steer her exploration (PED-05) [V].
- **Too much guidance kills exploration.** With the same PhET sim and three worksheets, students used the sim's exploratory features 85% of the time under light guidance, 68% under moderate guidance and 9% under heavy guidance. The light-guidance groups also remembered the sim's representations better a week later (PED-07) [S].
- **Students who think they already know the topic explore less and learn less.** They tend to go into "performance mode" (PED-02) [V]. [D] This matters for practising engineers who open a lab: the lab has to show them something they did not expect.
- **Simulations can beat real equipment for concepts.** Students who did a 2-hour Circuit Construction Kit exercise scored higher on current and voltage concepts in the final exam than students who did the same lab with real equipment (PED-05) [V; original study PED-08 S]. Sim groups ran more of their own experiments. Real-equipment groups worried about breaking things and blamed odd results on faulty equipment (PED-05) [V].
- **Why it works: the sim does the expert's filtering.** Novices treat every detail of real apparatus as equally important (the colour of wire insulation, for example). A good sim gives them "training wheels": its constraints and display stand in for expertise (PED-05) [V].
- **Start simple, then add messiness.** Students shown the full-field view of the Radio Waves sim first were overwhelmed and avoided it. Students who started from the simple panel explored, and later understood and even preferred the full view (PED-05) [V].

### B1.2 Implicit scaffolding (Podolefsky, Moore, Perkins)

Implicit scaffolding guides students through the design of the tool itself, using **affordances, constraints, cueing and feedback**, "without explicit guidance", so students keep a sense of agency and ownership (PED-01) [V]. Its concrete strategies (PED-01) [V]:

| Strategy | What PhET does |
|---|---|
| **Sequence with tabs/screens** | Each screen targets a subset of goals. Later screens add representations or *relax constraints*, for example by letting students change more variables at once. This is how the scaffolding fades. |
| **Pedagogically appropriate simplifications** | The model keeps the target relationships and drops the rest, in the same way teachers, textbooks and experts simplify. |
| **Opening screen** | "Interesting, but relatively simple to interpret". The student should not feel overwhelmed. |
| **Initial interaction** | One obvious, relevant interaction, cued by colour, placement and object design. PhET "rarely" uses text to start it. It gives an immediate success. |
| **Familiar controls and representations** | Sliders and buttons that afford the right action. Representations draw on intuition. An unfamiliar canonical (expert) representation is placed next to familiar ones so students learn to read it. |
| **Linked representations** | Relationships are shown by proximity, by feedback of the same type or timing, and by colour (a control and an arrow in the same colour belong together). |
| **Immediate feedback** | Motion, colour, size and readouts change at once. Missing feedback reads as "nothing happened". Feedback invites "why did that happen?" |
| **Layout** | Students touch colourful central objects first and read toolboxes top to bottom, so the most basic options go at the top. |
| **Minimal words** | Short labels sit next to objects. Students then make sense of the words through interaction instead of treating them as instructions. |
| **Bounded range of interaction** | Slider limits are chosen deliberately. Students go to the extremes, so the extremes are designed to show useful contrasts. Readouts support simple ratios ("twice as much"). |
| **Illuminating cases** | Dropdowns and scene buttons jump straight to the comparisons that teach. |
| **Puzzles and challenges** | Puzzles are "intrinsic to the sim context". Explicit challenges pose a question but "do not direct students" on how to use the sim. |
| **Low risk** | A large "reset all" button, and actions that are easy to undo. |

### B1.3 PhET "Look and Feel" and interface rules (from interviews)

These come from PED-03 and PED-04 [V]:

1. **Coherence principle.** Interesting but unnecessary material harms learning. It distracts, gets in the way of sense-making and "can prime inappropriate bits of knowledge".
2. **Consistency across sims.** If the same object is drawn differently in two sims, students think it is two different objects. Similar-looking objects are read as the same object. Colours must stay consistent across sims too.
3. **Controls:** keep them few and grouped. Students hesitate when there are more than about 3 groups, so extra controls go behind an "advanced" option. **Sliders for exploring; numeric entry for set tasks** (students switch to typing values for homework or lab tasks). Click-and-drag is the most natural action. Students "try to move anything that looks useful". Checkboxes get turned on but seldom turned off.
4. **Text:** students read only text attached to a control. Labels of 1–3 words work best. Abbreviations are not understood. Text in the play area is a distraction.
5. **Start-up:** little or no motion. To show where to start, use a "wiggle-me": a short directive that slides in and disappears after the first interaction.
6. **Help:** "In a good simulation, help is not necessary." Help shows only on request, as short strings, and stays visible while the student works. If help is prominent, students follow it like an order and stop exploring. Extensive help is almost never opened: one interviewee in a year.
7. **Visual cues:** "everything matters". A novice weighs every cue equally, and a single stray pixel caused confusion. Cartoon-like drawings emphasise the important features. Overly realistic wiring hid the junctions.
8. **Extremes:** sims should "'break' in a meaningful way" when pushed (a lid flying off), but the breaking must not become the main attraction.
9. **Fun is good, but fun features unrelated to the physics distract** (PED-02).
10. **Unproductive exploration paths must be designed out** (PED-04).
11. **Multiple representations of one idea** (for example, beam view and photon view) help students make connections (PED-04).

### B1.4 Accessibility: PhET inclusive design

- PhET's description framework has two layers (PED-06) [V]:
  - **State descriptions**, always available and updated silently: a summary of the scene and the current value of every object and control.
  - **Responsive descriptions**, spoken right after an interaction, about the focused object *and* about changes elsewhere in the sim.
- **Voicing** uses the browser's Web Speech API to give built-in spoken description without a screen reader. Users choose how much they hear: object responses, context responses, help text, and on-demand "overview / current details / hint" buttons. In a survey of more than 2,000 educators, most approved of it and saw benefits for many learners, not only blind learners (PED-06) [V].
- PhET also has keyboard navigation and sonification (non-speech sound) (PED-44) [S].
- [D] The two-layer model fits Tayyar's labs directly. The state description doubles as a text summary for low-bandwidth or low-vision users. Responsive descriptions doubles as the «الفكرة» micro-feedback.

---

## B2. Serious games and game-based learning: what links play and understanding

### B2.1 Meta-analytic evidence

**Wouters et al. 2013** (77 studies, N = 5,547) (PED-09) [V]:
- Serious games beat conventional instruction for learning (d = 0.29) and for retention (d = 0.36), **but they were not more motivating** (d = 0.26, not significant).
- Learning was higher when the game was **supplemented with other instruction** (d = 0.41 vs 0.20 alone), when there were **multiple sessions**, and when players worked in groups.
- Games beat only *passive* comparison instruction, not active instruction.
- Narrative showed no benefit. The non-significant trend favoured games *without* a narrative.

**Clark, Tanner-Smith & Killingsworth 2016** (PED-10) [V]:
- Games vs non-game instruction: g = 0.33. **Enhanced vs standard versions of the same game: g = 0.34.** Design matters beyond the medium.
- **Multiple sessions: g = 0.44. A single session: g = 0.08, not significant.** Total play time did not predict the effect.
- Extra non-game instruction did *not* add a significant benefit here, which disagrees with Wouters.
- Single-player play with no competition had the largest effect (g = 0.45). Individual competition showed no benefit.
- Teacher scaffolding gave the largest effect (g = 0.58, only 4 studies). Enhanced scaffolding in value-added comparisons gave g = 0.41. Both beat simple right/wrong feedback.
- **Schematic visuals beat realistic ones** (marginal after controls).
- **More contextualisation and narrative went with *smaller* gains** (b = −0.07, p = .01).

[D] What this means for Tayyar:
- The game should not carry learning alone. The supplementary instruction that Wouters found helpful should be the labs, and the link between them is the lever.
- Design for many short sessions, not one long one.
- Keep visuals schematic.
- Keep story thin: a work order is enough framing.
- Put effort into scaffolding, not competition.

### B2.2 Intrinsic integration (Habgood & Ainsworth)

- *Zombie Division* taught division by making it the combat mechanic: the right divisor splits an enemy. An **extrinsic** version put the same maths in a separate quiz. After about 2 hours, the intrinsic group learned more. When free to choose, children spent **about seven times longer** playing the intrinsic version (PED-11 [S]; PED-12 [V-sec]).
- Habgood's two components: (1) deliver the learning content through the most enjoyable part of the game; (2) embody it in the structure of the game world (PED-13 [S], paraphrase).
- A 2022 follow-up suggests intrinsic integration may help through **attention**, more than through motivation (PED-13) [S].
- **"Chocolate-dipped broccoli."** Bruckman (1999): "Most attempts at making software both educational and fun end up being neither". Fun gets treated as "a sugar coating". Her example is Math Blaster, where you "just add 2 and 5" with no meaning behind the numbers (PED-24) [V-sec].
- [D] Tayyar's core loop already *is* the physics. Fault location depends on impedance, sectionalising and backfeed. The risk is the new parts: a lab quiz bolted onto the game as a gate ("answer 3 questions to unlock") would be extrinsic. The unlock should come from *doing* the physics in the lab, through «جرّب» challenges that are manipulations of the sim, not multiple-choice gates.

### B2.3 Guidance vs discovery, and cognitive load

- **Kirschner, Sweller & Clark 2006:** minimal guidance is less effective and less efficient for novices. For novices, "studying worked examples seems invariably superior" to discovering solutions. The cause is working-memory load: searching for a solution uses up working memory and builds little lasting knowledge (PED-14) [V].
  - Two caveats in the same paper:
    - Worked examples can themselves be overloading if badly structured.
    - The benefit reverses for more expert learners: the **expertise reversal effect** (PED-14 [V], PED-15 [S]).
  - Process worksheets (step guides learners can consult) also beat unguided work (PED-14) [V].
- **Fading:** move from worked examples to problems by removing solution steps one at a time, starting with the last step ("backward fading") (PED-16) [S].
- **Productive failure** points the other way. A meta-analysis of 53 studies (166 comparisons) found problem-solving *before* instruction (PS-I) beats instruction first (I-PS), especially for secondary and university students (PED-17 [S]; PED-18 [V-sec]). The conditions are:
  - The learner already has some relevant prior knowledge.
  - The problem activates that knowledge and exposes a gap.
  - An explanation **must follow** that assembles the new knowledge.
  - Primary-age learners benefited less (PED-18) [V-sec].
- **Reconciling the two [D]:** the two lines agree that *unguided* discovery with no consolidation fails. They differ on order.
  - For Tayyar, a game fault can serve as a productive-failure problem *for a player who already has the basics*. The "why?" lab then supplies the consolidation.
  - For a true novice, the lab's worked example comes first and the game comes later.
  - PhET's "light guidance" result (PED-07) concerns *how directive the task is*, not whether consolidation happens.

### B2.4 Retrieval practice and spacing

- Testing beats restudying for long-term retention. After 1 week, the tested group recalled 56% and the restudy group 42%. After 5 minutes, restudying looked better (81% vs 75%). Restudying also inflated students' confidence (PED-19) [V].
- Practice testing and distributed practice are the two techniques rated "high utility" across ages and materials (PED-20) [S]. The distributed-practice literature (184 articles, 317 experiments) supports spacing. The best gap grows with the retention interval (PED-21) [S].
- Duolingo's half-life regression models each item's recall as decaying with a learned half-life. The best moment to review is "on the verge of forgetting". It cut prediction error by more than 45% vs baselines and raised daily engagement by 12% in an A/B test. The Leitner rule it replaced simply doubles the interval on a correct answer and halves it on a miss (PED-22 [V], PED-23 [V-sec]).
- [D] «اختبر نفسك» with randomized values is retrieval practice. Scheduling it to come back days later is spacing. Both can be done offline with no account (B4.4).

### B2.5 Debriefing and reflection

- In the simulation/gaming field, debriefing is widely treated as where learning is consolidated. Crookall argues it is vital both to learning and to the discipline (PED-25) [S]. Kriz gives phases and methods for structured debriefing (PED-26) [S]. (Neither full text was read.)
- Aviation does the same at scale. Line-oriented flight simulation (LOFT) and approved training devices sit inside a ground-plus-flight curriculum (PED-42) [S].
- Clark et al.'s finding that teacher scaffolding has the largest effect (PED-10) [V] points the same way: something has to help the player put the experience into words.
- [D] Tayyar is offline and has no teacher. The "debrief" must be built in: a short post-incident screen that replays the key moment and asks one "why" question, with a link to the lab.

---

## B3. Products that connect theory and practice: what the mechanism is

| Product | Mechanism (what exactly happens) | Evidence | What transfers to Tayyar [D] |
|---|---|---|---|
| **PhET + homework/lab/lecture** | One sim is used in several settings: lecture demo, lab replacement, homework. Activity sheets pose questions, and the sim stays open-ended. | Used in all of these settings. The CCK lab beat real equipment on the final exam (PED-05) [V]. Guidance level in the sheet controls exploration (PED-07) [S]. | Keep the lab sim open-ended. Put the structure in «جرّب» prompts that ask a question without giving steps. |
| **Brilliant** | **Question before procedure.** Manipulable visuals first, then formal notation. One idea per section, simplest case first. Feedback while reasoning is fresh. Tutor hints that "step back" for independent practice. Spaced, mixed practice, where missed ideas re-enter a review plan. | Company description (PED-29) [V-sec]. No independent effect data read. | «الفكرة» comes *after* a first manipulation. Mixed review queue across labs. |
| **Khan Academy mastery** | Per-skill levels: Attempted → Familiar → Proficient → Mastered. Quizzes and unit tests can move a skill up or **down**. | Help-centre and 2018 forum descriptions (PED-30) [S]. | Per-skill levels that can drop. No account needed (B4.4). |
| **Duolingo** | Per-item strength meters that decay, practice on the weakest items, trained half-life model. | PED-22 [V], PED-23 [V-sec]. Critics call it drill without context (PED-24) [V-sec]. | Use decay and review for formula and unit fluency only. Never make streaks the main loop. |
| **Kerbal Space Program in teaching** | Sandbox physics. The teacher uses it to demonstrate Kepler's laws (an orbit turning elliptical after a burn, speed peaking at periapsis, period vs radius). A long project (a Mün landing, 10+ h) plus a written reflection. Pair it with PhET-style applets for the maths. | One instructor's practice report, anecdotal (PED-38) [V]. KerbalEdu added data-gathering UI and pre-made lessons (PED-39) [S]. | Sandbox + challenge + **written reflection**. The game alone does not supply the formal model. |
| **Zachtronics (Opus Magnum)** | Open-ended puzzles: any working solution advances. Solutions are then scored on several axes (cost, cycles, area) and compared on histograms. Invalid states halt the machine. GIF export. | Encyclopedia description (PED-35) [V-sec]. | "Find *a* solution, then optimise": for example, the smallest capacitor kvar or the lowest losses. Compare against the engineering optimum or the player's own best, not other players (B4.2, Shute). |
| **Turing Complete / Nandgame** | A chain of build-and-test levels: NAND → gates → arithmetic → memory → CPU. Each finished component becomes a building block for later levels. Turing Complete: "each level starts with an idea I want the player to realize on their own". A free sandbox follows. | Steam page (PED-36) [V-sec]. Nandgame description (PED-37) [S]. Whether levels are checked by automatic test vectors was **not verified**. | Labs as *components*. A finished per-unit lab becomes a tool used inside the short-circuit lab, and a finished short-circuit lab becomes a game capability (e.g. the fault-level readout). |
| **Bret Victor, Explorable Explanations** | **Reactive documents:** a number in the text is draggable and the argument updates. **Explorable examples:** the reader sweeps a parameter and finds behaviour the author never mentioned, including where an approximation breaks. **Contextual information.** The author must still guide; it is not a bare sandbox. | Essay (PED-31) [V]. | In «للمتقدمين», make the numbers in formulas draggable and show where the approximation fails (e.g. the voltage-drop approximation vs the exact value). |
| **Nicky Case** | "Make them love your question". Start from a concrete experience. Build "BUT/THEREFORE" chains. Go back to the concrete after the abstract. End with a sandbox and open questions. Four patterns: *puzzle it out*, *place your bets* (predict, then reveal), *role play*, *sandbox mode*, with a "kiddy pool" version first. | Author's own process posts (PED-32, PED-33) [V]. | A «توقّع» (predict) step before each reveal. A sandbox at the end of each lab. |
| **Ciechanowski (e.g. Mechanical Watch)** | Long article with 100+ small interactive figures, each isolating one mechanism, built up step by step from earlier articles. | Coverage only (PED-34) [S]. | Many small single-purpose figures beat one big sim for a «الفكرة» explanation. |
| **Flight-simulator ground school** | Ground knowledge, then devices, then scenario-based simulator sessions, then aircraft. Line-oriented simulation scenarios with structured debrief. | FAA advisory circulars found but not read (PED-42) [S]. | The game's work orders are the "line-oriented scenarios". The labs are the ground school. |

---

## B4. Assessment design

### B4.1 Auto-checked challenges inside the simulation («جرّب»)

- PhET explicit challenges ask a question that "promotes productive sim exploration" without telling students what to do (PED-01) [V]. Case's "puzzle it out" makes players prove understanding by reaching a state (PED-33) [V].
- [D] Implementation: each challenge is a **goal predicate over the sim state**, plus optional optimisation metrics. For example:
  - Goal: PF ≥ 0.95 lagging, and not leading.
  - Metric: capacitor kvar (smaller is better).
  - Pass when the predicate holds after the learner stops dragging (debounced), so it does not pass by luck mid-drag.
  - Show the optimum only after success ("your 210 kvar; minimum 198 kvar").
  - This is the Opus Magnum pattern (PED-35) without the leaderboard.
- [D] Bound slider ranges so the target can be reached and the extremes teach something (PED-01).

### B4.2 Feedback on wrong answers

Shute's review (PED-28) [V] gives these rules:
- Feedback should be **elaborated**: it explains "what, how, and why", not just right/wrong.
- It comes in **manageable units**, is specific, and is "as simple as possible but no simpler".
- It focuses on the task, not the learner.
- It arrives **after the learner has attempted** the problem.
- No **normative comparisons** with other students.
- Praise is used "sparingly, if at all".
- Overall grades are used with caution: students given grades plus comments ignored the comments.
- Immediate feedback suits difficult tasks and low-achieving learners. Delayed feedback can help transfer for easier tasks and stronger learners.

**Response-specific feedback.** STACK, the Moodle question type, checks *properties* of the student's answer with answer tests and walks a **potential response tree**. Each node can give a comment, a mark and a teacher-facing "answer note" for statistics. Partial credit is possible (PED-40) [V]. Its question variants are "randomly generated within structured templates" (PED-40) [V].

[D] Tayyar's version: for each numeric question, compute the correct answer **and the answers produced by known mistakes**, and match the learner's input against both. Candidate mistakes for the planned labs (our list; to be checked against teaching experience in round 2, since no power-systems concept inventory was found, PED-43 [S]):

| Lab | Wrong answer the engine can reproduce | Targeted feedback (gist) |
|---|---|---|
| Three-phase | Used V_phase where V_line was needed (missing √3) | "13.8 kV is line-to-line; the phase value is 13.8/√3" |
| Power factor | Used sin φ instead of cos φ; or kVA instead of kW | Draw the power triangle with the wrong side highlighted |
| Per-unit | Mixed bases (transformer % on its own MVA, not the system base) | Show the base-change step |
| Voltage drop | Used R only (dropped X·sin φ) | Show what the X term adds at the current PF |
| Short circuit | Added % impedances of different bases; or forgot the source impedance | Highlight the impedance chain |
| IDMT grading | Wrong curve constant (SI vs VI); or margin measured at the wrong current | Overlay the two curves at the fault current |
| Phasors | Degrees vs radians; lagging vs leading sign | Animate the rotation direction |

### B4.3 Randomized parametric questions («اختبر نفسك»)

- Variants come from templates (PED-40) [V]. Retrieval practice works best when repeated and spaced (PED-19 [V], PED-20 [S]).
- [D] Rules:
  - Draw parameters from **realistic engineering ranges**: SEC-like 13.8 kV, 300–1500 kVA, PF 0.7–0.95.
  - Reject variants with degenerate or unrealistic results.
  - Check answers with a **relative tolerance** (e.g. ±1–2%), with units given explicitly.
  - Store the seed so a question can be replayed exactly, and so a game fault can open a lab with "the same values".
  - Interleave lab topics in review, as in Brilliant's mixed practice (PED-29) [V-sec].

### B4.4 Mastery tracking without accounts

- Khan Academy keeps per-skill levels that can go up and down (PED-30) [S]. Duolingo keeps per-item half-life strength (PED-22, PED-23).
- [D] Offline version:
  - Keep per-skill records on the device: last-seen time, recall estimate, and a level (e.g. لم يُجرَّب / مألوف / متمكّن / متقن).
  - Start with a Leitner-style doubling/halving rule (PED-23). It is simple and needs no training data.
  - Decay the displayed strength over time, so a "متقن" skill goes back into review.
  - Provide an **export/import code** (or file) so progress survives a device change without an account.
  - Never show comparisons with other players (PED-28).

---

## B5. Synthesis: design principles for Tayyar's labs and the game↔lab link

Each principle states the evidence it rests on; the "do" part is our design opinion [D].

1. **Interact first, explain second.** Each lab opens with one obvious manipulation and its live diagram. «الفكرة» appears after the first interaction, not before it.
   - Evidence: students learn by interacting, not by watching (PED-02, PED-04, PED-05). Brilliant asks the question before the procedure (PED-29). Case starts from a concrete experience (PED-32).
   - *Arabic note:* the first-screen cue is a wiggle-me of 1–3 Arabic words («اسحب المكثّف»), never a paragraph.

2. **Scaffold through design, not instructions.** Use slider ranges, defaults, colour links and screen sequence. Each lab gets 2–3 screens that relax constraints step by step (e.g. PF: a single load → adding a capacitor → a varying load). No prominent help text. Help appears only on request and stays visible.
   - Evidence: PED-01, PED-03, PED-04.

3. **Keep labels to 1–3 words, no abbreviations, no text in the play area.**
   - Evidence: PED-03, PED-04.
   - *Arabic note:* engineering symbols (V, I, P, Q, S, φ, pu) are abbreviations for many learners. Show the Arabic term next to the symbol the first time (القدرة الفعّالة P). Show the symbol alone only after the learner has met it in an interaction.

4. **Use multiple linked representations of the same quantity.** For example: phasor diagram + waveform + power triangle + meter readout, linked by **consistent colour** (V always one colour, I always another) across every lab *and* the game. Let learners switch representations on and off.
   - Evidence: PED-01, PED-04 (consistency), PED-27 (complement/constrain/construct) [S].
   - *Arabic note [D]:* phasor diagrams and plots follow international maths conventions (counter-clockwise rotation, +x to the right). **Do not mirror them for RTL**; mirror only the page chrome. Round 2 should confirm this with Arabic textbooks.

5. **Design the extremes.** Slider limits must produce teachable contrasts (PF 1 vs 0.7; fault near vs far). The sim should "break" meaningfully at the limits (a relay trips, a cable overheats) without making the breaking the spectacle.
   - Evidence: PED-01, PED-04.

6. **Prefer schematic visuals and thin narrative.** A work order is enough context. Spend the budget on clarity, not on realism or cut-scenes.
   - Evidence: schematic ≥ realistic; more contextualisation went with smaller gains (PED-10); narrative showed no benefit (PED-09); cartoon emphasis beats literal detail (PED-03, PED-04).

7. **Make the physics the mechanic (intrinsic integration).** Game actions *are* calculations: choosing a relay setting, sizing a capacitor, reading a fault level. Lab challenges are sim manipulations, not quiz gates. Unlocks come from doing.
   - Evidence: PED-11, PED-12, PED-13, PED-24.

8. **Connect game and lab in both directions, carrying the same numbers.**
   - **"لماذا؟" from a game event** opens the matching lab, preloaded with that fault's parameters (seed and state). The lab's «جرّب» then asks a question about *that* situation.
   - **Finishing a lab** unlocks a scenario where the same concept decides the outcome.
   - Evidence: games learn more with supplementary instruction (PED-09). Productive failure needs an explanation after the failure (PED-17/18). Debriefing consolidates learning (PED-25, PED-26).

9. **Choose the order by the learner's prior knowledge.**
   - New players: lab (worked example → faded steps) → game scenario.
   - Experienced players: game fault first (productive failure) → "why?" lab.
   - Allow skipping straight to the challenge, to avoid expertise reversal.
   - Evidence: PED-14, PED-15, PED-16, PED-17, PED-18.

10. **Fade worked examples into challenges.** The watch-the-solution player and the «للمتقدمين» derivations count as worked examples. Subsequent variants hide the last step first, then the last two (backward fading).
    - Evidence: PED-14, PED-16.

11. **Add a «توقّع» (predict) step before key reveals.** Before the learner drags, ask "will the current go up or down?" with one tap, then show the result. This is cheap retrieval and surprise, and it is useful for engineers who think they already know (performance mode).
    - Evidence: PED-33, PED-02.

12. **Auto-check challenges as state predicates, with an optimisation tier.** First "make it work", then "make it efficient" against the engineering optimum or the player's own best. No leaderboards.
    - Evidence: PED-35, PED-01, PED-28 (avoid normative comparison), PED-10 (individual competition showed no benefit).

13. **Give elaborated, mistake-specific feedback, after the attempt, in small pieces.** Detect common wrong answers by recomputing them (missing √3, mixed per-unit bases, sin/cos swap). Explain that specific mistake with the relevant diagram highlighted. Praise sparingly. No grades.
    - Evidence: PED-28, PED-40.
    - *Arabic note:* feedback strings must be short Arabic sentences written by an engineer, not machine-translated. The tone should be task-focused («الجهد هنا جهد خط، لا جهد طور»).

14. **Randomize numeric values within realistic Saudi ranges; check with tolerance; store seeds.**
    - Evidence: PED-40, PED-19.
    - *Arabic note:* the W3C Arabic layout guidance says Eastern Arab regions, Saudi Arabia included, use Arabic-Indic digits (٠–٩). Numbers always run left-to-right inside RTL text. Units take a separating space. The percent sign placement differs (PED-41) [V].
      - Offer a setting for Arabic-Indic vs Western digits.
      - Accept **both** digit sets (and both decimal separators) in answer input.
      - Keep formulas as LTR islands.

15. **Space and interleave review; track mastery on the device.** Bring a quiz skill back days later. Mix lab topics in review. Show decaying strength per skill. Offer export/import instead of accounts.
    - Evidence: PED-19, PED-20, PED-21, PED-22, PED-23, PED-30.

16. **Build a debrief into every incident.** After a restoration: a short replay of the decisive moment, one "why" question (predict-style), and a link to the lab. This is the offline stand-in for the teacher scaffolding that showed the largest effect.
    - Evidence: PED-10, PED-25, PED-26, PED-38 (written reflection in the KSP project).

17. **Design for many short sessions.** One lab takes about 5–10 minutes. Game incidents are short. Labs and game alternate across days.
    - Evidence: multiple sessions g = 0.44 vs a single session g = 0.08 (PED-10). Multiple sessions also helped in PED-09.

18. **Use labs as reusable components.** A finished lab becomes a tool elsewhere: per-unit → the short-circuit lab's calculator → the game's fault-level readout. This is the Nandgame / Turing Complete pattern.
    - Evidence: PED-36, PED-37.

19. **Make every lab accessible from day one with state + responsive descriptions.** Build the two description layers into the shared engine so every lab gets them. Optional voiced feedback uses Web Speech.
    - Evidence: PED-06, PED-44.
    - *Arabic note:* Arabic Web Speech voices depend on the device and may be missing offline. Text descriptions must stand alone (see open questions).

20. **Make the model honest and inspectable.** «للمتقدمين» states the assumptions: balanced load, no harmonics, a constant-impedance source. It shows where the simplified formula departs from the exact engine result, since the labs and the game share one engine.
    - Evidence: PhET's "pedagogically appropriate simplifications" (PED-01). Victor: exploration reveals where an approximation fails (PED-31).

---

## Sources

| ID | Title | Author / year | URL | Status | Supports |
|---|---|---|---|---|---|
| PED-01 | Implicit scaffolding in interactive simulations: design strategies to support multiple educational goals | Podolefsky, Moore, Perkins, 2013 (arXiv) | https://arxiv.org/abs/1306.6544 | verified (read, full PDF) | B1.2, B4.1, P2, P5, P20 |
| PED-02 | A Study of Educational Simulations Part I: Engagement and Learning | Adams, Reid, LeMaster, McKagan, Perkins, Dubson, Wieman, 2008 (JILR 19) | https://phet.colorado.edu/publications/archive/PhET%20interview%20Paper%20Part%20I.htm | verified (read) | B1.1, P1, P11 |
| PED-03 | A Study of Educational Simulations Part II: Interface Design | Adams et al., 2008 (JILR 19) | https://phet.colorado.edu/publications/archive/PhET%20Interview%20Paper%20Part%20II.htm | verified (read) | B1.3, P2, P3, P6 |
| PED-04 | PhET Look and Feel | Adams (PhET), 2006 | https://phet.colorado.edu/publications/PhET%20Look%20and%20Feel.pdf | verified (read, full PDF) | B1.3, P3, P4, P5 |
| PED-05 | PhET: Simulations That Enhance Learning | Wieman, Adams, Perkins, 2008 (Science 322) | https://phet.colorado.edu/publications/PhET_Simulations_That_Enhance_Learning.pdf | verified (read, full PDF) | B1.1, B3 |
| PED-06 | For one or for all?: Survey of educator perceptions of Web Speech-based auditory description in science interactives | Fiedler, Smith, Greenberg, Moore, 2022 (W4A) | https://par.nsf.gov/servlets/purl/10397994 | verified (read, full PDF) | B1.4, P19 |
| PED-07 | How guidance affects student engagement with an interactive simulation | Chamberlain, Lancaster, Parson, Perkins, 2014 (CERP 15) | https://pubs.rsc.org/en/content/articlehtml/2014/rp/c4rp00009a | snippet-only (403 on fetch) | B1.1, B2.3 |
| PED-08 | When learning about the real world is better done virtually | Finkelstein et al., 2005 (PRST-PER 1) | https://doi.org/10.1103/PhysRevSTPER.1.010103 | snippet-only | B1.1 |
| PED-09 | A meta-analysis of the cognitive and motivational effects of serious games | Wouters, van Nimwegen, van Oostendorp, van der Spek, 2013 (J. Ed. Psych. 105) | https://ocw.metu.edu.tr/mod/resource/view.php?id=5403 | verified (read, full PDF) | B2.1, P6, P8, P17 |
| PED-10 | Digital games, design, and learning: a systematic review and meta-analysis | Clark, Tanner-Smith, Killingsworth, 2016 (RER 86) | https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544 | verified (read, first ~60%) | B2.1, B2.5, P6, P12, P16, P17 |
| PED-11 | Motivating children to learn effectively: exploring the value of intrinsic integration in educational games | Habgood & Ainsworth, 2011 (JLS 20) | https://shura.shu.ac.uk/3556 | snippet-only (repository blocked bots) | B2.2, P7 |
| PED-12 | What's the secret sauce to a great educational game? | KQED MindShift (on Habgood & Ainsworth) | https://www.kqed.org/mindshift/20765/whats-the-secret-sauce-to-a-great-educational-game | verified (read, secondary) | B2.2 |
| PED-13 | Learning by doing: intrinsic integration directs attention to increase learning in games | Cutting & Iacovides, 2022 | https://eprints.whiterose.ac.uk/189921/ | snippet-only (503 on fetch) | B2.2 |
| PED-14 | Why minimal guidance during instruction does not work | Kirschner, Sweller, Clark, 2006 (Ed. Psych. 41) | https://www.davidlewisphd.com/courses/EDD8121/readings/2006-Kirschner_et_al.pdf | verified (read, full PDF) | B2.3, P9, P10 |
| PED-15 | The expertise reversal effect | Kalyuga, Ayres, Chandler, Sweller, 2003 (Ed. Psych. 38) | https://ro.uow.edu.au/edupapers/136 | snippet-only | B2.3, P9 |
| PED-16 | Structuring the transition from example study to problem solving | Renkl & Atkinson, 2003 (Ed. Psych. 38) | https://asu.elsevierpure.com/en/publications/structuring-the-transition-from-example-study-to-problem-solving--2 | snippet-only | B2.3, P10 |
| PED-17 | When problem solving followed by instruction works: evidence for productive failure | Sinha & Kapur, 2021 (RER) | https://doi.org/10.3102/00346543211019105 | snippet-only (403) | B2.3, P8, P9 |
| PED-18 | Those who fail productively are all the wiser | ETH Zurich via phys.org, 2021 | https://phys.org/news/2021-09-productively-wiser.html | verified (read, secondary) | B2.3 |
| PED-19 | Test-enhanced learning: taking memory tests improves long-term retention | Roediger & Karpicke, 2006 (Psych. Sci. 17) | https://psychology.ecu.edu/wp-content/pv-uploads/sites/216/2019/03/Roediger-Karpicke-2006.pdf | verified (read, full PDF) | B2.4, B4.3, P14, P15 |
| PED-20 | Improving students' learning with effective learning techniques | Dunlosky et al., 2013 (PSPI 14) | https://doi.org/10.1177/1529100612453266 | snippet-only | B2.4, P15 |
| PED-21 | Distributed practice in verbal recall tasks: a review and quantitative synthesis | Cepeda, Pashler, Vul, Wixted, Rohrer, 2006 (Psych. Bull. 132) | https://pubmed.ncbi.nlm.nih.gov/16719566/ | snippet-only | B2.4, P15 |
| PED-22 | A trainable spaced repetition model for language learning | Settles & Meeder, 2016 (ACL) | https://aclanthology.org/P16-1174.pdf | verified (read, abstract + intro) | B2.4, B4.4 |
| PED-23 | How we learn how you learn | Duolingo blog | https://blog.duolingo.com/how-we-learn-how-you-learn | verified (read) | B2.4, B4.4 |
| PED-24 | That's Edutainment: Duolingo and Chocolate-Dipped Broccoli (on Bruckman 1999, "Can Educational Be Fun?") | The Avocado, 2021 | https://the-avocado.org/2021/11/17/thats-edutainment-duolingo-and-chocolate-dipped-broccoli | verified (read, secondary; Bruckman original not read) | B2.2, B3 |
| PED-25 | Serious games, debriefing, and simulation/gaming as a discipline | Crookall, 2010 (Sim. & Gaming 41) | https://ideas.repec.org/a/sae/simgam/v41y2010i6p898-920.html | snippet-only | B2.5, P16 |
| PED-26 | A systemic-constructivist approach to the facilitation and debriefing of simulations and games | Kriz, 2010 (Sim. & Gaming 41) | https://ideas.repec.org/a/sae/simgam/v41y2010i5p663-680.html | snippet-only | B2.5, P16 |
| PED-27 | DeFT: a conceptual framework for considering learning with multiple representations | Ainsworth, 2006 (Learning & Instruction 16) | https://nottingham-repository.worktribe.com/output/23577631 | snippet-only | P4 |
| PED-28 | Focus on formative feedback | Shute, 2008 (RER 78) | https://myweb.fsu.edu/vshute/pdf/shute%202008_b.pdf | verified (read, guideline tables) | B4.2, P12, P13 |
| PED-29 | How Brilliant teaches math | Brilliant.org | https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/ | verified (read, company page) | B3, P1 |
| PED-30 | How do Khan Academy's Mastery levels work? (+ 2018 mastery update posts) | Khan Academy help centre | https://support.khanacademy.org/hc/en-us/articles/5548760867853 | snippet-only (403) | B3, B4.4 |
| PED-31 | Explorable Explanations | Bret Victor, 2011 (postscript 2024) | http://worrydream.com/ExplorableExplanations/ | verified (read) | B3, P20 |
| PED-32 | How I make an explorable explanation | Nicky Case | https://blog.ncase.me/how-i-make-an-explorable-explanation/ | verified (read) | B3, P1 |
| PED-33 | Explorable explanations: 4 more design patterns | Nicky Case | https://blog.ncase.me/explorable-explanations-4-more-design-patterns/ | verified (read) | B3, B4.1, P11 |
| PED-34 | Mechanical Watch (coverage of Ciechanowski's article) | Ciechanowski 2022; Boing Boing, rescapement | https://ciechanow.ski/mechanical-watch/ | snippet-only | B3 |
| PED-35 | Opus Magnum | Wikipedia | https://en.wikipedia.org/wiki/Opus_Magnum | verified (read, secondary) | B3, B4.1, P12 |
| PED-36 | Turing Complete (store page) | LevelHead / Steam | https://store.steampowered.com/app/1444480/Turing_Complete | verified (read) | B3, P18 |
| PED-37 | Nand Game (outreach description) | Homerton College Cambridge; nandgame.com | https://homerton.cam.ac.uk/access-and-outreach/resources/nand-game | snippet-only | B3, P18 |
| PED-38 | Using video games to teach Kepler's laws and orbital dynamics | Zanger, 2025 (arXiv 2508.13259) | https://arxiv.org/html/2508.13259v1 | verified (read) | B3, P16 |
| PED-39 | KerbalEdu coverage (PC Gamer, Engadget) and KSP wiki | 2014 | https://wiki.kerbalspaceprogram.com/wiki/KerbalEdu | snippet-only | B3 |
| PED-40 | STACK question type | Moodle docs (Sangwin et al.) | https://docs.moodle.org/en/question/type/stack | verified (read) | B4.2, B4.3, P13, P14 |
| PED-41 | Arabic & Persian Layout Requirements (alreq) | W3C | https://www.w3.org/TR/alreq/ | verified (read, first ~70%) | P14 |
| PED-42 | AC 61-136B (aviation training devices); AC 120-35D (line operational simulations) | FAA | https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_120-35D.pdf | snippet-only (403) | B2.5, B3 |
| PED-43 | Circuit concept inventory / misconceptions (ASEE paper 35425) | ASEE PEER | https://peer.asee.org/35425.pdf | snippet-only | B4.2 |
| PED-44 | PhET accessibility research page | PhET | https://phet.colorado.edu/en/accessibility/research | snippet-only (timeout/404) | B1.4, P19 |

---

## Open questions for round 2

1. **Power-engineering misconceptions.** Is there a published concept inventory or misconception study for AC power, power factor, per-unit, or protection grading? PED-43 covers basic circuits only. The B4.2 mistake table is our own list and needs validation by Saudi utility engineers or instructors.
2. **Arabic digits in engineering.** Do Saudi engineering courses, SEC documents and exams use Arabic-Indic or Western digits, and Arabic or Latin symbols (ج vs V)? Does an RTL page keep phasor and plot axes unmirrored? This needs Arabic textbooks (e.g. TVTC or Saudi university material) and SEC forms.
3. **Arabic Web Speech offline.** Which Android, iOS and desktop devices ship an Arabic TTS voice that works offline? This decides whether Voicing (PED-06) is feasible.
4. **Read the primary sources marked snippet-only:**
   - Habgood & Ainsworth 2011 full text (exact effect sizes, and whether the 7× figure is time on task).
   - Sinha & Kapur 2021 effect sizes and the fidelity moderator.
   - Chamberlain 2014 learning outcomes.
   - Kriz 2010 debrief phases.
   - Dunlosky 2013.
5. **Game↔lab link effectiveness.** Is there direct evidence on "just-in-time explanation launched from a game failure" vs separate lessons? Candidate literatures: Mayer's work on in-game explanations and self-explanation prompts, Wouters & van Oostendorp's review of instructional support in games, Plass et al. on game-based learning.
6. **Spacing parameters for skills, not vocabulary.** What review intervals suit procedural calculation skills? HLR was fitted on words (PED-22).
7. **Engineering-specific serious-game evidence.** Are there controlled studies of power-system or protection simulators in utility or vocational training (e.g. DTS operator training simulators, IEEE PES education papers)?
8. **Turing Complete / Nandgame checking.** Do they verify with test vectors and show failing cases? That would be a model for «جرّب» checkers on protection-grading challenges.
9. **Mastery thresholds.** How many correct spaced retrievals should mark a skill "متقن"? Khan's current rules were not read (403). Look at Corbett & Anderson knowledge tracing as an account-free alternative.
