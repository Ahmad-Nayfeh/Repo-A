/**
 * MV cable data for the `cable` lab (docs/labs/cable.md §0). Ampacity is **given data from tables**, never computed
 * from IEC 60287 (research/REPORT §8 keeps that out): a base table is always paired with the correction factors of the
 * same document (research/20 §C6.3, research/27 C-09).
 *
 * Two public documents, both re-read on 2026-12-04:
 * - Saudi Cable Company, Medium Voltage Cables Catalogue (PDF 2026/06) [AS2-13, research/11 §6]: 3-core XLPE Al,
 *   unarmoured, in ground, printed p. 155 (IEC 60287 basis: 90 °C conductor, ground 30 °C, 0.8 m, 1.2 K·m/W); factors
 *   printed pp. 79–81; Al AC resistance at 90 °C p. 151 (column 8.5/15 kV); 3-core star reactance at 60 Hz p. 157;
 *   short-circuit formulas p. 82 (IEC 60949: Al conductor 0.0937·S kA for 1 s, 90 → 250 °C).
 * - SEC Distribution Planning Standard, March 2004 [KSA-02 = AC-10]: Table 1.5 direct-buried ratings at 35 °C ground,
 *   2.0 K·m/W, 1.0 m, 0.30 m circuit spacing, daily loss-load factor 0.8 (IEC 287:1982); Tables 1.6–1.8 factors;
 *   Table 1.3 voltage-drop allocation (primary feeders 1.5 %).
 *
 * Data only: the engine (src/engine/cable.ts) does the arithmetic. No employer or customer-internal data.
 */
import type { Canon } from './constants';

/** Sections (mm², aluminium, 3-core) the lab offers: the SCC depth table covers "up to 300 mm²". */
export const SECTIONS = [70, 95, 120, 150, 185, 240, 300] as const;
export type Section = (typeof SECTIONS)[number];

/** A factor table: tabulated points only (the lab never interpolates or extrapolates). */
export type Steps = readonly (readonly [number, number])[];

export const SCC = {
  /** p. 155: current-carrying capacity in ground, unarmoured, A (basis 30 °C, 0.8 m, 1.2 K·m/W) */
  amps: { 70: 171, 95: 203, 120: 232, 150: 260, 185: 294, 240: 340, 300: 384 } as Record<Section, number>,
  /** p. 151: maximum AC resistance at 90 °C, Ω/km (8.5/15 kV column) */
  rAc90: { 70: 0.568, 95: 0.41, 120: 0.324, 150: 0.264, 185: 0.209, 240: 0.158, 300: 0.126 } as Record<Section, number>,
  /** p. 157: star reactance at 60 Hz, 3-core XLPE, Ω/km (8.5/15 kV column) */
  x60: { 70: 0.12, 95: 0.12, 120: 0.11, 150: 0.11, 185: 0.11, 240: 0.1, 300: 0.1 } as Record<Section, number>,
  /** p. 79: ground temperature, °C → factor (XLPE) */
  ground: [[20, 1.09], [25, 1.04], [30, 1.0], [35, 0.95], [40, 0.9], [45, 0.85], [50, 0.8]] as Steps,
  /** p. 79: depth of burial to the cable centre, m → factor, up to 300 mm², direct buried */
  depth: [[0.8, 1], [1.0, 0.98], [1.25, 0.96], [1.5, 0.95], [1.75, 0.94], [2.0, 0.92], [2.5, 0.91], [3.0, 0.9]] as Steps,
  /** p. 80: soil thermal resistivity, K·m/W → factor, multicore direct buried; rows 25–150 mm² and 185–400 mm² */
  soilSmall: [[0.8, 1.14], [0.9, 1.1], [1.0, 1.07], [1.2, 1.0], [1.5, 0.93], [2.0, 0.84], [2.5, 0.76]] as Steps,
  soilLarge: [[0.8, 1.16], [0.9, 1.11], [1.0, 1.07], [1.2, 1.0], [1.5, 0.92], [2.0, 0.82], [2.5, 0.74]] as Steps,
  /** p. 81: multicore cables in flat formation, direct buried; spacing between cable centres (0 = touching) */
  spacings: [0, 0.15, 0.3, 0.45, 0.6] as const,
  group: { 2: [0.8, 0.84, 0.88, 0.9, 0.92], 3: [0.7, 0.74, 0.79, 0.83, 0.86], 4: [0.64, 0.69, 0.75, 0.79, 0.83], 5: [0.58, 0.65, 0.72, 0.77, 0.8], 6: [0.56, 0.62, 0.7, 0.75, 0.79] } as Record<number, readonly number[]>,
  /** p. 82: aluminium conductor, kA for 1 s per mm² (IEC 60949, 90 → 250 °C) */
  alKA1sPerMm2: 0.0937,
};

/** SEC DPS 2004: the game's cable and its correction factors (Tables 1.5–1.9). */
export const DPS = {
  /** Table 1.5, 13.8 kV 3 × 300 mm² Al, direct buried, A */
  amps300Al: 300,
  depth: [[0.8, 1.02], [1.0, 1.0], [1.5, 0.96], [2.0, 0.92], [2.5, 0.9], [3.0, 0.87]] as Steps,
  soil: [[1.2, 1.14], [1.5, 1.08], [2.0, 1.0], [2.5, 0.92], [3.0, 0.86]] as Steps,
  ground: [[30, 1.04], [35, 1.0], [40, 0.95]] as Steps,
  /** Table 1.3: primary feeder (13.8 kV) voltage-drop allocation, % */
  vdPrimaryPct: 1.5,
};

/** IEC 60949 constants for the adiabatic k (via TH-11; the SCC p. 82 figure is the cross-check). */
export const ADIABATIC = { al: { K: 148, beta: 228 }, cu: { K: 226, beta: 234.5 }, xlpe: { thetaI: 90, thetaF: 250 } } as const;

const k = <T>(id: string, value: T, unit: string, src: string, status: Canon<T>['status'], ar: string, en: string): Canon<T> => ({ id, value, unit, src, status, chip: { ar, en } });

/** Source chips (status V verified, D derived, A assumption), shown next to each value in the lab. */
export const CB = {
  scc: k('CAB.SCC_Al3', SCC.amps, 'A in ground; 30 °C, 0.8 m, 1.2 K·m/W', 'AS2-13 (SCC MV catalogue p. 155; re-read 2026-12-04)', 'V',
    'كتالوج الكابلات السعودية ص 155', 'Saudi Cable MV catalogue p. 155'),
  sccF: k('CAB.SCC_factors', 'ground, depth, soil, grouping', '', 'AS2-13 (SCC MV catalogue pp. 79–81; re-read 2026-12-04)', 'V',
    'كتالوج الكابلات السعودية ص 79–81', 'Saudi Cable MV catalogue pp. 79–81'),
  sccZ: k('CAB.SCC_RX', 'R AC 90 °C, X 60 Hz', 'Ω/km', 'AS2-13 (SCC MV catalogue pp. 151, 157; re-read 2026-12-04)', 'V',
    'كتالوج الكابلات السعودية ص 151 و 157', 'Saudi Cable MV catalogue pp. 151, 157'),
  dps: k('CAB.SEC_Iz', 300, 'A, 3×300 Al, 35 °C, 2.0 K·m/W, 1.0 m, 0.30 m spacing, LF 0.8', 'KSA-02 Table 1.5 (DPS 2004; re-read 2026-12-04)', 'V',
    'SEC DPS 2004 الجدول 1.5', 'SEC DPS 2004 Table 1.5'),
  dpsF: k('CAB.SEC_factors', 'depth, soil, ground', '', 'KSA-02 Tables 1.6–1.8 (DPS 2004; re-read 2026-12-04)', 'V',
    'SEC DPS 2004 الجداول 1.6–1.8', 'SEC DPS 2004 Tables 1.6–1.8'),
  dpsZ: k('CAB.SEC_RX', 'R 0.130, X 0.108', 'Ω/km', 'KSA-02 Table 1.9 (R at 90 °C, column header misprinted; research/27 C-10)', 'V',
    'SEC DPS 2004 الجدول 1.9', 'SEC DPS 2004 Table 1.9'),
  game40: k('CAB.Iz_40C_game', 278, 'A at 40 °C ground (params.ts ampacity40C); 285 A by DPS Table 1.8 is the alternative', 'research/27 C-09, PLAN §11 (owner pick U13 pending)', 'D',
    'قيمة اللعبة الحالية (مشتقة؛ اختيار المالك معلّق)', 'the game\'s current value (derived; owner pick pending)'),
  vd: k('CAB.VD_primary', 1.5, '% (13.8 kV primary feeder allocation)', 'KSA-02 Table 1.3 (DPS 2004 §1.10.1; a 2004 planning guideline, current status unknown)', 'V',
    'إرشاد تخطيط SEC DPS 2004 الجدول 1.3', 'SEC DPS 2004 planning guideline, Table 1.3'),
  band: k('V.band_MV', 0.05, '± of nominal at all points', 'STD-17 PC.5.1.3.3 (Distribution Code June 2026)', 'V',
    'كود التوزيع السعودي PC.5.1.3.3', 'Saudi Distribution Code PC.5.1.3.3'),
  k949: k('CAB.k_adiab', 'K 148, β 228 (Al); θ 90 → 250 °C', 'A·√s/mm²', 'TH-11 (IEC 60949 constants); AS2-13 p. 82 (0.0937·S kA, 1 s) as the check', 'D',
    'مشتق من ثوابت IEC 60949', 'derived from IEC 60949 constants'),
  screen: k('CAB.screen', 7.0, 'kA for 1 s', 'D3-19 (borrowed datasheet value for 3×240/50)', 'A',
    'قيمة مستعارة من كتالوج كابل 240/50 (اللعبة)', 'borrowed datasheet value for a 240/50 cable (game)'),
  sccScreen: k('CAB.SCC_screen', 3.7, 'kA for 1 s: 0.148 × 25 mm² (the catalogue 300/25 cable, copper screen 80 → 250 °C)', 'AS2-13 pp. 82, 155 (re-read 2026-12-04); review CABLE m-3', 'D',
    'مشتق من كتالوج الكابلات السعودية ص 82 و 155', 'derived from Saudi Cable MV catalogue pp. 82, 155'),
  relay: k('CAB.relay', 'IEC SI, Is 400 A, TMS 0.1, breaker 0.06 s', '', 'params.ts PROTECTION (game relay; curve PR-01, settings assumed)', 'A',
    'إعداد مرحّل اللعبة', 'the game relay setting'),
  design: k('SC.design_13k8', 20, 'kA', 'STD-17 Table 12', 'V', 'كود التوزيع السعودي 2026', 'SEC Distribution Code 2026'),
} as const;

/**
 * Construction of the game's cable as the 3D gallery draws it (#/gallery/cable, D-079): Saudi Cable MV catalogue
 * [AS2-13], 8.7/15 kV three-core aluminium cable with copper wire screen, unarmoured, PVC sheath, printed p. 119 (the
 * 300/25 row; construction text p. 118), re-read 2026-12-10. `approx` values are not printed and are derived (the
 * conductor screen fills the gap between the printed conductor and over-insulation diameters) or drawn plausibly.
 */
export const SCC_300 = {
  /** printed: nominal conductor diameter, compacted circular Al, IEC 60228 class 2, mm */
  conductorD: 20.5,
  /** printed: nominal XLPE thickness and diameter over insulation, mm */
  xlpe: 4.5, overInsD: 31.4,
  /** printed: semiconductive insulation screen ("SC layer"), approx, mm */
  insScreen: 0.6,
  /** printed: copper wire screen cross-section per core, mm² (p. 155 lists the cable as 300/25; p. 154 lists the single-core cable as 300/25 too) */
  screenMm2: 25,
  /** printed: PVC (ST2, red) outer sheath, nominal, mm; overall diameter, approx, mm */
  sheath: 3.6, overallD: 80,
  /** not printed (derived): conductor screen = (31.4 − 20.5 − 2 × 4.5) / 2 */
  condScreenApprox: (31.4 - 20.5 - 2 * 4.5) / 2,
  /** not printed (drawn): screen wire diameter (50 wires × 0.8 mm ≈ 25 mm²) and binder tape thickness, mm */
  wireDApprox: 0.8, wiresApprox: 50, binderApprox: 0.3,
} as const;

/** Source chips of the 3D cable gallery. */
export const CB3D = {
  dims: k('CAB.SCC_dims', SCC_300, 'mm (8.7/15 kV 3C Al, Cu wire screen, unarmoured, PVC)', 'AS2-13 pp. 118–119 (SCC MV catalogue; re-read 2026-12-10; review CABLE3D-I1)', 'V',
    'كتالوج الكابلات السعودية ص 118–119', 'Saudi Cable MV catalogue pp. 118–119'),
  approx: k('CAB.dims_approx', 'conductor screen, wire count, binder thickness and position', 'mm', 'derived from AS2-13 p. 119 or drawn (D-079)', 'D',
    'تقريبي: مشتق أو مرسوم', 'approximate: derived or drawn'),
  screenEarth: k('CAB.screen_earthed', 'cable screen/armour grounded at all terminations', '', 'SEC SDCS-03 Part I §1.4.1 (2007), read 2026-12-04 (EA-E02)', 'V',
    'SEC SDCS-03 §1.4.1 (2007)', 'SEC SDCS-03 §1.4.1 (2007)'),
} as const;
