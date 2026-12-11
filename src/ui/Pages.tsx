import { isNativeApp, SITE_PAGE } from '../native';
import { useState } from 'preact/hooks';
import { t, fmt } from '../i18n/i18n';
import { dailyResult, todayUTC, dailyCondition } from './daily';
import { ENGINE_VERSION } from '../engine/version';
import type { Difficulty } from '../engine/scenario/district';
import { store } from '../i18n/i18n';
import { Icon, Stars } from './icons';
import { Hub } from '../career/Hub';
import { PageHead } from './PageHead';
import { profile } from '../career/store';
import { bidi } from '../lab/kit/bidi';

/** #/control — the control room, one place on the district map (redesign prototype): lessons, work orders, modes. */
export function ControlRoom({ go }: { go: (h: string) => void }) {
  const [diff, setDiff] = useState<Difficulty>('normal');
  const [seed, setSeed] = useState(() => String(1 + Math.floor(Math.random() * 99999)));
  const daily = dailyResult();
  const trainingStars = [0, 1, 2].map((i) => Number(store.get(`gs.training.${i}`) ?? 0));
  const tutDone = store.get('gs.tutorial') === '1' || profile.value.done.includes('lesson1');
  const nextLesson = !tutDone ? 0 : trainingStars.findIndex((x) => x === 0) + 1; // 0 = lesson 1 (tutorial); -1+1 = all done
  const lessonHref = (n: number) => (n === 0 ? '#/tutorial' : `#/training?t=${n - 1}`);
  return (
    <div class="home ds-page screen">
      <PageHead title={t('nav_home')} sub={t('control_sub')} actions={<>
        {nextLesson === 0 || nextLesson > 0
          ? <button class="primary" onClick={() => go(lessonHref(Math.max(0, nextLesson)))}><Icon name="play" size={18} /> {nextLesson <= 0 ? t('startLesson1', { len: t('lesson1_len') }) : `${t('continueLearning')}: ${t('lessonN', { n: nextLesson + 1 })}`}</button>
          : <button class="primary" onClick={() => go('#/daily')}><Icon name="play" size={18} /> {t('daily')}</button>}
        <a class="ds-btn" href={isNativeApp() ? `${SITE_PAGE}#video` : '../#video'}><Icon name="eye" size={18} /> {t('watchExplainer')}</a>
      </>} />
      <Hub go={go} />
      <section class="ds-section" aria-labelledby="modes-h">
        <h2 class="ds-section-h" id="modes-h">{t('moreModes')}</h2>
        <div class="cards ds-grid ds-grid-3">
          <article class="ds-card mode">
            <h3><span class="mode-ico" aria-hidden="true"><Icon name="clock" size={20} /></span>{t('daily')}</h3>
            <p class="muted">{bidi(t('dailyDesc'))}</p>
            <p class="small muted"><bdi dir="ltr">{todayUTC()}</bdi> · {t(`cond_${dailyCondition().id}`)}</p>
            <div class="mode-act">
              {daily ? <p><b>{t('dailyDone')}</b> · <Stars n={daily.stars} /> · {fmt(daily.cml)}</p>
                : <button onClick={() => go('#/daily')}>{t('play')}</button>}
            </div>
          </article>
          <article class="ds-card mode">
            <h3><span class="mode-ico" aria-hidden="true"><Icon name="bolt" size={20} /></span>{t('grading')}</h3>
            <p class="muted">{bidi(t('gradingDesc'))}</p>
            <div class="mode-act"><button onClick={() => go(`#/grading?s=${seed || '1'}`)}>{t('play')}</button></div>
          </article>
          <article class="ds-card mode">
            <h3><span class="mode-ico" aria-hidden="true"><Icon name="play" size={20} /></span>{t('freePlay')}</h3>
            <p class="muted">{t('freePlayDesc')}</p>
            <div class="mode-act">
              <div class="row">
                <label>{t('difficulty')} <select value={diff} onChange={(e) => setDiff((e.target as HTMLSelectElement).value as Difficulty)}>
                  {(['easy', 'normal', 'hard'] as const).map((d) => <option key={d} value={d}>{t(d)}</option>)}
                </select></label>
                <label>{t('seed')} <input inputMode="numeric" value={seed} onInput={(e) => setSeed((e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 9))} size={8} dir="ltr" /></label>
              </div>
              <button onClick={() => go(`#/play?v=${ENGINE_VERSION}&s=${seed || '1'}&d=${diff}`)}>{t('play')}</button>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
