/**
 * SLD review cases (D-027). Defects come from research/17 §4 (M1–M18); each defect carries the rule, its source,
 * the consequence played later in the network, and a label (V verified rule · S snippet/vendor · A assumption).
 * Cases are hand-built teaching drawings, not utility designs.
 */
export type UnitKind = 'LBS' | 'CB' | 'FS';
export interface Unit {
  id: string; kind: UnitKind; role: 'ring' | 'tx' | 'incomer' | 'outgoing';
  relay?: { ct: boolean; trip: boolean };   // relay drawn on this unit (with CT / trip path?)
  earth?: 'E0' | 'E1' | 'E2';               // earthing-switch class drawn
  efi?: boolean;                            // fault indicator drawn on this cable
  vt?: 'feeder' | 'bus';                    // metering VT position
}
export interface Setting { id: string; label: { ar: string; en: string }; value: string; ok: boolean }
export interface SldCase {
  id: string; level: 1 | 2 | 3;
  owner: 'sec' | 'customer';
  title: { ar: string; en: string };
  brief: { ar: string; en: string };
  units: Unit[];
  txKVA: number;
  settings?: Setting[];
  defects: { target: string; defect: DefectId }[]; // target = unit id or setting id
}
export type DefectId = 'relayOnLbs' | 'relayNoCt' | 'fuseTeeOffSec' | 'fuseOverLimit' | 'cbNotMiddle' | 'vtBusSide' | 'noEfi' | 'efiRight' | 'earthE0' | 'incomerNoProt' | 'pickupBelowIn' | 'highsetBelowLv' | 'highsetBelowInrush';

export const DEFECTS: Record<DefectId, { rule: { ar: string; en: string }; consequence: { ar: string; en: string }; src: string; label: 'V' | 'S' | 'A'; codex: string }> = {
  relayOnLbs: { src: 'IEV 441-14-10; R15-02 §4.5', label: 'V', codex: 'lbs',
    rule: { ar: 'مرحّل الحماية مرسوم على مفتاح فصل تحت الحمل (LBS). الـLBS لا يقطع تيار القصر، فلا شيء في هذا المسار يستطيع فصل العطل.', en: 'A protection relay is drawn on a load-break switch. An LBS cannot break short-circuit current, so nothing in that path can clear the fault.' },
    consequence: { ar: 'عطل بعد هذه الوحدة لا يُزال محليًا؛ يفصل قاطع المغذّي في محطة التحويل وتنقطع الكهرباء عن نصف الحلقة.', en: 'A fault beyond this unit is not cleared locally; the grid-station feeder breaker trips and half the ring goes dark.' } },
  relayNoCt: { src: 'R15-02 App. 2.8; R15-03 §4.5.9', label: 'V', codex: 'relay',
    rule: { ar: 'مرحّل بلا محوّلات تيار أو بلا مسار فصل (ملف فصل). المرحّل والـCT ومسار الفصل حزمة واحدة.', en: 'A relay with no CTs or no trip path (trip coil). Relay, CTs and trip path are one package.' },
    consequence: { ar: 'المرحّل «يعمل» في السجل لكن القاطع يبقى مغلقًا؛ تفصل حماية المغذّي كحماية احتياطية.', en: 'The relay "operates" in the log but the breaker stays closed; the feeder protection trips as backup.' } },
  fuseTeeOffSec: { src: 'R15-01 §5.3; R15-02 §4.5', label: 'V', codex: 'fuse-to-cb',
    rule: { ar: 'RMU جديدة لـSEC بمخرج محوّل بفيوز. مواصفات SEC الحالية تشترط قاطعًا بمرحّل.', en: 'A new SEC RMU with a fused transformer tee-off. Current SEC specs require a circuit breaker with a relay.' },
    consequence: { ar: 'مرفوض لعدم المطابقة؛ ولو رُكّب: لا نقطة «فصل حماية» في سكادا ولا تحكم عن بُعد بالمخرج.', en: 'Rejected as non-compliant; if installed: no "protection trip" point in SCADA and no remote control of the tee-off.' } },
  fuseOverLimit: { src: 'R16-05; R15-19; R15-20', label: 'S', codex: 'fuse-limit',
    rule: { ar: 'مفتاح بفيوز يحمي محوّلًا أكبر من حدود الفيوز المنشورة (1500–2000 ك.ف.أ عند المصنّعين وشركة توزيع بريطانية).', en: 'A fuse-switch protecting a transformer above published fuse limits (1500–2000 kVA, vendors and a UK utility).' },
    consequence: { ar: 'عطل طور-طور على الجهد المنخفض قد لا يُفصل في وقته فيتجاوز منحنى تحمّل المحوّل.', en: 'An LV phase-to-phase fault may not clear in time and exceed the transformer damage curve.' } },
  cbNotMiddle: { src: 'R15-01 §4.1.10; R16-01 §4.20', label: 'V', codex: 'sec-config',
    rule: { ar: 'القاطع ليس في المنتصف. في SEC: حلقة – محوّل – حلقة = الدوائر 1–2–3.', en: 'The CB is not in the middle. SEC: ring – transformer – ring = circuits 1–2–3.' },
    consequence: { ar: 'مرفوض؛ وعناوين نقاط سكادا (الدائرة 2 = المحوّل) لا تطابق الرسم، فيُشغَّل الجهاز الخطأ عن بُعد.', en: 'Rejected; SCADA addresses (Circuit 2 = transformer) do not match the drawing, so the wrong device is operated remotely.' } },
  vtBusSide: { src: 'R16-01 §4.15', label: 'V', codex: 'metered',
    rule: { ar: 'محوّلات جهد القياس على جهة القضيب من القاطع. يجب أن تكون على جهة المغذّي.', en: 'Metering VTs on the bus side of the CB. They must be on the feeder side.' },
    consequence: { ar: 'العداد يقرأ جهدًا والقاطع مفتوح؛ قراءة حمل خاطئة.', en: 'The meter reads voltage while the CB is open; wrong load reading.' } },
  noEfi: { src: 'R15-01 §5.12.2', label: 'V', codex: 'efi',
    rule: { ar: 'لا يوجد مؤشر عطل على مغذّي الحلقة.', en: 'No fault indicator on the line feeder.' },
    consequence: { ar: 'عند العطل تفقد غرفة التحكم دليلًا، فتطول الدوريات ويزداد زمن الانقطاع.', en: 'In a fault the control room loses one indication: longer patrols, more customer-minutes.' } },
  efiRight: { src: 'R15-01 §5.12.2', label: 'V', codex: 'efi',
    rule: { ar: 'مؤشر العطل على مغذّي الحلقة الأيمن؛ SEC تركّبه على الأيسر.', en: 'Fault indicator on the right-hand line feeder; SEC fits it on the left.' },
    consequence: { ar: 'لا يعود التوصيل ولا النقاط مطابقين للنموذج القياسي.', en: 'Wiring and standard points no longer match.' } },
  earthE0: { src: 'R15-01 §5.2.2; R15-11', label: 'V', codex: 'earth-class',
    rule: { ar: 'مفتاح تأريض من فئة E0 (بلا قدرة إغلاق على العطل). SEC تشترط أن يغلق على عطل.', en: 'Earthing switch class E0 (no fault-making). SEC requires it to close onto a fault.' },
    consequence: { ar: 'إغلاق التأريض على كابل مكهرب أو معطوب قد يسبب قوسًا داخليًا وإصابة الفريق.', en: 'Earthing onto a live or faulted cable can cause an internal arc and injure the crew.' } },
  incomerNoProt: { src: 'R16-09; R17-05 (snippet: Dubai practice); R16-05', label: 'S', codex: 'cti',
    rule: { ar: 'مدخل العميل بلا قاطع بحماية زيادة تيار وعطل أرضي، أو أبطأ من حماية الشركة.', en: 'Customer incomer without an O/C + E/F breaker, or slower than the utility protection.' },
    consequence: { ar: 'عطل داخل شبكة العميل يفصل قاطع الشركة ويقطع الكهرباء عن مشتركين آخرين.', en: 'A fault inside the customer network trips the utility breaker and cuts supply to other customers.' } },
  pickupBelowIn: { src: 'R17-01 p.36', label: 'S', codex: 'relay',
    rule: { ar: 'تيار الالتقاط I> أقل من التيار المقنن للمحوّل.', en: 'Pickup I> below the transformer rated current.' },
    consequence: { ar: 'يفصل في ذروة المساء بلا عطل.', en: 'It trips on the evening peak with no fault.' } },
  highsetBelowLv: { src: 'R17-03; R15-02 App. 2.1.2', label: 'V', codex: 'relay',
    rule: { ar: 'الضبط العالي I>> أقل من نحو 1.3 × تيار عطل الجهد المنخفض.', en: 'High-set I>> below about 1.3 × the LV fault current.' },
    consequence: { ar: 'عطل على مخرج جهد منخفض واحد يفصل المحطة كلها بدل فيوز واحد.', en: 'A fault on one LV way trips the whole substation instead of one LV fuse.' } },
  highsetBelowInrush: { src: 'R16-04 §4.1; R17-01 p.40', label: 'V', codex: 'inrush',
    rule: { ar: 'الضبط العالي I>> أقل من تيار الاندفاع (~10 × In لمدة 0.1 ث) بلا حجب بالتوافقية الثانية.', en: 'High-set below inrush (~10 × In for 0.1 s) with no second-harmonic restraint.' },
    consequence: { ar: 'المحوّل يفصل في كل مرة يُغذّى فيها.', en: 'The transformer trips every time it is energised.' } },
};

const ok = (id: string, ar: string, en: string, value: string): Setting => ({ id, label: { ar, en }, value, ok: true });

export const CASES: SldCase[] = [
  { id: 'c1', level: 1, owner: 'sec', txKVA: 1000,
    title: { ar: 'RMU قياسية لوحدة تحويل 1000 ك.ف.أ', en: 'Standard RMU for a 1000 kVA unit substation' },
    brief: { ar: 'راجع الرسم: هل هو مطابق لمواصفة SEC الحالية؟', en: 'Review the drawing: does it match the current SEC spec?' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U2', kind: 'CB', role: 'tx', relay: { ct: true, trip: true }, earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    defects: [] },
  { id: 'c2', level: 1, owner: 'sec', txKVA: 1000,
    title: { ar: 'مرحّل في المكان الخطأ', en: 'A relay in the wrong place' },
    brief: { ar: 'المصمّم أضاف حماية «إضافية». هل هي في مكانها؟', en: 'The designer added "extra" protection. Is it in the right place?' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true, relay: { ct: true, trip: true } }, { id: 'U2', kind: 'CB', role: 'tx', relay: { ct: true, trip: true }, earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    defects: [{ target: 'U1', defect: 'relayOnLbs' }] },
  { id: 'c3', level: 1, owner: 'sec', txKVA: 500,
    title: { ar: 'مخرج بفيوز', en: 'A fused tee-off' },
    brief: { ar: 'رسم قديم أُعيد استخدامه لمشروع جديد.', en: 'An old drawing reused for a new project.' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U2', kind: 'FS', role: 'tx', earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    defects: [{ target: 'U2', defect: 'fuseTeeOffSec' }] },
  { id: 'c4', level: 2, owner: 'sec', txKVA: 1500,
    title: { ar: 'ترتيب الدوائر', en: 'Circuit order' },
    brief: { ar: 'تحقق من ترتيب الوحدات ومؤشر العطل.', en: 'Check the order of the units and the fault indicator.' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2' }, { id: 'U2', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U3', kind: 'CB', role: 'tx', relay: { ct: true, trip: true }, earth: 'E2' }],
    defects: [{ target: 'U3', defect: 'cbNotMiddle' }, { target: 'U2', defect: 'efiRight' }] },
  { id: 'c5', level: 2, owner: 'sec', txKVA: 1000,
    title: { ar: 'تأريض ومؤشر', en: 'Earthing and indicator' },
    brief: { ar: 'انتبه لفئة مفاتيح التأريض.', en: 'Watch the earthing-switch classes.' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E0' }, { id: 'U2', kind: 'CB', role: 'tx', relay: { ct: true, trip: true }, earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    defects: [{ target: 'U1', defect: 'earthE0' }, { target: 'U1', defect: 'noEfi' }] },
  { id: 'c6', level: 2, owner: 'sec', txKVA: 1500,
    title: { ar: 'مرحّل بلا محوّلات تيار', en: 'A relay without CTs' },
    brief: { ar: 'هل تستطيع هذه الحماية أن تفصل فعلًا؟', en: 'Can this protection actually trip?' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U2', kind: 'CB', role: 'tx', relay: { ct: false, trip: true }, earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    defects: [{ target: 'U2', defect: 'relayNoCt' }] },
  { id: 'c7', level: 2, owner: 'customer', txKVA: 2000,
    title: { ar: 'عميل خاص: محوّل 2000 ك.ف.أ', en: 'Private customer: 2000 kVA transformer' },
    brief: { ar: 'RMU يملكها العميل تغذي محوّله. تحقق من حماية المحوّل.', en: 'A customer-owned RMU feeds the customer\'s transformer. Check the transformer protection.' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U2', kind: 'FS', role: 'tx', earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    defects: [{ target: 'U2', defect: 'fuseOverLimit' }] },
  { id: 'c8', level: 3, owner: 'customer', txKVA: 1500,
    title: { ar: 'RMU مقاسة لعميل كبير', en: 'Metered RMU for a bulk customer' },
    brief: { ar: 'تحقق من مكان محوّلات القياس ومن مدخل العميل.', en: 'Check the metering VTs and the customer incomer.' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U2', kind: 'CB', role: 'outgoing', relay: { ct: true, trip: true }, earth: 'E2', vt: 'bus' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }, { id: 'U4', kind: 'LBS', role: 'incomer', earth: 'E2' }],
    defects: [{ target: 'U2', defect: 'vtBusSide' }, { target: 'U4', defect: 'incomerNoProt' }] },
  { id: 'c9', level: 3, owner: 'sec', txKVA: 1000,
    title: { ar: 'ورقة الإعدادات', en: 'The settings sheet' },
    brief: { ar: 'المحوّل 1000 ك.ف.أ على 13.8 ك.ف (In ≈ 42 أمبير). راجع إعدادات المرحّل.', en: '1000 kVA at 13.8 kV (In ≈ 42 A). Review the relay settings.' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U2', kind: 'CB', role: 'tx', relay: { ct: true, trip: true }, earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    settings: [ok('s1', 'تيار الالتقاط I>', 'Pickup I>', '48 A'), { id: 's2', label: { ar: 'الضبط العالي I>>', en: 'High-set I>>' }, value: '300 A (≈ 7 × In)', ok: false }, ok('s3', 'حجب التوافقية الثانية', '2nd-harmonic restraint', 'OFF'), ok('s4', 'العطل الأرضي t0>', 'Earth fault t0>', '0.3 s')],
    defects: [{ target: 's2', defect: 'highsetBelowInrush' }] },
  { id: 'c10', level: 3, owner: 'sec', txKVA: 1500,
    title: { ar: 'إعدادات بعد زيادة الحمل', en: 'Settings after a load increase' },
    brief: { ar: 'المحوّل 1500 ك.ف.أ (In ≈ 63 أمبير). تيار عطل الجهد المنخفض على جهة 13.8 ك.ف ≈ 1000 أمبير.', en: '1500 kVA (In ≈ 63 A). LV fault current referred to 13.8 kV ≈ 1000 A.' },
    units: [{ id: 'U1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'U2', kind: 'CB', role: 'tx', relay: { ct: true, trip: true }, earth: 'E2' }, { id: 'U3', kind: 'LBS', role: 'ring', earth: 'E2' }],
    settings: [{ id: 's1', label: { ar: 'تيار الالتقاط I>', en: 'Pickup I>' }, value: '50 A', ok: false }, { id: 's2', label: { ar: 'الضبط العالي I>>', en: 'High-set I>>' }, value: '900 A', ok: false }, ok('s3', 'حجب التوافقية الثانية', '2nd-harmonic restraint', 'ON'), ok('s4', 'العطل الأرضي t0>', 'Earth fault t0>', '0.3 s')],
    defects: [{ target: 's1', defect: 'pickupBelowIn' }, { target: 's2', defect: 'highsetBelowLv' }] },
];
