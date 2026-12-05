import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { t, lang, store } from '../i18n/i18n';
import { Icon } from '../ui/icons';
import { ORDER, visibleLabs, LABS, type LabId, type LabProps, type StartMode } from './registry';
import { RMU_CARDS } from '../rmu/places';

const MODES: StartMode[] = ['student', 'newDist', 'engineer'];

export function getMode(): StartMode | null {
  const m = store.get('gs.mode');
  return m === 'student' || m === 'newDist' || m === 'engineer' ? m : null;
}

/** #/lab — the catalogue: the start-mode card (dismissible, never a modal) and the labs in the mode's order. */
export function Catalogue() {
  void lang.value;
  const [mode, setMode] = useState<StartMode | null>(getMode());
  const pick = (m: StartMode) => { store.set('gs.mode', m); setMode(m); };
  const dev = store.get('gs.dev.labs') === '1';
  const labs = visibleLabs(dev);
  const order = ORDER[mode ?? 'newDist'];
  const sorted = [...labs].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return (
    <section class="lab-cat">
      <h1>{t('nav_lab')}</h1>
      <p class="muted">{t('lab_intro')}</p>
      {!mode && (
        <div class="card mode-card" data-test="mode-card">
          <h2>{t('mode_q')}</h2>
          <div class="btns">
            {MODES.map((m) => <button key={m} onClick={() => pick(m)} data-test={`mode-${m}`}>{t(`mode_${m}`)}</button>)}
          </div>
          <button class="link" onClick={() => pick('newDist')}>{t('mode_skip')}</button>
        </div>
      )}
      {sorted.length === 0 ? <p class="card muted" data-test="lab-empty">{t('lab_none')}</p> : (
        <ul class="lab-list">
          {sorted.map((l) => (
            <li key={l.id}>
              <a class="card lab-item" href={`#/lab/${l.id}`} data-test={`lab-${l.id}`}>
                <span class="lab-ico" aria-hidden="true"><Icon name="flask" size={22} /></span>
                <span><b>{t(`lab_${l.id}`)}</b><small>{t(`lab_${l.id}_d`)}</small></span>
                <Icon name="chev" size={18} class="flip-rtl" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {RMU_CARDS.some((c) => c.ready || dev) && (
        <ul class="lab-list" data-test="rmu-cards">
          {RMU_CARDS.filter((c) => c.ready || dev).map((c) => {
            const [title, sub] = lang.value === 'ar' ? c.ar : c.en;
            return (
              <li key={c.id}>
                <a class="card lab-item" href={c.href} data-test={`place-${c.id}`}>
                  <span class="lab-ico" aria-hidden="true"><Icon name={c.id.startsWith('gallery') ? 'cube' : 'rmu'} size={22} /></span>
                  <span><b>{title}</b><small>{sub}</small></span>
                  <Icon name="chev" size={18} class="flip-rtl" />
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {mode && <button class="link" onClick={() => { store.set('gs.mode', ''); setMode(null); }}>{t('mode_change')}</button>}
    </section>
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
