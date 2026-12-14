# Needs Ahmad

Only items that truly need the owner. Nothing here asks for data (D-004a).

## 0. Site move to ahmadnayfeh.com (2026-11-20): steps waiting for you

See **docs/site-move.md**. On 2026-11-21 the open decisions were taken for you: the repository stays public, this repository's own GitHub Pages address now only forwards to the game on ahmadnayfeh.com, and the video's last scene shows the new address. What is left is in "Still waiting for the owner" there.

## 1. ✅ DONE (2026-11-20) — GitHub Pages enabled for this repository (its own Pages address, `<owner>.github.io/Repo-A/`)

(Original instructions kept for reference.)

**Why:** the deploy workflow builds and tests successfully, but GitHub refuses to publish because Pages is not enabled on the repository (Actions log: `Get Pages site failed … Not Found`). Enabling Pages is a repository setting this session cannot change.

**Steps:**
1. Open https://github.com/Ahmad-Nayfeh/Repo-A/settings/pages
2. Under **Build and deployment → Source**, choose **GitHub Actions** (not "Deploy from a branch").
3. Open https://github.com/Ahmad-Nayfeh/Repo-A/actions/workflows/pages.yml and click **Run workflow** (branch: `claude/new-session-k41b2n`, or `main` once it exists) → **Run workflow**.
4. When the run is green, the game is live at this repository's own Pages address, `/Repo-A/` on the owner's github.io host (the exact URL is shown on the run's `deploy` job and on the Settings → Pages screen).

**If step 3 fails at the `deploy` job with "Branch … is not allowed to deploy to github-pages due to environment protection rules":**
open https://github.com/Ahmad-Nayfeh/Repo-A/settings/environments → `github-pages` → **Deployment branches and tags** → add `claude/new-session-k41b2n` (or merge the branch into `main` and deploy from `main`), then re-run.

**Until then:** the game runs locally with
```bash
npm ci && npx vite build && npx vite preview
```
and opens at http://localhost:4173.

## 2. Optional: merge to `main`

The repository currently has a single branch, `claude/new-session-k41b2n`. The brief asks that `main` always holds a deployable build. This session may only push to its working branch. To create `main`: open a pull request from `claude/new-session-k41b2n` into a new `main` branch (or rename the branch in Settings → Branches), then set `main` as the default branch. The Pages workflow already deploys on pushes to `main`.

## 3. Optional (opinion only, not data): playtest checklist

If you have 10 minutes, play Training 1–3 and one Hard free-play seed, and note: Was anything physically wrong? Was any Arabic term unnatural for SEC engineers? Was any decision boring or confusing? Put the notes in a GitHub issue; the next session will act on them. (Please do not share any employer or SEC-internal data — public documents only.)

## 4. Making this repository private (optional, owner's choice)

The game is served from the site repository at https://ahmadnayfeh.com/apps/grid-shift/app/ (built files only, no sourcemaps). You can set this repository to private (Settings → General → Danger Zone → Change visibility). On the GitHub Free plan this repository's own Pages copy (/Repo-A/) will then stop; the copy on ahmadnayfeh.com keeps working. **But:** the game links to five documents in this repository (Model notes and About screens: FIDELITY.md, VALIDATION.md, SOURCES.md, SYNTHESIS.md, DECISIONS.md). Those links work only while the repository is public; decide what to do with them first (docs/site-move.md). Copies made while the repository was public under MIT cannot be withdrawn.

## 5. Explainer video — done (2026-12-12, D-090)

The narrated video was replaced by a silent one (Arabic text on screen, recorded from the real app 1.5.1). Nothing to record any more. If you want music or a voice later, say so; the edit in `video/silent/stage/edl.js` has the timings.

## 6. Make this repository private (ready since 2026-11-27, D-022)

Nothing in the game links here any more. Settings → General → Danger Zone → Change visibility → Make private.

## 7. Owner checklist (2026-11-27) — everything else is done on our side
1. Make this repository private (Settings → General → Danger Zone → Change visibility). Nothing in the game links here any more (D-022).
2. Play on your phone: https://ahmadnayfeh.com/apps/grid-shift/app/ — lesson 1, one design review, one inspection. Report anything that looks unreal or unclear (a screenshot is enough).
3. ~~Decide on the explainer video~~ done: a new silent video (D-090).
4. Tell us which next step matters most for your work: (a) transformer faults with the tee-off breaker and relay (only one substation goes dark), (b) the SEC ATS automatic changeover for bulk customers, (c) SF6 gas alarms that block closing, (d) more SLD review cases (4-way RMUs, metered RMUs), (e) pedestrians/more city detail.

## 8. Android app signing key — keep it safe (2026-11-27, D-031)
- You received two files: `tayyar-release.jks` (the key) and `keystore.properties` (its password). Keep both somewhere private and backed up (not in a public repository).
- Every future update of the app must be signed with this same key. If it is lost, phones will refuse the update and users must uninstall first (losing progress unless they exported it).
- To publish a new APK: put both files on the build machine, edit `storeFile` in keystore.properties to the .jks path, then run `TAYYAR_KEYSTORE_PROPS=/path/keystore.properties scripts/deploy-site.sh <site checkout>`.
- Please try the app on your phone: https://ahmadnayfeh.com/apps/grid-shift/tayyar.apk (Android asks you to allow installs from the browser once).

## 9. Arabic terms and lab choices to confirm (2026-12-04, D-041)
Nothing is blocked; the app uses the defaults in D-041 until you answer. Please look at `docs/terms.md` (59 terms) and reply to any you disagree with:
- Neutral: «التعادل» (used now) or «النيوترال»?
- «تيار الضبط Is» now replaces «تيار الالتقاط» (players will see this). OK?
- «قضيب التوزيع» or «قضبان التوزيع»? Is «تيار العطل المارّ» natural for through-fault current?
- Lab badge «تطبيقي · فوق FE» — OK?
- The game's earth-fault indicator is set at 60 A [assumption]; the codex card says 25/50 A. Which do you know from practice (public sources only)?
- The rule "tee-off relay must be ≥ 0.4 s at the LV fault" in grading mode is an assumption; confirm if you know a public source.

## 10. Platform release 1.1.0 (2026-12-04) — what is waiting for you
Everything is on branch `claude/tayyar-platform` (gates pass, 26 e2e, labs reviewed in 5 rounds until no Critical/Important finding was left: research/REVIEW-round*-labs.md). The live app is untouched until you decide.
1. **Publish or not.** The live site still runs 1.0.0. Say «انشر» in a session and it runs `scripts/deploy-site.sh` (web app + `tayyar.apk` + `latest.json`; phones with 1.0.0 are then offered the update). Optional at the same time: update the info page text in the site repository (`content/apps/details/grid-shift.ts`) to mention the labs.
2. **GitHub Release.** This session is not allowed to create releases. To make one: Releases → Draft a new release → tag `v1.1.0` on branch `claude/tayyar-platform` → paste `release-notes-1.1.0.md` → attach `tayyar-1.1.0.apk` (both files were sent to you in the final message; SHA-256 of the APK `ab948e079eba6352df85c27ac51768e0a49b1b33883fc73c327624e8f58efaef`).
3. **Test the APK on your phone** over 1.0.0: progress kept, opens offline, the three labs open from «المختبر». Not tested on a real device (no emulator in the build container).
4. **Learners.** Let 3–5 students try the IDMT lab while thinking aloud; until then the labs claim no proven learning benefit (LIMITS §3).
5. **Checks that need you** (all marked in the app, nothing blocked): term sign-off (§9), 278 A vs 285 A cable rating, re-download the SEC spec PDFs from the Wayback links in research/REPORT.md §9 U1, re-check the NCEES FE E&C specification is still the July 2020 one.
6. Known gap: Lighthouse performance on `#/daily` is 87–90 (target 90) in the container measurement; other routes 91–97 (docs/RELEASE-CHECKLIST.md).

## 11. New tab bar and the district map (2026-12-04, D-056) — please look

The app now opens the shift as before, and a new tab «الخريطة» shows the whole district as an illustrated map (control room, lab, transformer yard, codex; the automation centre appears when its lab is released). The tabs are now «المناوبة · الخريطة · الموسوعة · الإعدادات» (before: غرفة التحكم · المختبر · الموسوعة · الإعدادات); the lab catalogue is reached from the map. This renames D-032's tabs, so it needs your yes or no. Research/X3 also suggests moving settings into a «ملفي» (profile) tab later; not done.

## 12. Release 1.5.0 (2026-12-11) — what is waiting for you
- **New 2026-12-13 (D-094): the interlocking lab `ilock`** «التعشيق: من القفل الميكانيكي إلى منطق الحجب», your request to cover every kind of interlock in the "but… so…" style. Terms to sign off: docs/terms.md §B16 (T185–T196). Three choices are yours: (1) «التعشيق» as the general word (the game already uses it; the RMU pages keep «القفل الميكانيكي» for a mechanical interlock), or «الإنترلوك» / «القفل البيني»; (2) «الفصل البيني» for intertripping, or «الفصل عن بُعد»; (3) «الحجب العكسي» for reverse blocking. The key locks in the simulator (L in the LV breaker lock, L→S in the earthing lock, S in the door) are an assumption on one public maker pattern: if SEC or your practice uses a different key sequence for package substations, tell us and we change the screen. The blocking times are illustrative.
- **Update 2026-12-12:** 1.5.1 (new silent explainer video, D-090) is published: web app, signed APK (versionCode 10501, file SHA-256 c8ad5f89…db51) and latest.json on ahmadnayfeh.com.
- Nothing is deployed. Branch `claude/tayyar-platform`. Signed APK `release-out/tayyar-1.5.0.apk` (versionCode 10500, same signing key as 1.1.0, certificate SHA-256 fe6d1cd0…3f2f; file SHA-256 2a8fdf46…ee53), outside the repository.
- To publish: say «انشر»; publishing is `scripts/deploy-site.sh` (CLAUDE.md). Install the APK on your phone over 1.1.0 first to check it updates without losing progress.
- Terms to sign off before any deploy: docs/terms.md §B7 (load), §B8 (cable), §B9 (PV), §B10 (RMU/field safety terms T117–T128). Two open choices: T122 «برنامج التبديل» or «برنامج المناورة»; T88 «التغذية العكسية» vs «السريان العكسي للقدرة».
- Field procedures follow published UK distribution practice (research/07) and the EN 50110-1 five rules as publicly summarised; Saudi practice may split who switches and who issues the permit. The text defers to the employer's rules; please confirm it is acceptable.
- Cable lab: the 278 A (game) vs 285 A (SEC DPS route) choice is still yours (PLAN §11); the 1.5 % voltage-drop guideline's current status is unknown.
- PV lab: whether SEC's PV standard v3.2 (2020) is still current under the SERA 2026 regulation; SEC's real no-load LV busbar voltage; a sourced Saudi residential load profile.
- Earth lab: the safe touch/step-voltage criterion (IEEE 80, IEC 60479 or EN 50522) is your decision before any numeric pass/fail is shown.
- Earth lab spec (docs/labs/earth.md): O-1 which shock criterion, if any (default: none; the lab shows voltages only, never a "safe" verdict); O-2 keep the NER at 1000 A or show a range (SEC's public spec leaves it blank); O-3 sign off the proposed §B11 terms (T129–T141).
- Load lab Q4: the answer tolerance is now 0.5 % (was 1 %) so the wrong arithmetic-sum method is never accepted (D-077); confirm or ask to revert.
- Earth lab C12: keep «جهد خطِر» as a hazard warning, or reword (D-077).
- Redesign (D-078, D-082): the map is home, three tabs, one design system, Readex Pro headings, lab icons; the light theme was kept and updated. Look at it on your phone before «انشر».
- New since 1.4.0 (D-079…D-089): 3D cable and package-substation exhibits; game «لماذا؟» links to the cable, sc and rel labs; the transformer-protection lab `tprot` written in your "but… so…" method (docs/METHOD-but-so.md) and opening chains in the idmt, cable and earth labs; Lighthouse ≥ 90 on mobile in both languages.
- Terms to sign off also: §B12 (transformer exhibit), §B13 (cable exhibit), §B14 (substation exhibit), §B15 (tprot).
- Substation exhibit: it follows DPS 2004 (RMU inside the unit) and also states SEC 56-SDMS-07C 2020 (RMU beside it); the outer-door interlock is shown as an assumption. Confirm the presentation.
- tprot: the IDMT curve is drawn flat above 20 × setting (a common relay setting, shown with an assumption chip); without it the feeder would need TMS 0.175. The guide you sent was used as reference; its claim about 32-SDMS-11 was not used because that spec is not public.

## 13. Mobile pass D-098 (2026-12-14) - please try on your phone
- Install a debug build on an Android phone (Android 11+ and, if you have one, Android 15) and check: the status bar icons are readable before and after scrolling in the light and the dark theme; the page never sits under the status bar or the gesture bar; a lab number field stays above the keyboard; the back button closes a sheet, the game's confirm dialog, then goes back, and leaves the app only from «المسار».
- The layout choices made on your behalf are listed in docs/DECISIONS.md D-098; say which you want changed (for example the pill buttons, the 14 px navigation labels or the folded intros).
