import { useState } from 'preact/hooks';
import { lang, t } from '../i18n/i18n';
import { Icon } from '../ui/icons';
import { STAGES, type Stage } from './bigpicture';
import { Anatomy } from './Anatomy';
import { SldPuzzles } from './SldPuzzles';
import { Signals } from './Signals';

/** RMU Workshop (D-025): understand where an RMU sits, what each part does, how to check an SLD, and RTU/SCADA. */
export function Workshop({ chapter, go, onExit }: { chapter: number; go: (h: string) => void; onExit: () => void }) {
  const chapters = [t('ws_c1'), t('ws_c2'), t('ws_c3'), t('ws_c4')];
  return (
    <div class="workshop">
      <header class="ws-head">
        <button class="ghost icon-only" onClick={onExit} aria-label={t('menu')}><Icon name="menu" size={22} /></button>
        <div><span class="goal-k">{t('ws_title')}</span><h1>{chapters[chapter - 1]}</h1></div>
      </header>
      <nav class="ws-tabs" role="tablist">
        {chapters.map((c, i) => <button key={i} role="tab" aria-selected={chapter === i + 1} class={chapter === i + 1 ? 'on' : ''} onClick={() => go(`#/workshop?c=${i + 1}`)}><span class="ln">{i + 1}</span> {c}</button>)}
      </nav>
      {chapter === 1 && <BigPicture />}
      {chapter === 2 && <Anatomy />}
      {chapter === 3 && <SldPuzzles />}
      {chapter === 4 && <Signals />}
      <p class="ruleset-note">{t('ws_note')}</p>
    </div>
  );
}

const L = (x: { ar: string; en: string }) => (lang.value === 'ar' ? x.ar : x.en);

function StageIcon({ k }: { k: Stage['icon'] }) {
  const p: Record<Stage['icon'], string> = {
    gen: 'M4 20V10l4-3v13M8 20V8h5v12M13 20V12h7v8M15 12V5M18 12V7M3 20h18',
    tower: 'M12 2 7 22M12 2l5 20M8.5 15h7M9.5 10h5M5 6h14M7 6l5 4 5-4',
    bulk: 'M3 20V9h18v11M6 9V6h4v3M14 9V6h4v3M7 13a2 2 0 1 0 0 .01M12 13a2 2 0 1 0 0 .01M17 13a2 2 0 1 0 0 .01',
    gs: 'M3 21V9l9-5 9 5v12zM8 21v-6h8v6M9 11.5a2 2 0 1 0 0-.01M15 11.5a2 2 0 1 0 0-.01',
    feeder: 'M3 17c4 0 4-10 9-10s5 10 9 10M3 17h18',
    rmu: 'M5 4h14v17H5zM5 9h14M9 13v4M15 13v4M12 6.5h.01',
    tx: 'M9 12a3 3 0 1 0 0-.01M15 12a3 3 0 1 0 0-.01M9 3v6M15 15v6',
    lv: 'M4 7h16M4 12h16M4 17h16M7 4v16',
    home: 'M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5',
  };
  return <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={p[k]} /></svg>;
}

function BigPicture() {
  const [sel, setSel] = useState('rmu');
  const s = STAGES.find((x) => x.id === sel)!;
  return (
    <div class="ws-grid">
      <ol class="journey" aria-label={t('ws_c1')}>
        {STAGES.map((x, i) => (
          <li key={x.id} class={`${sel === x.id ? 'on' : ''} ${x.id === 'rmu' ? 'you' : ''}`}>
            <button onClick={() => setSel(x.id)} aria-pressed={sel === x.id}>
              <span class="j-ico"><StageIcon k={x.icon} /></span>
              <span class="j-txt"><b>{L(x.title)}</b><small dir="auto">{L(x.voltage)}</small></span>
              {x.id === 'rmu' && <span class="chip">{t('ws_youAreHere')}</span>}
            </button>
            {i < STAGES.length - 1 && <span class="j-flow" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <article class="ws-card" aria-live="polite">
        <span class="goal-k">{L(s.voltage)}</span>
        <h2>{L(s.title)}</h2>
        <h3>{t('ws_what')}</h3><p>{L(s.what)}</p>
        <h3>{t('ws_why')}</h3><p>{L(s.why)}</p>
        {s.game && <p class="term">{L(s.game)}</p>}
        <p class="src">{t('ws_source')}: <bdi>{s.src}</bdi> · {t(`ws_lbl${s.label}`)}</p>
      </article>
    </div>
  );
}
