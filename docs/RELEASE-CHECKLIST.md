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

### Last Lighthouse run (2026-12-11, after D-082 and the D-084 pass)
Lighthouse 12.8.2, headless Chromium 1243 in the build container (no GPU: WebGL is SwiftShader, compositing is software), `vite preview` of the production build, default settings: mobile = simulated Moto G Power, 4× CPU slowdown, slow 4G; desktop = `--preset=desktop`. 3 runs per page and form factor, median shown (scores are performance · accessibility · best practices). SEO not measured.

**English** (the container's locale):

| Route | Mobile before (9b9b190) | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| home `#/` | 93 · 100 · 100 | 94 · 100 · 100 | 100 · 100 · 100 | 100 · 100 · 100 |
| `#/control` | 95 · 100 · 100 | 95 · 100 · 100 | 100 · 100 · 100 | 100 · 100 · 100 |
| `#/lab` (catalogue) | 96 · 100 · 100 | 95 · 100 · 100 | 100 · 100 · 100 | 100 · 100 · 100 |
| `#/lab/pv` | 91 · 100 · 100 | 92 · 100 · 100 | 100 · 100 · 100 | 100 · 100 · 100 |
| `#/lab/idmt` | 90 · **98** · 100 | 91 · 100 · 100 | 100 · **98** · 100 | 100 · 100 · 100 |
| `#/gallery/rmu` (3D) | **44** · 100 · 100 | **54** · 100 · 100 | **66** · 100 · 100 | **69** · 100 · 100 |
| `#/play` | 96 · 100 · 100 | 95 · 100 · 100 | 100 · 100 · 100 | 100 · 100 · 100 |
| `#/daily` | 95 · 100 · 100 | 91 · 100 · 100 (88/91/93) | 100 · 100 · 100 | 100 · 100 · 100 |
| `#/codex` | 96 · 100 · 100 | 96 · 100 · 100 | 100 · 100 · 100 | 100 · 100 · 100 |
| `#/settings` | 90 · 100 · 100 | 91 · 100 · 100 | 100 · 100 · 100 | 100 · 100 · 100 |

Mobile performance on the 2D pages moves ±2 between runs (the game pages most); in English `#/daily` is no longer the gap it was on 2026-12-04 (88).

**Arabic, mobile** (same method, Chromium started with `--lang=ar`, so the app opens in Arabic): the release gate is **not** met on most pages. Before → after, median performance (accessibility 100 everywhere after the fix; `#/lab/idmt` was 98):

| Route | AR mobile before | AR mobile after |
|---|---|---|
| home | 88 | 90 |
| `#/control` | 83 | 84 |
| `#/lab` | 89 | 89 |
| `#/lab/pv` | 87 | 86 |
| `#/lab/idmt` | 85 | 85 |
| `#/gallery/rmu` | 43 | 48 |
| `#/play` | 89 | 85 |
| `#/daily` | 87 | 87 |
| `#/codex` | 92 | 88 |
| `#/settings` | 78 | 79 |

(±3 run-to-run on these; the after column changed only the 3D start and the lab heading, so the 2D-page differences are noise.) Why Arabic is slower: an Arabic page needs about 300 KB of fonts before its text is final (IBM Plex Sans Arabic, four weights in both the Arabic and the Latin subset, plus Readex Pro and Plex Mono) against about 120 KB in English; Lighthouse's simulation counts every request started before the first paint, so on slow 4G the fonts sit on the first-paint and largest-paint path next to the 115 KB entry script. A real browser paints with the fallback face first (checked: with the fonts held back 1.5 s, first paint is unchanged). `vite preview` speaks HTTP/1.1; served over HTTP/2 like the site (a local h2 + gzip server, same build) the Arabic pages scored 2–8 higher than on `vite preview` in a run of the font-preload experiment below (home 92, catalogue 94, codex 94, pv 91, idmt 89, settings 89, control 88, play 87, daily 88), still not all ≥ 90; the kept build was not re-run over HTTP/2.

Tried and not kept (D-084): preloading every face of the page language (first paint 1 s earlier, but the largest paint later and several pages lower, e.g. English idmt 91 → 85); no entry fade on the first page of a visit (it uncovers a 0.09 layout shift from the font swap on the Arabic control room). Levers left, in order of size: take the game and the engine out of the entry chunk (Lighthouse: 58 KB of the 115 KB entry unused on non-game pages; the control room, hub and inspection import the session today), load only the active language's strings (ar + en are both in the entry), subset the Arabic font files to the code points the app uses (−30 % per file, checked with fontTools), and fallback metric overrides for the swap shift.

`#/gallery/rmu` is the one page under 90, and only in this container: its first WebGL frame is drawn by SwiftShader, which compiles each shader on the CPU (about 1.3–1.8 s here), and with software compositing the browser reads the canvas back at the next commit, so the main thread waits for it (trace: `Commit → GLES2::ReadPixels`); Lighthouse multiplies that by 4 (total blocking time 5.7 s mobile, 1.3 s desktop). Later frames take about 13 ms. On a phone or computer with a GPU this wait is not there; measure the gallery on a real phone before a release. D-084 moved the scene start behind the page's first paint and entry fade (largest contentful paint 7.2 → 4.2 s mobile); the rest needs either rendering off the main thread or a different start on software renderers (not done: it would change what those devices show).

Offline check (2026-12-11, Playwright, `tests/e2e/offline.spec.ts`): after one online visit the precache holds the shell, both Readex Pro subsets and the Plex fonts, the lab chunks and the three.js and RMU scene chunks; with the network off, home, `#/control`, `#/lab`, `#/lab/idmt`, `#/lab/pv`, `#/gallery/rmu` (scene draws frames), `#/play`, `#/codex` and `#/settings` all open, both by in-app navigation and by a full reload of each address.

No third-party requests at runtime (2026-12-11): the built `dist/` holds no http(s) URL that the app fetches; the only absolute URLs are the owner's own information page, the SVG/MathML namespaces, a licence comment (capacitorjs.com) and the CC0 texture source in `assets3d/LICENSES.md`. The fonts are bundle assets, so the Android app (Capacitor serves `dist`) loads them locally.

## Each new lab (before `ready: true` in src/lab/registry.ts)
- [ ] Its spec `docs/labs/<id>.md` exists and every number on screen traces to the engine or to `src/data/constants.ts`.
- [ ] Values with status S or A show their «غير مؤكَّد» / «افتراض» chip.
- [ ] Python cross-check covers the lab's formulas (validation/).
- [ ] Keyboard only: every control reachable and usable; screen reader reads plot title and description.
- [ ] «لماذا؟» links from the game open the lab on the player's case (labs with a game link).
- [ ] Listed in the simplified / unverified / left-out list (docs/LIMITS.md).

## APK
- [ ] `scripts/build-apk.sh` with the release keystore (kept outside the repository).
- [ ] Install over the previous version on a real phone: progress kept, app opens offline.
- [ ] Upload to the GitHub Release and to the site.
