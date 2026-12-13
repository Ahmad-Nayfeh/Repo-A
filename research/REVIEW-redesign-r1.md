# Review — redesign round 1 (D-095, branch `claude/redesign` @ 255d11b)

Reviewer: independent UX / mobile / Arabic-RTL / accessibility review. App code was not changed.

## Verdict

**Ship after fixing the Important items. The three goals are mostly met.**

- **Goal 1 (character, not gloomy):** met in the build. Each section looks clearly different in both themes (img 08, 09). One catch: **existing users will not see the light theme.** The old code saved `gs.theme='dark'` for everyone, so returning users (likely the owner too) still get the dark app (I-1).
- **Goal 2 (one clear way to begin):** the new home does this well. It has one primary button, nothing is locked, and progress is derived from keys the app already stores. Two problems remain. The control room still has its **own competing "start/continue" button**, and it can name a different next step (I-2). The breadcrumbs also contradict the tabs (I-3).
- **Goal 3 (phones):** mostly solid. I measured no horizontal overflow on any route at 360, 390 or 1280 px, saw no JS errors, and the tab bar and the sticky lab footer fit together correctly. The main gaps:
  - the 3D exhibit sits below the fold on a phone (I-6);
  - two contrast failures, both introduced by the new section colours (I-4, I-5);
  - small 3D and touch details (Minor items).

**Counts: Critical 0 · Important 6 · Minor 11.**

## How this was checked

- Ran `npm ci` and `npm run build` (both passed), then served the build with `vite preview` on port 4173 and drove it with the installed Playwright Chromium.
- Took 13 routes × 9 combinations of viewport, language and theme: 360×740 AR light, 360×740 EN dark, 390×844 AR light, 390×844 AR dark, 390×844 EN light, 1280×800 AR light and 1280×800 EN dark. Phones used isMobile, hasTouch and DPR 2.
- Repeated with a returning learner: `gs.tutorial=1` and `gs.career.done=[lesson1,lesson2]`, with and without `gs.training.0=3`.
- A script checked every visible text node: font size, and contrast against the nearest opaque background (gradient backgrounds were skipped). It also checked the size of every interactive element, horizontal overflow and the tab-bar geometry.
- I confirmed every reported failure by eye on a screenshot.
- Also checked: focus order and visible focus, keyboard Tab through the home page, reduced motion (`html[data-motion]`), and the 3D stage on a phone.
- Read: `src/path/*`, `src/ui/NavBar.tsx`, `src/mobile.css`, `src/sections.css`, and the `src/app.tsx`, `src/ui/Settings.tsx`, `src/map/MapPage.tsx` and `src/rmu/route.tsx` diffs.

What works well (not findings):
- The fresh home at 360 px shows the title, the hero and «ابدأ الدرس 1» in the first screen.
- Progress segments run right to left in Arabic (checked in the DOM: unit 1 is at x=301 of 360).
- Chevrons are mirrored. Focus rings are a visible 2 px everywhere.
- The tab bar is 65 px plus the safe area, and `.app` has 96 px bottom padding, so the last card clears it.
- The lab footer sticks 3 px above the tab bar.
- Section micro-motions run only under `data-motion='full'`, and `reduce` is applied when the device asks for it.
- The text rule (≥ 14 px) and the target rule (≥ 44 px) hold on phones apart from M-2 and M-11.

---

## Important

### I-1 · Existing users never get "follows the device" or the light theme
- **Where:** `src/app.tsx:73` (`store.get('gs.theme') ?? 'auto'`). The old code at `HEAD~1:src/app.tsx:56,66` ran `useState(store.get('gs.theme') ?? 'dark')` followed by `store.set('gs.theme', theme)` on every mount.
- **Evidence:** every user who opened any earlier version has `gs.theme='dark'` saved, even if they never chose it. For them the app opens dark, and Settings shows «داكن» as their own choice. The commit's "light by default / follows the device" only reaches fresh installs. The owner is the person most likely to judge the redesign on an existing install, and will still see the dark look described as "gloomy".
- **Fix:** add a one-time migration. If `gs.theme==='dark'` and a new flag `gs.themeSet` is missing, drop `gs.theme` so the app treats it as `auto`. Make Settings write `gs.themeSet=1` whenever the user picks a theme. Add a unit or e2e test that seeds `gs.theme='dark'` with `colorScheme:'light'` and expects `data-theme='light'`.

### I-2 · The control room still offers its own "start/continue" button, and it can disagree with the path
- **Where:** `#/control`, `src/ui/Pages.tsx:19-29` (`nextLesson` is computed from `gs.training.N` stars; there is also a «شاهد فيديو الشرح» button).
- **Evidence** (img 03), for a learner with lesson 1 and lesson 2 done (`done` list + `gs.training.0=3`, which is what `session.ts:100` writes):
  - `#/` → «افتح: وحدة الحلقة الرئيسية (RMU)»
  - `#/explore` → «اذهب: وحدة الحلقة الرئيسية (RMU)»
  - `#/control` → **«تابع التعلّم: الدرس 3»**

  The path puts lab `sc` before lesson 3, so the control room skips a station. A fresh learner also sees a third «ابدأ: الدرس 1» there. This works against goal 2 ("one next step in the whole app", which MapPage already follows).
- **Fix:** in `ControlRoom`, drop the primary button and the video button, or render the same next step as the home page (`pathState(livePathCtx())`, `stationHref`, `stationTitle`) as a secondary «تابع المسار» link. Keep the lesson list below as a list.

### I-3 · Breadcrumbs contradict the tabs
- **Where:** `src/ui/PageHead.tsx:19` (the root crumb was renamed to «المسار» globally), `src/rmu/RmuPage.tsx:249,397`, `TxPage.tsx:89`, `CablePage.tsx:90` (parent `#/lab` «المختبر»), and `src/review/ReviewPage.tsx:137`.
- **Evidence** (measured at 1280 px; phones show the same first and last step):

  | route | breadcrumb | active tab |
  |---|---|---|
  | `#/control`, `#/lab` | المسار | **استكشف** |
  | `#/lab/idmt` | المسار › المختبر | المسار (but «المختبر» is under استكشف) |
  | `#/gallery/rmu`, `#/field/isolate` | المسار › **المختبر** | المسار (an exhibit or the field is not a lab) |
  | `#/recall`, `#/review` | المسار › **غرفة التحكم** | المسار |

  A learner who taps the crumb from an exhibit lands on the lab catalogue, and the active tab jumps to «استكشف».
- **Fix:** derive the root crumb from `navTab(path)`: «المسار» `#/` or «استكشف» `#/explore`. Path stations (labs, gallery, field, review, inspect, recall) should get «المسار» only, or «المسار › الوحدة n». The control room and the catalogue should get «استكشف».

### I-4 · Field: a pressed operation button hides its position symbol (1.03:1 dark, 4.43:1 light)
- **Where:** `#/field/isolate` and gallery operation buttons, `button[aria-pressed='true'] .pos-sym`.
  - `src/styles.css:1422` sets `color: var(--accent)`.
  - `src/sections.css:76-77` sets the pressed field button to `background:#ffd000`.
- **Evidence** (img 04): in dark mode the «أغلق» button's «I» is yellow #ffd400 on yellow #ffd000. The IEC position symbol disappears exactly when it shows the current state. Light mode: #7a5800 on #ffd000 is 4.43:1.
- **Fix:** add `:root[data-section='field'] button[aria-pressed='true'] .pos-sym { color:#111; border-color:#111; }` (12.8:1).

### I-5 · Labs (dark): the red «توقّع:» label is 4.19:1 on the new blueprint panel
- **Where:** `#/lab/*` in dark mode, `src/lab/kit/butso.css:33` (`.bs-qh b { color: var(--off) }`). The panel is #10305d (`sections.css` lab-dark tokens).
- **Evidence:** #ff5468 on #10305d is 4.19:1, and 3.63:1 on `--raise` #163a6b (img 05, right). `research/proposal-palettes.py` checks each section's own tokens but not the shared state colours (`--off`, `--ok`, `--warn`, `--live`, `--dead`) on each section's panel. Blue panels are where `--off` drops.
- **Fix:** set `--off: #ff8a98` in the lab-dark block (5.83:1 on panel, 5.04:1 on raise). Extend the palette script to test the state colours against `--bg`, `--panel` and `--raise` of every section and theme.

### I-6 · Phones: the 3D exhibit is below the fold
- **Where:** `#/gallery/rmu` (also `tx`, `cable`, `substation`) at 360×740.
- **Evidence** (img 06): the first screen holds the breadcrumb, a 2-line title, a 4-line intro and the full safety and disclaimer box with its «English» toggle. The exhibit picker starts at y≈550. «اعرض المجسّم ثلاثي الأبعاد» is at y=756, under the tab bar (top 675). The station is called «معرض ثلاثي الأبعاد», but the learner sees no image or 3D without scrolling twice.
- **Fix:** on ≤ 600 px:
  - put the stage, or a static poster of it, directly under the title;
  - shorten the intro to one line with «المزيد»;
  - collapse the disclaimer into a one-line `<details>` whose summary carries the safety sentence. Keep it visible, but not as a 7-line block before the content.

---

## Minor

### M-1 · 3D hotspots overlap at 360 px
`#/gallery/rmu` after opening 3D (img 07): spots 10 and 13 overlap, and so do 9 and 14 and 5 and 6. Their 44 px hit areas overlap too, so a tap can open the wrong part.
**Fix:** below 400 px, nudge spots apart with collision avoidance in the projection step, or hide the numbered spots and use the part list (`.rmu-plist`) as the way in.

### M-2 · Part-list numbers are 12.8 px on phones
`.rmu-plist button .n { font-size:.8rem }` (`src/rmu/*.css:53`) is not in the `mobile.css` list (it covers `.rmu-plist button`, not its `.n`). Measured 12.8 px at 360 and 390 px.
**Fix:** add `:root .rmu-plist button .n` to the ≤ 600 px rule, and make sure `layout.spec` visits `#/gallery/rmu` with the part list visible.

### M-3 · The Android update banner covers the bottom tab bar
`src/native.css:3`: `.app-update` is fixed at `bottom: 12px + safe` with z-index 1000, which puts it on top of the tab bar (≤ 720 px).
**Fix:** inside `@media (max-width:720px)`, set `.app-update { bottom: calc(76px + var(--safe-b)); }`.

### M-4 · "Back" actions on path pages lead off the path
On `#/recall` (empty state) and at the end of `#/review`, «إلى غرفة التحكم» (`src/review/strings.ts:25`, `ReviewPage.tsx:129`) sends a learner to `#/control`. That page belongs to «استكشف» and has the competing button from I-2.
**Fix:** make it «إلى المسار» → `#/` when the page was opened from the path, i.e. whenever there is no place `skip`.

### M-5 · The two counters on the home page count differently
The hero and progress line say «2 من 23 محطة» (required stations only). The unit header right below says «2 من 3» (it counts the optional exhibit). A learner cannot reconcile them (img 02).
**Fix:** count required stations in both. If the optional one is counted, show «2 من 2 · ومحطة اختيارية».

### M-6 · Different verbs for the same next step
For the same station, the home page says «ابدأ الدرس 1 / تابع / افتح», the explore card says «اذهب» (`src/map/strings.ts:34`), and the control room says «تابع التعلّم».
**Fix:** move the hero's label rule into `path/titles.ts` and use it on both cards.

### M-7 · The next step can be an optional station with no way to skip it
A returning learner's only primary button opens the 3D exhibit (img 02), which is heavy on a phone. The optional station is not marked as optional in the hero, and there is no «تخطَّ».
**Fix:** when `next.optional`, add «اختياري» to the hero line and a secondary «تخطَّها إلى التالية» link that calls `markSeen(next.id)`.

### M-8 · «لاحقًا» on folded units reads as "locked"
Every unit after the current one says «لاحقًا / Later» (img 01), but D-095 says nothing is locked.
**Fix:** use «لم تبدأ · {n} محطات» / "Not started · {n} stations".

### M-9 · English lesson titles are lowercase
"Lesson 2 · breakers & switches" (`src/i18n/en.ts:146`, `trDesc0..2`). These strings are now shown as station titles.
**Fix:** "Breakers and switches", "Crews read indicators", "Delays, earthing, permits".

### M-10 · No skip link, and phones put the tab bar first in focus order
On every page, keyboard and switch users pass the brand and 4 tabs (5 stops) before the content. On phones those tabs are visually at the bottom. Measured on `#/`: Tab 1–5 are the nav, and Tab 6 is «افتح».
**Fix:** add a visually hidden «انتقل إلى المحتوى» link before `<nav>` that targets the page `h1` (which already has `tabIndex={-1}`).

### M-11 · Small leftovers
- **Settings footer link:** «المصادر والتحقّق» is 87×21 px on phones, a standalone link below 44 px. Give it `min-block-size: var(--tap)`.
- **Stale header in `src/sections.css:1-9`:** it still says "DESIGN PROPOSAL (branch claude/design-proposal only)" and documents `data-look` / `gs.look`, which this build does not implement. Update the comment so later sessions are not misled.

---

## Screenshots (`research/review-redesign-r1-img/`)

| file | shows |
|---|---|
| 01-home-fresh-ar-light-360.jpg | fresh learner home, first screens (positive; M-8) |
| 02-home-returning-ar-light-360.jpg | returning learner: optional exhibit as the only next step; counters (M-5, M-7) |
| 03-control-competing-cta-ar-390.jpg | control room «تابع التعلّم: الدرس 3» while the path says the RMU exhibit (I-2, I-3) |
| 04-field-dark-pressed-symbol.jpg | «أغلق» pressed: the «I» symbol disappears (I-4) |
| 05-lab-idmt-light-dark-footer.jpg | lab footer above the tab bar; dark «توقّع:» contrast (I-5) |
| 06-gallery-rmu-first-screen-360.jpg | gallery first screen, no 3D (I-6) |
| 07-gallery-3d-hotspots-360.jpg | overlapping hotspots (M-1) |
| 08-sections-dark-390.jpg | control, labs, codex and review in dark: distinct identities (goal 1) |
| 09-desktop-path-explore-ar.jpg | desktop path and explore, light |

---

## Resolution (implementer, 2026-12-13)

All Important items fixed; Minor items fixed except M-1 (left to D-096, which thins the phone pins to five main parts).
- I-1: one-time migration `migrateTheme()` (src/app.tsx): a saved `dark` without `gs.themeSet` becomes "follow the device"; Settings writes `gs.themeSet=1`. e2e: path.spec "theme".
- I-2: the control room's primary «تابع التعلّم» and video button are gone; it shows the path's next station as a secondary link (`data-test=hub-next`).
- I-3: the breadcrumb root follows the active tab («استكشف» for the control room and catalogue, «المسار» for stations, which drop the intermediate «المختبر» / «غرفة التحكم» step).
- I-4: field pressed buttons keep a black position symbol. I-5: lab-dark `--off: #ff8a98`; new unit test tests/unit/sections-contrast.test.ts checks text, links and the state colours (off, ok, warn) on bg, panel and raise for every section and theme (it also caught `--ok` at 4.36–4.48 on the light gallery and codex surfaces, now #0b6a46).
- I-6: on phones the gallery pages put the 3D stage (square, full width) right under the title, then the exhibit tabs and the safety card.
- M-2, M-3, M-4 (back to the path), M-5 (required stations in every count), M-6 (one label rule, `nextLabel`), M-7 (optional mark + «تخطَّها إلى المحطة التالية»), M-8 («لم تبدأ · n محطات»), M-9, M-10 (skip link), M-11 fixed.
