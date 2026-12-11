# Design and UX review, round 1: «تيّار · Tayyar» after the D-078 redesign

_Reviewer: independent design review (fresh eyes). Branch `claude/tayyar-platform`, HEAD 2380e11 (v1.4.0). Date 2026-12-10._
_No source or test was changed. Nothing was committed apart from this file._

## Method

- A temporary worktree of HEAD, built with `vite build --outDir` (own folder) and served with `vite preview` on its own port. Playwright Chromium, service workers blocked, `reducedMotion: reduce`, DPR 1 (DPR 2 for close-ups).
- **Matrix: 30 routes × 3 widths (390×844, 768×1024, 1280×900) × ar/en × dark/light = 360 full-page screenshots.** Routes: `#/`, `#/control`, `#/lab`, the 10 labs, `#/codex`, `#/workshop`, `#/settings`, `#/notes`, `#/glossary`, `#/about`, `#/review?c=c1`, `#/inspect?s=R1-1`, `#/grading?s=1`, `#/recall`, `#/recall?skip=yard`, `#/gallery/rmu`, `#/gallery/tx`, `#/field/isolate`, `#/field/restore`, `#/tutorial`, `#/play?s=7&d=normal`.
- **Labs: every screen** of the screen picker, the «افهم» and «تحقّق» steps, and both sheets («للمتقدمين», «في الشبكة») at 390 ar dark, 390 en dark, 768 ar light and 1280 en light (268 screenshots).
- **New player** (empty storage) and **player with progress** (`gs.tutorial=1` and 11 real `gs.skills.*` records: idmt.cti, idmt.time, idmt.curve, sc.ik3, sc.earth, power.pfc, power.pq, tx.eff, tx.ratio, 3ph.yd, cable.size) for home, control, lab, recall and codex.
- **Measurements** on every page: horizontal scroll, clipped or out-of-frame text, a short last row in wrapping flex or grid containers (“lonely” items), orphan last lines (per-line widths from text ranges), small tap targets, the type sizes in use, and focus rings after Tab.
- **RTL reading order** per character: on 31 dense Arabic pages (every lab screen included), the rectangles of the sign before a number (`+10`) and of the unit after a number (`400 A`, `13.8 kV`, `0.4 s`) were compared. If the unit sits left of the number, or the sign sits right of it, the order is wrong. The hits were then checked visually at DPR 2.
- Screenshots folder: `/tmp/claude-0/-home-user/d5e0b1ac-4d15-59ea-a8a8-20422fdfb285/scratchpad/design-r1/`. File names are `<route>_<width>_<lang>_<theme>[_prog].png`. Lab captures are in `labs/`, close-ups and crops in `crops/`. Below, **`D/`** stands for that folder.

**What is already good (keep it):** no sideways scroll on any of the 360 captures. Focus rings are clear (2 px, `#ffe08a` dark / `#9a5d00` light, offset). The lab kit's `bidi()` works: **0 reading-order faults in all 10 labs, on every screen and step**. Settings is clean and well grouped. The 3D exhibits (RMU, transformer) look good. Light-theme accents are AA-safe. No page threw a runtime error.

---

## Findings, ranked

### Critical

**C1. Numbers and units in reversed order on Arabic pages outside the labs (grading, inspection, codex, model notes, glossary).**
- Routes: `#/grading?s=1` (hint, rule notes, warnings, «قضيب 13.8 kV» in the table), `#/inspect?s=R1-1` (data plate), `#/codex` (card backs), `#/notes`, `#/glossary`. All widths, ar, both themes.
- What a reader sees: «مستوى القصر في محطة التحويل **MVA · 6.6 488** km…», «(التيار المقنن 62.8 A عند **kV 13.8**)» with the parenthesis on the wrong side, «اترك **s 0.4**», «الحلقة **A 400** · قاطع المحوّل **A 200**», «تخفض الجهد إلى **kV 13.8**»، «**km 6**»، «**A 150**». The per-character check found 58 such runs. These are the pages an engineer will look at most closely.
- Screenshots: `D/crops/z_grading_hint_ar.png`, `D/crops/z_inspect_bdi_ar.png`, `D/crops/z_codex_open_ar.png`, `D/crops/z_notes_li_ar.png`, `D/grading_390_ar_dark.png`.
- Cause: these strings are plain text in an RTL paragraph. In `Inspect` the value cell is a `<bdi>` **without `dir`**, so `dir=auto` takes the first strong letter (Arabic) and the isolate is RTL.
- Fix:
  1. Pass every engineering string in `src/ui/Grading.tsx` (`p.hint`, `p.ruleset-note`, `li.warn-text`, `th`/`td`, the relay `p.muted` hints) through the kit's `bidi()` (`src/lab/kit/bidi.tsx`), as `PageHead` already does.
  2. In `src/career/Inspect.tsx`, run the data-plate values through `bidi()`. A bare `<bdi dir="ltr">` around the whole cell would also be wrong, because the cell mixes Arabic and values.
  3. Apply `bidi()` to text nodes in the codex, notes and glossary renderers (`src/career/Codex.tsx`, `ModelNotes` and `Glossary` in `src/ui/Pages.tsx`).
  4. Add the per-character check to `tests/e2e/layout.spec.ts` (sign must be left of its digit; the unit's first letter must be right of its number). The script used for this review is at `/tmp/claude-0/-home-user/d5e0b1ac-4d15-59ea-a8a8-20422fdfb285/scratchpad/bidi.js`.

**C2. The work-order XP badge shows «10+» instead of «+10» in Arabic.**
- Route `#/control`, all widths, ar. Screenshots `D/crops/z_xp_ar.png` and `D/control_1280_ar_dark.png`.
- Cause: `src/career/Hub.tsx:60` has `<span class="chip jb-xp">+{fmt(j.xp)}</span>`. The `+` is a neutral character and goes to the RTL end.
- Fix: `<span class="chip jb-xp"><bdi dir="ltr">+{fmt(j.xp)}</bdi></span>`, or `.jb-xp { direction: ltr; unicode-bidi: isolate; }` in CSS.

**C3. Values joined by «·» form one left-to-right run and read in the wrong order.**
- Route `#/codex`, card 7 «محوّل التوزيع». The text «13.8/0.4 kV · 500 أو 1000 أو 1500 kVA» displays so that a right-to-left reader meets «500» first and the voltage after it. Screenshot `D/crops/z_codex_rows.png`.
- The same risk exists anywhere numbers and Latin text are separated only by neutral characters (` · `, `/`, `–`).
- Fix: isolate each value on its own (`bidi()` per value, not per sentence), or join with Arabic words («، » «أو»). In `bidi()`, end the LTR isolate at ` · ` instead of carrying it across.

**C4. The home map is a 520×1515 px portrait strip on tablets and a 358×1043 px strip on phones.**
- Route `#/`, 768 ar/en, both themes (and 390). Screenshots `D/home_768_ar_light.png` and `D/home_390_ar_dark.png`.
- On a tablet the “home” is one narrow illustration as tall as 1.5 screens, centred with empty gutters. Then the same 8 places appear again as cards: 3,260 px of page. This is the opposite of a premium first impression.
- Fix:
  - From 600 px up, use the landscape composition of the 1280 layout: `.mp-stage { aspect-ratio: 16/10; max-height: 70vh; }`, at full content width, with the next-step card above it.
  - Below 600 px, use a cropped portrait art with an aspect ratio of about 4:5 that fits the first screen (`max-height: 62svh`). Allow vertical pan inside it if needed, rather than letting it set the page height.
  - Shrink the place cards to a compact list (see I9).

**C5. The «غرفة التحكم / Control room» pin is cut by the top edge of the map frame on desktop.**
- Route `#/`, width 1024 and above, ar and en. Measured distance to the frame top: 0 px at 1280/1440 and −5 px at 1024. Screenshots `D/home_1280_en_light.png` and `D/home_1280_ar_dark.png`.
- It is the highlighted “next step” pin, the first thing the eye goes to. «The Gallery» also sits 4 px from the right edge, and buildings are cropped on the right while the lower left is empty. The art is not centred in its frame.
- Fix: give the stage an inner safe area, either by padding the SVG `viewBox` by about 24 units on every side or by clamping each pin to `[pinH/2 + 12, H − pinH/2 − 12]`. Re-centre the art's bounding box inside the frame.

### Important

**I1. Lab plot labels are stroked and look smeared («2 km» in red).**
- Route `#/lab/sc` and every `LinPlot` or `LogLog` with markers. Screenshot `D/crops/z_sc_2km.png`.
- Cause: `.k-plot .c3 { stroke: var(--off) }` also reaches the marker `<text>`: computed stroke is 1 px red over a muted fill.
- Fix: `.k-plot .marker text { stroke: none; fill: currentColor; }` and set `color` per `.c1…c4`. Even better, draw a small label chip (rect plus text) so labels stay readable over grid lines.

**I2. Plot text scales with the plot width.**
- Route: every lab at 1280. Screenshot `D/labs/` and `D/lab-sc_1280_en_light.png`.
- `LinPlot` uses `viewBox 360×230` with 9–10 px text, so at 740 px wide the ticks are about 19 px and the axis titles about 21 px, in monospace. The plot is about 540 px tall and visually louder than the page title.
- Fix: cap it with `.k-plot { max-width: 560px; margin-inline: auto }`, or (better) measure the width with a ResizeObserver and use it as `W` so text stays a constant 11–12 px. Axis titles go in `var(--sans)`; ticks stay mono with `font-variant-numeric: tabular-nums`.

**I3. The grading TCC chart on phones has overlapping and clipped labels.**
- Route `#/grading?s=1`, 390 ar/en. Screenshot `D/crops/z_grading_tcc_ar.png`.
- The y-tick «100» is cut at the top. «0.01» sits on top of the x-tick «10». The axis title «A (13.8 kV)» sits on top of «1k». The markers ③ and ④ overlap.
- Fix: margins `T ≥ 16`, `L ≥ 44`, `B ≥ 44`, with the axis title on its own line below the ticks. Skip the first x-tick when it collides with the y origin. Stack marker badges vertically when `|Δx| < 16 px`.

**I4. Ragged grids and lone items (the owner's main concern).**
The measurements found a short last row on 40+ captures. The visible ones:
- Gallery parts list: 11 parts in 2 columns, so 2+2+2+2+2+1, with cell heights from 1 to 3 lines (`D/gallery-tx_390_ar_dark.png`).
- RMU “operate” grid: «أرّض» alone on its row (`D/gallery-rmu_1280_ar_dark.png`).
- Inspection quiz answers: 1+2, then 2+1, then two buttons of unequal width (`D/inspect_390_ar_dark.png`).
- Rank chips: 3+2 in Arabic and 2+2+1 in English (`D/control_390_ar_dark.png`, `D/crops/c_control_en.png`).
- Codex locked groups: 2+1 per group (`D/codex_390_ar_dark.png`). D-078 promises an odd last card that spans, but the codex grids don't do it.
- Catalogue «المعرض والميدان» at 768: 2+1.
- Game legend and action buttons (`D/play_390_ar_dark.png`).

Fixes:
- Answer and choice buttons: **always one column** (`.btns, .k-opts { display: grid; grid-template-columns: 1fr }`), like the lab `Choices`.
- Parts list: one column below 600 px; above that, `grid-auto-rows: 1fr` with label `text-wrap: balance`.
- Apply the existing odd-span rule to every `.ds-grid`, including the codex grids: `.ds-grid > :last-child:nth-child(odd) { grid-column: 1 / -1 }`.
- Rank chips: show one summary line («0 من 5 شهادات» plus a progress bar) and put the chips in a disclosure, or use `grid-template-columns: repeat(auto-fill, minmax(112px, 1fr))` so the rows stay even.

**I5. Segmented controls in which one label wraps to 2 or 3 lines.**
- Home and catalogue «من أين تبدأ؟»: «طالب هندسة كهربائية» takes 2 lines in Arabic, and «Electrical engineering student» takes 3 lines in English next to one-line options (`D/crops/c_home_top.png`, `D/crops/c_home_en_light.png`).
- Settings «منخفضة (أخف)». Field «مخرج المحوّل». Game «اقرأ المؤشرات (كل الوحدات المؤتمتة)».
- Fix: shorter labels («طالب · جديد في التوزيع · مهندس» / «Student · New to distribution · Engineer», with the long form in `title` and in the sentence below). For a long set on phones, use stacked option rows rather than a segmented control. Add `text-wrap: balance` to `.ds-seg button`.
- The start-mode control also looks like a tab bar with nothing selected. Present it as a question: radio cards with a short description each.

**I6. Too many primary buttons; the wrong action is primary.**
- `#/control` at 390 has five full-width amber buttons (lesson, then «ابدأ» ×3 in the mode cards). In `#/grading` the amber primary is «اعرض التنسيق المرجعي» (show the answer) and the task action «إعادة الضبط» is secondary (`D/crops/z_grading_hud_ar.png`).
- Fix: one primary per view. Mode-card buttons become the secondary `.ds-btn`, or the whole card becomes a link with a chevron. In grading, «show reference» becomes `.ghost`.

**I7. The lab “sheets” are centred dialogs, not bottom sheets.**
- Route: every lab, 390. Screenshots `D/labs/idmt_390_ar_dark_sheet1.png` and `D/labs/cable_390_ar_dark_sheet1.png`.
- At 390 the dialog is 352 px wide and floats in the middle; a short one (cable, 159 px) hangs mid-screen over a dimmed page.
- Fix, below 600 px: `dialog.sheet { margin: auto 0 0; width: 100%; max-width: none; border-radius: 20px 20px 0 0; max-height: 88dvh; padding-bottom: env(safe-area-inset-bottom) }`, a 36×4 px grab handle, and a 200 ms slide-up that respects `html[data-motion]`.

**I8. The locked «تحقّق» step is five repeated sentences.**
- Route `#/lab/cable` (and others) on a first visit. Screenshot `D/labs/cable_390_ar_dark_check.png`.
- Fix: one locked-state card with a lock icon, «أجب أولًا عن:», a checklist of the screens with a tick or empty circle each, and a button «إلى الشاشة 1». The footer should not offer nothing on the last step.

**I9. First 10 seconds on a phone.**
- Route `#/`, 390. Screenshots `D/home_390_ar_dark.png` and `D/crops/c_home_top.png`.
- The first screen is text only: a 28 px brand title, one sentence, a full-width video button, and a large card that mixes the CTA with a start-mode question. The map, the product's identity, starts at about 560 px. The place cards then repeat the map with about 60 px of empty space inside each (`min-height` with the progress pinned at the foot) (`D/crops/c_home_cards.png`). Total height is 3,354 px.
- Fix:
  - Put the map first as the hero (cropped, about 60svh) and the next-step card as an overlay or bottom card on it.
  - Make the video a text link with a play icon.
  - Move «من أين تبدأ؟» to the catalogue, or to a one-time welcome sheet.
  - Place cards on phones become 72 px rows (icon, name, progress ring), with no `min-height`.

**I10. Under the next-step card at desktop, about 200 px of dead column.**
- Route `#/`, 1280. The card is about 320 px tall next to a 513 px map. Screenshot `D/home_1280_ar_dark.png`.
- Fix: stretch the card (`align-self: stretch`, CTA at the bottom), or fill the column with a compact “today” block (due review, daily challenge).

**I11. The single-line diagram is cut on phones with no sign that it scrolls.**
- Routes `#/review?c=c1` and `#/inspect?s=R1-1`, 390. Unit U3 is half visible (`D/review_390_ar_dark.png`).
- Fix: fit-to-width on phones (scale the `viewBox`), or a 24 px fade on the edge plus a «اسحب ←» hint, and `scroll-snap` per unit.

**I12. The page type scale drifts.**
- The 5 tokens are used, but so are 9, 10, 10.4, 12.48, 12.8, 13.12, 13.33, 13.6, 14.08, 14.4, 16, 17.6 and 20.8 px (old `rem`/`em` rules). Lab body text is 16 px while pages use 15 px.
- Fix: map every legacy `font-size` in `src/styles.css` (and `map.css`) to `--fs-1…5`. Add a lint step that greps for `font-size:` with a raw number outside the token block.

**I13. A focus box appears on a heading at page load.**
- Route `#/recall` with due items. An amber rectangle surrounds «السؤال 1 من 5» (`D/recall_390_ar_dark_prog.png`).
- Fix: `[tabindex="-1"]:focus { outline: none }`, or `:focus:not(:focus-visible) { outline: none }`, for headings focused by code.

**I14. Numbers separated from their units by line wraps, and orphan words.**
- In English: «1000 / kVA» on two lines (`D/crops/c_control_en.png`). In Arabic: «2 km» alone on the second line of the IDMT examples (`D/crops/c_idmt_1.png`). 117 orphan last lines were found on 390-wide captures.
- Fix:
  - Join a value and its unit with U+202F (narrow no-break space) in `fmt`/`num`, and give `.k-ltr`/`bdi` values `white-space: nowrap`.
  - Add a global `h1, h2, h3, .ds-sub, .k-qstem { text-wrap: balance } p, li, dd { text-wrap: pretty }`. These two rules remove most orphans in Chromium and WebKit at zero cost.

**I15. Units and copy are inconsistent.**
- Grading writes amperes as «أ» («أ 988»), the codex writes «400 فولت», and everywhere else uses `A`/`V`.
- Lesson 1 is «عشر دقائق / ten minutes» on home but «3 دقائق / 3 min» in the control room.
- Fix: Latin SI symbols everywhere, and one source string for the lesson duration.

**I16. In the light theme the map is a dark slab under a heavy shadow.**
- Route `#/`, light theme, all widths (`D/home_1280_en_light.png`).
- Fix: either a day palette for the art (`[data-theme=light] .mp-stage` with tokens for ground, buildings and windows), or an intentional “night window”: a 1 px border, no large drop shadow, and a caption.

### Minor

- **M1.** All 10 lab cards use the same flask icon. Gallery and field cards have no progress footer, so their anatomy and height differ from the lab cards. Their descriptions have no final full stop where lab descriptions do (`D/lab_390_ar_dark.png`). Give each lab its own icon (see P4) and a uniform footer.
- **M2.** Codex «الصورة الكبيرة» rows put the meta inline when the title is short and stacked when it is long, so rows differ (`D/crops/z_codex_rows.png`, `D/codex_390_ar_dark.png`). Always stack the meta under the title.
- **M3.** In the worked examples, «الخطوة التالية / Next step» looks like inline text next to the step label, and «…» is used as a placeholder (`D/crops/c_idmt_1.png`). Make it a small secondary button on its own line, and show hidden steps as 2 skeleton bars.
- **M4.** The native radio dot still shows inside the choice chips of the screen picker and the calculation setting (`D/lab-sc_1280_en_light.png`, `D/crops/c_power768.png`). Hide the input (`.sr-only`) and mark the selected chip with a ring and a check icon.
- **M5.** The lab footer spreads three items with `space-between`, so «في الشبكة» floats in the centre. Group the two ghost buttons at the start and keep «التالي» at the end.
- **M6.** Underlined blue text links («ابدأ من جديد», «اذهب إلى الميدان», «تلميح», «افتح المعرض») clash with the amber button system on the gallery and field pages. Use `.ds-btn.ghost` with an icon.
- **M7.** Emoji and glyph icons are mixed into a line-icon UI: 🎯 in the grading hint, ☰, ☆☆☆, ✗ in the warnings, ⏚. Use `<Icon>` everywhere, or style the glyphs as the same weight.
- **M8.** Developer artefacts are visible to players: «(انظر VALIDATION.md)» in the settings footer. Link to a page with a plain title instead.
- **M9.** Gallery and field show a pill-shaped switcher (exhibit, or isolate/restore) above a square segmented switcher, so two tab styles are stacked. Use `.ds-seg` for both.
- **M10.** The safety callout runs Arabic, then English, then Arabic in one box (`D/field-isolate_390_ar_dark.png`). Show only the page language, with the other language behind a small «English» disclosure.
- **M11.** Arabic number agreement: «0 من 43 مهارات» should be «43 مهارة». Use `Intl.PluralRules('ar')` categories in the i18n strings.
- **M12.** A player with 11 attempted skills sees «متمكّن في 0 من 43» and an empty bar (`D/crops/c_home_prog_cards.png`), which is discouraging. Use a two-tone bar (attempted, proficient) or a ring.
- **M13.** Breadcrumbs on the gallery and field pages show only «الرئيسية». Add the catalogue level («المختبر» / «المعرض والميدان») to match the labs.
- **M14.** On the «اذهب / Go» button the label is pushed off-centre by the chevron. Centre label and icon as a group, or make the button wider with `justify-content: space-between`.
- **M15.** The grading relay fieldsets use coloured outline-and-legend boxes, a third card style. Use `.ds-card` with a coloured inline-start bar.
- **M16.** In the game at 390, the 2D network is a thin vertical sliver in a tall dark box, and the HUD tiles wrap their labels («دقائق انقطاع المشتركين»). Use short HUD labels and let the network fill the width.

---

## Premium upgrades, ranked by impact ÷ effort

1. **One value primitive plus a bidi guard** (high impact, low effort).
   - A `<Q v={13.8} u="kV" />` component (or `q()` helper) that returns an LTR isolate with U+202F between number and unit and `nowrap`. Use it in every page, not only the labs.
   - Add the per-character e2e check.
   - This removes C1–C3 and I14 for good.
2. **`text-wrap` everywhere** (high, trivial): `h1–h4, .ds-sub, button, .k-qstem { text-wrap: balance }` and `p, li, dd, td { text-wrap: pretty }`. About 117 orphan lines go away at once.
3. **Map as the hero** (high, medium).
   - Landscape art from 600 px up. A cropped portrait hero of about 60svh on phones, with the next-step card docked to its bottom edge (glass panel: `backdrop-filter: blur(12px)`, 1 px top highlight).
   - A safe area for pins, pins that lift 2 px on hover, and a gentle pulse on the next-step pin only (respect `gs.motion`).
   - Below the hero: a compact place list, not 8 tall cards.
4. **A heading face and a type rhythm** (high, low).
   - Keep IBM Plex Sans Arabic for body text. For display (h1/h2) use a face with more character and good Arabic/Latin pairing, such as **Readex Pro** (variable, Arabic and Latin designed together) or **Alexandria**. Self-host only the Arabic and Latin subsets, at weights 600/700.
   - h1: 40/48 on desktop and 30/38 on phone, `letter-spacing: -0.01em` for Latin only.
   - Arabic body line-height 1.75, Latin 1.55.
   - Numbers: `font-variant-numeric: tabular-nums` in sans. Keep mono only for formulas and data tables; axis titles and readout labels go in sans.
5. **An icon set with meaning** (medium-high, low). Use one 24-grid line family (the current one) at a 1.75 stroke, with a distinct icon per lab:
   - IDMT: a curve. Short circuit: a lightning bolt with a break. Three-phase: three sines. Power factor: a phasor triangle.
   - Transformer: two coils. Reliability: a ring with a switch. Load in heat: a thermometer. Cable: a cable section.
   - PV: a sun over a panel. Earth: the earth symbol.
   - Tint each icon tile per place, as the home cards already do. Remove emoji.
6. **Plot kit polish** (medium-high, medium):
   - Responsive `viewBox` from the measured width.
   - Fixed 11–12 px text.
   - Marker labels as small chips with a background.
   - A collision-avoiding label stacker.
   - Grid lines `--line` at 0.5 px with major lines only at decades.
   - The same component for the grading TCC.
7. **Motion with intent** (medium, low).
   - Hash-route changes through the View Transitions API (`document.startViewTransition`): 160 ms cross-fade with an 8 px slide in reading direction, off when `data-motion=reduced`.
   - Lab steps cross-fade. Sheets slide up. Progress bars and rings animate once on first paint. Cards get a hover lift (`translateY(-2px)` with a slightly deeper shadow).
8. **Empty and locked states as design** (medium, low).
   - Codex locked cards: a category silhouette and a lock, and «3 بطاقات تُفتح في مهام التفتيش» as one row instead of 26 identical dashed boxes.
   - The locked «تحقّق» checklist (I8).
   - Recall “nothing due”: show the next due date.
9. **Progress that rewards effort** (medium, low): a two-tone progress bar, a rank ring in the control room («2 من 5 شهادات»), and the next certification named.
10. **Surface and elevation finish** (medium, low).
    - Cards: a 1 px inner top highlight (`box-shadow: inset 0 1px 0 rgb(255 255 255 / .04)`) and one soft shadow token. No nested cards (recall still nests: `D/recall_390_ar_dark_prog.png`).
    - Light theme: a warm off-white (#f6f4ef) instead of blue-grey, so the amber reads as brand rather than as a warning.

## Top 10 to do first

1. C1: `bidi()` on grading, inspection, codex, notes and glossary text (units on the wrong side).
2. C2: the XP badge «10+» becomes «+10» (`Hub.tsx:60`).
3. C4 + I9: the home map as a landscape hero on tablets and a short hero on phones; compact place list.
4. C5: pin safe area; the «Control room» pin is cut at the top of the map at ≥1024 px.
5. I4: one-column answers and parts lists; apply the odd-span rule to the codex grids; rank-chip summary.
6. I1 + I2 + I3: plots — no stroke on marker text, constant label size, grading TCC margins and collisions.
7. Premium 2 + I14: `text-wrap: balance/pretty`, and no-break joins between value and unit.
8. I5 + I6: short segmented labels; one primary button per view (control room, grading).
9. I7 + I8: real bottom sheets on phones; a designed locked state for «تحقّق».
10. Premium 4 + 5: a display heading face and distinct lab icons; remove emoji glyphs.
