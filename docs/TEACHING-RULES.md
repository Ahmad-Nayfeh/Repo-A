# TEACHING RULES: how every Tayyar page teaches

_D-097, 2026-12-14, owner request. Applies to every lab, the app pages and the website text, and to all new work. The
"but… so…" build-up (docs/METHOD-but-so.md) stays: it is the story of why each part exists; these rules are the frame
around it. Audit of the current state and the phases of the retrofit: research/AUDIT-teaching-rules.md._

Teaching is **general by default**: a method plus a worked example, never theory alone, and never a real customer or
project. Each rule below says what it means in this app, which kit piece implements it (src/lab/kit/), and how it is
tested. The kit's wording lives in one file (src/lab/kit/templateText.ts) so every lab says the same thing the same way.

## The twelve rules

| # | Rule | What it means here | Kit | Tested by |
|---|---|---|---|---|
| 1 | **Define every symbol and term from the start**: how it is calculated and where its value comes from. | Each lab has a symbol table: symbol · meaning · unit · how obtained (given, measured, calculated, chosen, constant, assumed) · usual source document. It is in the lab's overview, above the steps, and each formula carries its own table. | `SymbolTable`, `LabOverview` (in `LabShell` `overview`), `StepFormula` | `teaching-rules.test.ts`: every table entry complete; every symbol a formula uses has an entry (from the texmap's `\st` terms); `teaching.spec.ts`: the overview comes before the steps and every column is filled. |
| 2 | **Related cases as one general formula**, each case a variant, only when they truly share one. | One formula with a variants table (IDMT curves SI/VI/EI share one formula and differ in k and α). Do not force unrelated formulas together. | `StepFormula` + a variants table in the lab | Review rule (audit lists candidates). |
| 3 | **Formulas use symbols only.** Numbers appear only in worked examples, showing how each limit is built (base × margin = limit). Constants that belong to the formula (√3, 1, the standard's own constants) may stay. | Texmap entries are symbols wrapped in `\st{n}{…}`; values live in the worked example's inputs; a margin is its own symbol (m_hs, m_1), and the limit is a step marked «حدّ مبني». | `StepFormula`, `WorkedExample` (`limit: true`) | `teaching-rules.test.ts`: nothing but allowed constants and layout outside the symbols. |
| 4 | **Worked examples: all inputs first in one format, then the calculation step by step.** | An «المدخلات» block, each line «symbol = value unit · usual source», then «الحساب خطوة بخطوة»: each step shows its symbolic form, then the numbers. Fading, checking and evidence are unchanged. | `WorkedExample` (= `FadedSteps` with `inputs`; `NStep.sym`) | `teaching.spec.ts`: inputs listed, each with a source, before the first step. |
| 5 | **Name the usual source document of each number**: SLD, manual, nameplate, datasheet, standard, network study, setting sheet, test report, or "an assumption of this lab". | The inputs and the symbol tables carry the document type; `SourceChip` still carries the specific source ID and its status. | `DOC` labels, `SourceChip` | Unit test: every symbol names at least one document; an assumed value names the assumption. |
| 6 | **No ambiguous words**; labels say exactly what they mean. | "Fault current at the LV terminals as seen on the 13.8 kV side", not "LV fault". Words such as «تقريبًا، قليلًا، نحو، بعض» / "about, a little, some" need a value, a tolerance or a source next to them. | Review (wording) | Audit word list (heuristic) per phase; review round. |
| 7 | **Check order and logic before presenting.** | A symbol is defined before it is used; a topic uses only what earlier topics built; each step of a formula adds one term. | `TopicList`, `Topic` order; `\st` order | Unit test: steps add the formula's symbols in order; review. |
| 8 | **Each case gets its scenario, what is involved, and what it decides.** | One case card per topic: «ما يحدث» · «ما يدخل فيها» · «ما الذي تقرّره». | `CaseCard` | `teaching.spec.ts`: one card per topic. |
| 9 | **One template**: same layout, labels and wording in every lab; a fix goes everywhere it fits. | All template text comes from templateText.ts; kit fixes (current-step highlight, 44 px choices, slider value highlight) apply to every lab at once. | `templateText.ts`, the kit | Unit test: every template label in both languages. |
| 10 | **Overview first, one section per topic, then a how-to-use summary.** | Overview above the steps; «افهم» = topic list → one section per topic (with a transition line from the previous one) → «كيف تستخدم هذا». The «لكن… لذلك…» chain stays the build-up in «جرّب». | `LabOverview`, `TopicList`, `Topic` (`bridge`), `HowTo` | `teaching.spec.ts`: order of the parts; a transition line on every topic after the first. |
| 11 | **Label assumptions as assumptions; stricter or optional checks as plain notes.** | «افتراض» (dashed amber border) and «ملاحظة» (solid border, blue edge): distinct by border style and label, not colour alone. | `Note kind="assume"`, `Note kind="note"` | `teaching.spec.ts`: both kinds present and visually distinct. |
| 12 | **Use "-", never an en dash (–) or em dash (—)** in user-facing text. | Every string literal, template text and JSX text in src/, and index.html. | `scripts/dashes.mjs` (`--fix` replaces) | `teaching-rules.test.ts` fails on any dash. |

## Focus aids (extras of the same request)

| Aid | What it means here | Kit | Tested by |
|---|---|---|---|
| Highlight what changes | The term a formula step adds is highlighted in the formula and its row in the formula's symbol table; the current step of a worked example is highlighted; the value a slider is changing is highlighted while it has focus. | `StepFormula` (`.k-hl`, `.k-hl-row`), `FadedSteps` (`li.k-cur`), `.k-slider:focus-within output` | `teaching.spec.ts` |
| Step-by-step mode | «ابنِ المعادلة خطوة بخطوة»: the formula is built one term at a time, later terms shown as empty boxes; «الخطوة التالية» / «الخطوة السابقة» / «اعرض المعادلة كاملة». Keyboard: buttons keep their place and focus (aria-disabled at the ends); each step's caption is a polite live region. No animation, so reduced motion changes nothing. Built at build time from the texmap (`key.1` … `key.N`, scripts/vite/texsteps.mjs): no runtime cost. | `StepFormula` | `teaching.spec.ts`: keyboard walk, focus, caption per step, reduced motion. |
| Clear transitions | Each topic after the first opens with one line that says what was established and what comes next. | `Topic` `bridge` | `teaching.spec.ts` |
| Keep the build-up and the section themes | The «لكن… لذلك…» chains are unchanged; the template uses the section's own tokens (D-095). | - | Existing chain tests; sections-contrast test. |

## How a lab adopts the template (checklist)

1. `src/lab/<id>/teach.ts`: `OVERVIEW`, `SYMS`, `FORMULAS`, `TOPICS` (title, `bridge`, `case`), `NOTES`, `HOWTO`, `WORKED`. No digit that is an item key (METHOD M8); the unit test lists the keys.
2. `src/lab/<id>/<id>.texmap`: every term in `\st{n}{…}`, symbols only; one `FORMULAS` entry per texmap key.
3. Lab: `LabShell overview={<LabOverview …/>}`; «افهم» = `TopicList` → `Topic` × n (`CaseCard`, text, `StepFormula`s, `Note`s, `WorkedExample` waiting for its screen) → locked card → `HowTo`. A topic's prose and worked example wait for its screen (or its item); in a predict-first lab whose formulas answer a «جرّب» item outright (cable, tx), the formulas and notes wait too, and only the title, the transition line and the case card are open (D-099). The texts that are open before the screens hold no item key (unit test).
4. Every `FadedSteps` gets `inputs` and a `sym` per step; built limits get `limit: true`.
5. Remove the lab from `LATER` in tests/unit/teaching-rules.test.ts and add it to `PILOTS`; add it to tests/e2e/teaching.spec.ts.
6. Arabic first; bidi test; no dash; phone rules (text ≥ 14 px, targets ≥ 44 px); axe.

## Writing rules of thumb

- A symbol's printed form is the same everywhere: table, caption, inputs, prose (`I_n`, `S″k`, `I>>`).
- Say what a value is for, not only what it is: "what it decides".
- A number in prose is either an example value (then it is in a worked example) or a cited value (then it has its source next to it).
- Never name a real customer, site or project; scenarios are typical ("a housing district", "an RMU tee-off").
