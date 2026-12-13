import { useState } from 'preact/hooks';
import { t, lang, store, noun } from '../i18n/i18n';
import { Icon, LAB_ICON } from '../ui/icons';
import { ORDER, visibleLabs, type StartMode } from './registry';
import { RMU_CARDS } from '../rmu/places';
import { LAB_SKILLS, PROFICIENT, placeOfLab } from '../map/places';
import { ModePicker } from './ModePicker';
import { getEvidence } from './kit/evidence';
import { PageHead } from '../ui/PageHead';
import { bidi } from './kit/bidi';
import { getMode } from './Catalogue';

/** One line per lab for its card (D-078): short enough for two lines at every width; the lab page shows the full line. */
const SHORT: Record<string, { ar: string; en: string }> = {
  idmt: { ar: 'متى يفصل المرحّل، ولماذا يفصل الأقرب إلى العطل أولًا.', en: 'When a relay trips, and why the nearest one trips first.' },
  sc: { ar: 'كم يبلغ تيار العطل، ولماذا يختلف العطل الأرضي.', en: 'How large the fault current is, and why earth faults differ.' },
  '3ph': { ar: 'جهد الخط والطور، وتيار التعادل، وثبات القدرة الكلية.', en: 'Line and phase values, neutral current, constant total power.' },
  load: { ar: 'حرارة المحوّل في الصيف، وتقادم العزل، وشحن السيارات.', en: 'Transformer heat in summer, insulation ageing, EV charging.' },
  power: { ar: 'القدرات P و Q و S، وتصحيح معامل القدرة بالمكثّفات.', en: 'P, Q and S, and correcting the power factor with capacitors.' },
  rel: { ar: 'من ينقطع وكم، ومؤشرات الموثوقية، والعزل الآلي للعطل.', en: 'Who is off and for how long, the indices, automatic restoration.' },
  cable: { ar: 'أصغر مقطع ينجح في السعة وهبوط الجهد وتحمّل القصر.', en: 'The smallest section that passes rating, voltage drop and fault.' },
  earth: { ar: 'ارتفاع جهد الأرض، وجهد اللمس والخطوة، وقواعد السلامة.', en: 'Earth potential rise, touch and step voltage, the safety rules.' },
  pv: { ar: 'ارتفاع الجهد ظهرًا، والسعة الاستيعابية، ومنحنى البطة.', en: 'Voltage rise at noon, hosting capacity and the duck curve.' },
  tx: { ar: 'النسبة و uk، والمفاقيد، ومبدّل الجهد، والتشغيل المتوازي.', en: 'Ratio and uk, losses, the tap changer and parallel operation.' },
  tprot: { ar: 'لماذا يحتاج المحوّل مصهرًا، ثم قاطعًا ومرحّلًا ومحوّل تيار.', en: 'Why a transformer needs a fuse, then a breaker, relay and CT.' },
  ilock: { ar: 'أربعة أنواع من التعشيق: الميكانيكي والمفاتيح والكهربائي ومنطق الحجب.', en: 'Four kinds of interlock: mechanical, keys, electrical and blocking logic.' },
};

/** Skills of a lab at the proficient streak (src/lab/kit/evidence.ts), for the card's progress line. */
function labProgress(id: string): { done: number; tried: number; total: number; started: boolean } {
  const sk = LAB_SKILLS[id] ?? [];
  const ev = sk.map((k) => getEvidence(k));
  return { done: ev.filter((e) => e.streak >= PROFICIENT).length, tried: ev.filter((e) => e.n > 0).length, total: sk.length, started: ev.some((e) => e.n > 0) };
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
      <div data-test="mode-card"><ModePicker mode={mode} onPick={pick} test={(m) => `mode-${m}`} /></div>
      {sorted.length === 0 ? <p class="ds-card muted" data-test="lab-empty">{t('lab_none')}</p> : (
        <ul class="lab-list ds-grid ds-grid-2">
          {sorted.map((l) => {
            const g = labProgress(l.id);
            return (
              <li key={l.id}>
                <a class="ds-card lab-item" href={`#/lab/${l.id}`} data-test={`lab-${l.id}`}>
                  <span class="ds-card-title"><span class={`mp-ico t-${placeOfLab(l.id)}`} aria-hidden="true"><Icon name={LAB_ICON[l.id] ?? 'flask'} size={20} /></span><b>{bidi(t(`lab_${l.id}`))}</b></span>
                  <span class="ds-card-text">{bidi(lang.value === 'ar' ? SHORT[l.id]?.ar ?? '' : SHORT[l.id]?.en ?? '')}</span>
                  <span class="mp-prog">
                    <span class="mp-bar two" aria-hidden="true"><i class="tried" style={{ inlineSize: `${g.total ? (100 * Math.max(g.tried, g.done)) / g.total : 0}%` }} /><i style={{ inlineSize: `${g.total ? (100 * g.done) / g.total : 0}%` }} /></span>
                    <small>{g.started ? t('lab_prog', { d: g.done, t: g.total, u: noun(g.total, 'skill') }) : t('lab_prog0')}</small>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {rmu.length > 0 && (
        <section class="ds-section" aria-labelledby="lab-gal-h">
        <h2 class="ds-section-h" id="lab-gal-h">{t('lab_gallery_h')}</h2>
        <ul class={`lab-list ds-grid ${rmu.length % 3 === 0 && rmu.length % 2 !== 0 ? 'ds-grid-3' : 'ds-grid-2'}`} data-test="rmu-cards">
          {rmu.map((c) => {
            const [title, sub] = lang.value === 'ar' ? c.ar : c.en;
            return (
              <li key={c.id}>
                <a class="ds-card lab-item" href={c.href} data-test={`place-${c.id}`}>
                  <span class="ds-card-title"><span class={`mp-ico t-${c.id.startsWith('gallery') ? 'gallery' : 'field'}`} aria-hidden="true"><Icon name={c.id.startsWith('gallery') ? 'cube' : 'rmu'} size={20} /></span><b>{bidi(title)}</b></span>
                  <span class="ds-card-text">{bidi(/[.!؟]$/.test(sub) ? sub : `${sub}.`)}</span>
                  <span class="mp-prog lab-kind"><Icon name={c.id.startsWith('gallery') ? 'cube' : 'permit'} size={14} /><small>{t(c.id.startsWith('gallery') ? 'lab_kind3d' : 'lab_kindField')}</small></span>
                </a>
              </li>
            );
          })}
        </ul>
        </section>
      )}
    </div>
  );
}

export default Catalogue;
