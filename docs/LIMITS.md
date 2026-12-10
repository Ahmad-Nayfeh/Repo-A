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
| Power lab | One frequency (60 Hz), sinusoidal voltage, linear loads; P held constant while correcting; displacement PF only (true PF, resonance and detuning described, not computed); no switching transients | power «للمتقدمين»; C13 shows that a bank's Q scales with U² | power.md §9 |
| Power lab cable case | 150 kW at 400 V on 0.2 km of 4×300 Al, R 0.130 Ω/km (SEC DPS 2004); reactance and voltage drop left out (losses only); no ampacity claim | power screen 3, source chip | power.md §3 |
| Game load power factor | Fixed 0.85 at every substation (DPS 2004 planning basis), no capacitor banks | power «في الشبكة» honest note | power.md §7 |
| Transformer lab | Balanced steady state at 60 Hz, equivalent star; magnetising branch left out of the voltage drop and the circulating current (P0 enters the efficiency only); same uk and ur on every tap; impedances referred to the LV side; SEC loss maxima used as the losses (they are limits, not typical values); constant-current load on screens 2 and 4, constant-impedance load on screen 6; thermal ageing only named, not computed; no inrush, saturation or harmonics | tx «للمتقدمين»; source chips «حدّ SEC الأقصى» | tx.md §9 |
| Tap changing | Off-load (de-energised) taps only, shown with the switch-off, isolate, prove dead and earth sequence; no live operation and no on-load tap changer | tx screen 4 | tx.md §0 |
| Reliability lab ring | Illustrative open ring (7 RMUs, 600 customers, loads and customer counts made up from the game layout); one repair time (6 h); night load = 62 % of peak; constant load during an outage for ENS; capacity check on head current only (no voltage drop); no lost communications, failed switches or second faults; no major event days | rel chips «قيم توضيحية» / «أزمنة افتراضية»; «للمتقدمين» | rel.md §9, D-057 |
| Reliability lab step times | Crew dispatch, manual operation, FPI reading and remote breaker operation are the game's assumed values; driving, operator review and automatic times are lab assumptions inside the DOE ranges (automatic < 1 min, operator-validated ≥ 5 min) | rel screen 1 chip | rel.md §0, §3 |
| Loading lab | IEC 60076-7:2005 equations at given parameters (SEC 45 K / 98 °C basis, gradient 18 K derived, IEC Table 5 distribution ONAN), one 500 kVA unit at the SEC loss maxima; Kraft paper assumed (SEC paper type not found); no moisture, oxygen or oil ageing (2018 edition not read); EV chargers balanced over the three phases (a single-phase charger counted as if spread); load shape = the game's summer shape (peak near 15:00, no separate evening AC peak); air = half-cosines between the July normals; no solar heating of the tank or kiosk (a sunlit unit runs hotter than shown); 10 kWh per car per day and the start windows are assumptions; no claim about a real transformer, the utility's loading guide governs | load honest note on every screen, chips «افتراض», balanced-EV note on screen 4, «للمتقدمين» | load.md §0, §9; D-061 |
| Cable lab | Ratings are given tables (SCC catalogue base × its own factors), never IEC 60287; tabulated points only; continuous rating for identical, equally loaded, flat-formation direct-buried 3-core cables; R at 90 °C at any load; voltage drop with all the load at the feeder end and the receiving end at nominal; adiabatic heating from 90 °C to 250 °C (no non-adiabatic factor); screen rating scaled by I²t only; cyclic rating (IEC 60853) named, not computed; the game's 278 A at 40 °C is a derived value pending the owner's pick (285 A by DPS) | cable source chips on every ampere figure, the 278 A card, «للمتقدمين» | cable.md §0, §9; D-062 |
| PV lab | Balanced three-phase steady state, one equivalent phase; all houses lumped at the feeder end as one constant-power bus; MV stiff at 13.8 kV, tap fixed (400 V, or 410 V as an option); cable R at 90 °C (rise slightly overstated at midday); PV = kWp × G/1000 × 0.7353 (PVGIS's yearly yield ÷ in-plane irradiation for this plane, all its losses lumped) with hourly PVGIS averages (no hourly temperature model, so noon output is slightly high; no clipping, clouds or dust); one assumed load profile; Q(V) as a steady operating point (no dynamics); protection as concepts only, no settings | pv screens 1–5, assumption chips «افتراض» on every plot that uses them | pv.md §9, D-064 |
| Earthing lab | Uniform soil; hemisphere electrode for the potential profile (a rod or mesh appears only through its resistance); one electrode in isolation (no grid-station electrode resistance, no coupling with other substations); steady 60 Hz values (no transients, no DC offset); fault current from the `sc` engine at the chosen distance with the substation electrode in the loop as a fault impedance s·R_E (3·s·R_E in the zero-sequence loop; no other fault resistance, the screen return path impedance-free, the grid-station electrode not modelled), so EPR stays below the phase voltage (review EARTH-I1); the share of 3I₀ entering the electrode is a free slider (opens at 100 %, an upper bound), not computed from screen and earth-return impedances; Dwight's formula for one rod; several rods only from SEC's Table 1 (100 Ω·m, 2.4 m as typed); no surface layer, body or shoes; transferred potential qualitative; no LV earthing systems (TN/TT/IT) or broken PEN; **no numeric shock criterion** (no tolerable voltage, body current, probability or safe/unsafe colour; owner decision O-1) | earth banner on every screen; chips «نموذج تعليمي: نصف كرة», «قيمة افتراضية للتمرين»; «للمتقدمين» | earth.md §0, §9; D-070 |
| Transformer gallery (3D, #/gallery/tx) | Generic shapes from the game's 500 kVA, 13.8 kV / 400 V unit, not to the scale of any product; conservator type chosen (hermetic described in text only); core as octagonal limbs (stepped section), windings as plain rings (no turns, cooling ducts, tappings, clamping frames, no internal tap-switch mechanism); porcelain bushings on the cover (many units use cable boxes or plug-in bushings); no Buchholz relay, thermometer pocket or pressure-relief device; oil shown only as its surface; one section colour for every cut solid; nothing animates (no flux, oil flow or tap operation); ratings and currents from the game data and SEC 51-SDMS-04 chips | page intro and «نموذج عام، لا يمثّل تصميم أي مصنّع»; the rating plate texture says generic; tap-changer safety note on the page | D-072 |
| Cable gallery (3D, #/gallery/cable) | The game's 13.8 kV cable as the Saudi Cable catalogue's 8.7/15 kV 3C 300 mm² Al, copper wire screen, unarmoured, PVC (pp. 118–119); conductor screen thickness derived from the printed diameters (≈ 0.95 mm), binder thickness and position (the catalogue lists the separation tape after the screen without saying where it sits), wire count and size (50 × 0.8 mm ≈ 25 mm² per core, as the catalogue's 300/25 means: p. 154 lists the single-core cable as 300/25 too) drawn; screen withstand 3.7 kA·1 s is one core's screen (conservative: the three bonded screens share the return current); drawn overall diameter 81.5 mm (catalogue ≈ 80 mm); cores drawn straight (real cores are laid up helically) and the conductor's inner strands as a rod; no copper contact tape over the wires, no water-blocking tapes; armour and bedding only described; stress control at terminations only a note, not drawn; field figures (2.1 / 1.5 kV/mm) from the coaxial formula at 7.97 kV with the derived radii; nothing animates | page intro, «نموذج عام، لا يمثّل تصميم أي مصنّع», «تقريبي» on derived sizes with the chip «تقريبي: مشتق أو مرسوم»; catalogue chip on the dimensions; safety note on the page | D-079 |
| Complex entry | Learners enter magnitudes; complex values are shown, not typed as R and X | sc E2/C2/C8 | D-043 (K-4a) |
| Spaced review | A fixed interval ladder (1, 3, 7, 21, 60 days), not an adaptive memory model; only skills with a seeded «تحقّق» generator are reviewed (about half of the lab skills); streaks earned in one lab sitting count as spaced; a skip test marks only the skills it tested (up to 3) | D-067 |

## 2. Unverified or assumed (marked in the app with a source chip)

| Value | Status | Shown as | Record |
|---|---|---|---|
| Grid station fault level 450 MVA, R/X 0.07 | Assumption from snippets (KSA-31, KSA-02) | «شبكتك» values, source chip | params.ts `source-sk` |
| NER 1000 A | Assumption (common SEC practice, no public spec read) | chip «مفترض» | params.ts |
| Earth-fault indicator pickup 60 A in the game vs 25/50 A on the codex card | Open question for the owner | sc screen 2 names the game value | NEEDS-AHMAD §9 |
| LV discrimination window 0.4 s | Source to confirm | IDMT C4 lamp | NEEDS-AHMAD §9 |
| Cable ampacity 278 A vs 285 A | Owner pick pending (ENGINE_VERSION bump) | — | PLAN §11 |
| SEC transformer data (uk, P0, Pk, taps, Dyn11, 13.8 kV / 400 V) | Verified: SEC 51-SDMS-04 Rev.02 public PDF re-read 2026-12-04 (§5.2.2 Table 3, §5.2.6 Table 5, all five tap positions, §5.2.7, §5.2.8, §11). Losses are maxima. A *typical* ±2×2.5 % range from IEC practice was not read in a primary source and is not shown | transformer values, source chips in the tx lab | tx.md §0, research/12 T12-f |
| Distribution Code 30 kA design level | Read at the customer connection point; no compliance claim made | sc «للمتقدمين» C-18 label | sc.md §10 item 6 |
| Power factor rule 0.95 lagging | Verified (Distribution Code June 2026 PC.5.2.5, public PDF, re-read 2026-12-04). It applies to MV customers, and to LV customers only where the operator requires it; the lab uses it as an exercise target on the LV side, not as a compliance statement. The 2022 tariff threshold (0.90) is snippet-only and not shown | rule card with source chip | power.md §0 |
| IEEE 1366 5-min boundary | An interruption of exactly 5.0 min is treated as momentary ("more than five minutes" is sustained); the exact boundary is not confirmed in a primary copy of the standard (research/07 GT-3, U) | rel «افهم» | rel.md §8 |
| SEC SAIDI/SAIFI | Absolute values not public; the 2024 changes (−17 % / −19 %) are press snippets only (S) and the 36.4 % automation share is from SEC's FY2024 results (V). No SEC index value is shown | rel «للمتقدمين», chips | rel.md §0 |
| Riyadh July air 29.4–43.4 °C (NOAA 1991–2020) and 36.9 °C mean (JMA 40438) | Vs: read 2026-12-04 through a secondary page quoting the primary tables; not read in the NOAA or JMA primary files | dated chips on load screen 1 (C2 solution) and screen 3 (intro) | load.md §0 |
| Residential summer peak timing | KSA-22 puts it near 15:00; the brief's "evening AC peak" was not confirmed and not modelled | load screen 3 intro | load.md §0, D-061 |
| Arabic terms | Proposed table, owner sign-off pending | all labs | docs/terms.md, NEEDS-AHMAD §9 |
| SEC PV connection standard v3.2 values (90–110 %, 380–420 V band use, Q capability 0.33 Pn, Q(V) points, reconnection, interface protection) | Read in the public v3.2 (2020); whether v3.2 is still current under SERA 2026 is open (X-U2) | chips ending «(2020)» | pv.md §0, §13 |
| SERA 2026 small-scale PV regulation | Read through a fetch summary; article numbers to re-read before release; no percentage limit found, so none is shown as current (ECRA 15 % / 3 % only as history) | dated chip (13 Nov 2026) | pv.md §13 |
| PV lab load profile, output factor 0.7353, 410 V busbar | Assumptions (A); no public SEC LV busbar value or Saudi residential profile found | «افتراض» chips | pv.md §0 |
| PVGIS June and December profiles | Fetched by the build round (PVGIS 5.3 DRcalc, 2026-12-04), not printed in the spec; March and totals as the spec prints them | PVGIS chip with the fetch date | D-064 |
| IEEE 1547 Cat B volt-var (S = 120 kVA assumed) | Secondary (EPRI slide), comparison only | Vs chip | pv.md V-23 |
| NCEES FE E&C specification (July 2020) | To re-check before calling any item "FE level" | no FE badge is shown | PLAN §11 |

## 3. Left out (not in this release)

- Lab `power` (AC power and power factor): built (docs/labs/power.md, D-050) but `ready: false` until its independent review rounds converge; it opens only with the developer flag. Lab `tx` (distribution transformer): built (docs/labs/tx.md, D-055) but `ready: false` until its independent review rounds converge; it opens only with the developer flag. Lab `rel` (reliability indices and FLISR): built (docs/labs/rel.md, D-057), `ready: false` on the same terms. Lab `load` (transformer loading in summer heat and EV charging): built (docs/labs/load.md, D-061), `ready: false` on the same terms. Lab `pv` (rooftop PV on LV feeders): built (docs/labs/pv.md, D-064), `ready: false` on the same terms.
- Teacher presets (`?preset=`), the exam badge slot in the lab frame, accessible data tables for plots, digit grouping rule (review Minor items).
- «لماذا؟» links from the game into the sc and 3ph labs (only trips → IDMT exist).
- The planned ENGINE_VERSION bump (rating check at the maximum case, grading via the transformer SC, ampacity pick, mid-current grading case).
- "Mastered" skill level and transfer flag (progress v2).
- LV cable zero-sequence impedance (connection-point faults).
- PV on LV: single-phase inverters, phase imbalance and the 16 A rule, broken neutral, harmonics and flicker, batteries, MV voltage rise from other feeders, protection settings (all named in the pv lab's «للمتقدمين» only).
- Power-flow studies, transients and dynamics; accounts, servers, ads, AI, telemetry (out of scope by design).
- Real-learner testing: no think-aloud sessions have been run; the labs carry no claim of proven learning benefit.

## 4. Never claimed

- Official exam preparation, or any SCE, Qiyas, ETEC or NCEES affiliation.
- Compliance of any real installation with any code.
- Content from any employer: everything is built from public sources (research/SOURCES.md).

---

## بالعربية (ملخّص)

- **ما بُسّط:** اللعبة تحسب الشبكة متوازنة لكل طور إلا في الأعطال غير المتوازنة (طور–أرض، طوران–أرض، طور–طور)؛ حساب اللعبة للقصر بـ c = 1.0 دون KT، والمختبر يعرض بجانبه «الحالة القصوى IEC 60909» المبسّطة؛ منحنيات المرحّلات قياسية مع سقف 20·Is؛ مرحّل التفرّع في مختبر IDMT افتراضي؛ منحنى مصهر الجهد المتوسط توضيحي؛ مختبر المحوّل يأخذ مفاقيد SEC القصوى قيمًا للمفاقيد، ويهمل فرع المغنطة في هبوط الجهد والتيار الدائر، ولا يحسب الشيخوخة الحرارية.
- **ما لم يُتحقق منه بعد:** مستوى القصر 450 MVA، ومقاومة التأريض 1000 A، وعتبة مؤشرات العطل الأرضي، ونافذة 0.4 s، والاختيار بين 278 و 285 A، وجدول المصطلحات العربية — كلها معلّمة في التطبيق ومذكورة في NEEDS-AHMAD.
- **ما تُرك لهذه النسخة:** مختبرا القدرة والمحوّل إلى أن تكتمل مراجعتهما المستقلة، وروابط «لماذا؟» إلى مختبري القصر والأطوار الثلاثة، وتحديث نسخة المحرك، ومستوى «متقن»، واختبار المختبرات مع متعلّمين حقيقيين.
- **ما لا ندّعيه أبدًا:** أنه إعداد رسمي لاختبار، أو صلة بأي جهة رسمية، أو مطابقة أي منشأة لأي كود.
