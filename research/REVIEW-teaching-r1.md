# Review r1: the teaching template and its two pilot labs (tprot, sc)

_2026-12-14, D-097. **Self-review, not independent.** The task asked for one fresh reviewer subagent; this session has
no tool to start a subagent, so the review was done by the same session, working from the rules (docs/TEACHING-RULES.md),
the code and the phone screenshots rather than from its own notes. Treat it as round 0.5: an independent round should
follow before the phase 2 labs reuse the kit (listed in docs/STATUS.md)._

Scope: src/lab/kit/template.tsx, template.css, templateText.ts, the `FadedSteps` changes in teach.tsx, scripts/vite/texsteps.mjs,
src/lab/tprot/{teach.ts, tprot.texmap, TprotLab.tsx}, src/lab/sc/{teach.ts, sc.texmap, ScLab.tsx}, tests/unit/teaching-rules.test.ts,
tests/e2e/teaching.spec.ts. Screens read at 390 × 844 (dsf 2, Arabic, light): symbol table, step-by-step formula half
way, worked example, how-to-use, sc topic 2, sc worked examples in «جرّب» and «افهم».

Angles: teaching (rules 1-12, focus aids), engineering (every formula and every input re-derived), Arabic, accessibility.

## Critical

None found.

## Important (all fixed before the commit)

| # | Angle | Finding | Fix |
|---|---|---|---|
| I-1 | Engineering | sc: the zero-sequence capacitance was described as part of Z_0L (a series term), and a note said "included in Z_0L". The engine puts the network C0 in parallel with the zero-sequence path (Thevenin value), so the text was physically wrong. | Z_0L is now the cable alone; Z_0's meaning says the lab's value holds the capacitance in parallel; the note says so too. |
| I-2 | Engineering | tprot: R_w was "the wires there and back", but the lab's CT data (TP.ctIllus) give 3 m of 4 mm² Cu at 0.016 Ω, which is the loop at operating temperature, not 3 m each way. | R_w is "the wiring loop (whole length, there and back)", obtained from the loop length and section at operating temperature. |
| I-3 | Teaching (rule 5) | sc: the input "c = 1.0" named the standard as its source; c = 1.0 is the game call's choice, the standard sets the maximum-case values. | Source "an assumption of this lab" with the note "(the game call; the standard sets the maximum-case values)". |
| I-4 | Accessibility | `StepFormula`: the live region was mounted together with the first step's caption, so a screen reader could miss step 1 (a live region inserted with its content is often not announced). | One visually hidden live region, always mounted; the visible caption is not live. |
| I-5 | Accessibility (44 px) | sc «افهم»: the transformer-size choices in the IEC corrections explorer were 40 px high. The cause was global (`.k-choice { min-height: 40px }`), and the layout guard did not see it because it skips the hidden radio inside each label. | `.k-choice` is 44 px in every lab (rule 9: one fix everywhere); the template e2e measures a radio by its label. |
| I-6 | M8 (no key leak) | sc: the topic 2 prose (`S.u[2]`) said the NER limits the current "to about 1 kA", the wording of C5's key option, and the template shows «افهم» before the screens are answered. | Now "limits the current strongly"; the template texts are checked against the item keys and C9's key word in the unit test. |
| I-7 | Teaching (rule 6, Arabic) | Case cards: the title "حالة: …" followed by a row labelled «الحالة» read as the same word twice. | The row label is «ما يحدث» (Scenario). |

## Minor

| # | Angle | Finding | Status |
|---|---|---|---|
| m-1 | Layout | Symbol cards on phones were tall (every field on its own labelled line). | Fixed: label and value on one line, meaning first without a label. |
| m-2 | Layout | In worked examples the symbolic line was a left-aligned block while the numeric line followed the Arabic start edge. | Fixed: both are inline LTR islands on the start edge. |
| m-3 | Kit | `butso.css` keyed reduced motion on `data-motion='reduced'`, but the app sets `'reduce'` (the media query fallback covered most cases). | Fixed in the kit (all chains). |
| m-4 | Teaching (rule 2) | sc shows three-phase and phase-to-earth as separate formulas; they share one sequence-network form. | Open, phase 2 (audit). |
| m-5 | Teaching (rule 5) | sc has no `SourceChip`; sources now travel with the inputs and symbols, but the canonical source IDs of S″k, R/X and the NER rating are not shown. | Open, phase 2 (audit). |
| m-6 | Teaching (rule 6) | Older strings in both pilots still use «نحو» / "about" next to cited values; most are correct, some lack a tolerance. | Open, phase 2 word review (audit lists lines). |
| m-7 | Layout | The overview sits above the step tabs on every step; on a 390 px phone it pushes the tabs down by about one card. | Accepted: the symbol table is closed by default, and rule 1 asks for it at the start. |
| m-8 | Engineering | tprot «افهم» E3 now shows R_n and R_b as two given steps before the three steps the learner types; the old exercise had the learner type ALF_eff directly. Values, tolerance and evidence (`tprot.e3`) are unchanged. | Accepted (rule 4: each limit built from its parts). |

## Checked and found right

- Every formula re-derived: I_n, I_tf (pu on the transformer base with S_r/S″k for the source), t_w (I²t constant from I_n/u_k for t_k), IEC 60255-151 curve, I>> ≥ m_hs·I_tf, R_n, R_b, ALF_eff, I_acc, I_req; Z_Q = c·U²/S″k, Z_L = z'_L·ℓ, I″k3, R_N = U/(√3·I_N) (7.97 Ω, so 3R_N = 23.9 Ω as the lab states), Z_0, I″k1 = √3·c·U/|2Z_1 + Z_0|, I_b, z_T = u_k·S_b/S_r, I″k3 = I_b/|z|, K_T = 0.95·c_max/(1 + 0.6·x_T) (as src/engine/shortcircuit.ts).
- No engine number, item key, gate or storage key changed; the chain, screens and evidence are as before (tprot-lab, sc-lab, opening-chains e2e pass unchanged).
- Worked examples in «افهم» wait for their screens (tprot as before; sc now too, since its phase-to-earth example prints C5's value).
- Arabic: symbols in one printed form everywhere (I_n, S″k, I>>); every mixed string passes the bidi test; RTL order checked in the screenshots.
- No real customer or project named; scenarios are typical.
