# LIMITS — what is simplified, what is unverified, what is left out

_Platform round, 2026-12-04. Kept current with docs/DECISIONS.md. Arabic summary at the end._

The rule behind this file: a learner or an engineer must be able to see where the model stops. Every item names where it shows in the app (if it does) and where it is recorded.

## 1. Simplified (deliberately, and labelled in the app)

| What | Simplification | Where the learner sees it | Record |
|---|---|---|---|
| Game network | Solved balanced per phase, except during unbalanced faults (SLG, DLG, LL); no LV phase-by-phase loads | Model notes; 3ph lab «في الشبكة» honest note | FIDELITY F9, 3ph.md §7 |
| Short circuit, game call | c = 1.0, operating R, no KT, no transformer in the MV calculation | sc lab names it «حساب اللعبة» next to «الحالة القصوى IEC 60909» | D-033, D-045 |
| Short circuit, labs | Simplified IEC 60909: equivalent source, radial feeder, Dyn11 only, κ method C; no motors, generators or 3-winding transformers | sc «للمتقدمين»; exam badge «تطبيقي · فوق FE» | sc.md §9–§10 |
| Minimum case, game path | Earth faults heat R1 only (IEC asks for R0 too) | — (the labs heat R0 when θe is given) | D-040, VALIDATION §7b D-1 |
| IDMT relays | IEC/IEEE curves, instantaneous reset, cap at 20·Is (vendor convention), start from 1.1·Is | IDMT lab band and cap labels | idmt.md, D-041 |
| Grading margin | CTI 0.3 s includes the breaker; margin swept at 80 points (the review found a 0.004 s gap on one mixed pair; verdicts unchanged) | IDMT C5–C7 | REVIEW-idmt-lab E-1 |
| Tee-off relay T | Hypothetical (the game's tee-offs use switches and fuses) | IDMT «الفكرة» note | idmt.md §4B |
| MV fuse curve | Illustrative, not a product curve; gG fuses as IEC 60269-1 gates only | IDMT «للمتقدمين» | idmt.md |
| Three-phase lab | Ideal sources, linear loads; harmonics described, not computed | 3ph «للمتقدمين» | 3ph.md |
| Complex entry | Learners enter magnitudes; complex values are shown, not typed as R and X | sc E2/C2/C8 | D-043 (K-4a) |

## 2. Unverified or assumed (marked in the app with a source chip)

| Value | Status | Shown as | Record |
|---|---|---|---|
| Grid station fault level 450 MVA, R/X 0.07 | Assumption from snippets (KSA-31, KSA-02) | «شبكتك» values, source chip | params.ts `source-sk` |
| NER 1000 A | Assumption (common SEC practice, no public spec read) | chip «مفترض» | params.ts |
| Earth-fault indicator pickup 60 A in the game vs 25/50 A on the codex card | Open question for the owner | sc screen 2 names the game value | NEEDS-AHMAD §9 |
| LV discrimination window 0.4 s | Source to confirm | IDMT C4 lamp | NEEDS-AHMAD §9 |
| Cable ampacity 278 A vs 285 A | Owner pick pending (ENGINE_VERSION bump) | — | PLAN §11 |
| SEC transformer data (uk, P0, Pk) | From the SEC spec text as read in research/12; PDFs to re-check (Wayback) | transformer values | REPORT §9 U1 |
| Distribution Code 30 kA design level | Read at the customer connection point; no compliance claim made | sc «للمتقدمين» C-18 label | sc.md §10 item 6 |
| Arabic terms | Proposed table, owner sign-off pending | all labs | docs/terms.md, NEEDS-AHMAD §9 |
| NCEES FE E&C specification (July 2020) | To re-check before calling any item "FE level" | no FE badge is shown | PLAN §11 |

## 3. Left out (not in this release)

- Labs `power` (AC power and power factor) and `tx` (transformer): specified in PLAN §2 but not built in this round; the catalogue shows only built labs.
- Teacher presets (`?preset=`), the exam badge slot in the lab frame, accessible data tables for plots, digit grouping rule (review Minor items).
- «لماذا؟» links from the game into the sc and 3ph labs (only trips → IDMT exist).
- The planned ENGINE_VERSION bump (rating check at the maximum case, grading via the transformer SC, ampacity pick, mid-current grading case).
- "Mastered" skill level and transfer flag (progress v2).
- LV cable zero-sequence impedance (connection-point faults).
- Power-flow studies, transients and dynamics; accounts, servers, ads, AI, telemetry (out of scope by design).
- Real-learner testing: no think-aloud sessions have been run; the labs carry no claim of proven learning benefit.

## 4. Never claimed

- Official exam preparation, or any SCE, Qiyas, ETEC or NCEES affiliation.
- Compliance of any real installation with any code.
- Content from any employer: everything is built from public sources (research/SOURCES.md).

---

## بالعربية (ملخّص)

- **ما بُسّط:** اللعبة تحسب الشبكة متوازنة لكل طور إلا في الأعطال غير المتوازنة (طور–أرض، طوران–أرض، طور–طور)؛ حساب اللعبة للقصر بـ c = 1.0 دون KT، والمختبر يعرض بجانبه «الحالة القصوى IEC 60909» المبسّطة؛ منحنيات المرحّلات قياسية مع سقف 20·Is؛ مرحّل التفرّع في مختبر IDMT افتراضي؛ منحنى مصهر الجهد المتوسط توضيحي.
- **ما لم يُتحقق منه بعد:** مستوى القصر 450 MVA، ومقاومة التأريض 1000 A، وعتبة مؤشرات العطل الأرضي، ونافذة 0.4 s، والاختيار بين 278 و 285 A، وجدول المصطلحات العربية — كلها معلّمة في التطبيق ومذكورة في NEEDS-AHMAD.
- **ما تُرك لهذه النسخة:** مختبرا القدرة والمحوّل، وروابط «لماذا؟» إلى مختبري القصر والأطوار الثلاثة، وتحديث نسخة المحرك، ومستوى «متقن»، واختبار المختبرات مع متعلّمين حقيقيين.
- **ما لا ندّعيه أبدًا:** أنه إعداد رسمي لاختبار، أو صلة بأي جهة رسمية، أو مطابقة أي منشأة لأي كود.
