# Review round 2 — D-096 3D exhibits (re-check of the r1 fixes)

_2026-12-14. Branch `claude/3d-d096` at 617a329 (r1 fixes in 8b254c9 and 4dc6b9f). I read the diff from the r1 commit (8c0b5db) to 617a329. I checked the fixes on a fresh build (`npm run build`, `vite preview` on port 4411) with my own Playwright runs: Chromium with SwiftShader, Arabic, 360×740 and 390×844 at DPR 2, and 1280 px._

## Result

**0 Critical, 1 Important, 3 Minor.**

All seven r1 Important items are fixed. One residue of r1 I-4 remains at 360×740 (r2 I-1).

Tests on 617a329:
- Vitest: 519 of 519 tests pass (55 files).
- e2e: `stage3d`, `sub3d`, `tx3d` and `cable3d` specs, 27 of 27 tests pass (`--workers 1`).

### How each r1 item now stands

| r1 | Status | Evidence |
|---|---|---|
| I-1 lever | **Fixed** | Lever `visible` on the open, earth and refused steps. Drawn in the right socket and held off the shutter on refused moves (img r2-02). `setupClipping()` skips meshes marked `noClip`. |
| I-2 turntable | **Fixed** | `#/gallery/tx` at medium, sampled from load: `spinning` true, frames 1 → 85 over 3.5 s. `jump()` no longer clears the spin, and keys now stop it. |
| I-3 rule 2 (safety) | **Fixed** | Both sequences padlock and tag the opened switch before the wrong-cover and proving-dead steps, and padlock the earthing shaft after earthing. Wording matches `REFUSAL.locked` and `PROC_REFUSAL['lock-before-earth']`. Proving dead is still "a procedure, no interlock replaces it". The far end is locked "too", and the substation's LV side "too". Nothing implies live work. |
| I-4 sticky stage | **Mostly fixed** | Panel top now sits 8 px under the stuck stage on every step (stage bottom 360, panel top 368, all 21 steps of both sequences). The reason folds into «السبب». See r2 I-1 for refused steps. |
| I-5 sheet focus | **Fixed** | Pin "1" → Enter → Escape: focus returns to pin 1. The sheet title now has the number («1. الخزان وزعانف التبريد»). |
| I-6 stage near top | **Fixed** | At 360×740 the stage starts at y = 171–231 px on all five pages. The first row of stage buttons ends at y = 583–643, above the tab bar. The intro sits under the stage, and there is one copy for screen readers (head copy `display: none`). No sideways scroll (img r2-01). |
| I-7 e2e | **Fixed** | 27 of 27, as above. |
| M-1 … M-10, M-12, M-13 | **Fixed as stated** | Checked in the code. Also on the app: substation shows 4 pins with doors shut; tour buttons read «السابقة / التالية». |
| M-11 | Open, accepted | Recorded in docs/LIMITS.md. |

---

## Critical

None.

## Important

### I-1 360×740: on refused steps, Back/Next fall under the tab bar
**Evidence:**
- Measured bottom of the Next button at 360×740: RMU steps 2, 5 and 10 at 714, 688 and 714 px; substation steps 3 and 7 at 688 and 714 px.
- The tab bar starts at about 676 px (img r2-03: only the top edge of the buttons shows).
- On these steps the panel needs about 346 px, but the stuck stage (360 px) and the tab bar leave about 316 px. The «لماذا؟ أنواع التعشيق في المختبر» button stays outside the folded «السبب» and takes most of the difference.
- Scrolling 40 px shows the buttons, but the caption's first line goes under the stage. These are the wrong-step teaching moments.

**Fix:** on phones, move the ilock link inside the «السبب» `<details>` (it explains the reason anyway). Or cap the stuck stage in guided mode (for example `max-block-size: 44svh`). Add to the e2e spec: at 360×740, on every sequence step, the bottom of `seq-next` / `seq-again` is above the tab bar.

## Minor

### M-1 SAFETY WORDING: the last RMU step's restore path leaves out the padlocks and the permit
`sequence.ts`, step `wrong-close`: «يُعاد الغطاء أولًا، ثم يمرّ المفتاح بـ«مفتوح»». Now that the sequence has padlocked both shafts, this reads as the full way back to service. The field restore procedure needs the cover back, the permit cleared, the earth unlocked and removed, then the main padlock removed (`switching.ts`, RESTORE).

**Fix:** «… يُعاد الغطاء، ويُلغى التصريح، وتُرفع الأقفال من الشخص المسؤول، ثم يمرّ المفتاح بـ«مفتوح»» (English to match).

### M-2 Pins cover the operated parts during a sequence
Pins 7 (operating-shaft sockets) and 8 (VPIS) sit on the socket, the padlock and the lamps the step is about (img r2-02, steps 3, 4 and 7). While a sequence runs, hide the main-part pins (as the tour pins only its part), or offset the step cameras.

### M-3 (note) r1 M-11 is still open
The reflector's render target keeps its load-time size. Accepted and recorded in LIMITS. No action for this round.

---

## Screenshots (`research/review-3d-d096-img/`)

| File | Shows |
|---|---|
| r2-01-first-screen-360x740.jpg | RMU, substation and field first screens at 360×740: stage and both rows of buttons above the tab bar |
| r2-02-seq-steps-lever-padlock-360x740.jpg | RMU steps 2 (refused, lever held off), 3 (open, lever in socket), 4 (padlock and tag) and 7 (earth); substation step 3 (`cb-closed`, no lever) |
| r2-03-refused-step-next-under-tabbar-360x740.jpg | RMU step 2: Back/Next under the tab bar (I-1) |

---

## Resolution (author, 2026-12-14)

- **I-1 fixed:** on phones the ilock link moves inside the folded «السبب», and while a sequence runs the panel heading is for screen readers only. New e2e test (`stage3d.spec.ts`): at 360 × 740, on every step of both sequences, the caption starts under the stuck stage and Next / «من البداية» ends above the tab bar.
- **M-1 fixed:** the wrong-close caption names the way back: «للإعادة يُعاد الغطاء، ويُلغى التصريح، ويرفع المسؤول التأريض والأقفال، ثم يمرّ المفتاح بـ«مفتوح».» (English to match).
- **M-2 fixed:** part pins are off while a sequence runs (`SpotLayer.pins`); the same e2e test checks no part pin shows on any step.
- **M-3:** accepted (LIMITS).
