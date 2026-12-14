# Lab spec: `sc` (Short circuit · القصر الكهربائي)

Status: **draft 1 (2026-12-04), Pedagogy team.** Follows PLAN §3.2 items 1–13 and §3.3. Staged in the **3 screens of PLAN §3.1**:
1. 3PH vs distance on the game feeder;
2. SLG vs 3PH with the NER;
3. through the Dyn11 to LV, with per-unit as the tool.

Type: **procedure lab** → worked example with backward fading opens each screen (research/25); predictions are used only inside challenges.
Terms: `docs/terms.md`. **kA is the main unit** (PLAN §3.2 item 13); values below 1 kA are shown as kA with amperes in brackets, e.g. «0.86 kA (855 A)».
Every number was computed by the engine on this branch (`shortcircuit.ts` game path `shortCircuit` and IEC path `shortCircuitExt`, `perunit.ts`, `protection.ts`). "Method" at the end says how. Re-checked after the 2026-12-04 edit to `shortcircuit.ts`: unchanged.

«شبكتك» values: S″k 450 MVA, R/X 0.07, z0/z1 = 1.0 at the source, NER 1000 A (Rn = 7.967 Ω), rest-of-network C0 16 380 nF; cable 3×300 Al: r 0.130 Ω/km (operating) / 0.100 Ω/km (20 °C), x 0.108, r0 1.9, x0 0.08 Ω/km, c0 273 nF/km; transformers 500 / 1000 / 1500 kVA Dyn11, uk 5 / 6 / 6 %, Pk 4.7 / 9.0 / 14.0 kW.
Two calculation settings are named on screen, never mixed silently:
- **«حساب اللعبة»**: c = 1.0, cable R at operating temperature (what the game uses);
- **«الحالة القصوى (IEC 60909)»**: c = 1.1, R at 20 °C.

---

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Objective (English) | Screen | research/28 transfer IDs |
|---|---|---|---|---|
| `sc.ik3` | تحسب تيار القصر الثلاثي I″k3 من ممانعة الشبكة المغذّية وممانعة الكابل، وتشرح لماذا يقل مع المسافة بغير تناسب. | Compute I″k3 from the source and cable impedances, and explain why it falls with distance, non-linearly. | 1 | — |
| `sc.earth` | تشرح لماذا عطل طور–أرض مع NER يبقى قرابة 1 kA أو أقل ويقل مع المسافة، ولماذا لا ترى مؤشرات الأرض عطلًا بلا 3I₀. | Explain why an SLG fault with an NER stays at about 1 kA or less and falls with distance, and why earth-only FPIs cannot see a fault with no 3I₀. | 2 | `sc.path` (FPI "where is the fault?" in the game) |
| `sc.pu` | تنقل الممانعات إلى قدرة أساس واحدة وتجمعها بنظام الوحدة النسبية عبر المحوّل. | Bring impedances to one base and add them across the transformer with the per-unit system. | 3 | — |
| `sc.lv` | تحسب تيار القصر عند أطراف الجهد المنخفض للمحوّل، وتشرح لماذا I″k1 > I″k3 هناك، وماذا يرى مرحّل 13.8 kV. | Compute the fault current at the transformer LV terminals, explain why I″k1 > I″k3 there, and what the 13.8 kV relay sees. | 3 | `tx.in` (shared with `tx`) |

## 2. Misconceptions and wrong-answer models

Evidence grades as in `idmt.md` §2. Values are the engine's answer to the wrong method.

| # | Wrong model | Code | Evidence | Computed wrong answer (vs correct) |
|---|---|---|---|---|
| W-01 | **Source impedance forgotten** (only the cable counts). | RT-sc2 | [C] | 2 km: **23.57 kA** vs 11.37 kA. (S″k 400 MVA, 3 km: 15.71 vs 8.81 kA.) |
| W-02 | **Line voltage used where phase voltage is needed** (no √3: 13 800/|Z|). | M6, RT-sc3 | [B] (M6: research/18; exam-prep sources) | 2 km: **19.69 kA** vs 11.37 kA. |
| W-03 | **Impedance magnitudes added arithmetically** (|Z_Q| + |Z_L|, ignoring that R/X differ). | — | [D] | 2 km: 0.4232 + 0.3380 Ω → **10.47 kA** vs 11.37 kA (8 % low). |
| W-04 | **"Fault current is the same anywhere on the feeder."** | RT-sc5 | [C] | 2 km: answers the busbar value **18.83 kA** vs 11.37 kA. |
| W-05 | **"Current falls in proportion to distance."** | [D] | [D] | Given 11.37 kA at 2 km, predicts **5.68 kA** at 4 km vs **7.84 kA** (the source impedance does not double). |
| W-06 | **"SLG is always the largest fault"** / "SLG equals 3PH". | RT-sc4 | [C] | 2 km with NER: SLG **0.86 kA (855 A)** vs 3PH 11.37 kA. Also: E/(3Rn) = **333 A** (I₀ reported as the fault current); E/Rn = **1 000 A** exactly (cable and source ignored; NER rating read as the fault current at every distance). |
| W-07 | **%/pu impedances added on different bases** (transformer uk not changed to S_base). | N12, RT-sc1 | [B] | 1500 kVA at 2 km: |z| 0.428 → **337 kA** vs 33.1 kA. |
| W-08 | **MV base current used at LV** (V_base not changed at the transformer). | N12, M9 | [B] | 1500 kVA: **960.5 A** vs 33.1 kA. (Note: 960.5 A is not random; it is close to the current the 13.8 kV relay sees, 1 039.6 A. The solution uses this to separate the two.) |
| W-09 | **I_base without √3** (S/V). | N12 | [B] | 1500 kVA: **57.4 kA** vs 33.1 kA. |
| W-10 | **"Infinite source" estimate taken as the answer** (I = In/uk). | — | [C] | 1500 kVA: **36.08 kA** vs 33.14 kA (+8.9 %). Accepted only as "a quick upper bound"; scored wrong against a 3 % tolerance with that message. |
| W-11 | **Load current added to fault current.** | RT-sc6 | [C] | Categorical (MCQ distractor). |
| W-12 | **c = 1.1 vs 1.0 confusion**: "the max case is always 10 % higher". | RT-sc7 | [C] | Busbar: **identical** (c cancels because Z_Q is derived from S″k with the same c); 2 km: ratio 1.072, not 1.1. |
| W-13 | **"At the LV terminals I″k1 < I″k3, as on the MV feeder."** | [D] | [D] | 1500 kVA, IEC max case: I″k1 **36.95 kA** > I″k3 35.87 kA (Z0T = ZT on the LV side). |
| W-14 | **"An LV earth fault shows up as earth current on the 13.8 kV side."** | `dy-ef` card | [C] | LV SLG behind 1500 kVA: MV side 618 / 618 / 0 A, **3I₀ = 0**. Earth element sees nothing; phase element 1.600 s. |

## 3. Opening move: worked example with backward fading (per screen)

Each screen starts with one full example (steps revealed on tap), then a second instance with the last step(s) blank, then the screen's challenge. Step ids are the `perunit.ts` / kit formula ids.

**Screen 1** (steps: SC.ZQ `Z_Q = c·U²/S″k` with R/X; SC.ZL `Z_L = (r + jx)·ℓ`; SC.sum complex sum; SC.Ik3 `I″k3 = c·U/(√3·|Z|)`):

| Instance | Z_Q (Ω) | Z_L (Ω) | Z (Ω) | I″k3 | Fills |
|---|---|---|---|---|---|
| E1 2 km (full) | 0.0296 + j0.4222 (|0.4232|) | 0.2600 + j0.2160 | 0.2896 + j0.6382, |0.7008| | **11.37 kA** | — |
| E2 3 km | same | 0.3900 + j0.3240 | 0.4196 + j0.7462, |0.8560| | **9.31 kA** | SC.Ik3 (this *is* challenge C2's first attempt) |

**Screen 2** (steps: SC.Z0 `Z0 = Z0,source + Z0,cable + 3Rn` (with C0); SC.Ik1 `I″k1 = √3·c·U/|2Z1 + Z0|`):

| Instance | 2Z1 | Z0 (incl. 3Rn = 23.902 Ω) | |2Z1 + Z0| | I″k1 | Fills |
|---|---|---|---|---|---|
| E1 2 km (full) | 0.5792 + j1.2764 | 27.308 − j3.037 | 27.94 | **0.86 kA (855 A)** | — |
| E2 0 km (busbar) | — | — | — | **1.01 kA (1 008 A)** | SC.Ik1 |

**Screen 3**: the per-unit chain of §4C is E1 (1500 kVA, RMU 2 km, full); E2 is 1000 kVA at the 3 km RMU with the last three steps (PU.changeBase, PU.sum, PU.Ik3) blank; challenge C8 then asks for the whole chain.

## 4. Worked example on «شبكتك»

### 4A. Screen 1: the research/28 §4.2 fixture (confirmed)

3PH bolted fault at the RMU 2 km from the grid station, «حساب اللعبة»:
1. Z_Q = 1.0 × 13.8²/450 = 0.4232 Ω at R/X 0.07 → 0.0296 + j0.4222 Ω.
2. Z_L = (0.130 + j0.108) × 2 = 0.2600 + j0.2160 Ω.
3. Z = 0.2896 + j0.6382 Ω; |Z| = 0.7008 Ω.
4. I″k3 = 13 800/(√3 × 0.7008) = **11.37 kA**. (Max case: 12.19 kA.)
5. Link: this current drives the feeder relay to M = 28.4 → capped 20 → 0.287 s (`idmt` E1).

Current vs distance (engine), game / max case, kA: 0 km 18.83 / 18.83 · 0.5 16.41 / 16.70 · 1 14.39 / 14.92 · 2 11.37 / 12.19 · 3 9.31 / 10.24 · 4 7.84 / 8.81 · 5 6.76 / 7.71 · 6 5.94 / 6.85 · 7 5.29 / 6.16 · 7.5 5.01 / 5.86.
The feeder relay reaches its 20·Is cap (8 kA) up to **3.88 km** (game) / 4.71 km (max case).

### 4B. Screen 2: SLG with the NER vs 3PH

1. Rn = 7 967 V/1 000 A = 7.967 Ω; in the zero-sequence path it appears as 3Rn = 23.90 Ω.
2. Z0 at 2 km = source (0.0296 + j0.4222) + cable (3.80 + j0.16) + 3Rn 23.90 Ω, with the network's C0 in parallel → 27.308 − j3.037 Ω (the engine's value; C0 changes both parts).
3. 2Z1 + Z0 = 27.887 − j1.761 Ω; |…| = 27.94 Ω.
4. I″k1 = 3 × 7 967/27.94 = **855 A** (0.86 kA), versus 3PH **11 369 A** at the same point.
5. 3I₀ = I″k1 = 855 A. The feeder earth element (SI 150 A, TMS 0.1) trips in 0.395 s; the phase element would need 0.914 s (`idmt` P6).

SLG vs distance (engine, NER): 0 km **1 008 A** · 1 km 926 A · 2 km 855 A · 3 km 795 A · 5 km 696 A · 7 km 619 A. The cable's zero-sequence resistance (1.9 Ω/km, [A] in `params.ts`) is not small next to 3Rn, so the "≈ 1 kA" of the plan holds only near the busbar. Without the network C0: 2 km 843 A (C0 adds about 13 A).
Solid earthing (daily condition G12): busbar 18.81 kA (≈ 3PH 18.83 kA); 2 km **5.00 kA**; 5 km 2.13 kA; 7 km 1.54 kA.
Other types at 2 km (game call): LL 9.85 kA (0.866 × 3PH, 3I₀ = 0); DLG 10.05 kA, 3I₀ 433 A.

### 4C. Screen 3: through the 1500 kVA Dyn11 to the LV terminals, per-unit

Per-unit chain («حساب اللعبة»: c = 1.0, no KT, operating R), S_base = 100 MVA. Recorded by `perunit.oneLine` with the formula ids shown:

| Step | id | Value |
|---|---|---|
| 1 | PU.Zbase / PU.Ibase (13.8 kV) | Z_base 1.9044 Ω; I_base 4 183.7 A |
| 2 | PU.zQ | 0.015518 + j0.221680 pu (bus: I″k 18 827 A) |
| 3 | PU.zCable (2 km) | 0.136526 + j0.113422 pu |
| 4 | PU.sum (to the RMU) | 0.152044 + j0.335101 pu, |z| 0.367981 → **11 369 A** (same as screen 1) |
| 5 | PU.zT (own rating 1.5 MVA) | uR = 14/1 500 = 0.933 %, uX = 5.927 % → 0.009333 + j0.059270 pu |
| 6 | PU.changeBase (×100/1.5) | 0.622222 + j3.951309 pu |
| 7 | PU.Vbase (0.4 kV side) | Z_base 0.0016 Ω; I_base 144 337.6 A |
| 8 | PU.sum (to LV) | 0.774266 + j4.286410 pu, |z| 4.355777 |
| 9 | PU.Ik3 | I″k3 = 144 337.6/4.355777 = **33.14 kA** |

Engine cross-check: `shortCircuitExt` with the same options gives 33 137.0 A (relative difference 2·10⁻¹⁶).

Then the IEC value, shown beside it (not instead of it):
- **IEC 60909 max case** (cQ 1.1, c 1.05 on LV, KT, R at 20 °C): I″k3 **35.87 kA**, I″k1 **36.95 kA** (ratio 1.030), κ 1.603, ip **81.3 kA**.
- KT = 0.95 × 1.05/(1 + 0.6 × 0.05927) = **0.963**. Without KT: 34.66 kA.
- Same with c = 1.0, no KT, R operating: I″k3 33.14 kA, I″k1 34.07 kA (I″k1 > I″k3 in both).

What the 13.8 kV feeder relay sees (engine, Dyn11 shift applied):
- LV 3PH: **1 039.6 A** in each phase, 3I₀ = 0 → phase element 0.726 s.
- LV SLG: **618 / 618 / 0 A**, 3I₀ = 0 → phase element 1.600 s; **earth element sees nothing**.
- Other sizes (max case): 1000 kVA I″k3 24.64 kA, I″k1 25.15 kA, MV side 714 / 421 A; 500 kVA 15.06 / 15.25 kA, MV side 437 / 255 A.

## 5. Challenges

| id | Screen | Type | Objective | Setup | Learner action | Predicate | Feedback |
|---|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `sc.ik3` | Plot shows I″k3 = 11.37 kA at 2 km; 4 km hidden. | Commit I″k3 at 4 km, then reveal the curve. | `abs(pred − 7.844)/7.844 ≤ 0.10` | 5.68 kA → W-05 ("the source impedance did not double"). |
| C2 | 1 | (ii) set-by-entry | `sc.ik3` | Hand calculation at 3 km: enter Z_L, Z, I″k3 (complex Z as R and X). | Enter each step. | final `abs(I − 9.307)/9.307 ≤ 0.03` | Wrong map: 15.71 (no source, W-01), 16.12 (no √3, W-02), 8.57 (arithmetic sum |Z_Q| + |Z_L| = 0.4232 + 0.5070 Ω, W-03), 18.83 (busbar, W-04). After 3 fails: §4A. |
| C3 | 1 | (ii) set-by-entry | `sc.ik3` | Distance slider (0–7.5 km). Target: the point where I″k3 falls to **8 kA = 20 × Is of the feeder relay**. | Drag to the distance. | `abs(d − 3.877) ≤ 0.10` (game call) | "Beyond 3.88 km the relay leaves its cap and slows" (`idmt` E2–E4). Max case: 4.71 km, shown after success. |
| C4 | 1 | (iii) open | — | S″k slider 250–600 MVA, c-factor toggle, operating/20 °C toggle. | Explore. | none | Notes: 21 kA switchgear rating reached at the busbar only above 501.9 MVA (G8); at the busbar c makes no difference (W-12). |
| C5 | 2 | (i) predict | `sc.earth` | Same 2 km fault, type switched to SLG, NER 1 000 A. | Choose: (a) about 11 kA like 3PH; (b) **about 1 kA or a little less**; (c) exactly 1 000 A at every distance; (d) 333 A. | answer = b | Engine 855 A. (a) W-06; (c) "1 000 A is the NER rating at zero impedance; the cable's r0 adds to 3Rn"; (d) "that is I₀; the fault current is 3I₀". |
| C6 | 2 | (i) predict | `sc.earth` | Ring view with earth-only FPIs between the grid station and the fault; fault type 3PH. | Which FPIs flag? (a) all up to the fault; (b) **none**; (c) only the nearest. | answer = b | 3I₀ = 0 exactly for 3PH and LL faults (engine branch i3i0 0.000). Link G4. |
| C7 | 2 | (iii) open | — | Earthing toggle NER / solid; distance slider. | Explore. | none | Solid: 5.00 kA at 2 km, and near the busbar SLG ≈ 3PH. |
| C8 | 3 | (ii) set-by-entry | `sc.pu` | The 9-step chain for **1000 kVA at the 3 km RMU**, steps 1–4 given. | Enter steps 5–9. | final `abs(I − 22474)/22474 ≤ 0.03`; step 6 `abs(|z_T| − 6.0) ≤ 0.05` | Wrong map: 285 kA (no base change, W-07); 651 A (MV I_base, W-08; "651 A is what the 13.8 kV relay sees"); 38.9 kA (no √3, W-09); 24.06 kA (infinite source, W-10). After 3 fails: §4C. Answer path: z to RMU 0.220306 + j0.391812 (9 307 A); z_T 0.009 + j0.059321 → 0.9 + j5.932116; total 1.120306 + j6.323928 → 22.47 kA. |
| C9 | 3 | (i) predict | `sc.lv` | 1500 kVA LV terminals, IEC max case. 3PH shown: 35.87 kA. | Commit: SLG at the same point is (a) **larger**; (b) about 58 % of it; (c) about 1 kA. | answer = a | 36.95 kA. Reason: Z0T = ZT on the LV side (delta HV winding blocks the source's zero-sequence; the LV star is solidly earthed), so 2Z1 + Z0 < 3Z1 when the source adds to Z1 but not to Z0. (b) is the MV-side phase current ratio (W-14); (c) W-06 carried over from screen 2. |
| C10 | 3 | (i) predict | `sc.lv` | Same LV SLG. | Commit what the 13.8 kV feeder relay sees: (a) 3I₀ ≈ 36 kA/34.5; (b) **current in two phases, no 3I₀**; (c) nothing at all. | answer = b | 618 / 618 / 0 A; phase element 1.600 s, earth element no start. Codex `dy-ef`. |
| C11 | 3 | (iii) open | — | Toggles: c 1.0 / 1.05, KT on/off, 20 °C / operating R; size 500 / 1000 / 1500 kVA. | Explore. | none | **KT shown as a calculation correction** (PLAN §3.2 item 13): «KT ليس جهازًا ولا خاصية للمحوّل؛ يصحّح المبالغة حين نستعمل cmax على ممانعة المحوّل». With c 1.05 and KT 0.963 both raise the current (KT < 1 lowers the transformer impedance): the effects add, about +5 % and +3.5 % (35.87 vs 34.66 kA without KT). An earlier draft said they "nearly cancel"; that was wrong (review round 2, S-C1). |

## 6. Quiz templates

Rules as `idmt.md` §6 (seeded values, 3 % tolerance, full worked solution after every answer, slip rule, Proficient = 3 in a row, one-tap English stem).

### 6.1 In-lab «تحقّق» (3 items)

**Q1 · `sc.ik3` · numeric.**
- Stem: «مستوى القصر في محطة التحويل {Sk} MVA و R/X = 0.07. عطل ثلاثي الأطوار على بعد {d} km على كابل 3×300 Al (0.130 + j0.108 Ω/km). احسب I″k3 بالـ kA (حساب اللعبة: c = 1.0).»
- English stem: "Fault level {Sk} MVA at the grid station, R/X 0.07. 3PH fault {d} km along a 3×300 Al cable (0.130 + j0.108 Ω/km). I″k3 in kA (c = 1.0)?"
- Ranges: Sk 250–600 MVA step 25; d 0.5–7 km step 0.5.
- Example instance: 400 MVA, 3 km → **8.81 kA** (Z_Q 0.4761 Ω; Z 0.4232 + j0.7989 Ω).
- Wrong map: 15.71 (W-01), 15.26 (W-02), 8.10 (W-03), 9.20 (R at 20 °C: "the game uses operating R"), 16.74 (busbar value, W-04).

**Q2 · `sc.earth` · MCQ.**
- Stem: «على شبكة 13.8 kV مؤرّضة عبر NER مقنّنة 1000 A، وقع عطل طور–أرض على بعد 5 km من المحطة. أي قيمة أقرب لتيار العطل؟»
- English stem: "13.8 kV network earthed through a 1 000 A NER. SLG fault 5 km from the station. Closest fault current?"
- (a) 6.8 kA (as 3PH) → W-06; (b) **0.70 kA** (engine 696 A); (c) exactly 1.00 kA → W-06 (NER rating); (d) 0.23 kA (I₀) → W-06 variant.
- Solution: §4B steps at 5 km.

**Q3 · `sc.lv` · numeric.**
- Stem: «محوّل {S} kVA، 13.8/0.4 kV، Dyn11، uk = {uk} %، موصول عند RMU تيار القصر عندها {Ik_rmu} kA. احسب I″k3 عند أطراف الجهد المنخفض (c = 1.0، استعمل نظام الوحدة النسبية).»
- English stem: "{S} kVA Dyn11 transformer, uk {uk} %, at an RMU with {Ik_rmu} kA. I″k3 at the LV terminals (c = 1.0, per-unit)?"
- Ranges: S ∈ {500, 1000, 1500}; RMU at d ∈ 1–5 km on «شبكتك» or a seeded S″k.
- Example instance: 1000 kVA at 3 km (RMU 9.31 kA) → **22.47 kA**.
- Wrong map: W-07, W-08, W-09, W-10 as C8.

### 6.2 Practice templates

| id | Skill | Form | Template | Answer / wrong map |
|---|---|---|---|---|
| P1 | `sc.ik3` | MCQ | «تيار القصر عند RMU على بعد 2 km مقارنة بقضيب التوزيع في المحطة:» English: "Fault current at an RMU 2 km out vs the station busbar:" (a) the same (W-04); (b) **smaller, about 60 %** (11.37 vs 18.83 kA); (c) smaller in proportion to distance (W-05); (d) larger, because load is added (W-11). | b |
| P2 | `sc.ik3` | MCQ | «حسبنا I″k3 عند قضيب المحطة مرة بـ c = 1.0 ومرة بـ c = 1.1. الفرق:» English: "I″k3 at the station busbar with c = 1.0 and with c = 1.1. Difference?" (a) 10 % (W-12); (b) **none** (Z_Q is derived from S″k with the same c); (c) 21 %. | b |
| P3 | `sc.ik3` | numeric | Distance where I″k3 equals a given value (inverse of Q1). Example: 8 kA at S″k 450 → 3.88 km. | ±0.1 km |
| P4 | `sc.earth` | numeric | SLG with NER at the busbar for a seeded NER rating (500–1 500 A). Example: 1 000 A NER → 1.01 kA (1 008 A, with C0). Accept 0.99–1.01 kA (E/Rn approximation within tolerance at the busbar only). | far-out seeds (d > 0) reject E/Rn (W-06). |
| P5 | `sc.earth` | MCQ | «مؤشرات مرور العطل من النوع الأرضي فقط. عطل طور–طور على المغذّي. ماذا تُظهر؟» English: "Earth-only FPIs; LL fault. What do they show?" (a) flag up to the fault; (b) **nothing** (3I₀ = 0); (c) flag beyond the fault. | b; links `sc.path` transfer. |
| P6 | `sc.pu` | numeric | Change of base: uk {uk} % on {S} kVA → pu on 100 MVA. Example: 6 % on 1 500 kVA → 4.0 pu. | 0.06 (W-07) |
| P7 | `sc.pu` | numeric | I_base at 0.4 kV for S_base 100 MVA → **144.3 kA**. | 250 kA (no √3, W-09) |
| P8 | `sc.lv` | MCQ | «لماذا يكون I″k1 أكبر من I″k3 عند أطراف الجهد المنخفض لمحوّل Dyn11؟» English: "Why is I″k1 larger than I″k3 at the LV terminals of a Dyn11 transformer?" (a) **the zero-sequence path is only the transformer (Z0T = ZT); the source does not add to it**; (b) because the LV voltage is lower; (c) because the NER is on the LV side (W: the NER is on 13.8 kV); (d) it is not; I″k1 is always smaller (W-13). | a |
| P9 | `sc.lv` | MCQ | LV SLG behind 1 000 kVA: what does the 13.8 kV earth element see? (a) **nothing**; (b) 3I₀ ≈ 421 A; (c) the full LV current divided by 34.5. | a (W-14) |

MCQ count with misconception distractors and an English stem: Q2, P1, P2, P5, P8, P9.

## 7. «في الشبكة»

| G-id | Situation | Seed(s) (free play, `#/play?v=&s=&d=`) | Sheet shows | Skill |
|---|---|---|---|---|
| G2 | Results "fault current … earth current …". | normal **s6** (3PH, 2.08 km, rf 0.03 Ω, **10.98 kA**); normal **s3** (4.44 km, 7.09 kA); normal **s20** (2.68 km, rf 0.49 Ω, 7.11 kA: fault resistance matters too) | Screen 1 with the player's distance and type pre-loaded; both "current at the breaker" and "fault current" (research/28 G2 (b)). | `sc.ik3` |
| G3 / G4 | FPIs flag up to the fault; earth-only FPIs blind to 3PH/LL. | any 3PH seed on a mixed/earth-only FPI difficulty (s6 normal) | Screen 2, C6. | `sc.earth` |
| G5 | SLG trips on the earth element. | normal **s28** (SLG 2.10 km, 3I₀ **843 A**); **s19** (1.34 km, 902 A); **s41** (0.50 km, 931 A); **s4** (DLG, 8.76 kA, 3I₀ 400 A) | Screen 2 SLG-vs-distance curve with the player's point. | `sc.earth` |
| G6 | Trips again on a trial close. | any G2 seed | κ and ip at that point (2 km: κ 1.271, ip 20.4 kA): «للمتقدمين». | — |
| G8 | 21 kA switchgear rating. | not reachable at 450 MVA (busbar 18.83 kA) | C4: needs S″k > 501.9 MVA. | `sc.ik3` |
| G11 | Transformer nameplate at an RMU. | any | Screen 3 with that unit's kVA and RMU distance. | `sc.lv` |
| G12 | Daily «تأريض مباشر». | daily **2026-12-11** (hard): SLG solid, 3I₀ **4.70 kA**, earth element at its cap, 287 ms. (Also 2026-12-04 DLG 3I₀ 2.39 kA.) | Screen 2 with the NER/solid toggle set to solid. **No link possible today**: replay links carry no date/condition (report). | `sc.earth` |
| G15 | SLD c10 "high-set below LV fault ≈ 1 000 A". | — | Screen 3 value 1 039.6 A for 1500 kVA at 2 km. | `sc.lv` |

## 8. Links

- **«لماذا؟» kinds**: `trip`, `tripAgain` (game; the payload rebuilds the scenario, so the lab gets distance, type, rf); `gradingCheck` (case currents for `lvWindow`/`hsReach`).
- **Codex idea card**: `dy-ef` (LV earth fault not seen by the HV EF element; from C10); `cb` and `ratings` link screen 1 (breaking I″k, making ip, 21 kA 1 s); `efi` links screen 2. Note for the `efi` card: the game uses an earth pickup of **60 A** ([A], `params.ts`), the card says 25/50 A; screen 2 names 60 A as the game's value.
- **Game addition** (research/28 §1.3, on Proficient in `sc.ik3` + `sc.earth`): engineer view fault-level readout per RMU (I″k3 max/min); nameplate «مستوى القصر هنا x kA مقابل 21 kA»; results gain κ, ip, Z1/Z0; the "near vs far fault" free-play preset.
- **Transfer items**: "where is the fault?" answered from FPIs → `sc.path` (counts as `sc.earth` evidence); SLD c10 → `sc.lv`.

## 9. Exam badge

**«تطبيقي · فوق FE»**. Never an FE badge. Sheet: "Not in the NCEES FE E&C spec (July 2020) [V] or ETEC EE standards [V]. The lab follows a simplified IEC 60909." research/28 §4.3 proposed «تطبيقي · IEC 60909 مبسّط»; the standard moves to the sheet (owner question).

## 10. Formulas and «للمتقدمين»

Formulas that end «افهم»:

```tex
I''_{k3}=\frac{c\,U}{\sqrt{3}\,\left|Z_Q+Z_L\right|}
```

```tex
I''_{k1}=\frac{\sqrt{3}\,c\,U}{\left|2Z_1+Z_0+3R_n\right|}
```

The per-unit relations (Z_base = U²/S_base, I_base = S_base/(√3·U), z_new = z_old·S_base/S_rated) appear as the step list of §4C, not as extra end formulas.

«للمتقدمين»:
1. κ and ip (κ = 1.02 + 0.98·e^(−3R/X); busbar κ 1.814, ip 48.3 kA; 2 km 1.271, 20.4 kA; LV 1500 kVA max 1.603, 81.3 kA); making vs breaking (codex `cb`).
2. Ith at 60 Hz (thermal equivalent; I²t of G7 conductor and screen damage, screen rating marked [A]).
3. KT in full: a calculation correction that, here, raises the current together with c (C11).
4. The c-factor toggle: max (1.1 MV / 1.05 LV) vs min (1.0 / 0.95) and why the busbar value does not move.
5. Max/min case: the min case in grading mode uses 0.5·S″k and LL faults.
6. **C-18 label**: the 1500 kVA LV-terminal value (35.9 kA, IEC max) is above the Distribution Code 2026 design level of 30 kA, but that level is **at the customer connection point**, after the LV cable. The label says «عند أطراف المحوّل، لا عند نقطة توصيل المشترك» and makes no compliance claim.
7. Other fault types (LL 0.866 × 3PH; DLG).

## 11. «للمدرّس» (optional)

- Why does the SLG current fall faster with distance in relative terms near the busbar on a solidly earthed network than on an NER network?
- The 13.8 kV relay sees 1 040 A for a 33 kA LV fault. What does that mean for discrimination with LV fuses?
- Presets: `?screen=1&d=2`, `?screen=2&earthing=solid`, `?screen=3&kva=1500`.

## 12. Opening state and prerequisites

- Opens on «شبكتك» («من غرفة التحكم»): screen 1, fault at 2 km, «حساب اللعبة».
- «تحتاج هذا» (non-blocking): **per-unit** refresher before screen 3 (bases are three-phase power and line-to-line voltage, so I_base has √3; V_base changes across the transformer, N12). Also a one-line √3 reminder on screen 1 (`3ph` comes later in the build order).

## 13. Lab-specific musts (PLAN §3.2 item 13)

| Must | Where |
|---|---|
| kA as the main unit | every readout; sub-kA shown as «0.86 kA (855 A)» |
| The reason I″k1 > I″k3 at the LV terminals (Z0T = ZT) | C9, P8, «الفكرة» paragraph 5 |
| KT shown as a calculation correction | C11, §10 item 3 |
| 3 staged screens | §3, §4A–4C, §5 |
| Per-unit as the tool on screen 3 (the `pu` lab lives here until it is built) | §4C, C8 |

## 14. Three-step flow content

### «جرّب»
- Screen 1 sim: one-line diagram (source → cable → RMU), distance slider, I″k3 vs distance plot in kA, the two calculation settings as a toggle.
- Opening move: screen 1 E1 (full), then E2 (last step blank).
- First challenge: **C1** (predict at 4 km), then C2, C3. Screens 2 and 3 follow the same pattern (E1/E2, then their challenges).

### «افهم»
«الفكرة» (5 paragraphs):

1. عند القصر لا يحدّ التيار إلا الممانعة بين المصدر ومكان العطل: ممانعة الشبكة المغذّية (من مستوى القصر في المحطة) ثم ممانعة الكابل. لذلك ابدأ دائمًا بالمصدر، ثم أضف الكابل.
2. الممانعتان تُجمعان كأعداد مركّبة، لا كأرقام عادية، لأن نسبة R/X تختلف بينهما. وكلما ابتعد العطل زادت ممانعة الكابل، فقلّ التيار، لكن ليس بالتناسب: ممانعة المصدر ثابتة لا تتضاعف مع المسافة.
3. في عطل طور–أرض يمرّ التيار في مسار التتابع الصفري، وفيه مقاومة تأريض التعادل (NER) مضروبة في 3. على شبكتنا تحدّ الـ NER التيار عند 1 kA تقريبًا قرب المحطة، ويقل مع المسافة لأن مقاومة الكابل الصفرية تضاف إليها. لذلك يفصل هذا العطل عنصر العطل الأرضي، لا عنصر الطور.
4. لنقل العطل عبر المحوّل نستعمل نظام الوحدة النسبية: نختار قدرة أساس واحدة، ونحوّل ممانعة المحوّل من قدرته المقنّنة إليها، فتجمع الممانعات على جانبي المحوّل مباشرة. الجهد الأساس يتغيّر عند المحوّل، وكذلك التيار الأساس.
5. عند أطراف الجهد المنخفض لمحوّل Dyn11 يكون عطل طور–أرض أكبر قليلًا من العطل الثلاثي، لأن مسار التتابع الصفري هناك هو المحوّل وحده (ملف الدلتا يحجب المصدر). أما مرحّل 13.8 kV فيرى هذا العطل تيارًا في طورين فقط بلا تيار متبقٍّ، فلا يراه عنصره الأرضي.

Then: §4A–4C worked examples (faded), the two formulas, challenges per screen.

### «تحقّق»
Q1, Q2, Q3 (§6.1), each followed by its full worked solution.

## 15. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Practice | Gate |
|---|---|---|---|---|
| `sc.ik3` | C1 (i), C2 (ii), C3 (ii) | Q1 | P1, P2, P3 | pass |
| `sc.earth` | C5 (i), C6 (i) | Q2 | P4, P5 | pass |
| `sc.pu` | C8 (ii) | — | P6, P7 | **pass under the reading in `idmt.md` §15** (practice counts as a quiz item) |
| `sc.lv` | C9 (i), C10 (i) | Q3 | P8, P9 | pass |
| (none) | C4, C7, C11 (iii) | — | — | (iii) needs no objective |

Q3 also exercises the per-unit chain, but it names only `sc.lv` (one objective per item). If the owner wants in-lab coverage of all four objectives, replace Q2 or split Q3.

## Method

Throwaway TypeScript scripts in the session scratchpad, run with `npx --no-install tsx`, importing the repo engine by absolute path:
- `shortCircuit` on a radial «شبكتك» equivalent built from `params.ts` (game call `{cFactor: 1.0, maxCase: false}`; max case `{cFactor: 1.1, maxCase: true}`);
- `shortCircuitExt` with `includeTransformers` for every LV and MV-side value (max IEC: `cQ 1.1, c 1.05, applyKT`; game-like: `c 1.0`, no KT, operating R);
- `perunit.oneLine` for the chain (equal to the engine to 2·10⁻¹⁶);
- `elementTime` for the relay times;
- `GameSession` (stub `localStorage`) for the seeds.

## Opening "but… so…" chain (D-091, docs/METHOD-but-so.md)

«جرّب» opens on «السلسلة», listed before screens 1–3, which keep their numbers, addresses (`?s=1…3`), items, keys and evidence. A «لماذا؟» shift case or a payload opens the same screen as before. The chain gates nothing and records no evidence; its progress is `gs.labsc.chain`.

Goal: know the fault current at any point, to choose switchgear that withstands it and set protection that sees it. Simplest build: phase voltage divided by the cable impedance alone.

| # | But… | So you add… | Name | Waits for |
|---|---|---|---|---|
| 1 | Near the station the calculated current grows without limit | the network impedance behind the station, from its fault level | source impedance | — (predict check) |
| 2 | Source is almost pure reactance, the cable has large resistance; adding magnitudes understates the current | a complex sum | complex sum | screen 1 |
| 3 | One value for the feeder is not enough: the current falls with distance, not in proportion; switchgear and protection need different values | a plot against distance, read at each device | fault current against distance | screen 1 |
| 4 | Operating values can understate the switchgear duty | a named IEC maximum case (higher c, cold R), never mixed with the game call | maximum case | screen 1 |
| 5 | With solid earthing the phase-to-earth fault comes close to the three-phase one: more damage, higher voltage on earthed metalwork | a resistor in the neutral, three times over in the return path | NER | screen 2 |
| 6 | The limited earth current is slow on the phase element, or does not start it through fault resistance | an element measuring the residual current | earth-fault element | screen 2 |
| 7 | Impedances on two voltages, the transformer's as a percentage | base power, base voltages, change of base | per-unit | screen 3 |
| 8 | The delta passes no earth current to the MV side | what reaches each MV phase | what the MV relay sees | screen 3 |

The lab has no screen gates, so for the chain screen n counts as answered once each of its items has had a first attempt (`gs.evItems`: 1 = C1, C2, C3; 2 = C5, C6; 3 = C9, C10, C8). No digit, no MCQ key text and not C9's key word appear (unit test `opening-chains`, row `sc`). Review r1 (research/REVIEW-chains-sc-tx-rel-r1.md) gave steps 2, 3, 5 and 6 a consequence the learner can picture.

## Teaching template (D-097)

This lab is a pilot of docs/TEACHING-RULES.md: overview and symbol table above the steps (src/lab/sc/teach.ts `SYMS`), «افهم» as topic list → one section per topic (case card, step-by-step formulas from src/lab/sc/sc.texmap with `\st{n}{…}`, assumptions and notes labelled, the worked example with its inputs first, waiting for its screen) → «كيف تستخدم هذا». Engine numbers, item keys, gates and evidence are unchanged. Tests: tests/unit/teaching-rules.test.ts, tests/e2e/teaching.spec.ts.
