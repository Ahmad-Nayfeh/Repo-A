# METHOD — the "but… so…" chain («لكن… فتضيف…»)

_Teaching spec for Tayyar, 2026-12-11 (D-083). Pilot: the `tprot` lab (docs/labs/tprot.md). Owner's request: explain things the way short "how it's built" videos do, and the way his guide "RMU Protection Built Up" does._

_Since D-097 the chain sits inside the lab template of docs/TEACHING-RULES.md (overview and symbols first, one section per topic, worked examples with their inputs first, a how-to-use summary): the chain stays the build-up in «جرّب»; the template is the frame around it._

## 1. What it is

A chain of cause and effect that builds a design from its goal, the way a designer thinks:

1. **Goal**, in one sentence. ("Feed a transformer from the ring, and when it has a fault, disconnect it and only it, fast enough that nothing is damaged and nobody is hurt.")
2. **The simplest build** that could work. ("Connect it straight to the cable.")
3. **But…** where it breaks. One break per step, stated as a consequence the learner can picture ("…so the whole street goes dark").
4. **So you add…** exactly one fix for that break, and nothing else.
5. Repeat 3–4 until the goal is met without the limitations.
6. **Result**: the finished design in one sentence ("the CT senses, the relay decides, the breaker opens, the feeder is slower by a margin").
7. **Summary table**: one row per step (break · fix · name), the reference the learner keeps.

It is not a list of facts. Each fix must create (or leave) the next break, so every part arrives as the answer to a question the learner has just felt.

## 2. Rules

| # | Rule | Why | How it is checked |
|---|---|---|---|
| M1 | **Goal first**, one sentence, stated as what must happen (not what the parts are). | The goal is the test every later step is measured against. | A chain without `goal` does not render (`ButSoChain` prop is required). |
| M2 | **Start from the simplest thing**, even a naïve one. | The learner's own first idea is usually that one; the chain starts where they are. | `start` prop. |
| M3 | **One break → one fix.** A step never fixes two things, a fix never arrives without its break, and every break is caused or left by the fix before it (no break shown against a fix that does not answer it). | Keeps the cause–effect link visible; two fixes in one step hide which break each answers. | Review rule; unit test: every step has exactly one `but` and one `so`. |
| M4 | **Name after need.** A part's name appears only in the fix that needs it, never in an earlier break. | A name before the need is a label to memorise; after the need it is an answer. | Unit test (tprot): a step's name never appears in an earlier step's break. |
| M3b | **A left break.** A fix may also answer a break left from earlier only if that break is named in the same step; otherwise the step keeps one break (review tprot-r2 n-4). | Keeps the chain honest when one part solves two old problems. | Review rule. |
| M5 | **Every kind of constraint is a valid "but"**: physics (inrush, saturation), cost, safety (single-phasing, open CT secondary), standards (IEC 62271-105 striker), interchangeability (one CT ratio for all sizes), history and legacy (electromechanical burden), operations (maintenance, one-shot fuse). | Real designs are shaped by all of them; a chain of physics only hides why designs look the way they do. | Review rule; the pilot uses physics, operations, safety, standards, size/availability and coordination. |
| M6 | **Show the break in the simulator where possible.** A step whose break can be drawn links to the screen that draws it (`sim`). A break you can only read about is weaker than one you can see. | Tayyar's advantage over a video: the learner makes the break happen (a fuse melting on inrush, a lamp turning red). | Each `sim` link opens a screen whose lamps or curves show that break; e2e follows one. |
| M7 | **Predict first** (D-037, D-050). Before a break is shown, the learner predicts it (a `check` with 3 options of similar length whose key is spread over positions and length ranks, real misconceptions as distractors, each wrong option with its own note in `notes`). Answered right or wrong, the break then opens: no dead end. Steps without a check open on «ماذا ينكسر بعد ذلك؟». | Prediction makes the break a surprise to resolve, not a sentence to read. | `ButSoChain`: the break and the fix are not in the DOM until the check has an answer (e2e). At least half the steps carry a check (unit test). |
| M8 | **No key leaks.** The chain is qualitative: it never prints a number that is the key of a «جرّب», «افهم» or «تحقّق» item. The numbers are asked on the simulator screens, after their own predictions. | A chain that gives the numbers would answer the screens' questions in advance. | Unit test (no key string in any chain text); e2e "no key before its attempt". |
| M9 | **Sources travel with the step.** A rule in a fix (12·In for 0.1 s, 1.3 × the LV fault, 2 s withstand) carries a source chip on the screen that uses it; an unverified rule is an assumption chip. | Project rule: public sources only; mark what is not verified. | `SourceChip` on each screen; `TP` block in src/data/constants.ts; check_sources.mjs. |
| M10 | **End with a summary table.** | The chain is for understanding; the table is for keeping. | `ButSoTable`, shown when the chain is complete and again in «افهم». |
| M11 | **Length follows the subject**, not a 60-second video. The pilot has 15 steps. Split into chapters (several chains) past about 15 steps. | A chain too long to hold in mind loses the thread. | Review rule. |
| M12 | **Arabic first**; every mixed run through `bidi()`; sentences avoid "Arabic word = Latin run" (an equation is written as one Latin run, «I = 20.92/0.05111 = 409.3 A»). | D-034, D-082: values and units read in logical order. | bidi-strings unit test; layout reading-order check. |

## 3. The component: `ButSoChain` (src/lab/kit/ButSoChain.tsx)

```ts
interface ButSoStep {
  id: string;
  but: Text;                      // the break («لكن…»)
  so: Text;                       // the one fix («فتضيف…»)
  name?: Text;                    // the part's name, shown on the fix once the need is seen
  sim?: { n: number; label: Text } // the simulator screen that shows this break
  check?: { q: Text; options: Text[]; answer: number; why?: Text } // predict the break first
}
<ButSoChain goal start steps result labels chain={useChain(storeKey, steps.length)} onSim onAnswer after />
<ButSoTable steps caption cols />
```

- **Visual** (the guide's diagram): a blue goal box, a dashed "simplest build" box, then one row per opened step: a numbered red-tinted **«لكن…»** box → an arrow → a **«فتضيف…»** card with the part's name as an amber chip; a blue result box at the end. Every box carries a text kicker, so colour is never the only cue.
- **RTL**: logical properties only; in Arabic the break is on the right (reading start) and the arrow points left (`flip-rtl`). Under 600 px the two boxes stack with a down arrow; the summary table becomes one card per row with the column names as labels.
- **Accessible**: an ordered list; the predict options are buttons with `aria-pressed`; feedback is a `role=status` with the chosen wrong option's own note; each opened step **takes focus** (the step `<li>`, `tabIndex=-1`, named by its own content: break, fix, part name, link), so it is read once and the next Tab reaches its question (review tprot-r1 I-7, r2 n-8: no second live-region announcement). The chosen answer belongs to its step (`{n, k}`), so no frame ever shows the next question answered (review C-1; e2e MutationObserver test).
- **State**: the number of steps opened is stored under `storeKey` (`gs.lab<id>.chain`), so the chain is a gate like any «جرّب» screen (`screenOpen(1)` in the lab). Evidence: each check's first attempt is recorded for the lab's chain skill (`tprot.chain`).
- **Motion**: a short slide-in for a new row (transform only; opacity is never animated, so contrast checks hold at any frame); none under reduced motion (`html[data-motion]`, D-074).
- **Cost**: 1.3 KB of CSS in the lab's own chunk (`src/lab/kit/butso.css`); nothing in the entry chunk.

## 4. How a chain maps onto a lab

| Lab part | Chain role |
|---|---|
| «جرّب» screen 1 | The chain itself, with its checks. Complete chain = screen 1 open. |
| «جرّب» screens 2… | The simulator views that **show** the breaks, each with its own numeric predict items (the keys the chain withholds). A chain step's `sim` link opens them. |
| «افهم» | The formulas behind the breaks, worked examples with backward fading, and the summary table again. Each part waits for its screen (one locked card, D-082). |
| «تحقّق» | Seeded items on the numbers (spaced review generators) and one MCQ on the chain's reasoning («لماذا يُحمى 2000 kVA بقاطع لا بمصاهر؟»). |
| «للمتقدمين» | What the chain skipped (residual vs core-balance, CT location, take-over current, relay power, other ANSI functions) and what the model leaves out. |
| «في الشبكة» | Where the chain meets the game, and links to the labs and exhibits it builds on. |

## 5. Retrofitting the existing labs

Two ways, and when to use each:

- **A. An opening chain screen** (screen 0 «السلسلة») in front of a lab's existing screens. The lab keeps its reviewed screens, items and keys; the chain adds the "why does this part exist" story and links each break to the screen that shows it. Cost: strings + one `ButSoChain` + a gate key. Risk: low (no item changes); the no-key rule must be checked against the lab's existing keys.
- **B. Rewriting the screens as the chain** (each screen = one or two steps). Stronger, but it moves predict items, keys and evidence, so it re-opens the lab's review rounds.

Recommendation: **A for every released lab**, B only where a lab's subject is itself a build-up (protection, switchgear). Candidate chains, in order of fit:

| Lab | Chain (goal → breaks) | Fit |
|---|---|---|
| `idmt` | trip on a fault → instant threshold trips on inrush → delay → fixed delay wrong for both ends → inverse curve → two relays trip together → grading margin → margin at max only fails for mixed shapes → sweep | very good (continues `tprot`) |
| `cable` | carry the load → conductor overheats → bigger section → voltage drop at the end → section by ΔU → fault heats it adiabatically → section by I²t → screen carries earth-fault current → screen rating | very good |
| `earth` | let fault current return → neutral floating → earth it → touch voltage at the kiosk → electrode resistance → one rod not enough → more rods / spacing → transferred potential → separate earths, safety rules | good (no shock criterion, O-1) |
| `sc` | know the fault current → Ohm's law with the source → cable adds impedance → transformer adds uk → earth fault differs (NER) → max and min cases (c, R at 20 °C) | good |
| `tx` | change 13.8 kV to 400 V → turns ratio → load drops the voltage (uk) → taps → losses → Dyn11 for unbalance and earth faults → paralleling needs same group | good |
| `rel` | restore after a fault → crews drive and switch → long outages → FPIs → remote switches → FLISR | good |
| `pv`, `load`, `power`, `3ph` | shorter chains (3–6 steps) | fair |

Roll-out: one lab per round, each with its own review round (the chain's text is new teaching content); `idmt` and `cable` first.

### 5.1 Steps that wait for a screen (`needs`, D-088)

When a lab's own predict items already ask for a break (cable: hotter soil lowers the rating, voltage limits a long feeder, I²t…), the chain step names that screen in `needs`. It waits, and a button opens the screen; after the screen's items have had their attempt, the step opens. The screen's items are then the step's prediction, and the chain never states their answer first. `OpeningChain` (src/lab/kit/OpeningChain.tsx) packs this, with shared labels, for every retrofit.

## 6. Writing checklist (for each new chain)

1. Write the goal sentence; read it aloud; does every later step serve it?
2. Write the simplest build. Would a new engineer try it?
3. For each step: is the break a consequence someone can picture? Is the fix exactly one thing? Is the name only in the fix?
4. Which breaks can the simulator show? Link them (`sim`) and make the screen's lamps or curves show exactly that break.
5. Which breaks get a predict check? Give each wrong option a note that names the misconception.
6. Search the chain's text for every key of the lab's items; remove any you find.
7. Source every rule a fix states; mark assumptions.
8. Arabic first; run the bidi test; avoid "word = run".
9. Close with the result sentence and the summary table.
