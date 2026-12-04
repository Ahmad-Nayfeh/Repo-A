/**
 * Canonical values for the labs (research/27 §1). Each value carries its source IDs, status and the UI chip the
 * lab shows next to it (PLAN §3.2, §8 Labelling). Status: V verified, Vs verified-secondary, S snippet-only,
 * D derived, A assumption. Values with status S are never shown without the «غير مؤكَّد» marking.
 *
 * Values for the engine round, labs 1–2 (short circuit, protection) and the power lab are here; the other labs add
 * theirs in their own rounds.
 */
export type Status = 'V' | 'Vs' | 'S' | 'D' | 'A';
export interface Canon<T> { id: string; value: T; unit: string; src: string; status: Status; chip: { ar: string; en: string } }
const k = <T>(id: string, value: T, unit: string, src: string, status: Status, ar: string, en: string): Canon<T> => ({ id, value, unit, src, status, chip: { ar, en } });

export const SC = {
  cMaxMV: k('SC.c_max_MV', 1.10, '', 'FP-01, STD-04/05/06', 'V', 'IEC 60909-0', 'IEC 60909-0'),
  cMinMV: k('SC.c_min_MV', 1.00, '', 'FP-01, STD-04/05/06', 'V', 'IEC 60909-0', 'IEC 60909-0'),
  cMaxLV: k('SC.c_max_LV', 1.05, '', 'STD-04/05/06/07, STD-17 PC.5.1.3.3', 'Vs', 'IEC 60909-0، صف +6 % (تفاوت جهد SEC ±5 %)', 'IEC 60909-0, +6 % row (SEC ±5 %)'),
  cMinLV: k('SC.c_min_LV', 0.95, '', 'STD-04/05/06/07, STD-17 PC.5.1.3.3', 'Vs', 'IEC 60909-0، صف +6 %', 'IEC 60909-0, +6 % row'),
  cLV10: k('SC.c_LV_alt', [1.10, 0.90] as const, '', 'STD-04/05/06', 'Vs', 'أنظمة ±10 %: IEC 60909-0:2016/2026', '±10 % systems: IEC 60909-0:2016/2026'),
  rxQ: k('SC.RQ_XQ', 0.1, '', 'FP-01', 'V', 'IEC 60909-0', 'IEC 60909-0'),
  fcMethodC: k('SC.kappa_C_fc', 24, 'Hz', 'FP-01, STD-08, FP-02', 'V', 'IEC 60909-0 (الطريقة C)', 'IEC 60909-0 (method C)'),
  alphaMin: k('SC.alpha_min', 0.004, '1/K', 'N-13, FP-02', 'Vs', 'IEC 60909-0', 'IEC 60909-0'),
  thetaE: k('SC.theta_e', 90, '°C', 'N-13', 'A', 'افتراض (حرارة تشغيل XLPE)', 'assumption (XLPE operating temperature)'),
  skMinFactorLab: k('SC.Sk_min', 0.8, '×S″k,max', 'N-13 (SC-07)', 'A', 'افتراض المختبر', 'lab assumption'),
  designLevel13k8: k('SC.design_13k8', 20, 'kA', 'STD-17 Table 12', 'V', 'كود التوزيع السعودي 2026', 'SEC Distribution Code 2026'),
  rmuRating: k('SC.rmu_rating', 21, 'kA (1 s)', 'KSA-08', 'V', 'مواصفة SEC للـ RMU', 'SEC RMU specification'),
  lvConnLevel: k('SC.lv_conn_30kA', 30, 'kA', 'STD-17 Table 12', 'V', 'كود التوزيع 2026 — عند نقطة توصيل المشترك', 'Distribution Code 2026 — at the customer connection point'),
  urLV: k('TR.Ur_LV', 0.4, 'kV', 'research/29 B-01', 'S', 'عناوين مواصفات SEC (400/230 V)', 'SEC specification titles (400/230 V)'),
} as const;

export const PR = {
  start: k('PR.start', 1.1, '×Is', 'PR-05', 'Vs', 'تشغيل مضمون من 1.1·Is (اصطلاح المصنّعين)', 'operation guaranteed from 1.1·Is (vendor convention)'),
  mCap: k('PR.M_cap', 20, '×Is', 'PR-05', 'Vs', 'اصطلاح المصنّعين — ليس في معادلة IEC', 'vendor convention — not in the IEC formula'),
  cti: k('PR.CTI', 0.30, 's', 'PR-22, PR-23', 'Vs', 'قيمة نموذجية', 'typical value'),
  ctiRange: k('PR.CTI_range', [0.2, 0.4] as const, 's', 'PR-22, PR-23', 'Vs', 'قيمة نموذجية', 'typical value'),
  inrushMult: k('FU.MV_select', 12, '×In,T for 0.1 s', 'PR-08', 'Vs', 'قاعدة اختيار الفيوز', 'fuse selection rule'),
  harm2: k('PR.harm2', [15, 20] as const, '%', 'PR-27/28', 'S', 'غير مؤكَّد — قيمة نموذجية', 'unverified — typical setting'),
  mvFuse: k('FU.MV_model', 'K/((I/Imin)²−1)', '', 'research/21 D2.3', 'A', 'منحنى توضيحي عام — ليس منحنى منتج', 'illustrative generic fuse – not a product curve'),
  ggGates: k('FU.gG_gates', 'IEC 60269-1 Table III', 'A', 'STD-21, STD-22', 'V', 'IEC 60269-1 (نص 1986، دون تغيير حسب Mersen 2012)', 'IEC 60269-1 gates (1986 text, unchanged per Mersen 2012)'),
} as const;

/** Power factor and compensation (research/27 §1.6; the `power` lab, docs/labs/power.md §0). */
export const PF = {
  req: k('PF.req', 0.95, 'lagging, 15-min average', 'STD-17 PC.5.2.5 (Distribution Code June 2026, p. 44; re-read 2026-12-04)', 'V',
    'كود التوزيع السعودي (يونيو 2026) PC.5.2.5', 'Saudi Distribution Code (June 2026) PC.5.2.5'),
  dps2004: k('PF.DPS2004', 0.85, 'lagging, never leading', 'AC-10 §1.7 (= KSA-02)', 'V', 'معيار تخطيط التوزيع SEC 2004 (تاريخي)', 'SEC DPS 2004 (historic)'),
  gridCode: k('PF.GridCode', [0.85, 0.9, 0.95] as const, 'lagging, steps from 21-10-1433 H', 'K2-01 2.5.6', 'V', 'كود الشبكة السعودي 2021', 'Saudi Grid Code 2021'),
  gameLoad: k('PF.game_load', 0.85, 'lagging', 'KSA-02 (DPS voltage-drop basis)', 'V', 'أساس تخطيط (DPS 2004)، ليس قاعدة المشترك', 'planning basis (DPS 2004), not the customer rule'),
  lvR: k('CAB.R_4x300Al', 0.130, 'Ω/km at 60 Hz', 'AC-10 (SEC DPS 2004), research/20 E6.1', 'V', 'SEC DPS 2004', 'SEC DPS 2004'),
  discharge: k('PF.cap_discharge', 75, 'V within 3 min', 'AC-06 citing IEC 60831-1', 'Vs', 'IEC 60831-1 (عبر دليل ABB)', 'IEC 60831-1 (via ABB handbook)'),
} as const;
