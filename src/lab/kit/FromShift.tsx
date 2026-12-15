import { useEffect, useState } from 'preact/hooks';
import { lang, store } from '../../i18n/i18n';
import { Rx, tx, bidi, type Text } from './teach';
import { num, qty } from './format';
import type { WhyShiftCase } from '../../why/payload';

/**
 * «من مناوبتك» (D-081): the numbers of the player's own finished shift, as context on the lab screen the «لماذا؟» link
 * opened. A design-system card (`ds-card`), heading in the reading language with the English name under it in Arabic,
 * values in LTR isolates (kit `bidi`). The labs keep their predict-first rule: a lab passes `reveal` false for a row
 * that could name a key of an item not yet attempted, and the row then says when it opens instead of its value.
 * The way back to the shift is the lab header's button (LabShell `ret`), on every step.
 */
const T = (ar: string, en: string): Text => ({ ar, en });
export const FS = {
  title: T('من مناوبتك', 'From your shift'),
  intro: {
    overload: T('في مناوبتك حمل كابل تيارًا فوق سعته. هذه أرقامه من المحرك؛ قارنها بما تحسبه في هذه الشاشة.', 'In your shift a cable carried current above its rating. These are its numbers from the engine; compare them with what you work out on this screen.'),
    'earth-fault': T('كان عطل مناوبتك عطلًا أرضيًا. هذه أرقامه من المحرك؛ قارنها بمنحنى التيار في هذه الشاشة.', 'Your shift\'s fault was an earth fault. These are its numbers from the engine; compare them with the current curve on this screen.'),
    restoration: T('هذه انقطاعات مناوبتك كما حسبتها اللعبة؛ هذه الشاشة تشرح كيف تُعدّ.', 'These are your shift\'s interruptions as the game counted them; this screen shows how they are counted.'),
  },
  cable: T('الكابل', 'Cable'), peak: T('أعلى تيار فوق السعة', 'Highest current above rating'), minutes: T('دقائق فوق السعة', 'Minutes above rating'),
  ground: T('حرارة التربة', 'Ground temperature'), rating: T('سعة الكابل في اللعبة', 'The game\'s cable rating'),
  type: T('نوع العطل', 'Fault type'), slg: T('طور-أرض', 'phase-to-earth'), dlg: T('طوران-أرض', 'two-phase-to-earth'),
  km: T('البعد عن المحطة', 'Distance from the station'), earthing: T('تأريض التعادل', 'Neutral earthing'),
  ner: (ohm: number) => T(`مقاومة NER ${qty(ohm, 'Ω', 2)}`, `NER ${qty(ohm, 'Ω', 2)}`), solid: T('مباشر', 'solid'),
  ie: T('تيار العطل الأرضي', 'Earth-fault current'), i0: T('3I0 الذي قاسه المرحّل', '3I0 measured by the relay'),
  ci: T('مشتركون انقطعوا (CI)', 'Customers interrupted (CI)'), cmlO: T('دقائق المشتركين (قاعدة Ofgem)', 'Customer minutes (Ofgem rule)'),
  cmlI: T('دقائق المشتركين (IEEE 1366)', 'Customer minutes (IEEE 1366)'), total: T('مشتركو المنطقة', 'Customers in the district'),
  later: T('يظهر بعد محاولتك', 'Shown after your attempt'),
  laterNote: {
    overload: T('سعة الكابل في اللعبة تُظهر جواب سؤال في هذه الشاشة؛ تظهر هنا بعد أن تجيب عن أسئلة «توقّع أولًا».', 'The game\'s cable rating would give away an answer on this screen; it appears here once you have answered the «predict first» questions.'),
    'earth-fault': T('تيار عطل مناوبتك يكاد يكون جواب السؤال الأول في هذه الشاشة (مع NER لا يتغيّر كثيرًا بالبعد)؛ يظهر هنا بعد أن تجيب عنه.', 'Your shift\'s fault current is almost the answer to this screen\'s first question (with a NER it hardly changes with distance); it appears here once you have answered it.'),
  },
  ret: T('العودة إلى مناوبتك', 'Back to your shift'),
  none: T('تعذّر بناء مناوبتك من الرابط (ربما من نسخة أقدم). المختبر يبدأ كالمعتاد.', 'Your shift could not be rebuilt from the link (perhaps from an older version). The lab starts as usual.'),
} as const;

/** True once the learner has made a first attempt at this item (its id is in recordEvidence's seen list, kit/evidence). */
export function itemTried(item: string): boolean {
  try { return (JSON.parse(store.get('gs.evItems') || '[]') as string[]).includes(item); } catch { return false; }
}

type Row = [Text, string] | [Text, string, false];

/** Re-read gates after any click or key press: the lab's own gate opens inside its screen, not in this card's parent. */
export function useRecheck() {
  const [, set] = useState(0);
  useEffect(() => {
    const on = () => window.setTimeout(() => set((n) => n + 1), 0);
    window.addEventListener('click', on); window.addEventListener('keyup', on);
    return () => { window.removeEventListener('click', on); window.removeEventListener('keyup', on); };
  }, []);
}

export function FromShift({ c, reveal }: { c: WhyShiftCase; reveal: () => boolean }) {
  useRecheck();
  void lang.value;
  const open = reveal();
  const A = (x: number) => qty(x, 'A', 0);
  let rows: Row[];
  if (c.kind === 'overload') {
    rows = [[FS.cable, c.cable], [FS.peak, A(c.peakA)], [FS.minutes, qty(c.minutes, 'min', 0)], [FS.ground, qty(c.groundC, '°C', 0)],
      open ? [FS.rating, A(c.ratingA)] : [FS.rating, tx(FS.later), false]];
  } else if (c.kind === 'earth-fault') {
    rows = [[FS.type, tx(c.type === 'SLG' ? FS.slg : FS.dlg)], [FS.cable, c.cable],
      ...(c.kmFromSource !== null ? [[FS.km, qty(c.kmFromSource, 'km', 2)] as Row] : []),
      [FS.earthing, tx(c.nerOhm !== null ? FS.ner(c.nerOhm) : FS.solid)],
      ...(open ? [[FS.ie, A(c.earthCurrentA)], [FS.i0, A(c.i3i0A)]] as Row[] : [[FS.ie, tx(FS.later), false]] as Row[])];
  } else {
    rows = [[FS.ci, num(c.ci, 0)], [FS.cmlO, num(c.cmlOfgem, 0)], [FS.cmlI, num(c.cmlIeee, 0)], [FS.total, num(c.customersTotal, 0)]];
  }
  const note = c.kind !== 'restoration' && !open ? FS.laterNote[c.kind] : null;
  return (
    <section class="ds-card k-from" data-test="from-shift" data-kind={c.kind} aria-labelledby="from-shift-h">
      <div>
        <h2 class="k-h" id="from-shift-h"><Rx t={FS.title} /></h2>
        {lang.value === 'ar' && <p class="k-en" dir="ltr" lang="en">{FS.title.en}</p>}
      </div>
      <p><Rx t={FS.intro[c.kind]} /></p>
      <dl class="k-readout">
        {rows.map(([l, v, shown], i) => <div key={i} data-test={shown === false ? 'from-later' : undefined}><dt><Rx t={l} /></dt><dd dir={shown === false ? undefined : 'ltr'}>{shown === false ? <span class="k-note">{v}</span> : bidi(v)}</dd></div>)}
      </dl>
      {note && <p class="k-note" data-test="from-note"><Rx t={note} /></p>}
    </section>
  );
}

/** The case could not be rebuilt (old version, malformed link): one line, the lab as usual. */
export function FromShiftNone() { return <p class="k-fb no" role="status"><Rx t={FS.none} /></p>; }
