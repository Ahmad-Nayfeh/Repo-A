/**
 * One accent colour per voltage level (D-107), used by the in-scene voltage labels and by the moving dots of each flow,
 * so a colour always means the same voltage. Pure data (no three.js): the scene, the player's CSS (`--vc` on a label)
 * and the tests read it. Each colour keeps white label text at a contrast of at least 4.5:1
 * (tests/unit/journey.test.ts); a label names its voltage in text too, so colour is never the only cue.
 */
export type VoltId = 'gen' | 'v380' | 'v132' | 'v138' | 'v400';
export const VOLT_COLOR: Record<VoltId, string> = {
  gen: '#6741d9', // the generator's own voltage (violet)
  v380: '#b5175a', // 380 kV transmission (crimson)
  v132: '#b04a00', // 132 kV sub-transmission (burnt orange)
  v138: '#1864ab', // 13.8 kV distribution (blue)
  v400: '#2b7a3b', // 400/230 V low voltage (green)
};
/** The colour of the water in the analogy of Unit 1 (not a voltage: teal, apart from the four accents). */
export const WATER_COLOR = '#0b7285';
/**
 * Traces on the dark wave board and the generator's coils: the three phases (L1, L2, L3), the neutral, a voltage and a
 * current. Colours of this drawing only (no standard's colour code is implied); every trace is also named by a label.
 */
export const PHASE_COLOR = ['#ff8787', '#ffd43b', '#e9ecef'] as const;
export const NEUTRAL_COLOR = '#74c0fc';
export const TRACE_V = '#ffd43b';
export const TRACE_I = '#74c0fc';
