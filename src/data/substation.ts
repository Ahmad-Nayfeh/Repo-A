/**
 * Source chips of the package-substation exhibit in «المعرض» (#/gallery/substation, D-080). Data only (no three.js).
 * Three public SEC documents, re-read 2026-12-10 (PDF text in the research scratch, see research/15 §1.2 and research/16 §D):
 * - SEC Distribution Planning Standard, March 2004 [KSA-02 = R15-06] §3.7.1(a), p. 47: the package unit substation
 *   "is the preferred type and commonly used substation in SEC … This consists of Ring Main Unit, distribution
 *   transformer and Low Voltage Distribution Board combined in a single unit": 500 / 1000 / 1500 kVA with 6/8, 8/12,
 *   8/16 secondary feeder outlets, 13.8/.23/.4 kV.
 * - SEC 56-SDMS-07C Rev.0 (10/2020) "Unit substations up to 36 kV" [R16-32]: transformer and LV distribution panel on a
 *   common skid, "The MV switchgear is not an integral part of the unit substation" (§1, §4.2.1.1: SEC installs the
 *   RMU at site); watershed top, galvanised steel ≥ 3 mm or Alu-zinc ≥ 2 mm, ventilation screened with double steel
 *   mesh (§4.2.1.2–3); maximum 1800 × 1500 × 2200 mm for 500 kVA, 13.8 kV (Table 2); RAL 7035 (§4.6.2); LV panel
 *   with a main circuit breaker and 300 A outgoing MCCBs at 150 mm centres, 8 / 12 / 14 distribution units, main
 *   breaker 800 / 1600 / 2500 A (data schedule); oil indicators and off-load tap knob reached from the LV compartment
 *   (§4.2.2.3); MV termination box IP-54 with an internal-arc escape at its bottom (§4.2.2.5–6).
 * - SEC 32-SDMS-01 Rev.03 (03/2022) non-extensible RMU [KSA-08 = R15-01]: "Two (2) ring switches for through feed and
 *   one (1) circuit breaker for tee-off" (§4.1.9); interlocks (§5.5 e): no "Opening cable termination box without the
 *   associated ring switch/tee off in the 'Earth' position"; lockable enclosure doors with a padlock hasp (§5.9.1).
 * The residential layout (SDCS-02-12 [R16-33] p. 2, drawing read as an image) puts the unit substation and the RMU on
 * separate foundations side by side; the model draws the DPS's single package unit.
 */
import type { Canon } from './constants';

const k = <T>(id: string, value: T, unit: string, src: string, status: Canon<T>['status'], ar: string, en: string): Canon<T> => ({ id, value, unit, src, status, chip: { ar, en } });

export const SUB = {
  dps: k('SUB.package_unit', { kva: [500, 1000, 1500], outlets: ['6/8', '8/12', '8/16'], kv: '13.8/.23/.4' }, 'RMU + transformer + LV distribution board in a single unit',
    'KSA-02 (DPS 2004 §3.7.1(a), p. 47; re-read 2026-12-10)', 'V', 'SEC DPS 2004 §3.7.1', 'SEC DPS 2004 §3.7.1'),
  unit: k('SUB.unit_substation', { maxMm500: [1800, 1500, 2200], ral: 7035, mainA: [800, 1600, 2500], outA: 300, outlets: [8, 12, 14], pitchMm: 150 },
    'transformer + LV panel on a common skid; RMU not integral (installed beside it by SEC)', 'R16-32 (SEC 56-SDMS-07C Rev.0, 10/2020: §1, §4.2, §4.3 Table 2, §4.6.2, data schedule; re-read 2026-12-10)', 'V',
    'SEC 56-SDMS-07C (2020)', 'SEC 56-SDMS-07C (2020)'),
  ring: k('SUB.open_ring', 'single loop between two grid stations, operated radially with a normally open point; an RMU at every substation', '', 'KSA-02 (DPS 2004 §2.2.3–2.2.5, §3.7.1(b), p. 47; research/15 §1.2)', 'V',
    'SEC DPS 2004 §2.2، §3.7.1', 'SEC DPS 2004 §2.2, §3.7.1'),
  rmu: k('SUB.rmu_3way', 'two ring switches for through feed and one circuit breaker for tee-off', '', 'KSA-08 (SEC 32-SDMS-01 Rev.03 §4.1.9; re-read 2026-12-10)', 'V',
    'SEC 32-SDMS-01 §4.1.9', 'SEC 32-SDMS-01 §4.1.9'),
  boxInterlock: k('SUB.cable_box_interlock', 'no opening of the cable termination box unless its switch is in Earth', '', 'KSA-08 (SEC 32-SDMS-01 Rev.03 §5.5 e; re-read 2026-12-10)', 'V',
    'SEC 32-SDMS-01 §5.5', 'SEC 32-SDMS-01 §5.5'),
  doorInterlock: k('SUB.door_interlock', 'outer MV door keyed to the RMU earthing switch', '', 'general practice on many designs; not found in the SEC documents read (they ask for lockable doors and a padlock hasp, 32-SDMS-01 §5.9.1)', 'A',
    'ممارسة شائعة في تصاميم كثيرة', 'common practice on many designs'),
  layout: k('SUB.layout', 'unit substation and RMU on separate foundations, side by side', '', 'R16-33 (SEC SDCS-02-12 Rev.0 p. 2, drawing read as an image)', 'V',
    'SEC SDCS-02-12 (2019)', 'SEC SDCS-02-12 (2019)'),
  lvCable: k('SUB.lv_route', '300 mm² Al XLPE from the substation to the distribution cabinet, then 185/70 mm² to customers', '', 'KSA-02 (DPS 2004 §3.5.1, p. 37; research/15 §1.2 item 5)', 'V',
    'SEC DPS 2004 §3.5', 'SEC DPS 2004 §3.5'),
  drawn: k('SUB.drawn', 'enclosure, compartment widths, transformer and LV board shapes', 'm', 'drawn for teaching (D-080); a package unit with its RMU is larger than the 1.8 m unit substation of 56-SDMS-07C', 'D',
    'تقريبي: مرسوم', 'approximate: drawn'),
} as const;
