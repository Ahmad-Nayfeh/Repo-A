# R&D notes raised during the build

## B-01 Transformer rated LV voltage (sets tr for the SC transformer branch) — 2026-12-04
- Question (engineer review E2): is the rated LV voltage of SEC 13.8 kV distribution transformers 400 V, or a no-load 415/433 V?
- Found (web search snippets, [S]):
  - SEC 51-SDMS-02 is titled "distribution transformers up to 36 kV, 400/230 volts" (scribd.com/document/415569398).
  - SEC 51-SDMS-04 specifies "400/230 V & 230/133 V dual secondary" (scribd.com/document/699712315).
  - SEC's LV cabinet specification is titled "400/231 V low voltage cabinet" (se.com.sa).
- No source found that gives 433 V for SEC.
- The full 51-SDMS-01 text was not read.
- Decision for the build:
  - U_rT,LV = 0.4 kV and U_rT,HV = 13.8 kV, so t_r = 34.5. This is the same as `params.ts` (LV bus 0.4 kV).
  - Status: [S]. UI chip: "SEC specification titles (400/230 V)".
  - Effect if the true value were 0.415 kV: LV I″k is about −3.6 % (∝ 1/U for fixed uk·S), and K_T changes slightly. The label covers this.
