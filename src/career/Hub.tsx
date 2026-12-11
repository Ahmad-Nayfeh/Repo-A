import { profile, certsOf } from './store';
import { CASES } from './sldCases';
import { CODEX } from './codex';
import { t, lang, fmt, noun } from '../i18n/i18n';
import { Icon } from '../ui/icons';
import { bidi } from '../lab/kit/bidi';
import { TRAINING } from '../ui/session';
import { generateScenario } from '../engine/scenario/district';
import { reviewCount } from '../review/live';
import { minutesFor } from '../review/schedule';

/**
 * Control room (D-027): one work-order inbox for every activity in the same city (research/16 C: PCBS/CMS inbox,
 * MSFS certifications, KSP persistence). Jobs: incidents caused by earlier approvals, lessons (operator
 * certification), design reviews, inspections, protection, the daily shift.
 */
export function Hub({ go }: { go: (h: string) => void }) {
  void lang.value;
  const p = profile.value;
  const certs: string[] = certsOf(p);
  const done = (j: string) => p.done.includes(j);
  const jobs: { key: string; icon: string; kind: string; title: string; detail: string; href: string; xp: number; urgent?: boolean; count?: number }[] = [];
  for (const inc of p.incidents) {
    const c = CASES.find((x) => x.id === inc); if (!c) continue;
    jobs.push({ key: `inc-${inc}`, icon: 'bolt', kind: t('job_incident'), title: t('inc_title', { t: lang.value === 'ar' ? c.title.ar : c.title.en }), detail: t('inc_detail'), href: `#/review?c=${inc}`, xp: 0, urgent: true });
  }
  const lessons = [{ id: 'lesson1', href: '#/tutorial', title: t('lesson1') }, ...TRAINING.map((_, i) => ({ id: `lesson${i + 2}`, href: `#/training?t=${i}`, title: `${t('lessonN', { n: i + 2 })} · ${t(`trDesc${i}`)}` }))];
  const nextLesson = lessons.find((l) => !done(l.id));
  if (nextLesson) jobs.push({ key: nextLesson.id, icon: 'play', kind: t('job_lesson'), title: nextLesson.title, detail: t('job_lessonD'), href: nextLesson.href, xp: 10 });
  const maxLevel = certs.includes('reviewer') ? 3 : certs.includes('op1') ? 2 : 1;
  const nextCase = CASES.find((c) => !done(`sld:${c.id}`) && c.level <= maxLevel);
  if (nextCase) jobs.push({ key: `sld-${nextCase.id}`, icon: 'permit', kind: t('job_review'), title: lang.value === 'ar' ? nextCase.title.ar : nextCase.title.en, detail: `${t('lvl', { n: nextCase.level })} · ${nextCase.owner === 'sec' ? t('owner_sec') : t('owner_cust')}`, href: `#/review?c=${nextCase.id}`, xp: 10 * nextCase.level });
  const sc = generateScenario(TRAINING[0]!.seed, TRAINING[0]!.difficulty, TRAINING[0]!.overrides);
  const nextRmu = sc.sites.find((x) => x.kind === 'rmu' && !done(`inspect:${x.id}`));
  if (nextRmu) jobs.push({ key: `ins-${nextRmu.id}`, icon: 'eye', kind: t('job_inspect'), title: t('ins_job', { id: nextRmu.id }), detail: t('ins_jobD'), href: `#/inspect?s=${nextRmu.id}`, xp: 15 });
  if (certs.includes('op1') && !done('grading')) jobs.push({ key: 'prot', icon: 'bolt', kind: t('job_protection'), title: t('grading'), detail: t('job_protD'), href: '#/grading?s=1', xp: 20 });
  // spaced, mixed review (D-067): one card, only when something is due; a count, no reminder, no XP
  const nRecall = reviewCount();
  if (nRecall > 0) jobs.push({ key: 'recall', icon: 'book', kind: t('job_recall'), title: t('recall_title'), detail: t('recall_detail', { n: fmt(nRecall), m: fmt(minutesFor(nRecall)) }), href: '#/recall', xp: 0, count: nRecall });
  const all = ['op1', 'switching', 'inspector', 'reviewer', 'protection'];
  const nextCert = all.find((c) => !certs.includes(c));
  return (
    <div class="hub">
      <section class="ds-card hub-top" aria-labelledby="hub-rank-h">
        <div class="hub-rank">
          <svg class="rank-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" /><circle class="fill" cx="22" cy="22" r="18" style={{ strokeDasharray: `${((certs.length / all.length) * 113.1).toFixed(1)} 200` }} /></svg>
          <div class="hub-rank-txt">
            <h2 id="hub-rank-h">{bidi(t('hub_rank', { xp: fmt(p.xp) }))}</h2>
            <p class="small muted" data-test="rank-sum">{t('hub_certN', { d: fmt(certs.length), t: fmt(all.length), u: noun(all.length, 'cert') })}{nextCert ? <> · {t('hub_certNext', { c: t(`cert_${nextCert}`) })}</> : null}</p>
          </div>
        </div>
        <a class="ds-btn" href="#/codex"><Icon name="book" size={18} /> {t('codex')} <bdi class="num" dir="ltr">{fmt(p.codex.length)}/{fmt(CODEX.length)}</bdi></a>
        <details class="hub-certs">
          <summary><Icon name="chev" size={16} class="disc" /> {t('hub_certs')}</summary>
          <ul class="certs" aria-label={t('hub_certs')}>
            {all.map((c) => <li key={c} class={certs.includes(c) ? 'on' : ''}><Icon name={certs.includes(c) ? 'check' : 'lock'} size={14} /> {t(`cert_${c}`)}</li>)}
          </ul>
        </details>
      </section>
      <section class="ds-section" aria-labelledby="hub-inbox-h">
        <h2 class="ds-section-h" id="hub-inbox-h">{t('hub_inbox')}</h2>
        <ol class="inbox ds-grid ds-grid-2">
          {jobs.map((j) => (
            <li key={j.key} class={j.urgent ? 'urgent' : ''}>
              <button class="ds-card job" onClick={() => go(j.href)}>
                <span class="jb-ico" aria-hidden="true"><Icon name={j.icon} size={20} /></span>
                <span class="jb-txt"><small class="jb-kind">{j.kind}</small><b>{bidi(j.title)}</b><small class="muted">{bidi(j.detail)}</small></span>
                {j.xp > 0 && <span class="chip jb-xp"><bdi dir="ltr">+{fmt(j.xp)}</bdi></span>}
                {j.count !== undefined && <span class="chip jb-xp" data-test="recall-count" aria-hidden="true">{fmt(j.count)}</span>}
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
