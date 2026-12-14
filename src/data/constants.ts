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
  lvConnLevel: k('SC.lv_conn_30kA', 30, 'kA', 'STD-17 Table 12', 'V', 'كود التوزيع 2026 - عند نقطة توصيل المشترك', 'Distribution Code 2026 - at the customer connection point'),
  urLV: k('TR.Ur_LV', 0.4, 'kV', 'research/29 B-01', 'S', 'عناوين مواصفات SEC (400/230 V)', 'SEC specification titles (400/230 V)'),
  // the sc lab's three network inputs (params.ts SOURCE carries the values the game uses; D-099, review r2 m-5)
  skStation: k('SC.Sk_station', 450, 'MVA at the 13.8 kV busbar', 'KSA-31 (snippet), KSA-02 (params.ts SOURCE.skMVA)', 'D',
    'مشتق: محوّلا 67 MVA بممانعة 29.5 %', 'derived: two 67 MVA units at 29.5 % impedance'),
  rxSource: k('SC.RX_source', 0.07, '', 'no public value for this network (params.ts SOURCE.rx)', 'A', 'افتراض المختبر', 'lab assumption'),
  ner: k('SC.I_NER', 1000, 'A', 'E-03 published range 100-2000 A (params.ts SOURCE.nerCurrentA)', 'A', 'افتراض ضمن مدى منشور 100-2000 A', 'assumed within a published range 100-2000 A'),
} as const;

export const PR = {
  start: k('PR.start', 1.1, '×Is', 'PR-05', 'Vs', 'تشغيل مضمون من 1.1·Is (اصطلاح المصنّعين)', 'operation guaranteed from 1.1·Is (vendor convention)'),
  mCap: k('PR.M_cap', 20, '×Is', 'PR-05', 'Vs', 'اصطلاح المصنّعين - ليس في معادلة IEC', 'vendor convention - not in the IEC formula'),
  cti: k('PR.CTI', 0.30, 's', 'PR-22, PR-23', 'Vs', 'قيمة نموذجية', 'typical value'),
  ctiRange: k('PR.CTI_range', [0.2, 0.4] as const, 's', 'PR-22, PR-23', 'Vs', 'قيمة نموذجية', 'typical value'),
  inrushMult: k('FU.MV_select', 12, '×In,T for 0.1 s', 'PR-08', 'Vs', 'قاعدة اختيار الفيوز', 'fuse selection rule'),
  harm2: k('PR.harm2', [15, 20] as const, '%', 'PR-27/28', 'S', 'غير مؤكَّد - قيمة نموذجية', 'unverified - typical setting'),
  mvFuse: k('FU.MV_model', 'K/((I/Imin)²−1)', '', 'research/21 D2.3', 'A', 'منحنى توضيحي عام - ليس منحنى منتج', 'illustrative generic fuse - not a product curve'),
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

/**
 * Distribution transformer (research/27 §1.4 TR.*, research/12; the `tx` lab, docs/labs/tx.md §0). SEC 51-SDMS-04
 * Rev.02 (T12-01) re-read from the public SEC PDF on 2026-12-04. The kVA, uk and loss values themselves are `TRAFOS`
 * in params.ts (used by the game); these entries carry their source and chip.
 */
export const TR = {
  ur: k('TR.Ur', [13.8, 0.4] as const, 'kV', 'T12-01 §11 items 2.6-2.7, §5.2.6 (default link 400/230 V; re-read 2026-12-04)', 'V',
    'SEC 51-SDMS-04 (2019)', 'SEC 51-SDMS-04 (2019)'),
  uk: k('TR.uk', [5, 6, 6] as const, '% (500 / 1000 / 1500 kVA)', 'T12-01 §5.2.8 (T12-h; re-read 2026-12-04)', 'V',
    'SEC 51-SDMS-04 §5.2.8', 'SEC 51-SDMS-04 §5.2.8'),
  losses: k('TR.P0_Pk_max', [[0.75, 4.7], [1.1, 9.0], [1.7, 14.0]] as const, 'kW, maxima at 400 V (500 / 1000 / 1500 kVA)', 'T12-01 §5.2.2 Table 3 (T12-c; re-read 2026-12-04)', 'V',
    'حدّ SEC الأقصى (51-SDMS-04 الجدول 3)', 'SEC maximum (51-SDMS-04 Table 3)'),
  taps: k('TR.taps', [5, 2.5, 0, -2.5, -5] as const, '% of rated HV voltage, positions 1…5, off-load, HV side', 'T12-01 §5.2.6 Table 5 (T12-f; all five positions re-read 2026-12-04)', 'V',
    'SEC 51-SDMS-04 الجدول 5', 'SEC 51-SDMS-04 Table 5'),
  vector: k('TR.vector', 'Dyn11', '', 'T12-01 §5.2.7 (T12-g); research/20 C4.6', 'V', 'SEC 51-SDMS-04 §5.2.7', 'SEC 51-SDMS-04 §5.2.7'),
  derived: k('TR.ur_ux', 'ur = Pk/Sr, ux = √(uk² − ur²)', '%', 'derived from T12-c, T12-h', 'D', 'مشتق', 'derived'),
  band: k('V.band_LV', 0.05, '± of nominal', 'STD-17 PC.5.1.3.3 (Distribution Code June 2026)', 'V', 'كود التوزيع السعودي PC.5.1.3.3', 'Saudi Distribution Code PC.5.1.3.3'),
  parallel: k('TR.parallel', 'same clock number, same ratio, similar uk', '', 'AC-04 (IS 2026-8 = IEC 60076-8:1997) clause 6, eq. 56-59; re-read 2026-12-04', 'V',
    'IEC 60076-8 البند 6', 'IEC 60076-8 clause 6'),
} as const;

/**
 * Reliability indices and FLISR (the `rel` lab, docs/labs/rel.md §0; research/07 §1–§2). SEC's absolute SAIDI/SAIFI are
 * not public (research/X1 X-U3); only press reports of the 2024 changes exist, so they carry status S.
 */
export const RL = {
  ieee: k('RL.ieee_5min', 5, 'min (sustained > 5 min; momentary up to 5 min)', 'OP-01 slide 3 (LBNL summary of IEEE 1366); OP-04', 'Vs',
    'IEEE 1366 (عبر LBNL 2018)', 'IEEE 1366 (via LBNL 2018)'),
  ofgem: k('RL.ofgem_3min', 3, 'min', 'OP-02 §2.7, §2.27; OP-03 §2.3', 'V', 'Ofgem RIIO-ED2 (المملكة المتحدة)', 'Ofgem RIIO-ED2 (UK)'),
  flisr: k('RL.flisr_times', [1, 5] as const, 'min (automatic < 1; operator-validated ≥ 5)', 'OP-04 (DOE SGIG FLISR, 266 operations)', 'V',
    'وزارة الطاقة الأمريكية 2014', 'US DOE 2014'),
  epb: k('RL.epb', [[112, 61.8], [1.42, 0.69]] as const, 'SAIDI min, SAIFI (2010 → 2015)', 'OP-01 (EPB Chattanooga)', 'V',
    'LBNL 2018 (EPB، الولايات المتحدة)', 'LBNL 2018 (EPB, USA)'),
  secTrend: k('RL.sec_2024', [-17, -19] as const, '% change of SAIDI, SAIFI in 2024 (annual report; the results deck gives −13 / −14)', 'research/09 K2-13, K2-12; OP-27 (review REL m-6)', 'S',
    'تقرير SEC السنوي 2024؛ عرض النتائج يختلف', 'SEC 2024 annual report; the results deck differs'),
  secAuto: k('RL.sec_automation', 36.4, '% distribution automation, end 2024', 'KSA-13 (SEC FY2024 earnings release; re-read 2026-12-04)', 'V',
    'SEC، نتائج 2024', 'SEC FY2024 results'),
  restore: k('RL.dcode_restore', 'as soon as practicable', '', 'STD-17 PC.5.2.14 (Distribution Code June 2026, p. 48; read 2026-12-04)', 'V',
    'كود التوزيع السعودي PC.5.2.14', 'Saudi Distribution Code PC.5.2.14'),
  ring: k('RL.lab_ring', 'illustrative', '', 'lab assumption (game layout, district.ts)', 'A', 'قيم توضيحية', 'illustrative values'),
  times: k('RL.step_times', 'illustrative', 'min', 'game OPERATIONS (crew, FPI read, manual op) and lab assumptions', 'A', 'أزمنة افتراضية', 'assumed times'),
  rating: k('RL.rating_3x300', 300, 'A', 'KSA-02 (3×300 Al, 35 °C ground)', 'V', 'SEC DPS 2004', 'SEC DPS 2004'),
  ens: k('RL.ens', 'ENS = Σ P·t', 'kWh', 'derived (energy = average load × time); not an IEEE 1366 index', 'D', 'مشتق', 'derived'),
} as const;

/**
 * Transformer loading under summer heat and EV charging (the `load` lab, docs/labs/load.md §0). Thermal model:
 * IEC 60076-7:2005 read through IS 2026 (Part 7):2009 [TH-02] (research/05 §1); SEC rating basis T12-01 (research/12).
 * Riyadh July normals read on 2026-12-04: NOAA 1991–2020 table (as reproduced on the Riyadh Wikipedia page, station
 * "Riyadh Old", WMO 40438) and the JMA ClimatView normals list for station 40438 (monthly mean only).
 */
export const LD = {
  secRise: k('LD.sec_rise', [45, 98, 35] as const, 'K top-oil rise, °C hot-spot, °C design ambient', 'T12-01 §5.2.1, §5.2.9 Table 6 (research/12 T12-b, T12-i)', 'V',
    'SEC 51-SDMS-04 §5.2.9', 'SEC 51-SDMS-04 §5.2.9'),
  grad: k('LD.grad', 18, 'K (hot-spot to top-oil at rated load = 98 − 35 − 45)', 'derived from T12-b, T12-i (research/12 "Derived for the engine")', 'D', 'مشتق', 'derived'),
  onan: k('LD.iec_onan', 'x 0.8, y 1.6, τo 180 min, τw 4 min, k11 1, k21 1, k22 2', '', 'TH-02 Table 5 (IEC 60076-7:2005, distribution ONAN; research/05 §1.4)', 'V',
    'IEC 60076-7:2005 الجدول 5', 'IEC 60076-7:2005 Table 5'),
  ageing: k('LD.ageing', 'V = 2^((θh − 98)/6)', '', 'TH-02 §6 eq. (2), Table 2 (non-thermally-upgraded paper)', 'V',
    'IEC 60076-7:2005 المعادلة 2', 'IEC 60076-7:2005 eq. 2'),
  limits: k('LD.limits', [120, 140] as const, '°C hot-spot (normal cyclic; long-time emergency, gas bubbles above 140)', 'TH-02 Table 4, §7.2.1 (research/05 §1.3)', 'V',
    'IEC 60076-7:2005 الجدول 4', 'IEC 60076-7:2005 Table 4'),
  kiosk: k('LD.kiosk', 7.5, 'K extra top-oil rise (500 kVA, one unit in a kiosk: Table 6 value 15 K divided by 2, eq. 11)', 'TH-02 §8.3 Table 6, eq. (11) (research/05 §1.4)', 'V',
    'IEC 60076-7:2005 الجدول 6', 'IEC 60076-7:2005 Table 6'),
  riyadh: k('LD.riyadh_july', [29.4, 43.4, 36.9] as const, '°C July mean daily min, mean daily max (NOAA 1991-2020), monthly mean (JMA)', 'NOAA 1991-2020 normals via the Riyadh Wikipedia climate table (station Riyadh Old); JMA ClimatView normals, station 40438; both read 2026-12-04', 'Vs',
    'NOAA 1991-2020، الرياض، يوليو (قُرئ 2026-12-04)', 'NOAA 1991-2020, Riyadh, July (read 2026-12-04)'),
  dayShape: k('LD.day_shape', 'half-cosine, min 05:00, max 15:00', '', 'lab assumption (shape of the daily cycle)', 'A', 'شكل اليوم افتراضي', 'assumed daily shape'),
  loadShape: k('LD.load_shape', 'game LOAD_SHAPE_SUMMER, PF 0.85', '', 'params.ts LOAD_SHAPE_SUMMER: peak timing KSA-22, KSA-37; shape [A]', 'A',
    'شكل الحمل الصيفي في اللعبة (افتراضي، توقيت الذروة من KSA-22)', 'the game\'s summer load shape (assumed; peak timing from KSA-22)'),
  ev: k('LD.ev_kw', [7.4, 11] as const, 'kW (230 V × 32 A single-phase; √3 × 400 V × 16 A three-phase)', 'derived from the 230/400 V supply (research/01) and common 32 A / 16 A home charger ratings', 'D',
    'مشتق: 230 V × 32 A و √3 × 400 V × 16 A', 'derived: 230 V × 32 A and √3 × 400 V × 16 A'),
  evDay: k('LD.ev_day', '10 kWh per car per day; arrivals 18:00-21:00; managed starts 23:00-05:00; PF 1', '', 'lab assumption (research/X1 X-U7: no Saudi residential EV profile found)', 'A',
    'افتراض المختبر (لا توجد بيانات سعودية منشورة)', 'lab assumption (no published Saudi data)'),
} as const;

/**
 * Rooftop PV on LV feeders (the `pv` lab, docs/labs/pv.md §0, PV-E01…E28). Every SEC v3.2 and SERA 2026 value carries
 * a dated chip (spec §8): SEC's PV standard is the 2020 issue (open question X-U2: still current under SERA 2026?), the
 * SERA regulation was published in Umm Al-Qura on 13 Nov 2026. Sources opened on 2026-12-04. The old ECRA 15 % / 3 %
 * rule is history only. PVGIS profiles are frozen as fetched (a later PVGIS release may differ).
 */
const SEC32 = 'KSA-01 = SEC Technical Standards for the Connection of small-scale solar PV systems, v3.2 (DNV GL, 3 Mar 2020); re-read 2026-12-04';
export const PV = {
  secStd: k('PV.sec_v32', 'v3.2 (2020)', '', `${SEC32}, §1, §4 (PV-E01)`, 'V', 'معايير SEC لربط الأنظمة الشمسية v3.2 (2020)', 'SEC PV connection standard v3.2 (2020)'),
  immunity: k('PV.op_range', [0.9, 1.1] as const, 'pu of nominal voltage, continuous operation (inverter immunity, not the supply band)', `${SEC32}, §6.5 Tables 1-2 (PV-E02)`, 'V',
    'SEC v3.2 §6.5 (2020)', 'SEC v3.2 §6.5 (2020)'),
  band: k('PV.band', [380, 420] as const, 'V (±5 % of 400 V) at any customer connection point', `${SEC32}, §6.9.7.1 Table 3 (PV-E03)`, 'V',
    'SEC v3.2 §6.9.7.1 (2020)', 'SEC v3.2 §6.9.7.1 (2020)'),
  qCap: k('PV.q_capability', 0.95, 'cos φ at P = 1 pu, absorbing or producing (generator convention in SEC fn. 4)', `${SEC32}, §6.8.1 and fn. 4 (PV-E05)`, 'V',
    'SEC v3.2 §6.8.1 (2020)', 'SEC v3.2 §6.8.1 (2020)'),
  modes: k('PV.q_modes', 'fixed Q, fixed cos φ, cos φ(P), Q(V); defaults Q = 0, cos φ = 1', '', `${SEC32}, §6.8.2, §6.8.2.1 (PV-E06)`, 'V',
    'SEC v3.2 §6.8.2 (2020)', 'SEC v3.2 §6.8.2 (2020)'),
  qv: k('PV.qv_default', { v1: 0.9, v2: 0.95, v3: 1.05, v4: 1.1, qMax: 0.33 }, 'pu of Vnom; Qmax per unit of Pnom ("e.g. 0.33"), linear between the points', `${SEC32}, §6.8.2.3 (PV-E08)`, 'V',
    'SEC v3.2 §6.8.2.3 (2020)', 'SEC v3.2 §6.8.2.3 (2020)'),
  curtail: k('PV.curtail', 'power reduction at rising voltage allowed', '', `${SEC32}, §6.8.3 (PV-E09)`, 'V', 'SEC v3.2 §6.8.3 (2020)', 'SEC v3.2 §6.8.3 (2020)'),
  reconnect: k('PV.reconnect', { s: 300, v: [0.95, 1.05], f: [59.5, 60.05] }, 's at least, within the voltage (pu) and frequency (Hz) window', `${SEC32}, §6.9.1, §6.9.3 (PV-E10)`, 'V',
    'SEC v3.2 §6.9.3 (2020)', 'SEC v3.2 §6.9.3 (2020)'),
  interface: k('PV.interface', '27< 90 % 0.4 s; 27<< 40 % 0.3 s; 59> 110 % 3 s; 59>> 120 % 0.2 s; 81>> 62.5 Hz 0.1 s; 81< 57.5 Hz 1800 s; 81<< 57 Hz 30 s', '', `${SEC32}, §6.9.4, Annex B Table 4 (PV-E11)`, 'V',
    'SEC v3.2 الملحق B (2020)', 'SEC v3.2 Annex B (2020)'),
  lom: k('PV.lom', 2, 's to cease energising after an island forms; all PV off before the MV reclose', `${SEC32}, §6.9.4 (PV-E12)`, 'V', 'SEC v3.2 §6.9.4 (2020)', 'SEC v3.2 §6.9.4 (2020)'),
  faultI: k('PV.fault_current', 1.2, '× rated current (SEC wording: "of the PV panel")', `${SEC32}, §6.4 (PV-E13)`, 'V', 'نصّ SEC v3.2 §6.4 (2020)', 'SEC v3.2 §6.4 wording (2020)'),
  imbalance: k('PV.imbalance', 16, 'A maximum phase imbalance (3.52 kW at 220 V) for ≤ 11 kW single/two-phase units', `${SEC32}, §6.9.7.2 (PV-E14)`, 'V', 'SEC v3.2 §6.9.7 (2020)', 'SEC v3.2 §6.9.7 (2020)'),
  ecra: k('PV.ecra_old', [15, 3] as const, '% of the feeding transformer rating; % of last year\'s peak load (ECRA V02/19; replaced 13 Nov 2026)', 'SEC Guidelines for consumers, consultants and contractors v3 (2021), §7.2.4, §7.2.6 (PV-E15); framework replaced by PV-E16', 'V',
    'إرشادات SEC v3 (قاعدة سابقة)', 'SEC guidelines v3 (former rule)'),
  sera: k('PV.sera_2026', 'السعة الاستيعابية: السعة القصوى المجمّعة للتيار المتردد من مصادر الطاقة التي يمكن ربطها بجزء من الشبكة الكهربائية دون تجاوز الحدود الفنية', '',
    'SERA Board Decision 9/68/2026, Renewable Energy for Self-Consumption Regulation, Umm Al-Qura 13 Nov 2026 (uqn.gov.sa 4002392, 4002394), Art. 1/2, 5/1/10, 6/1/4, 7/5, 8/3 (PV-E16, PV-E17); read 2026-12-04 via a fetch summary quoting the Arabic', 'V',
    'لائحة SERA للاستهلاك الذاتي، م 1/2 (أم القرى 13 نوفمبر 2026)', 'SERA self-consumption regulation, Art. 1/2 (Umm Al-Qura, 13 Nov 2026)'),
  categories: k('PV.sera_categories', '1-11 kW; > 11-50 kW; > 50 kW-2 MW; > 2-50 MW; capacity ≤ contracted load', '', 'SERA 2026 regulation Art. 6/1/4, 7/5 (PV-E17)', 'V',
    'لائحة SERA 2026، م 6 و 7 (13 نوفمبر 2026)', 'SERA 2026 regulation, Art. 6 and 7 (13 Nov 2026)'),
  pvgis: k('PV.pvgis', {
    mar: [0, 0, 0, 0, 0, 0, 0.88, 100.48, 329.57, 593.23, 796.85, 950.08, 1003.42, 959.71, 853.75, 635.19, 398.63, 146.34, 0, 0, 0, 0, 0, 0],
    jun: [0, 0, 0, 0, 0, 0, 45.8, 228.03, 452.31, 662.92, 826.98, 937.22, 965.92, 929.52, 810.27, 636.16, 421.02, 200.08, 36.67, 0, 0, 0, 0, 0],
    dec: [0, 0, 0, 0, 0, 0, 0, 76.11, 315.16, 546.21, 743.08, 857.13, 895.04, 834.22, 696.94, 469.35, 204.91, 0.17, 0, 0, 0, 0, 0, 0],
  }, 'W/m², hourly average G(i) on a 25° plane, azimuth 7°, local time UTC+3',
  'JRC PVGIS 5.3 DRcalc, PVGIS-SARAH3 2005-2023, 24.713 N 46.675 E (PV-E20); fetched 2026-12-04 (frozen)', 'V',
  'PVGIS 5.3 · الرياض (جُلب 2026-12-04)', 'PVGIS 5.3 · Riyadh (fetched 2026-12-04)'),
  yield: k('PV.pvgis_yield', [2248.2, 2416.93, 1777.24, 1646.14] as const, 'kWh/m²·a horizontal, kWh/m²·a at 25°/7°, kWh/kWp·a at 25°/7°, kWh/kWp·a horizontal (14 % loss)', 'JRC PVGIS 5.3 PVcalc, Riyadh (PV-E19); fetched 2026-12-04', 'V',
    'PVGIS 5.3 · الرياض (جُلب 2026-12-04)', 'PVGIS 5.3 · Riyadh (fetched 2026-12-04)'),
  iec61727: k('PV.iec61727', 10, 'kVA or less (scope of the specific recommendations)', 'IEC 61727:2004 Ed. 2.0 preview (scope, contents only) (PV-E21)', 'V', 'IEC 61727 (النطاق)', 'IEC 61727 (scope)'),
  ieee: k('PV.ieee1547_b', { v1: 0.92, v2: 0.98, v3: 1.02, v4: 1.08, qMax: 0.44 }, 'pu; Qmax per unit of S rated (Category B default volt-var)', 'A. Huque (EPRI), IEEE 1547-2018 slides, Sandia PV Systems Symposium, 2 May 2018 (PV-E22)', 'Vs',
    'IEEE 1547-2018 (عبر EPRI 2018)', 'IEEE 1547-2018 (via EPRI 2018)'),
  ieeeIsland: k('PV.ieee1547_island', 2, 's to trip after an unintentional island (default)', 'Maryland PSC MSDS, 19 Oct 2022 (PV-E23)', 'Vs', 'IEEE 1547-2018 (عبر Maryland PSC)', 'IEEE 1547-2018 (via Maryland PSC)'),
  lit: k('PV.dg_protection', 'blinding, failure to auto-reclose, islanding, loss of mains, sympathetic (false) tripping', '', 'Ogden & Yang, Aston University (PV-E24)', 'Vs', 'مفهوم عام (أدبيات)', 'general concept (literature)'),
  // Lab cable data not held elsewhere in src/data (R is PF.lvR): X and the rating of 4×300 Al XLPE.
  lvX: k('CAB.X_4x300Al', 0.100, 'Ω/km at 60 Hz', 'AC-10 (SEC DPS 2004 Table 1.9), research/27 CAB', 'V', 'SEC DPS 2004', 'SEC DPS 2004'),
  lvAmp: k('CAB.I_4x300Al_LV', 310, 'A', 'AC-10 (SEC DPS 2004 Table 1.5)', 'V', 'SEC DPS 2004 الجدول 1.5', 'SEC DPS 2004 Table 1.5'),
  // Assumptions (spec §9), each labelled in the app.
  load: k('PV.load_profile', [180, 160, 150, 145, 145, 150, 170, 180, 170, 160, 155, 155, 160, 165, 170, 180, 200, 240, 290, 320, 330, 320, 290, 230], 'kW, hours 0-23 (a March day under the 500 kVA unit)',
    'lab assumption (PV-E26; research/X1 X-U7: no sourced Saudi residential profile)', 'A', 'ملف حمل افتراضي للتمرين', 'assumed load profile for the exercise'),
  derate: k('PV.derate', 0.7353, 'AC output per kWp per kW/m²: PVGIS yield ÷ in-plane irradiation at 25°/7° = 1777.24 / 2416.93 = 0.73533, rounded to 4 digits (PVGIS total loss −26.47 %: temperature and low irradiance −11.49 %, angle −2.43 %, spectrum −0.99 %, then the 14 % system loss); one yearly factor, used at every hour', 'lab assumption (PV-E27) derived from PV-E19 (review PV-I2: 0.86 was only the 14 % system loss)', 'A', 'تقريب: عامل سنوي 0.735 من PVGIS، وظهرًا أقل قليلًا', 'approximation: yearly factor 0.735 from PVGIS, somewhat lower at noon'),
  stiff: k('PV.stiff_mv', 13.8, 'kV held at the transformer (no MV impedance), tap 3 → 400 V at no load', 'lab assumption (spec §9; the sc lab covers source impedance)', 'A',
    'افتراض: جهد متوسط ثابت 13.8 kV', 'assumption: MV held at 13.8 kV'),
  r90: k('PV.r_90', 90, '°C conductor temperature of the cable R (a cooler midday conductor gives a slightly smaller rise)', 'lab assumption (spec §9; DPS R is the 90 °C AC value)', 'A',
    'افتراض: R عند 90 °C', 'assumption: R at 90 °C'),
  lumped: k('PV.lumped', 'all customers at the feeder end', '', 'lab assumption (spec §9; spreading the houses evenly roughly halves the end rise)', 'A',
    'افتراض: البيوت مجمّعة في آخر المغذّي', 'assumption: houses lumped at the feeder end'),
  bus410: k('PV.bus_410', 410.256, 'V no-load busbar on tap 4 (400/0.975); SEC practice not found (spec §13 Q5)', 'lab assumption (tx lab tap table T12-01)', 'A',
    'افتراض: 410 V (الوضع 4)', 'assumption: 410 V (tap 4)'),
  model: k('PV.model', 'computed', '', 'derived: src/engine/pv.ts, cross-checked in validation/check_pv.py (PV-E28)', 'D', 'ناتج النموذج', 'model result'),
} as const;

/**
 * Earthing lab (docs/labs/earth.md §0, EA-E01…EA-E26). SEC and Distribution Code texts read with pdftotext on
 * 2026-12-04, OSHA on 2026-12-05. No tolerable voltage, body current or probability is stored here (spec §0, O-1);
 * the only limits are SEC's earth-resistance design targets (EA-E04).
 */
const SDCS1 = 'SEC SDCS-03 Part I Rev.01 (12 Sep 2007), read 2026-12-04';
const SDCS2 = 'SEC SDCS-03 Part II Rev.03 (Oct 2023), read 2026-12-04';
const SDCS3 = 'SEC SDCS-03 Part III Rev.01 (14 May 2008), read 2026-12-04';
const DCODE = 'The Saudi Arabian Distribution Code, June 2026 (SERA-approved), read 2026-12-04';
export const EA = {
  objectives: k('EA.objectives', 'safe return of fault current; limit touch, step and transferred potentials', '', `${SDCS1} §1.2-1.3; ${SDCS2} §1.2-1.3 (EA-E01)`, 'V',
    'SEC SDCS-03 §1.2 (2007، 2023)', 'SEC SDCS-03 §1.2 (2007, 2023)'),
  neutral: k('EA.mv_neutral', 'solidly or thru low resistance; DYn11 LV neutral connected with MV grounding', '', `${SDCS1} §1.4.1; ${SDCS2} §1.4.1 (EA-E02)`, 'V',
    'SEC SDCS-03 §1.4.1 (2007)', 'SEC SDCS-03 §1.4.1 (2007)'),
  code: k('EA.dcode_earthing', 'directly earthed or earthed through an impedance', '', `${DCODE}, PC.5.2.1.2, PC.6.3.7.3 (EA-E03)`, 'V',
    'كود التوزيع السعودي PC.5.2.1 (2026)', 'Saudi Distribution Code PC.5.2.1 (2026)'),
  limits: k('EA.r_limits', { substation: 5, lvPanel: 10 }, 'Ω recommended earth-resistance limits (design targets, not shock criteria)', `${DCODE}, PC.5.2.1.2 Table 11; ${SDCS1} §3 (EA-E04)`, 'V',
    'كود التوزيع السعودي الجدول 11 (2026)', 'Saudi Distribution Code Table 11 (2026)'),
  ner: k('EA.ner_spec', 'ohmic value and initial fault current blank in the public schedule', '', 'SEC 57-SDMS-01 Rev.00 (Apr 2017), re-downloaded 2026-12-04 (EA-E05)', 'V',
    'SEC 57-SDMS-01 (2017)', 'SEC 57-SDMS-01 (2017)'),
  nerGame: k('EA.ner_game', 1000, 'A NER limit of the game (assumption in 100-2000 A)', 'src/data/params.ts nerCurrentA; D-006 (EA-E06)', 'A',
    'افتراض اللعبة: NER 1000 A', 'game assumption: NER 1000 A'),
  sc: k('EA.sc_model', 'engine', 'SLG currents from src/engine/shortcircuit.ts, earth element from src/engine/protection.ts', 'sc lab §4B, idmt W-10 (EA-E07)', 'D',
    'ناتج النموذج (مختبر القصر)', 'model result (short-circuit lab)'),
  rod: k('EA.sec_rod', { dMm: 16, lM: 2.4, minSpacingM: 4, minRods: 4 }, 'copper-weld rod; ≥ 4 rods per MV installation; spacing ≥ 4 m', `${SDCS1} §1.5.1, §1.5.2, §3 (EA-E08)`, 'V',
    'SEC SDCS-03 §1.5 (2007)', 'SEC SDCS-03 §1.5 (2007)'),
  table1: k('EA.sec_table1', {
    one: [[10, 3.54], [30, 10.62], [50, 17.7], [100, 35.38], [300, 106.2], [500, 177], [1000, 354]] as const,
    at100: [[1, 35.38], [2, 20.52], [3, 15.2], [4, 12.03], [8, 7.43], [12, 5.31]] as const,
  }, 'Ω, 2.4 m × 16 mm rods at 4 m spacing; the 1.2 m table (misprint) is not used', `${SDCS3} Tables 1-2 (EA-E09)`, 'V',
    'SEC SDCS-03 الجزء 3 الجدول 1 (2008)', 'SEC SDCS-03 Part III Table 1 (2008)'),
  spacing: k('EA.spacing', 40, '% more resistance for two rods 1 m apart than 4 m apart; moisture matters up to about 20 %', `${SDCS3} §1.3.1-1.3.2 (EA-E10)`, 'V',
    'SEC SDCS-03 الجزء 3 §1.3 (2008)', 'SEC SDCS-03 Part III §1.3 (2008)'),
  lrm: k('EA.lrm', 100, 'Ω·m: up to it add rods, above it use low resistivity materials (LRM)', `${SDCS3} §3, §4.1 (EA-E11)`, 'V',
    'SEC SDCS-03 الجزء 3 §3 (2008)', 'SEC SDCS-03 Part III §3 (2008)'),
  soil: k('EA.soil', { drySand: 1000, dampSand: 100, wetSaline: 10 }, 'Ω·m exercise values inside SEC\'s tabulated 10-1000 Ω·m; no Saudi measurement read', 'lab assumption (EA-E13, open question Q-4)', 'A',
    'قيمة افتراضية للتمرين', 'exercise value'),
  ieee80: k('EA.ieee80', 'method', 'IEEE Std 80-2000 as presented by an IEEE committee tutorial (2011); the standard itself not read', 'D. L. Garrett, IEEE Standard 80-2000, IEEE Substations Committee tutorial, 19 May 2011, read 2026-12-04 (EA-E14)', 'Vs',
    'IEEE 80 (عرض لجنة IEEE، 2011)', 'IEEE 80 (IEEE committee tutorial, 2011)'),
  iec60479: k('EA.iec60479', 'method', 'zones AC-1…AC-4, curves c1/c2/c3, heart-current factor', 'TU Graz thesis (Weingartsberger, June 2021) ch. 3; ABB QT3 [FP-03], read 2026-12-04 (EA-E15)', 'Vs',
    'IEC 60479-1 (ملخص منشور، 2021)', 'IEC 60479-1 (published summary, 2021)'),
  en50522: k('EA.en50522', 'method', 'U_Tp from curve c2 and 50 % body impedance, iterative; table values not read', 'TU Graz thesis (2021) ch. 4; ELEK article, read 2026-12-04 (EA-E16)', 'Vs',
    'EN 50522 (ملخص منشور، 2021)', 'EN 50522 (published summary, 2021)'),
  osha: k('EA.osha', 'test for absence of voltage; ground end first; ground end removed last', '', 'US OSHA 29 CFR 1910.269(n)(3), (n)(5), (n)(6), read 2026-12-05 (EA-E18), a US rule quoted as one public example', 'V',
    'OSHA 1910.269(n) (مثال منشور، 2026)', 'OSHA 1910.269(n) (published example, 2026)'),
  codeSafety: k('EA.dcode_safety', 'earthing points agreed and identified; isolation kept until all earthing removed', '', `${DCODE}, OC.10.4 item 7, OC Appendix E (EA-E19)`, 'V',
    'كود التوزيع السعودي OC.10 (2026)', 'Saudi Distribution Code OC.10 (2026)'),
  mat: k('EA.ground_mat', 'ground mat under the switch operating handle to establish an equipotential zone', '', `${SDCS2} §4.4 (EA-E21)`, 'V',
    'SEC SDCS-03 الجزء 2 §4.4 (2023)', 'SEC SDCS-03 Part II §4.4 (2023)'),
  dwight: k('EA.dwight', 'R = ρ/(2πL)·(ln(4L/a) − 1), a = radius', 'Ω', 'Dwight (1936), IEEE Std 142 textbook form; not re-read this session (EA-E23, open question Q-3)', 'S',
    'صيغة Dwight (مرجع منشور؛ تُراجع)', 'Dwight formula (published; to be re-read)'),
  hemi: k('EA.hemisphere', 'R = ρ/(2πr₀); V(r) = ρI/(2πr)', '', 'textbook field theory, current spreading in a uniform half-space (EA-E24)', 'D',
    'نموذج تعليمي: نصف كرة', 'teaching model: hemisphere'),
  share: k('EA.share', 1, 'share of 3I₀ entering the local electrode; opening value 100 % is an upper bound', 'lab assumption (EA-E25, open question Q-5)', 'A',
    'قيمة افتراضية للتمرين (حصة الأرض)', 'exercise value (earth share)'),
  model: k('EA.model', 'computed', '', 'derived: src/engine/earth.ts, cross-checked in validation/check_earth.py (EA-E26)', 'D', 'ناتج النموذج', 'model result'),
} as const;

/**
 * Transformer protection built up (the `tprot` lab, docs/labs/tprot.md §0; D-083). Every number the lab draws is
 * computed by src/engine/tprot.ts; these entries carry its sources. The owner's guide «RMU Protection Built Up» was used
 * as a worked example of the method only: each claim taken from it is re-sourced here or marked as an assumption.
 */
export const TP = {
  inrush: k('TP.inrush', 12, '×In,T for 0.1 s (selection point); 8-12×FLC at 0.1 s empirical', 'PR-08 (fuse selection assumptions); PR-23 / R17-04 slide 73', 'Vs',
    'قاعدة اختيار المصهر (ABB)؛ 8-12 مرة تجريبيًا (IEEE)', 'fuse selection rule (ABB); 8-12× empirical (IEEE)'),
  inrushShape: k('TP.inrush_shape', 0.1, 's envelope time constant of the drawn pulses', 'lab assumption: shape only', 'A',
    'شكل توضيحي', 'illustrative shape'),
  withstand: k('TP.withstand', 2, 's at the maximum through-fault (20× In at 500 kVA, 17× at 1000/1500 kVA)', 'T12-01 §5.2.11 Table 7 (research/12 T12-j); IEC 60076-5 thermal ability (PF-36)', 'V',
    'SEC 51-SDMS-04 الجدول 7 (تحمّل 2 s)', 'SEC 51-SDMS-04 Table 7 (2 s withstand)'),
  damageShape: k('TP.damage_shape', 'I²t constant below the maximum through-fault, drawn from 2·In', '', 'lab assumption (equal heating; the shape of the IEEE C57.109 frequent-fault curve, standard not read)', 'A',
    'افتراض: I²t ثابت تحت التيار الأقصى', 'assumption: constant I²t below the maximum'),
  uk2000: k('TP.uk_2000', 6, '% minimum for 1251-2500 kVA', 'IEC 60076-5 Table 1 (PF-36)', 'V', 'IEC 60076-5 الجدول 1', 'IEC 60076-5 Table 1'),
  fuseMax: k('TP.fuse_max', 100, 'A largest fuse in the lab', 'lab assumption; one maker limits its RMU fuse-switch to 1600 kVA (research/15 R15-19), another to 2000 kVA (R15-20)', 'A',
    'افتراض المختبر؛ الحدّ يختلف بين المصنّعين', 'lab assumption; the limit differs between makers'),
  striker: k('TP.striker', 'a striker opens all three poles of the switch', '', 'IEC 62271-105 (PR-09; research/15 R15-10)', 'V', 'IEC 62271-105', 'IEC 62271-105'),
  strikerTime: k('TP.striker_s', 0.1, 's fuse-initiated opening of the switch (upper end of 30-100 ms)', 'PR-11 (snippet)', 'S', 'قيمة نموذجية', 'typical value'),
  backup: k('TP.backup', 'no clearing between Imin and I3 ≈ 3·In; the striker hands over to the switch', '', 'PR-08, PR-09, PR-10', 'Vs', 'ABB / IEC 62271-105', 'ABB / IEC 62271-105'),
  vendorCb: k('TP.vendor_cb', 'circuit breaker with relay recommended for larger transformers, low overcurrents and earth faults', '', 'research/15 R15-19 (ABB) and R15-20 (Schneider), read', 'Vs',
    'توصيات مصنّعين منشورة', 'published maker guidance'),
  pickup: k('TP.pickup', 1.5, '×In,T minimum phase setting', 'the game\'s grading rule (src/engine/grading.ts T_OVERLOAD); makers set from about 1.1-1.3·In (research/17 R17-01)', 'A',
    'قاعدة وضع التنسيق في اللعبة', 'the game\'s grading rule'),
  lvWindow: k('TP.lv_window', 0.4, 's left to the LV breaker at the LV through-fault', 'the game\'s grading rule (grading.ts LV_MIN_S); LV short-time stages 0.2-0.4 s (research/17 R17-01)', 'A',
    'قاعدة وضع التنسيق في اللعبة', 'the game\'s grading rule'),
  hsReach: k('TP.hs_reach', 1.3, '× the LV fault level for I>>', 'research/17 R17-03 (GE P64x)', 'Vs', 'دليل مصنّع (GE)', 'maker guide (GE)'),
  secRelay: k('TP.sec_relay', '50/51 + 50N/51N, self-powered from its CTs, quicker than upstream, selective with LV', '', 'SEC 32-SDMS-04 §4.5.2, App. 1.6, 2.1 (research/15 R15-02)', 'V',
    'SEC 32-SDMS-04', 'SEC 32-SDMS-04'),
  secSmart: k('TP.sec_smart', 'dual-powered relay; bushing-mounted CTs 300-600/1 5P15 15 VA; trip by striker and by coil', '', 'SEC 32-SDMS-13 Rev.00 §4.5.1-4.5.9 (research/15 R15-03)', 'V',
    'SEC 32-SDMS-13', 'SEC 32-SDMS-13'),
  alf: k('TP.alf', 'ALF_eff = ALF·(R_CT + R_n)/(R_CT + R_b)', '', 'PR-12 (ABB REU615 CT requirements, IEC 60044-1 / 61869-2 P class)', 'Vs', 'IEC 61869-2 (عبر دليل ABB)', 'IEC 61869-2 (via ABB manual)'),
  ctIllus: k('TP.ct_illus', '5P10, 2.5 VA; R_CT 5 mΩ per turn; relay 0.1 VA (numerical) or 3 VA (electromechanical); 3 m of 4 mm² Cu', '', 'lab assumption (illustrative CT; a real check uses the routine test report)', 'A',
    'قيم توضيحية', 'illustrative values'),
  reqRule: k('TP.req_rule', 'max(2·I>>, 20·I>)', '', 'lab assumption: a common maker rule; each relay maker states its own (PR-12)', 'A', 'قاعدة شائعة؛ لكل مصنّع قاعدته', 'common rule; each maker has its own'),
  wake: k('TP.wake', 0.2, 'A secondary, one phase energised', 'lab assumption (makers state their own minimum, research/03 §self-powered, PR-13)', 'A', 'قيمة توضيحية', 'illustrative value'),
  sat: k('TP.sat_model', 'flux limit √2·E_ALF; no magnetising current below it; no DC offset', '', 'lab sketch model', 'A', 'نموذج تخطيطي', 'sketch model'),
  cap: k('TP.cap', 20, '×Is: IDMT curve held flat above (definite minimum time)', 'protection.ts M_CAP; research/27 PR.M_cap (PR-05: vendor convention, not in the IEC 60255-151 formula)', 'A',
    'افتراض: المنحنى ثابت فوق 20 ضعف الضبط (اصطلاح مصنّعين)', 'assumption: curve flat above 20× the setting (maker convention)'),
  earthEx: k('TP.earth_ex', 20, 'A earth fault through a resistance (example)', 'lab assumption', 'A', 'مثال افتراضي', 'example value'),
} as const;

/**
 * Interlocking (the `ilock` lab, docs/labs/ilock.md §0; D-094). The lab's logic is src/engine/interlock.ts; these
 * entries carry its sources. Public sources only (research/sources/03-pr.md PR-32…PR-38, 07-op.md OP-43…OP-45).
 */
export const IL = {
  mandatory: k('IL.mandatory', 'disconnector only with the CB open; CB only with the disconnector in a definite position; interlock-controlled compartment only dead and earthed; padlock provisions', '',
    'OP-45 (IS/IEC 62271-200:2003 cl. 5.11, 5.102.3, 6.102.2, read 2026-12-13; same file as research/15 R15-09)', 'V', 'IEC 62271-200:2003 §5.11', 'IEC 62271-200:2003 §5.11'),
  sec: k('IL.sec', 'no direct ON↔Earth; cable box only when earthed; no switching ON with the cover open', '', 'KSA-08 (SEC 32-SDMS-01 Rev.03 §5.5; research/15 R15-01)', 'V', 'SEC 32-SDMS-01 §5.5', 'SEC 32-SDMS-01 §5.5'),
  aux: k('IL.aux', 'non-mechanical interlocks: no improper situation on lack of auxiliary supply; emergency manual means identified, with procedures', '',
    'OP-45 (IS/IEC 62271-200:2003 cl. 5.11, last paragraph)', 'V', 'IEC 62271-200:2003: فقد التغذية المساعدة', 'IEC 62271-200:2003: loss of auxiliary supply'),
  keyNote: k('IL.key_note', 'a key is freed only when its device is in the safe state and trapped while the next one is unsafe; key exchange for several points of entry', '',
    'OP-43 (Castell transformer interlocking application note CSI-EI-TI-EN-001-E, read 2026-12-13); OP-15 (snippet)', 'Vs', 'مثال مصنّع منشور', 'a maker\'s published example'),
  keyLocks: k('IL.key_locks', 'key L in the LV breaker lock; the earthing lock takes L and frees S; the door opens with S', '', 'lab assumption (one public key-transfer pattern; real schemes differ by site)', 'A',
    'افتراض المختبر: أقفال المفاتيح', 'lab assumption: the key locks'),
  prove: k('IL.prove', 'prove dead with a tested detector before earthing and at the point of work, whatever interlocks are fitted; VPIS is an indication, not proof', '',
    'OP-08 §10.5 (SSEN operational safety manual); OP-13 (EN 50110-1 five rules, secondary)', 'V', 'قواعد السلامة: التحقّق من غياب الجهد', 'safety rules: proving dead'),
  override: k('IL.override', 'interlocks shall not be overridden; overrides by a separate approved procedure', '', 'OP-08 §10.2 (SSEN operational safety manual)', 'V', 'دليل سلامة تشغيلي منشور', 'a published operational safety manual'),
  smart: k('IL.smart', 'smart RMU: low SF6 blocks closing, red zone blocks all electrical operation; Local blocks remote commands', '', 'SEC 32-SDMS-13 §4.1.6, §4.4.2, §4.6.11 (research/15 R15-03)', 'V', 'SEC 32-SDMS-13', 'SEC 32-SDMS-13'),
  blocking: k('IL.blocking', 'reverse interlocking: the incomer trips with a short delay unless a feeder that picks up blocks it; the incomer\'s time-graded stage stays as backup', '',
    'PR-33 (Siemens 7SK80 manual, reverse interlocking); PR-34 (SEL fast bus tripping paper, read 2026-12-13)', 'Vs', 'أدلة مصنّعين وورقة تقنية', 'maker manuals and a technical paper'),
  race: k('IL.race', 'the short delay must exceed the block arrival (start, output contact, channel, input recognition) plus a margin; blocking leans to dependability, permissive to security', '',
    'PR-35 (Pond, Lu, Mack: DCB timer components, read 2026-12-13); PR-32 (ABB REX 521 manual: blocking time components)', 'Vs', 'ورقة تقنية ودليل مصنّع', 'a technical paper and a maker manual'),
  lossOfBlock: k('IL.loss_of_block', 'a lost block signal makes the bus relay trip on its fast element; revert to backup on missing data, monitor the channel', '', 'PR-34 (SEL fast bus tripping paper, §B Limitations and application guidelines)', 'Vs',
    'ورقة تقنية منشورة', 'a published technical paper'),
  times: k('IL.times', 'start 40 ms, output 5 ms, auxiliary relay 10 ms, input 10 ms, margin 20 ms, CB 60 ms, graded incomer 500 ms', '', 'lab assumption, shaped on PR-32 (start 40 ms, input 10 ms, margin 20 ms; about 100 ms minimum operate time)', 'A',
    'قيم توضيحية', 'illustrative values'),
  lan: k('IL.lan', 4, 'ms for a block message on the station network', 'lab assumption (illustrative)', 'A', 'قيمة توضيحية', 'illustrative value'),
  intertrip: k('IL.intertrip', 'intertripping trips the remote breaker when the protection that sees the fault cannot', '', 'PR-37 (NPAG, snippet)', 'S', 'دليل حماية منشور', 'a published protection guide'),
  reclose: k('IL.reclose', 'auto-reclose not applied on cables: cable faults are permanent', '', 'PR-19, PR-20 (snippet); PR-18 (OH faults mostly momentary)', 'S', 'أوراق تقنية', 'technical papers'),
  sync: k('IL.sync', 'synchronism check: live line and live bus, voltage difference, slip, phase angle, held for a time', '', 'PR-38 (ABB REC650 manual, snippet)', 'S', 'دليل مصنّع', 'maker manual'),
  deadBus: k('IL.dead_bus', 'a relay cannot tell a failed VT supply from a true dead bus', '', 'PR-36 (Calero, Danninger, Manson, SEL / IEEE PCIC 2023, read 2026-12-13)', 'V', 'ورقة IEEE منشورة', 'a published IEEE paper'),
} as const;
