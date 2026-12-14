# Lab spec: `tprot` (Transformer protection: from the fuse to the relay · حماية المحوّل: من المصهر إلى المرحّل)

Status: **released 2026-12-11 (D-086)** after review rounds 1 (D-085) and 2 (converged). Pilot of the "but… so…" method (docs/METHOD-but-so.md).
Type: **concept lab** (predict first), opened by a chain screen.
Engine: `src/engine/tprot.ts` (deterministic, dmath only), reusing `protection.ts`, `coordination.ts`, `fuse.ts`; the maximum MV fault at the RMU from the `idmt` lab model (`maxFault(2)`, IEC max case, 12 189 A). Cross-check: `validation/check_tprot.py` (1 223 comparisons, P-01…P-13, G-01).
Terms: docs/terms.md §B3 (relay, fuse, striker), §B15 (new rows, pending owner sign-off).

## 0. Values, sources and status

| Value | Used as | Source | Status (chip) |
|---|---|---|---|
| In = S/(√3·13.8 kV); LV through-fault In/(uk + S/S″k), S″k 450 MVA (game) | currents | derived; uk from SEC 51-SDMS-04 (T12-h), 2000 kVA 6 % from IEC 60076-5 Table 1 (PF-36) | D / V |
| Inrush point 12·In for 0.1 s; 8–12·In empirical | fuse and relay check | PR-08 (ABB fuse selection), PR-23 / research/17 R17-04 | Vs |
| Inrush waveform (unipolar pulses, τ 0.1 s) | picture only | lab assumption | A «شكل توضيحي» |
| Withstand 2 s at the maximum through-fault | damage point | SEC 51-SDMS-04 Table 7 (research/12 T12-j); IEC 60076-5 | V |
| Withstand below that current: constant I²t, from 2·In | damage curve | lab assumption (shape of IEEE C57.109's frequent-fault curve; standard not read, its 2 s point confirmed by a secondary search) | A |
| MV back-up fuse t = 2/((I/2In_F)² − 1), I3 = 3·In_F, arc 10 ms | fuse curve | engine's illustrative generic fuse (research/21 D2.3) | A «منحنى توضيحي عام» |
| Ratings 31.5–100 A, 100 A largest | size break | lab assumption; makers: fuse-switch to 1600 kVA (R15-19) / 2000 kVA (R15-20) | A |
| Striker opens all three poles | chain step 3 | IEC 62271-105 (PR-09, R15-10) | V |
| Striker opening 0.1 s (30–100 ms) | fuse clearing between Imin and I3 | PR-11 | S |
| Phase setting ≥ 1.5·In; LV window 0.4 s | relay lamps | the game's grading rules (grading.ts); makers 1.1–1.3·In, LV short-time 0.2–0.4 s (R17-01) | A |
| I>> ≥ 1.3 × LV fault | relay lamp | GE P64x (R17-03) | Vs |
| CTI 0.3 s | grading lamp | PR-22/23 (`PR.cti`) | Vs |
| Feeder relay SI 400 A, TMS 0.1 (adjustable) | upstream | game params | A |
| SEC tee-off relay 50/51 + 50N/51N, self-powered, quicker than upstream, selective with LV | chain, sheets | SEC 32-SDMS-04 (R15-02) | V |
| Smart RMU: dual-powered relay, bushing CTs 300–600/1 5P15 15 VA, striker + coil | chain, sheets | SEC 32-SDMS-13 (R15-03) | V |
| ALF_eff = ALF·(R_CT + R_n)/(R_CT + R_b), E_ALF = ALF·I_sn·(R_CT + R_n) | CT screen | PR-12 (IEC 60044-1 / 61869-2 P class via ABB) | Vs |
| 5P10, 2.5 VA, R_CT 5 mΩ/turn, relay 0.1 / 3 VA, 3 m of 4 mm² Cu at 75 °C | CT screen | illustrative (the guide's worked example uses the same values; check_tprot G-01 reproduces its 3760 / 4873 / 6274 A) | A |
| Required accuracy max(2·I>>, 20·I>) | CT lamp | common maker rule (each maker states its own) | A |
| Wake-up 0.2 A, one phase | CT lamp | illustrative | A |
| Saturation sketch (flux limit √2·E_ALF, no magnetising current below it, no DC offset, no remanence) | CT plot | lab sketch model | A |
| Earth fault 20 A through a resistance | example marker | lab assumption | A |

**Not used from the owner's guide** (not found in a public source this round): "32-SDMS-11: 13.8 kV CT 200/1 5P10 2.5 VA" (research/17: 32-SDMS-11 NOT FOUND); the DES-P04 setting guide; the 2nd-harmonic level is shown only with the existing S chip (PR-27/28).

## 1. Objectives → SkillIds

| SkillId | Objective (ar) | Objective (en) |
|---|---|---|
| `tprot.chain` | تشرح لماذا يوجد كل جزء في حماية المحوّل: الكسر الذي يصلحه. | Explain why each part of transformer protection exists: the break it fixes. |
| `tprot.fuse` | تحسب In وتيار عطل الجهد المنخفض ونقطة الاندفاع، وتحكم على مصهر بالاندفاع والتحمّل والعطل الأرضي. | Compute In, the LV fault and the inrush point, and judge a fuse on inrush, withstand and earth fault. |
| `tprot.relay` | تضبط مرحّل التفرّع: فوق الحمل، يتحمّل الاندفاع، يترك عطل الجهد المنخفض، يحمي المحوّل، ومنسّق مع المغذّي. | Set a tee-off relay: above load, through inrush, leaving the LV fault, protecting the transformer, graded with the feeder. |
| `tprot.ct` | تحسب حدّ دقة محوّل التيار مع حِمله الحقيقي، وتفحص استيقاظ المرحّل ذاتي التغذية. | Compute a CT's accuracy limit with its real burden, and check a self-powered relay's wake-up. |

## 2. The chain (screen 1)

Goal: feed a 13.8/0.4 kV transformer from the ring; on a fault, disconnect it and only it, fast enough that nothing is damaged and nobody is hurt. Simplest build: the transformer straight on the cable.

| # | But… | So you add… | Name | Predict | Screen |
|---|---|---|---|---|---|
| 1 | No way to switch it off (to change the load or isolate it) without the whole feeder | a switch for load current | LBS | ✓ | — |
| 2 | The LBS cannot break fault current; the feeder breaker (named in the start box) cuts the street and its relay may not see a small transformer's fault | MV fuses (sand, current-limiting) | MV back-up fuse | ✓ | 2 |
| 3 | One blown fuse leaves two phases; motors overheat | striker → switch opens all three | striker, switch-fuse combination | ✓ | — |
| 4 | Inrush 8–12·In for tenths of a second melts a small fuse | a larger fuse chosen at 12·In / 0.1 s and 150 % | fuse selection rule | ✓ | 2 |
| 5 | For large transformers no fuse both rides inrush and fits the holder (inrush 5–15·In, falling a little with size, still growing in amperes) | vacuum breaker (arc out at current zero as the metal vapour condenses) | vacuum CB (VCB) | ✓ | 2 |
| 6 | A breaker has no senses | a relay | protection relay | — | — |
| 7 | The relay works at ~1 A, the conductor is at 13.8 kV | a magnetic, insulated copy | CT | ✓ | — |
| 8 | One instant threshold trips on inrush and on a fault just past the LV breaker, or misses overload | inverse-time curve | IDMT (51) | ✓ | 3 |
| 9 | A large MV fault still waits | instantaneous stage above 1.3 × LV fault and inrush | I>> (50) | — | 3 |
| 10 | A resistive earth fault is below load | 3I₀ element | 50N/51N | ✓ | — |
| 11 | A large current saturates the CT | class, ALF, light burden, ratio | accuracy class and ALF | ✓ | 4 |
| 12 | No power, no protection; batteries die silently | power from the CT | self-powered relay | — | — |
| 13 | Self-power needs a minimum current; no measurement or comms at no load | DC + CT | dual-powered relay | — | 4 |
| 14 | The normal trip coil needs DC too; on CT power only a small stored pulse is left | low-energy trip actuator beside the coil | two trip paths | — | — |
| 15 | The feeder relay sees the same fault | the feeder slower by a margin at every current | grading margin | ✓ | 3 |

Result: the CT senses, the relay decides, the breaker opens, the feeder is slower by the margin; qualified as RMUs whose tee-off is a breaker (SEC 32-SDMS-04), many RMUs stop at the fuse-switch of step 5. Summary table at the end (and in «افهم»).

## 3. Simulator screens (each opens after its predict items)

- **Screen 2, the fuse.** Predict: C1 the 500 kVA LV fault at 13.8 kV (**409.3 A**; wrong map: In/uk 418.4 accepted with a note, LV-side 14 120 A, In·uk); C2 the 1000 kVA inrush point (**502.0 A**, 12 × 41.837; In, 10·In, LV side). Then a TCC with the withstand curve, the feeder curve with its «بدء غير مضمون» band (400–440 A), the inrush dot, the LV-fault and 20 A earth markers; a device toggle «لا شيء / مصاهر», sizes 500/1000/1500/2000 kVA, fuses 31.5–100 A with the striker band (Imin…I3). Lamps (none): guaranteed start, inside the withstand, only the transformer (always off). Lamps (fuse): inrush, overload, LV fault inside the withstand, 20 A earth fault. Smallest fuse: 31.5 / 63 / 100 A, none for 2000 kVA. An inrush waveform (illustrative).
- **Screen 3, the relay.** Predict: C3 SI 65 A/TMS 0.1 at 672.4 A (**0.293 s**; TMS, In instead of Is, + breaker); C4 "tee-off instant, feeder 0.211 s by the formula, margin 0.3 s: sound?" (**no**; c4s: TMS 0.15 gives 0.316 s by the formula, 0.227/0.340 s with the curve flat above 20·Is). Controls: size, curve SI/VI/EI, I>, TMS, I>> on/off and value (opens at ⌈1.3·I_LV/50⌉·50), Ie>, feeder TMS. Six lamps: load, inrush, LV window (a fault just past the LV breaker, ≈ the terminal-fault current; the terminal fault itself is the tee-off's job, covered by the withstand lamp), withstand, upstream grading (sweep to 12 189 A, curves flat above 20·Is: chip TP.cap and a sentence saying the formula alone needs feeder TMS 0.175), 20 A earth with the start rule 1.1·Ie> ≤ 20 A. Defaults fail LV window, grading and earth; SI 65/0.15, I>> 900, Ie> 15, feeder 0.15 → all on.
- **Screen 4, the CT.** Predict: C5 100/1 5P10 2.5 VA R_CT 0.5 Ω burden 0.116 Ω (**4870 A**; nameplate 1000 A, R_CT left out); C6 secondary at a 20 A earth fault through 200/1 (**0.1 A**; fixes: 100/1, dual power, core-balance CT). Controls: ratio 50/100/200/400, relay 0.1 / 3 VA, fault current 0.5–21 kA. Plot: one cycle of ideal vs real secondary current. Readouts: R_CT, ALF_eff, accurate-up-to, required (from screen 3), secondary at Ie>, % the relay sees. Lamps: continuous, accuracy, wake-up on the 20 A earth-fault current itself (the energy is the fault current, not the setting): with the same 1.1 margin as the earth element only 50/1 (0.4 A) wakes; 100/1 gives exactly 0.2 A, «تكفي بالكاد».

## 4. Worked examples («افهم»)

E1 (1000 kVA): In 41.84 A → I_tf 672.4 A → inrush 502.0 A → withstand at I_tf **2.151 s** (last step blank). E2: M 10.34 → M^0.02 − 1 = 0.04782 → **0.439 s** → I>> ≥ **874.1 A** (last two blank). E3: ALF_eff **48.73** → **4873 A** → required **1800 A** (all blank).

## 5. «تحقّق»

QA (MCQ, `tprot.chain`): why 2000 kVA needs a breaker and relay. Seeded: q1 inrush point (sizes 300–2500 kVA, `tprot.fuse`), q2 SI relay time at the LV fault (36 cases, `tprot.relay`; shown only when screens 2 and 3 are open, because its 500 kVA instances print C1's key), q3 accurate-up-to current (16 cases, `tprot.ct`). All three feed the spaced review (src/review/bank.ts).

## 6. Links

«في الشبكة»: the game's tee-offs are switches and fuses; the feeder relay SI 400/0.1; links to `idmt` (C5 grading), `sc` (screen 3), `tx`, `load`, and the RMU, transformer and package-substation exhibits.

## 9. Limits

See docs/LIMITS.md (row "Transformer protection lab"): illustrative fuse and CT, simplified withstand shape, three-phase symmetrical currents only, no inrush restraint computed, no DC offset or remanence, no take-over current, no self-power start-up time, the LV phase-to-phase case (2:1:1 on the MV side) not drawn.

## 11. Cross-check (validation/check_tprot.py)

P-01 currents · P-02 withstand · P-03 feeder only · P-04 fuse checks (6 ratings × 4 sizes) · P-05 smallest fuse · P-06 relay lamps and worst margin (45 settings) · P-07 CT ALF_eff, E_ALF · P-08 saturation (re-implementation within 2e-3, analytic onset exact, perfect copy below the limit) · P-09 wire · P-10 inrush wave · P-11…P-13 seeded instances recomputed from their own prompts · P-14 the flat-above-20·Is convention computed both ways (C4 0.211/0.227 s, c4s 0.316/0.340 s, recipe passes capped and needs TMS 0.175 uncapped) and the texts that must say so · P-15 wake on the fault current · G-01 the guide's worked example 3760 / 4873 / 6274 A.

## Teaching template (D-097)

This lab is a pilot of docs/TEACHING-RULES.md: overview and symbol table above the steps (src/lab/tprot/teach.ts `SYMS`), «افهم» as topic list → one section per topic (case card, step-by-step formulas from src/lab/tprot/tprot.texmap with `\st{n}{…}`, assumptions and notes labelled, the worked example with its inputs first, waiting for its screen) → «كيف تستخدم هذا». Engine numbers, item keys, gates and evidence are unchanged. Tests: tests/unit/teaching-rules.test.ts, tests/e2e/teaching.spec.ts.
