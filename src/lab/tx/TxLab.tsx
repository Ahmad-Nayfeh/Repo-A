import { useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { regulation, losses, ratedCurrent, ikInfinite, clockHour, tapPct, type Group } from '../../engine/transformer';
import { c, type C } from '../../engine/math/complex';
import { polar } from '../../engine/threephase';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Phasors, type Arrow } from '../kit/Phasors';
import { Challenge, Quiz, SourceChip, tx, type Text, type WrongEntry, type NStep, type WInput, RxS, SymProse } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, TPL } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import { store } from '../../i18n/i18n';
import { TR } from '../../data/constants';
import F from './tx.texmap';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED } from './teach';
import { OpeningChain, CHAIN_UI } from '../kit/OpeningChain';
import { CHT, CHAIN_TX } from './strings';
import { S, C1, C4, C6, C7, C10, C12, C13, C14 as C14Q, C15, C17 as C17Q, Q4, Q5, Q6 } from './strings';
import { KVAS, td, ang, s1, s2, s3, s4, s5, s6, C2, C3, C5, C5W, C8, C9, C11, C11W, C14, C14W, C16, C16W, C18, share, U1_LOW, regSteps } from './model';

/**
 * Transformer lab, built from docs/labs/tx.md (concept lab, predict first; regulation and load sharing by faded worked
 * examples). Numbers from src/engine/transformer.ts on the game's SEC presets, cross-checked in validation/check_tx.py;
 * tests/unit/tx-lab.test.ts pins them.
 */
const deg = (x: number) => `${num(x, 1)}°`;
const pct = (x: number, f = 3) => `${num(x, f)} %`;

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><RxS t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><RxS t={label} /></span>{children}</div>;
}

/**
 * Predict-first gate (as the power lab, D-050): items appear one after another because a later stem or solution can
 * name an earlier answer; controls, plots and readouts open once every item has had one attempt. Opened screens and
 * attempts persist (gs.labtx.open.N, gs.labtx.done.N).
 */
export const screenOpen = (n: number) => store.get(`gs.labtx.open.${n}`) === '1';
function useGate(screen: number, ids: string[]) {
  const key = `gs.labtx.open.${screen}`;
  const [open, setOpen] = useState(() => store.get(key) === '1');
  const dKey = `gs.labtx.done.${screen}`;
  const [done, setDone] = useState<string[]>(() => { try { return JSON.parse(store.get(dKey) || '[]') as string[]; } catch { return []; } });
  const mark = (id: string) => setDone((d) => {
    const n = d.includes(id) ? d : [...d, id];
    store.set(dKey, JSON.stringify(n));
    if (ids.every((x) => n.includes(x))) { store.set(key, '1'); setOpen(true); }
    return n;
  });
  return { open, mark, done: (id: string) => open || done.includes(id) };
}
function Predict({ children }: { children: preact.ComponentChildren }) {
  return <div class="k-predict"><p class="k-note"><RxS t={S.predict} /></p>{children}</div>;
}
function Locked() { return <p class="k-note k-locked" data-test="locked"><RxS t={S.locked} /></p>; }
const mcqAns = (skill: string, mark: (id: string) => void) => (id: string, ok: boolean) => { recordEvidence(skill, ok, `tx.${id}`); mark(id); };

function KvaPick({ kva, set }: { kva: number; set: (v: number) => void }) {
  return <Field label={S.kvaL}><Choices name="kva" value={String(kva)} options={KVAS.map((k) => ({ id: String(k), label: `${k} kVA` }))} onChange={(v) => set(Number(v))} /></Field>;
}

function Screen1() {
  const [kva, setKva] = useState(1000);
  const a = s1(kva), d = a.d;
  const g = useGate(1, ['c1', 'c2', 'c3']);
  const yMax = Math.ceil(ikInfinite(d.inLvA, 3) / 10000) * 10;
  return (
    <>
      <p><RxS t={S.intro1} /> <SourceChip c={TR.ur} /> <SourceChip c={TR.vector} /></p>
      <Predict>
        <Quiz items={[C1]} onAnswer={mcqAns('tx.ratio', g.mark)} />
        {g.done('c1') && <Challenge prompt={<p><RxS t={S.c2} /></p>} enStem={S.c2.en} answer={C2} tol={0.01} unit="A" skill="tx.ratio" item="tx.c2" test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: 1e6 / 400, why: S.w02 }, { value: 1e6 / 1200, why: S.w03 }, { value: ratedCurrent(1000, 13.8), why: S.w04 }]} solution={<p><RxS t={S.c2s} /></p>} />}
        {g.done('c2') && <Challenge prompt={<p><RxS t={S.c3} /></p>} enStem={S.c3.en} answer={C3 / 1000} tol={0.01} unit="kA" skill="tx.ratio" item="tx.c3" test="c3" onTry={() => g.mark('c3')}
          wrongMap={[{ value: (C2 * 0.06) / 1000, why: S.w05 }, { value: C2 / 6 / 1000, why: S.w06 }, { value: C2 / 0.009 / 1000, why: S.w07 }]} solution={<p><RxS t={S.c3s} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <KvaPick kva={kva} set={setKva} />
        <LinPlot x={[3, 8]} y={[0, yMax]} xStep={1} yStep={yMax > 40 ? 20 : 10} xLabel={tx(S.xUk)} yLabel={tx(S.yIk)} title={tx(S.plotIk)}
          desc={`${kva} kVA: uk ${num(d.uk, 1)} %, Ik ${num(a.ik / 1000, 2)} kA`}
          series={[{ id: 'ik', pts: a.curve, cls: 'c1', label: tx(S.ikCurve) }]} markers={[{ x: d.uk, cls: 'c2', label: tx(S.mSec) }]} dots={[{ x: d.uk, y: a.ik / 1000, cls: 'c2' }]} />
        <p class="k-note"><RxS t={S.ikNote} /> <a href="#/lab/sc?s=3"><RxS t={S.toSc} /></a></p>
        <Readout rows={[[S.ratioL, `${num(d.ratio, 1)}`], [S.inHvL, `${num(d.inHvA, 2)} A`], [S.inLvL, `${num(d.inLvA, 1)} A`], [S.urL, pct(d.ur)], [S.uxL, pct(d.ux)], [S.zkL, `${num(d.zkLv.re * 1000, 3)} + j${num(d.zkLv.im * 1000, 3)} mΩ`], [S.ikL, `${num(a.ik / 1000, 2)} kA`]]} />
        <p><SourceChip c={TR.uk} /> <SourceChip c={TR.losses} /> <SourceChip c={TR.derived} /></p>
      </>}
    </>
  );
}

/** Drop triangle in %: I·r along the current, I·x at +90° to it, their sum I·z, and its parts A (in phase) and B. */
function dropArrows(ur: number, ux: number, k: number, pf: number, lead: boolean): Arrow[] {
  const phi = (lead ? 1 : -1) * Math.acos(Math.min(1, pf)) * 180 / Math.PI;
  const ir = polar(k * ur, phi), ix = polar(k * ux, phi + 90), iz: C = c(ir.re + ix.re, ir.im + ix.im);
  return [
    { z: ir, cls: 'c4', label: 'I·r' },
    { z: ix, from: ir, cls: 'c3', label: 'I·x', labelAt: 'mid' },
    { z: iz, cls: 'c1', label: 'I·z', dash: true, labelAt: 'mid' },
    { z: c(iz.re), cls: 'c2', label: 'A', labelAt: 'mid' },
    { z: c(0, iz.im), from: c(iz.re), cls: 'c2', label: 'B', labelAt: 'mid' },
  ];
}

function Screen2() {
  const [kva, setKva] = useState(1000);
  const [k, setK] = useState(1);
  const [pf, setPf] = useState(0.85);
  const [lead, setLead] = useState(false);
  const a = s2(kva, k, pf, lead);
  const g = useGate(2, ['c4', 'c5', 'c6']);
  return (
    <>
      <p><RxS t={S.intro2} /></p>
      <Predict>
        <Quiz items={[C4]} onAnswer={mcqAns('tx.reg', g.mark)} />
        {g.done('c4') && <Challenge prompt={<p><RxS t={S.c5} /></p>} enStem={S.c5.en} answer={C5} tol={0.005} unit="%" skill="tx.reg" item="tx.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: C5W.kz, why: S.w08 }, { value: C5W.r, why: S.w09r }, { value: C5W.x, why: S.w09x }, { value: C5W.first, why: S.w10 }, { value: C5W.u1, why: S.w11 }]} solution={<p><RxS t={S.c5s} /></p>} />}
        {g.done('c5') && <Quiz items={[C6]} onAnswer={mcqAns('tx.reg', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <KvaPick kva={kva} set={setKva} />
        <Slider label={tx(S.kL)} value={k} min={0} max={1.2} step={0.05} unit="" frac={2} onChange={(v) => setK(Math.round(v * 100) / 100)} test="k2" />
        <Slider label={tx(S.pfL)} value={pf} min={0.6} max={1} step={0.05} unit="" frac={2} onChange={(v) => setPf(Math.round(v * 100) / 100)} test="pf2" />
        <Choices name="lead" value={lead ? 'lead' : 'lag'} options={[{ id: 'lag', label: tx(S.lag) }, { id: 'lead', label: tx(S.lead) }]} onChange={(v) => setLead(v === 'lead')} />
        <Phasors items={dropArrows(a.d.ur, a.d.ux, k, pf, lead)} max={Math.max(k * a.d.uk, 0.5) * 1.1} title={tx(S.diag2)}
          desc={`A ${num(a.r.a * 100, 3)} %, B ${num(a.r.b * 100, 3)} %`}>
          <span class="lg c4"><i aria-hidden="true" />I·r</span><span class="lg c3"><i aria-hidden="true" />I·x</span><span class="lg c1"><i aria-hidden="true" />I·z</span><span class="lg c2"><i aria-hidden="true" />A, B</span>
        </Phasors>
        <LinPlot x={[0, 1.2]} y={[-4, 6]} xStep={0.2} yStep={2} xLabel={tx(S.xK)} yLabel={tx(S.yDu)} title={tx(S.plotDu)}
          desc={`k ${num(k, 2)}: approximate ${num(a.r.approx * 100, 3)} %, complete ${num(a.r.exact * 100, 3)} %`}
          series={[{ id: 'ex', pts: a.exact, cls: 'c1', label: tx(S.exactL) }, { id: 'ap', pts: a.approx, cls: 'c3', label: tx(S.approxL), dash: true }]}
          dots={[{ x: k, y: a.r.exact * 100, cls: 'c1' }]} />
        <p class="k-note"><RxS t={S.ref2} /></p>
        <Readout rows={[[S.aL, pct(a.r.a * 100)], [S.bL, pct(a.r.b * 100)], [S.apL, pct(a.r.approx * 100)], [S.exL, pct(a.r.exact * 100)], [S.u2L, `${num(a.u2 * 400, 1)} V`]]} />
      </>}
    </>
  );
}

function Screen3() {
  const [kva, setKva] = useState(1000);
  const [k, setK] = useState(0.5);
  const [pf, setPf] = useState(0.85);
  const a = s3(kva, k, pf), d = a.d;
  const g = useGate(3, ['c7', 'c8', 'c9']);
  const yL = Math.ceil(d.pkkW * 1.69 / 5) * 5;
  return (
    <>
      <p><RxS t={S.intro3} /> <SourceChip c={TR.losses} /></p>
      <Predict>
        <Quiz items={[C7]} onAnswer={mcqAns('tx.eff', g.mark)} />
        {g.done('c7') && <Challenge prompt={<p><RxS t={S.c8} /></p>} enStem={S.c8.en} answer={C8} tol={0.01} unit="kW" skill="tx.eff" item="tx.c8" test="c8" onTry={() => g.mark('c8')}
          wrongMap={[{ value: 1.1 + 0.5 * 9, why: S.w15 }, { value: 0.55 + 2.25, why: S.w16 }, { value: 10.1, why: S.w17 }]} solution={<p><RxS t={S.c8s} /></p>} />}
        {g.done('c8') && <Challenge prompt={<p><RxS t={S.c9} /></p>} enStem={S.c9.en} answer={C9} tol={0.01} unit="kVA" skill="tx.eff" item="tx.c9" test="c9" onTry={() => g.mark('c9')}
          wrongMap={[{ value: (1.1 / 9) * 1000, why: S.w18 }, { value: 1000, why: S.w18f }, { value: 500, why: S.w18h }]} solution={<p><RxS t={S.c9s} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <KvaPick kva={kva} set={setKva} />
        <Slider label={tx(S.kL)} value={k} min={0.05} max={1.3} step={0.05} unit="" frac={2} onChange={(v) => setK(Math.round(v * 100) / 100)} test="k3" />
        <Slider label={tx(S.pfL)} value={pf} min={0.7} max={1} step={0.05} unit="" frac={2} onChange={(v) => setPf(Math.round(v * 100) / 100)} test="pf3" />
        <LinPlot x={[0, 1.3]} y={[0, yL]} xStep={0.2} yStep={yL > 20 ? 5 : 2} xLabel={tx(S.xK)} yLabel={tx(S.yKw)} title={tx(S.plotL)}
          desc={`P0 ${num(d.p0kW, 2)} kW, k²·Pk ${num(a.l.load, 2)} kW at k ${num(k, 2)}`}
          series={[{ id: 'p0', pts: [[0, d.p0kW], [1.3, d.p0kW]], cls: 'c3', label: tx(S.p0L), dash: true }, { id: 'pl', pts: a.loadCurve, cls: 'c1', label: tx(S.plL) }]}
          markers={[{ x: a.kStar, cls: 'c2', label: tx(S.mK) }]} dots={[{ x: k, y: a.l.load, cls: 'c1' }]} />
        <LinPlot x={[0, 1.3]} y={[97, 100]} xStep={0.2} yStep={0.5} xLabel={tx(S.xK)} yLabel={tx(S.yEta)} title={tx(S.plotE)}
          desc={`η ${num(a.eta * 100, 3)} % at k ${num(k, 2)}; maximum at k ${num(a.kStar, 3)}`}
          series={[{ id: 'eta', pts: a.etaCurve, cls: 'c4', label: tx(S.etaL) }]} markers={[{ x: a.kStar, cls: 'c2', label: tx(S.mK) }]} dots={[{ x: k, y: a.eta * 100, cls: 'c4' }]} />
        <Readout rows={[[S.p0L, `${num(d.p0kW, 2)} kW`], [S.plL, `${num(a.l.load, 2)} kW`], [S.ptL, `${num(a.l.total, 2)} kW`], [S.outL, `${num(a.out, 1)} kW`], [S.etaL, pct(a.eta * 100, 3)], [S.kStarL, `${num(a.kStar, 3)} · ${num(a.kStar * d.sKVA, 1)} kVA`]]} />
      </>}
    </>
  );
}

function Screen4() {
  const [u1, setU1] = useState(U1_LOW);
  const [pos, setPos] = useState(3);
  const [k, setK] = useState(0.8);
  const a = s4(u1, pos, k);
  const g = useGate(4, ['c10', 'c11', 'c12']);
  const ok = a.onLoad >= 380 && a.onLoad <= 420;
  const cls = ['c3', 'c3', 'c4', 'c2', 'c2'];
  return (
    <>
      <p><RxS t={S.intro4} /> <SourceChip c={TR.taps} /></p>
      <Predict>
        <Quiz items={[C10]} onAnswer={mcqAns('tx.tap', g.mark)} />
        {g.done('c10') && <Challenge prompt={<p><RxS t={S.c11} /></p>} enStem={S.c11.en} answer={C11} tol={0.003} unit="V" skill="tx.tap" item="tx.c11" test="c11" onTry={() => g.mark('c11')}
          wrongMap={[{ value: C11W.rev, why: S.w20 }, { value: C11W.none, why: S.w21 }]} solution={<p><RxS t={S.c11s} /></p>} />}
        {g.done('c11') && <Quiz items={[C12]} onAnswer={mcqAns('tx.tap', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.u1L)} value={u1} min={12.9} max={14.2} step={0.01} unit="kV" frac={2} onChange={(v) => setU1(Math.round(v * 100) / 100)} test="u1" />
        <Field label={S.tapL}><Choices name="tap" value={String(pos)} options={[1, 2, 3, 4, 5].map((p) => ({ id: String(p), label: `${p} · ${tapPct(p) > 0 ? '+' : ''}${num(tapPct(p), 1)} %` }))} onChange={(v) => setPos(Number(v))} /></Field>
        <Slider label={tx(S.kL)} value={k} min={0} max={1.2} step={0.05} unit="" frac={2} onChange={(v) => setK(Math.round(v * 100) / 100)} test="k4" />
        <LinPlot x={[0, 1.2]} y={[340, 440]} xStep={0.2} yStep={20} xLabel={tx(S.xK)} yLabel={tx(S.yV4)} title={tx(S.plotT)}
          desc={`MV ${num(u1, 2)} kV, position ${pos}: ${num(a.onLoad, 1)} V at k ${num(k, 2)}`}
          series={[
            ...a.curves.map((pts, i) => ({ id: `t${i + 1}`, pts, cls: cls[i]!, label: `${tx(S.pos)} ${i + 1}`, dash: i + 1 !== pos })),
            { id: 'lo', pts: [[0, 380], [1.2, 380]] as [number, number][], cls: 'c1', label: tx(S.lo), dash: true },
            { id: 'hi', pts: [[0, 420], [1.2, 420]] as [number, number][], cls: 'c1', label: tx(S.hi), dash: true },
          ]}
          dots={[{ x: k, y: a.onLoad, cls: 'c1' }]} />
        <p class="k-note"><RxS t={S.ref4} /> <SourceChip c={TR.band} /></p>
        <Readout rows={[[S.nlL, `${num(a.noLoad, 1)} V`], [S.olL, `${num(a.onLoad, 1)} V`], [S.devL, `${a.onLoad >= 400 ? '+' : '−'}${num(Math.abs(a.onLoad / 400 - 1) * 100, 2)} %`]]} />
        <p role="status" data-test="band"><RxS t={ok ? S.inBand : S.outBand} /></p>
        {/* the safety card repeats C12's key: shown once the screen opens (review TX-I3) */}
        <aside class="k-worked">
          <h3><RxS t={S.safeH} /></h3>
          <p><RxS t={S.c12s} /></p>
        </aside>
      </>}
    </>
  );
}

function Screen5() {
  const [grp, setGrp] = useState<Group>('Dyn11');
  const [ifk, setIf] = useState(2);
  const a = s5(grp, ifk * 1000);
  const g = useGate(5, ['c13', 'c14']);
  const lv = a.lv.map((z) => c(z.re * 0.7, z.im * 0.7));
  const nm = ['A', 'B', 'C'];
  return (
    <>
      <p><RxS t={S.intro5} /> <SourceChip c={TR.vector} /></p>
      <Predict>
        <Quiz items={[C13]} onAnswer={mcqAns('tx.dyn', g.mark)} />
        {g.done('c13') && <Quiz items={[C14Q]} onAnswer={mcqAns('tx.dyn', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.gL}><Choices name="grp" value={grp} options={[{ id: 'Dyn11', label: 'Dyn11' }, { id: 'Dyn1', label: 'Dyn1' }]} onChange={(v) => setGrp(v as Group)} /></Field>
        <Phasors items={[...a.hv.map((z, i) => ({ z, cls: 'c2', label: nm[i]! })), ...lv.map((z, i) => ({ z, cls: 'c1', label: nm[i]!.toLowerCase() }))]} max={1.05} title={tx(S.diag5)}
          desc={`${grp}: a at ${deg(ang(a.lv[0]))} relative to A`}>
          <span class="lg c2"><i aria-hidden="true" />A, B, C (MV)</span><span class="lg c1"><i aria-hidden="true" />a, b, c (LV ×0.7)</span>
        </Phasors>
        <Readout rows={[[S.shiftL, `${a.shift > 0 ? '+' : '−'}${num(Math.abs(a.shift), 0)}°`], [S.clockL, `${clockHour(a.shift)}`]]} />
        <Slider label={tx(S.ifL)} value={ifk} min={0} max={25} step={0.5} unit="kA" frac={1} onChange={setIf} test="if" />
        <Readout rows={[[S.iAL, `${num(Math.hypot(a.iHv[0].re, a.iHv[0].im), 2)} A`], [S.iBL, `${num(Math.hypot(a.iHv[1].re, a.iHv[1].im), 2)} A`], [S.iCL, `${num(Math.hypot(a.iHv[2].re, a.iHv[2].im), 2)} A`], [S.i0hL, `${num(a.i0Hv, 2)} A`], [S.i0lL, `${num(ifk * 1000, 0)} A`]]} />
        <p class="k-note"><a href="#/lab/sc?s=3"><RxS t={S.toSc5} /></a></p>
      </>}
    </>
  );
}

function Screen6() {
  const [pos, setPos] = useState(4);
  const [uk, setUk] = useState(6);
  const [grp, setGrp] = useState<Group>('Dyn11');
  const [load, setLoad] = useState(0);
  const a = s6(pos, uk, grp, load);
  const g = useGate(6, ['c15', 'c16', 'c17']);
  const bad = grp !== 'Dyn11';
  return (
    <>
      <p><RxS t={S.intro6} /></p>
      <Predict>
        <Quiz items={[C15]} onAnswer={mcqAns('tx.par', g.mark)} />
        {g.done('c15') && <Challenge prompt={<p><RxS t={S.c16} /></p>} enStem={S.c16.en} answer={C16} tol={0.02} unit="A" skill="tx.par" item="tx.c16" test="c16" onTry={() => g.mark('c16')}
          wrongMap={[{ value: C16W.one, why: S.w28 }, { value: C16W.noRt3, why: S.w29 }, { value: C16W.iec, why: S.w30, tol: 0.01, accept: true }]} solution={<p><RxS t={S.c16s} /></p>} />}
        {g.done('c16') && <Quiz items={[C17Q]} onAnswer={mcqAns('tx.par', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.tapBL}><Choices name="tapB" value={String(pos)} options={[1, 2, 3, 4, 5].map((p) => ({ id: String(p), label: `${p} · ${tapPct(p) > 0 ? '+' : ''}${num(tapPct(p), 1)} %` }))} onChange={(v) => setPos(Number(v))} /></Field>
        <Slider label={tx(S.ukBL)} value={uk} min={5} max={7} step={0.5} unit="%" frac={1} onChange={setUk} test="ukB" />
        <Field label={S.gBL}><Choices name="grpB" value={grp} options={[{ id: 'Dyn11', label: 'Dyn11' }, { id: 'Dyn1', label: 'Dyn1' }]} onChange={(v) => setGrp(v as Group)} /></Field>
        <Slider label={tx(S.loadL)} value={load} min={0} max={2000} step={100} unit="kVA" frac={0} onChange={setLoad} test="load6" />
        {bad ? <p class="k-fb no" role="status" data-test="forbid"><b><RxS t={S.forbid} /></b> <span dir="ltr">{num(a.ic / 1000, 2)} kA</span></p> : <>
          <Readout rows={[[S.icL, `${num(a.ic, 1)} A · ${num((a.ic / a.In) * 100, 1)} %`], [S.iaL, `${num(a.iA, 1)} A`], [S.ibL, `${num(a.iB, 1)} A`], [S.ldAL, `${num(a.loadA * 100, 1)} %`], [S.ldBL, `${num(a.loadB * 100, 1)} %`]]} />
        </>}
      </>}
      <aside class="k-worked">
        <h3><RxS t={S.condH} /> <SourceChip c={TR.parallel} /></h3>
        <ul>{S.cond.map((x, i) => <li key={i}><RxS t={x} /></li>)}</ul>
      </aside>
    </>
  );
}

/** Worked regulation steps (docs/labs/tx.md §4; teaching rule 4, D-099: every input first with its usual source). */
function inReg(kva: number, k: number, pf: number): WInput[] {
  const d = td(kva);
  return [
    { sym: 'S_r', value: String(kva), unit: 'kVA', src: 'nameplate' }, { sym: 'u_k', value: num(d.uk, 0), unit: '%', src: 'nameplate', chip: TR.uk },
    { sym: 'P_k', value: num(d.pkkW, 1), unit: 'kW', src: 'test', chip: TR.losses },
    { sym: 'k', value: num(k, 2), unit: '', src: 'planning' }, { sym: 'cos φ', value: num(pf, 2, 2), unit: '', src: 'planning', note: { ar: '(متأخر)', en: '(lagging)' } },
  ];
}
function steps(kva: number, k: number, pf: number): NStep[] {
  // each step is computed from the rounded numbers it prints, so a learner who redoes a line gets the printed result
  // (review r3 m-2); the results differ from the engine's by under 0.0002 %
  const d = regSteps(kva, k, pf).d;
  const r4 = (x: number) => Math.round(x * 1e4) / 1e4, f = (x: number) => num(x, 4);
  const ur = r4(d.ur), ux = r4(Math.sqrt(d.uk * d.uk - ur * ur)), sn = r4(Math.sqrt(1 - pf * pf));
  const a = r4(k * (ur * pf + ux * sn)), b = r4(k * (ux * pf - ur * sn));
  const du = (Math.hypot(1 + a / 100, b / 100) - 1) * 100;
  return [
    { label: S.st[0]!, sym: 'u_R = P_k/S_r', formula: `${num(d.pkkW, 1)} kW/${kva} kVA`, value: ur, unit: '%', frac: 4, absTol: 0.002 },
    { label: S.st[1]!, sym: 'u_X = √(u_k² − u_R²)', formula: `√(${num(d.uk, 0)}² − ${f(ur)}²)`, value: ux, unit: '%', frac: 4, absTol: 0.002 },
    { label: S.st[2]!, sym: 'A = k(u_R cos φ + u_X sin φ)', formula: `${num(k, 2)} × (${f(ur)} × ${num(pf, 2, 2)} + ${f(ux)} × ${f(sn)})`, value: a, unit: '%', frac: 4, absTol: 0.005 },
    { label: S.st[3]!, sym: 'B = k(u_X cos φ − u_R sin φ)', formula: `${num(k, 2)} × (${f(ux)} × ${num(pf, 2, 2)} − ${f(ur)} × ${f(sn)})`, value: b, unit: '%', frac: 4, absTol: 0.005 },
    { label: S.st[4]!, sym: 'Δu = |1 + A + jB| − 1', formula: `|1 + ${num(a / 100, 6)} + j${num(b / 100, 6)}| − 1`, value: du, unit: '%', frac: 4, absTol: 0.005 },
  ];
}

/** Seeded numeric item (Q1–Q3). */
interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string; tol: number }
function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p><RxS t={q.prompt} /></p>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={q.tol} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > Math.max(q.tol * 1.5, 0.005) * Math.abs(q.answer))} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><RxS t={S.newQ} /></button>
    </div>
  );
}
const pick = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

export function q1(r: () => number): Made {
  const kva = pick(r, [300, 500, 1000, 1500] as const), uk = 4 + 0.5 * Math.floor(r() * 9);
  const In = ratedCurrent(kva, 0.4), ik = ikInfinite(In, uk) / 1000;
  return { prompt: S.q1(kva, uk), answer: ik, skill: 'tx.ratio', unit: 'kA', tol: 0.01,
    wrong: [{ value: (In * uk) / 100 / 1000, why: S.w05 }, { value: In / uk / 1000, why: S.w06 }, { value: (kva / 0.4 / (uk / 100)) / 1000, why: S.w02 }],
    solution: `I_n = ${kva}/(√3 × 0.4) = ${num(In, 1)} A;  I_k = ${num(In, 1)}/${num(uk / 100, 3)} = ${num(ik, 2)} kA` };
}
export function q2(r: () => number): Made {
  const kva = pick(r, KVAS), k = 0.5 + 0.1 * Math.floor(r() * 6), pf = pick(r, [0.8, 0.85, 0.9, 0.95] as const);
  const d = td(kva), x = regulation(d.ur, d.ux, k, pf), sn = Math.sqrt(1 - pf * pf);
  return { prompt: S.q2(kva, k, pf), answer: x.exact * 100, skill: 'tx.reg', unit: '%', tol: 0.003,
    wrong: [{ value: k * d.uk, why: S.w08 }, { value: k * d.ux * sn, why: S.w09x }, { value: x.approx * 100, why: S.w10, tol: 0.003 }],
    solution: `u_R = ${num(d.ur, 4)} %;  u_X = ${num(d.ux, 4)} %;  A = ${num(x.a * 100, 4)} %;  B = ${num(x.b * 100, 4)} %;  |1 + A + jB| − 1 = ${num(x.exact * 100, 3)} %` };
}
export function q3(r: () => number): Made {
  const kva = pick(r, KVAS), k = 0.25 + 0.05 * Math.floor(r() * 20);
  const d = td(kva), l = losses(d.p0kW, d.pkkW, k);
  return { prompt: S.q3(kva, k), answer: l.total, skill: 'tx.eff', unit: 'kW', tol: 0.01,
    wrong: [{ value: d.p0kW + k * d.pkkW, why: S.w15 }, { value: k * d.p0kW + k * k * d.pkkW, why: S.w16 }, { value: d.p0kW + d.pkkW, why: S.w17 }],
    solution: `P_0 = ${num(d.p0kW, 2)} kW;  P_k = ${num(d.pkkW, 1)} kW;  P = ${num(d.p0kW, 2)} + ${num(k, 2)}² × ${num(d.pkkW, 1)} = ${num(l.total, 3)} kW` };
}

export default function TxLab({ go, screen }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  // −1 = the opening chain (D-092), the default unless the address names a screen; 0…5 = the reviewed screens 1–6
  const [scr, setScr] = useState(() => (screen && /^[1-6]$/.test(screen) ? Number(screen) - 1 : -1));
  const sh = share(1200);
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={[{ id: '-1', label: tx(CHAIN_UI.chainName) }, ...S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))]} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === -1 && <OpeningChain storeKey="gs.labtx.chain2" texts={CHT} steps={CHAIN_TX} screenOpen={screenOpen} onGo={(n) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); }} onCheck={() => setStep('check')} />}
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
      {scr === 3 && <Screen4 />}
      {scr === 4 && <Screen5 />}
      {scr === 5 && <Screen6 />}
    </>
  );
  const lu = mkLater();
  const op = [1, 2, 3, 4, 5, 6].map((n) => step !== 'try' && screenOpen(n));
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); };
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  // teaching template (rule 10, D-099): topics, one section each, then how to use. Titles and case cards are open; the
  // prose, formulas, notes, worked examples and C18 of a topic wait for its screen (k_max answers C7 and C9, the tap
  // formula C10 and C11, the prose names the keys of C1, C6, C10, C13 and C14)
  const understand = (
    <>
      <TopicList topics={(['rated', 'reg', 'eff', 'tap', 'dyn', 'par'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="rated" n={1} title={TOPICS.rated.title}>
        <CaseCard {...TOPICS.rated.case} test="case-rated" />
        {op[0] ? <div data-test="u-rated">
          <p><RxS t={S.u[0]!} /> <SourceChip c={TR.ur} /></p><p><RxS t={S.u[1]!} /></p>
          {sf('in')}{sf('ik')}
          <Note kind="assume"><p><RxS t={NOTES.infinite} /></p><p><RxS t={NOTES.sec} /> <SourceChip c={TR.uk} /> <SourceChip c={TR.losses} /></p></Note>
        </div> : lu(1)}
      </Topic>
      <Topic id="reg" n={2} title={TOPICS.reg.title} bridge={TOPICS.reg.bridge}>
        <CaseCard {...TOPICS.reg.case} test="case-reg" />
        {op[1] ? <div data-test="u-reg">
          <p><RxS t={S.u[2]!} /></p>
          {sf('ur')}{sf('ux')}{sf('a')}{sf('b')}{sf('reg')}
          <Note kind="note"><p><RxS t={NOTES.approx} /></p><p><RxS t={NOTES.pf} /></p></Note>
          <Note kind="assume"><p><RxS t={NOTES.temp} /> <SourceChip c={TR.derived} /></p></Note>
          <WorkedExample title={S.E1} intro={WORKED.e1} inputs={inReg(500, 1, 0.9)} steps={steps(500, 1, 0.9)} blank={[]} />
          <WorkedExample title={S.E2} intro={WORKED.e2} inputs={inReg(1500, 0.75, 0.8)} steps={steps(1500, 0.75, 0.8)} blank={[2, 3, 4]} onDone={(ok) => recordEvidence('tx.reg', ok, 'tx.e2')} />
        </div> : lu(2)}
      </Topic>
      <Topic id="eff" n={3} title={TOPICS.eff.title} bridge={TOPICS.eff.bridge}>
        <CaseCard {...TOPICS.eff.case} test="case-eff" />
        {op[2] ? <div data-test="u-eff">
          <p><RxS t={S.u[3]!} /> <SourceChip c={TR.losses} /></p>
          {sf('loss')}{sf('eta')}{sf('km')}
          <Note kind="assume"><p><RxS t={NOTES.temp} /></p></Note>
        </div> : lu(3)}
      </Topic>
      <Topic id="tap" n={4} title={TOPICS.tap.title} bridge={TOPICS.tap.bridge}>
        <CaseCard {...TOPICS.tap.case} test="case-tap" />
        {op[3] ? <div data-test="u-tap">
          <p><RxS t={S.u[4]!} /> <SourceChip c={TR.taps} /></p>
          {sf('tap')}
          <Note kind="note"><p><RxS t={NOTES.band} /> <SourceChip c={TR.band} /></p></Note>
        </div> : lu(4)}
      </Topic>
      <Topic id="dyn" n={5} title={TOPICS.dyn.title} bridge={TOPICS.dyn.bridge}>
        <CaseCard {...TOPICS.dyn.case} test="case-dyn" />
        {op[4] ? <div data-test="u-dyn">
          <p><RxS t={S.u[5]!} /> <SourceChip c={TR.vector} /></p>
          {sf('dyn')}
          <Note kind="note"><p><RxS t={NOTES.turns} /></p></Note>
        </div> : lu(5)}
      </Topic>
      <Topic id="par" n={6} title={TOPICS.par.title} bridge={TOPICS.par.bridge}>
        <CaseCard {...TOPICS.par.case} test="case-par" />
        {op[5] ? <div data-test="u-par">
          <p><RxS t={S.u[6]!} /> <SourceChip c={TR.parallel} /></p>
          {sf('ic')}{sf('share')}
          <Note kind="note"><p><RxS t={NOTES.share} /></p></Note>
          <Challenge prompt={<p><RxS t={S.c18} /></p>} enStem={S.c18.en} answer={C18} tol={0.01} unit="kVA" skill="tx.par" item="tx.c18" test="c18"
            wrongMap={[{ value: 400, why: S.w32 }, { value: 600, why: S.w33 }]} solution={<p><RxS t={S.c18s} /> <span dir="ltr">({num(sh.a, 2)} / {num(sh.b, 2)} kVA)</span></p>} />
        </div> : lu(6)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  // «تحقّق» and «للمتقدمين» wait for the screens they test or cue (D-100, the leak class of review r4 C-3/C-4)
  const lc = mkLater();
  const check = (
    <>
      {op[0] ? <SeededQ id="tx.q1" make={q1} /> : lc(1)}
      {op[1] ? <SeededQ id="tx.q2" make={q2} /> : lc(2)}
      {op[2] ? <SeededQ id="tx.q3" make={q3} /> : lc(3)}
      {op[3] ? <Quiz items={[Q4]} onAnswer={(id, ok) => recordEvidence('tx.tap', ok, `tx.${id}`)} /> : lc(4)}
      {op[4] ? <Quiz items={[Q5]} onAnswer={(id, ok) => recordEvidence('tx.dyn', ok, `tx.${id}`)} /> : lc(5)}
      {op[5] ? <Quiz items={[Q6]} onAnswer={(id, ok) => recordEvidence('tx.par', ok, `tx.${id}`)} /> : lc(6)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const allOpen = [1, 2, 3, 4, 5, 6].every(screenOpen);
  const advanced = !allOpen ? <p class="k-note" data-test="adv-later"><RxS t={TPL.advLater} /></p> : (
    <>
      <p><RxS t={S.adv.a2} /></p>
      <p><RxS t={S.adv.ref} /></p>
      <p><RxS t={S.adv.tol} /> <SourceChip c={TR.losses} /></p>
      <p><RxS t={S.adv.cap} /></p>
      <p><RxS t={S.adv.acb} /></p>
      <p><RxS t={S.adv.par} /> <SourceChip c={TR.parallel} /></p>
      <p><RxS t={S.adv.therm} /></p>
    </>
  );
  const inGrid = (
    <>
      <p><RxS t={S.grid.g1} /> <SourceChip c={TR.uk} /></p>
      <a class="btn ghost" href="#/play?v=1&s=6&d=normal"><RxS t={S.grid.open} /></a>
      <p class="k-note"><RxS t={S.grid.note} /></p>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={false} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
export { C14, C14W, C17Q };
