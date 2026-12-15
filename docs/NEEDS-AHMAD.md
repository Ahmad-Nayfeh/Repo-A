# Needs Ahmad

Only items that truly need the owner: a decision on wording or terms, something on a real phone, or an action on an
account. Nothing here asks for data (D-004a). Pruned in D-104 (2026-12-15): finished and superseded items were removed
(Pages set-up, the video, the 1.1.0 release steps, the D-056 tab names; research/AUDIT-open-items-d104.md lists them).
Where a default is in use, the app runs on it until you say otherwise.

## 0. Publishing
- **The web app** is live up to `68059fd` (D-102 and its review fixes; site commit `f1c1c24`). D-103 and D-104 are built
  but not published. The **APK** is still 1.5.1; the Android release (version, signing, APK) is yours, separately.
  Publishing the web app is `scripts/deploy-site.sh` (docs/site-move.md).
- **The site text:** the D-101 text (`daac212`, `c6ea4e2`) is published (site commit `65c81d2`). One local commit is not
  pushed: `7b3d274` (the exploded views and the sc lab's fault-current path). Push it with the next publish.

## 2. Repository (optional)
- A `main` branch does not exist; the working branch is the default. Create `main` from it in GitHub if you want one.
- Making this repository private: Settings → General → Danger Zone. Nothing in the app links here any more (D-022).

## 8. Android signing key
- Keep `tayyar-release.jks` and `keystore.properties` private and backed up. Every update must be signed with the same
  key, or phones refuse the update.

## 9. Arabic terms and lab choices (defaults in use, D-041)
- Neutral «التعادل» (in use) or «النيوترال»; «تيار الضبط Is» for the setting current; «قضيب التوزيع» or «قضبان التوزيع»;
  «تيار العطل المارّ» for through-fault current; the badge «تطبيقي · فوق FE».
- The game's earth-fault indicator pickup is 60 A (assumption); the codex card says 25/50 A. Which do you know?
- The grading rule "tee-off relay ≥ 0.4 s at the LV fault" is an assumption; a public source if you know one.

## 12. Terms and engineering choices to sign off (defaults in use)
- **Terms** in docs/terms.md: §B7 (load), §B8 (cable), §B9 (PV), §B10 (RMU and field safety), §B11 (earth), §B12-§B14
  (exhibits), §B15 (tprot), §B16 (ilock, T185-T196), §B17 (exploded views and the fault path, T197-T210). Open choices:
  T122 «برنامج التبديل» or «برنامج المناورة»; T88 «التغذية العكسية» or «السريان العكسي للقدرة»; ilock «التعشيق» (in use)
  or «الإنترلوك» / «القفل البيني», «الفصل البيني» or «الفصل عن بُعد», «الحجب العكسي».
- **ilock key sequence:** L in the LV breaker lock, L→S in the earthing lock, S in the door, on one public maker pattern.
  Tell us if your practice differs. Blocking times are illustrative.
- **Field procedures:** follow published UK practice and the EN 50110-1 five rules; Saudi practice may split who switches
  and who issues the permit. Is the wording acceptable?
- **Cable lab:** 278 A (game, in use) or 285 A (SEC DPS route); the status of the 1.5 % voltage-drop guideline.
- **PV lab:** is SEC's PV standard v3.2 (2020) still current under SERA 2026? SEC's no-load LV busbar voltage; a sourced
  Saudi residential load profile (an assumed one is in use).
- **Earth lab:** O-1 the shock criterion (default: none, voltages only); O-2 the NER at 1000 A or a range; C12 keeps
  «جهد خطِر».
- **Load lab Q4:** answer tolerance 0.5 % (D-077); confirm or revert to 1 %.
- **Substation exhibit:** shown per DPS 2004 (RMU inside) with SEC 56-SDMS-07C 2020 (RMU beside it) stated; the outer
  door interlock is an assumption.
- **tprot:** the IDMT curve is flat above 20 × setting (a common relay setting, marked as an assumption).

## 13. On your phone (the build container has no device)
- Install a debug build on Android 11+ (and Android 15 if you have one) and check: status bar icons readable before and
  after scrolling in both themes; nothing under the status or gesture bar; a lab number field stays above the keyboard;
  back closes a sheet, the game's confirm dialog, then goes back, and leaves the app only from «المسار».
- New in D-104: drag a sheet's handle or header down to close it; the 3D part pins are now 48 px (a crowded stage may
  hide a pin sooner in some views; at the first view of each exhibit nothing changed); a check mark on the selected
  segment of two-choice switches. Say if you want any of these back.
- The splash follows the device's night mode, not the theme chosen in the app (accepted; needs a device to change).
- The layout choices made for you are in docs/DECISIONS.md D-098 and D-104; say which you want changed.

## 14. Learners
- Let 3-5 students try a lab while thinking aloud. Until then the labs claim no proven learning benefit (LIMITS §3).
