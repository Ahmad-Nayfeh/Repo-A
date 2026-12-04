import { pow } from './math/dmath';

/**
 * Fuses (PLAN §4, engineer review E6). Two different devices, never mixed:
 *
 * 1. LV gG fuse-links (IEC 60269-1). Only verified data: the conventional currents and times (Table II/3) and the
 *    gates for pre-arcing times (Table III/4), IEC 269-1:1986 via IS 13703 (Part 1):1993, unchanged per Mersen 2012
 *    (research/24 §8.1, research/27 FU.gG_*). No curve is drawn: the illustrative MV formula cannot pass these gates
 *    together with 1.25/1.6·In (checked in the engineer review), and no public gG equation exists. Ratings < 16 A are
 *    disabled (rows not verified).
 *
 * 2. MV back-up fuse (IEC 60282-1), the device on the game's tee-off (FUSE_SWITCH). Illustrative generic curve
 *    t_m = K/((I/Imin)² − 1), plus a fixed arcing time; no clearing between Imin and I3 (the striker trips the
 *    LBS); selection rules: no melt at 12·In_T for 0.1 s (inrush) and at 1.5·In_T continuous (research/21 D2.3,
 *    research/27 FU.MV_*). Label: "illustrative generic fuse – not a product curve".
 */

export interface GgGate { inA: number; imin10s: number; imax5s: number; imin01s: number; imax01s: number }

/** IEC 60269-1 Table III gates (A), In 16–1250 A [V, STD-21; spot-checked STD-22]. */
export const GG_GATES: readonly GgGate[] = [
  [16, 33, 65, 85, 150], [20, 42, 85, 110, 200], [25, 52, 110, 150, 260], [32, 75, 150, 200, 350],
  [40, 95, 190, 260, 450], [50, 125, 250, 350, 610], [63, 160, 320, 450, 820], [80, 215, 425, 610, 1100],
  [100, 290, 580, 820, 1450], [125, 355, 715, 1100, 1910], [160, 460, 950, 1450, 2590], [200, 610, 1250, 1910, 3420],
  [250, 750, 1650, 2590, 4500], [315, 1050, 2200, 3420, 6000], [400, 1420, 2840, 4500, 8060], [500, 1780, 3800, 6000, 10600],
  [630, 2200, 5100, 8060, 14140], [800, 3060, 7000, 10600, 19000], [1000, 4000, 9500, 14140, 24000], [1250, 5000, 13000, 19000, 35000],
].map(([inA, imin10s, imax5s, imin01s, imax01s]) => ({ inA: inA!, imin10s: imin10s!, imax5s: imax5s!, imin01s: imin01s!, imax01s: imax01s! }));

export interface GgConventional { inf: number; iff: number; tConvH: number }

/** Conventional non-fusing (1.25·In) and fusing (1.6·In) currents and conventional time (IEC 60269-1 Table II). */
export function ggConventional(inA: number): GgConventional {
  if (!(inA >= 16)) throw new Error('gG ratings below 16 A are not supported (unverified rows)');
  const tConvH = inA <= 63 ? 1 : inA <= 160 ? 2 : inA <= 400 ? 3 : 4;
  return { inf: 1.25 * inA, iff: 1.6 * inA, tConvH };
}

export function ggGate(inA: number): GgGate {
  const g = GG_GATES.find((x) => x.inA === inA);
  if (!g) throw new Error(`no IEC 60269-1 gate row for In = ${inA} A`);
  return g;
}

export interface MvFuse {
  /** fuse rated current (A) */
  inA: number;
  /** minimum melting current as a multiple of In (illustrative) */
  iminMult: number;
  /** pre-arcing constant K (s) of t = K/((I/Imin)² − 1) (illustrative) */
  kS: number;
  /** rated minimum breaking current I3 as a multiple of In (≈ 3 for back-up fuses, PR-08/09) */
  i3Mult: number;
  /** fixed arcing time added for total clearing (s, illustrative) */
  arcS: number;
}

/** Pre-arcing (melting) time (s); Infinity at or below Imin. */
export function mvMeltTime(f: MvFuse, iA: number): number {
  const imin = f.iminMult * f.inA;
  if (!(iA > imin)) return Infinity;
  return f.kS / (pow(iA / imin, 2) - 1);
}

export type MvFuseOutcome = { kind: 'none' } | { kind: 'clears'; tS: number } | { kind: 'striker'; meltS: number };

/** What the back-up fuse does at current I: nothing, clears (≥ I3), or melts without clearing → striker trips the LBS. */
export function mvFuseOutcome(f: MvFuse, iA: number): MvFuseOutcome {
  const tm = mvMeltTime(f, iA);
  if (!Number.isFinite(tm)) return { kind: 'none' };
  if (iA >= f.i3Mult * f.inA) return { kind: 'clears', tS: tm + f.arcS };
  return { kind: 'striker', meltS: tm };
}

/** Selection rules: no melt at 12·In_T for 0.1 s, no melt at 1.5·In_T continuous (research/27 FU.MV_select). */
export function mvSelectionChecks(f: MvFuse, inTransformerA: number): { inrush: boolean; overload: boolean } {
  return {
    inrush: mvMeltTime(f, 12 * inTransformerA) > 0.1,
    overload: !Number.isFinite(mvMeltTime(f, 1.5 * inTransformerA)),
  };
}
