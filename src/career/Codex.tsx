import { useState } from 'preact/hooks';
import { CODEX } from './codex';
import { profile } from './store';
import { lang, t, fmt, noun, store } from '../i18n/i18n';
import { labOpen, type LabId } from '../lab/registry';
import { PageHead } from '../ui/PageHead';
import { Icon, LAB_ICON } from '../ui/icons';
import { bidi } from '../lab/kit/bidi';
import { STAGES } from '../workshop/bigpicture';
import { Note } from '../lab/kit/template';
import { teachingStation } from '../journey/concepts';
import { UNITS } from '../path/path';
import { stationTitle } from '../path/titles';

/** D-106: each entry links back to the path station that teaches it (the encyclopedia is for looking things up). */
const TAUGHT = { ar: 'تُشرح في المسار: {t}', en: 'Taught on your path: {t}' };
const STEP = { ar: '{t}، الخطوة {n}', en: '{t}, step {n}' };
function Taught({ k }: { k: string }) {
  const at = teachingStation(k);
  const st = at && UNITS.flatMap((u) => u.stations).find((x) => x.id === at.station);
  if (!at || !st) return null;
  const name = at.step ? L(STEP).replace('{t}', stationTitle(st)).replace('{n}', String(at.step)) : stationTitle(st);
  return <p class="cx-taught"><a href={at.href} data-test={`taught-${k}`}><Icon name="chev" size={14} class="flip-rtl" /> {bidi(L(TAUGHT).replace('{t}', name))}</a></p>;
}

const L = (x: { ar: string; en: string }) => (lang.value === 'ar' ? x.ar : x.en);

/**
 * Codex (D-027): the system journey (always open) and cards unlocked by doing jobs, each with source and label.
 * Review design-r1: each group shows its unlocked cards in an even grid (an odd last card spans), the card body opens
 * under the grid instead of stretching one cell, and the locked cards of a group are one row, not a field of «?» boxes.
 */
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
            <li key={s.id}><details><summary><span class="j-txt"><b>{bidi(L(s.title))}</b> <small>{bidi(L(s.voltage))}</small></span><Icon name="chev" size={16} class="disc" /></summary><p>{bidi(L(s.what))}</p><p>{bidi(L(s.why))}</p>{s.game && <p class="term">{bidi(L(s.game))}</p>}<p class="src">{t('ws_source')}: <bdi dir="ltr">{s.src}</bdi> · {t(`ws_lbl${s.label}`)}</p><Taught k={`stage:${s.id}`} /></details></li>
          ))}
        </ol>
      </section>
      {topics.map((tp) => {
        const cards = CODEX.filter((c) => c.topic === tp);
        const got = cards.filter((c) => have.has(c.id)), locked = cards.length - got.length;
        const cur = got.find((c) => c.id === open);
        return (
          <section key={tp} class="ds-section cx-group">
            <h2 class="ds-section-h">{bidi(t(`cx_${tp}`))}</h2>
            {got.length > 0 && (
              <div class="cx-grid even">
                {got.map((c) => (
                  <button key={c.id} class={`cx-card ${open === c.id ? 'open' : ''}`} onClick={() => setOpen(open === c.id ? null : c.id)} aria-expanded={open === c.id}>
                    <b>{bidi(L(c.title))}</b><Icon name="chev" size={16} class="disc" />
                  </button>
                ))}
              </div>
            )}
            {cur && (
              <div class="ds-card cx-detail" role="region" aria-label={L(cur.title)}>
                <h3>{bidi(L(cur.title))}</h3>
                <p>{bidi(L(cur.body))}</p>
                {cur.note && <Note kind={cur.note.kind} test="cx-note"><p>{bidi(L(cur.note.text))}</p></Note>}
                <p class="src">{t('ws_source')}: <bdi dir="ltr">{cur.src}</bdi> · {t(`ws_lbl${cur.label}`)}</p>
                <Taught k={`card:${cur.id}`} />
                {cur.lab && labOpen(cur.lab as LabId, store.get('gs.dev.labs') === '1') && <a class="ds-btn" href={`#/lab/${cur.lab}`} data-test={`cx-lab-${cur.lab}`}><Icon name={LAB_ICON[cur.lab] ?? 'flask'} size={16} /> {bidi(t(`lab_${cur.lab}`))}</a>}
              </div>
            )}
            {locked > 0 && (
              <p class="cx-locked" aria-label={t('cx_locked')}>
                <span class="cx-lock-ico" aria-hidden="true"><Icon name="lock" size={18} /></span>
                <span><b>{t('cx_lockedN', { n: fmt(locked), u: noun(locked, 'card') })}</b><small>{t('cx_locked')}</small></span>
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
