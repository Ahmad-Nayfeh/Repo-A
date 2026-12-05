# Review: earth lab, round 2

Reviewer: independent (Claude Code session), 2026-12-05. Revision: `claude/tayyar-platform` at **7f3c018**. This is a focused round. It checks the EARTH-I1 fix (the electrode put in the fault loop) against research/REVIEW-earth-r1.md. The owner asked to save usage, so each check was run once.

**Verdict: converged.** There is no Critical or Important finding. EARTH-I1 is fixed, and m-1 is settled. Two Minor notes follow.

## How it was checked

- **Setup.**
  - The review used a temporary `git worktree` of 7f3c018 with `node_modules` symlinked.
  - The build (`build_docs`, `tsc --noEmit`, `vite build`) went to its own `--outDir` and passed.
  - The review started its own `vite preview` on port 4298 and confirmed it answered (HTTP 200) before any Playwright run.
  - Playwright ran with chromium and `--workers 1`.
  - The worktree, build and server were removed afterwards.
- **e2e.** `tests/e2e/earth-lab.spec.ts`: **6/6 passed** in one run.
- **Numbers.** I used my own Python sequence-network model, the same one as in round 1, with 3·s·R_E added to the loop. I did not read `check_earth.py`.
- **Walk (one per language, 360 px).**
  - The walk took screens 1→4 in order. Before every attempt it ran the round-1 key match, with the new keys:
    - 2785/2784;
    - «higher, about twice», 6130/6129, 1226/1225.9 and 2.2×;
    - 886.5/886 V;
    - 666 V and 81 V;
    - the round-1 keys of screens 3 and 4.
  - After screens 1–3 it visited «افهم» and «تحقّق». axe (serious or critical) ran on each screen locked and open, and on both steps at the end. It checked `scrollWidth − clientWidth` throughout.
- **Bidi.**
  - The diff added or changed Arabic text with Latin runs, for example `loopNote` with «3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E|».
  - So the 21 Arabic strings on `+` lines of the `strings.ts` diff got one per-character pass at 360 px: **0 failures**.
  - The safety texts were not touched (the card, C11–C13, Q4 and the banner are unchanged), so the safety sweep was not repeated.

## 1. EARTH-I1: the electrode is in the fault loop (fixed)

- **Model.** `s1()` calls the `sc` engine with `zfOhm = s·R_E`. The engine already applies 3Zf in the SLG loop. Then I_E = s·3I₀ and EPR = 3I₀·s·R_E.
- **Physics.** This is consistent: the voltage at the fault point against the grid-station earth is the electrode's own drop. Screen return is taken as impedance-free, as `shareNote` now says.

| Quantity | Mine | Lab |
|---|---|---|
| 3I₀, NER, 2 km, R_E 5 Ω in loop | 556.8 A | 556.9 A ✓ (my rest-C0 approximation differs by 0.1 A) |
| EPR, NER | 2784.2 V (34.9 %) | 2784 V, 34.9 % ✓ |
| 3I₀ / EPR, solid | 1225.9 A / 6129.5 V (76.9 %) | 1225.9 A / 6129 V, 76.9 % ✓ |
| Ratio solid / NER | 2.20 | «نحو 2.2 ضعف», option «about twice» ✓ |
| Clearing time, NER (IEC SI, Is 150 A, TMS 0.1) | 0.527 + 0.06 = 0.587 s | 0.587 s ✓ (also in `stdNeeds`) |
| Clearing time, solid | 0.326 + 0.06 = 0.386 s | 0.386 s ✓ |
| C2 key (stem 557 A) / W-02 / W-03 / W-04 | 2785 / 928.3 / 5000 / 56 850 V | ✓ all distinct by more than 3 % |
| C5: V(10 m) / W-07 / W-08 | 886.5 / 1300.4 / 443.2 V | 886.5 ✓ |
| C6: touch at r₀ + 1 / step 10–11 m | 665.8 / 80.6 V | 666 / 81 ✓ |
| W-06 linear | 2619 V | (internal) |
| «للمتقدمين»: touch at 30 Ω·m | 51.2 % of EPR = 1425 V | ✓ |
| E1: 600 × 2 and its share of phase voltage | 1200 V, 15.06 % | ✓ |

- **EPR < E over the whole slider range.** The sweep covered NER and solid, km 0–7 in 0.5 steps, R_E 1–25 Ω and share 10–100 %. The **maximum EPR/E is 99.87 %** (solid, R_E 25 Ω, share 100 %), which is below 100 % as the physics requires. The C1 feedback and `noteE1` now agree with the readouts.
- **m-1 (settled).** The readout shows 556.9 A and 2784 V. The solution says "557 × 5 = 2785 V; the readout uses 556.9 A and shows 2784 V". Both are inside the 1 % tolerance.

## 2. Seeded sets

- **Q1.** I_E 200…900 A × R_E {1, 2, 3, 5, 8, 10} with I·R < 7967 V: **46 cases**. The largest EPR is 7200 V. The nearest wrong model (W-03, 1000·R_E) is **≥ 11.1 %** from the key, and W-02 is 67 % off. C2's (557, 5) is not in the space.
- **Q2.** ρ {30, 50, 100, 300} × I_E {200, 300, 500} × r {5…20}, with r > r₀ + 0.5: **51 cases**. W-07 and W-08 are **≥ 5.0 %** from the key (the filter requires 3 %). C5's (100, 557, 10) is not in the space.

## 3. Keys, axe, overflow

- **No key before its attempt**, in either language, at 360 px. That covers every screen and «افهم»/«تحقّق» after each screen.
- **axe** serious/critical: clean everywhere, in both languages.
- **Sideways scroll**: 0 px throughout.
- **Page errors**: none.

## Minor

- **m-4.** At the slider corner (solid, R_E 25 Ω, share 100 %), the share readout reaches about 99.9 % of the phase voltage. This is correct: as R_E dominates the loop, nearly all the voltage falls across it. A learner may read it as "the full phase voltage", though, and `loopNote` already says EPR stays below it. Nothing needs to change.
- **m-5.** Q1's space includes pairs such as 900 A × 8 Ω = 7200 V. With the game's NER, the loop would not let 900 A flow through 8 Ω. Q1's stem is generic (any I_E into any R_E, with no NER stated), so it is not wrong. Optionally, cap Q1 at about 50 % of E to match the lab's case.
