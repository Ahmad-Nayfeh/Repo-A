import { exp, pow, sinCosDeg } from './math/dmath';
import { elementTime, type ElementSetting } from './protection';
import { marginSweep, type SweepResult } from './coordination';
import { mvFuseOutcome, mvMeltTime, type MvFuse } from './fuse';

/**
 * Transformer protection, built up from nothing (the `tprot` lab, docs/labs/tprot.md; method docs/METHOD-but-so.md).
 * Pure and deterministic (dmath only). Every number the lab shows comes from here; validation/check_tprot.py repeats
 * the same formulas in Python.
 *
 * Pieces and their status (docs/labs/tprot.md §0):
 * - rated current S/(√3·U) and the LV through-fault In/(uk + S/S″k) seen at 13.8 kV (series impedances) [D];
 * - inrush point 12·In for 0.1 s (fuse selection rule, PR-08; 8–12·In empirical, PR-23) [Vs];
 * - transformer withstand: 2 s at the maximum through-fault (IEC 60076-5 thermal ability; SEC 51-SDMS-04 T12-j), drawn
 *   below that current as constant I²t (equal heating; the shape of IEEE C57.109's frequent-fault curve) [A];
 * - the MV back-up fuse: the engine's illustrative generic curve (fuse.ts), one family scaled by its rating [A];
 * - relays: IEC 60255-151 curves through protection.ts; grading by coordination.ts (CTI 0.3 s) [V / Vs];
 * - the CT: effective ALF and limiting EMF (IEC 61869-2 / 60044-1 P-class idea, PR-12) [Vs] and a flux-limit sketch of
 *   saturation (ideal core until the flux limit, then no secondary current until the primary current reverses) [A].
 */
const SQ3 = 1.7320508075688772;
export const KV = 13.8;

// ── the transformer ─────────────────────────────────────────────────────────────────────────────────────────────
export const ratedA = (kva: number, kv = KV) => kva / (SQ3 * kv);
/** LV-terminal three-phase fault seen on the MV side: In / (uk + S/S″k); `skMVA` Infinity gives In/uk. */
export const throughFaultA = (kva: number, ukPct: number, skMVA = Infinity) => ratedA(kva) / (ukPct / 100 + (Number.isFinite(skMVA) ? kva / 1000 / skMVA : 0));
export const INRUSH_MULT = 12;
export const INRUSH_S = 0.1;
export const inrushA = (kva: number) => INRUSH_MULT * ratedA(kva);
/** overload a protection must ride through (fuse rule 150 %, PR-08; grading.ts T_OVERLOAD) */
export const OVERLOAD = 1.5;
export const WITHSTAND_S = 2;
/** the withstand curve is drawn from this multiple of In (below it the loading guide governs, IEC 60076-7) */
export const DAMAGE_FROM = 2;

/** Time to damage at current I (s): I²t = 2 s × I_sc² with I_sc = In/uk (infinite source, the transformer's own limit). */
export function damageTime(iA: number, kva: number, ukPct: number): number {
  const inA = ratedA(kva), isc = inA / (ukPct / 100);
  if (!(iA >= DAMAGE_FROM * inA)) return Infinity;
  return (WITHSTAND_S * isc * isc) / (iA * iA);
}
export const damageEnd = (kva: number, ukPct: number) => ratedA(kva) / (ukPct / 100);

/** SEC 51-SDMS-04 uk (T12-h) for the game's sizes; 2000 kVA uses IEC 60076-5's 6 % minimum for 1251–2500 kVA (PF-36). */
export const UK: Record<number, number> = { 500: 5, 1000: 6, 1500: 6, 2000: 6 };
export const SIZES = [500, 1000, 1500, 2000] as const;
export type Kva = (typeof SIZES)[number];

/**
 * Illustrative inrush waveform (A): unipolar pulses (one half-cycle of each period) under an exponential envelope
 * that starts at √2·12·In and decays with τ. Shape only; the rule the lab checks is the point 12·In for 0.1 s.
 */
export const INRUSH_TAU_S = 0.1;
export function inrushWave(kva: number, tS: number, fHz = 60): number {
  const [s] = sinCosDeg(360 * fHz * tS);
  return s > 0 ? Math.SQRT2 * INRUSH_MULT * ratedA(kva) * exp(-tS / INRUSH_TAU_S) * s * s : 0;
}

/**
 * No protection of its own: only the feeder relay at the grid station sees an LV-terminal fault. `guaranteed` is false
 * below 1.1·Is (IEC 60255-151 start, PR-05); `inTime` asks for relay + breaker within the withstand at that current.
 */
export function feederOnly(kva: number, feeder: ElementSetting, skMVA: number): { itf: number; guaranteed: boolean; t: number; tDamage: number; inTime: boolean } {
  const uk = UK[kva] ?? 6, itf = throughFaultA(kva, uk, skMVA);
  const guaranteed = itf >= START * feeder.pickupA, t = elementTime(feeder, itf) + BREAKER_S, tDamage = damageTime(itf, kva, uk);
  return { itf, guaranteed, t, tDamage, inTime: guaranteed && t <= tDamage };
}

// ── the fuse ────────────────────────────────────────────────────────────────────────────────────────────────────
/** Ratings offered in the lab (A). The largest is a lab assumption: the fuse holder's limit varies by maker. */
export const FUSE_RATINGS = [31.5, 40, 50, 63, 80, 100] as const;
export const FUSE_MAX = 100;
/** fuse-initiated opening of the switch (striker → LBS), upper end of the typical 30–100 ms (PR-11, snippet) */
export const STRIKER_OPEN_S = 0.1;
/** One illustrative back-up fuse family: Imin = 2·In, K = 2 s, I3 = 3·In, arcing 10 ms (research/21 D2.3 shape). */
export const fuse = (inA: number): MvFuse => ({ inA, iminMult: 2, kS: 2, i3Mult: 3, arcS: 0.01 });
/** Time to clear (s) at I: fuses alone above I3; between Imin and I3 the striker opens the switch; Infinity below Imin. */
export function fuseClear(inF: number, iA: number): number {
  const o = mvFuseOutcome(fuse(inF), iA);
  return o.kind === 'none' ? Infinity : o.kind === 'clears' ? o.tS : o.meltS + STRIKER_OPEN_S;
}
export const fuseMelt = (inF: number, iA: number) => mvMeltTime(fuse(inF), iA);

export interface FuseCheck { inrush: boolean; overload: boolean; protects: boolean; earth: boolean; tInrush: number; tThrough: number; tDamage: number }
/** The four lamps of screen 1 for a fuse of In_F on a transformer of `kva` (through-fault with the game's source). */
export function fuseCheck(kva: number, inF: number, skMVA: number, earthA: number): FuseCheck {
  const uk = UK[kva] ?? 6, itf = throughFaultA(kva, uk, skMVA);
  const tInrush = fuseMelt(inF, inrushA(kva)), tThrough = fuseClear(inF, itf), tDamage = damageTime(itf, kva, uk);
  return {
    inrush: tInrush > INRUSH_S,
    overload: !Number.isFinite(fuseMelt(inF, OVERLOAD * ratedA(kva))),
    protects: tThrough <= tDamage,
    earth: Number.isFinite(fuseClear(inF, earthA)),
    tInrush, tThrough, tDamage,
  };
}
/** Smallest rating that rides through inrush and overload (null: none up to FUSE_MAX). */
export function smallestFuse(kva: number, skMVA: number): number | null {
  for (const r of FUSE_RATINGS) { const c = fuseCheck(kva, r, skMVA, 0); if (c.inrush && c.overload) return r; }
  return null;
}

// ── the relay ───────────────────────────────────────────────────────────────────────────────────────────────────
export type TCurve = 'IEC_SI' | 'IEC_VI' | 'IEC_EI';
export interface TRelay { curve: TCurve; isA: number; tms: number; /** I>> (A), undefined = off */ i2A?: number }
export const relayElement = (r: TRelay): ElementSetting => ({ curve: r.curve, pickupA: r.isA, tms: r.tms, ...(r.i2A !== undefined ? { instA: r.i2A, instDelayS: 0 } : {}) });
/** relay operating time (s), as the curve gives it (the instantaneous stage counts as 0 s) */
export const relayTime = (r: TRelay, iA: number) => elementTime(relayElement(r), iA);
export const BREAKER_S = 0.06;
/** LV discrimination: the tee-off relay leaves the LV breaker this long (grading.ts LV_MIN_S) */
export const LV_MIN_S = 0.4;
/** high-set reach: I>> at least 1.3 × the LV fault (R17-03) */
export const HS_REACH = 1.3;
export const CTI_S = 0.3;
/** start guaranteed from 1.1 × the setting (IEC 60255-151 practice, PR-05): the same rule for the feeder and the earth element */
export const START = 1.1;

export interface RelayCheck { load: boolean; inrush: boolean; lv: boolean; damage: boolean; upstream: boolean; earth: boolean; tLv: number; tInrush: number; sweep: SweepResult; worstDamage: { iA: number; t: number; tDamage: number } }
/**
 * The six lamps of screen 2. Damage: relay + breaker below the withstand curve from max(2·In, 1.1·Is) to the LV
 * through-fault, and the relay must operate at that through-fault. Upstream: the feeder relay `feeder` must be slower by
 * CTI at every current up to `iMaxA` (the maximum MV fault at the RMU). Earth: start guaranteed, 1.1 × Ie> ≤ `earthA`
 * (review tprot-r1 I-1). The curves are flat above 20·Is (protection.ts M_CAP, a maker convention, chip TP.cap).
 */
export function relayCheck(kva: number, r: TRelay, feeder: ElementSetting, iMaxA: number, skMVA: number, ieA: number, earthA: number): RelayCheck {
  const uk = UK[kva] ?? 6, inA = ratedA(kva), itf = throughFaultA(kva, uk, skMVA);
  const tLv = relayTime(r, itf), tInrush = relayTime(r, inrushA(kva));
  // worst point = the largest (relay + breaker) − withstand; a relay that never operates counts as +∞
  let worst = { iA: itf, t: tLv + BREAKER_S, tDamage: damageTime(itf, kva, uk) };
  const lo = Math.max(DAMAGE_FROM * inA, 1.1 * r.isA);
  if (lo < itf) for (let k = 0; k <= 40; k++) {
    const iA = lo * pow(itf / lo, k / 40), t = relayTime(r, iA) + BREAKER_S, td = damageTime(iA, kva, uk);
    if (t - td > worst.t - worst.tDamage) worst = { iA, t, tDamage: td };
  }
  const damage = worst.t <= worst.tDamage;
  const sweep = marginSweep(relayElement(r), feeder, iMaxA, { ctiS: CTI_S });
  return {
    load: r.isA >= OVERLOAD * inA,
    inrush: tInrush > INRUSH_S,
    lv: Number.isFinite(tLv) && tLv >= LV_MIN_S && (r.i2A === undefined || r.i2A >= HS_REACH * itf),
    damage, upstream: sweep.ok, earth: START * ieA <= earthA, tLv, tInrush, sweep, worstDamage: worst,
  };
}

// ── the current transformer ─────────────────────────────────────────────────────────────────────────────────────
export const RATIOS = [50, 100, 200, 400] as const;
/** nameplate: 5P10, 2.5 VA at 1 A (illustrative; SEC's smart RMU asks 5P15 15 VA on a 300–600/1 CT, R15-03) */
export const ALF_N = 10;
export const VA_N = 2.5;
/** R_CT ∝ secondary turns, 5 mΩ per turn (illustrative) */
export const rct = (ratio: number) => 0.005 * ratio;
/** copper wire resistance at 75 °C, 4 mm², one way (phase fault) */
export const RHO20 = 0.0172, ALPHA_CU = 0.00393;
export const wireOhm = (lenM = 3, mm2 = 4, tC = 75) => (RHO20 * (1 + ALPHA_CU * (tC - 20)) * lenM) / mm2;
export const RELAY_VA = { numerical: 0.1, electromech: 3 } as const;
export const burdenOhm = (relayVA: number) => relayVA + wireOhm();
/** effective ALF with the real burden: ALF_n·(R_CT + R_n)/(R_CT + R_b) */
export const alfEff = (ratio: number, rbOhm: number) => (ALF_N * (rct(ratio) + VA_N)) / (rct(ratio) + rbOhm);
/** secondary limiting EMF (V, rms): ALF_n · I_sn · (R_CT + R_n) */
export const eAlf = (ratio: number) => ALF_N * 1 * (rct(ratio) + VA_N);
/** highest primary current the CT copies within its class with this burden (A) */
export const accurateA = (ratio: number, rbOhm: number) => alfEff(ratio, rbOhm) * ratio;
/** current the CT must copy correctly: the larger of 2·I>> and 20·I> (a common maker rule; each maker states its own) */
export const requiredA = (r: TRelay) => Math.max(r.i2A !== undefined ? 2 * r.i2A : 0, 20 * r.isA);
/** smallest secondary current that wakes a self-powered relay with one phase energised (illustrative) */
export const WAKE_A = 0.2;

export interface CtCheck { cont: boolean; acc: boolean; wake: boolean; alf: number; accA: number; reqA: number; wakeSec: number }
/** `earthA`: the earth-fault current the relay must wake on (on CT power, the fault current is its energy, not the setting) */
export function ctCheck(kva: number, ratio: number, relayVA: number, r: TRelay, earthA: number): CtCheck {
  const rb = burdenOhm(relayVA), accA = accurateA(ratio, rb), reqA = requiredA(r), wakeSec = earthA / ratio;
  return { cont: ratedA(kva) <= ratio, acc: accA >= reqA, wake: wakeSec >= START * WAKE_A - 1e-12 /* the earth element's 1.1 margin (review r2 n-6) */, alf: alfEff(ratio, rb), accA, reqA, wakeSec };
}

export interface SatPoint { deg: number; ideal: number; real: number }
export interface Saturation { pts: SatPoint[]; rmsIdeal: number; rmsReal: number; saturated: boolean }
/**
 * One cycle (after one settling cycle) of the secondary current for a symmetrical primary fault current `iPrimA` (rms).
 * Flux in volt-radians: dλ = R_loop·i·dθ; limit λ_sat = √2·E_ALF. While the core is not saturated the secondary
 * copies the primary; at the limit the secondary current is zero until the primary current reverses (sketch model:
 * no magnetising current below the limit, no DC offset, no remanence).
 */
export function saturation(iPrimA: number, ratio: number, rbOhm: number, stepDeg = 2): Saturation {
  const i = iPrimA / ratio, r = rct(ratio) + rbOhm, lim = Math.SQRT2 * eAlf(ratio), dth = (stepDeg * Math.PI) / 180;
  let lam = -Math.min(Math.SQRT2 * i * r, lim), sat = Math.SQRT2 * i * r >= lim, any = false;
  const pts: SatPoint[] = [];
  let s2i = 0, s2r = 0;
  const n = Math.round(360 / stepDeg);
  for (let k = 0; k < 2 * n; k++) {
    const deg = k * stepDeg, ip = Math.SQRT2 * i * sinCosDeg(deg)[0];
    let is: number;
    if (sat && ip * lam > 0) is = 0;
    else {
      sat = false; is = ip; lam += r * is * dth;
      if (Math.abs(lam) >= lim) { lam = lam > 0 ? lim : -lim; sat = true; }
    }
    if (k >= n) { pts.push({ deg: deg - 360, ideal: ip, real: is }); s2i += ip * ip; s2r += is * is; if (Math.abs(is - ip) > 1e-9) any = true; }
  }
  return { pts, rmsIdeal: Math.sqrt(s2i / n), rmsReal: Math.sqrt(s2r / n), saturated: any };
}
