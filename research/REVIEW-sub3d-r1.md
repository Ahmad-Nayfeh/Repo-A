# Review: «المعرض: محطة التوزيع المدمجة» (3D package substation, #/gallery/substation), round 1

Reviewer: independent (Claude Code session), 2026-12-11.

- **Revision under review:** **a84b36f** (`claude/tayyar-platform`, D-080). The exhibit is `ready: false`; it was opened with `gs.dev.labs=1`.
- **Setup:**
  - Temporary detached worktree at a84b36f with `node_modules` symlinked.
  - Own build: `vite build --outDir` in the scratchpad.
  - Own preview on port 4391, which was confirmed to answer (HTTP 200) before Playwright started.
  - `--workers 1`.
- **Untouched:** nothing under `src/` or `tests/` was edited, and nothing was committed. The worktree, the build, the downloaded PDFs, the probe script and the server were removed afterwards.
- **Scope:**
  - a read of `src/rmu/SubPage.tsx`, `src/rmu/subStrings.ts`, `src/three/sub/*`, `src/data/substation.ts`, D-080, terms §B14 and the LIMITS row;
  - one run of `tests/e2e/sub3d.spec.ts` and one of `tests/e2e/layout.spec.ts`;
  - a probe at 390 px for the stage, and a per-character bidi pass in Arabic at 360 px.

## How it was checked

- **Sources:** these four SEC PDFs were downloaded again today from the URLs in research/SOURCES.md and research/16, and converted with `pdftotext -layout`:
  - DPS 2004 [KSA-02];
  - 56-SDMS-07C Rev.0 (10/2020) [R16-32];
  - 32-SDMS-01 Rev.03 (03/2022) [KSA-08];
  - SDCS-02-12 [R16-33]. This one is drawings only, so its text was not used.

  Sections read:
  - **DPS:** §3.5 / §3.5.1 (p. 42–43) and §3.7.1 (a)–(c) (pp. 47–48);
  - **56-SDMS-07C:** §1, §3, §4.1, §4.2.1–4.2.3, §4.3 Table 2, §4.5, §4.6.2 and data schedule sheet 1;
  - **32-SDMS-01:** §4.1.9, §5.1.1, §5.2.2, §5.3.1, §5.5 a–g, §5.9.1 and §5.17.
- **e2e, `sub3d.spec.ts`:** one run, `--workers 1`, **6 of 6 passed** (1.5 min). This was the first run since the CSS change. It covers:
  - the low tier under SwiftShader, with no `THREE.` warnings;
  - doors and power flow;
  - the keyboard reaching all 11 hotspots with the doors open, and Enter opening the card;
  - reduced motion, both by the OS request and by the in-app setting;
  - axe and no sideways scroll at 1280 and 360 px in both languages, with the tab layout;
  - dispose → 0;
  - WebGL off.
- **e2e, `layout.spec.ts`:** the spec loops over every route, so it was run whole. **6 of 6 passed** (5.6 min): ar/en at 360, 390 and 1280 px, including `/gallery/substation`. The checks are no sideways scroll, no clipped text, no overlapping targets, and axe serious/critical 0.
  - Note: this spec does not set the developer flag. The route still renders the full page from a direct link (only the tabs, the catalogue and the map hide it), so the page was covered.
- **Probe (chromium, SwiftShader):**
  - **390 × 844, normal viewport, ar and en:** stage screenshot, viewport screenshot and full-page screenshot after the stage reported idle.
  - **360 × 740, ar and en:** every `<details>` was opened, then each of the 11 part cards was opened in turn.
    - In Arabic, a per-character `Range` pass over every visible `<bdi>` in an RTL block checked three things: the run's own characters go left to right; the Arabic letter before it sits to its right on the same line; the Arabic letter after it sits to its left.
    - The pass also checked for Latin or digit text outside a `bdi` in an Arabic block, and for short runs wrapping inside themselves.
    - `scrollWidth − clientWidth` was measured after each card.
  - **axe:** run on the full page with every card and `details` open, in ar and en.
  - **Hotspots:** `visibleSpots()` was read after Home with the doors shut, and again with the doors open.

## 1. Technical correctness (both languages)

| Card / claim | Source check | Verdict |
|---|---|---|
| Package unit = RMU + transformer + LV board in one unit; 500/1000/1500 kVA; 6/8, 8/12, 8/16 outlets; 13.8/.23/.4 kV | DPS §3.7.1(a), p. 47, verbatim | Correct. «6/8»: M-3 |
| The 2020 unit substation leaves the RMU out; SEC installs it at site, beside the unit | 56-SDMS-07C §1 "The MV switchgear is not an integral part of the unit substation"; §4.2.1.1 "shall not be supplied with a medium voltage ring main unit. SEC shall provide and install the ring main unit at site, if needed"; SDCS-02-12 drawing (R16-33) | Correct. Both arrangements are presented side by side in the enclosure and RMU cards, each with its chip (`SUB.dps`, `SUB.unit`, `SUB.layout`), and the model is said to follow the DPS. LIMITS says so too. Good |
| Galvanised steel ≥ 3 mm or Alu-zinc ≥ 2 mm; watershed top; RAL 7035 | §4.2.1.2 (stated for the MV termination box and LV compartment); §4.6.2 | Correct |
| 500 kVA max 1800 × 1500 × 2200 mm (L × W × H) | §4.3.1 Table 2 | Correct. Drawn 3.2 × 1.5 × 2.0 m is labelled «تقريبي: مرسوم» |
| Ventilation screened with galvanised double steel mesh against vermin | §4.2.1.3 | Correct. "Low louvres in, high louvres out" is general physics with no chip (M-6) |
| Oil indicators and off-load tap knob reached from the LV compartment | §4.2.2.3 | Correct. Safety wording: M-2 |
| MV bushings in a termination box on one side of the tank, IP-54, internal-arc escape at its bottom | §4.2.2.1 (right-hand side seen from the front), §4.2.2.5, §4.2.2.6 ii | Correct |
| Aluminium busbars; main CB + 300 A outgoing MCCBs at 150 mm centres | title; §3.2; data schedule items 7–8 (150 mm centres, 10 mm between) | Correct |
| "8, 12, 14 distribution units" and "main breaker 800 / 1600 / 2500 A" | data schedule sheet 1: two plain lists next to "500 / 1000 / 1500 KVA" | Quoted correctly. The pairing by order is an inference: 722 A → 800 A, 1443 A → 1600 A and 2165 A → 2500 A all check. The body says «بترتيب القدرات» / "in the order of"; the size lines do not (M-1) |
| 500 kVA at 400 V ≈ 722 A | 500 / (√3 · 0.4) = 721.7 | Correct |
| RMU: two ring switches + CB tee-off; three positions; sealed SF6 tank; 17.5 kV, 21 kA 1 s | 32-SDMS-01 §4.1.9 (LBS-CB-LBS); §5.2.2; §5.3.1 (CB on / CB and isolator off / earth); §5.1.1 main tank IP 67; data schedule 21 kA 1 s | Correct |
| Cable-box interlock: no opening unless the switch is in Earth; no ON with the cover open; no direct ON → Earth | §5.5 e, f, a | Correct. §5.5 a also forbids Earth → ON (M-5) |
| Door interlock | Not in 56-SDMS-07C (door locks are delegated to 31-SDMS-07C) nor in 32-SDMS-01 (§5.9.1 lockable doors, padlock hasp) | Presented as "common practice on many designs" with chip status A. Card and size line both say SEC does not require it. The scene draws no door lock. Good |
| LV route: 300 mm² Al XLPE to the distribution cabinet, then 185 / 70 mm² | DPS §3.5.1(b) | Correct. "between two plots" has no source (M-6) |
| PV reverse flow at the LV board | pv lab; T110 | Correct as physics. DPS §3.5 says LV networks "have no facility of back-feeding", which is about network design and not a contradiction |
| Transformer 500 kVA, Dyn11, uk 5 %, ONAN; losses 0.75 / 4.7 kW; kiosk +7.5 K | `TR.*`, `LD.kiosk` (51-SDMS-04, IEC 60076-7; reviewed in the labs) | Correct. 56-SDMS-07C §3.1 cites the older number 51-SDMS-03 for the aluminium-winding transformer; information only |
| Earthing: ≥ 4 rods, 16 mm × 2.4 m, ≥ 4 m apart; LV neutral tied to MV earthing; R ≤ 5 Ω design target "not a safety verdict" | `EA.rod`, `EA.neutral`, `EA.limits` | Correct, with the right caveat |
| SEC danger plate is red with a skull and crossbones, in Arabic and English | research/16 item 28 (R16-34 §5.5.2) | Sourced in research. No chip on the card, which is acceptable for a descriptive aside |
| Tee-off: "a fuse-switch on other RMUs" | DPS §3.7.1(b): the 2004 RMU's tee-off was "one load break switch equipped with fuse" | Correct. Optional: say the 2004 package unit had the fuse-switch tee-off (M-7) |

## 2. Safety wording

- **The page safety note (ar and en) says:**
  - only an authorised person, under the switching schedule, after isolation, proving dead and earthing;
  - the interlocks "enforce part of this, not all of it";
  - a live MV compartment is never opened, reached into or worked in;
  - the LV board is live from the transformer and can be back-fed;
  - the opening doors are "a teaching view, not a work procedure".
- **The interlock card:** "an interlock is a last barrier, not a permission to work". It does not say that an outer-door interlock exists on SEC equipment, and its size line keeps «في تصاميم كثيرة» / "on many designs".
- **Terms:** T121, T122 and T124 are used. «الميدان» is linked.
- **Gaps:** two small ones (M-2 and M-4).

## 3. Arabic reading order, terms

- **Bidi at 360 px:** **1708 `bdi` checks** over 11 cards, with all `details` open.
  - No reversed run, and no Arabic neighbour on the wrong side.
  - No short run wraps inside itself.
  - Overflow is 0 in every state.
  - Two kinds of Latin or digit text sit outside a `bdi`, and both are known and harmless:
    - the exhibit tab «وحدة الحلقة الرئيسية (RMU)» (the D-079 decision, as in CABLE3D M-8);
    - the `aria-hidden` list numbers `span.n` "1"–"11".
  - Spot-checked visually at 390 px:
    - «يصل 13.8 kV على كابل الحلقة»;
    - «فيصير 13.8 kV إلى 400/230 V»;
    - «محوّل التوزيع 13.8 kV / 400 V»;
    - «(13.8 kV)».
- **Terms §B14:** all of these are used as listed: T163 «محطة توزيع مدمجة» (then «المحطة المدمجة»), T164 «المحطة الموحّدة», T165 «حجرة», T166, T167, T168, T169 «مجمّع التأريض الرئيسي», T170, T171 «قاطع علبي», T172 «خزانة التوزيع» and T173 «القفل الميكانيكي». So are T06, T10 «قضيب/قضبان التوزيع», T13 RMU, T110, T125, T129, T133 and T134 «قضيب» for the earth rod. None of the rejected alternatives appears.
- **T134 clash:** fixed on this page, but **not in the RMU exhibit it links to** (I-1).

## 4. Findings

### Critical

None.

### Important

**SUB3D-I1. The T134 / T169 clash survives in the linked RMU exhibit.**
- `src/rmu/strings.ts:252` titles the RMU's earth bar «قضيب التأريض» / "Earth bar".
- T134 gives «قضيب التأريض» to the **earth rod**. T169 names the earth bar «مجمّع التأريض الرئيسي» and rejects «قضيب التأريض» explicitly.
- The substation page links to the RMU exhibit from three cards. On this page «قضيب» means the electrode rod in the earthing card, so a learner who follows the link reads the same words for two different things.
- **Fix (one string):** «مجمّع التأريض» or «مجمّع التأريض في الوحدة». Also check the RMU exhibit's scene label and table, which come from the same entry.

### Minor

- **M-1: The size lines state the data-schedule pairing as fact.**
  - "main circuit breaker 800 A for 500 kVA (SEC)" and "8 outgoing 300 A MCCBs for 500 kVA (SEC 2020)" read as if SEC pairs them. The schedule only lists 800 / 1600 / 2500 A and 8 / 12 / 14 beside 500 / 1000 / 1500 kVA.
  - The body says "in the order of". Add the same in the size lines:
    - «800 A لمحوّل 500 kVA (بترتيب جدول بيانات SEC)»;
    - "800 A for 500 kVA (in the order of SEC's data schedule)".
  - For the outlet count there is a direct source: DPS §3.7.1(c), p. 48, pairs an underground 500 kVA unit with **8** LV feeders (1000 → 12, 1500 → 16). Cite it as corroboration.
- **M-2: Off-load tap changer (transformer card).** "the off-load tap-changer knob turned from the LV compartment" can read as an in-service action.
  - Arabic: «(دون حمل: لا يُدار إلا والمحوّل مفصول عن الجهد، وفق برنامج التبديل)».
  - English: "(off-load: turned only with the transformer de-energised, under the switching schedule)".
- **M-3: «6/8» outlets.** The DPS prints "6/8" without explaining it, and «6/8 مخارج» can be read as a fraction. Write «6 أو 8 (كما طُبع: 6/8)» / "6 or 8 (printed 6/8)". It would also do to say only that "6/8" is quoted as printed.
- **M-4: Back-feed example in the safety note.** "can be back-fed from the feeder side (a mobile generator, for example)".
  - SEC's 2020 provision puts the mobile generator on the LV board itself: a 250 × 250 mm opening in the LV door and holes on the extended LV busbars (56-SDMS-07C §4.5). That is not the feeder side.
  - Suggested wording:
    - Arabic: «وقد تُغذّى من مصدر آخر: مولّد متنقّل يُوصل بقضبانها، أو من جهة المغذّيات (ألواح شمسية أو مولّدات المشتركين)».
    - English: "and can be fed from another source: a mobile generator connected to its busbars, or from the feeder side (rooftop PV, customers' generators)".
  - The verb «تُغذّى عكسيًّا» also uses T88's root, which is reserved for backfeed through the NOP. The rewording above avoids it.
- **M-5: The interlock card names only ON → Earth.** §5.5 a forbids both "ON" → "Earth" and "Earth" → "ON". Write «مباشرة بين "مغلق" و"تأريض" في الاتجاهين» / "directly between ON and Earth, either way". The chip label "§5.5" already covers a, e and f.
- **M-6: Unchipped general statements.** None of these is wrong, but none has a chip or the word «عادةً» / "typically":
  - "older boards and many other utilities use fuse-ways instead";
  - "louvres low … high";
  - "between two plots";
  - "ducts in the plinth's back wall".

  The last three are drawn or general. Either add «عادةً» / "typically", or attach `SUB.drawn` to the louvres and feeders cards.
- **M-7: Tee-off (optional).** One clause would tie the two arrangements together: the DPS 2004 package unit's RMU had a fuse-switch tee-off (§3.7.1(b)), while the 2022 RMU specification uses a circuit breaker.
- **M-8: Terms (owner question).**
  - «الوحدة المدمجة» / «الوحدات المدمجة» is used for DPS's "package unit" (enclosure, RMU and transformer cards) beside T163.
  - Either list it in §B14 as the DPS's own phrase, or write «المحطة المدمجة» there.
- **M-9: Ready gate.** The route renders in full from a direct link without the developer flag. Only the tabs, the catalogue and the map hide it. This is the same as the earlier exhibits, so it is recorded only.

## 5. The 390 px "blank stage"

**Not reproduced; not a bug.** At 390 × 844, in a normal viewport, in both ar and en:
- the canvas is 356 × 267 CSS px, matching its 356 × 267 backing store;
- the tier is low and frames > 0;
- the canvas screenshot is 44.7 KB, where a blank canvas would be a few KB;
- the viewport shot shows the drawn enclosure with hotspots 1, 2, 7, 10 and 11;
- a full-page capture taken after the stage reported idle also shows the model.

The earlier blank capture was most likely taken before the first frame, while the stage was still loading (SwiftShader draws about one frame a second). With the doors shut only 5 hotspots are visible after Home (`enclosure`, `ringIn`, `louvres`, `earthing`, `trench`). The six inside parts appear when the doors open, or when one is picked from the list. This is by design, and the keyboard reaches all 11.

## 6. Checks that passed

- **sub3d e2e:** 6 of 6.
- **layout e2e:** 6 of 6, ar/en at 360, 390 and 1280.
- **axe:** serious/critical 0 at 360 px in ar and en with every card and `details` open.
- **Sideways scroll:** none in any state.
- **Bidi:** 1708 checks clean.
- **Safety note:** complete.
- **Door interlock:** correctly labelled as an assumption.
- **DPS vs 2020 unit substation:** both arrangements presented honestly.
- **Values:** all quoted values match `SUB`, `TR`, `LD`, `EA` and the PDFs.

## Verdict

**Not converged.** There are no Critical findings and one Important one:
- I-1: «قضيب التأريض» for the earth bar in the linked RMU exhibit, against T134 / T169. It is a one-string fix.

The Minors are all text: the size-line wording for the 800 A and 8-way pairing, the off-load tap-changer caveat, «6/8», the mobile-generator example and the Earth ↔ ON direction. Round 2 can verify them with one unit run and a bidi pass on the edited cards (transformer, interlock, LV incomer, LV feeders) and the safety note.
