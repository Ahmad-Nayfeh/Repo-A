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
import { SourceChip, Challenge, Quiz, FadedSteps, tx, type NStep, type Text, type WrongEntry, Rx, bidi } from '../kit/teach';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import F from './idmt.texmap';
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

function eSteps(iA: number): NStep[] {
  const r = steps(F_GAME, iA);
  return [
    { label: S.sM, formula: `M = ${num(iA, 0)} / 400`, value: r.M, unit: '', frac: 2 },
    { label: S.sCap, formula: 'M′ = min(M, 20)', value: r.Mc, unit: '', frac: 2, note: r.capped ? S.capNote : S.noCapNote },
    { label: S.sDen, formula: `M′^0.02 − 1`, value: r.den, unit: '', frac: 5 },
    { label: S.sT, formula: 't = 0.1 · 0.14 / (M′^0.02 − 1)', value: r.t, unit: 's', frac: 4 },
    { label: S.sClear, formula: 't + 0.06', value: r.clear, unit: 's', frac: 3 },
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
      <button class="primary" onClick={check}><Rx t={S.check} /></button>
      {res && (
        <div role="status" class={`k-fb ${res.ok ? 'ok' : 'no'}`}>
          <b>{res.ok ? (over > 1 ? `${tx(S.over(over))} ${num(opt, 3)}` : over === 1 ? `${tx(S.overOk)} ${num(opt, 3)}` : tx(S.okAll)) : tx(S.failAt)}</b>
          {res.ok && over <= 1 && okNote && <p><Rx t={okNote} /></p>}
          <p><Rx t={S.worst} /> <bdi class="k-ltr">{num(res.worst.margin, 3)} s</bdi> <Rx t={S.at} /> <bdi class="k-ltr">{num(res.worst.iA, 0)} A</bdi> — <Rx t={S.need} /> <bdi class="k-ltr">≥ {num(CTI, 2)} s</bdi> <SourceChip c={PR.cti} /></p>
          {!res.ok && wrong?.[Math.round(tms * 1000)] && <p><Rx t={wrong[Math.round(tms * 1000)]!} /></p>}
        </div>
      )}
      {n >= 3 && !res?.ok && Number.isFinite(opt) && <p class="k-note"><Rx t={S.showSol} />: TMS {num(opt, 3)} — <Rx t={S.g} /> («افهم»)</p>}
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
      <p><Rx t={S.c4} /></p>
      <Slider label={tx(S.setting)} value={is} min={50} max={200} step={10} unit="A" frac={0} onChange={(v) => { setIs(v); setDone(false); setShown(null); }} />
      <Slider label="TMS" value={tms} min={0.025} max={0.5} step={0.025} unit="" frac={3} onChange={(v) => { setTms(Math.round(v * 1000) / 1000); setDone(false); setShown(null); }} />
      <ul class="k-lamps">{lamps.map(([l], i) => { const ok = shown?.[i]; return <li key={i} class={ok ? 'on' : ''}><i aria-hidden="true" /><span><Rx t={l} /></span> <span class="sr">{ok === undefined ? '?' : ok ? '✓' : '✗'}</span></li>; })}</ul>
      <button class="primary" onClick={check}><Rx t={S.check} /></button>
      {n > 0 && <div role="status" class={`k-fb ${done ? 'ok' : 'no'}`}>{done ? <p><Rx t={S.c4ok} /></p> : lamps.filter((l) => !l[1]).map((l, i) => <p key={i}><Rx t={l[2]} /></p>)}</div>}
      {n >= 3 && !done && <p class="k-note"><Rx t={S.c4help} /></p>}
    </section>
  );
}

/** C7: predict (yes/no), then fix. */
function MixedCurves() {
  const [a, setA] = useState<'yes' | 'no' | null>(null);
  const E: ElementSetting = { curve: 'IEC_EI', pickupA: 120, tms: 1.5 };
  return (
    <section class="k-chal">
      <p><Rx t={S.c7a} /></p>
      <Choices name="c7" value={a} options={[{ id: 'yes', label: tx(S.yes) }, { id: 'no', label: tx(S.no) }]} onChange={(v) => { if (!a) recordEvidence('idmt.curve', v === 'no', 'idmt.c7a'); setA(v as 'yes' | 'no'); }} disabled={!!a} />
      {a && <p role="status" class={`k-fb ${a === 'no' ? 'ok' : 'no'}`}><Rx t={S.c7fb} /></p>}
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
      <Challenge key={seed} prompt={<p>{bidi(q.prompt)}</p>} enStem={q.enStem} answer={q.answer} unit={q.unit} tol={q.tol ?? 0.03} wrongMap={q.wrong} skill={q.skill} item={`${id}:${seed}`} solution={<p class="k-ltr">{q.solution}</p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><Rx t={S.newQ} /></button>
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
      <p><Rx t={S.why.head(c.cb, tx(c.element === 'phase' ? S.why.phase : S.why.earth), Math.round(i), tx(S.curve[el.curve as keyof typeof S.curve]), el.pickupA, el.tms)} /></p>
      <p><Rx t={S.why.calc(num(tt, 3), num(c.relay.breakerOpenS, 2), c.recomputeMs)} /></p>
      <p><Rx t={S.why.obs(c.observedMs)} /> <b><Rx t={c.singleInterval ? S.why.same : S.why.multi} /></b></p>
      {c.element === 'earth' && <p class="k-note"><Rx t={S.why.earthNote} /></p>}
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
      <p><Rx t={CH.intro} /></p>
      <ButSoChain goal={CH.goal} start={CH.start} steps={CHAIN_IDMT} result={CH.result} labels={CH.lbl} chain={chain} onSim={onSim}
        after={<><p class="k-note" data-test="chain-done"><Rx t={CH.done} /></p><ButSoTable steps={CHAIN_IDMT} caption={CH.sumCap} cols={CH.sumCols} /></>} />
    </>
  );
}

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
      <span class="lg c3"><i aria-hidden="true" /><Rx t={S.band} /></span><span class="lg c1"><i aria-hidden="true" /><Rx t={S.cap} /></span>
    </LogLog>
  );
  /** C3 checks the cap on a setting the worked examples do not show (review round 4: E1 already solves the TMS 0.1 case). */
  const F15 = { ...F_GAME, tms: 0.15 };
  const fades: [number, number[]][] = [[2, []], [4, [4]], [5, [3, 4]], [7, [0, 1, 2, 3, 4]]];

  const picker = <div class="k-field"><span class="k-lbl"><Rx t={CH.scrL} /></span><Choices name="screen" value={String(scr)} options={CH.scr.map((t, i) => ({ id: String(i), label: `${i + 1} · ${tx(t)}` }))} onChange={(v) => setScr(Number(v))} /></div>;
  const tryStep = scr === 0 ? <>{picker}<Chain onSim={onSim} /></> : (
    <>
      {picker}
      {whyCase && <WhyCard c={whyCase} />}
      {payload && !whyCase && <p class="k-fb no" role="status"><Rx t={S.why.none} /></p>}
      <p><Rx t={S.tryIntro} /></p>
      <details class="k-need"><summary><Rx t={S.needT} /></summary>{S.needBody.map((b, i) => <p key={i}><Rx t={b} /></p>)}</details>
      <Challenge prompt={<p><Rx t={S.c1} /></p>} answer={elementTime(F_GAME, 2000)} tol={0.1} unit="s" skill="idmt.read" item="idmt.c1" enStem={S.enStem.c1}
        wrongMap={[{ value: elementTime(F_GAME, 4000), why: S.c1w }]} solution={<p class="k-ltr">M = 5; t = 0.1·0.14/(5^0.02 − 1) = {s3(elementTime(F_GAME, 2000))} s</p>} />
      {plot}
      <Slider label={tx(S.fault)} value={iF} min={300} max={19000} step={10} unit="A" frac={0} log onChange={setIF} test="fault" />
      <dl class="k-readout">
        <div><dt>M</dt><dd dir="ltr">{num(r.M, 2)}{r.capped ? ' → 20' : ''}</dd></div>
        <div><dt><Rx t={S.relayT} /></dt><dd dir="ltr">{fT(r.t)}</dd></div>
        <div><dt><Rx t={S.clearT} /></dt><dd dir="ltr">{fT(r.clear)}</dd></div>
      </dl>
      {iF >= 400 && iF < 440 && <p class="k-note"><Rx t={S.band} /></p>}
      <p class="k-note"><Rx t={S.mLine} /> <Rx t={S.calc} /></p>
      {fades.map(([km, blank], k) => <FadedSteps key={km} title={S.E(k + 1, km)} steps={eSteps(gameFault(km))} blank={blank} onDone={k === 3 ? (ok) => recordEvidence('idmt.time', ok, 'idmt.e4') : undefined} />)}
      <p class="k-note"><Rx t={S.eNotice} /></p>
      <Challenge prompt={<p><Rx t={S.c3} /></p>} enStem={S.enStem.c3} item="idmt.c3" answer={steps(F15, gameFault(2)).clear} absTol={0.015} unit="s" skill="idmt.time" test="c3"
        wrongMap={[{ value: 0.15 * 0.14 / (Math.pow(gameFault(2) / 400, 0.02) - 1) + T_CB, why: S.c3w.cap }, { value: steps(F15, gameFault(2)).t, why: S.c3w.cb }, { value: 0.15, why: S.c3w.tms }, { value: 0.15 + T_CB, why: S.c3w.tms }]}
        solution={<p class="k-ltr">M = 28.42 → 20; t = 0.15·0.14/(20^0.02 − 1) = {s3(steps(F15, gameFault(2)).t)} s; + 0.06 = {s3(steps(F15, gameFault(2)).clear)} s</p>} />
      <Quiz items={[C2]} onAnswer={(id, ok) => recordEvidence('idmt.read', ok, `idmt.${id}`)} />
    </>
  );

  const gI = maxFault(2), tT = elementTime(T_RELAY, gI), per = elementTime({ ...F_GAME, tms: 1 }, gI);
  const gradeSteps: NStep[] = [
    { label: S.g1, formula: 'Imax', value: gI, unit: 'A', frac: 0 },
    { label: S.g2, formula: 't_T', value: tT, unit: 's', frac: 3 },
    { label: S.g3, formula: 't_T + 0.3', value: tT + CTI, unit: 's', frac: 3 },
    { label: S.g4, formula: '0.14/(20^0.02 − 1)', value: per, unit: 's', frac: 3 },
    { label: S.g5, formula: `${s3(tT + CTI)} / ${s3(per)}`, value: (tT + CTI) / per, unit: '', frac: 4 },
    { label: S.g6, formula: 'TMS_F', value: 0.3, unit: '', frac: 3 },
  ];
  const k = CURVES.IEC_SI;
  const understand = (
    <>
      <h2 class="k-h"><Rx t={S.idea} /></h2>
      {S.u.map((p, i) => <p key={i}><Rx t={p} />{i === 2 && <> <SourceChip c={PR.start} /> <SourceChip c={PR.mCap} /></>}</p>)}
      <Formula mathml={F.law!} label={tx(S.lawL)} />
      <Formula mathml={F.live!} label={tx(S.lawL)} slots={{ 'slot-tms': '0.1', 'slot-k': num(k.k, 2), 'slot-m': num(r.Mc, 2), 'slot-a': num(k.alpha, 2), 'slot-t': Number.isFinite(r.t) ? num(r.t, 3) : '∞' }} />
      <table class="k-table"><caption><Rx t={S.consts} /></caption><thead><tr><th /><th>k</th><th>α</th></tr></thead>
        <tbody>{(['IEC_SI', 'IEC_VI', 'IEC_EI', 'IEC_LTI'] as const).map((c) => <tr key={c}><th><Rx t={S.curve[c]} /></th><td dir="ltr">{CURVES[c].k}</td><td dir="ltr">{CURVES[c].alpha}</td></tr>)}</tbody></table>
      <Formula mathml={F.margin!} label={tx(S.marginL)} />
      <p class="k-note"><Rx t={S.gNote} /></p>
      <FadedSteps title={S.g} steps={gradeSteps} blank={[3, 4, 5]} />
      <TeeSettings />
      <GradeChallenge id="idmt.c5" down={T_RELAY} iMax={gI} prompt={tx(S.c5)} wrong={{ 275: S.w03 }} />
      <GradeChallenge id="idmt.c6" down={T_RELAY} iMax={maxFault(5)} prompt={tx(S.c6)} wrong={{ 275: S.w04 }} okNote={S.c6ok} />
      <MixedCurves />
    </>
  );

  const check = (<><SeededQ id="idmt.q1" make={q1} /><SeededQ id="idmt.q2" make={q2} /><Quiz items={[Q3]} onAnswer={(id, ok) => recordEvidence('idmt.curve', ok, `idmt.${id}`)} /></>);

  const fam: CurveId[] = ieee ? ['IEEE_MI', 'IEEE_VI', 'IEEE_EI'] : ['IEC_SI', 'IEC_VI', 'IEC_EI', 'IEC_LTI'];
  const famSeries: Series[] = fam.map((c, i) => ({ id: c, pts: xs.map((x) => [x, elementTime({ curve: c, pickupA: 400, tms: ieee ? 1 : 0.1 }, x)]), cls: `c${(i % 4) + 1}`, label: tx(S.curve[c as keyof typeof S.curve]) }));
  const g400 = ggGate(400);
  const advanced = (
    <>
      <p><Rx t={S.adv.curves} /></p>
      <label class="k-check"><input type="checkbox" checked={ieee} onChange={(e) => setIeee((e.target as HTMLInputElement).checked)} /> <Rx t={S.adv.ieee} /></label>
      <LogLog x={[100, 20000]} y={[0.01, 100]} xLabel={tx(S.xAxis)} yLabel={tx(S.yAxis)} title={tx(S.plotT)} desc={fam.map((c) => tx(S.curve[c as keyof typeof S.curve])).join(', ')} series={famSeries} bands={[{ x0: 400, x1: 440, cls: 'c3' }]} />
      <p><Rx t={S.advMixed} /></p>
      <Challenge prompt={<p><Rx t={S.advCt} /></p>} answer={elementTime(F_GAME, 4000)} tol={0.03} unit="s"
        wrongMap={[{ value: elementTime(F_GAME, 400 * 20), why: S.advCtW }]} solution={<p class="k-ltr">I_sec = 4000/400 = 10 A; M = 10/1.0 = 10; t = 0.1·0.14/(10^0.02 − 1) = {s3(elementTime(F_GAME, 4000))} s</p>} />
      <p><Rx t={S.adv.reset} /></p>
      <p><Rx t={S.adv.highset} /></p>
      <p><Rx t={S.adv.mvFuse} /> <SourceChip c={PR.mvFuse} /></p>
      <p><Rx t={S.adv.gg} /> <SourceChip c={PR.ggGates} /></p>
      <p class="k-ltr">Imin(10 s) {g400.imin10s} A · Imax(5 s) {g400.imax5s} A · Imin(0.1 s) {g400.imin01s} A · Imax(0.1 s) {g400.imax01s} A</p>
    </>
  );
  const inGrid = (
    <>
      <p><Rx t={S.grid.g1} /></p><a class="btn ghost" href="#/play?v=1&s=6&d=normal"><Rx t={S.grid.open} /></a>
      <p><Rx t={S.grid.g5} /></p><a class="btn ghost" href="#/play?v=1&s=28&d=normal"><Rx t={S.grid.open} /></a>
      <p><Rx t={S.grid.g14} /></p><a class="btn ghost" href="#/grading?s=42"><Rx t={S.grid.grading} /></a>
      <p class="k-note"><Rx t={S.grid.why01} /></p>
    </>
  );

  return <LabShell title={tx(S.title)} fromGame={!!whyCase} ret={back} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
