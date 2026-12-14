import { apply, REFUSAL_KIND, shaftFor, singleNet, getFn, type Net, type Op, type RefusalCode, type RefusalKind } from '../engine/switchgear';
import type { Text, TourCam } from './tour';

/**
 * Animated switching sequences (D-096 B2) for the RMU and the package substation exhibits: close → open → earth with
 * the switch moving, and wrong steps tried on purpose that the mechanical interlock refuses. Pure: the switchgear engine
 * (src/engine/switchgear.ts) decides every step, exactly as the gallery's own buttons and the field procedures do, so the
 * sequence can never show an interlock the engine does not have. Unit-tested (tests/unit/sequence3d.test.ts).
 *
 * Safety wording follows the field procedures and the interlocking lab (D-068, D-094): an interlock stops some wrong
 * moves on this unit; proving dead at both ends with a tested detector is a procedure, not replaced by any interlock.
 */
export interface SeqStep {
  id: string;
  /** the operation tried at this step; none for a step that only explains (in service, doors, proving dead) */
  op: Op | null;
  /** what the engine must answer: done, or refused with this code (a wrong step tried on purpose) */
  expect: 'ok' | RefusalCode;
  caption: Text;
  /** the scene's preset view for this step, or a camera on the operated unit (and the RMU's cutaway) */
  view?: string;
  cam?: TourCam;
  cut?: number;
  /** substation: the doors stand open from this step on */
  doors?: boolean;
}
export interface Sequence { id: 'rmu' | 'sub'; port: string; tee: 'fuse' | 'cb'; steps: readonly SeqStep[] }

const T = (ar: string, en: string): Text => ({ ar, en });

/** The proving-dead step, worded as in the field procedure (rule 3 before rule 4) and the ilock lab's result. */
const PROVE_RMU = T(
  'قبل التأريض في الميدان: يُفتح الطرف البعيد للكابل أيضًا ويُقفل، ثم يُتحقَّق من غياب الجهد بكاشف جهد مُختبَر عند الطرفين. انطفاء مصابيح VPIS وحده لا يكفي، والقفل الميكانيكي لا يرى الطرف البعيد: هذا إجراء، ولا يحلّ محلّه أي قفل.',
  'Before earthing, in the field: the far end of the cable is opened and locked too, then the absence of voltage is verified with a tested voltage detector at both ends. Dark VPIS lamps alone are not enough, and the mechanical interlock cannot see the far end: this is a procedure, and no interlock replaces it.');

export const RMU_SEQ: Sequence = {
  id: 'rmu', port: 'A.r2', tee: 'fuse',
  steps: [
    { id: 'service', op: null, expect: 'ok', view: 'front',
      caption: T('في الخدمة: مفتاح الحلقة 2 مغلق، وكابله حيّ، ومصابيح VPIS مضاءة. سنفتحه ونؤرّضه خطوةً خطوة.', 'In service: ring switch 2 is closed, its cable is live and the VPIS lamps are lit. We open and earth it step by step.') },
    { id: 'wrong-earth', op: { op: 'set', port: 'A.r2', to: 'earthed' }, expect: 'through-open', cam: { dir: [0.2, 0.12, 0.97], d: 1.25, at: [0.36, 0.95, 0.4] }, cut: 0,
      caption: T('خطوة خاطئة عمدًا: التأريض مباشرة من «مغلق». فتحة ذراع التأريض مغطّاة بمصراعها الأصفر، فلا يدخلها الذراع.', 'A wrong step, on purpose: earthing straight from closed. The earthing socket is covered by its yellow shutter, so the lever cannot go in.') },
    { id: 'open', op: { op: 'set', port: 'A.r2', to: 'open' }, expect: 'ok', cam: { dir: [0.2, 0.12, 0.97], d: 1.25, at: [0.36, 0.95, 0.4] }, cut: 0,
      caption: T('افتح المفتاح: يدور الذراع فيدور العمود من «مغلق» إلى «مفتوح» (انظر مؤشّر الوضع على المخطّط)، وتنطفئ مصابيح VPIS لأن لا مصدر آخر في هذا المجسّم. في الشبكة قد يبقى الكابل حيًّا من طرفه البعيد.', 'Open the switch: the lever turns the shaft from closed to open (watch the position indicator on the mimic), and the VPIS lamps go dark because this model has no other source. On the network the cable can still be live from its far end.') },
    { id: 'lock', op: { op: 'lock', port: 'A.r2', shaft: 'main', on: true }, expect: 'ok', cam: { dir: [0.2, 0.12, 0.97], d: 1.25, at: [0.36, 0.95, 0.4] }, cut: 0,
      caption: T('أمّن ضد إعادة التوصيل (القاعدة 2): اقفل ذراع المفتاح المفتوح وعلّق بطاقة «لا تشغّل». القفل يُبقي المفتاح مفتوحًا، ولا يُزال إلا ضمن الإجراء ومن الشخص المسؤول.', 'Secure against reconnection (rule 2): padlock the open switch shaft and hang a "do not operate" tag. The lock keeps the switch open; it comes off only within the procedure, by the person responsible.') },
    { id: 'wrong-cover', op: { op: 'cover', port: 'A.r2', to: 'open' }, expect: 'cover-needs-earth', cam: { dir: [0.35, 0.18, 0.92], d: 1.7, at: [0.35, 0.45, 0.42] }, cut: 0,
      caption: T('خطوة خاطئة عمدًا: فتح غطاء حجرة الكابل والمفتاح غير مؤرَّض. القفل يمنعه.', 'A wrong step, on purpose: opening the cable compartment cover while the switch is not earthed. The interlock stops it.') },
    { id: 'prove', op: null, expect: 'ok', cam: { dir: [0.2, 0.12, 0.97], d: 1.25, at: [0.36, 0.95, 0.4] }, cut: 0, caption: PROVE_RMU },
    { id: 'earth', op: { op: 'set', port: 'A.r2', to: 'earthed' }, expect: 'ok', cam: { dir: [0.2, 0.12, 0.97], d: 1.25, at: [0.36, 0.95, 0.4] }, cut: 0,
      caption: T('أرّض: يدخل الذراع فتحة التأريض، ويدور العمود من «مفتوح» إلى «مؤرَّض». صار المصراع الأصفر يغطّي فتحة المفتاح الرئيسي.', 'Earth: the lever goes into the earthing socket and the shaft turns from open to earthed. The yellow shutter now covers the main switch socket.') },
    { id: 'lock-earth', op: { op: 'lock', port: 'A.r2', shaft: 'earth', on: true }, expect: 'ok', cam: { dir: [0.2, 0.12, 0.97], d: 1.25, at: [0.36, 0.95, 0.4] }, cut: 0,
      caption: T('اقفل ذراع التأريض ليبقى التأريض مركّبًا (كما في إجراء الميدان).', 'Padlock the earthing shaft so the earth stays on (as in the field procedure).') },
    { id: 'cover', op: { op: 'cover', port: 'A.r2', to: 'open' }, expect: 'ok', cam: { dir: [0.35, 0.18, 0.92], d: 1.7, at: [0.35, 0.45, 0.42] }, cut: 0,
      caption: T('الآن يُفتح غطاء حجرة الكابل لأن المفتاح مؤرَّض. في الميدان يُفتح تحت تصريح العمل، بعد العزل والتأريض عند الطرفين.', 'Now the cable compartment cover opens, because the switch is earthed. In the field it is opened under the permit to work, after isolation and earthing at both ends.') },
    { id: 'wrong-close', op: { op: 'set', port: 'A.r2', to: 'closed' }, expect: 'through-open', cam: { dir: [0.2, 0.12, 0.97], d: 1.25, at: [0.36, 0.95, 0.4] }, cut: 0,
      caption: T('خطوة خاطئة عمدًا: الإغلاق مباشرة من «مؤرَّض». القفل يمنعه. للإعادة يُعاد الغطاء، ويُلغى التصريح، ويرفع المسؤول التأريض والأقفال، ثم يمرّ المفتاح بـ«مفتوح».', 'A wrong step, on purpose: closing straight from earthed. The interlock stops it. To restore, the cover goes back, the permit is cancelled, the person responsible removes the earth and the padlocks, then the switch passes through open.') },
  ],
};

export const SUB_SEQ: Sequence = {
  id: 'sub', port: 'A.t', tee: 'cb',
  steps: [
    { id: 'service', op: null, expect: 'ok', view: 'front',
      caption: T('في الخدمة: قاطع مخرج المحوّل ومفتاحه مغلقان، والمحوّل يغذّي لوحة الجهد المنخفض.', 'In service: the transformer tee-off breaker and its switch are closed, and the transformer feeds the LV board.') },
    { id: 'doors', op: null, expect: 'ok', view: 'mv', doors: true,
      caption: T('تُفتح الأبواب هنا منظرًا تعليميًا لترى المفاتيح تتحرّك. في الواقع لا يشغّلها إلا شخص مخوَّل، وفق برنامج التبديل.', 'The doors open here as a teaching view, so you can see the switches move. In reality only an authorised person operates them, under the switching schedule.') },
    { id: 'wrong-switch', op: { op: 'set', port: 'A.t', to: 'open' }, expect: 'cb-closed', cam: { dir: [0.18, 0.12, 0.98], d: 1.5, at: [-1.02, 1.18, 0.33] },
      caption: T('خطوة خاطئة عمدًا: تحريك مفتاح المخرج والقاطع مغلق. القفل يمنعه: القاطع هو الذي يقطع التيار.', 'A wrong step, on purpose: moving the tee-off switch while its breaker is closed. The interlock stops it: the breaker is what breaks the current.') },
    { id: 'cb-open', op: { op: 'cb', port: 'A.t', to: 'open' }, expect: 'ok', cam: { dir: [0.18, 0.12, 0.98], d: 1.5, at: [-1.02, 1.18, 0.33] },
      caption: T('افتح القاطع: ينقطع تيار المحوّل، ويتغيّر علم القاطع على اللوحة إلى «مفتوح».', 'Open the breaker: the transformer current stops, and the breaker flag on the panel turns to open.') },
    { id: 'open', op: { op: 'set', port: 'A.t', to: 'open' }, expect: 'ok', cam: { dir: [0.18, 0.12, 0.98], d: 1.5, at: [-1.02, 1.18, 0.33] },
      caption: T('افتح المفتاح: يدور العمود من «مغلق» إلى «مفتوح».', 'Open the switch: the shaft turns from closed to open.') },
    { id: 'lock', op: { op: 'lock', port: 'A.t', shaft: 'main', on: true }, expect: 'ok', cam: { dir: [0.18, 0.12, 0.98], d: 1.5, at: [-1.02, 1.18, 0.33] },
      caption: T('أمّن ضد إعادة التوصيل (القاعدة 2): اقفل ذراع المفتاح المفتوح وعلّق بطاقة «لا تشغّل». القفل يُبقي المفتاح مفتوحًا، ولا يُزال إلا ضمن الإجراء ومن الشخص المسؤول.', 'Secure against reconnection (rule 2): padlock the open switch shaft and hang a "do not operate" tag. The lock keeps the switch open; it comes off only within the procedure, by the person responsible.') },
    { id: 'wrong-cover', op: { op: 'cover', port: 'A.t', to: 'open' }, expect: 'cover-needs-earth', cam: { dir: [0.3, 0.15, 0.94], d: 1.9, at: [-1.02, 0.75, 0.35] },
      caption: T('خطوة خاطئة عمدًا: فتح غطاء حجرة الكابل قبل التأريض. مواصفة الشركة السعودية للكهرباء تطلب هذا القفل.', 'A wrong step, on purpose: opening the cable compartment cover before earthing. SEC\'s RMU specification asks for this interlock.') },
    { id: 'prove', op: null, expect: 'ok', cam: { dir: [0.18, 0.12, 0.98], d: 1.5, at: [-1.02, 1.18, 0.33] },
      caption: T('قبل التأريض في الميدان: يُعزل جانب الجهد المنخفض أيضًا ويُقفل، لأن المحوّل قد يُغذّى من لوحة الجهد المنخفض (مولّد متنقّل أو ألواح شمسية)، ثم يُتحقَّق من غياب الجهد بكاشف مُختبَر. القفل الميكانيكي لا يرى ذلك: هذا إجراء، ولا يحلّ محلّه أي قفل.',
        'Before earthing, in the field: the LV side is isolated and locked too, because the transformer can be fed from the LV board (a mobile generator or rooftop PV), then the absence of voltage is verified with a tested detector. The mechanical interlock cannot see that: this is a procedure, and no interlock replaces it.') },
    { id: 'earth', op: { op: 'set', port: 'A.t', to: 'earthed' }, expect: 'ok', cam: { dir: [0.18, 0.12, 0.98], d: 1.5, at: [-1.02, 1.18, 0.33] },
      caption: T('أرّض: يدور العمود من «مفتوح» إلى «مؤرَّض».', 'Earth: the shaft turns from open to earthed.') },
    { id: 'lock-earth', op: { op: 'lock', port: 'A.t', shaft: 'earth', on: true }, expect: 'ok', cam: { dir: [0.18, 0.12, 0.98], d: 1.5, at: [-1.02, 1.18, 0.33] },
      caption: T('اقفل ذراع التأريض ليبقى التأريض مركّبًا (كما في إجراء الميدان).', 'Padlock the earthing shaft so the earth stays on (as in the field procedure).') },
    { id: 'cover', op: { op: 'cover', port: 'A.t', to: 'open' }, expect: 'ok', cam: { dir: [0.3, 0.15, 0.94], d: 1.9, at: [-1.02, 0.75, 0.35] },
      caption: T('الآن يُفتح غطاء حجرة الكابل لأن المخرج مؤرَّض. في الميدان يُفتح تحت تصريح العمل.', 'Now the cable compartment cover opens, because the tee-off is earthed. In the field it is opened under the permit to work.') },
  ],
};

/** `shaft`: the socket the lever would need (a refused earth goes for the shuttered earthing socket, a refused close for the
 * shuttered main socket); `cover`: the refused operation was the cable cover */
export type SeqOutcome = { ok: true } | { ok: false; code: RefusalCode; kind: RefusalKind; shaft: 'main' | 'earth'; cover: boolean };
export interface SeqRun {
  i: number;
  net: Net;
  doors: boolean;
  /** what happened at step i (null for an explaining step) */
  last: SeqOutcome | null;
  /** false when the engine answered differently from the step's `expect` (tests; never in the shipped data) */
  asExpected: boolean;
}

/** The lever's socket for a step that moves a switch (`set`), from the state before it; none for other steps. */
export function leverFor(before: Net, op: Op | null): { port: string; shaft: 'main' | 'earth' } | null {
  if (!op || op.op !== 'set') return null;
  const f = getFn(before, op.port);
  return f ? { port: op.port, shaft: shaftFor(f.sw, op.to) } : null;
}

/** The state after steps 0 … i, from a fresh unit (`tee`: the gallery's chosen tee-off; the ring sequence works with either). Refused steps leave the state as it was, as on real switchgear. */
export function runSeq(seq: Sequence, i: number, tee: 'fuse' | 'cb' = seq.tee): SeqRun {
  const n = Math.max(0, Math.min(seq.steps.length - 1, Math.floor(i)));
  let net = singleNet(tee), doors = false, last: SeqOutcome | null = null, asExpected = true;
  for (let k = 0; k <= n; k++) {
    const s = seq.steps[k]!;
    if (s.doors) doors = true;
    last = null;
    if (!s.op) continue;
    const before = net;
    const r = apply(net, s.op);
    if (r.ok) { net = r.net; last = { ok: true }; if (s.expect !== 'ok') asExpected = false; }
    else {
      const f = 'port' in s.op ? getFn(before, s.op.port) : null;
      const shaft = s.op.op !== 'set' || !f ? 'main' : s.op.to === 'earthed' ? 'earth' : s.op.to === 'closed' ? 'main' : shaftFor(f.sw, s.op.to);
      last = { ok: false, code: r.refusal.code, kind: REFUSAL_KIND[r.refusal.code], shaft, cover: s.op.op === 'cover' };
      if (s.expect !== r.refusal.code) asExpected = false;
    }
  }
  return { i: n, net, doors, last, asExpected };
}
