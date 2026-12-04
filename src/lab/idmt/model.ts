import { shortCircuit } from '../../engine/shortcircuit';
import { CURVES, elementTime, type ElementSetting } from '../../engine/protection';
import { marginSweep } from '../../engine/coordination';
import { PROTECTION, SYSTEM, TRAFOS } from '../../data/params';
import { radial } from '../kit/grid';
import { PR } from '../../data/constants';

/**
 * Numbers for the IDMT lab on «شبكتك» (docs/labs/idmt.md §4). Everything is computed by the engine:
 * a grid-station source (game values) and one 3×300 Al cable of L km to the RMU, with the 1500 kVA Dyn11 behind it.
 */
const KV = SYSTEM.mvKV.value;


/** 3PH current at the RMU as the game computes it (c 1.0, operating-temperature R). */
export const gameFault = (km: number) => shortCircuit(radial(km), { bus: 'RMU' }, '3PH', { cFactor: 1.0, maxCase: false }).ikA;
/** IEC maximum through-fault at the RMU (c 1.1, R at 20 °C). */
export const maxFault = (km: number) => shortCircuit(radial(km), { bus: 'RMU' }, '3PH', { includeTransformers: true, maxCase: true, cQ: 1.1, c: 1.1 }).ikA;
/** LV-terminal 3PH fault behind the 1500 kVA, seen on the 13.8 kV side (max case, K_T). */
export const lvFaultMv = (km: number) => {
  const r = shortCircuit(radial(km), { bus: 'LV' }, '3PH', { includeTransformers: true, maxCase: true, cQ: 1.1, c: 1.05, applyKT: true });
  return r.ikA * (0.4 / KV);
};

export const F_GAME: ElementSetting = { curve: PROTECTION.phaseCurve.value, pickupA: PROTECTION.phasePickupA.value, tms: PROTECTION.phaseTms.value };
export const EARTH_GAME: ElementSetting = { curve: PROTECTION.earthCurve.value, pickupA: PROTECTION.earthPickupA.value, tms: PROTECTION.earthTms.value };
export const T_CB = PROTECTION.breakerOpenS.value;
export const CTI = PR.cti.value;
export const INT = TRAFOS.find((t) => t.id === 'T1500')!.sMVA * 1000 / (Math.sqrt(3) * KV);

/** Steps S1–S5 of §3 for one current. */
export function steps(s: ElementSetting, iA: number) {
  const M = iA / s.pickupA, Mc = Math.min(M, 20);
  const a = s.curve === 'DT' ? 0 : CURVES[s.curve].alpha;
  const den = Math.pow(Mc, a) - 1;
  const t = elementTime(s, iA);
  return { M, Mc, capped: M > 20, den, t, clear: t + T_CB };
}

/** Smallest TMS on a 0.025 grid for which the sweep passes (C5/C6/C7 answers). */
export function minTms(down: ElementSetting, up: Omit<ElementSetting, 'tms'>, iMax: number): number {
  for (let k = 2; k <= 40; k++) {
    const tms = k * 0.025;
    if (marginSweep(down, { ...up, tms }, iMax, { ctiS: CTI }).ok) return Math.round(tms * 1000) / 1000;
  }
  return NaN;
}
