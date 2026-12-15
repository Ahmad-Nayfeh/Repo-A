import { useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { ampacity, voltageDrop, minSection } from '../../engine/cable';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { LogLog } from '../kit/LogLog';
import { Challenge, Quiz, SourceChip, tx, type Text, type WrongEntry, type NStep, type WInput, RxS, SymProse } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo } from '../kit/template';
import { Icon } from '../../ui/icons';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { FromShift, FromShiftNone } from '../kit/FromShift';
import { num } from '../kit/format';
import { store } from '../../i18n/i18n';
import { CB } from '../../data/cables';
import F from './cable.texmap';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED } from './teach';
import { S, C1, C3, C4, C6, C7, C9, Q4, Q5, CHC, CHAIN_CABLE } from './strings';
import { OpeningChain, CHAIN_UI } from '../kit/OpeningChain';
import {
  SECTIONS, SCC, U_KV, K_AL, K_CU, GAME, DEPTHS, SOILS, lay, s1, s2, s3, size, rx, tClear,
  C2, C2W, C5, C5W, C8, C8W, SC_2KM, T_2KM, DESIGN, C10, type CableId,
} from './model';
import type { Section } from '../../data/cables';

/**
 * Cable lab, built from docs/labs/cable.md (procedure lab, predict first): rating from a table times correction
 * factors (given data, not IEC 60287), voltage drop on a radial feeder, adiabatic fault withstand, and a sizing task.
 * Numbers from src/engine/cable.ts, cross-checked in validation/check_cable.py; tests/unit/cable-lab.test.ts pins them.
 */
const pct = (x: number, f = 3) => `${num(x, f)} %`;

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><RxS t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><RxS t={label} /></span>{children}</div>;
}

/**
 * Predict-first gate (as `tx`, D-050/D-055): items appear one after another because a later stem or solution names an
 * earlier answer; controls, plots and readouts open once every item has had one attempt. Opened screens and attempts
 * persist (gs.labcable.open.N, gs.labcable.done.N); «افهم» and «للمتقدمين» read the same flags.
 */
const openKey = (n: number) => `gs.labcable.open.${n}`;
export const screenOpen = (n: number) => store.get(openKey(n)) === '1';
function useGate(screen: number, ids: string[]) {
  const [open, setOpen] = useState(() => screenOpen(screen));
  const dKey = `gs.labcable.done.${screen}`;
  const [done, setDone] = useState<string[]>(() => { try { return JSON.parse(store.get(dKey) || '[]') as string[]; } catch { return []; } });
  const mark = (id: string) => setDone((d) => {
    const n = d.includes(id) ? d : [...d, id];
    store.set(dKey, JSON.stringify(n));
    if (ids.every((x) => n.includes(x))) { store.set(openKey(screen), '1'); setOpen(true); }
    return n;
  });
  return { open, mark, done: (id: string) => open || done.includes(id) };
}
function Predict({ children }: { children: preact.ComponentChildren }) {
  return <div class="k-predict"><p class="k-note"><RxS t={S.predict} /></p>{children}</div>;
}
function Locked() { return <p class="k-note k-locked" data-test="locked"><RxS t={S.locked} /></p>; }
const mcqAns = (skill: string, mark: (id: string) => void) => (id: string, ok: boolean) => { recordEvidence(skill, ok, `cable.${id}`); mark(id); };

function SecPick({ value, set, name, game = false }: { value: string; set: (v: string) => void; name: string; game?: boolean }) {
  const opts = [...(game ? [{ id: 'game', label: tx(S.gameCab) }] : []), ...SECTIONS.map((s) => ({ id: String(s), label: `${s} mm²` }))];
  return <Field label={game ? S.cabL : S.secL}><Choices name={name} value={value} options={opts} onChange={set} /></Field>;
}

/** Generic three-core XLPE cable, drawn to no product's dimensions: conductor, XLPE, copper screen, filler, sheath. */
const LAYER = ['#a9b3bf', '#ece6d4', '#c47a3a', '#59616e', '#1f242b'];
function CrossSection() {
  const cores = [90, 210, 330].map((a) => [100 + 36 * Math.cos((a * Math.PI) / 180), 100 - 36 * Math.sin((a * Math.PI) / 180)] as const);
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox="0 0 200 200" role="img" aria-label={tx(S.drawT)} style={{ maxWidth: '220px', margin: '0 auto', display: 'block' }}>
        <circle cx={100} cy={100} r={92} fill={LAYER[4]} />
        <circle cx={100} cy={100} r={84} fill={LAYER[3]} />
        {cores.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={34} fill={LAYER[2]} />
            <circle cx={x} cy={y} r={30} fill={LAYER[1]} />
            <circle cx={x} cy={y} r={17} fill={LAYER[0]} />
          </g>
        ))}
      </svg>
      <figcaption class="k-legend" dir="auto">
        <span><RxS t={S.drawT} /></span>
        {S.layers.map((l, i) => <span key={i} class="lg"><i aria-hidden="true" style={{ background: LAYER[i], height: '10px', width: '10px', border: '1px solid currentColor' }} /><RxS t={l} /></span>)}
      </figcaption>
    </figure>
  );
}

function Screen1() {
  const [sec, setSec] = useState('300');
  const [g0, setG] = useState(35);
  const [soil, setSoil] = useState(2.0);
  const [depth, setDepth] = useState(1.0);
  const [n, setN] = useState(1);
  const [sp, setSp] = useState(0.3);
  const s = Number(sec) as Section;
  const a = s1(s, lay(g0, soil, depth, n, sp));
  const g = useGate(1, ['c1', 'c2', 'c3']);
  return (
    <>
      <p><RxS t={S.intro1} /></p>
      <CrossSection />
      <Predict>
        <Quiz items={[C1]} onAnswer={mcqAns('cable.amp', g.mark)} />
        {g.done('c1') && <Challenge prompt={<p><RxS t={S.c2} /> <SourceChip c={CB.sccF} /></p>} enStem={S.c2.en} answer={C2} tol={0.01} unit="A" skill="cable.amp" item="cable.c2" test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: C2W.none, why: S.w01 }, { value: C2W.sum, why: S.w02, tol: 0.005 }, { value: C2W.soil, why: S.w03 }, { value: C2W.ground, why: S.w03 }, { value: C2W.dps, why: S.w04, tol: 0.005 }]} solution={<p><RxS t={S.c2s} /></p>} />}
        {g.done('c2') && <Quiz items={[C3]} onAnswer={mcqAns('cable.amp', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <SecPick name="sec1" value={sec} set={setSec} />
        <Slider label={tx(S.gL)} value={g0} min={20} max={50} step={5} unit="°C" frac={0} onChange={setG} test="g1" />
        <Field label={S.soilL}><Choices name="soil" value={String(soil)} options={SOILS.map((r) => ({ id: String(r), label: num(r, 1, 1) }))} onChange={(v) => setSoil(Number(v))} /></Field>
        <Field label={S.depthL}><Choices name="depth" value={String(depth)} options={DEPTHS.map((d) => ({ id: String(d), label: num(d, 2, 1) }))} onChange={(v) => setDepth(Number(v))} /></Field>
        <Slider label={tx(S.nL)} value={n} min={1} max={6} step={1} unit="" frac={0} onChange={setN} test="n1" />
        {n > 1 && <Field label={S.spL}><Choices name="sp" value={String(sp)} options={SCC.spacings.map((x) => ({ id: String(x), label: x === 0 ? tx(S.touch) : `${num(x, 2)} m` }))} onChange={(v) => setSp(Number(v))} /></Field>}
        <LinPlot x={[20, 50]} y={[0, 450]} xStep={5} yStep={50} xLabel={tx(S.x1)} yLabel={tx(S.y1)} title={tx(S.plot1)}
          desc={`${s} mm²: Iz ${num(a.a.iz, 1)} A; ${tx(S.gL)} ${g0} °C`}
          series={[{ id: 'iz', pts: a.curve, cls: 'c1', label: tx(S.izCurve) }]} dots={[{ x: g0, y: a.a.iz, cls: 'c2' }]} />
        <Readout rows={[[S.baseL, `${num(a.a.base, 0)} A`], [S.fgL, num(a.a.ground, 2, 2)], [S.fsL, num(a.a.soil, 2, 2)], [S.fdL, num(a.a.depth, 2, 2)], [S.fnL, num(a.a.group, 2, 2)], [S.fpL, num(a.a.product, 3)], [S.izL, `${num(a.a.iz, 1)} A`]]} />
        <p><SourceChip c={CB.scc} /> <SourceChip c={CB.sccF} /></p>
        <aside class="k-worked" data-test="game40">
          <h3><RxS t={S.gameH} /></h3>
          <p><RxS t={S.game1} /> <SourceChip c={CB.dps} /></p>
          <p><RxS t={S.game2} /> <b><RxS t={S.mark} />: <bdi dir="ltr">{GAME.i40} A</bdi></b> <SourceChip c={CB.game40} /> <SourceChip c={CB.dpsF} /></p>
        </aside>
      </>}
    </>
  );
}

function Screen2() {
  const [cab, setCab] = useState<string>('game');
  const [i, setI] = useState(300);
  const [len, setLen] = useState(4);
  const [pf, setPf] = useState(0.85);
  const a = s2(cab as CableId, i, len, pf);
  const g = useGate(2, ['c4', 'c5', 'c6']);
  const ok = a.d.approxPct <= 1.5;
  return (
    <>
      <p><RxS t={S.intro2} /></p>
      <Predict>
        <Quiz items={[C4]} onAnswer={mcqAns('cable.vd', g.mark)} />
        {g.done('c4') && <Challenge prompt={<p><RxS t={S.c5} /> <SourceChip c={CB.dpsZ} /></p>} enStem={S.c5.en} answer={C5} tol={0.005} unit="%" skill="cable.vd" item="cable.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: C5W.noRt3, why: S.w05 }, { value: C5W.rOnly, why: S.w06 }, { value: C5W.phase, why: S.w07 }, { value: C5W.zAbs, why: S.w08, tol: 0.003 }]} solution={<p><RxS t={S.c5s} /></p>} />}
        {g.done('c5') && <Quiz items={[C6]} onAnswer={mcqAns('cable.vd', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <SecPick name="cab2" value={cab} set={setCab} game />
        <Slider label={tx(S.iL)} value={i} min={0} max={400} step={10} unit="A" frac={0} onChange={setI} test="i2" />
        <Slider label={tx(S.lenL)} value={len} min={0.5} max={8} step={0.5} unit="km" frac={1} onChange={setLen} test="len2" />
        <Slider label={tx(S.pfL)} value={pf} min={0.7} max={1} step={0.05} unit="" frac={2} onChange={(v) => setPf(Math.round(v * 100) / 100)} test="pf2" />
        <LinPlot x={[0, 8]} y={[0, 6]} xStep={1} yStep={1} xLabel={tx(S.x2)} yLabel={tx(S.y2)} title={tx(S.plot2)}
          desc={`${cab === 'game' ? '3×300 Al' : `${cab} mm²`}, ${i} A: Δu ${num(a.d.approxPct, 3)} %; ${tx(S.lenL)} ${num(len, 1)} km`}
          series={[{ id: 'vd', pts: a.curve, cls: 'c1', label: tx(S.vdCurve) }, { id: 'lim', pts: [[0, 1.5], [8, 1.5]], cls: 'c3', label: tx(S.limL), dash: true }]}
          dots={[{ x: len, y: a.d.approxPct, cls: 'c2' }]} />
        <p class="k-note"><RxS t={S.ref2} /> <SourceChip c={CB.vd} /> <SourceChip c={CB.band} /></p>
        <Readout rows={[[S.rL, `${num(a.z.r, 3)} Ω/km`], [S.xL, `${num(a.z.x, 3)} Ω/km`], [S.duVL, `${num(a.d.approxV, 1)} V`], [S.duPL, pct(a.d.approxPct)], [S.duEL, pct(a.d.exactPct)]]} />
        <p role="status" data-test="vd"><RxS t={ok ? S.vdOk : S.vdBad} /></p>
        <p><SourceChip c={cab === 'game' ? CB.dpsZ : CB.sccZ} /></p>
      </>}
    </>
  );
}

function Screen3() {
  const [sec, setSec] = useState('300');
  const [ik, setIk] = useState(SC_2KM / 1000);
  const [t, setT] = useState(Math.round(T_2KM * 100) / 100);
  const [ie, setIe] = useState(1);
  const s = Number(sec) as Section;
  const a = s3(s, ik, t, ie);
  const g = useGate(3, ['c7', 'c8', 'c9']);
  const ok = ik <= a.withstand;
  return (
    <>
      <p><RxS t={S.intro3} /></p>
      <Predict>
        <Quiz items={[C7]} onAnswer={mcqAns('cable.sc', g.mark)} />
        {g.done('c7') && <Challenge prompt={<><p><RxS t={S.c8} /> <SourceChip c={CB.k949} /></p><p class="k-note"><a href="#/lab/sc"><RxS t={S.toSc} /></a> · <a href="#/lab/idmt"><RxS t={S.toIdmt} /></a></p></>}
          enStem={S.c8.en} answer={C8} tol={0.01} unit="mm²" skill="cable.sc" item="cable.c8" test="c8" onTry={() => g.mark('c8')}
          wrongMap={[{ value: C8W.t, why: S.w09 }, { value: C8W.t1, why: S.w10 }, { value: C8W.cu, why: S.w11 }]} solution={<p><RxS t={S.c8s} /></p>} />}
        {g.done('c8') && <Quiz items={[C9]} onAnswer={mcqAns('cable.sc', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <SecPick name="sec3" value={sec} set={setSec} />
        <Slider label={tx(S.ikL)} value={ik} min={1} max={25} step={0.01} unit="kA" frac={2} onChange={setIk} test="ik3" />
        <Slider label={tx(S.tL)} value={t} min={0.05} max={3} step={0.01} unit="s" frac={2} onChange={setT} test="t3" />
        {s === 300 && <Slider label={tx(S.ieL)} value={ie} min={0.5} max={15} step={0.5} unit="kA" frac={1} onChange={setIe} test="ie3" />}
        {/* the phase-fault dot is read against the conductor curve only; the screen curve comes with its own dot, the
            earth-fault current at the earth element's time (sim.ts doTrip; review CABLE-I3) */}
        <LogLog x={[0.05, 5]} y={[0.5, 200]} xLabel={tx(S.x3)} yLabel={tx(S.y3)} title={tx(S.plot3)}
          desc={`${s} mm²: ${tx(S.wL)} ${num(a.withstand, 2)} kA, ${tx(S.tL)} ${num(t, 2)} s; ${tx(S.dotPh)} ${num(ik, 2)} kA${s === 300 ? `; ${tx(S.dotE)} ${num(ie, 1)} kA, ${num(a.screenT, 3)} s; ${tx(S.scrAtL)} ${num(a.screenAt, 2)} kA` : ''}`}
          series={[{ id: 'cond', pts: a.curve, cls: 'c1', label: tx(S.condCurve) }, ...(s === 300 ? [{ id: 'scr', pts: a.screenCurve, cls: 'c3', label: tx(S.scrCurve), dash: true }] : [])]}
          dots={[{ x: t, y: ik, cls: 'c2' }, ...(s === 300 ? [{ x: a.screenT, y: ie, cls: 'c3' }] : [])]}>
          <span class="lg c2 dot" data-test="dot-ph"><i aria-hidden="true" />{tx(S.dotPh)}</span>
          {s === 300 && <span class="lg c3 dot" data-test="dot-e"><i aria-hidden="true" />{tx(S.dotE)}</span>}
        </LogLog>
        <Readout rows={[[S.kL, `${num(K_AL, 2)} A·√s/mm²`], [S.wL, `${num(a.withstand, 2)} kA`], [S.msL, `${num(a.minS, 1)} mm²`], [S.rtL, `${num(a.relayT, 3)} s`]]} />
        <p role="status" data-test="sc"><RxS t={ok ? S.scOk : S.scBad} /></p>
        <p class="k-note"><a href="#/lab/sc"><RxS t={S.toSc} /></a> · <a href="#/lab/idmt"><RxS t={S.toIdmt} /></a> <SourceChip c={CB.relay} /></p>
        {s === 300 && <>
          <p class="k-note" data-test="scr-note"><RxS t={S.scrNote} /></p>
          <Readout rows={[[S.etL, `${num(a.screenT, 3)} s`], [S.scrAtL, `${num(a.screenAt, 2)} kA`]]} />
          <p role="status" data-test="screen"><RxS t={a.screenOk ? S.scrOk : S.scrBad} /> <SourceChip c={CB.screen} /></p>
        </>}
      </>}
    </>
  );
}

function Screen4() {
  const [mva, setMva] = useState(DESIGN.sKVA / 1000);
  const [len, setLen] = useState(DESIGN.lenKm);
  const [g0, setG] = useState(DESIGN.laying.groundC);
  const [soil, setSoil] = useState(DESIGN.laying.soil);
  const [n, setN] = useState(DESIGN.laying.cables);
  const [sp, setSp] = useState(DESIGN.laying.spacingM);
  const [fk, setFk] = useState(DESIGN.faultKA);
  const g = useGate(4, ['c10']);
  // the design table is a calculator for screens 1–3 (it prints 293.2 A and 234.5 A for their layings), and C10's
  // solution names derating factors: the whole screen waits for screens 1–3 (review CABLE-I1)
  const ready = [1, 2, 3].every(screenOpen);
  const d = { ...DESIGN, sKVA: mva * 1000, lenKm: len, laying: lay(g0, soil, 1.0, n, sp), faultKA: fk, tS: tClear(fk * 1000) };
  const r = size(d);
  const yes = (b: boolean) => <span class={`chip ${b ? 'good' : 'bad'}`}><RxS t={b ? S.pass : S.fail} /></span>;
  return (
    <>
      <p><RxS t={S.intro4} /></p>
      {!ready ? <p class="k-note k-locked" data-test="locked4"><RxS t={S.locked4} /></p> : <>
      <Predict>
        <Challenge prompt={<p><RxS t={S.c10} /> <SourceChip c={CB.design} /> <SourceChip c={CB.vd} /></p>} enStem={S.c10.en} answer={C10.pick ?? 0} absTol={0.5} unit="mm²" skill="cable.size" item="cable.c10" test="c10" onTry={() => g.mark('c10')}
          wrongMap={[{ value: 185, why: S.w12, absTol: 0.5 }, { value: 150, why: S.w13, absTol: 0.5 }, { value: 120, why: S.w14, absTol: 0.5 }, { value: 95, why: S.w16, absTol: 0.5 }, { value: C10.rows[0]!.minS, why: S.w14, absTol: 1 }, { value: 300, why: S.w15, absTol: 0.5 }]}
          solution={<p><RxS t={S.c10s} /></p>} />
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.sL)} value={mva} min={0.5} max={8} step={0.5} unit="MVA" frac={1} onChange={setMva} test="s4" />
        <Slider label={tx(S.lenL)} value={len} min={0.5} max={6} step={0.5} unit="km" frac={1} onChange={setLen} test="len4" />
        <Slider label={tx(S.gL)} value={g0} min={20} max={50} step={5} unit="°C" frac={0} onChange={setG} test="g4" />
        <Field label={S.soilL}><Choices name="soil4" value={String(soil)} options={SOILS.map((x) => ({ id: String(x), label: num(x, 1, 1) }))} onChange={(v) => setSoil(Number(v))} /></Field>
        <Slider label={tx(S.nL)} value={n} min={1} max={6} step={1} unit="" frac={0} onChange={setN} test="n4" />
        {n > 1 && <Field label={S.spL}><Choices name="sp4" value={String(sp)} options={SCC.spacings.map((x) => ({ id: String(x), label: x === 0 ? tx(S.touch) : `${num(x, 2)} m` }))} onChange={(v) => setSp(Number(v))} /></Field>}
        <Slider label={tx(S.fkL)} value={fk} min={5} max={25} step={1} unit="kA" frac={0} onChange={setFk} test="fk4" />
        <Readout rows={[[S.iDesL, `${num(r.iA, 1)} A`], [S.tL, `${num(d.tS, 3)} s`], [S.msDesL, `${num(r.rows[0]!.minS, 1)} mm²`]]} />
        <div class="table-wrap" tabIndex={0} role="region" aria-label={tx(S.tabCap)}>
          <table class="k-table" data-test="size">
            <caption><RxS t={S.tabCap} /></caption>
            <thead><tr><th><RxS t={S.thS} /></th><th dir="ltr">Iz (A)</th><th dir="ltr">Δu (%)</th><th><RxS t={S.thC} /></th><th><RxS t={S.thOk} /></th></tr></thead>
            <tbody>{r.rows.map((q) => (
              <tr key={q.s}><th dir="ltr">{q.s} mm²</th><td dir="ltr">{num(q.iz, 1)} <Icon name={q.amp ? 'check' : 'x'} size={14} title={q.amp ? '✓' : '✗'} /></td><td dir="ltr">{num(q.vdPct, 2)} <Icon name={q.vd ? 'check' : 'x'} size={14} title={q.vd ? '✓' : '✗'} /></td><td>{yes(q.sc)}</td><td>{yes(q.ok)}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p role="status" data-test="pick"><b><RxS t={r.pick ? S.pickL : S.none} /></b>{r.pick && <> <bdi dir="ltr">{r.pick} mm²</bdi></>}</p>
        <p><SourceChip c={CB.scc} /> <SourceChip c={CB.sccF} /> <SourceChip c={CB.sccZ} /> <SourceChip c={CB.k949} /> <SourceChip c={CB.relay} /></p>
      </>}
      </>}
    </>
  );
}

/** Worked examples (docs/labs/cable.md §4; teaching rule 4, D-099: every input first with its usual source). */
const IN_E1: WInput[] = [
  { sym: 'I_0', value: '340', unit: 'A', src: 'datasheet', note: { ar: '(240 mm² ألمنيوم)', en: '(240 mm² aluminium)' }, chip: CB.scc },
  { sym: 'θ_g', value: '45', unit: '°C', src: 'survey' }, { sym: 'ρ_T', value: '1.5', unit: 'K·m/W', src: 'survey' },
  { sym: 'h', value: '1.25', unit: 'm', src: 'sld' }, { sym: 'n', value: '1', unit: '', src: 'sld', note: { ar: '(كابل وحده: k_g = 1)', en: '(one cable alone: k_g = 1)' } },
  // the factors read from the same catalogue's tables at θ_g, ρ_T and h (rule 4: every input first; review r3 m-6)
  { sym: 'k_θ', value: '0.85', unit: '', src: 'datasheet', note: { ar: '(عند 45 °C)', en: '(at 45 °C)' }, chip: CB.sccF },
  { sym: 'k_ρ', value: '0.92', unit: '', src: 'datasheet', note: { ar: '(عند 1.5 K·m/W، 185-300 mm²)', en: '(at 1.5 K·m/W, 185-300 mm²)' } },
  { sym: 'k_d', value: '0.96', unit: '', src: 'datasheet', note: { ar: '(عند 1.25 m)', en: '(at 1.25 m)' } },
];
function e1(): NStep[] {
  const a = ampacity(240, lay(45, 1.5, 1.25));
  return [
    { label: S.st1[3]!, sym: 'k_θ·k_ρ·k_d·k_g', formula: `${num(a.ground, 2)} × ${num(a.soil, 2)} × ${num(a.depth, 2)} × 1`, value: a.product, unit: '', frac: 4, absTol: 0.002 },
    { label: S.st1[4]!, sym: 'I_z = I_0·k_θ·k_ρ·k_d·k_g', formula: `340 × ${num(a.product, 4)}`, value: a.iz, unit: 'A', frac: 1, absTol: 0.6, limit: true },
  ];
}
const IN_E2: WInput[] = [
  { sym: 'R', value: num(SCC.rAc90[185], 3), unit: 'Ω/km', src: 'datasheet', note: { ar: '(185 mm² ألمنيوم، 90 °C)', en: '(185 mm² aluminium, 90 °C)' }, chip: CB.sccZ },
  { sym: 'X', value: num(SCC.x60[185], 2), unit: 'Ω/km', src: 'datasheet' },
  { sym: 'I_B', value: '200', unit: 'A', src: 'planning' }, { sym: 'ℓ', value: '2', unit: 'km', src: 'sld' },
  { sym: 'cos φ', value: '0.90', unit: '', src: 'planning', note: { ar: '(متأخر)', en: '(lagging)' } }, { sym: 'U_n', value: '13.8', unit: 'kV', src: 'sld' },
];
function e2(): NStep[] {
  const pf = 0.9, sn = Math.sqrt(1 - pf * pf), z = SCC.rAc90[185] * pf + SCC.x60[185] * sn, d = voltageDrop(200, 2, SCC.rAc90[185], SCC.x60[185], pf, U_KV);
  return [
    { label: S.st2[0]!, sym: 'sin φ = √(1 − cos²φ)', formula: '√(1 − 0.90²)', value: sn, unit: '', frac: 4, absTol: 0.0005 },
    { label: S.st2[1]!, sym: 'R cos φ + X sin φ', formula: `${num(SCC.rAc90[185], 3)} × 0.90 + ${num(SCC.x60[185], 2)} × ${num(sn, 4)}`, value: z, unit: 'Ω/km', frac: 4, absTol: 0.0005 },
    { label: S.st2[2]!, sym: 'ΔU = √3·I_B·ℓ·(R cos φ + X sin φ)', formula: `√3 × 200 × 2 × ${num(z, 4)}`, value: d.approxV, unit: 'V', frac: 1, absTol: 0.5 },
    { label: S.st2[3]!, sym: 'Δu = ΔU/U_n', formula: `${num(d.approxV, 1)} V/13 800 V`, value: d.approxPct, unit: '%', frac: 3, absTol: 0.005 },
  ];
}
const IN_E3: WInput[] = [
  { sym: 'I_k', value: '15', unit: 'kA', src: 'study' }, { sym: 't', value: '0.5', unit: 's', src: 'settings' },
  { sym: 'K', value: '148', unit: 'A·√s/mm²', src: 'standard', note: { ar: '(ألمنيوم)', en: '(aluminium)' }, chip: CB.k949 }, { sym: 'β', value: '228', unit: 'K', src: 'standard' },
  { sym: 'θ_i', value: '90', unit: '°C', src: 'datasheet', note: { ar: '(XLPE)', en: '(XLPE)' } }, { sym: 'θ_f', value: '250', unit: '°C', src: 'standard' },
];
function e3(): NStep[] {
  const sq = Math.sqrt(0.5), s = minSection(15, 0.5, K_AL);
  return [
    { label: S.st3k, sym: 'k = K·√(ln((θ_f + β)/(θ_i + β)))', formula: '148 × √(ln((250 + 228)/(90 + 228)))', value: K_AL, unit: 'A·√s/mm²', frac: 2, absTol: 0.05 },
    { label: S.st3[0]!, sym: '√t', formula: '√0.5', value: sq, unit: '', frac: 4, absTol: 0.0005 },
    { label: S.st3[1]!, sym: 'S_min = I_k·√t/k', formula: `15 000 A × ${num(sq, 4)}/${num(K_AL, 2)}`, value: s, unit: 'mm²', frac: 1, absTol: 0.6, limit: true },
    { label: S.st3[2]!, sym: 'S ≥ S_min', formula: `S = ${tx(S.nextStd)} ≥ ${num(s, 1)} mm²`, value: SECTIONS.find((x) => x >= s)!, unit: 'mm²', frac: 0, absTol: 0.5 },
  ];
}

/** Seeded numeric item (Q1–Q3). The draw never repeats a Try item or a worked example. */
interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string; tol: number; hint?: Text[] }
function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<>{q.hint?.map((h, i) => <p key={i} class="k-note"><RxS t={h} /></p>)}<p><RxS t={q.prompt} /></p></>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={q.tol} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > Math.max(q.tol * 1.5, 0.005) * Math.abs(q.answer))} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><RxS t={S.newQ} /></button>
    </div>
  );
}
const pick = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

/** Every wrong model at least 3 % from the key, or a wrong method would be graded right (review CABLE m-2). */
export const distinct = (m: Made) => m.wrong.every((w) => Math.abs(w.value - m.answer) >= 0.03 * Math.abs(m.answer));
/** Redraw until `distinct` holds (a handful of tries at most; tests/unit/cable-lab.test.ts checks every seed). */
const redraw = (make: (r: () => number) => Made) => (r: () => number): Made => {
  let m = make(r);
  for (let k = 0; k < 40 && !distinct(m); k++) m = make(r);
  return m;
};
export const q1 = redraw(q1Draw);
export const q2 = redraw(q2Draw);
export const q3 = redraw(q3Draw);
function q1Draw(r: () => number): Made {
  let s = pick(r, SECTIONS), gr = pick(r, [25, 35, 40, 45, 50] as const);
  const soil = pick(r, [1.0, 1.5, 2.0, 2.5] as const), d = pick(r, [0.8, 1.0, 1.5, 2.0] as const);
  if (s === 300 && gr === 35 && soil === 2.0 && d === 1.0) gr = 40; // C2
  if (s === 300 && gr === 40 && soil === 2.0 && d === 1.0) s = 240; // the game's 40 °C value (screen 1)
  const a = ampacity(s, lay(gr, soil, d));
  const red = 1 - (1 - a.ground) - (1 - a.soil) - (1 - a.depth);
  return { prompt: S.q1(s, gr, soil, d), answer: a.iz, skill: 'cable.amp', unit: 'A', tol: 0.01, hint: [S.q1Base, S.q1Hint],
    wrong: [{ value: a.base, why: S.w01 }, { value: a.base * red, why: S.w02, tol: 0.003 }, { value: a.base * a.ground, why: S.w03 }, { value: a.base * a.soil, why: S.w03 }],
    solution: `I_z = ${a.base} × ${num(a.ground, 2)} × ${num(a.soil, 2)} × ${num(a.depth, 2)} = ${num(a.iz, 1)} A` };
}
function q2Draw(r: () => number): Made {
  let s = pick(r, SECTIONS);
  const i = 100 + 20 * Math.floor(r() * 11), l = 1 + 0.5 * Math.floor(r() * 11), pf = pick(r, [0.8, 0.85, 0.9, 0.95] as const);
  if (s === 185 && i * l === 400 && pf === 0.9) s = 150; // E2 (any I·L of 400 A·km gives E2's answer)
  const z = rx(String(s) as CableId), d = voltageDrop(i, l, z.r, z.x, pf, U_KV), sn = Math.sqrt(1 - pf * pf);
  return { prompt: S.q2(s, i, l, pf), answer: d.approxPct, skill: 'cable.vd', unit: '%', tol: 0.01, hint: [S.q2Hint],
    wrong: [{ value: d.approxPct / Math.sqrt(3), why: S.w05 }, { value: (Math.sqrt(3) * i * l * z.r * pf) / (U_KV * 10), why: S.w06 }, { value: d.approxPct * Math.sqrt(3), why: S.w07 }],
    solution: `ΔU = √3 × ${i} × ${num(l, 1)} × (${z.r} × ${num(pf, 2, 2)} + ${z.x} × ${num(sn, 4)}) = ${num(d.approxV, 1)} V;  Δu = ${num(d.approxPct, 3)} %` };
}
function q3Draw(r: () => number): Made {
  const i = 8 + 2 * Math.floor(r() * 7), t = pick(r, [0.2, 0.3, 0.4, 0.6, 0.8] as const);
  const s = minSection(i, t, K_AL);
  return { prompt: S.q3(i, t), answer: s, skill: 'cable.sc', unit: 'mm²', tol: 0.01,
    wrong: [{ value: (i * 1000 * t) / K_AL, why: S.w09 }, { value: minSection(i, 1, K_AL), why: S.w10 }, { value: minSection(i, t, K_CU), why: S.w11 }],
    solution: `S_min = ${i * 1000} × √${num(t, 1)} / ${num(K_AL, 1)} = ${num(s, 1)} mm²` };
}

export default function CableLab({ go, screen, payload, shiftCase, back }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  // −1 = the opening chain (D-088), the default unless an address or a shift names a screen; 0…3 = the reviewed screens 1–4
  const [scr, setScr] = useState(() => (screen && /^[1-4]$/.test(screen) ? Number(screen) - 1 : payload || shiftCase ? 0 : -1));
  // «افهم» and «للمتقدمين» parts open with their screen, so no idea or note there names a key before its attempt
  const op = [1, 2, 3, 4].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater(), lc = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); };
  // «لماذا؟» from a shift with cables above rating (D-081): the game's rating is screen 1's «في الشبكة» value, so it
  // waits for screen 1 as that card does
  const from = shiftCase?.kind === 'overload' ? shiftCase : null;
  const tryStep = (
    <>
      {from && <FromShift c={from} reveal={() => screenOpen(1)} />}
      {payload && !shiftCase && <FromShiftNone />}
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={[{ id: '-1', label: tx(CHAIN_UI.chainName) }, ...S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))]} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === -1 && <OpeningChain storeKey="gs.labcable.chain" texts={CHC} steps={CHAIN_CABLE} screenOpen={screenOpen} onGo={(n) => { goScr(n); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); }} />}
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
      {scr === 3 && <Screen4 />}
    </>
  );
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  // teaching template (rule 10, D-099): topics, one section each, then how to use. Titles and case cards are open; the
  // prose, formulas, notes and worked example of a topic wait for its screen (each formula answers a «جرّب» item)
  const understand = (
    <>
      <TopicList topics={(['rating', 'vd', 'sc', 'design'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="rating" n={1} title={TOPICS.rating.title}>
        <CaseCard {...TOPICS.rating.case} test="case-rating" />
        {op[0] ? <div data-test="u-rating">
          <p><RxS t={S.u[0]!} /></p>
          {sf('iz')}
          <Note kind="note"><p><RxS t={NOTES.catalogue} /> <SourceChip c={CB.scc} /> <SourceChip c={CB.sccF} /></p><p><RxS t={NOTES.oneDoc} /> <SourceChip c={CB.dps} /></p></Note>
          <WorkedExample title={S.E1} intro={WORKED.e1} inputs={IN_E1} steps={e1()} blank={[]} />
        </div> : lu(1)}
      </Topic>
      <Topic id="vd" n={2} title={TOPICS.vd.title} bridge={TOPICS.vd.bridge}>
        <CaseCard {...TOPICS.vd.case} test="case-vd" />
        {op[1] ? <div data-test="u-vd">
          <p><RxS t={S.u[1]!} /></p>
          {sf('du')}{sf('dup')}
          <Note kind="assume"><p><RxS t={NOTES.load} /> <SourceChip c={CB.vd} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.approx} /></p></Note>
          <WorkedExample title={S.E2} intro={WORKED.e2} inputs={IN_E2} steps={e2()} blank={[1, 2, 3]} onDone={(ok) => recordEvidence('cable.vd', ok, 'cable.e2')} />
        </div> : lu(2)}
      </Topic>
      <Topic id="sc" n={3} title={TOPICS.sc.title} bridge={TOPICS.sc.bridge}>
        <CaseCard {...TOPICS.sc.case} test="case-sc" />
        {op[2] ? <div data-test="u-sc">
          <p><RxS t={S.u[2]!} /></p>
          {sf('k')}{sf('i2t')}{sf('smin')}
          <Note kind="assume"><p><RxS t={NOTES.screen} /> <SourceChip c={CB.screen} /></p><p><RxS t={NOTES.adiabatic} /> <SourceChip c={CB.k949} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.backup} /></p></Note>
          <WorkedExample title={S.E3} intro={WORKED.e3} inputs={IN_E3} steps={e3()} blank={[3]} onDone={(ok) => recordEvidence('cable.sc', ok, 'cable.e3')} />
        </div> : lu(3)}
      </Topic>
      <Topic id="design" n={4} title={TOPICS.design.title} bridge={TOPICS.design.bridge}>
        <CaseCard {...TOPICS.design.case} test="case-design" />
        {op[3] ? <div data-test="u-design">
          <p><RxS t={S.u[3]!} /></p>
          {sf('ib')}
          <Note kind="assume"><p><RxS t={NOTES.design} /> <SourceChip c={CB.design} /></p></Note>
        </div> : lu(4)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  const check = (
    <>
      {/* each item waits for its screen: a hint, option or solution here may name a «جرّب» key */}
      {op[0] ? <SeededQ id="cable.q1" make={q1} /> : lc(1)}
      {op[1] ? <SeededQ id="cable.q2" make={q2} /> : lc(2)}
      {op[2] ? <SeededQ id="cable.q3" make={q3} /> : lc(3)}
      {op[0] && op[1] && op[2] ? <Quiz items={[Q4]} onAnswer={(id, ok) => recordEvidence('cable.size', ok, `cable.${id}`)} /> : lc(op.findIndex((x) => !x) + 1)}
      {op[2] ? <Quiz items={[Q5]} onAnswer={(id, ok) => recordEvidence('cable.sc', ok, `cable.${id}`)} /> : lc(3)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const o = (n: number) => screenOpen(n);
  const advanced = (
    <>
      {o(1) && <><p><RxS t={S.adv.hot} /> <SourceChip c={CB.sccF} /> <SourceChip c={CB.dpsF} /></p><p><RxS t={S.adv.two} /> <SourceChip c={CB.dps} /></p><p><RxS t={S.adv.cyc} /></p></>}
      {o(2) && <p><RxS t={S.adv.vd} /></p>}
      {o(3) && <p data-test="adv-sc"><RxS t={S.adv.sc} /> <SourceChip c={CB.sccScreen} /> <SourceChip c={CB.screen} /></p>}
      {!(o(1) && o(2) && o(3)) && <p class="k-note" data-test="adv-later"><RxS t={S.adv.later} /></p>}
    </>
  );
  const inGrid = (
    <>
      <p><RxS t={S.grid.g1} /> <SourceChip c={CB.dpsZ} /></p>
      {o(1) ? <p><RxS t={S.grid.g1b} /> <SourceChip c={CB.game40} /></p> : <p class="k-note"><RxS t={S.grid.g1later} /></p>}
      <p><RxS t={S.grid.g2} /></p>
      <p><RxS t={S.grid.g3} /></p>
      <a class="btn ghost" href="#/play?v=1&s=6&d=normal"><RxS t={S.grid.open} /></a>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={!!from} ret={back} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
