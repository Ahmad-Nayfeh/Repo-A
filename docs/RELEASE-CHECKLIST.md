# Release checklist (manual gates, PLAN §9 [M])

Automated gates run with `node scripts/gates.mjs`; `scripts/deploy-site.sh` refuses to publish when one fails. This list is what a person checks before a release.

## Every release
- [ ] `node scripts/gates.mjs` passes (without `--hotfix`).
- [ ] Lighthouse (mobile) on the built app, Arabic and English: Performance ≥ 90, Accessibility ≥ 90.
- [ ] Offline: load once, switch the network off, reload: the game and every ready lab open.
- [ ] A player's existing progress survives the update (open with an old save; career, stars and best times still there).
- [ ] Transfer code: export from the new build, import into a copy with other progress: nothing lost (merge rules D-039).
- [ ] Arabic read-through of every new or changed screen: terms match `docs/terms.md`, Western digits for quantities, Latin units.
- [ ] 390 px phone width: no horizontal scroll, tab bar on one row, touch targets ≥ 44 px.
- [ ] No old address in the build (deploy-site.sh also refuses).
- [ ] `INDEX.md` and `AGENTS.md` match the tree (D-103; `tests/unit/catalogue.test.ts` checks paths and coverage, a person checks the descriptions of changed rows).

### Lighthouse after D-098 (2026-12-14: phone tokens, app bar, navigation bar)
Same method (Lighthouse 12.8.2, headless Chromium 1243, `vite preview`, mobile defaults, Arabic via `--lang=ar`), 3 runs: home `#/` AR 98 / 98 / 98, EN 98 / 99 / 98 (median 98 both); accessibility 100 in every run.

### Lighthouse after D-095 (2026-12-13: path home, section identities, mobile rules)
Same method as below (Lighthouse 12.8.2, headless Chromium 1243, `vite preview`, mobile defaults, Arabic via `--lang=ar`), 3 runs each:

| Route | AR mobile perf (runs) | EN mobile perf (runs) | Accessibility |
|---|---|---|---|
| home `#/` («المسار») | 98 (98/98/99) | 98 (98/98/99) | 100 |
| `#/lab/idmt` | 95 (95/95/96) | 95 (95/95/94) | 100 |
| `#/explore` (map) | 98 (96/98/98) | — | 100 |

(Re-measured after review round 1 fixes, including the skip link; `#/explore` from the first build of D-095.)

### Last Lighthouse run (2026-12-11, after D-084 round 2)
Lighthouse 12.8.2, headless Chromium 1243 in the build container (no GPU: WebGL is SwiftShader), `vite preview` of the production build, default settings: mobile = simulated Moto G Power, 4× CPU slowdown, slow 4G; desktop = `--preset=desktop`. Arabic: Chromium started with `--lang=ar`. 3 runs per cell, **median performance** (accessibility is 100 in every cell after; best practices 100). "Before" = 9b9b190 (before D-084).

| Route | EN mobile before → after | AR mobile before → after | EN desktop after | AR desktop after |
|---|---|---|---|---|
| home `#/` | 93 → 91 | 88 → 80 (90/76/80); re-run 96 (96/90/96) | 100 | 100 |
| `#/control` | 95 → 98 | 83 → 97 | 100 | 100 |
| `#/lab` | 96 → 99 | 89 → 98 | 100 | 100 |
| `#/lab/pv` | 91 → 96 | 87 → 93 | 100 | 100 |
| `#/lab/idmt` | 90 → 95 (a11y 98 → 100) | 85 → 90 (a11y 98 → 100); re-run with steps mounted on open: 90 (96/90/90) | 100 | 100 |
| `#/gallery/rmu` (3D) | 44 → 97 | 43 → 96 | 100 (was 66) | 100 |
| `#/play` | 96 → 98 | 89 → 96 | 100 | 100 |
| `#/daily` | 95 → 95 | 87 → 95 | 100 | 100 |
| `#/codex` | 96 → 99 | 92 → 98 | 100 | 100 |
| `#/settings` | 90 → 99 | 78 → 97 | 100 | 100 |

The full table was measured before the last two changes (lab steps mount when first opened; `role="group"` on the 3D stage, which fixed an accessibility 96 on the gallery with the start button); those two were re-measured on the pages they touch (idmt AR, gallery). Mobile scores move ±5 between runs on home and idmt (main-thread time of the map and the lab render under the 4× slowdown); both medians are at or above 90 on the re-runs, idmt Arabic exactly at the edge. Arabic desktop shows CLS 0.011 (font swap with the metric-adjusted fallback faces); mobile CLS 0.

What moved the scores (D-084 round 2): the entry chunk went from 117.6 to 21.9 KB gzip (game, control room, design review, inspection and settings are route chunks; the strings are one chunk per language, preloaded for the page language); the Arabic text face is a 15 KB-per-weight subset instead of 45 KB; the 3D gallery starts on a tap on software renderers and weak GPUs (this container), so `#/gallery/rmu` no longer pays SwiftShader's 1.3–1.8 s first frame. On a GPU the gallery starts by itself as before; measure it on a phone before a release.

Offline check (2026-12-11, Playwright, `tests/e2e/offline.spec.ts`): after one online visit the precache holds the shell, both Readex Pro subsets, the Tayyar Arabic subset and the Plex fonts, both language chunks, the game chunk, the lab chunks and the three.js and RMU scene chunks; a language switch works offline; with the network off, home, `#/control`, `#/lab`, `#/lab/idmt`, `#/lab/pv`, `#/gallery/rmu` (scene started from its button, draws frames), `#/play`, `#/codex` and `#/settings` all open, both by in-app navigation and by a full reload of each address.

No third-party requests at runtime (2026-12-11): the built `dist/` holds no http(s) URL that the app fetches; the only absolute URLs are the owner's own information page, the SVG/MathML namespaces, a licence comment (capacitorjs.com) and the CC0 texture source in `assets3d/LICENSES.md`. The fonts are bundle assets, so the Android app (Capacitor serves `dist`) loads them locally.

## Each new lab (before `ready: true` in src/lab/registry.ts)
- [ ] Its spec `docs/labs/<id>.md` exists and every number on screen traces to the engine or to `src/data/constants.ts`.
- [ ] Values with status S or A show their «غير مؤكَّد» / «افتراض» chip.
- [ ] Python cross-check covers the lab's formulas (validation/).
- [ ] Keyboard only: every control reachable and usable; screen reader reads plot title and description.
- [ ] «لماذا؟» links from the game open the lab on the player's case (labs with a game link).
- [ ] Listed in the simplified / unverified / left-out list (docs/LIMITS.md).

## APK
- [ ] `scripts/build-apk.sh` with the release keystore (kept outside the repository). From 1.6.0 (D-105) the signing certificate SHA-256 must be `7C:37:51:66:85:E8:87:65:CC:69:1C:99:98:78:0B:0F:C1:6E:B4:DE:1F:09:DA:AB:95:18:0C:90:0A:E9:12:4B` (`apksigner verify --print-certs`).
- [ ] Install over the previous version on a real phone: progress kept, app opens offline.
- [ ] Upload to the GitHub Release and to the site.
