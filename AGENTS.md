# AGENTS.md: how this repository is organised

> **Maintenance rule.** Every commit that adds, changes the purpose of, moves or deletes a file updates `INDEX.md` in
> the same commit; if a folder rule or naming pattern changes, it updates this file too. `tests/unit/catalogue.test.ts`
> fails when INDEX.md names a path that does not exist, when a file in scope (below) has no INDEX row, or when a
> folder named here is missing.

Tayyar (تيّار, formerly Grid Shift): a bilingual (Arabic first) electricity distribution learning app: a game, twelve
labs, a 3D gallery and field procedures, all on one deterministic engine. Preact + TypeScript + Vite; Android through
Capacitor.

## Start of session
1. `docs/STATUS.md`: what is done, what is open.
2. This file: where things live and how they are named.
3. `INDEX.md`: one row per file or file pattern, grouped by area.
4. Before writing any lab or page text: `docs/TEACHING-RULES.md`. Before publishing: `docs/site-move.md`.

## Top-level folders
| Folder | What always lives there |
|---|---|
| `src/` | App source. Entry `src/main.tsx`, hash routes in `src/app.tsx`, global CSS at its root. |
| `src/engine/` | Deterministic physics and game simulation. No DOM, no UI; ESLint bans approximated Math here and `scripts/check-imports.mjs` keeps the game's import graph inside `src/engine/` and `src/data/`. `src/engine/math/` holds complex, linear algebra and deterministic functions. |
| `src/data/` | Canonical values and parameter tables, each value with its source IDs (`scripts/check_sources.mjs`). |
| `src/lab/` | The labs: `registry.ts` (ids, ready flags, lazy loads), the catalogue, `src/lab/kit/` (parts every lab shares: shell, template, formulas, plots, evidence) and one folder `src/lab/<id>/` per lab. |
| `src/three/` | 3D render layer (three.js). One subfolder per exhibit: `src/three/rmu/`, `src/three/tx/`, `src/three/cable/`, `src/three/sub/`; each exhibit's `model.ts` is pure data. |
| `src/rmu/` | The gallery «المعرض» and field «الميدان» pages: exhibit pages, their strings, tours and switching sequences. Imports no three.js itself. |
| `src/ui/` | Game screens and app-wide UI: nav bar, settings, glossary, model notes, motion, history. |
| `src/i18n/` | Main dictionaries (`ar.ts`, `en.ts`) and `i18n.ts` (language, `store`). |
| `src/path/`, `src/map/`, `src/review/`, `src/why/`, `src/career/` | Home «المسار», the «استكشف» map, spaced review `#/recall`, «لماذا؟» links from the game to a lab, control room and codex. |
| `src/journey/` | The 3D lessons (D-106): the concept map (`concepts.ts`), the lesson player (`JourneyPage.tsx`), its world (`journeyScene.ts`, lazy, with its demonstration models `props.ts` and Unit 2's close-up models `closeup.ts`, D-108: the only three files here that import three.js), the voltage colours (`palette.ts`) and one data file per unit (`u<n>.ts`) holding that unit's lessons; a lesson data file imports only pure data (never three.js), as the path and the encyclopedia read it. |
| `src/assets/` | Self-hosted fonts (binary; not indexed file by file). |
| `tests/unit/` | Vitest, one file per feature. |
| `tests/e2e/` | Playwright, one spec per feature. |
| `tests/golden/`, `tests/property/`, `tests/baseline/` | Published reference results, property tests, the pinned baseline of seeded game runs. |
| `docs/` | Decisions, status, rules, checklists. `docs/labs/` lab specs, `docs/design/` GDD, architecture, fidelity; `docs/org/` department gates; `docs/qc/` release reviews; `docs/media/` README images. |
| `research/` | Research notes, reviews, audits; `research/sources/` the bibliography per topic. |
| `scripts/` | Gates, checks, deploy, APK build; `scripts/vite/` build plugins; `scripts/fonts/` font subsetting. |
| `validation/` | Python cross-checks of the engine (`check_<topic>.py`), the TypeScript dumps they read (`dump_<topic>.ts`), `run_all.sh`; `validation/research-calcs/` one-off research calculations. |
| `public/` | Static files copied as is: `public/assets3d/` textures, `public/voice/ar/` lesson voice. public/docs is generated and ignored. |
| `android/` | Capacitor Android project (`android/app/` holds `MainActivity.java` and the manifest). Build output is ignored. |
| `branding/` | Icon SVGs and the scripts that render icons and splash screens. |
| `video/` | Explainer video: `video/silent/` current pipeline, `video/legacy/` old narrated one. |
| `pages-redirect/` | The forwarding page this repository's own Pages address serves (`.github/workflows/pages.yml`). |

## Naming and numbering
- **Decisions:** `D-NNN` (three digits, next = last + 1), a section `## D-NNN - title (date, who asked)` appended to
  `docs/DECISIONS.md`. Code comments cite the id.
- **Research:** topic notes `research/<nn>-<topic>.md`; reviews `research/REVIEW-<topic>-r<n>.md` (round n; topic is a lab
  id or a feature, e.g. `REVIEW-3d-d102-r1.md`) with findings `C-n` Critical, `I-n` Important, `m-n` Minor; screenshots
  of a review in `research/<review>-img/`; audits `research/AUDIT-*.md`.
- **Sources:** ids such as `KSA-01`, `SC-03` (prefix per topic file in `research/sources/`), merged into
  `research/SOURCES.md` by `scripts/merge_sources.py`. Simplification ids `S-Fx-nn` in `docs/design/FIDELITY.md` and
  `src/ui/notes.ts` (checked both ways).
- **3D lessons:** the lessons of a unit of the concept map live in one data file `src/journey/u<n>.ts`; a unit with one
  lesson has the id `u<n>` (`u0` = Unit 0), a unit with several numbers them `u<n>-<k>` (`u1-1` … `u1-4`, D-107; `u2-1` … `u2-4`, D-108);
  route `#/journey/<id>[?s=<step>]`, path station `journey:<id>`, progress `gs.journey.<id>`; every step lists the
  concept ids it teaches and uses.
- **Labs:** twelve short lowercase ids (`LabId` in `src/lab/registry.ts`; list in INDEX.md), route `#/lab/<id>`. Every
  lab has `src/lab/<id>/<Name>Lab.tsx` (the page), `strings.ts` (its text, both languages), `teach.ts` (template data:
  symbols, formulas, worked examples), `<id>.texmap` (TeX turned into MathML at build), the spec `docs/labs/<id>.md`
  and `tests/unit/<id>-lab.test.ts`. Some add `model.ts` (lab-side numbers) or `items.ts` (seeded items kept apart so
  `validation/` can dump them). Its physics is in `src/engine/` under a topic name (e.g. `tx` → `transformer.ts`).
- **Items** (spec and code): challenges `C1…`, in-lab quiz `Q1…`, practice templates `P1…`, worked examples `E1…`,
  wrong-answer models `W-01…`. In code the ids are lowercase (`c1`, `q2`).
- **Evidence:** skill ids `<lab>.<skill>` (e.g. `sc.ik3`; list per lab in `LAB_SKILLS`, `src/map/places.ts`); item ids
  `<lab>.<item>` (seeded: `<lab>.<item>:<seed>`) so an item counts once; written by `src/lab/kit/evidence.ts`.
- **Terms:** rows `T01`, `T02` … (next = last + 1) in `docs/terms.md`, grouped in sections `B1`, `B2` … per lab or
  exhibit; the app's glossary data is `src/ui/glossary.ts`.
- **Storage:** every localStorage key starts with `gs.` (transfer and merge in `src/career/` rely on it): lab progress
  `gs.lab<id>.open.<n>`, `gs.lab<id>.done.<n>`, `gs.lab<id>.chain` (the power lab uses `gs.labpow`); evidence
  `gs.skills.<skill>` and `gs.evItems`; 3D lessons `gs.journey.<id>`; path visits `gs.path.seen`; settings `gs.lang`, `gs.theme`, `gs.motion`, `gs.digits`, `gs.q3d`; the 3D self-check `gs.q3dFallback` and `gs.diag3d` (D-108); game
  `gs.best.<difficulty>`, `gs.daily.<date>`, `gs.training.<n>`, `gs.grading.<seed>`; developer flags `gs.dev.labs` and `gs.dev.q3dFail` (pretend a shader failure at that fallback level and below, for tests).
- **Tests:** `tests/unit/<feature>.test.ts` and `tests/e2e/<feature>.spec.ts` share the feature name: a lab is
  `<id>-lab`, a 3D exhibit `<exhibit>3d` (`tx3d`, `sub3d`, `cable3d`, `explode3d`).
- **Strings:** the main dictionaries hold only what the entry chunk needs; a lazy area keeps its own `strings.ts`
  (`src/map/`, `src/path/`, `src/review/`, `src/three/`, `src/rmu/`, each lab).

## Where each kind of thing lives
| To … | Go to |
|---|---|
| add or change a lab | `src/lab/<id>/`, `src/lab/registry.ts`, `docs/labs/<id>.md`, `LAB_SKILLS` in `src/map/places.ts`, `src/review/bank.ts` (seeded items), `tests/unit/<id>-lab.test.ts`, `tests/e2e/*-lab.spec.ts` (idmt: `tests/e2e/idmt-chain.spec.ts`); checklist "Each new lab" in `docs/RELEASE-CHECKLIST.md` |
| change a lab's text or formulas | `src/lab/<id>/strings.ts`, `teach.ts`, `<id>.texmap`; shared wording `src/lab/kit/templateText.ts` |
| change app text | `src/i18n/ar.ts` and `src/i18n/en.ts`, or the area's own `strings.ts` |
| change the physics | `src/engine/<topic>.ts`, its cross-check `validation/check_<topic>.py`, `tests/golden/` |
| change a canonical value | `src/data/constants.ts` (with source ids); bibliography `research/sources/` |
| add a 3D lesson or a concept | `docs/CONCEPT-MAP.md`, `src/journey/concepts.ts` (the concept and where it is taught), `src/journey/u<n>.ts` + `lessons.ts` + `JOURNEYS` in `progress.ts`, the station in `src/path/path.ts`; `tests/unit/concepts.test.ts` checks the order |
| add or change a 3D model | `src/three/<exhibit>/` (`model.ts` facts, scene file), page `src/rmu/<Name>Page.tsx`, text `src/rmu/<exhibit>Strings.ts`, tours `src/rmu/tours.ts` |
| add a glossary term | `docs/terms.md` (decision row), then `src/ui/glossary.ts` |
| record a decision | `docs/DECISIONS.md` (next `D-NNN`), one line in `docs/STATUS.md` |
| a release gate | automated: `scripts/gates.mjs`; manual: `docs/RELEASE-CHECKLIST.md` |
| publish | `scripts/deploy-site.sh`, record in `docs/site-move.md`; Android `scripts/build-apk.sh` |
| a question only the owner can answer | `docs/NEEDS-AHMAD.md` |
| a limit or simplification | `docs/LIMITS.md`; model simplifications `docs/design/FIDELITY.md` and `src/ui/notes.ts` |
| an independent review | `research/REVIEW-<topic>-r<n>.md`, outcomes noted in the decision |

## What INDEX.md must cover (the catalogue test's scope)
Every file under `src/`, `scripts/`, `tests/` and `docs/`, and every file at the repository root, must match an INDEX
row: its exact path, or a pattern row (`<id>` = each lab id, every one must exist; any other `<name>` or `*` = any
text inside one path segment). Left out: `src/assets/` and `docs/media/` (binary assets), snapshot files under
`tests/unit/__snapshots__/`, and dot folders (the golden fetch cache under tests/golden is downloaded). Folder rows (ending in `/`)
document a place but cover no file. Other folders (`research/`, `validation/`, `public/`, `android/`, `video/` and
so on) have rows that are checked to exist, without full coverage.
