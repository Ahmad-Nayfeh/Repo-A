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

### Last Lighthouse run (2026-12-04, headless Chromium in the build container, simulated mobile CPU, 3 runs)
| Route | Performance | Accessibility |
|---|---|---|
| home | 94–95 | 100 |
| `#/lab` (catalogue) | 97 | 100 |
| `#/lab/idmt` · `#/lab/sc` · `#/lab/3ph` | 95–96 | 98 |
| `#/play?s=6` | 91–93 | 100 |
| `#/daily` | 87–90 (median 88) | 100 |

`#/daily` is the one known gap (start-up scripting of the game; D-046). A software-WebGL browser gets the 2D view first (D-046); on a real phone with a GPU the 3D city is the first-run view, so measure on a phone too.

Offline check (2026-12-04, Playwright): after one online visit, home, the three labs, `#/play` and `#/daily` all reload with the network off.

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
