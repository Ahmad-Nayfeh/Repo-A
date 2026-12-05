import { useState } from 'preact/hooks';
import { CODEX } from './codex';
import { profile } from './store';
import { lang, t } from '../i18n/i18n';
import { PageHead } from '../ui/PageHead';
import { bidi } from '../lab/kit/bidi';
import { STAGES } from '../workshop/bigpicture';

const L = (x: { ar: string; en: string }) => (lang.value === 'ar' ? x.ar : x.en);

/** Codex (D-027): the system journey (always open) and cards unlocked by doing jobs, each with source and label. */
export function CodexPage(_: { go: (h: string) => void }) {
  void profile.value;
  const [open, setOpen] = useState<string | null>(null);
  const have = new Set(profile.value.codex);
  const topics = ['system', 'rmu', 'protection', 'scada', 'safety', 'review'] as const;
  return (
    <div class="codex ds-page screen">
      <PageHead crumbs={null} title={t('codex')} sub={t('cx_count', { n: have.size, m: CODEX.length })}>
        <div class="cx-meter" role="progressbar" aria-label={t('codex')} aria-valuemin={0} aria-valuemax={CODEX.length} aria-valuenow={have.size}><i style={{ width: `${(100 * have.size) / Math.max(1, CODEX.length)}%` }} /></div>
      </PageHead>
      <section class="ds-section">
      <h2 class="ds-section-h">{t('ws_c1')}</h2>
      <ol class="journey compact">
        {STAGES.map((s) => (
          <li key={s.id}><details><summary><b>{L(s.title)}</b> <small>{bidi(L(s.voltage))}</small></summary><p>{L(s.what)}</p><p>{L(s.why)}</p>{s.game && <p class="term">{L(s.game)}</p>}<p class="src">{t('ws_source')}: {s.src} · {t(`ws_lbl${s.label}`)}</p></details></li>
        ))}
      </ol>
      </section>
      {topics.map((tp) => (
        <section key={tp} class="ds-section">
          <h2 class="ds-section-h">{bidi(t(`cx_${tp}`))}</h2>
          <div class="cx-grid">
            {CODEX.filter((c) => c.topic === tp).map((c) => have.has(c.id)
              ? <button key={c.id} class={`cx-card ${open === c.id ? 'open' : ''}`} onClick={() => setOpen(open === c.id ? null : c.id)} aria-expanded={open === c.id}>
                  <b>{bidi(L(c.title))}</b>
                  {open === c.id && <><span>{L(c.body)}</span><small class="src">{t('ws_source')}: <bdi>{c.src}</bdi> · {t(`ws_lbl${c.label}`)}</small></>}
                </button>
              : <div key={c.id} class="cx-card locked" aria-label={t('cx_locked')}><b>?</b><small>{t('cx_locked')}</small></div>)}
          </div>
        </section>
      ))}
    </div>
  );
}
