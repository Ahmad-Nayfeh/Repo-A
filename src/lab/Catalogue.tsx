import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { t, lang, store } from '../i18n/i18n';
import { Icon } from '../ui/icons';
import { ORDER, visibleLabs, LABS, type LabId, type LabProps, type StartMode } from './registry';
import { RMU_CARDS } from '../rmu/places';
import { LAB_SKILLS, PROFICIENT } from '../map/places';
import { getEvidence } from './kit/evidence';
import { PageHead } from '../ui/PageHead';

const MODES: StartMode[] = ['student', 'newDist', 'engineer'];

export function getMode(): StartMode | null {
  const m = store.get('gs.mode');
  return m === 'student' || m === 'newDist' || m === 'engineer' ? m : null;
}

/** Skills of a lab at the proficient streak (src/lab/kit/evidence.ts), for the card's progress line. */
function labProgress(id: string): { done: number; total: number; started: boolean } {
  const sk = LAB_SKILLS[id] ?? [];
  const ev = sk.map((k) => getEvidence(k));
  return { done: ev.filter((e) => e.streak >= PROFICIENT).length, total: sk.length, started: ev.some((e) => e.n > 0) };
}

/** #/lab — the catalogue (redesign prototype): page header, the start point as one segmented row, the labs as a grid. */
export function Catalogue() {
  void lang.value;
  const [mode, setMode] = useState<StartMode | null>(getMode());
  const pick = (m: StartMode) => { store.set('gs.mode', m); setMode(m); };
  const dev = store.get('gs.dev.labs') === '1';
  const labs = visibleLabs(dev);
  const order = ORDER[mode ?? 'newDist'];
  const sorted = [...labs].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const rmu = RMU_CARDS.filter((c) => c.ready || dev);
  return (
    <div class="lab-cat ds-page screen">
      <PageHead title={t('nav_lab')} sub={t('lab_intro')} />
      <div class="ds-toolbar" role="group" aria-label={t('mode_q')} data-test="mode-card">
        <span class="small muted">{t('mode_q')}</span>
        <div class="ds-seg">
          {MODES.map((m) => <button key={m} class={`chip-btn${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => pick(m)} data-test={`mode-${m}`}>{t(`mode_${m}`)}</button>)}
        </div>
      </div>
      {sorted.length === 0 ? <p class="ds-card muted" data-test="lab-empty">{t('lab_none')}</p> : (
        <ul class="lab-list ds-grid">
          {sorted.map((l) => {
            const g = labProgress(l.id);
            return (
              <li key={l.id}>
                <a class="ds-card lab-item" href={`#/lab/${l.id}`} data-test={`lab-${l.id}`}>
                  <span class="lab-ico" aria-hidden="true"><Icon name="flask" size={22} /></span>
                  <span class="lab-txt"><b>{t(`lab_${l.id}`)}</b><small>{t(`lab_${l.id}_d`)}</small></span>
                  <span class="mp-prog">
                    <span class="mp-bar" aria-hidden="true"><i style={{ inlineSize: `${g.total ? (100 * g.done) / g.total : 0}%` }} /></span>
                    <small>{g.started ? t('lab_prog', { d: g.done, t: g.total }) : t('lab_prog0')}</small>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {rmu.length > 0 && (
        <ul class="lab-list ds-grid" data-test="rmu-cards">
          {rmu.map((c) => {
            const [title, sub] = lang.value === 'ar' ? c.ar : c.en;
            return (
              <li key={c.id}>
                <a class="ds-card lab-item" href={c.href} data-test={`place-${c.id}`}>
                  <span class="lab-ico" aria-hidden="true"><Icon name={c.id.startsWith('gallery') ? 'cube' : 'rmu'} size={22} /></span>
                  <span class="lab-txt"><b>{title}</b><small>{sub}</small></span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** #/lab/<id> — loads the lab's own chunk. Unknown ids go back to the catalogue. */
export function LabRoute({ id, go, q, whyCase }: { id: string; go: (h: string) => void; q: URLSearchParams; whyCase?: LabProps['whyCase'] }) {
  const meta = LABS.find((l) => l.id === (id as LabId));
  const [C, setC] = useState<ComponentType<LabProps> | null>(null);
  useEffect(() => {
    let alive = true;
    setC(null);
    if (meta) void meta.load().then((m) => { if (alive) setC(() => m.default); });
    return () => { alive = false; };
  }, [id]);
  if (!meta) return <section class="card pad"><p>{t('lab_unknown')}</p><button onClick={() => go('#/lab')}>{t('back')}</button></section>;
  if (!C) return <p class="muted">{t('loading')}</p>;
  return <C go={go} screen={q.get('s') ?? undefined} payload={q.get('p') ?? undefined} ret={q.get('ret') ?? undefined} whyCase={whyCase} />;
}
