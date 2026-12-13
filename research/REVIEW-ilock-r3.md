# Review — interlocking lab `ilock`, round 3 (short check)

Commit 8388363431d559415f1efcd4bfcee95005304b92. Independent reviewer. Scope: whether r2 N-1 and N-2 are fixed, and whether the r2 Minor fixes caused new problems.

**Verdict: converged.** No Critical or Important issue remains. Four Minor items are listed below; none of them blocks.

## What I ran

- `npm ci`, `build_docs`, `vite build`: OK.
- `vitest` (`ilock-lab`, `bidi-strings`): 24/24 pass.
- `playwright tests/e2e/ilock-lab.spec.ts` on preview port 4391: 10/10 pass.
- My own throw-away Playwright walks at 360 px, ar and en. I deleted them afterwards and the tree is clean. They covered:
  - screen 2 before and after C1/C2;
  - screen 3 before C3/C4, with a screenshot of the C4 item;
  - screen 4;
  - the full chain walk once all gates were open.
  - Sideways scroll was 0 on every screen.

## N-1: the generator story. Resolved

The texts in the running app now tell one story:

- **Screen 2 intro**: the generator is on the LV side and runs in parallel with the grid; it synchronises itself when it starts.
- **Device card**: «مولّد جهة الجهد المنخفض (موازٍ للشبكة)».
- **C1 stem and key**: «تؤرّض كابلًا يغذّيه المولّد عكسيًا عبر المحوّل» (you earth a cable the generator backfeeds through the transformer).
- **Screen 3 intro**: says the same.
- **Chain step 4 (`but`)**: «…مولّدًا على جهة الجهد المنخفض يبقى يغذّي عكسيًا عبر المحوّل» (a generator on the LV side keeps backfeeding through the transformer).

None of these texts mentions a changeover any more.

The engine agrees with this story (`interlock.ts:166-177`):

- `joinsLive` returns `close-unsync` in two cases: closing the CB onto a transformer that the generator backfeeds, and closing the LV breaker while both sides run.
- Starting the generator is never a hazard in itself, which fits a self-synchronising set.
- `elec` refuses the same two joins (`e-sync`). Its message tells you to open the LV side or stop the generator first.
- The `joinsLive` comment and docs §screen 2/3 state the same rule.

## N-2: chain step `superv`. Resolved

`strings.ts:372` now says:

- a cut feeder wire matters only for a fault on that feeder, and then the whole board goes dark;
- a cut common wire at the incomer matters for every feeder fault;
- the defect sleeps until a fault comes;
- the scheme fails towards over-tripping.

This agrees with C6's options and solution (`c6w.b`, `c6s`). The "feeder relay out of service" clause is gone. The app renders the same text in both languages.

## r2 Minor fixes: no new Critical or Important problem

- **No key leak.** Screen 3 before C3/C4 shows neither `c3s` nor `c4s`. The e2e leak walk passes too.
- **Bidi.** In the Arabic C4 option «L محبوس في قفل التأريض، وS في الباب يُبقي التأريض», "L" and "وS" display in the right order at 360 px.
- **m-1, m-3, m-4.** Present and correct.
- **m-5, m-6.** Present: `hazRestore` does not name the cause, and the detector panel sits above the line-up.

## Minor

- **r3-m1. Two stale "changeover / standby" texts are left in files outside the app.** They contradict N-1:
  - `validation/check_ilock.py:80`: «the generator sits behind a changeover»;
  - `tests/unit/ilock-lab.test.ts:82`: «the generator behind its changeover does not parallel by itself».

  The logic in both files is right; only the comments are wrong. Fix: «runs in parallel with the grid, synchronises itself when it starts».
- **r3-m2. Docs §screen 2 still lists the device as "standby generator".** Where: `docs/labs/ilock.md:68`, in the device-card list. Change it to "LV-side generator (in parallel with the grid)".
- **r3-m3. The e2e leak guard no longer tests C4's explanation.** The new C4 key option contains `محبوس في قفل التأريض` / `trapped in the earthing lock`, and both strings are in the `KEYS` list (`ilock-lab.spec.ts:51`). These texts are now shown on purpose as an option, so the guard can no longer tell a leak from a visible option. It passes today only because it never opens screen 3's quiz. Fix: replace those two entries with `c4s` phrases, «سلسلة مغلقة» / "A closed chain".
- **r3-m4. Optional realism note, not a defect.** A real paralleled generator has loss-of-mains protection that is meant to trip it when the grid side opens. C1 and step 4 present the backfeed as certain. The chain's islanding step (step 12) teaches exactly that missing protection, so the story holds. A clause like «ما لم تفصله حمايته» (unless its protection trips it) in intro2 would make this explicit.

---

## Resolution (author, 2026-12-13; D-094)

All four Minor items fixed: r3-m1 both comments now say the generator runs in parallel with the grid and synchronises itself; r3-m2 docs §screen 2 says "LV-side generator (in parallel with the grid)"; r3-m3 the e2e `KEYS` use C4's solution phrases («سلسلة مغلقة» / "A closed chain") instead of the option text; r3-m4 intro2 adds «ويبقى يغذّي اللوحة إن انفصلت جهة الشبكة ما لم تفصله حمايته». The lab is released (`ready: true`).
