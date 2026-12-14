# Review — D-098 mobile pass, round 1

Independent review of the phone pass (Material 3 app chrome, phone tokens, flattening, Android shell). Reviewer: mobile UX, M3, RTL/Arabic, accessibility. No app code was changed.

- **Before:** `fdf16b4` (D-097 review r2)
- **After:** `18859fc` (head of `claude/tayyar-platform`, "D-098 mobile pass, part 1")
- **Scope:** `git diff fdf16b4 HEAD -- src android capacitor.config.json tests` (18 files, +597 / −30)

## 1. Method

1. I read CLAUDE.md, docs/STATUS.md and the whole diff. I read these files in full: `src/phone.css`, `src/ui/NavBar.tsx`, `src/ui/history.ts`, `src/ui/PageHead.tsx`, `src/native.ts`, `MainActivity.java`, `res/values*/splash_colors.xml`, `styles.xml`, `capacitor.config.json`, `tests/e2e/chrome.spec.ts` and the `layout.spec.ts` diff. I did not open docs/DECISIONS.md.
2. I built both revisions (`git worktree add /tmp/tb fdf16b4`, shared `node_modules`, `npx vite build`) and served them with `vite preview` on ports 4301 (before) and 4302 (after).
3. With Playwright (Chromium, `isMobile`, `hasTouch`) I captured 192 viewport screenshots: 2 revisions × {412×915, 360×740} × {ar, en} × {light, dark} × 12 routes (`#/`, `#/explore`, `#/codex`, `#/settings`, `#/control`, `#/training`, `#/lab/tprot`, `#/lab/idmt`, `#/gallery/rmu`, `#/field/isolate`, `#/recall`, `#/lab`). localStorage was set to `gs.lang`, `gs.theme`, `gs.themeSet=1`, `gs.dev.labs=1`, `gs.view=2d`, `gs.q3d=low`. For each shot I recorded:
   - visible text under 14 px;
   - interactive targets under 44 px;
   - horizontal overflow;
   - app bar and navigation bar heights;
   - whether the back arrow is present.
4. I also ran these interaction checks:
   - scrolled `#/lab/tprot` to y = 700 to check the app bar collapse;
   - opened the «للمتقدمين» bottom sheet (ar);
   - checked keyboard focus order and the focus ring on the bar;
   - read the computed transform of the back arrow in RTL and LTR;
   - measured contrast of `.ds-sub` and `.ds-more` in 8 sections × 2 themes;
   - pixel-diffed before and after at 768×1024, 1280×900 and 660×900.
5. I evaluated the Android code (`MainActivity`, `native.ts`, `history.ts`) by reading it and running its logic in Node. **I had no device or emulator.** Findings on native behaviour say so where they are not verified on hardware.

### What the measurements show

- **No regression in the simple checks.** For all 96 phone route × size × language × theme combinations:
  - text under 14 px: 0 before and 0 after;
  - horizontal overflow: none before or after;
  - small targets: unchanged. The only ones are two settings switches at 50×30 (their rows are taller) and a 44×44 hotspot on `#/field/isolate` at 412. `#/training` has 18, all inside the game SVG, as before.
- **App chrome measures as the brief asks.**
  - The app bar is 64 px and the navigation bar 80 px on every route with chrome.
  - The indicator pill is 64×32.
  - The back arrow appears on sub-pages only.
  - In RTL the arrow is mirrored (`matrix(-1,0,0,1,0,0)`, pointing right); in LTR it is not.
  - After scrolling, the bar takes `tb-collapsed tb-raised` and shows the h1 with an ellipsis on the correct side.
  - The sheet has 28 px top corners (was 20), a drag handle and a scrim, and focus goes to its close button.
- **Contrast is fine** for the intro text (6.7–9.2:1) and «اعرض المزيد» (6.0:1 light, 8.9:1 dark on the `tprot` page).

## 2. Findings

### Critical

**C-1 — In the Android app, the status bar icons turn white on the light app bar once a page scrolls (light theme, every section, every scrolled page).**

- **Where:** `src/native.ts:75–99` (`barColour`, `luminance`, `syncStatusBar`). Light theme, any route, after scrolling.
- **What is wrong:**
  - The raised app bar and several surfaces use `color-mix(...)`. Chromium returns their computed colour as `color(srgb 0.929 0.941 0.966)`, not `rgb(...)`. I measured this on every section: the bar background reads `color(srgb …)` in all 16 section/theme pairs.
  - `luminance()` takes the first three numbers and divides them by 255. For a near-white bar this gives 0.00029, where the correct value is about 0.88. I checked this in Node: `luminance("color(srgb 0.929098 0.940863 0.966118)") = 0.000285`.
  - So `dark` becomes `true` and the code sets `Style.Dark`, which means white status icons, on a near-white bar. Clock, battery and signal become unreadable on every scrolled page in the default theme. At the top of a page the bar is `var(--bg)`, which is `rgb()`, so the bug shows only after scrolling. It flips back and forth as the user scrolls.
- **Same root cause on the web:** `syncThemeMeta()` writes the raw `color(srgb …)` string into `<meta name="theme-color">`. I have not checked which browsers accept `color()` there. If one rejects it, the browser bar falls back to the default colour.
- **Fix:** turn the computed colour into sRGB bytes before using it. Two ways:
  - paint it once on a 1×1 canvas (`ctx.fillStyle = c; ctx.fillRect(0,0,1,1); getImageData`), which handles `rgb`, `color(srgb …)` and `oklch`; or
  - parse `color(srgb r g b)` as 0–1 values.

  Write the normalised `rgb()` into the meta tag. Add a unit test for `luminance()` with an `rgb()` input and a `color(srgb …)` input. Use the contrast crossover (about 0.18) as the threshold instead of 0.4 (see M-6).

### Important

**I-1 — With edge-to-edge on, the on-screen keyboard can cover lab number fields (Android app, not verified on a device).**

- **Where:** `MainActivity.java:31–41`; `capacitor.config.json` (`adjustMarginsForEdgeToEdge: "disable"`); the manifest sets no `windowSoftInputMode`.
- **What is wrong:**
  - The activity calls `setDecorFitsSystemWindows(false)` and turns off Capacitor's own margins. The insets listener passes on only `systemBars | displayCutout`.
  - On API 30+ with decor-fits off, the window is no longer resized for the keyboard (IME). Nothing in the app reacts to IME insets instead.
  - The labs use text inputs (`src/lab/kit/controls.tsx:48`, `inputMode="decimal"`), and Settings has an import field. A field in the lower half of the screen can end up under the keyboard, and the sticky `.lab-foot` and the navigation bar can sit over it as well.
  - This is the usual failure of this inset setup. I could not run it on a device, so it is unverified.
- **Fix:** in the listener, also read `WindowInsetsCompat.Type.ime()`. Then either:
  - set `v.setPadding(0, 0, 0, max(0, ime.bottom - sys.bottom))` on the web view; or
  - pass the keyboard height as `--nat-kb` and hide `.tb-items` / `.lab-foot` while it is above 0.

  Test on Android 11, 13 and 15 with a lab number field near the bottom of the screen.

**I-2 — The Android back button does not close the game's SBO and checklist dialogs, or the Settings import confirmation. It navigates away underneath them.**

- **Where:** `src/native.ts:102–110` (`onBack` looks only for `dialog[open]`). The dialogs are `src/ui/Game.tsx:229` (`div.modal-back[role=dialog][aria-modal=true]`, Sbo), `Game.tsx:517ff` (Checklist) and `src/ui/Settings.tsx:154ff` (ConfirmImport). They close on Escape only.
- **What is wrong:** the brief says the back button closes sheets and dialogs first. These three dialogs are not `<dialog>` elements. Back calls `goBack()` and leaves `#/control` or the shift with a select-before-execute step half done, or leaves Settings mid-import. The same happened before (`history.back()`), but this pass claims "closing sheets first", and the most consequential dialogs are the ones it skips.
- **Fix:** in `onBack`, after the `dialog[open]` check, look for `[role=dialog][aria-modal=true]`. If one exists, dispatch `new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })` on `window` and return. Better long-term: move the three dialogs to `<dialog>`. Add an e2e test that opens SBO and simulates back.

**I-3 — The desktop and tablet navigation bar changed: icons went from 20 px to 24 px.**

- **Where:** `src/ui/NavBar.tsx:75` (`size={24}` applies at every width).
- **What is wrong:** I pixel-diffed before and after at 768×1024 and 1280×900 on `#/`, `#/lab/tprot`, `#/settings` and `#/codex`. The only differences are in the bar's item row (bounding box y 21–65, about 2,000–3,100 changed pixels). The icons grew and the items moved apart. Nothing else on tablet or desktop changed. The brief says tablets and desktop must not change. This is small and not a functional regression, so I rate it Important rather than Critical.
- **Fix:** keep `size={20}` in the markup and set `.tb-ico svg { width: 24px; height: 24px }` inside the `≤ 720px` block of `phone.css`. Alternatively, pick the size with a matchMedia check.

**I-4 — Keyboard focus order: from the top app bar, focus jumps to the bottom navigation bar before the page content.**

- **Where:** `src/ui/NavBar.tsx:68–80`. `.tb-items` sits in the same `<nav>` as the back arrow, before `<main>`. `phone.css:71` moves it with `position: fixed` to the bottom.
- **What is wrong:** on a phone with a keyboard or switch access, the order is: back arrow (top) → four tabs (bottom of screen) → h1 (top). I confirmed this: Shift+Tab from the focused h1 lands on a `.tb-item`. The visual order and the focus order disagree (WCAG 2.4.3). The back arrow and title also sit inside a landmark called «التنقل الرئيسي» / "Main navigation", so screen readers announce the app bar as navigation.
- **Fix:** render the bottom bar after `<main>`. Two ways:
  - a second `<nav aria-label={t('nav_main')}>` holding only `.tb-items`, placed after `main` in `app.tsx`; or
  - CSS `order` inside a shared flex parent.

  Put the back arrow and title in a `<header>` (banner) instead of the nav. The focus ring itself is visible in both themes (2 px, `rgb(29,78,216)` light and `rgb(216,236,255)` dark).

**I-5 — The app bar title appears late in the Android app, because the collapse threshold ignores the status bar inset.**

- **Where:** `src/ui/NavBar.tsx:41` (fixed `-64px` root margin and `top < 64`); `phone.css:32` (`--appbar-h: calc(64px + var(--safe-t))`).
- **What is wrong:** in the app the bar is 64 px plus the status bar height (24–48 px). The h1 goes under the bar when its top passes 64 + inset. The title only appears once the top passes 64. For about 24–48 px of scrolling the page title is hidden under the bar and the bar shows no title. This is not visible in the browser (inset 0), so the e2e test passes.
- **Fix:** read the bar's real height (`document.querySelector('.tabbar').getBoundingClientRect().bottom`) and build the IntersectionObserver `rootMargin` from it. Re-create the observer when `--nat-t` changes, or use a scroll handler that compares `h1.getBoundingClientRect().bottom` with the bar's bottom.

### Minor

**M-1 — Settings section labels went from 15 px to 22 px.** The rule `:root h2 { font-size: var(--fs-4) }` (`phone.css:117`) catches `.set-h`. «اللغة والعرض» / "LANGUAGE & DISPLAY" are now 22 px, with their 12 px icon beside them. In the English uppercase face they read as banners, not group labels; see after_412_en_light settings. In M3, a list group label is title-small (14) or label-large. Fix: `:root .set-h { font-size: var(--fs-1); font-weight: 700; }`, or exclude `.set-h` from the h2 rule.

**M-2 — The breadcrumb fallback can get stuck after a no-op replace.** In `history.ts:24`, `replaceHash()` sets `replacing = true`. If the target hash equals the current one, no `hashchange` fires and the flag stays set. The next real navigation then does not add to the depth, so back from that page uses the breadcrumb instead of history. Fix: skip the call when `h === location.hash`, or reset the flag in a `setTimeout`.

**M-3 — The import flow wipes the depth stamp.** `Settings.tsx:124` calls `history.replaceState(null, '', '#/control')`. That clears `d`, so the back arrow on `#/control` replaces the page with `#/explore` even when the user has in-app history. Fix: `history.replaceState({ ...history.state }, …)` (keep `d`).

**M-4 — Back from a non-home tab root goes to the previous page, not home.** In `history.ts:30–34` with depth > 0, back from `#/codex` returns to whatever page came before. On Android, back from a tab other than the start tab normally goes to the start tab. The module comment in `native.ts:3` says "goes home from another tab root", but the code does this only for deep links. Fix: in `onBack`, if the path is one of `ROOTS` and not `/`, call `replaceHash('#/')`. Or correct the comment if the current behaviour is wanted.

**M-5 — The 600–720 px band now mixes two systems.** From 600 to 720 px the phone chrome applies: breadcrumbs hidden, back arrow, 80 px bar. The phone tokens apply only below 600 px, so cards keep their borders and shadows and the old type scale. See the 660×900 diff; the whole page changed. The brief limits the pass to < 600 px. Either move the app bar block to `max-width: 599.98px` (keep D-095's bottom bar to 720) or apply the tokens up to 720 too. Decide on purpose.

**M-6 — The status bar icon threshold.** `native.ts:94` switches at luminance 0.4. Mid-tone bars between 0.18 and 0.4 get white icons even though dark icons would contrast better. Use 0.179, where contrast against black equals contrast against white. This matters once C-1 is fixed.

**M-7 — The splash follows the device theme, not the app's.** `values-night/splash_colors.xml` follows the system night mode. A user who chose the light theme in the app on a dark device sees a dark splash, then a light app. Optional fix: use `AppCompatDelegate.setDefaultNightMode` from the saved choice, or accept it and record it in LIMITS.

**M-8 — The drag handle does nothing.** `.sheet-grab` (`phone.css:186`) looks like a handle, but the sheet cannot be dragged down to close. M3 allows a handle that is only visual, but users will try to drag it. Optional: close on a downward swipe of more than 80 px, or give the handle `aria-hidden` and keep the close button as the only way out (this is already the case).

**M-9 — Status bar sync work on every scroll frame.** `native.ts:118` calls `getComputedStyle` on the bar and body on each scroll rAF, and `syncThemeMeta` writes the DOM each time. Cheap, but only `raised` changes the colour. Fix: observe the `tb-raised` class with a MutationObserver instead of listening to scroll.

**M-10 — The «اعرض المزيد» rule is based on character count.** In `PageHead.tsx:28` the threshold is `sub.length > 110` characters. At 360 px, a 100-character Arabic line wraps to three lines and is not clamped; at 412 px, 111 characters can fit in two lines and still get a toggle. Optional: measure `scrollHeight > clientHeight` after layout.

## 3. Upgrades (optional)

- **A title in the bar from the start on sub-pages.** At the top of a sub-page the 64 px bar holds only the arrow, which leaves a large empty band; see `#/control` and `#/recall`. M3's small top app bar always shows the title. Showing the section name (e.g. «المسار» / «الموسوعة») until the h1 scrolls under would fill the band without repeating the h1.
- **A check mark in the selected segment.** M3 segmented buttons show one; today only the fill marks the selected segment. It also helps users who cannot tell the fill tones apart.
- **Lock the 64×32 pill in the test.** `chrome.spec.ts` checks the pill size; it could also run at 360 px and in dark mode.

## 4. Verdict

**Not ready to ship: 1 Critical, 5 Important, 10 Minor.**

The web pass largely meets the brief at 360 and 412 px in both languages and both themes:

- tokens, 48 px targets, no text under 14 px;
- the flat cards and lists read as intended;
- an M3 app bar with a correctly mirrored back arrow and a collapsing title;
- an 80 px navigation bar with the pill and labels always shown;
- 28 px sheets with a handle and scrim;
- reduced motion respected;
- section identities, the guided path, the 3D stage and the lab template all intact.

The blockers are in the Android layer, which the e2e suite cannot see:

- **C-1** makes the status bar unreadable on every scrolled page in the default light theme.
- **I-1** (keyboard) and **I-2** (back over the game dialogs) need fixing and a run on a real device.
- **I-3** is a small change to the desktop and tablet bar, which the brief says must not change.
- **I-4** and **I-5** are accessibility and polish issues in the new chrome.

Fix C-1 and I-1 to I-5, then run round 2 on an Android device or emulator (API 30 and 35) with at least these checks:

- the status bar icons before and after scrolling, in both themes;
- a lab number field with the keyboard open;
- the back button from a deep link, a sheet, an SBO dialog and each tab root.
