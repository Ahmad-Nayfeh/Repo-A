import { useState } from 'preact/hooks';
import { CASES, DEFECTS, type SldCase } from './sldCases';
import { Sld } from './Sld';
import { lang, t } from '../i18n/i18n';
import { Icon } from '../ui/icons';
import { complete, unlock, addIncident, closeIncident } from './store';
import { codexById } from './codex';

const L = (x: { ar: string; en: string }) => (lang.value === 'ar' ? x.ar : x.en);

/**
 * Design-review job (D-027, research/17 §4): the player marks what is wrong on a customer/SEC SLD, then approves or
 * rejects. Feedback names each rule, its source and what would happen in the network. A wrong approval becomes an
 * incident in the work-order inbox (consequence carried into operation).
 */
export function Review({ id, go }: { id: string; go: (h: string) => void }) {
  const c = CASES.find((x) => x.id === id) ?? CASES[0]!;
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<null | { verdict: 'approve' | 'reject'; correct: boolean; missed: string[]; wrong: string[] }>(null);
  const toggle = (k: string) => { if (result) return; const m = new Set(marked); if (m.has(k)) m.delete(k); else m.add(k); setMarked(m); };
  const targets = new Set(c.defects.map((d) => d.target));
  const submit = (verdict: 'approve' | 'reject') => {
    const missed = [...targets].filter((x) => !marked.has(x)), wrong = [...marked].filter((x) => !targets.has(x));
    const correct = c.defects.length === 0 ? verdict === 'approve' : verdict === 'reject' && missed.length === 0;
    setResult({ verdict, correct, missed, wrong });
    unlock('sld-symbols', 'sec-config', ...c.defects.map((d) => DEFECTS[d.defect].codex));
    if (correct) { complete(`sld:${c.id}`, 10 * c.level); closeIncident(c.id); }
    if (verdict === 'approve' && c.defects.length > 0) addIncident(c.id);
  };
  const idx = CASES.indexOf(c), next = CASES[idx + 1];
  return (
    <div class="review">
      <header class="ws-head">
        <button class="ghost icon-only" onClick={() => go('#/control')} aria-label={t('menu')}><Icon name="menu" size={22} /></button>
        <div><span class="goal-k">{t('job_review')} · {t('lvl', { n: c.level })} · {c.owner === 'sec' ? t('owner_sec') : t('owner_cust')}</span><h1>{L(c.title)}</h1></div>
      </header>
      <p class="lead2">{L(c.brief)} {t('rv_how')}</p>
      <Sld units={c.units} txKVA={c.txKVA} marked={marked} onToggle={toggle} settings={c.settings} readOnly={!!result} highlight={result ? targets : undefined} />
      {!result && <div class="btns">
        <button class="primary" onClick={() => submit('reject')}><Icon name="x" size={18} /> {t('rv_reject', { n: marked.size })}</button>
        <button onClick={() => submit('approve')}><Icon name="check" size={18} /> {t('rv_approve')}</button>
      </div>}
      {result && <Feedback c={c} r={result} />}
      {result && <div class="btns">
        {next ? <button class="primary" onClick={() => go(`#/review?c=${next.id}`)}>{t('rv_next')}</button> : <button class="primary" onClick={() => go('#/control')}>{t('rv_done')}</button>}
        <button onClick={() => { setResult(null); setMarked(new Set()); }}>{t('rv_retry')}</button>
        <button onClick={() => go('#/codex')}>{t('codex')}</button>
      </div>}
    </div>
  );
}

function Feedback({ c, r }: { c: SldCase; r: { verdict: string; correct: boolean; missed: string[]; wrong: string[] } }) {
  return (
    <section class={`guide ${r.correct ? 'win' : ''}`} aria-live="polite">
      <p class="big-win" style={r.correct ? '' : 'color: var(--off)'}>{r.correct ? t('rv_right') : t('rv_wrongAns')}</p>
      {c.defects.length === 0 && <p>{t('rv_clean')}</p>}
      {r.verdict === 'approve' && c.defects.length > 0 && <p class="warn-text">{t('rv_incident')}</p>}
      {r.wrong.length > 0 && <p class="muted">{t('rv_falseMarks', { list: r.wrong.join(', ') })}</p>}
      <ul class="defects">
        {c.defects.map((d, i) => {
          const D = DEFECTS[d.defect];
          return (
            <li key={i} class={r.missed.includes(d.target) ? 'missed' : 'found'}>
              <b><bdi>{d.target}</bdi> · {L(D.rule)}</b>
              <p><span class="goal-k">{t('rv_consequence')}</span> {L(D.consequence)}</p>
              <p class="src">{t('ws_source')}: <bdi>{D.src}</bdi> · {t(`ws_lbl${D.label}`)} · {t('codex')}: {L(codexById.get(D.codex)!.title)}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
