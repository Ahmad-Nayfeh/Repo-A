import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n/i18n';
import { Icon } from '../../ui/icons';
import { useSheetDrag } from '../../ui/sheetDrag';
import { PageHead } from '../../ui/PageHead';
import { tx } from './teach';
import { FS } from './FromShift';

/**
 * Lab frame (PLAN §3.3, D-037): three linear steps «جرّب» → «افهم» → «تحقّق»; «للمتقدمين» and «في الشبكة» are
 * bottom sheets, not steps. The «من غرفة التحكم» tag shows that the lab opened on the player's own district.
 */
export type StepId = 'try' | 'understand' | 'check';
const STEPS: StepId[] = ['try', 'understand', 'check'];

export function LabShell({ title, fromGame, step, onStep, steps, advanced, inGrid, back = '#/lab', ret, overview }: {
  title: string; fromGame: boolean; step: StepId; onStep: (s: StepId) => void; go: (h: string) => void;
  steps: Record<StepId, ComponentChildren>; advanced?: ComponentChildren; inGrid?: ComponentChildren; back?: string;
  /** opened by a «لماذا؟» link (D-081): the way back to the same shift, on every step */
  ret?: string;
  /** teaching rule 10 (D-097): the lab's overview and symbol table, above the steps on every step (kit LabOverview) */
  overview?: ComponentChildren;
}) {
  const [sheet, setSheet] = useState<'adv' | 'grid' | null>(null);
  const i = STEPS.indexOf(step);
  const top = useRef<HTMLHeadingElement>(null);
  useEffect(() => { top.current?.focus(); }, [step]);
  // a step renders when it is first opened and stays mounted from then on, so switching back keeps its state as before;
  // a lab no longer renders all three steps at load (one long render task; Lighthouse pass, D-084)
  const [seen, setSeen] = useState<ReadonlySet<StepId>>(() => new Set([step]));
  if (!seen.has(step)) setSeen(new Set([...seen, step]));
  // redesign prototype: the shared page header; breadcrumb back to the catalogue (or to where the lab was opened from)
  const id = /^#\/lab\/([^/?]+)/.exec(location.hash)?.[1];
  const sub = id ? t(`lab_${id}_d`) : '';
  const crumbs = back === '#/lab' ? [{ href: '#/lab', label: t('nav_lab') }] : back === '#/' ? [] : [{ href: back, label: t('back') }];
  return (
    <div class="lab ds-page">
      <div class="lab-head">
        <PageHead crumbs={crumbs} title={title} titleRef={top} sub={sub && sub !== `lab_${id}_d` ? sub : undefined}
          actions={fromGame || ret ? <>
            {ret && <a class="ds-btn primary" href={ret} data-test="back-to-shift"><Icon name="chev" size={16} class="flip-rtl back-chev" /> {tx(FS.ret)}</a>}
            {fromGame && <span class="lab-tag"><Icon name="house" size={14} /> {t('lab_fromGame')}</span>}
          </> : undefined} />
      </div>
      {overview}
      <ol class="lab-steps" aria-label={t('lab_steps')}>
        {STEPS.map((s, k) => (
          <li key={s}>
            <button class={`lab-step ${s === step ? 'on' : ''} ${k < i ? 'done' : ''}`} aria-current={s === step ? 'step' : undefined} onClick={() => onStep(s)}>
              <span class="n">{k + 1}</span> {t(`lab_step_${s}`)}
            </button>
          </li>
        ))}
      </ol>
      {/* each step opens with its name as a hidden h2, so the step's own h3 cards follow the h1 in order (Lighthouse pass, D-084) */}
      {STEPS.map((s) => <div key={s} class="lab-body" hidden={s !== step}><h2 class="sr-only">{t(`lab_step_${s}`)}</h2>{seen.has(s) || s === step ? steps[s] : null}</div>)}
      <footer class="lab-foot">
        {advanced && <button class="ghost" onClick={() => setSheet('adv')}><Icon name="book" size={16} /> {t('lab_adv')}</button>}
        {inGrid && <button class="ghost" onClick={() => setSheet('grid')}><Icon name="house" size={16} /> {t('lab_inGrid')}</button>}
        {i < 2 ? <button class="primary lab-next" onClick={() => onStep(STEPS[i + 1]!)}>{t('lab_next')} <Icon name="chev" size={16} class="flip-rtl" /></button>
          : <a class="ds-btn lab-next" href={back === '#/' ? '#/lab' : back}>{t('lab_all')}</a>}
      </footer>
      {sheet && <Sheet title={sheet === 'adv' ? t('lab_adv') : t('lab_inGrid')} onClose={() => setSheet(null)}>{sheet === 'adv' ? advanced : inGrid}</Sheet>}
    </div>
  );
}

/** Bottom sheet (modal dialog). */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  // close through the native dialog, which hands the focus back to the control that opened it, then unmount on its
  // `close` event (review d104-r1 m-4; Escape and the Android back button take the same path)
  const shut = () => { const d = ref.current; if (d?.open) d.close(); else onClose(); };
  const drag = useSheetDrag(shut);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal?.(); }, []);
  return (
    <dialog ref={ref} class="sheet" onClose={onClose} aria-label={title}>
      <span class="sheet-grab" aria-hidden="true" {...drag} />
      <div class="sheet-head" {...drag}><h2>{title}</h2><button class="ghost" onClick={shut} aria-label={t('close')}><Icon name="x" size={18} /></button></div>
      <div class="sheet-body">{children}</div>
    </dialog>
  );
}
