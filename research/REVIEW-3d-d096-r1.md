# Review round 1 — D-096 3D exhibits (B1–B3)

_Independent review, 2026-12-14. Branch `claude/3d-d096` at 8c0b5db, scope `git diff origin/claude/tayyar-platform...HEAD` (28 files, +1783/−202). I did not read DECISIONS D-096 or any summary of the work. My view comes from the code, the built app (`npm run build`, `vite preview` on port 4411), my own Playwright screenshots (Chromium with SwiftShader, `gs.q3d` forced to low, medium or high, Arabic and English, 360×740, 390×844 at DPR 2, and 1280 px), and the tests._

## Result

**0 Critical, 7 Important, 13 Minor.**

What works, checked on the running app:
- **Hotspot declutter (M-1 of review redesign-r1):** at 360 px with «كل الأجزاء» on, the closest pair of shown pins is 47 px apart on the RMU (9 pins), 46 px on the transformer (7) and 50 px on the cable (10). Every pin is 44 × 44 px.
- **Default pins:** 5 shown by default on the RMU, transformer and cable exhibits. The substation shows 3 (see M-13).
- **Phone layout:** no sideways scroll at 360 or 390 px (`scrollWidth` equals the viewport width). Every stage-bar, tour and sequence button is at least 44 px. No text under 14 px in the stage bar, the sequence panel or the pins.
- **Accessibility scan:** axe finds no violations in `.rmu-page` with the tour open, or with the sequence on a refused step.
- **Sequences follow the engine:** every refusal code the sequences expect matches what `apply()` in `src/engine/switchgear.ts` returns. The refusal box reuses `REFUSAL[...]` and the ilock link, so the wording is the same as the gallery's.
- **Reduced motion:** `spinning` stays false under `gs.motion=reduce` and on the low tier.
- **Tests:** unit tests `declutter3d`, `sequence3d` and `tour3d` pass (31 of 31). The branch's own e2e spec `stage3d.spec.ts` fails 4 of 9 tests here (I-7).
- **Safety wording in captions:** proving dead is always called a procedure that no interlock replaces. The open step says the cable can still be live from its far end. Nothing implies live work. The tap-changer, cable and gauge captions repeat the part cards. (The one gap is I-3.)

---

## Critical

None.

---

## Important

### I-1 The operating lever is never visible in the RMU exhibit's switching sequence (all tiers)
**Evidence:**
- img/05 (four RMU sequence steps at 390 px): no lever in any step.
- img/07 (low and high tiers, during the move and after it): no lever.
- img/06: I recoloured the lever's three meshes bright green and turned off their depth test. Only a green dot at the socket is drawn.
- In the scene the lever is `visible: true`. Its arm projects on screen from NDC y 0.16 to −0.33, which is in view and below the socket.
- In the substation exhibit, the same `RmuRig` lever does draw (img/08, black arm and red grip on unit 2).

**Cause:** `src/three/rmu/scene.ts:137` creates each `RmuRig`, which adds the lever to `r.root`, before `setupClipping()` runs at `:146`. `setupClipping()` (`:168–173`) walks `r.root` and gives every material outside its `inner` set the cutaway plane. That includes the lever's steel, black and red materials. The plane sits just in front of the panel even at cut 0 (the rig's own comment in `rig.ts:33–34` says this). So everything of the lever in front of the panel is clipped away, which is all of it except the stub's base. The substation has no clipping plane, so there it shows.

**Fix:** create the rigs after `setupClipping()`, or skip the lever in it (for example `userData.noClip` on the lever and its children, checked in the traverse). Add an e2e or unit check that the lever's materials have no `clippingPlanes`.

### I-2 The idle turntable never runs on the medium or high tier
**Evidence:**
- On `#/gallery/tx` at medium and at high I sampled every 0.8 s from the moment `window.__tx` appears: `spinning` is false from the first sample, `frames` stays at 3, and the camera x stays at 1.801.
- Calling `window.__tx.rig.idleSpin()` by hand after load does work (`spinning` true, then 35 frames over 1.5 s).
- The branch's own test agrees: `stage3d.spec.ts:244` "the turntable runs after load" fails.

**Likely cause (I did not instrument it):** `idleSpin()` is called at the end of each constructor (`rmu/scene.ts:161`, `tx/txScene.ts:203`, sub `:203`, cable `:216`). The stage's first resize then calls `onResize`, which calls `view(viewNow, true)`, which calls `CameraRig.jump()`. `jump()` sets `this.spin = null` (`controls.ts:100`).

**Fix:** start the turntable after the first resize or first drawn frame (for example a one-shot in `stage.onResize` or the first `draw`). Or let `onResize` re-place the camera without cancelling the spin (re-aim with the spin's theta offset). Keep the e2e test as it is: it catches this.

### I-3 SAFETY WORDING: the sequences skip "secure against reconnection" (rule 2) that the field procedure requires
**Evidence:**
- The field procedure joins opening with padlocking (`src/engine/switching.ts:95`: `A.r2:set:open` then `A.r2:lock:main`, rule 2). It also padlocks the earth after earthing (`:100`).
- `RMU_SEQ` goes open → wrong cover → prove → earth → cover (`src/rmu/sequence.ts:43–51`). It has no lock step. `PROVE_RMU` (`:32–34`) locks only the **far** end: «يُفتح الطرف البعيد للكابل ويُقفل».
- `SUB_SEQ` does the same (`:66–76`). It says the LV side «يُعزل … ويُقفل», but the MV tee-off itself is never padlocked.
- A learner who watches these sequences learns "open, prove, earth", which differs from the five rules on the field pages.

**Fix:** add a step after "open": `{ op: 'lock', port, shaft: 'main', on: true }`. The engine and the model (padlock and tag) already support it. Caption suggestion: «اقفل ذراع المفتاح المفتوح وعلّق بطاقة «لا تشغّل» (القاعدة 2)». Add an optional earth-lock step after "earth". If steps must stay few, change PROVE_RMU to «يُفتح هذا المفتاح والطرف البعيد للكابل ويُقفلان، ثم …» and do the same in the substation's prove step. Add a unit test that every sequence contains, or names, rule 2 before earthing.

### I-4 Phones: the sticky stage hides the start of the sequence panel, and the caption and Next never fit on screen together
**Evidence:**
- img/04 (390×844, RMU step 2): the stage is stuck at 0–390 px and the panel starts at y = 300. The heading «التشغيل خطوةً خطوة», «الخطوة 2 من 8» and the first lines of the caption are under the stage. The same holds for every step (measured panel top 300, stage bottom 390).
- The scroll position does not change between steps, so each Next keeps the start of the new caption hidden.
- On a refused step the panel is about 480 px tall (y 300 → 781/806). The space between the stage and the tab bar is about 390 px at 844 high, and about 316 px at 360×740.
- The tour card is short, so it fits (stage 0–390, tour 400–580).

**Fix:**
- On start and on each step, scroll the panel so its top sits right under the stuck stage. Use `scroll-margin-block-start` on `.rmu-seqp` and `.rmu-tour` set to the stage height (100vw on phones), then `scrollIntoView({ block: 'start' })`.
- On phones in guided mode, cap the stuck stage height (for example `max-block-size: 45svh`, or an aspect ratio of 4 / 3) at `rmu.css:178`.
- Put the long refusal explanation in a `<details>` element under the short title «القفل الميكانيكي يمنع ذلك», so the caption and Back/Next stay on one screen.

### I-5 Closing the part sheet on a phone sends focus to the top of the page
**Evidence (390×844, keyboard):**
1. Focus a pin and press Enter: the sheet opens and focus goes to `sheet-close` (correct).
2. Press Escape: focus lands on the skip link «انتقل إلى المحتوى», not on the pin.

The same happens when closing with the close button, and when the sheet was opened by touch. A screen-reader or keyboard user is sent back to the start of the page after every part. `Stage3D.tsx:154–166` relies on the browser to return focus, but `onClose` → `setPart(null)` unmounts the `<dialog>`, and focus is not returned.

**Fix:** remember the opener (`document.activeElement` when the sheet opens, or the pin or list button that was activated) and focus it in `onClose` after the state update (`requestAnimationFrame(() => opener.focus())`). If the pin is hidden by then, fall back to the matching button in the parts list.

### I-6 Phones: the stage is not "near the top" at 360×740, and its buttons start below the fold
**Evidence (img/01, img/02, img/03):**

| Page at 360×740 | Stage top | Stage bottom |
|---|---|---|
| RMU gallery | 324 px | 684 px |
| Transformer | 290 px | — |
| Cable | 372 px | — |
| Substation | 372 px | — |
| Field (isolate) | 335 px | — |

- On the RMU gallery the stage bottom (684 px) is level with the bottom tab bar, so the rotate, zoom, «كل الأجزاء» and «جولة إرشادية» buttons are all below the first screen.
- On the substation the intro is 6 lines (`SubPage.tsx:130`) and pushes the stage halfway down.
- The branch's own test only checks "top < 55 % of 844".

**Fix:** on phones (≤ 720 px), clamp the page intro to 2 lines with a «المزيد» disclosure, or move it under the stage (as was done for the field role). Aim for the stage top at or below about 200 px at 360×740, so at least the first row of stage buttons is visible without scrolling. Tighten the test to 360×740 and assert that the stage bar's first row is above the tab bar.

### I-7 Four of nine tests fail in the branch's own `tests/e2e/stage3d.spec.ts` (Chromium + SwiftShader, `PW_PORT=4411 … --workers 1`)

1. **`:235` turntable:** a real bug (I-2).
2. **`:70` no scroll trap:** the test is wrong, not the product.
   - `Input.synthesizeScrollGesture` does not scroll this page anywhere, not even started on the page header (control run: scrollY stays 0).
   - Real touch events (`Input.dispatchTouchEvent`, touchStart/Move/End) started on the stage do scroll the page, 0 → 268 px.
   - The touch-action chain at the stage is `canvas: pan-y` with `auto` above it.
   - So there is no scroll trap.
3. **`:96` «كل الأجزاء» shows every part** and **4. `:127` declutter at 360 px (substation `> 4`)**: by hand the toggle works (RMU 5 → 9 pins at 360, substation 3 → 5). The tests read `visibleSpots()` right after the click, before the on-demand loop has drawn a frame, and pins are placed in `draw`.

**Fix:** use `dispatchTouchEvent` in `swipeUp`. After each toggle, wait for `frames` to increase (or for `stage.idle`) before counting pins. Then re-run the whole spec. A WIP branch with a red spec should not be merged as "gates pass".

---

## Minor

### M-1 A shutter can stay amber for good if `blocked()` hits the same shutter twice within 1.6 s
`rig.ts:91` saves `sh.material` as the "original" even when it is already the glow material. The first timer then restores the real material, and the second puts the glow back for good.
- Reproduced through the scene API: `blocked('A.r2','earth')` twice, 300 ms apart, then wait 4 s → `shutEarth.material === glow` is still true.
- Not reproduced through the UI in my run (Next/Back/Next timing), but quick taps on a phone can do it.

**Fix:** if the shutter is already in `glows`, extend `until` instead of pushing a second entry.

### M-2 The breaker-interlock refusal is drawn as a shutter refusal
For `cb-closed` (substation step 3), `blocked()` holds the lever 3 cm off the main socket, as if it "cannot go in". But that socket has no shutter while the switch is closed (`pose.ts shutters()`). The real block is the closed breaker.

**Fix:** for `cb-closed`, show the steady red ring on the breaker's flag or button and leave the lever out of the socket, so the picture matches «افتح القاطع أولًا».

### M-3 Back onto a refused step: the panel shows the refusal box but the model shows nothing
`seqAct` skips `blocked()` when `a === 'prev'` (`RmuPage.tsx`, `SubPage.tsx`), but `SeqPanel` still shows `run.last`. Either replay the block on Back, or hide the box when the step was reached by Back.

### M-4 The manual "Operate a unit" buttons stay live while a sequence runs (img/12, desktop)
The learner can change the unit in the middle of a sequence. The next step then quietly overwrites the change. Disable these buttons during a sequence, or end the sequence on any manual operation (with an announcement).

### M-5 «إنهاء» behaves differently on the two pages
- The RMU page leaves the model in the sequence's last state (earthed, cover open).
- The substation page resets the RMU to "in service" but leaves the doors open.

Pick one behaviour and state it.

### M-6 Arabic agreement: the Back/Next labels differ between the tour and the sequence
The tour uses «السابق / التالي» next to «المحطة {n} من {of}» (`Stage3D.tsx:33–34`). The sequence uses «السابقة / التالية» next to «الخطوة …» (`SeqPanel.tsx:22–23`). محطة is feminine, so use «السابقة / التالية» in both, or the neutral «رجوع / متابعة».

### M-7 Tour captions do not name the pinned part's number
`tour.ts` says a stop's part has "its pin shown and its number named". The pin shows, but no caption names a number (for example the RMU "switch" stop, pin 3, img/11). Either add «(3)» to the caption from the part list, or correct the comment.

### M-8 The part sheet title has no number on the RMU, transformer and cable pages, but has one on the substation («N. title»)
Harmonise (with the number is better, since it matches the pin).

### M-9 Museum lighting, the floor reflection and the turntable also reach the field pages
`RmuScene` is shared, so `#/field/*` (two units) gets the reflector too. That draws the whole scene twice on medium-tier phones, for a page whose job is the procedure. B3 was scoped to the gallery. Consider turning off the reflector and the spin for `layout: 'two'`.

### M-10 `touch-action: pan-y` blocks pinch-zoom of the page while a finger is on the stage
`controls.ts:56`. Use `pan-y pinch-zoom` while rotation is off, so low-vision users can still zoom the page.

### M-11 The reflector's render target is sized once
`museum.ts:94–98` sizes it at construction and never resizes it when the stage resizes (phone rotation, window resize). Call `reflector.getRenderTarget().setSize(...)` from `onResize`.

### M-12 The stage bar uses `role="toolbar"` without arrow-key navigation
`Stage3D.tsx:116`. Every button is a Tab stop. Either add roving tabindex with arrow keys (the ARIA toolbar pattern), or use `role="group"`.

### M-13 The substation shows 3 pins by default with the doors closed
The goal is "about five". Of `SUB_MAIN`, `rmu`, `transformer` and `lvIncomer` are inside parts. Consider pinning `louvres` and `trench` by default while the doors are closed.

---

## Screenshots (`research/review-3d-d096-img/`)

| File | Shows |
|---|---|
| 01-rmu-gallery-360.jpg | RMU first screen at 360×740 (I-6) |
| 02-sub-gallery-360.jpg | Substation first screen, 3 pins (I-6, M-13) |
| 03-field-isolate-360.jpg | Field isolate at 360×740 |
| 04-seq-rmu-step2-sticky-overlap-390.jpg | Sticky stage over the start of the sequence panel (I-4) |
| 05-seq-rmu-steps-no-lever-390.jpg | Open / earth / cover / wrong close: no lever (I-1) |
| 06-lever-recoloured-green-only-stub-drawn.jpg | Lever recoloured green with depth test off: only the stub is drawn (I-1) |
| 07-lever-missing-low-high-tiers.jpg | Low and high tiers, during and after the move: no lever (I-1) |
| 08-seq-sub-earth-lever-visible-390.jpg | The same rig in the substation: lever visible (I-1 contrast) |
| 09-part-sheet-rmu-360.jpg | Part bottom sheet at 360 px |
| 10-all-parts-rmu-360.jpg | «كل الأجزاء» at 360 px, declutter holds |
| 11-tour-and-sub-seq-390.jpg | Tour stops 1 and 3; substation sequence steps 3 and 8 |
| 12-desktop-en-seq-step5.jpg | 1280 px, English, sequence step 5, manual operate buttons live (M-4) |

---

## Resolution (author, 2026-12-14)

All Important items and every Minor except M-11 are fixed on `claude/3d-d096`.

| Id | Resolution |
|---|---|
| I-1 | The lever and its meshes carry `userData.noClip`; `setupClipping()` skips them (`src/three/rmu/scene.ts`). e2e `stage3d.spec.ts` checks the lever is visible during the sequence and none of its materials has a clipping plane. |
| I-2 | `CameraRig.jump()` (used by the resize re-framing) no longer cancels the turntable; any key, touch, drag, zoom button or camera flight still stops it. The e2e turntable test passes (medium: runs; reduced motion and low tier: never). |
| I-3 | Both sequences now padlock the opened switch and tag it (rule 2, worded as the field procedure's locked-shaft refusal) before the wrong-cover and proving-dead steps, and padlock the earthing shaft after earthing. The proving-dead step says the far end is opened and locked *too*. Unit test: rule 2 before proving dead and earthing, both locks set in the engine state. RMU 10 steps, substation 11. |
| I-4 | On phones each tour stop and sequence step scrolls its card to start right under the stuck stage (`underStage()`); the refused step's reason folds into «السبب» on phones, so the caption and Back/Next fit. |
| I-5 | The sheet remembers the control that opened it and returns focus there on close (Escape, button); if that pin is hidden, focus goes to the part's button in the list. |
| I-6 | On phones (≤ 600 px) the page intro moves under the stage (one copy for screen readers) and the plaque rule under the title is dropped: at 360 × 740 the stage starts at about 205 px and both rows of stage buttons are above the tab bar. The e2e test now asserts stage top < 290 px and the first stage button above the tab bar at 360 × 740 on all five pages. |
| I-7 | Test side: touch drags by `Input.dispatchTouchEvent`, a point where the canvas itself is under the finger, pins counted after a frame is drawn (poll). stage3d.spec passes 9/9. |
| M-1 | A second block within the glow extends the first entry instead of saving the glow as the original. |
| M-2 | `cb-closed` shows the red ring only, no lever held at the socket. |
| M-3 | Back onto a refused step plays the block again. |
| M-4 | A manual operation ends a running sequence (RMU gallery). |
| M-5 | «إنهاء» returns the unit to service on both exhibits (substation: doors shut). |
| M-6 | Tour Back/Next are «السابقة / التالية», as the sequence. |
| M-7 | Comment corrected (the pin shows and is kept clear; no number in the caption). |
| M-8 | The RMU sheet title carries the part number, as the other three. |
| M-9 | The field pages (two units) keep the museum lights but no floor reflection and no turntable. |
| M-10 | `touch-action: pan-y pinch-zoom` while rotation is off. |
| M-11 | Not fixed: the reflection target keeps its load-time size (listed in docs/LIMITS.md). |
| M-12 | The stage bar is `role="group"`. |
| M-13 | `louvres` joins the substation's main parts: 4 pins with the doors shut, 7 open. |
