# AUDIT: open items, D-104 (2026-12-15)

Scope: every open item, a visual sweep of every route on phones, one independent review (research/REVIEW-d104-r1.md).

Sources read: docs/STATUS.md, docs/LIMITS.md, docs/NEEDS-AHMAD.md; the resolution sections of REVIEW-mobile-d098-r1,
REVIEW-redesign-r1, REVIEW-teaching-r2…r5, REVIEW-3d-d096-r1/r2, REVIEW-3d-d102-r1 and REVIEW-ilock-r1…r3; the "Open"
lines of D-095…D-103.

Outcome codes: **F** fixed now, **V** verified already done, **A** accepted Minor (kept, reason given), **D** a default
applied on the owner's behalf (in NEEDS-AHMAD so he can overrule it), **O** owner only (NEEDS-AHMAD), **P** needs a phone
or device (NEEDS-AHMAD §13).

**Critical or Important findings still open in any review: none.** Every Critical and Important finding of the rounds
listed above is marked fixed in its review and was checked against the resolution tables.

| # | Item | Source | Outcome |
|---|---|---|---|
| 1 | Website text does not mention D-102's exploded views or the sc fault-current path | site repo, D-102 | **F**: one clause per language (site repo commit 7b3d274, local, not pushed) |
| 2 | Focus aids (highlight, step-by-step formula, transition lines) in all 12 labs | brief | **V**: every lab uses `StepFormula` and `Topic` with a `bridge` on each topic after the first; `LATER` is empty; teaching.spec checks all twelve |
| 3 | LIMITS §3 still lists power, tx, rel, load and pv as `ready: false` | LIMITS | **F**: stale sentence replaced (all twelve labs are released) |
| 4 | NEEDS-AHMAD holds done or superseded sections (§1 Pages, §5 video, §7, §10 release 1.1.0, §11 D-056 tabs) | NEEDS-AHMAD | **F**: removed; the file now lists only owner items |
| 5 | 3D part pins at 44 px (phone targets elsewhere 48 px) | D-098, LIMITS | **F/D**: pins are 48 px and the declutter gap is 50 px (edge 24 px); a crowded phone stage may hide a pin sooner in some views (first views unchanged), every part stays in the parts list. Tests now require 48 px everywhere (layout, stage3d, rmu) |
| 6 | Mobile r1 M-5: 600-720 px band mixes the phone chrome with the wide tokens | REVIEW-mobile-d098-r1 | **A** (D-098: one navigation model with phones) |
| 7 | Mobile r1 M-7: the Android splash follows the device theme | REVIEW-mobile-d098-r1 | **A/P**: an Android change that cannot be checked without a device; the Android project is left alone this round (release handled by the owner) |
| 8 | Mobile r1 M-8: the sheet's drag handle is visual only | REVIEW-mobile-d098-r1 | **F**: a touch drag of the handle or header of more than 80 px closes the sheet, a shorter one springs back (src/ui/sheetDrag.ts, both sheets; e2e in chrome.spec) |
| 9 | Mobile r1 upgrades: check mark in the selected segment; title in the bar from the start | REVIEW-mobile-d098-r1 | **F** check mark on two-segment groups (M3; three or more keep the fill only, review r1 I-1; e2e). **A** title: D-098 shows it once the h1 scrolls under, to avoid printing the title twice |
| 10 | 3D r1 M-11: reflection target keeps its load-time size | REVIEW-3d-d096-r1/r2 | **A** (LIMITS) |
| 11 | Teaching r2 M-7: tprot topic 4 (chain summary) has no case card | REVIEW-teaching-r2 | **D**: a summary topic needs no case card; rule 8 applies to case topics |
| 12 | Teaching r2 M-14: tprot formulas open before the screens' predictions | REVIEW-teaching-r2 | **D**: kept open (symbols only, no keys; checked by the key test) |
| 13 | Teaching r2 M-15: tprot how-to step 4 mildly hints C4 | REVIEW-teaching-r2 | **A** (C4's stem states the margin itself) |
| 14 | Teaching r3 m-4: plain "Is", "In/uk" in sliders, plots and table heads | REVIEW-teaching-r3 | **A** (D-099 decision 7: those renderers draw no subscript) |
| 15 | Teaching r5 M-10: model note S-F6-02 states the panel-only reach | REVIEW-teaching-r5 | **A** (D-101 decision 11) |
| 16 | ilock r1 m-12: summary-table caption wraps into a narrow column at 360 px | REVIEW-ilock-r1 | **F**: the stacked table's caption is a block (kit, all chain labs) |
| 17 | ilock r1 m-14: one 15-step chain, not two | REVIEW-ilock-r1 | **A** (the goal covers both halves) |
| 18 | Arabic terms §B7-§B17, T88, T122 and the D-041 choices | NEEDS-AHMAD §9, §12 | **O** (defaults in use) |
| 19 | ilock key sequence and its three term choices | NEEDS-AHMAD §12, D-094 | **O** (default: the public maker pattern) |
| 20 | Earth shock criterion O-1, NER O-2, C12 wording | NEEDS-AHMAD §12 | **O** (default: voltages only, 1000 A, «جهد خطِر») |
| 21 | Cable 278 A vs 285 A; FPI 60 A vs 25/50 A; 0.4 s LV window | NEEDS-AHMAD §9, §12 | **O** (defaults: 278 A, 60 A, 0.4 s as assumptions) |
| 22 | PV standard v3.2 still current; SEC LV busbar voltage; load profile | NEEDS-AHMAD §12 | **O** |
| 23 | Field practice per Saudi split of roles; substation presentation; tprot cap at 20 × setting | NEEDS-AHMAD §12 | **O** |
| 24 | Load Q4 tolerance 0.5 % | NEEDS-AHMAD §12 | **D** (0.5 %, owner may revert) |
| 25 | Publish the build and the site text; release and APK | NEEDS-AHMAD §0, brief | **O** (APK handled by the owner separately) |
| 26 | Android checks: status bar, insets, keyboard, back button, splash | NEEDS-AHMAD §13 | **P** |
| 27 | Think-aloud sessions with 3-5 learners | LIMITS §3 | **O** |
| 28 | Repository visibility, `main` branch, signing key safekeeping | NEEDS-AHMAD | **O** |

Phone sweep (throwaway Playwright script, deviceScaleFactor 1): 31 routes (every tab, all 12 labs, the 4 exhibits,
both field procedures, grading, review, inspection, recall, notes, glossary, about, settings) at 360 × 740 and 412 × 915,
ar and en, light and dark (248 screens), with layout.spec's checks (text ≥ 14 px, targets ≥ 48 px, nesting ≤ 2, 16 px
gutters, safe areas, nothing under the navigation bar or the sticky footer, clipped text, overlapping targets, sideways
scroll) plus an inventory of radii and type sizes.

| # | Sweep finding | Outcome |
|---|---|---|
| S1 | `/grading`: the fail count (44 px), the menu button (44 px wide) and the high-set toggle (44 px) under 48 px; the route was missing from layout.spec | **F**: 48 px on phones; `/grading`, `/lab/3ph`, `/lab/power`, `/lab/load`, `/field/restore` added to layout.spec |
| S2 | Radii off the phone scale (12 / 28 / full): grading stats and HUD 10-18 px, inspection table and map 10-18 px, notes table 14, glossary 16, map stage 18, recall cards 20, field rules 8, game lists 8-14 | **F**: the card radius on phones |
| S3 | Type sizes off the scale: h1 26 px at ≤ 380 px (the intended narrow step), MathML italics 17.92 px, superscripts 16.8 px | **A**: by design |
| S4 | Clipped text, sideways scroll, overlapping targets, nesting, gutters, sticky-footer overlap | none found |

Counts (items 1-28 and S1-S4): fixed 9 (1, 3, 4, 5, 8, 9 in part, 16, S1, S2), verified 1 (2), defaulted 4 (5's pin
size, 11, 12, 24), accepted 9 (6, 7, 9 in part, 10, 13, 14, 15, 17, S3), owner only 10 (18-23, 25, 27, 28; 26 and 7
on a device).

Left, with the reason: the accepted items above (each a Minor finding with its reason); the owner items in
docs/NEEDS-AHMAD.md.
