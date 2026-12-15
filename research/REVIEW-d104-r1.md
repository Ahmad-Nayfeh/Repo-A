# Review: D-104 (open items, phone sweep, 48 px 3D pins, drag-to-close sheets, NEEDS-AHMAD pruned), round 1

Reviewer: independent (Claude Code session), 2026-12-15. I did not write the changes.

- **Revision under review:** `e6a1df8..6f46984` on `claude/tayyar-platform` (one commit, 20 files).
- **Read first:** CLAUDE.md, AGENTS.md, docs/TEACHING-RULES.md, the token block at the top of src/phone.css. D-104 in
  docs/DECISIONS.md, research/AUDIT-open-items-d104.md and the D-104 line in docs/STATUS.md were read only after the
  findings below were written (comparison at the end).
- **Untouched:** nothing under `src/`, `tests/` or `docs/` was edited. Nothing was deployed; `android/` was not touched.

## Method

- **Code read:** the whole diff; `src/ui/sheetDrag.ts` with both callers (`src/lab/kit/Shell.tsx`, `src/rmu/Stage3D.tsx`),
  the sheet CSS it relies on (`src/styles.css` 886-890 and 1342-1354, `src/phone.css`), the Android back path
  (`src/native.ts` 100-136), the declutter and the RMU callout row (`src/three/declutter.ts`, `src/three/spots.ts`,
  `src/three/rmu/scene.ts`).
- **Build and gates:** `npm ci`, `npx vite build` (ok), `npx vite preview --port 4403`. `node scripts/dashes.mjs`: 0
  strings with a dash. Vitest `catalogue`, `declutter3d`, `teaching-rules`: 73 of 73 pass. Playwright (`--trace off`)
  `chrome.spec.ts`, `stage3d.spec.ts`, `rmu.spec.ts`: 22 of 22 pass; `layout.spec.ts`: 28 of 28 pass (7.9 min).
- **Phone sweep (own script, Chromium, deviceScaleFactor 1, touch, mobile):** 31 routes (path, explore, control, lab
  catalogue, all 12 labs, codex, settings, notes, glossary, about, review, inspect, recall, grading, the four galleries,
  `#/field/isolate`, `#/field/restore`) × 360 × 740 and 412 × 915 × Arabic and English × light and dark = 248 page
  states. Per state: sideways scroll, targets under 48 px, text under 14 px, clipped text, bordered surfaces whose
  radius is off the 0/12/28/full scale, page errors; plus a screenshot of every state, looked at as contact sheets.
  Result: no sideways scroll, no target under 48 px, no text under 14 px, no clipped text, no page error. Two off-scale
  radii (m-6). Dark mode needed `gs.themeSet=1` besides `gs.theme=dark` (src/app.tsx:70); the dark pass was run with both.
- **Drag to close, with real touch input** (CDP `Input.dispatchTouchEvent`, so `touch-action`, pointer capture and
  scrolling behave as on a phone), at 360, 412 and 660 px: the idmt «للمتقدمين» sheet and the 3D part sheets of
  `#/gallery/rmu`, `tx`, `substation`, `cable`. Short drag, long drag, swipe in the body both ways, a drag from a
  scrolled sheet, touch tap on the close button, Escape, the Android back path (the same `cancel` dispatch as
  src/native.ts:113), and a mouse drag.
- **3D pins:** sizes, centre distances and stage bounds on every 3D route at 360 (and substation at 412) with «كل
  الأجزاء» on; then the same routes built from `e6a1df8` (own worktree and build, port 4404) to count which pins show
  before and after the 48 px change, main parts and all parts.
- **Rules:** diff grepped for `gs.*` keys (none renamed or dropped; `gs.view` in the new test is an existing key,
  src/ui/Game.tsx:47), model identifiers (none), dmath (the diff adds `Math.max` only in render code, outside
  src/engine and src/data). D-103: the one added source file (`src/ui/sheetDrag.ts`) has its INDEX row; the audit file
  is covered by the `research/AUDIT-*.md` pattern; the catalogue test passes.

## What works (checked, no finding)

- **Drag to close:** at 360 and 412 px a 40 px drag on the header moves the sheet (`translateY(40px)` mid-drag,
  REVIEW-d104-r1-img/drag-mid-360.jpg) and springs back; 140 px closes it. A swipe in the body scrolls the sheet (the
  dialog is the scroller) and never closes it. A drag starting on the close button is ignored by the drag and the tap
  still closes. Escape, the close button and the Android back path all still close. A mouse drag does nothing, as
  documented. A drag from a scrolled sheet closes it. The 3D part sheets close by drag and return focus to the
  parts-list button that opened them (`part-tank`, `part-enclosure`, `part-sheath`), as Escape does.
- **3D pins:** every shown pin is 48 × 48 px, no two closer than 50 px between centres, none outside the stage, on all
  five 3D routes; the field unit row stays inside the stage (`#/field/isolate`, 8 of 8 shown). The shown set is the same
  before and after the change at the default views (rmu, tx, substation, cable at 360; rmu, substation at 412; main
  parts and «كل الأجزاء»). `edge` 24 and the reserved-rectangle margin `gap / 2` = 25 keep a 48 px disc inside the stage.
- **Phone CSS:** grading's targets and `.toggle` reach 48 px; the radius sweep took effect on the listed surfaces; the
  stacked chain-summary caption spans the width (layout.spec ilock screens pass).
- **Rules:** see Method. Arabic first everywhere I looked; no user-facing dash.

## Findings

### Critical

None.

### Important

**I-1. The check mark on the selected segment wraps the label onto two or three lines at 360 px (and two at 412).**
- **Where:** src/phone.css:170-172 (the `::before` rule); seen on `#/settings`, 360 × 740 and 412 × 915, both languages,
  both themes. REVIEW-d104-r1-img/i1-check-wraps-360.jpg, i1-with-without-check-360.jpg.
- **What:** the rule keeps the mark on groups of up to three segments, but at 360 px a third of the row is 97 px and
  the mark plus its margin takes about 20 px of it. Measured on the selected button (text box from a `Range`):
  - Theme «داكن (مناوبة ليلية)» / "Dark (night shift)" selected: 3 lines, the button grows from 48 to 53 px so the row
    is uneven, and the text box runs 2 px past the pill at top and bottom (ar and en, 360). Two lines at 412 (ar).
  - «حسب الجهاز» / "Follow device", the default of theme and motion, so what every new user sees: 2 lines in a
    48 px pill, in both languages and themes at 360. With the mark switched off, «حسب الجهاز» fits on one line.
  - A sweep of every `.seg` / `.ds-seg` on 41 routes (the twelve labs also at `?s=2`, every `<details>` open) at 360 px found the wrap only on settings.
  The mark is meant to make the choice clearer; here it makes the selected segment the hardest to read, the opposite
  of the M3 behaviour the comment cites (M3 drops the mark when the label would not fit). The new test in
  tests/e2e/chrome.spec.ts only checks `content` is "✓", so it cannot see this.
- **Fix:** show the mark only where it fits. Options, simplest first: (a) apply it to two-segment groups only
  (`:not(:has(> :nth-child(3)))`), which keeps language and digits and drops it on theme, motion and quality; or
  (b) shorten the long labels («داكن» / "Dark", with "night shift" moved to the row's description) and keep the rule
  only at ≥ 412 px for three segments. Add a test: the selected segment's text is one line and its height equals its
  siblings' at 360 px in both languages.

**I-2. NEEDS-AHMAD §0 gives the owner the wrong publishing baseline.**
- **Where:** docs/NEEDS-AHMAD.md §0 ("nothing after `68059fd` is published"; "one local commit … `7b3d274`").
- **What:**
  - `68059fd` (the D-102 review fixes, 2026-12-15) was never published. The last publish is 1.5.1 on 2026-12-12
    (commit `0084560` records it; docs/STATUS.md line 19). Every round from D-091 to D-104 says "not deployed"; that
    is 40 commits after `0084560`. Read as written, the owner would believe D-091 to D-102 (the sc, tx, rel chains,
    ilock, the redesign, the teaching retrofit, the 3D work) are live.
  - The site text: D-101 recorded two unpushed local commits in the site repository, `daac212` and `c6ea4e2`
    (docs/DECISIONS.md:1026, the D-101 line in STATUS). NEEDS-AHMAD now names only `7b3d274`. I cannot see the site
    repository, so either those two were pushed (then say so) or they are still local and the item undercounts.
  This file's only purpose is to tell the owner what to do, so a wrong baseline matters more here than elsewhere.
- **Fix:** "The live site runs 1.5.1 (2026-12-12). Everything since (D-091 to D-104) is built but not published."
  For the site text, list every unpushed commit (or "the local commits up to `7b3d274`" if the earlier ones are its
  ancestors).

### Minor

**m-1. `sheetDrag` keeps its state in a closure that is rebuilt on every render.**
- **Where:** src/lab/kit/Shell.tsx:72, src/rmu/Stage3D.tsx:190, src/ui/sheetDrag.ts:8-10.
- **What:** `const drag = sheetDrag(...)` runs in the component body, so each render makes new handlers with
  `y0 = null`, and Preact swaps the listener. A re-render during a drag drops the gesture: `pointerup` returns early
  and the inline `translateY` stays until the next touch. Nothing re-renders these sheets during a drag today (the
  page under a modal does not update), so this is latent.
- **Fix:** keep the state across renders (`useMemo(() => sheetDrag(...), [])` with the close callback in a ref, or a
  small `useSheetDrag` hook); and clear the transform in `pointerup` before the early return.

**m-2. Release and close are instant.**
- **Where:** src/ui/sheetDrag.ts:24-28.
- **What:** a short drag snaps back with no transition; a long drag removes the sheet from wherever it was dragged to,
  with no slide-out; the backdrop does not lighten as the sheet goes down. It works, but it reads as a jump next to
  the 0.2 s `sheet-up` entry, and falls short of the M3 feel the round aims for.
- **Fix:** on release set `transition: transform .2s var(--ease)` (none with `data-motion='reduce'`), animate to
  `translateY(100%)` before calling `onClose`, and fade the backdrop by the drag fraction.

**m-3. The drag handle's hit area is 32 × 4 px.**
- **Where:** src/phone.css:198 (`.sheet-grab`), the handlers on it in Shell.tsx:76 and Stage3D.tsx:205.
- **What:** measured 32 × 4 px; the 16 px above it is margin, so a finger on the visible handle often lands on dead
  dialog area. The header below works, so the gesture is not lost, but the comment in sheetDrag.ts says the drag
  "starts on the handle". M3 gives the handle a 48 dp target.
- **Fix:** make the handle 48 px tall with the 4 px bar drawn inside it (padding plus `background-clip: content-box`,
  or a `::before` bar), and drop the margin.

**m-4. The lab sheet leaves focus on `<body>` when it closes (pre-existing; the drag adds one more path).**
- **Where:** src/lab/kit/Shell.tsx:70-80.
- **What:** after the idmt «للمتقدمين» sheet closes by drag, close button or Escape, `document.activeElement` is
  `<body>` (360, 412 and 660 px). Only the Android back path, which calls `dialog.close()` before the unmount, returns
  focus to the «للمتقدمين» button. The 3D sheet already restores focus (Stage3D.tsx:192-202).
- **Fix:** close the native dialog before unmounting (`ref.current?.close()` in the handler, which restores focus), or
  reuse Stage3D's opener logic.

**m-5. The check mark is part of the accessible name.**
- **Where:** src/phone.css:172.
- **What:** Chromium's accessibility tree reads `radio "✓ English" [checked]`, so a screen reader says "check mark"
  before the label of a control it already announces as checked.
- **Fix:** `content: '✓' / '';` (alternative text for generated content), keeping a plain `content: '✓'` line before it
  for browsers without the syntax.

**m-6. Two radii are still off the scale after the "last surfaces" sweep.**
- **Where:** `.pos-sym` 6 px (src/styles.css:1457; `#/gallery/rmu`, `#/field/isolate`, `#/field/restore`, all sizes),
  `.skip-link` 10 px (src/mobile.css:25; visible when focused, every route).
- **What:** both are bordered or filled surfaces with a radius outside 12/28/full. `.pos-sym` is also a bordered badge
  inside a button.
- **Fix:** `.pos-sym` full radius (it is a 22 px chip) or no border inside the pressed button; `.skip-link`
  `var(--rad-full)` like the other buttons.

**m-7. LIMITS' Arabic summary still points the 450 MVA fault level at NEEDS-AHMAD, which does not list it.**
- **Where:** docs/LIMITS.md:92 («ما لم يُتحقق منه بعد … مستوى القصر 450 MVA … مذكورة في NEEDS-AHMAD»).
- **What:** the pruned NEEDS-AHMAD names the 1000 A NER, the FPI pickup, the 0.4 s window, 278/285 A and the terms,
  but not 450 MVA (neither did the version before D-104). The round de-staled the next line but not this one.
- **Fix:** add the 450 MVA source fault level (KSA-31, KSA-02 snippets, LIMITS line 46) to NEEDS-AHMAD §9 or §12, or
  drop it from the sentence.

**m-8. NEEDS-AHMAD §13 tells the owner to expect "a pin fewer".**
- **Where:** docs/NEEDS-AHMAD.md §13, second bullet (and the same idea in LIMITS §3).
- **What:** at the default views the shown pins are identical before and after (Method). The owner may look for a
  missing pin and not find one.
- **Fix:** "a crowded stage may hide a pin sooner in some views; at the first view of each exhibit nothing changed".
  The same wording fits D-104 decision 1 and audit item 5.

## Verdict

**Not yet converged: 0 Critical, 2 Important, 8 Minor.** The code is sound: the drag works with real touch on both
sheet kinds, keeps every other way to close a sheet, does not disturb scrolling the sheet, and the 48 px pins hold
their spacing on every 3D route; the gates and the four affected e2e files pass, and the phone sweep found nothing
under 48 px or 14 px and no sideways scroll. Fix I-1 (the check mark breaks the settings segments on 360 px phones)
and I-2 (NEEDS-AHMAD's publishing baseline), then a short check of settings at 360 px in both languages is enough;
the Minor items can follow.

## Comparison with the round's own record (read after the findings)

- **Sweep:** the audit's sweep (31 routes, 248 screens, sweep table S1-S4) matches this one in scope and in its result
  for targets, type, clipping and sideways scroll. It fixed the radii it listed in S2 (confirmed here) but its
  inventory did not include `.pos-sym` or `.skip-link` (m-6), and it did not look at the selected segment once the
  check mark was added (I-1; audit item 9 marks the mark **F** on the strength of the `content` test).
- **Drag (item 8) and pins (item 5):** agree; the drag also holds up with real touch input, which chrome.spec's
  synthetic pointer events do not exercise. The "pin fewer" in decision 1 and item 5 was not observed at the first
  views (m-8).
- **Docs (items 3, 4, 25):** the pruning of NEEDS-AHMAD is right in substance: every section left is an owner decision,
  an owner action or a device check. The errors are the publishing baseline and the site-text commits in §0 (I-2),
  which the audit's item 25 does not examine, and the 450 MVA cross-reference in LIMITS (m-7).
- **"No Critical or Important finding was still open":** not re-checked across the earlier reviews; out of scope here.

## Resolution (author, 2026-12-15; D-104)

| # | Outcome |
|---|---|
| I-1 | **Fixed.** The check mark shows only in two-segment groups (`:not(:has(> :nth-child(3)))`); the three-way theme and motion switches and the four-way 3D quality switch keep the fill only, so no label wraps at 360 px. chrome.spec now checks that every settings segment stays at most 48 px tall at 360 px, in Arabic and English. |
| I-2 | **Fixed.** NEEDS-AHMAD §0: the web app is live up to `68059fd` (site commit `f1c1c24`); D-103 and D-104 are not published; the APK is still 1.5.1 (the release is the owner's); the D-101 site text (`daac212`, `c6ea4e2`) is published in site commit `65c81d2`; one local site commit, `7b3d274`, is not pushed. |
| m-1 | **Fixed.** `useSheetDrag` keeps its handlers in `useMemo` and the close callback in a ref. |
| m-2 | **Fixed.** On release the sheet springs back or slides out in 0.18 s; the backdrop's opacity follows the drag (`--drag`); with reduced motion both are cuts. |
| m-3 | **Fixed.** The handle is a 48 × 48 px target with the 4 px bar drawn inside it. |
| m-4 | **Fixed.** The lab sheet closes through `dialog.close()` (close button, drag; Escape takes the native path), so focus returns to the button that opened it; e2e checks it after a drag. |
| m-5 | **Fixed.** `content: '✓' / ''` after a plain `content: '✓'` fallback. |
| m-6 | **Fixed.** `.pos-sym` and `.skip-link` take the full radius on phones. |
| m-7 | **Fixed.** The Arabic summary now says the unverified values are marked in the app and those that need the owner's decision are in NEEDS-AHMAD. |
| m-8 | **Fixed.** NEEDS-AHMAD §13, LIMITS, D-104 decision 1 and audit item 5: "a crowded stage may hide a pin sooner in some views; the first view of each exhibit shows the same pins". |
