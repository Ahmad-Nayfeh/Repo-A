import { lang, store } from '../i18n/i18n';
import { bidi } from '../lab/kit/teach';
import { Icon } from '../ui/icons';
import { labOpen } from '../lab/registry';
import { REFUSAL, UI } from './strings';
import { useEffect, useRef } from 'preact/hooks';
import { fmtN, underStage, usePhone } from './Stage3D';
import type { SeqRun, Sequence } from './sequence';
import type { Text } from './tour';

/**
 * «التشغيل خطوةً خطوة» (D-096 B2): the switching sequence of an exhibit, step by step with Back and Next. A refused step
 * shows the gallery's own refusal box («القفل الميكانيكي يمنع ذلك», the engine's reason, and the link to the
 * interlocking lab), so the wording is the same everywhere.
 */
const tx = (s: Text) => s[lang.value === 'ar' ? 'ar' : 'en'];
const T = (ar: string, en: string): Text => ({ ar, en });
export const SEQ_UI = {
  title: T('التشغيل خطوةً خطوة', 'Switching, step by step'),
  intro: T('شاهد المفتاح يتحرّك من «مغلق» إلى «مفتوح» إلى «مؤرَّض»، والقفل الميكانيكي يمنع الخطوات الخاطئة.', 'Watch the switch move from closed to open to earthed, and the mechanical interlock refuse the wrong steps.'),
  start: T('ابدأ التشغيل', 'Start the sequence'),
  step: T('الخطوة {n} من {of}', 'Step {n} of {of}'),
  prev: T('السابقة', 'Back'),
  next: T('التالية', 'Next'),
  again: T('من البداية', 'From the start'),
  end: T('إنهاء', 'Finish'),
  why: T('السبب', 'Why'),
};

export function SeqPanel({ seq, run, onAct }: { seq: Sequence; run: SeqRun | null; onAct: (a: 'start' | 'next' | 'prev' | 'end') => void }) {
  const n = seq.steps.length;
  const step = run ? seq.steps[run.i]! : null;
  const last = run?.last ?? null;
  const phone = usePhone();
  const ilock = labOpen('ilock', store.get('gs.dev.labs') === '1') && <a class="ds-btn rmu-link" href="#/lab/ilock?s=2" data-test="seq-ilock"><Icon name="flask" size={16} /> {bidi(tx(UI.whyInterlock))}</a>;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (run) underStage(ref.current); }, [run?.i, !!run]);
  return (
    <section class="card rmu-seqp" ref={ref} aria-labelledby={`seq-h-${seq.id}`} data-test="seq">
      {/* on a phone, while the sequence runs, the heading is for screen readers only: the step and Back / Next fit (review 3d-r2 I-1) */}
      <h2 id={`seq-h-${seq.id}`} class={phone && run ? 'sr-only' : undefined}><Icon name="play" size={16} /> {bidi(tx(SEQ_UI.title))}</h2>
      {!run || !step ? (
        <>
          <p class="small muted">{bidi(tx(SEQ_UI.intro))}</p>
          <button type="button" class="primary" onClick={() => onAct('start')} data-test="seq-start">{tx(SEQ_UI.start)}</button>
        </>
      ) : (
        <>
          <p class="eyebrow" data-test="seq-count">{fmtN(tx(SEQ_UI.step), run.i + 1, n)}</p>
          <p class="rmu-seq-cap" data-test="seq-caption">{bidi(tx(step.caption))}</p>
          {last && !last.ok && (
            <div class={`rmu-fb rmu-fb-${last.kind === 'safety' ? 'safety' : 'interlock'}`} data-test="seq-refusal" data-code={last.code}>
              <b><Icon name="x" size={16} /> {bidi(tx(last.kind === 'safety' ? UI.refusedSafety : UI.refusedInterlock))}</b>
              {/* on a phone the reason folds, so the caption and Back / Next fit under the stuck stage (review 3d-r1 I-4) */}
              {phone
                ? <details class="rmu-seq-why"><summary>{tx(SEQ_UI.why)}</summary><p>{bidi(tx(REFUSAL[last.code]))}</p>{ilock}</details>
                : <><p>{bidi(tx(REFUSAL[last.code]))}</p>{ilock}</>}
            </div>
          )}
          {last && last.ok && <div class="rmu-fb rmu-fb-ok" data-test="seq-ok"><b><Icon name="check" size={16} /> {bidi(tx(UI.done))}</b></div>}
          <div class="rmu-tour-btns">
            <button type="button" onClick={() => onAct('prev')} disabled={run.i === 0} data-test="seq-prev"><Icon name="chev" size={16} class="flip-rtl back-chev" /> {tx(SEQ_UI.prev)}</button>
            {run.i + 1 < n
              ? <button type="button" class="primary" onClick={() => onAct('next')} data-test="seq-next">{tx(SEQ_UI.next)} <Icon name="chev" size={16} class="flip-rtl" /></button>
              : <button type="button" class="primary" onClick={() => onAct('start')} data-test="seq-again">{tx(SEQ_UI.again)}</button>}
            <button type="button" class="ghost" onClick={() => onAct('end')} data-test="seq-end">{tx(SEQ_UI.end)}</button>
          </div>
        </>
      )}
    </section>
  );
}
