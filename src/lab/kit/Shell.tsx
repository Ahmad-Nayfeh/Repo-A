import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n/i18n';
import { Icon } from '../../ui/icons';

/**
 * Lab frame (PLAN §3.3, D-037): three linear steps «جرّب» → «افهم» → «تحقّق»; «للمتقدمين» and «في الشبكة» are
 * bottom sheets, not steps. The «من غرفة التحكم» tag shows that the lab opened on the player's own district.
 */
export type StepId = 'try' | 'understand' | 'check';
const STEPS: StepId[] = ['try', 'understand', 'check'];

export function LabShell({ title, fromGame, step, onStep, go, steps, advanced, inGrid, back = '#/lab' }: {
  title: string; fromGame: boolean; step: StepId; onStep: (s: StepId) => void; go: (h: string) => void;
  steps: Record<StepId, ComponentChildren>; advanced?: ComponentChildren; inGrid?: ComponentChildren; back?: string;
}) {
  const [sheet, setSheet] = useState<'adv' | 'grid' | null>(null);
  const i = STEPS.indexOf(step);
  const top = useRef<HTMLHeadingElement>(null);
  useEffect(() => { top.current?.focus(); }, [step]);
  return (
    <div class="lab">
      <header class="lab-head">
        <button class="ghost" onClick={() => go(back)} aria-label={t('back')}><Icon name="chev" size={18} class="flip-rtl back-chev" /></button>
        <div class="lab-title">
          <h1 tabIndex={-1} ref={top}>{title}</h1>
          {fromGame && <span class="lab-tag"><Icon name="house" size={14} /> {t('lab_fromGame')}</span>}
        </div>
      </header>
      <ol class="lab-steps" aria-label={t('lab_steps')}>
        {STEPS.map((s, k) => (
          <li key={s}>
            <button class={`lab-step ${s === step ? 'on' : ''} ${k < i ? 'done' : ''}`} aria-current={s === step ? 'step' : undefined} onClick={() => onStep(s)}>
              <span class="n">{k + 1}</span> {t(`lab_step_${s}`)}
            </button>
          </li>
        ))}
      </ol>
      {STEPS.map((s) => <div key={s} class="lab-body" hidden={s !== step}>{steps[s]}</div>)}
      <footer class="lab-foot">
        {advanced && <button class="ghost" onClick={() => setSheet('adv')}><Icon name="book" size={16} /> {t('lab_adv')}</button>}
        {inGrid && <button class="ghost" onClick={() => setSheet('grid')}><Icon name="house" size={16} /> {t('lab_inGrid')}</button>}
        {i < 2 && <button class="primary" onClick={() => onStep(STEPS[i + 1]!)}>{t('lab_next')}</button>}
      </footer>
      {sheet && <Sheet title={sheet === 'adv' ? t('lab_adv') : t('lab_inGrid')} onClose={() => setSheet(null)}>{sheet === 'adv' ? advanced : inGrid}</Sheet>}
    </div>
  );
}

/** Bottom sheet (modal dialog). */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal?.(); }, []);
  return (
    <dialog ref={ref} class="sheet" onClose={onClose} onCancel={onClose} aria-label={title}>
      <div class="sheet-head"><h2>{title}</h2><button class="ghost" onClick={onClose} aria-label={t('close')}><Icon name="x" size={18} /></button></div>
      <div class="sheet-body">{children}</div>
    </dialog>
  );
}
