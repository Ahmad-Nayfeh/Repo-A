import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { CURVES, elementTime, type ElementSetting } from '../../engine/protection';
import { marginSweep } from '../../engine/coordination';
import { ggGate } from '../../engine/fuse';
import { splitmix32 } from '../../engine/rng';
import type { CurveId } from '../../engine/model';
import { PR } from '../../data/constants';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LogLog, logspace, type Series } from '../kit/LogLog';
import { Formula } from '../kit/Formula';
import { SourceChip, Challenge, Quiz, FadedSteps, tx, type NStep, type Text, type WrongEntry, type WInput, RxS, SymProse, bidi } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, VariantTable } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { itemTried } from '../kit/FromShift';
import { store } from '../../i18n/i18n';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import F from './idmt.texmap';
import FL from './live.texmap';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED, VARIANTS } from './teach';
import { S, C2, Q3, CH, CHAIN_IDMT } from './strings';
import { ButSoChain, ButSoTable, useChain } from '../kit/ButSoChain';
import { gameFault, maxFault, lvFaultMv, steps, minTms, F_GAME, T_CB, CTI, INT } from './model';

/**
 * IDMT and grading lab, built from docs/labs/idmt.md (procedure lab: worked examples with backward fading first).
 * Every number is computed here by the engine (protection.ts, coordination.ts, shortcircuit.ts); tests/unit/idmt-lab.test.ts
 * pins them to the spec.
 */
const T_RELAY: ElementSetting = { curve: 'IEC_SI', pickupA: 120, tms: 0.15 };
const s3 = (x: number) => num(x, 3);

/** The worked time at one current (teaching rule 4, D-099): every input first with its source, then the steps. */
const inE = (iA: number, km: number): WInput[] => [
  { sym: 'I', value: num(iA, 0), unit: 'A', src: 'study', note: { ar: `(عطل ثلاثي عند ${km} km، حساب اللعبة)`, en: `(three-phase fault at ${km} km, the game call)` } },
  { sym: 'I_s', value: '400', unit: 'A', src: 'settings' }, { sym: 'TMS', value: '0.1', unit: '', src: 'settings' },
  { sym: 'k', value: '0.14', unit: 's', src: 'standard', note: { ar: '(SI)', en: '(SI)' } }, { sym: 'α', value: '0.02', unit: '', src: 'standard' },
  { sym: 'M_max', value: '20', unit: '', src: 'manual', chip: PR.mCap }, { sym: 't_CB', value: num(T_CB, 2), unit: 's', src: 'datasheet' },
];
function eSteps(iA: number): NStep[] {
  const r = steps(F_GAME, iA);
  return [
    { label: S.sM, sym: 'M = I/I_s', formula: `${num(iA, 0)}/400`, value: r.M, unit: '', frac: 2 },
    { label: S.sCap, sym: 'M′ = min(M, M_max)', formula: `min(${num(r.M, 2)}, 20)`, value: r.Mc, unit: '', frac: 2, note: r.capped ? S.capNote : S.noCapNote },
    { label: S.sDen, sym: 'M′^α − 1', formula: `${num(r.Mc, 2)}^0.02 − 1`, value: r.den, unit: '', frac: 5 },
    { label: S.sT, sym: 't = TMS·k/(M′^α − 1)', formula: `0.1 × 0.14/${num(r.den, 5)}`, value: r.t, unit: 's', frac: 4 },
    { label: S.sClear, sym: 't_c = t + t_CB', formula: `${num(r.t, 4)} + ${num(T_CB, 2)}`, value: r.clear, unit: 's', frac: 3 },
  ];
}

/** Set-by-entry grading challenge (C5/C6/C7b): F's TMS on a slider, the margin sweep decides. */
function GradeChallenge({ id, down, iMax, prompt, wrong, okNote, skill = 'idmt.cti', marks = [] }: { id: string; down: ElementSetting; iMax: number; prompt: string; wrong?: Record<number, Text>; okNote?: Text; skill?: string; marks?: { x: number; cls: string; label: string }[] }) {
  const [tms, setTms] = useState(0.1);
  const [res, setRes] = useState<ReturnType<typeof marginSweep> | null>(null);
  const [n, setN] = useState(0);
  const opt = useMemo(() => minTms(down, { curve: 'IEC_SI', pickupA: 400 }, iMax), [down, iMax]);
  const up: ElementSetting = { curve: 'IEC_SI', pickupA: 400, tms };
  const over = Number.isFinite(opt) ? Math.round((tms - opt) / 0.025) : 0;
  // a pass counts only within one step of the optimum (spec accepts one step over; D-037: a maxed slider never counts)
  const check = () => { const r = marginSweep(down, up, iMax, { ctiS: CTI }); setRes(r); if (n === 0) recordEvidence(skill, r.ok && over <= 1, id); setN(n + 1); };
  const xs = logspace(100, 20000, 140);
  return (
    <section class="k-chal">
      <p>{bidi(prompt)}</p>
      <LogLog x={[100, 20000]} y={[0.01, 100]} xLabel={tx(S.xAxis)} yLabel={tx(S.yAxis)} title={tx(S.plotT)} desc={`${tx(S.Tr)}, ${tx(S.F)} TMS ${num(tms, 3)}`}
        series={[{ id: 't', pts: xs.map((x) => [x, elementTime(down, x)]), cls: 'c1', label: tx(S.Tr) }, { id: 'f', pts: xs.map((x) => [x, elementTime(up, x)]), cls: 'c2', label: tx(S.F) }]}
        bands={[{ x0: down.pickupA, x1: 1.1 * down.pickupA, cls: 'c1' }, { x0: 400, x1: 440, cls: 'c2' }]}
        markers={[{ x: iMax, cls: 'c3', label: `Imax ${num(iMax, 0)} A` }, ...marks, ...(res ? [{ x: res.worst.iA, cls: 'c4', label: tx(S.worst) }] : [])]} />
      <Slider label={`TMS (${tx(S.F)})`} value={tms} min={0.05} max={1} step={0.025} unit="" frac={3} onChange={(v) => { setTms(Math.round(v * 1000) / 1000); setRes(null); }} />
      <button class="primary" onClick={check}><RxS t={S.check} /></button>
      {res && (
        <div role="status" class={`k-fb ${res.ok ? 'ok' : 'no'}`}>
          <b>{res.ok ? (over > 1 ? `${tx(S.over(over))} ${num(opt, 3)}` : over === 1 ? `${tx(S.overOk)} ${num(opt, 3)}` : tx(S.okAll)) : tx(S.failAt)}</b>
          {res.ok && over <= 1 && okNote && <p><RxS t={okNote} /></p>}
          <p><RxS t={S.worst} /> <bdi class="k-ltr">{num(res.worst.margin, 3)} s</bdi> <RxS t={S.at} /> <bdi class="k-ltr">{num(res.worst.iA, 0)} A</bdi> - <RxS t={S.need} /> <bdi class="k-ltr">≥ {num(CTI, 2)} s</bdi> <SourceChip c={PR.cti} /></p>
          {!res.ok && wrong?.[Math.round(tms * 1000)] && <p><RxS t={wrong[Math.round(tms * 1000)]!} /></p>}
        </div>
      )}
      {n >= 3 && !res?.ok && Number.isFinite(opt) && <p class="k-note"><RxS t={S.showSol} />: TMS {num(opt, 3)} - <RxS t={S.g} /> («افهم»)</p>}
    </section>
  );
}

/** C4: three rule lamps for the tee-off relay. */
function TeeSettings() {
  const [is, setIs] = useState(80);
  const [tms, setTms] = useState(0.1);
  const [done, setDone] = useState(false);
  const [n, setN] = useState(0);
  const s: ElementSetting = { curve: 'IEC_SI', pickupA: is, tms };
  const lv = lvFaultMv(2);
  const lamps = [[S.lampLoad, is >= 1.5 * INT, S.failRule.load], [S.lampInrush, elementTime(s, 12 * INT) > 0.1, S.failRule.inrush], [S.lampLv, elementTime(s, lv) >= 0.4, S.failRule.lv]] as const;
  const all = lamps.every((l) => l[1]);
  // judged on commit only (D-037): the lamps show the last checked state, not the live one
  const [shown, setShown] = useState<readonly boolean[] | null>(null);
  const check = () => { if (n === 0) recordEvidence('idmt.settings', all, 'idmt.c4'); setN(n + 1); setDone(all); setShown(lamps.map((l) => l[1])); };
  return (
    <section class="k-chal">
      <p><RxS t={S.c4} /></p>
      <Slider label={tx(S.setting)} value={is} min={50} max={200} step={10} unit="A" frac={0} onChange={(v) => { setIs(v); setDone(false); setShown(null); }} />
      <Slider label="TMS" value={tms} min={0.025} max={0.5} step={0.025} unit="" frac={3} onChange={(v) => { setTms(Math.round(v * 1000) / 1000); setDone(false); setShown(null); }} />
      <ul class="k-lamps">{lamps.map(([l], i) => { const ok = shown?.[i]; return <li key={i} class={ok ? 'on' : ''}><i aria-hidden="true" /><span><RxS t={l} /></span> <span class="sr">{ok === undefined ? '?' : ok ? '✓' : '✗'}</span></li>; })}</ul>
      <button class="primary" onClick={check}><RxS t={S.check} /></button>
      {n > 0 && <div role="status" class={`k-fb ${done ? 'ok' : 'no'}`}>{done ? <p><RxS t={S.c4ok} /></p> : lamps.filter((l) => !l[1]).map((l, i) => <p key={i}><RxS t={l[2]} /></p>)}</div>}
      {n >= 3 && !done && <p class="k-note"><RxS t={S.c4help} /></p>}
    </section>
  );
}

/** C7: predict (yes/no), then fix. */
function MixedCurves({ onTried }: { onTried?: () => void }) {
  const [a, setA] = useState<'yes' | 'no' | null>(null);
  const E: ElementSetting = { curve: 'IEC_EI', pickupA: 120, tms: 1.5 };
  return (
    <section class="k-chal">
      <p><RxS t={S.c7a} /></p>
      <Choices name="c7" value={a} options={[{ id: 'yes', label: tx(S.yes) }, { id: 'no', label: tx(S.no) }]} onChange={(v) => { if (!a) recordEvidence('idmt.curve', v === 'no', 'idmt.c7a'); setA(v as 'yes' | 'no'); onTried?.(); }} disabled={!!a} />
      {a && <p role="status" class={`k-fb ${a === 'no' ? 'ok' : 'no'}`}><RxS t={S.c7fb} /></p>}
      {a && <GradeChallenge id="idmt.c7b" down={E} iMax={maxFault(2)} prompt={tx(S.c7b)} skill="idmt.curve" marks={[{ x: 618, cls: 'c1', label: '618 A' }]} />}
    </section>
  );
}

/** Seeded numeric quiz item (Q1, Q2): new values on demand; worked solution after every answer. */
function SeededQ({ id, make }: { id: string; make: (r: () => number) => { prompt: string; enStem?: string; answer: number; unit: string; wrong: WrongEntry[]; solution: string; tol?: number; skill: string } }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p>{bidi(q.prompt)}</p>} enStem={q.enStem} answer={q.answer} unit={q.unit} tol={q.tol ?? 0.03} wrongMap={q.wrong} skill={q.skill} item={`${id}:${seed}`} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><RxS t={S.newQ} /></button>
    </div>
  );
}

const pick = <T,>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)]!;

export function q1(r: () => number) {
  const curve = pick(r, ['IEC_SI', 'IEC_VI', 'IEC_EI'] as const);
  const is = 100 + 50 * Math.floor(r() * 11), tms = Math.round((0.05 + 0.025 * Math.floor(r() * 19)) * 1000) / 1000;
  const M = r() < 0.33 ? 21 + r() * 9 : 2 + r() * 18, i = Math.round((M * is) / 10) * 10;
  const s: ElementSetting = { curve, pickupA: is, tms };
  const t = elementTime(s, i), c = CURVES[curve], m = i / is;
  const unc = tms * c.k / (Math.pow(m, c.alpha) - 1), si = tms * 0.14 / (Math.pow(Math.min(m, 20), 0.02) - 1);
  const wrong = [{ value: t + T_CB, why: S.q1w.cb }, { value: tms, why: S.q1w.tms }];
  if (m > 20) wrong.push({ value: unc, why: S.q1w.cap });
  if (curve !== 'IEC_SI') wrong.push({ value: si, why: S.q1w.si });
  const mc = Math.min(m, 20);
  return { prompt: tx(S.q1(tx(S.curve[curve]), is, tms, i)), enStem: S.q1(S.curve[curve].en, is, tms, i).en, answer: t, unit: 's', wrong: wrong.filter((w) => Math.abs(w.value - t) > 0.04 * t), skill: 'idmt.time',
    solution: `M = ${i}/${is} = ${num(m, 2)}${m > 20 ? ' → 20' : ''};  t = ${tms} · ${c.k} / (${num(mc, 2)}^${c.alpha} − 1) = ${s3(t)} s` };
}

export function q2(r: () => number) {
  const td = Math.round((0.1 + r() * 0.4) * 100) / 100, is = 300 + 50 * Math.floor(r() * 7), imax = 1000 * Math.round(4 + r() * 12);
  const f = (M: number) => 0.14 / (Math.pow(M, 0.02) - 1);
  const m = imax / is, ans = Math.ceil(((td + 0.3) / f(Math.min(m, 20))) / 0.025 - 1e-9) * 0.025;
  const wrong: WrongEntry[] = [{ value: Math.ceil(((td + 0.36) / f(Math.min(m, 20))) / 0.025 - 1e-9) * 0.025, why: S.q2w.cb, absTol: 1e-6, accept: true }, { value: (td + 0.3) / f(Math.min(m, 20)) * 0.99, why: S.q2w.round, tol: 0.011 }];
  if (m > 20) wrong.push({ value: Math.ceil(((td + 0.3) / f(m)) / 0.025 - 1e-9) * 0.025, why: S.q2w.cap });
  return { prompt: tx(S.q2(td, imax, is)), enStem: S.q2(td, imax, is).en, answer: ans, unit: '', tol: 0.001, skill: 'idmt.cti', wrong: wrong.filter((w) => Math.abs(w.value - ans) > 1e-6),
    solution: `M = ${imax}/${is} = ${num(m, 2)}${m > 20 ? ' → 20' : ''};  TMS ≥ (${td} + 0.3)/${num(f(Math.min(m, 20)), 3)} = ${s3((td + 0.3) / f(Math.min(m, 20)))} → ${s3(ans)}` };
}

function WhyCard({ c }: { c: NonNullable<LabProps['whyCase']> }) {
  const el = c.element === 'phase' ? c.relay.phase : c.relay.earth;
  const i = c.element === 'phase' ? c.iPhaseA : c.i3i0A;
  const tt = elementTime(el, i);
  return (
    <section class="k-chal k-why" data-test="why-card">
      <h2 class="k-h">{tx(S.whyTitle)}</h2>
      <p><RxS t={S.why.head(c.cb, tx(c.element === 'phase' ? S.why.phase : S.why.earth), Math.round(i), tx(S.curve[el.curve as keyof typeof S.curve]), el.pickupA, el.tms)} /></p>
      <p><RxS t={S.why.calc(num(tt, 3), num(c.relay.breakerOpenS, 2), c.recomputeMs)} /></p>
      <p><RxS t={S.why.obs(c.observedMs)} /> <b><RxS t={c.singleInterval ? S.why.same : S.why.multi} /></b></p>
      {c.element === 'earth' && <p class="k-note"><RxS t={S.why.earthNote} /></p>}
    </section>
  );
}

/**
 * Screen 1 (D-087): the opening "but… so…" chain. It records no evidence and gates nothing, so the lab's reviewed items,
 * keys and progress records are unchanged; its own progress is `gs.labidmt.chain`. Sim links: 2 → screen 2, 3 → «افهم».
 */
function Chain({ onSim }: { onSim: (n: number) => void }) {
  const chain = useChain('gs.labidmt.chain', CHAIN_IDMT.length);
  return (
    <>
      <p><RxS t={CH.intro} /></p>
      <ButSoChain goal={CH.goal} start={CH.start} steps={CHAIN_IDMT} result={CH.result} labels={CH.lbl} chain={chain} onSim={onSim}
        after={<><p class="k-note" data-test="chain-done"><RxS t={CH.done} /></p><ButSoTable steps={CHAIN_IDMT} caption={CH.sumCap} cols={CH.sumCols} /></>} />
    </>
  );
}

/**
 * The lab's two «جرّب» screens as the locked card counts them: 1 the chain (complete), 2 the curve screen (each of its
 * items, C1, C3 and C2, has had its first attempt). «افهم»'s topic 1 prose and its worked example wait for screen 2:
 * S.u[2] states the start condition 1.1·I_s, the reasoning of C2 (review r2 C-1 rule, D-099; r3 m-10).
 */
export const screenOpen = (n: number) => (n === 1 ? Number(store.get('gs.labidmt.chain')) >= CHAIN_IDMT.length : ['idmt.c1', 'idmt.c3', 'idmt.c2'].every(itemTried));

export default function IdmtLab({ go, payload, whyCase, back, screen }: LabProps) {
  // ?s=1 the chain (default), ?s=2 the curve screen, ?s=3 the curve screen with «افهم» open (grading); a «لماذا؟» case opens on screen 2
  const [step, setStep] = useState<StepId>(() => (screen === '3' && !whyCase ? 'understand' : 'try'));
  const [scr, setScr] = useState(() => (whyCase || payload || screen === '2' || screen === '3' ? 1 : 0));
  const onSim = (n: number) => { setScr(1); setStep(n === 3 ? 'understand' : 'try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); };
  const [iF, setIF] = useState(() => Math.round(whyCase && whyCase.element === 'phase' ? whyCase.iPhaseA : gameFault(4)));
  const [ieee, setIeee] = useState(false);
  const xs = useMemo(() => logspace(100, 20000, 180), []);
  const r = steps(F_GAME, iF);
  const fT = (x: number) => (Number.isFinite(x) ? `${num(x, 3)} s` : tx(S.noTrip));
  const plot = (
    <LogLog x={[100, 20000]} y={[0.01, 100]} xLabel={tx(S.xAxis)} yLabel={tx(S.yAxis)} title={tx(S.plotT)} desc={`${tx(S.F)}: ${num(iF, 0)} A → ${fT(r.t)}`}
      series={[{ id: 'f', pts: xs.map((x) => [x, elementTime(F_GAME, x)]), cls: 'c2', label: `${tx(S.F)} · SI 400 A · TMS 0.1` }]}
      bands={[{ x0: 400, x1: 440, cls: 'c3' }, { x0: 8000, x1: 20000, cls: 'c1' }]}
      markers={[{ x: iF, cls: 'c3', label: `${num(iF, 0)} A` }]} dots={[{ x: iF, y: r.t, cls: 'c2' }]}>
      <span class="lg c3"><i aria-hidden="true" /><RxS t={S.band} /></span><span class="lg c1"><i aria-hidden="true" /><RxS t={S.cap} /></span>
    </LogLog>
  );
  /** C3 checks the cap on a setting the worked examples do not show (review round 4: E1 already solves the TMS 0.1 case). */
  const F15 = { ...F_GAME, tms: 0.15 };
  const fades: [number, number[]][] = [[2, []], [4, [4]], [5, [3, 4]], [7, [0, 1, 2, 3, 4]]];

  const picker = <div class="k-field"><span class="k-lbl"><RxS t={CH.scrL} /></span><Choices name="screen" value={String(scr)} options={CH.scr.map((t, i) => ({ id: String(i), label: `${i + 1} · ${tx(t)}` }))} onChange={(v) => setScr(Number(v))} /></div>;
  const tryStep = scr === 0 ? <>{picker}<Chain onSim={onSim} /></> : (
    <>
      {picker}
      {whyCase && <WhyCard c={whyCase} />}
      {payload && !whyCase && <p class="k-fb no" role="status"><RxS t={S.why.none} /></p>}
      <p><RxS t={S.tryIntro} /></p>
      <details class="k-need"><summary><RxS t={S.needT} /></summary>{S.needBody.map((b, i) => <p key={i}><RxS t={b} /></p>)}</details>
      <Challenge prompt={<p><RxS t={S.c1} /></p>} answer={elementTime(F_GAME, 2000)} tol={0.1} unit="s" skill="idmt.read" item="idmt.c1" enStem={S.enStem.c1}
        wrongMap={[{ value: elementTime(F_GAME, 4000), why: S.c1w }]} solution={<p class="k-ltr">M = 2000/400 = 5; t = 0.1 × 0.14/(5^0.02 − 1) = {s3(elementTime(F_GAME, 2000))} s</p>} />
      {plot}
      <Slider label={tx(S.fault)} value={iF} min={300} max={19000} step={10} unit="A" frac={0} log onChange={setIF} test="fault" />
      <dl class="k-readout">
        <div><dt>M</dt><dd dir="ltr">{num(r.M, 2)}{r.capped ? ' → 20' : ''}</dd></div>
        <div><dt><RxS t={S.relayT} /></dt><dd dir="ltr">{fT(r.t)}</dd></div>
        <div><dt><RxS t={S.clearT} /></dt><dd dir="ltr">{fT(r.clear)}</dd></div>
      </dl>
      {/* the curve formula with this screen's values (a live worked line, not a definition: «افهم» has the formula) */}
      <Formula mathml={FL.live!} label={tx(S.liveL)} slots={{ 'slot-tms': '0.1', 'slot-k': num(CURVES.IEC_SI.k, 2), 'slot-m': num(r.Mc, 2), 'slot-a': num(CURVES.IEC_SI.alpha, 2), 'slot-t': Number.isFinite(r.t) ? num(r.t, 3) : '∞' }} />
      {iF >= 400 && iF < 440 && <p class="k-note"><RxS t={S.band} /></p>}
      <p class="k-note"><RxS t={S.mLine} /> <RxS t={S.calc} /></p>
      {fades.map(([km, blank], k) => <FadedSteps key={km} title={S.E(k + 1, km)} inputs={inE(gameFault(km), km)} steps={eSteps(gameFault(km))} blank={blank} onDone={k === 3 ? (ok) => recordEvidence('idmt.time', ok, 'idmt.e4') : undefined} />)}
      <p class="k-note"><RxS t={S.eNotice} /></p>
      <Challenge prompt={<p><RxS t={S.c3} /></p>} enStem={S.enStem.c3} item="idmt.c3" answer={steps(F15, gameFault(2)).clear} absTol={0.015} unit="s" skill="idmt.time" test="c3"
        wrongMap={[{ value: 0.15 * 0.14 / (Math.pow(gameFault(2) / 400, 0.02) - 1) + T_CB, why: S.c3w.cap }, { value: steps(F15, gameFault(2)).t, why: S.c3w.cb }, { value: 0.15, why: S.c3w.tms }, { value: 0.15 + T_CB, why: S.c3w.tms }]}
        solution={<p class="k-ltr">M = 28.42 → 20; t = 0.15·0.14/(20^0.02 − 1) = {s3(steps(F15, gameFault(2)).t)} s; + 0.06 = {s3(steps(F15, gameFault(2)).clear)} s</p>} />
      <Quiz items={[C2]} onAnswer={(id, ok) => recordEvidence('idmt.read', ok, `idmt.${id}`)} />
    </>
  );

  const gI = maxFault(2), tT = elementTime(T_RELAY, gI), per = elementTime({ ...F_GAME, tms: 1 }, gI);
  const need = (tT + CTI) / per;
  // the grading example (rule 4: inputs first; built limits marked). The learner types the last three steps.
  const inG: WInput[] = [
    { sym: 'I_max', value: num(gI, 0), unit: 'A', src: 'study', note: { ar: '(الحالة القصوى عند RMU على بعد 2 km)', en: '(the maximum case at the RMU 2 km away)' } },
    { sym: 'I_s (T)', value: '120', unit: 'A', src: 'settings' }, { sym: 'TMS (T)', value: '0.15', unit: '', src: 'settings' },
    { sym: 'I_s (F)', value: '400', unit: 'A', src: 'settings' }, { sym: 'k, α', value: '0.14 s, 0.02', unit: '', src: 'standard', note: { ar: '(SI للمرحّلين)', en: '(SI for both relays)' } },
    { sym: 'M_max', value: '20', unit: '', src: 'manual', chip: PR.mCap },
    { sym: 'CTI', value: num(CTI, 1), unit: 's', src: 'settings', chip: PR.cti },
  ];
  const gradeSteps: NStep[] = [
    { label: S.g2, sym: 't_T = TMS·k/(M′^α − 1), M = I_max/I_s', formula: `0.15 × 0.14/(min(${num(gI, 0)}/120, 20)^0.02 − 1)`, value: tT, unit: 's', frac: 3 },
    { label: S.g3, sym: 't_T + CTI', formula: `${s3(tT)} + ${num(CTI, 1)}`, value: tT + CTI, unit: 's', frac: 3, limit: true },
    { label: S.g4, sym: 't_F1 = k/(M′^α − 1)', formula: `0.14/(min(${num(gI, 0)}/400, 20)^0.02 − 1)`, value: per, unit: 's', frac: 3 },
    { label: S.g5, sym: 'TMS_F ≥ (t_T + CTI)/t_F1', formula: `${s3(tT + CTI)}/${s3(per)}`, value: need, unit: '', frac: 4, limit: true },
    { label: S.g6, sym: 'TMS_F', formula: `⌈${num(need, 4)}/0.025⌉ × 0.025`, value: Math.ceil(need / 0.025 - 1e-9) * 0.025, unit: '', frac: 3 },
  ];
  const [c7, setC7] = useState(() => itemTried('idmt.c7a'));
  const lu = mkLater();
  const op2 = step !== 'try' && screenOpen(2);
  const sf = (key: string) => <StepFormula f={FORMULAS[key]!} math={F} syms={SYMS} />;
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); };
  // teaching template (rule 10, D-099): topics, one section each, then how to use. Topic 1's prose and worked example
  // wait for screen 2 (S.u[2] states C2's reasoning); topics 2-4 hold the lab's grading exercises, whose method is open;
  // topic 4's prose states C7a's key and waits for C7a's first attempt
  const understand = (
    <>
      <TopicList topics={(['curve', 'tee', 'grade', 'mixed'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="curve" n={1} title={TOPICS.curve.title}>
        <CaseCard {...TOPICS.curve.case} test="case-curve" />
        {op2 && <div data-test="u-curve">{S.u.slice(0, 3).map((p, i) => <p key={i}><RxS t={p} />{i === 2 && <> <SourceChip c={PR.start} /> <SourceChip c={PR.mCap} /></>}</p>)}</div>}
        {sf('m')}{sf('mc')}{sf('t')}
        <VariantTable {...VARIANTS} test="variants-t" />
        {sf('tc')}
        <Note kind="assume"><p><RxS t={NOTES.cap} /> <SourceChip c={PR.mCap} /></p><p><RxS t={NOTES.tcb} /></p></Note>
        <Note kind="note"><p><RxS t={NOTES.ieee} /></p></Note>
        {op2 ? <WorkedExample title={S.E(1, 2)} intro={WORKED.all} inputs={inE(gameFault(2), 2)} steps={eSteps(gameFault(2))} blank={[]} /> : lu(2)}
      </Topic>
      <Topic id="tee" n={2} title={TOPICS.tee.title} bridge={TOPICS.tee.bridge}>
        <CaseCard {...TOPICS.tee.case} test="case-tee" />
        {sf('is')}{sf('inr')}{sf('lv')}
        <Note kind="assume"><p><RxS t={NOTES.teeRules} /> <SourceChip c={PR.inrushMult} /></p><p><RxS t={NOTES.hypo} /></p></Note>
        <Note kind="note"><p><RxS t={NOTES.ilv} /></p></Note>
        <TeeSettings />
      </Topic>
      <Topic id="grade" n={3} title={TOPICS.grade.title} bridge={TOPICS.grade.bridge}>
        <CaseCard {...TOPICS.grade.case} test="case-grade" />
        <p data-test="u-grade"><RxS t={S.u[3]!} /> <SourceChip c={PR.cti} /></p>
        {sf('margin')}{sf('tms')}
        <Note kind="assume"><p><RxS t={NOTES.cti} /> <SourceChip c={PR.ctiRange} /></p></Note>
        <Note kind="note"><p><RxS t={NOTES.round} /></p></Note>
        <WorkedExample title={S.g} intro={WORKED.grade} inputs={inG} steps={gradeSteps} blank={[2, 3, 4]} />
        <GradeChallenge id="idmt.c5" down={T_RELAY} iMax={gI} prompt={tx(S.c5)} wrong={{ 275: S.w03 }} />
        <GradeChallenge id="idmt.c6" down={T_RELAY} iMax={maxFault(5)} prompt={tx(S.c6)} wrong={{ 275: S.w04 }} okNote={S.c6ok} />
      </Topic>
      <Topic id="mixed" n={4} title={TOPICS.mixed.title} bridge={TOPICS.mixed.bridge}>
        <CaseCard {...TOPICS.mixed.case} test="case-mixed" />
        <MixedCurves onTried={() => setC7(true)} />
        {c7 && <p data-test="u-mixed"><RxS t={S.u[4]!} /></p>}
      </Topic>
      <LockedCard need={lu} screens={CH.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );

  // «تحقّق» waits for screen 2 (its time and grading items), and Q3 also for C7a, whose reasoning it asks (D-100)
  const lc = mkLater();
  const check = (
    <>
      {op2 ? <><SeededQ id="idmt.q1" make={q1} /><SeededQ id="idmt.q2" make={q2} /></> : lc(2)}
      {op2 && c7 ? <Quiz items={[Q3]} onAnswer={(id, ok) => recordEvidence('idmt.curve', ok, `idmt.${id}`)} /> : lc(2)}
      {op2 && !c7 && <p class="k-note" data-test="q3-later"><RxS t={S.q3later} /></p>}
      <LockedCard need={lc} screens={CH.scr} done={screenOpen} onGo={goScr} />
    </>
  );

  const fam: CurveId[] = ieee ? ['IEEE_MI', 'IEEE_VI', 'IEEE_EI'] : ['IEC_SI', 'IEC_VI', 'IEC_EI', 'IEC_LTI'];
  const famSeries: Series[] = fam.map((c, i) => ({ id: c, pts: xs.map((x) => [x, elementTime({ curve: c, pickupA: 400, tms: ieee ? 1 : 0.1 }, x)]), cls: `c${(i % 4) + 1}`, label: tx(S.curve[c as keyof typeof S.curve]) }));
  const g400 = ggGate(400);
  const advanced = (
    <>
      <p><RxS t={S.adv.curves} /></p>
      <label class="k-check"><input type="checkbox" checked={ieee} onChange={(e) => setIeee((e.target as HTMLInputElement).checked)} /> <RxS t={S.adv.ieee} /></label>
      <LogLog x={[100, 20000]} y={[0.01, 100]} xLabel={tx(S.xAxis)} yLabel={tx(S.yAxis)} title={tx(S.plotT)} desc={fam.map((c) => tx(S.curve[c as keyof typeof S.curve])).join(', ')} series={famSeries} bands={[{ x0: 400, x1: 440, cls: 'c3' }]} />
      <p><RxS t={S.advMixed} /></p>
      <Challenge prompt={<p><RxS t={S.advCt} /></p>} answer={elementTime(F_GAME, 4000)} tol={0.03} unit="s"
        wrongMap={[{ value: elementTime(F_GAME, 400 * 20), why: S.advCtW }]} solution={<p class="k-ltr">I_sec = 4000/400 = 10 A; M = 10/1.0 = 10; t = 0.1·0.14/(10^0.02 − 1) = {s3(elementTime(F_GAME, 4000))} s</p>} />
      <p><RxS t={S.adv.reset} /></p>
      <p><RxS t={S.adv.highset} /></p>
      <p><RxS t={S.adv.mvFuse} /> <SourceChip c={PR.mvFuse} /></p>
      <p><RxS t={S.adv.gg} /> <SourceChip c={PR.ggGates} /></p>
      <p class="k-ltr">Imin(10 s) {g400.imin10s} A · Imax(5 s) {g400.imax5s} A · Imin(0.1 s) {g400.imin01s} A · Imax(0.1 s) {g400.imax01s} A</p>
    </>
  );
  const inGrid = (
    <>
      <p><RxS t={S.grid.g1} /></p><a class="btn ghost" href="#/play?v=1&s=6&d=normal"><RxS t={S.grid.open} /></a>
      <p><RxS t={S.grid.g5} /></p><a class="btn ghost" href="#/play?v=1&s=28&d=normal"><RxS t={S.grid.open} /></a>
      <p><RxS t={S.grid.g14} /></p><a class="btn ghost" href="#/grading?s=42"><RxS t={S.grid.grading} /></a>
      <p class="k-note"><RxS t={S.grid.why01} /></p>
    </>
  );

  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} />} fromGame={!!whyCase} ret={back} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
