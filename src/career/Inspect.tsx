import { useMemo, useState } from 'preact/hooks';
import { GameSession } from '../ui/session';
import { ThreeView, webglOk } from '../ui/ThreeView';
import { NetworkView } from '../ui/NetworkView';
import { ScadaPanel } from '../ui/Scada';
import { Sld } from './Sld';
import { lang, t } from '../i18n/i18n';
import { PageHead } from '../ui/PageHead';
import { bidi } from '../lab/kit/bidi';
import { complete, unlock } from './store';
import { codexById } from './codex';
import { TRAINING } from '../ui/session';
import { Icon } from '../ui/icons';

const L = (x: { ar: string; en: string }) => (lang.value === 'ar' ? x.ar : x.en);
interface Q { q: { ar: string; en: string }; options: { ar: string; en: string }[]; answer: number; codex: string[] }

/**
 * Inspection job (D-027, research/16 C "examine view"): walk up to an RMU in the same city, read its nameplate and
 * functional-unit diagram, look at its RTU points, and answer three questions. Facts: research/15 (R15-01/-03).
 */
export function Inspect({ site, go }: { site: string; go: (h: string) => void }) {
  const tr = TRAINING[0]!;
  const s = useMemo(() => new GameSession({ mode: 'training', training: 0, seed: tr.seed, difficulty: tr.difficulty, ghost: true, calm: true }), []);
  const st = s.scenario.sites.find((x) => x.id === site) ?? s.scenario.sites.find((x) => x.kind === 'rmu')!;
  const [ans, setAns] = useState<(number | null)[]>([null, null, null]);
  const three = webglOk(); // inspection is about seeing the real equipment: always 3D when the device can
  const flagSw = s.sim.net.switches.find((x) => x.id === `${st.id}-L`)!;
  const bank: Q[] = [
    { q: { ar: 'أي دائرة في هذه الـRMU عليها مرحّل الحماية؟', en: 'Which circuit of this RMU carries the protection relay?' },
      options: [{ ar: 'الدائرة 1 (مفتاح حلقة LBS)', en: 'Circuit 1 (ring LBS)' }, { ar: 'الدائرة 2 (قاطع المحوّل CB)', en: 'Circuit 2 (transformer CB)' }, { ar: 'الدائرة 3 (مفتاح حلقة LBS)', en: 'Circuit 3 (ring LBS)' }], answer: 1, codex: ['cb', 'lbs', 'relay'] },
    { q: { ar: `علم الدائرة 1 لونه ${flagSw.closed ? 'أحمر' : 'أخضر'}. ماذا يعني؟`, en: `Circuit 1's flag is ${flagSw.closed ? 'red' : 'green'}. What does it mean?` },
      options: [{ ar: 'موصول (ON)', en: 'ON' }, { ar: 'مفصول (OFF)', en: 'OFF' }, { ar: 'مؤرَّض (EARTH)', en: 'EARTH' }], answer: flagSw.closed ? 0 : 1, codex: ['flags', 'three-pos'] },
    { q: { ar: 'من جهة مخطط الـRMU، إشارة «انخفاض الغاز» إلى الـRTU هي…', en: 'Seen from the RMU schematic, the "Gas low" signal to the RTU is a…' },
      options: [{ ar: 'دخل رقمي (DI)', en: 'Digital input (DI)' }, { ar: 'خرج رقمي (DO)', en: 'Digital output (DO)' }, { ar: 'قياس تماثلي (AI)', en: 'Analog input (AI)' }], answer: 0, codex: ['di-do', 'sf6'] },
    { q: { ar: 'مؤشر SF6 في المنطقة الصفراء. ماذا يُمنع في الـRMU الذكية؟', en: 'The SF6 gauge is in the yellow zone. What does a smart RMU block?' },
      options: [{ ar: 'لا شيء', en: 'Nothing' }, { ar: 'الإغلاق', en: 'Closing' }, { ar: 'كل تشغيل وحتى الفصل', en: 'All operation, even tripping' }], answer: 1, codex: ['sf6'] },
    { q: { ar: 'هل يمكن نقل مفتاح الحلقة مباشرة من «موصول» إلى «تأريض»؟', en: 'Can a ring switch go straight from ON to EARTH?' },
      options: [{ ar: 'نعم', en: 'Yes' }, { ar: 'لا، التعشيق يمنع ذلك', en: 'No, interlocks forbid it' }], answer: 1, codex: ['three-pos', 'interlock-kinds'] },
    { q: { ar: 'لماذا لا يوضع مرحّل حماية على مفتاح LBS؟', en: 'Why is there no relay on an LBS?' },
      options: [{ ar: 'لأنه لا يستطيع قطع تيار القصر', en: 'It cannot break short-circuit current' }, { ar: 'لأنه لا يحمل التيار', en: 'It cannot carry current' }, { ar: 'لأن المرحّل غالٍ', en: 'Relays are expensive' }], answer: 0, codex: ['lbs'] },
  ];
  const k = s.scenario.sites.indexOf(st) % 3;
  const qs = [bank[0 + (k === 2 ? 5 : 0)]!, bank[1]!, bank[2 + (k === 1 ? 1 : k === 2 ? 2 : 0)]!];
  const done = ans.every((a) => a !== null);
  const allRight = qs.every((q, i) => ans[i] === q.answer);
  const pick = (i: number, o: number) => {
    if (ans[i] !== null) return;
    const n = [...ans]; n[i] = o; setAns(n);
    unlock(...qs[i]!.codex);
    if (n.every((a) => a !== null) && qs.every((q, j) => n[j] === q.answer)) complete(`inspect:${st.id}`, 15);
  };
  const others = s.scenario.sites.filter((x) => x.kind === 'rmu' && x.id !== st.id && x.remote);
  return (
    <div class="inspect ds-page screen">
      <PageHead crumbs={[{ href: '#/control', label: t('nav_home') }]} kicker={t('job_inspect')} title={t('rmu', { id: st.id })} />
      <div class="ins-grid">
        <section class="map2">{three ? <ThreeView close s={s} selection={{ kind: 'site', id: st.id }} onSelect={(x) => x?.kind === 'site' && x.id.startsWith('R') && go(`#/inspect?s=${x.id}`)} /> : <NetworkView s={s} selection={{ kind: 'site', id: st.id }} onSelect={() => {}} ringFilter={null} />}</section>
        <aside class="ins-side">
          <div class="card-panel">
            <h3>{t('ins_plate')}</h3>
            <table class="points"><tbody>
              <tr><th>{t('ins_type')}</th><td dir="ltr">LBS - CB - LBS (2L1T)</td></tr>
              <tr><th>{t('ins_rating')}</th><td>{bidi('13.8 kV / 17.5 kV · 60 Hz · 21 kA 1 s')}</td></tr>
              <tr><th>{t('ins_currents')}</th><td>{bidi(t('ins_currentsV'))}</td></tr>
              <tr><th>{t('ins_tx')}</th><td>{bidi(`${st.kva} kVA · 13.8/0.4 kV · Dyn11`)}</td></tr>
              <tr><th>{t('ins_ctrl')}</th><td>{st.remote ? t('automated') : t('manual')}</td></tr>
            </tbody></table>
            <p class="src">{t('ws_source')}: <bdi dir="ltr">R15-01 (32-SDMS-01 Rev.03)</bdi> · {t('ws_lblV')}</p>
          </div>
          <div class="card-panel">
            <h3>{t('ins_sld')}</h3>
            <Sld readOnly marked={new Set()} txKVA={st.kva ?? 1000} units={[{ id: 'C1', kind: 'LBS', role: 'ring', earth: 'E2', efi: true }, { id: 'C2', kind: 'CB', role: 'tx', relay: { ct: true, trip: true }, earth: 'E2' }, { id: 'C3', kind: 'LBS', role: 'ring', earth: 'E2' }]} />
          </div>
        </aside>
      </div>
      <section class="card-panel quiz">
        <h3>{t('ins_quiz')}</h3>
        {qs.map((q, i) => (
          <div key={i} class="q">
            <p class="q-stem"><b>{i + 1}.</b> {bidi(L(q.q))}</p>
            <div class="q-opts">{q.options.map((o, j) => <button key={j} class={ans[i] === null ? '' : j === q.answer ? 'right' : ans[i] === j ? 'wrong' : ''} onClick={() => pick(i, j)} disabled={ans[i] !== null && j !== ans[i] && j !== q.answer}>{bidi(L(o))}</button>)}</div>
            {ans[i] !== null && <p class="term">{bidi(L(codexById.get(q.codex[0]!)!.body))}</p>}
          </div>
        ))}
        {done && <p class={allRight ? 'big-win' : 'warn-text'}>{allRight ? t('ins_pass') : t('ins_fail')}</p>}
        {done && <div class="q-next">{others.slice(0, 3).map((o) => <button key={o.id} onClick={() => go(`#/inspect?s=${o.id}`)}>{bidi(t('ins_next', { id: o.id }))}</button>)}<button onClick={() => go('#/codex')}><Icon name="book" size={18} /> {t('codex')}</button></div>}
      </section>
      {st.remote && <section class="card-panel"><ScadaPanel s={s} sel={{ kind: 'site', id: st.id }} onSelect={() => {}} /></section>}
    </div>
  );
}
