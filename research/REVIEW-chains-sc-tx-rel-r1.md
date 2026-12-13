# Review r1: the opening chains of `sc`, `tx` and `rel` (D-091, D-092, D-093)

_Independent review, 2026-12-13, against HEAD 178c8f5 on `claude/tayyar-platform`. Read first: docs/METHOD-but-so.md. Also read: `src/lab/{sc,tx,rel}/strings.ts` (the chains and every item), `ScLab.tsx` / `TxLab.tsx` / `RelLab.tsx` (`screenOpen`, gates, what each screen hides), `src/lab/kit/OpeningChain.tsx` and `ButSoChain.tsx`, `docs/labs/{sc,tx,rel}.md`, docs/terms.md (glossary), `tests/unit/opening-chains.test.ts` and `tests/e2e/opening-chains.spec.ts`._

Line numbers refer to HEAD 178c8f5.

## Summary

| Severity | Found | Fixed | Accepted (reason given) |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Important | 6 | 6 | 0 |
| Minor | 17 | 12 | 5 |

No step reveals an item's key before that item's first attempt. Every `needs` and `afterItems` value was checked against the item keys (section 4). The Important findings concern teaching: three fixes arrived without their break, and one step ran in the wrong order. One engineering claim was overstated and went against the lab's own screen 4.

## 1. Important findings (all fixed)

**I-1, tx `tap`: the break overstates the case and contradicts screen 4** (src/lab/tx/strings.ts:295). The chain said «فيخرج الجهد المنخفض عن حدوده ولو بلا حمل» / "the LV leaves its band even at no load". Screen 4 opens at 13.11 kV (5 % low), which gives 380 V at no load, and the lab's band is 380–420 V (`S.inBand`, Distribution Code PC.5.1.3.3). So the no-load voltage sits on the edge of the band, not outside it. It leaves the band once the load adds the transformer's own drop. **Fix:** «فيبدأ الجهد المنخفض بلا حمل عند أسفل حدوده، ويخرج منها حين يضيف الحمل هبوط المحوّل» / "starts at the bottom of its band at no load, and leaves it once the load adds the transformer's drop". This also ties the step back to step 4 (voltage drop). No tap direction is stated, so C10 and Q4 stay unanswered.

**I-2, tx `group`: the delta arrives without a break (M3)** (src/lab/tx/strings.ts:302–303). The break was "an LV earth fault needs a way back". The earthed star answers that break. The fix then added «وملف مثلث على الجهد المتوسط», a second part that answers no break in the chain. The reason was left out on purpose because it is Q5's and C14's key. As a result, the clause of the goal "without an LV fault becoming a danger to the network" was never answered. **Fix:** the step is split in two.
- `neutral` (needs 5): same break; the fix is the LV star with a brought-out, earthed neutral, named «نجمة بتعادل مؤرّض (yn)».
- `group` (needs 5, `afterItems: ['tx.q5']`): the earth-fault current in the LV star needs a balancing current in the MV winding. A star there either cannot carry it, so the fault current shrinks, or carries it as MV earth current, so the MV feeder may trip. The fix is a delta on MV, in which the balancing current circulates: the LV fault current stays high enough to see, and no earth current leaves on the MV lines. The name is «مجموعة التوصيل (Dyn)».

  This states C14's key (screen 5, already attempted) and Q5's key, so the step waits for Q5. Engineering: an unearthed MV star (Yyn) gives a high zero-sequence impedance, so the LV earth-fault current is reduced. An earthed MV star (YNyn) passes it to the MV side as 3I₀. A delta circulates it, so the LV phase-to-earth fault stays close to the three-phase value (sc C9) and the MV side sees two phases and no 3I₀ (sc C10, tx C14). The chain now has 9 steps. `result` names the star and the delta.

**I-3, tx `par`: "similar uk" arrives without a break (M3b)** (src/lab/tx/strings.ts:309–310). The break, "a difference in no-load voltage drives a current between them", explains the same ratio and the same group. A uk difference drives no circulating current; it sets how the load is shared. **Fix:** the break now also says «وتحت الحمل يقسم فرقُ جهدي الممانعة الحملَ بينهما على غير نسبة قدرتيهما» / "under load a difference in their impedance voltages splits the load out of proportion to their ratings". It does not say which unit takes more (C18's direction). The step still waits for Q6, whose own solution states the proportional-sharing rule.

**I-4, rel: the FPIs come after the logic they make possible, with the year steps in between** (src/lab/rel/strings.ts:280–307). Step 4 (automatic FLISR) said the logic "carries out the same steps within seconds". Step 7 then said the logic "does not know which cable to isolate", after two steps about a different subject (yearly indices, extra breaker). The FL in FLISR was taken for granted for three steps and then withdrawn. The unit test requires `needs` in screen order, so FPI (screen 3) cannot simply move before the indices (screen 2). **Fix:** the new order is NOP → isolating → remote → SAIDI/SAIFI → extra breaker → automatic FLISR → FPI → capacity.
- The year view now asks "which improvement helps most?" right after remote switching, which is what screen 2 measures (C4 adds the breaker *with remote switching*).
- `auto` waits for screen 3 (`needs: 3`; its `sim` still opens screen 1). Its break now reads "even with remote switching and the extra breaker, each command and its check take minutes…".
- Its fix names the three tasks (location, isolation, restoration), so the FPI step's break ("the logic does not see the fault itself") follows directly.
- The order matches the lab's own design: screen 2 hides the automatic year (`hideAuto`) until screen 3 is open.

**I-5, rel `mb`: step 2's break repeated as if new (M3b)** (src/lab/rel/strings.ts:295). Step 6's "any fault anywhere trips the head breaker, so the interruption reaches every customer on the feeder" restated step 2's break word for word. It did not say that this break had been left open by the switches. **Fix:** «المؤشرات تكشف الكسر الباقي من خطوة العزل: كل عطل… ما زال يقطع التيار عن كل مشتركي المغذّي، لأن المفاتيح لا تعمل إلا بعد أن يفصل قاطع المحطة…» / "The indices show the break left from the isolating step…". This also links the step to the indices step just before it.

**I-6, sc `ner`: the break gives no consequence** (src/lab/sc/strings.ts:193). "With solid earthing it comes close to the three-phase current" states a fact, not a problem. METHOD §1.3 asks for a consequence the learner can picture, and the NER exists only because of that consequence. **Fix:** «…فيزيد التلف في مكان العطل ويرتفع جهد الأجزاء المعدنية المؤرّضة» / "so it does more damage at the fault and raises the voltage on earthed metalwork" (damage and earth-potential rise are the standard reasons for resistance earthing; no number given).

## 2. Minor findings

| # | Where | Finding | Action |
|---|---|---|---|
| m-1 | sc/strings.ts:172 | `complex`: "adding magnitudes is wrong" does not say which way. | Fixed: "overstates the total impedance, and so understates the current" (avoids C9's word «أكبر»). |
| m-2 | sc/strings.ts:179 | `distance`: an observation, not a break. | Fixed: "one value for the whole feeder is not enough… switchgear near the station is chosen for the high value there, protection is set to see the low value at the far end of what it protects". |
| m-3 | sc/strings.ts:200 | `earthEl`: "trips slowly" leaves out the worse case. | Fixed: "and may not start at all if the fault path has resistance". |
| m-4 | sc/strings.ts:194 | After «فتضيف…» the fix is an object; «مقاومة» lacked the tanween the other steps carry. | Fixed: «مقاومةً». |
| m-5 | sc/strings.ts:172, 179 | «ممانعة المصدر» right after the step named «ممانعة الشبكة المغذّية». | Accepted: terms.md T35 allows «ممانعة المصدر» as the short form, and screen 3 uses it (`pu.zq`). |
| m-6 | tx/strings.ts:267 | `rated`: no consequence. | Fixed: "a cable or fuse chosen for one side's current is wrong for the other". |
| m-7 | tx/strings.ts:274–275 | `uk`: "only the unit limits the current" has no consequence; «ممانعة» lacked the tanween. | Fixed: "…if its impedance were very small the current would reach a level neither the switchgear nor the windings could withstand"; «ممانعةً». |
| m-8 | tx/strings.ts:289 | `loss`: "A split between no-load and load losses" is a bookkeeping step, not a fix. | Fixed: "a maximum in the specification for each…, so the core and windings are designed to keep each low". |
| m-9 | tx/strings.ts:297 | Name «مبدّل الجهد» differs from glossary T76 «مبدّل الجهد بلا حمل». | Fixed: «مبدّل الجهد بلا حمل» / "Off-load tap changer" (C12's stem already says off-load, so nothing leaks). |
| m-10 | tx/strings.ts:249 | `result` said only "a vector group that gives an earthed neutral". | Fixed with I-2: names the earthed star and the delta. |
| m-11 | rel/strings.ts:267 | `isolate`: the break does not follow from the NOP fix (why not just close the NOP?). | Fixed: "the feeder between the station breaker and the open point is one piece… and closing the open point would feed the fault from the other end". |
| m-12 | rel/strings.ts:268 | «مفاتيح حمل» differs from glossary T06 «مفتاح فصل الحمل». | Fixed: «مفاتيحَ فصل الحمل». |
| m-13 | rel/strings.ts:281–283 | FLISR is never spelled out (glossary T85). | Fixed in the `auto` fix: «تحديد موقع العطل وعزله واستعادة التغذية» / "fault location, isolation and service restoration". |
| m-14 | `gs.labtx.chain`, `gs.labrel.chain` | After the insert (tx) and the reorder (rel), a count stored under the old order could open a step whose new wait is not yet met (tx step 8 with Q5 unanswered). | Accepted: both chains are from today and have not been deployed. If they ship before this commit, rename the keys. |
| m-15 | rel `CHR.name` | The chapter title names FLISR before its step (M4). | Accepted: a chapter title, not a break. M4's unit test covers goal and start only. |
| m-16 | sc order | `pu` follows `earthEl` with a jump in subject. | Accepted: a new part of the network, in screen order. The break opens by placing the fault ("behind the transformer"). |
| m-17 | tx `loss` | Its break is not caused by the `reg` fix. | Accepted: METHOD M5 allows a cost or operations constraint. |

English strings were checked against the Arabic for every changed step. Each fix reads after "So you add…".

## 3. Engineering checks that passed (no change)

- **sc.** Source impedance from S″k. Complex sum (source R/X 0.07 against the 3×300 Al cable, where R > X). Not proportional to distance (C1). The IEC 60909 maximum case uses a higher c and R at 20 °C, as on screen 1 and in `S.iec`. 3Rn in the zero-sequence path. The residual current is the sum of the phase currents. Per-unit with a change of base. The LV earth fault behind a Dyn transformer gives no MV 3I₀ (C10: 618/618/0 A).
- **tx.** Turns ratio. Current inversely proportional to voltage (C1). uk as a share of rated voltage, set per rating by the specification. Drop from r, x and the load angle (C4, C5). Off-load MV-side changer set with the unit isolated (C12). Parallel conditions per IEC 60076-8 clause 6.
- **rel.** The LBS breaks no fault current, so it opens after the breaker trips (C1s). Select-before-execute. Momentary ≤ 5 min per IEEE 1366 (T80; the threshold itself stays out of the chain, so C3 and Q2 are not answered). The FPI rule "last flagged, first not flagged" (C7). Capacity check with partial restoration (C10). The two feeders come from grid stations A and B, as the lab draws them.

## 4. Answer leaks: wiring checked against item keys

| Lab | Step (after r1) | States | Item key | Waits for | OK |
|---|---|---|---|---|---|
| sc | source (check) | a source impedance exists | none (C2's stem gives Z_Q; its w01 note is a hint, not a key) | — | ✓ |
| sc | complex, distance, max | complex sum; not proportional; c and cold R | C1, C2 (method), C3 | screen 1 = C1, C2, C3 attempted | ✓ |
| sc | ner, earthEl | NER limits; earth element | C5 (≈1 kA), C6 | screen 2 = C5, C6 | ✓ (Q2's fall with distance is not stated) |
| sc | pu, mvSees | per-unit; no MV earth current | C8, C10 | screen 3 = C9, C10, C8 | ✓ (C9's «أكبر» absent) |
| tx | turns (check) | windings and ratio | none | — | ✓ |
| tx | rated, uk | LV current far higher | C1 | screen 1 | ✓ |
| tx | reg | voltage changes with load and PF | C4, C6 (direction not stated) | screen 2 | ✓ |
| tx | loss | two loss maxima | C7 ("equal… a third" absent) | screen 3 | ✓ |
| tx | tap | MV low, changer, unit off | C10, C12 (no direction) | screen 4 | ✓; Q4 not stated |
| tx | neutral | earthed LV star | C13, C14 not stated | screen 5 | ✓ |
| tx | group | delta circulates, no MV earth current | C14, Q5 | screen 5 **and Q5** (new) | ✓ |
| tx | par | three conditions (by elimination answers Q6) | Q6 | screen 6 and Q6 | ✓ |
| rel | nop (check) | open ring | none | — | ✓ |
| rel | isolate, remote | whole feeder off; switches after the trip | C1 | screen 1 | ✓ (C8's upstream reclose not stated: "returns in stages") |
| rel | indices, mb | per-customer indices; every fault reaches everyone | C4, C5 | screen 2 | ✓ (C6 CAIDI absent) |
| rel | auto | momentary in seconds | C3 | screen 3 (screen 1 already done) | ✓ |
| rel | fpi, cap | last flagged / first not; what fits returns | C7, C10 | screen 3 | ✓ |

## 5. Tests touched by the fixes

- `tests/unit/opening-chains.test.ts`, row `tx`: core words for `neutral` («تعادل», neutral); `group` now also includes «مثلث» and delta, so the delta is named only from its own fix on.
- `tests/e2e/opening-chains.spec.ts`, row `tx`: 9 steps; `tx.q5` and `tx.q6` set as attempted for the full walk.
