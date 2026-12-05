import { profile, certsOf } from './store';
import { CASES } from './sldCases';
import { CODEX } from './codex';
import { t, lang, fmt } from '../i18n/i18n';
import { Icon } from '../ui/icons';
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
  jobs.push({ key: 'daily', icon: 'clock', kind: t('job_shift'), title: t('daily'), detail: t('job_shiftD'), href: '#/daily', xp: 10 });
  const all = ['op1', 'switching', 'inspector', 'reviewer', 'protection'];
  return (
    <section class="hub card">
      <div class="hub-top">
        <div><span class="goal-k">{t('hub_title')}</span><h2>{t('hub_rank', { xp: fmt(p.xp) })}</h2></div>
        <button onClick={() => go('#/codex')}><Icon name="book" size={18} /> {t('codex')} · {fmt(p.codex.length)}/{fmt(CODEX.length)}</button>
      </div>
      <ul class="certs" aria-label={t('hub_certs')}>
        {all.map((c) => <li key={c} class={certs.includes(c) ? 'on' : ''}><Icon name={certs.includes(c) ? 'check' : 'lock'} size={14} /> {t(`cert_${c}`)}</li>)}
      </ul>
      <h3>{t('hub_inbox')}</h3>
      <ol class="inbox">
        {jobs.map((j) => (
          <li key={j.key} class={j.urgent ? 'urgent' : ''}>
            <button onClick={() => go(j.href)}>
              <span class="jb-ico"><Icon name={j.icon} size={20} /></span>
              <span class="jb-txt"><small>{j.kind}</small><b>{j.title}</b><small class="muted">{j.detail}</small></span>
              {j.xp > 0 && <span class="chip">+{fmt(j.xp)}</span>}
              {j.count !== undefined && <span class="chip" data-test="recall-count" aria-hidden="true">{fmt(j.count)}</span>}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
