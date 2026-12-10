# Review: «المعرض: كابل الجهد المتوسط» (3D MV cable cut-back, #/gallery/cable), round 1

Reviewer: independent (Claude Code session), 2026-12-10.

- **Revision under review:** **36a6a07** (`claude/tayyar-platform`). The exhibit is `ready: false`; it was opened with `gs.dev.labs=1`.
- **Setup:**
  - Temporary detached worktree at 36a6a07 with `node_modules` symlinked.
  - Own build: `vite build --outDir` in the scratchpad.
  - Own preview on port 4317, which was confirmed to answer (HTTP 200) before Playwright started.
  - `--workers 1`.
- **Untouched:** nothing under `src/` or `tests/` was edited, and nothing was committed. The worktree, the build, the downloaded catalogue and the server were removed afterwards.
- **Scope:**
  - a read of `src/rmu/CablePage.tsx`, `src/rmu/cableStrings.ts`, `src/three/cable/*`, `src/data/cables.ts` (`SCC_300`, `CB3D`, `CB`), D-079, terms §B13 and the LIMITS row;
  - one run of `tests/e2e/cable3d.spec.ts`;
  - one per-character bidi pass in Arabic at 360 px;
  - stage, card and safety-note screenshots.

## How it was checked

- **Source:** the Saudi Cable MV catalogue (S-24 / AS2-13, `MV-CATALOGUE-NEW.pdf`, 177 pp.) was downloaded again today and converted with `pdftotext -layout`. Printed page numbers were read from each page's footer. Pages checked:
  - the 8.7/15 kV three-core aluminium construction page;
  - the dimensions pages for the copper wire screen and copper tape screen variants;
  - the single-core 8.7/15 kV wire-screen table;
  - p. 82 (short-circuit formulas);
  - pp. 154–155 (ratings);
  - p. 151 (AC resistance);
  - p. 157 (three-core reactance).
- **e2e:** `tests/e2e/cable3d.spec.ts`, one run with `--workers 1`: **6 of 6 passed** (1.1 min). The run covers:
  - the low tier under SwiftShader;
  - Tab reaching all 10 hotspots, with Enter opening the card;
  - reduced motion by the OS request and by the in-app setting;
  - axe serious/critical 0 and no sideways scroll at 1280 and 360 px in both languages, with every `<details>` open and a card shown;
  - dispose returning memory to 0;
  - the page with WebGL off.
- **Bidi:** chromium at 360 × 740 px in Arabic, with every `<details>` open. Each of the 10 layer cards was opened in turn, which gives 1044 visible `<bdi>` checks in total.
  - For each run, per-character `Range` rectangles checked three things:
    - the run's own characters go left to right;
    - the Arabic letter before the run sits to its right on the same line;
    - the Arabic letter after the run sits to its left.
  - The pass also checked that no Latin or digit text outside a `bdi` sits in an Arabic block, and that no short run wraps inside itself.
  - `scrollWidth − clientWidth` was measured in each state.
  - At 360 px Arabic, after Home, `visibleSpots()` lists all 10 hotspots.

## 1. Technical correctness (both languages)

| Layer / claim | Catalogue or engineering check | Verdict |
|---|---|---|
| Construction order: conductor → conductor screen → XLPE → insulation screen (non-metallic) → ID tapes → copper wire screen → separation tape / fillers → (bedding, armour) → PVC sheath | Printed p. 118 items 1–9; ID tapes "between non-metallic and metallic parts of insulation screen"; fillers "non-hygroscopic polypropylene" | Correct. **Page numbers wrong (I-1)**. Binder position: see M-3 |
| Conductor 300 mm² Al, compacted circular, class 2, Ø 20.5 mm | p. 119 row 300 | Correct |
| XLPE 4.5 mm nominal, 31.4 mm over the insulation, rated 90 °C, 250 °C short circuit | p. 119; p. 118 "rated 90 °C"; p. 82 | Correct |
| Insulation screen 0.6 mm, bonded | p. 119 "Thickness of SC layer approx 0.6"; p. 118 "firmly bonded" | Correct |
| Screen 25 mm² | p. 119 "Cross Sec Area 25" | Correct. **Per core (M-1)** |
| PVC ST2, red, 3.6 mm, overall ≈ 80 mm | p. 118; p. 119 | Correct |
| Conductor screen ≈ 0.95 mm (derived) | (31.4 − 20.5 − 9)/2 = 0.95 | Arithmetic correct and marked «تقريبي». Real extruded conductor screens are usually thinner (≈ 0.5–0.8 mm) and real XLPE is thicker than nominal; acceptable because it is labelled |
| Unarmoured | p. 119 table title "… COPPER WIRE SCREEN, UNARMOURED AND PVC SHEATH" | Correct. **But "the catalogue's rating table is for unarmoured cable" is wrong (I-2)** |
| Ampacity 384 A (ground 30 °C, 1.2 K·m/W, 0.8 m) | p. 155 three-core, 300/25, Unarmoured 384 (Armoured 380); basis also 90 °C conductor | Correct |
| DPS 300 A "on another basis" | Matches `CB.dps` | Correct |
| R(AC, 90 °C) ≈ 0.126 Ω/km; X 0.10 Ω/km | p. 151 column 8.5/15 kV: 0.126; p. 157 three-core 8.5/15 kV: 0.1 | Correct as quoted. Note M-6 |
| Conductor withstand 0.0937 × 300 ≈ 28.1 kA·1 s (90 → 250 °C) | p. 82; IEC 60949 K 148, β 228 gives 0.0945, so the catalogue is slightly conservative | Correct. Duration: M-5 |
| Screen 0.148 × 25 = 3.7 kA·1 s (80 → 250 °C) | p. 82: "Is = 0.148 × q … screen 80 → 250 °C"; check: 226·√ln(484.5/314.5) = 148.6 | Correct per core. "About half the game's 7.0 kA" holds (3.7/7.0 = 0.53). The 7.0 kA is the borrowed 240/50 value ≈ 0.148 × 50, so the comparison is like for like (screen area per core). With NER 1000 A both pass (1 kA is 3.7× below; I²t margin ≈ 13 s). Wording: M-1 |
| U0 8.7 kV between conductor and screen; 13.8/√3 = 7.97 kV | IEC 60502-2 U0/U | Correct |
| Field ≈ 2.1 kV/mm at the inner insulation surface, ≈ 1.5 at the outer | E = U0 / (r·ln(R/r)); r = 11.2 mm, R = 15.7 mm, ln = 0.3378; 7.97/(11.2·0.3378) = 2.11; 7.97/(15.7·0.3378) = 1.50 | Correct. "at the conductor" means at the conductor screen's surface (M-4) |
| Insulation screen: radial even field, no air voids, partial discharge, careful removal | Textbook | Correct |
| Stress control: field crowds at the screen cut; stress cone or high-permittivity tube; fitted by trained people | Textbook; IEC 60502-4 kits | Correct |
| Screen: earthed both ends; holds the surface at earth; charging current; earth-fault return; links the two stations' earths; transferred potential | SDCS-03 §1.4.1; textbook | Correct |
| Fillers: PP, no current, no voltage, in the heat path | p. 118 | Correct |
| Armour description: PVC bedding then galvanised steel tapes or wires; earthed at terminations; not a substitute for the screen | p. 118 "Bedding for armoured cables: an extruded PVC layer"; "Galvanized steel tapes or galvanized steel wires"; SDCS-03 | Correct |
| Sheath legend texture "GENERIC TEACHING MODEL · 8.7/15 kV · 3 × 300/25 mm² Al · XLPE · PVC" | — | Generic, no maker's name. Fine |

## 2. Safety wording

- The page note (ar and en) says a cable is never treated as dead until three things are done, by an authorised person under the employer's rules:
  - it is isolated at both ends;
  - it is proved dead;
  - it is earthed at both ends.
- The note also says:
  - a disconnected cable can hold a charge (its capacitance);
  - it can pick up an induced voltage from parallel circuits;
  - earthing both ends discharges it;
  - the screen stays earthed, and its earth connection is never removed in service.
- The note links «الميدان».
- The stress card leaves fitting to trained people following the kit maker's instructions.
- Nothing implies live work or overclaims. The generic-model disclaimer is present.
- Two small wording gaps (M-2): "holds it at earth potential", and cable identification before cutting.

## 3. Findings

### Critical

None.

### Important

**CABLE3D-I1. The catalogue page numbers for construction and dimensions are off by one.**
- What is wrong:
  - The 8.7/15 kV three-core aluminium construction page is printed **p. 118**. Its footer reads "118 8.7/15 kV XLPE 3-Core Aluminum Cable".
  - The copper-wire-screen, unarmoured dimensions table is printed **p. 119**. Its footer reads "8.7/15 kV 3C Al, Cu Screen, Unarm. PVC Sheath 119".
  - Printed p. 117 is the **6/10 kV** three-core copper wire screen SWA table, and p. 120 is the copper tape variant. So "pp. 117–118" points to the wrong cable.
- Visible to the user:
  - the chip `CB3D.dims` («كتالوج الكابلات السعودية ص 117–118» / "pp. 117–118");
  - the sources line («البناء ص 117، والأبعاد ص 118» / "construction p. 117, dimensions p. 118").
- The same error is in:
  - `cables.ts:97` and `:119–120`;
  - `cableStrings.ts:10` and `:113`;
  - `model.ts:5` and `cableScene.ts:12`;
  - D-079;
  - the LIMITS row;
  - terms T152–T154, T156 and T159 ("SCC p. 117").
- The other page references are right: p. 82 (short-circuit rules), p. 151 (R), p. 155 (rating) and p. 157 (X).
- **Fix:** 117 → 118 (construction) and 118 → 119 (dimensions) everywhere. The chip becomes «ص 118–119» / "pp. 118–119".

**CABLE3D-I2. "Like the cable the catalogue's rating table is for": that table is not unarmoured-only.**
- What is wrong:
  - The armour card says «هذا الكابل غير مسلَّح، مثل الكابل الذي يعطي جدولُ السعة في الكتالوج قيمَه» / "like the cable the catalogue's rating table is for".
  - D-079 justifies "No armour" with "the catalogue's rating table is for unarmoured cable".
  - But p. 155 is titled "… THREE CORE CABLE — ARMOURED AND UNARMOURED". It has both columns: 300/25 is 384 A unarmoured and 380 A armoured.
- What is true: the 384 A the page quotes comes from the **unarmoured** column, and the p. 119 dimensions table is the unarmoured cable.
- **Fix:**
  - Arabic: «هذا الكابل غير مسلَّح، وهو الكابل الذي يعطي جدول أبعاده في الكتالوج قياساته، والقيمة 384 A من عمود غير المسلَّح في جدول السعة (المسلَّح 380 A)».
  - English: "This cable is unarmoured: it is the cable of the catalogue's dimensions table, and 384 A is the unarmoured column of the rating table (armoured: 380 A)."
  - Correct D-079 to match.

### Minor

- **M-1: The screen's 25 mm² is per core.** The catalogue is in fact clear enough on this.
  - Evidence:
    - p. 155 lists the three-core cable as "300/25". p. 154 lists the single-core cable as "300/25" too, and for a single-core cable 25 mm² can only be the whole screen.
    - The single-core 8.7/15 kV wire-screen table (p. 120 area) also gives 300/25.
    - The scene's own legend already prints "3 × 300/25".
  - So the agent's reading (wires on each core, 50 × 0.8 mm ≈ 25 mm² per core) is right.
  - Suggested changes:
    - In the screen card's size and body, write «25 mm² لكل قلب» / "25 mm² per core".
    - After the 3.7 kA figure, add: «لشاشة قلب واحد؛ والشاشات الثلاث متلامسة ومربوطة عند الطرفين فتتقاسم تيار العودة، فالقيمة متحفّظة» / "for one core's screen; the three screens touch and are bonded at both ends, so they share the return current and the figure is conservative".
    - Update the LIMITS row, which says the catalogue "does not say" whether 25 mm² is per core.
- **M-2: Safety note.**
  - (a) "holds it at earth potential" → "holds it near earth potential" («يبقيه قريبًا من جهد الأرض»). With both ends earthed, an induced current can flow in the loop, and points along the route are not exactly at earth.
  - (b) A cable is often worked on away from its ends. The cable-specific step there is to identify the cable positively and to spike it (or use an approved equivalent) before cutting. One clause would cover it: «وقبل قطع كابل في مساره يُتعرَّف عليه يقينًا ويُثقَب بأداة معتمدة وفق قواعد جهة العمل» / "before a cable is cut along its route it is positively identified and spiked with an approved tool, under the employer's rules".
  - (c) "at both ends" → "at every end" («عند كل أطرافه») would also cover a teed cable. Optional.
- **M-3: Binder position.**
  - The catalogue numbers "Non-hygroscopic separation tape" (6) after the metallic screen and before the bedding.
  - The description says the cores are "assembled together with … fillers, covered with extruded or taped bedding".
  - The exhibit's reading is plausible: a binder over the laid-up cores and fillers, which acts as the taped bedding of an unarmoured cable. The catalogue does not state it.
  - Add «(تقريبي)» to the position, or add a LIMITS note that the catalogue does not say where the tape sits.
- **M-4: XLPE card.** «عند الموصل» / "at the conductor" means the inner surface of the insulation, over the conductor screen, and that is the radius used.
  - Arabic: «عند السطح الداخلي للعازل».
  - English: "at the inner surface (over the conductor screen)".
- **M-5: Conductor card.** "28.1 kA for 1 s … above the 20 kA design level" compares a 1 s withstand with a current. Add «إذا فُصل العطل خلال 1 s» / "for a fault cleared within 1 s" (at 2 s the withstand is 19.9 kA).
- **M-6: Resistance (information only).** The catalogue's 0.126 Ω/km AC at 90 °C sits slightly below the DC value that its own 0.100 Ω/km at 20 °C implies (0.100 × (1 + 0.00403 × 70) = 0.128). DPS Table 1.9 gives 0.130. "about 0.126" with the chip is fine; there is nothing to change on this page.
- **M-7: Sheath card.** "the soil around it sets the current rating" → «تحدّد في الغالب» / "largely sets". The 90 °C conductor limit and the cable's own thermal resistances count too.
- **M-8: Exhibit tabs.** The only Latin text outside a `bdi` on the page is the exhibit tab «وحدة الحلقة الرئيسية (RMU)». D-079 made it plain text on purpose, and it rendered correctly at 360 px. No action; this records that the bidi pass saw it.

## 4. Checks that passed

- **e2e (6 of 6):**
  - low tier under SwiftShader, with no `THREE.` warnings;
  - keyboard reaches all 10 hotspots;
  - reduced motion (OS and app);
  - axe serious/critical 0 at 1280 and 360 px in both languages;
  - no sideways scroll;
  - dispose → 0;
  - the WebGL-off fallback.
- **Bidi at 360 px in Arabic:**
  - 1044 `bdi` checks with 10 cards opened in turn: no reversed or misplaced run. Examples checked include «0.148 × 25 = 3.7 kA», «8.7/15 kV», «(Saudi Cable)», «1.2 K·m/W», «0.126 Ω/km», «300/25», «0.0937 × 300 ≈ 28.1 kA» and «SEC SDCS-03 §1.4.1 (2007)»;
  - no value split from its unit (the `.rmu-page bdi:not(.k-long)` nowrap rule from TX3D-I3 is in place);
  - horizontal overflow 0 in every state;
  - all 10 hotspots visible after Home at 360 px.
- **Terms §B13 (T151–T162) and T106:** all used as listed. None of the rejected alternatives appears in `cableStrings.ts`. T159 «أشرطة التعريف», T156 «الفرشة», T160 «مضغوط» and T162 «مقشور طبقةً بعد طبقة» are in place.
- **Values vs `src/data`:**
  - 384 A, 300 A, 0.126 / 0.10 Ω/km, 0.0937 and 0.148 kA/mm², and 20 kA all match `SCC`, `DPS` and `CB.*`, and the catalogue;
  - the drawn screen is 50 × π × 0.4² = 25.1 mm² per core;
  - the drawn overall diameter is 81.5 mm against the catalogue's ≈ 80 mm.

## Verdict

**Not converged.** There are no Critical findings and two Important ones:
- I1: the page numbers 117/118 → 118/119, in the chip, the sources, the comments, D-079, LIMITS and terms;
- I2: the armour card's claim about the rating table.

Both are text-only fixes. M-1 settles the per-core question in favour of the current model and only asks for the words «لكل قلب». Round 2 can verify these, with one e2e run and a bidi pass on the edited cards (armour, screen, and the sources).
