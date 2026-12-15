import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { voltageAt } from '../../engine/pv';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Formula } from '../kit/Formula';
import { Challenge, Quiz, SourceChip, tx, type Text, type NStep, type WInput, Rx, RxS, bidi, svgText } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, VariantTable } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import { lang, store } from '../../i18n/i18n';
import { PF, PV, TR } from '../../data/constants';
import F from './pv.texmap';
import { q1, q2, q4, type Made } from './items';
import { S, C1, C3, C4, C6, C7, C9, C10, C11, C13, C15, C16, C17, Q3, Q5 } from './strings';
import {
  s1, C2, C2W, hostV, hostI, hostApprox, C5, C5W, crossing, LENS, day, C8, C8W, MODES, s4, SEC_QV, IEEE_QV, C12, C12W, approx4, C14, E1, E2, E3,
  RT, R_KM, X_KM, XT, LIMIT, LOW, U_N, tanOf, type Month, type Mode,
} from './model';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED, VARIANTS } from './teach';

/**
 * Rooftop PV lab, built from docs/labs/pv.md (concept lab, predict first; hosting estimate by faded worked examples).
 * Numbers from src/engine/pv.ts, cross-checked in validation/check_pv.py; tests/unit/pv-lab.test.ts pins them.
 * Inverter reactive power is «يمتص / يُنتج» everywhere (spec §8); every exact value carries «ناتج النموذج».
 */
const sep = () => (lang.value === 'ar' ? '، ' : ', ');
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><Rx t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
/** A readout whose value carries a word (import/export, drop/rise): the word is Arabic in Arabic, so it sits outside the LTR value. */
function WordOut({ label, value, word, test }: { label: Text; value: string; word: Text; test?: string }) {
  return <dl class="k-readout"><div><dt><Rx t={label} /></dt><dd data-test={test}><bdi dir="ltr">{value}</bdi> <span dir="auto">{tx(word)}</span></dd></div></dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><Rx t={label} /></span>{children}</div>;
}

/**
 * Predict-first gate (as `tx`, `rel`, `cable`; D-050): items appear one after another because a later stem or solution
 * names an earlier answer (C2's stem gives an export after C1; C8 follows C7's sign; C16's solution follows C15).
 * Controls, plots and readouts open once every item has had one attempt. Opened screens and attempts persist
 * (gs.labpv.open.N, gs.labpv.done.N); «افهم», «تحقّق», «للمتقدمين» and cross-screen options read the same flags.
 */
const openKey = (n: number) => `gs.labpv.open.${n}`;
export const screenOpen = (n: number) => store.get(openKey(n)) === '1';
function useGate(screen: number, ids: string[]) {
  const [open, setOpen] = useState(() => screenOpen(screen));
  const dKey = `gs.labpv.done.${screen}`;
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
  return <div class="k-predict"><p class="k-note"><Rx t={S.predict} /></p>{children}</div>;
}
function Locked() { return <p class="k-note k-locked" data-test="locked"><Rx t={S.locked} /></p>; }
const ans = (skill: string, mark: (id: string) => void) => (id: string, ok: boolean) => { recordEvidence(skill, ok, `pv.${id}`); mark(id); };
function Fixed() { return <p class="k-note" data-test="fixed"><Rx t={S.fixed} /></p>; }

// ── screen 1 ────────────────────────────────────────────────────────────────────────────────────────────────────
function Screen1() {
  const [len, setLen] = useState(0.4);
  const [load, setLoad] = useState(40);
  const [pv, setPv] = useState(160);
  const g = useGate(1, ['c1', 'c2', 'c3']);
  const a = s1(len, load, pv);
  const du = a.pr + a.qx;
  const xs = Array.from({ length: 21 }, (_, k) => k / 20);
  const prof = xs.map((s) => [s * len, voltageAt(a.f, a.fl, s)] as [number, number]);
  const vEnd = a.fl.vEnd;
  // y range 360–440 V, widened in 20 V steps when the profile leaves it, so no point is clipped (review PV m-4)
  const vs = prof.map(([, v]) => v);
  const yR: [number, number] = [Math.min(360, Math.floor((Math.min(...vs) - 2) / 20) * 20), Math.max(440, Math.ceil((Math.max(...vs) + 2) / 20) * 20)];
  return (
    <>
      <p><Rx t={S.net} /> <SourceChip c={TR.uk} /> <SourceChip c={PF.lvR} /></p>
      <p class="k-note"><Rx t={S.assume} /> <SourceChip c={PV.stiff} /> <SourceChip c={PV.lumped} /> <SourceChip c={PV.r90} /></p>
      <Fixed />
      <p><Rx t={S.intro1} /></p>
      <Predict>
        <Quiz items={[C1]} onAnswer={ans('pv.rise', g.mark)} />
        {g.done('c1') && <Challenge prompt={<p><Rx t={S.c2} /></p>} enStem={S.c2.en} answer={C2.key} tol={0.02} unit="V" skill="pv.rise" item="pv.c2" test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: C2W.w02, why: S.w02 }, { value: C2W.w03, why: S.w03 }, { value: C2W.w04, why: S.w04 }]} solution={<p><Rx t={S.c2s} /></p>} />}
        {g.done('c2') && <Quiz items={[C3]} onAnswer={ans('pv.rise', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.lenL)} value={len} min={0.1} max={1} step={0.05} unit="km" frac={2} onChange={(v) => setLen(Math.round(v * 100) / 100)} test="len" />
        <Slider label={tx(S.loadL)} value={load} min={0} max={200} step={10} unit="kW" frac={0} onChange={setLoad} test="load" />
        <Slider label={tx(S.pvL)} value={pv} min={0} max={250} step={10} unit="kW" frac={0} onChange={setPv} test="pv" />
        <LinPlot x={[0, 1]} y={yR} xStep={0.2} yStep={yR[1] - yR[0] > 120 ? 40 : 20} xLabel={tx(S.xKm)} yLabel={tx(S.yV)} title={tx(S.plot1)}
          desc={`${tx(S.vBusL)} ${num(a.fl.vBus, 1)} V${sep()}${tx(S.vEndL)} ${num(vEnd, 1)} V${sep()}${tx(a.net < 0 ? S.exp : S.imp)}`}
          series={[
            { id: 'v', pts: prof, cls: 'c1', label: tx(S.profL) },
            { id: 'band', pts: [[0, LIMIT], [1, LIMIT], [1, LOW], [0, LOW]], cls: 'c3', label: tx(S.limL), dash: true },
          ]}
          dots={[{ x: len, y: vEnd, cls: 'c1' }]} />
        <p class="k-note"><SourceChip c={PV.band} /> <SourceChip c={TR.band} /></p>
        <WordOut label={S.netL} value={`${num(Math.abs(a.net), 0)} kW`} word={a.net < 0 ? S.exp : S.imp} test="dir" />
        <Readout rows={[[S.prL, `${num(a.pr, 2)} V`], [S.qxL, `${num(a.qx, 2)} V`]]} />
        <WordOut label={S.duL} value={`${num(Math.abs(du), 2)} V (${num((Math.abs(du) / U_N) * 100, 2)} %)`} word={du < 0 ? S.riseW : S.drop} />
        <Readout rows={[[S.vBusL, `${num(a.fl.vBus, 1)} V`], [S.vEndL, `${num(vEnd, 1)} V`], [S.iL, `${num(a.fl.i, 1)} A`], [S.loadingL, `${num(a.loading * 100, 0)} %`]]} />
        <p class="k-note"><SourceChip c={PV.model} /> <SourceChip c={PV.lvX} /> <SourceChip c={PV.lvAmp} /></p>
        <p role="status"><Rx t={vEnd > LIMIT ? S.over : vEnd < LOW ? S.under : S.inBand} /></p>
        <aside class="k-worked">
          <p><Rx t={S.fCard} /></p>
          <Formula mathml={F.drop!} label={tx(S.fL.drop)} />
          {screenOpen(4) ? <Formula mathml={F.rise!} label={tx(S.fL.rise)} /> : <><Formula mathml={F.rise0!} label={tx(S.fL.rise0)} /><p class="k-note"><Rx t={S.fLater} /></p></>}
        </aside>
      </>}
    </>
  );
}

// ── screen 2 ────────────────────────────────────────────────────────────────────────────────────────────────────
function Screen2() {
  const [len, setLen] = useState(0.6);
  const [tap, setTap] = useState<3 | 4>(3);
  const [pf95, setPf95] = useState(false);
  const g = useGate(2, ['c4', 'c5', 'c6']);
  const canQ = screenOpen(4);
  const pf = pf95 && canQ ? 0.95 : 1;
  const curves = useMemo(() => (g.open ? { v: LENS.map((L) => hostV(L, tap, pf)), i: LENS.map((L) => hostI(L, tap, pf)), x: crossing(tap, pf) } : null), [g.open, tap, pf]);
  const hv = hostV(len, tap, pf), hi = hostI(len, tap, pf);
  return (
    <>
      <p><Rx t={S.intro2} /> <SourceChip c={PV.band} /> <SourceChip c={PV.lvAmp} /></p>
      <Fixed />
      <Predict>
        <Quiz items={[C4]} onAnswer={ans('pv.host', g.mark)} />
        {g.done('c4') && <Challenge prompt={<p><Rx t={S.c5} /></p>} enStem={S.c5.en} answer={C5} tol={0.02} unit="kW" skill="pv.host" item="pv.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: C5W.w07, why: S.w07, tol: 0.01, accept: true }, { value: C5W.w08, why: S.w08 }, { value: C5W.w06, why: S.w06 }]} solution={<p><Rx t={S.c5s} /></p>} />}
        {g.done('c5') && <Quiz items={[C6]} onAnswer={ans('pv.host', g.mark)} />}
      </Predict>
      {!g.open || !curves ? <Locked /> : <>
        <Slider label={tx(S.lenL)} value={len} min={0.1} max={1} step={0.05} unit="km" frac={2} onChange={(v) => setLen(Math.round(v * 100) / 100)} test="len2" />
        <Field label={S.busL}><Choices name="bus" value={String(tap)} options={[{ id: '3', label: tx(S.bus400) }, { id: '4', label: tx(S.bus410) }]} onChange={(v) => setTap(v === '4' ? 4 : 3)} /></Field>
        {tap === 4 && <p class="k-note"><SourceChip c={PV.bus410} /> <SourceChip c={TR.taps} /></p>}
        {canQ ? <Field label={S.pfL}><Choices name="pf2" value={pf95 ? '95' : '1'} options={[{ id: '1', label: tx(S.pf1) }, { id: '95', label: tx(S.pf95) }]} onChange={(v) => setPf95(v === '95')} /></Field>
          : <p class="k-note" data-test="pf-later"><Rx t={S.pfLater} /></p>}
        <LinPlot x={[0.1, 1]} y={[0, 400]} xStep={0.1} yStep={100} xLabel={tx(S.xKm)} yLabel={tx(S.yKw)} title={tx(S.plot2)}
          desc={`${tx(S.hVL)} ${num(hv, 1)} kW${sep()}${tx(S.hIL)} ${num(hi, 1)} kW${sep()}${tx(S.crossL)} ${num(curves.x.lenKm, 2)} km`}
          series={[
            { id: 'min', pts: LENS.map((L, k) => [L, Math.min(curves.v[k]!, curves.i[k]!)]), cls: 'c1', label: tx(S.curMin) },
            { id: 'v', pts: LENS.map((L, k) => [L, curves.v[k]!]), cls: 'c2', label: tx(S.curV), dash: true },
            { id: 'i', pts: LENS.map((L, k) => [L, curves.i[k]!]), cls: 'c3', label: tx(S.curI), dash: true },
          ]}
          markers={Number.isFinite(curves.x.lenKm) ? [{ x: curves.x.lenKm, cls: 'c4', label: tx(S.crossL) }] : []}
          dots={[{ x: len, y: hv, cls: 'c2' }, { x: len, y: hi, cls: 'c3' }]} />
        <Readout rows={[[S.hVL, `${num(hv, 1)} kW`], [S.hVaL, pf === 1 ? `${num(hostApprox(len, tap), 1)} kW` : '-'], [S.hIL, `${num(hi, 1)} kW`]]} />
        <WordOut label={S.bindL} value={`${num(Math.min(hv, hi), 1)} kW`} word={hv <= hi ? S.bindV : S.bindI} test="bind" />
        <p class="k-note"><SourceChip c={PV.model} /> <SourceChip c={PV.r90} /></p>
        <aside class="k-worked">
          <h3><Rx t={S.limits} /></h3>
          <p><Rx t={S.limBand} /> <SourceChip c={PV.band} /> <SourceChip c={TR.band} /></p>
          <p><Rx t={S.limImm} /> <SourceChip c={PV.immunity} /></p>
        </aside>
        <aside class="k-worked">
          <h3><Rx t={S.defT} /> <SourceChip c={PV.sera} /></h3>
          <blockquote lang="ar" dir="rtl">«{PV.sera.value}»</blockquote>
          <p><Rx t={S.defNote} /></p>
        </aside>
        <aside class="k-worked" data-test="history">
          <h3><Rx t={S.histT} /> <SourceChip c={PV.ecra} /></h3>
          <p><Rx t={S.hist} /></p>
        </aside>
      </>}
    </>
  );
}

// ── screen 3 ────────────────────────────────────────────────────────────────────────────────────────────────────
function Screen3() {
  const [kwp, setKwp] = useState(300);
  const [m, setM] = useState<Month>('mar');
  const g = useGate(3, ['c7', 'c8', 'c9', 'c10']);
  const d = day(kwp, m);
  const hrs = Array.from({ length: 24 }, (_, h) => h);
  const rev = d.reverseHours.length ? `${d.reverseHours.length} h (${hh(d.reverseHours[0]!)}-${hh(d.reverseHours[d.reverseHours.length - 1]!)})` : tx(S.none);
  return (
    <>
      <p><Rx t={S.intro3} /> <SourceChip c={PV.pvgis} /> <SourceChip c={PV.load} /> <SourceChip c={PV.derate} /></p>
      <Fixed />
      <Predict>
        <Quiz items={[C7]} onAnswer={ans('pv.duck', g.mark)} />
        {g.done('c7') && <Challenge prompt={<p><Rx t={S.c8} /></p>} enStem={S.c8.en} answer={C8} tol={0.02} unit="kW" skill="pv.duck" item="pv.c8" test="c8" onTry={() => g.mark('c8')}
          wrongMap={[{ value: C8W.w13, why: S.w13, tol: 0.004 }, { value: C8W.w12, why: S.w12, tol: 0.004 }, { value: C8W.w14, why: S.w14 }, { value: C8W.w15, why: S.w15 }, { value: C8W.sign, why: S.wSign }]} solution={<p><Rx t={S.c8s} /></p>} />}
        {g.done('c8') && <Quiz items={[C9]} onAnswer={ans('pv.duck', g.mark)} />}
        {g.done('c9') && <Quiz items={[C10]} onAnswer={ans('pv.duck', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.kwpL)} value={kwp} min={0} max={400} step={10} unit="kWp" frac={0} onChange={setKwp} test="kwp" />
        <Field label={S.monthL}><Choices name="month" value={m} options={(['mar', 'jun', 'dec'] as const).map((x) => ({ id: x, label: tx(S.month[x]) }))} onChange={(v) => setM(v as Month)} /></Field>
        <p class="k-note"><Rx t={S.monthNote} /> <SourceChip c={PV.load} /></p>
        <LinPlot x={[0, 23]} y={[-550, 550]} xStep={3} yStep={250} xLabel={tx(S.xH)} yLabel={tx(S.yKw3)} title={tx(S.plot3)}
          desc={`${tx(S.minL)} ${num(d.min, 1)} kW ${tx(S.atH)} ${hh(d.minHour)}${sep()}${tx(S.peakL)} ${num(d.peak, 0)} kW ${tx(S.atH)} ${hh(d.peakHour)}${sep()}${tx(S.revL)}: ${rev}`}
          series={[
            { id: 'net', pts: hrs.map((h) => [h, d.net[h]!]), cls: 'c1', label: tx(S.sNet) },
            { id: 'load', pts: hrs.map((h) => [h, d.net[h]! + d.pv[h]!]), cls: 'c4', label: tx(S.sLoad), dash: true },
            { id: 'pv', pts: hrs.map((h) => [h, d.pv[h]!]), cls: 'c2', label: tx(S.sPv) },
            { id: 'rated', pts: [[0, 500], [23, 500], [23, -500], [0, -500]], cls: 'c3', label: tx(S.sRated), dash: true },
          ]}
          dots={[{ x: d.minHour, y: d.min, cls: 'c1' }]} />
        <Readout rows={[[S.minL, `${num(d.min, 1)} kW (${hh(d.minHour)})`], [S.peakL, `${num(d.peak, 0)} kW (${hh(d.peakHour)})`], [S.rampL, `${num(d.ramp, 1)} kW`]]} />
        <dl class="k-readout"><div><dt><Rx t={S.revL} /></dt><dd data-test="rev">{bidi(rev)}</dd></div></dl>
        <p class="k-note"><SourceChip c={PV.load} /> <SourceChip c={PV.derate} /> <SourceChip c={PV.pvgis} /></p>
        <aside class="k-worked"><p><Rx t={S.duckNote} /></p></aside>
      </>}
    </>
  );
}

// ── screen 4 ────────────────────────────────────────────────────────────────────────────────────────────────────
/** Bars for the four reactive-power methods (value labels on top; the chosen method outlined). */
function Bars({ title, yLabel, vals, lo, hi, sel, frac, unit, line }: { title: Text; yLabel: Text; vals: number[]; lo: number; hi: number; sel: number; frac: number; unit: string; line?: number }) {
  const L = 36, R = 8, T = 16, B = 30, W = 360, H = 170;
  const py = (v: number) => T + (1 - (Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * (H - T - B);
  const gw = (W - L - R) / vals.length, bw = 44;
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${tx(title)}. ${MODES.map((m, i) => `${tx(S.modeShort[m])}: ${num(vals[i]!, frac)} ${unit}`).join(sep())}`}>
        <line class="grid" x1={L} x2={W - R} y1={py(lo)} y2={py(lo)} />
        <text class="tick" x={L - 4} y={py(lo) + 3} text-anchor="end">{num(lo, 0)}</text>
        <text class="tick" x={L - 4} y={py(hi) + 3} text-anchor="end">{num(hi, 0)}</text>
        {line !== undefined && <g class="marker c3"><line x1={L} x2={W - R} y1={py(line)} y2={py(line)} /></g>}
        <text class="axis" x={10} y={(T + H - B) / 2} text-anchor="middle" transform={`rotate(-90 10 ${(T + H - B) / 2})`}>{svgText(tx(yLabel))}</text>
        {vals.map((v, i) => {
          const x = L + gw * i + (gw - bw) / 2;
          return <g key={i}>
            <rect class={i === sel ? 'c1' : 'c2'} x={x} y={py(v)} width={bw} height={Math.max(0.5, py(lo) - py(v))} style={{ strokeWidth: 0, opacity: i === sel ? 1 : 0.55 }} />
            <text class="tick" x={x + bw / 2} y={py(v) - 4} text-anchor="middle">{num(v, frac)}</text>
            <text class="tick" x={x + bw / 2} y={H - B + 14} text-anchor="middle" style={{ fill: 'var(--text)' }}>{tx(S.modeShort[MODES[i]!])}</text>
          </g>;
        })}
      </svg>
    </figure>
  );
}

function Screen4() {
  const [mode, setMode] = useState<Mode>('pf1');
  const g = useGate(4, ['c11', 'c12', 'c13']);
  const all = useMemo(() => (g.open ? MODES.map((x) => s4(x)) : null), [g.open]);
  const k = MODES.indexOf(mode);
  const r = all?.[k];
  const qvPts = (cv: typeof SEC_QV) => [0.88, cv.v1, cv.v2, cv.v3, cv.v4, 1.12].map((v) => [v, v <= cv.v1 ? -cv.qMax : v < cv.v2 ? -cv.qMax * (cv.v2 - v) / (cv.v2 - cv.v1) : v <= cv.v3 ? 0 : v < cv.v4 ? cv.qMax * (v - cv.v3) / (cv.v4 - cv.v3) : cv.qMax] as [number, number]);
  return (
    <>
      <p><Rx t={S.intro4} /> <SourceChip c={PV.qCap} /></p>
      <Fixed />
      <Predict>
        <Quiz items={[C11]} onAnswer={ans('pv.q', g.mark)} />
        {g.done('c11') && <Challenge prompt={<p><Rx t={S.c12} /></p>} enStem={S.c12.en} answer={C12} tol={0.01} unit="A" skill="pv.q" item="pv.c12" test="c12" onTry={() => g.mark('c12')}
          wrongMap={[{ value: C12W.w17, why: S.w17 }, { value: C12W.w18, why: S.w18 }, { value: C12W.w19, why: S.w19 }]} solution={<p><Rx t={S.c12s} /></p>} />}
        {g.done('c12') && <><p class="k-note"><SourceChip c={PV.qv} /></p><Quiz items={[C13]} onAnswer={ans('pv.q', g.mark)} /></>}
      </Predict>
      {/* the end voltage and the rise readouts answer C1: screen 4's controls wait for screen 1 too (review PV m-2) */}
      {!g.open || !all || !r ? <Locked /> : !screenOpen(1) ? <p class="k-note" data-test="need-1"><Rx t={S.needS1} /></p> : <>
        <Field label={S.modeL}><Choices name="qmode" value={mode} options={MODES.map((x) => ({ id: x, label: tx(S.mode[x]) }))} onChange={(v) => setMode(v as Mode)} /></Field>
        {mode === 'qvIeee' && <p class="k-note"><Rx t={S.ieeeNote} /> <SourceChip c={PV.ieee} /></p>}
        <LinPlot x={[0.88, 1.12]} y={[-60, 60]} xStep={0.1} yStep={20} xLabel={tx(S.xPu)} yLabel={tx(S.yQ)} title={tx(S.plotQv)}
          desc={`${tx(S.sOp)}: ${num(r.vEnd / U_N, 4)} pu${sep()}${num(r.qAbs, 1)} kvar`}
          series={[
            { id: 'sec', pts: qvPts(SEC_QV), cls: 'c1', label: tx(S.sSec) },
            { id: 'ieee', pts: qvPts(IEEE_QV), cls: 'c2', label: tx(S.sIeee), dash: true },
          ]}
          markers={[{ x: LIMIT / U_N, cls: 'c3', label: '420 V' }]}
          dots={[{ x: r.vEnd / U_N, y: r.qAbs, cls: 'c4' }]}>
          <span class="lg c4"><i aria-hidden="true" /><Rx t={S.sOp} /></span>
        </LinPlot>
        <Bars title={S.barsV} yLabel={S.yBarV} vals={all.map((x) => x.vEnd)} lo={400} hi={425} sel={k} frac={1} unit="V" line={LIMIT} />
        <Bars title={S.barsI} yLabel={S.yBarI} vals={all.map((x) => x.i)} lo={150} hi={180} sel={k} frac={1} unit="A" />
        <Readout rows={[[S.qAbsL, `${num(r.qAbs, 1)} kvar`], [S.vEndL, `${num(r.vEnd, 2)} V`], [S.vBusL, `${num(r.vBus, 2)} V`], [S.iL, `${num(r.i, 2)} A`], [S.lossL, `${num(r.lossKW, 3)} kW`],
          [S.approxL, mode === 'pf1' ? `${num(approx4(1), 2)} V` : mode === 'pf95' ? `${num(approx4(0.95), 2)} V` : '-']]} />
        <p class="k-note"><SourceChip c={PV.model} /> <SourceChip c={PV.qv} /> <SourceChip c={PV.modes} /></p>
        <aside class="k-worked"><p><Rx t={S.qCard} /></p><p class="k-note"><Rx t={S.qChips} /> <SourceChip c={PV.modes} /></p></aside>
      </>}
    </>
  );
}

// ── screen 5 ────────────────────────────────────────────────────────────────────────────────────────────────────
type Case = 'a' | 'b' | 'c';
/** An arrow from (x1, y1) to (x2, y2) with a drawn head (no <marker>, so no shared ids). */
function Arrow({ x1, y1, x2, y2, color, dash }: { x1: number; y1: number; x2: number; y2: number; color: string; dash?: boolean }) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const hx = x2 - ux * 8, hy = y2 - uy * 8;
  return <g>
    <line x1={x1} y1={y1} x2={hx} y2={hy} style={{ stroke: color, strokeWidth: 2.4, strokeDasharray: dash ? '4 3' : undefined }} />
    <polygon points={`${x2},${y2} ${hx - uy * 5},${hy + ux * 5} ${hx + uy * 5},${hy - ux * 5}`} style={{ fill: color }} />
  </g>;
}
/** The LV board: transformer, busbar, two feeders with fuses, PV houses on feeder 2; arrows for a case. LTR, never mirrored. */
function Board({ c, desc }: { c: Case | null; desc: string }) {
  const Y1 = 46, Y2 = 136, BX = 74, FX = 100;
  const house = (x: number) => <g key={x}>
    <rect x={x - 12} y={Y2 + 6} width={24} height={18} style={{ fill: 'var(--panel)', stroke: 'var(--text)', strokeWidth: 1.2 }} />
    <polygon points={`${x - 15},${Y2 + 7} ${x},${Y2 - 6} ${x + 15},${Y2 + 7}`} style={{ fill: 'color-mix(in srgb, var(--accent) 45%, var(--panel))', stroke: 'var(--text)', strokeWidth: 1.2 }} />
    <text class="tick" x={x} y={Y2 + 38} text-anchor="middle" style={{ fill: 'var(--text)' }}>{tx(S.pvTag)}</text>
  </g>;
  const fuse = (y: number, open: boolean, warn: boolean) => open
    ? <g><line x1={FX - 9} y1={y} x2={FX - 2} y2={y - 8} style={{ stroke: 'var(--text)', strokeWidth: 2 }} /><rect x={FX - 9} y={y - 5} width={18} height={10} style={{ fill: 'none', stroke: 'var(--muted)', strokeDasharray: '2 2' }} /></g>
    : <rect x={FX - 9} y={y - 5} width={18} height={10} rx={2} style={{ fill: warn ? 'var(--warn)' : 'var(--panel)', stroke: 'var(--text)', strokeWidth: 1.2 }} />;
  const fault = (x: number, y: number) => <g><polyline points={`${x - 6},${y - 10} ${x + 2},${y - 2} ${x - 2},${y + 2} ${x + 6},${y + 10}`} style={{ fill: 'none', stroke: 'var(--warn)', strokeWidth: 2.6 }} />
    <text class="tick" x={x} y={y - 14} text-anchor="middle" style={{ fill: 'var(--warn)' }}>{tx(S.faultTag)}</text></g>;
  const live = 'var(--live)', pv = 'var(--accent)', warn = 'var(--warn)';
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox="0 0 360 190" role="img" aria-label={`${tx(S.board)}. ${desc}`}>
        <circle cx={26} cy={(Y1 + Y2) / 2} r={13} style={{ fill: 'none', stroke: 'var(--text)', strokeWidth: 1.4 }} />
        <circle cx={40} cy={(Y1 + Y2) / 2} r={13} style={{ fill: 'none', stroke: 'var(--text)', strokeWidth: 1.4 }} />
        <text class="tick" x={33} y={(Y1 + Y2) / 2 + 28} text-anchor="middle">{tx(S.txL)}</text>
        <line x1={53} y1={(Y1 + Y2) / 2} x2={BX} y2={(Y1 + Y2) / 2} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        <line x1={BX} y1={Y1 - 10} x2={BX} y2={Y2 + 10} style={{ stroke: 'var(--text)', strokeWidth: 5 }} />
        <line x1={BX} y1={Y1} x2={FX - 9} y2={Y1} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        <line x1={FX + 9} y1={Y1} x2={346} y2={Y1} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        <line x1={BX} y1={Y2} x2={FX - 9} y2={Y2} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        <line x1={FX + 9} y1={Y2} x2={346} y2={Y2} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        {fuse(Y1, false, false)}{fuse(Y2, c === 'c', c === 'a')}
        <text class="tick" x={346} y={Y1 - 8} text-anchor="end" style={{ fill: 'var(--text)' }}>{tx(S.f1)}</text>
        <text class="tick" x={346} y={Y2 - 12} text-anchor="end" style={{ fill: 'var(--text)' }}>{tx(S.f2)}</text>
        {[200, 260].map(house)}
        {c === 'a' && <>{fault(290, Y1)}
          <Arrow x1={BX + 4} y1={Y1 - 8} x2={270} y2={Y1 - 8} color={live} />
          <Arrow x1={240} y1={Y2 - 10} x2={FX + 14} y2={Y2 - 10} color={pv} />
          <Arrow x1={BX + 10} y1={Y2 - 16} x2={BX + 10} y2={Y1 + 12} color={pv} /></>}
        {c === 'b' && <>{fault(325, Y2)}
          <Arrow x1={BX + 4} y1={Y2 - 10} x2={180} y2={Y2 - 10} color={live} />
          <Arrow x1={270} y1={Y2 - 14} x2={312} y2={Y2 - 14} color={pv} /></>}
        {c === 'c' && <>
          <g><line x1={150} y1={Y2} x2={150} y2={Y2 + 22} style={{ stroke: 'var(--ok)', strokeWidth: 2 }} />
            {[0, 1, 2].map((j) => <line key={j} x1={150 - 9 + j * 3} y1={Y2 + 22 + j * 4} x2={150 + 9 - j * 3} y2={Y2 + 22 + j * 4} style={{ stroke: 'var(--ok)', strokeWidth: 2 }} />)}
            <text class="tick" x={150} y={Y2 - 14} text-anchor="middle" style={{ fill: 'var(--ok)' }}>{tx(S.workTag)}</text></g>
          <Arrow x1={190} y1={Y2 - 10} x2={160} y2={Y2 - 10} color={warn} dash /></>}
      </svg>
      {c && <figcaption class="k-legend">
        {c !== 'c' && <span class="lg c1"><i aria-hidden="true" />{tx(S.txL)}</span>}
        <span class="lg c2"><i aria-hidden="true" style={c === 'c' ? { background: 'var(--warn)' } : undefined} />{tx(S.pvTag)}</span>
      </figcaption>}
    </figure>
  );
}

function Screen5() {
  const [cs, setCs] = useState<Case>('a');
  const g = useGate(5, ['c15', 'c16', 'c17']);
  return (
    <>
      <p><Rx t={S.intro5} /> <SourceChip c={PV.lit} /></p>
      <Board c={null} desc={tx(S.boardDesc)} />
      {/* Safety first (D-064, review round 1 m-3): the full card is on this screen from the start, never withheld; C16 applies it to a scene. */}
      <aside class="k-worked" data-test="safety">
        <h3><Rx t={S.safeT} /></h3>
        <p><Rx t={S.safe} /> <SourceChip c={PV.lom} /></p>
        <p class="k-note"><Rx t={S.safeRule} /></p>
      </aside>
      <Predict>
        <Quiz items={[C15]} onAnswer={ans('pv.prot', g.mark)} />
        {g.done('c15') && <Quiz items={[C16]} onAnswer={ans('pv.prot', g.mark)} />}
        {g.done('c16') && <Quiz items={[C17]} onAnswer={ans('pv.prot', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.caseL}><Choices name="case" value={cs} options={(['a', 'b', 'c'] as const).map((x) => ({ id: x, label: tx(S.cases[x]) }))} onChange={(v) => setCs(v as Case)} /></Field>
        <Board c={cs} desc={tx(S.caseTxt[cs])} />
        <p role="status" data-test="case"><Rx t={S.caseTxt[cs]} /> {cs === 'c' && <SourceChip c={PV.lom} />}</p>
        <p class="k-note"><Rx t={S.arrowsNote} /> <SourceChip c={PV.lit} /></p>
        <aside class="k-worked">
          <h3><Rx t={S.secFaultT} /> <SourceChip c={PV.faultI} /></h3>
          <p><Rx t={S.secFault} /></p>
          <p class="k-note"><Rx t={S.secFaultNote} /></p>
        </aside>
        <p class="k-note"><SourceChip c={PV.reconnect} /> <SourceChip c={PV.lom} /></p>
      </>}
    </>
  );
}

// ── «افهم» worked examples (spec §4; teaching rule 4, D-100: inputs first with their usual source, steps in symbols) ─
const f6 = (x: number) => num(x, 6);
const inRT: WInput = { sym: 'R_T', value: f6(RT), unit: 'Ω', src: 'test', note: { ar: '(من P_k الأعلى في مواصفة SEC)', en: '(from the SEC maximum P_k)' }, chip: TR.losses };
const inR: WInput = { sym: 'r', value: num(R_KM, 3, 3), unit: 'Ω/km', src: 'datasheet', chip: PF.lvR };
export const IN_E1: WInput[] = [inRT, inR, { sym: 'ℓ', value: '0.3', unit: 'km', src: 'sld' }, { sym: 'P_g', value: '80', unit: 'kW', src: 'planning', note: { ar: '(معامل قدرة 1)', en: '(power factor 1)' } }, { sym: 'U', value: '400', unit: 'V', src: 'sld' }];
export function e1Steps(): NStep[] {
  return [
    { label: S.st.r, sym: 'R = R_T + r·ℓ', formula: `R = ${f6(RT)} + ${num(R_KM, 3)} × 0.3`, value: E1.R, unit: 'Ω', frac: 6, absTol: 0.0002 },
    { label: S.st.pr, sym: 'ΔU_g ≈ P_g·R/U', formula: `ΔU = 80000 × ${f6(E1.R)} / 400`, value: E1.pr, unit: 'V', frac: 2, note: S.noteE1 },
    { label: S.st.pct, sym: 'ΔU_g/U', formula: `${num(E1.pr, 2)} / 400 × 100`, value: (E1.pr / U_N) * 100, unit: '%', frac: 2 },
  ];
}
export const IN_E2: WInput[] = [
  { sym: 'P_g', value: '100', unit: 'kW', src: 'planning' }, { sym: 'PF', value: '0.95', unit: '', src: 'planning', note: { ar: '(يمتص)', en: '(absorbing)' } },
  { sym: 'ℓ', value: '0.5', unit: 'km', src: 'sld' }, inRT, { sym: 'X_T', value: f6(XT), unit: 'Ω', src: 'nameplate', chip: TR.uk }, inR,
  { sym: 'x', value: num(X_KM, 3, 3), unit: 'Ω/km', src: 'datasheet', chip: PV.lvX }, { sym: 'U', value: '400', unit: 'V', src: 'sld' },
];
export function e2Steps(): NStep[] {
  return [
    { label: S.st.q, sym: 'Q_abs = P_g·tan φ', formula: `Q = 100 × ${num(tanOf(0.95), 5)}`, value: E2.q, unit: 'kvar', frac: 2 },
    { label: S.st.r, sym: 'R = R_T + r·ℓ', formula: `R = ${f6(RT)} + ${num(R_KM, 3)} × 0.5`, value: E2.R, unit: 'Ω', frac: 6, absTol: 0.0002 },
    { label: S.st.x, sym: 'X = X_T + x·ℓ', formula: `X = ${f6(XT)} + ${num(X_KM, 3)} × 0.5`, value: E2.X, unit: 'Ω', frac: 6, absTol: 0.0002 },
    { label: S.st.pr, sym: 'P_g·R/U', formula: `100000 × ${f6(E2.R)} / 400`, value: E2.pr, unit: 'V', frac: 2 },
    { label: S.st.qx, sym: 'Q_abs·X/U', formula: `${num(E2.q * 1000, 0)} × ${f6(E2.X)} / 400`, value: E2.qx, unit: 'V', frac: 2 },
    { label: S.st.du, sym: 'ΔU_g ≈ (P_g·R − Q_abs·X)/U', formula: `ΔU = ${num(E2.pr, 2)} − ${num(E2.qx, 2)}`, value: E2.approx, unit: 'V', frac: 2, note: S.noteE2 },
  ];
}
export const IN_E3: WInput[] = [
  { sym: 'U_bus', value: '400', unit: 'V', src: 'nameplate', note: { ar: '(الوضع 3، دون حمل)', en: '(tap 3, no load)' } }, { sym: 'U_lim', value: String(LIMIT), unit: 'V', src: 'planning', chip: PV.band },
  inRT, inR, { sym: 'ℓ', value: '0.4', unit: 'km', src: 'sld' }, { sym: 'U', value: '400', unit: 'V', src: 'sld' },
];
export function e3Steps(): NStep[] {
  return [
    { label: S.st.r, sym: 'R = R_T + r·ℓ', formula: `R = ${f6(RT)} + ${num(R_KM, 3)} × 0.4`, value: E3.R, unit: 'Ω', frac: 6, absTol: 0.0002 },
    { label: S.st.host, sym: 'P_host ≈ (U_lim − U_bus)·U/R', formula: `P = 20 × 400 / ${f6(E3.R)} / 1000`, value: E3.approx, unit: 'kW', frac: 1, note: S.noteE3 },
  ];
}
export const IN_E4: WInput[] = [
  { sym: 'P_load', value: '200', unit: 'kW', src: 'planning' }, { sym: 'G', value: '850', unit: 'W/m²', src: 'survey' }, { sym: 'G_ref', value: '1000', unit: 'W/m²', src: 'standard' },
  { sym: 'P_p', value: '250', unit: 'kWp', src: 'planning' }, { sym: 'k', value: num(PV.derate.value, 4), unit: '', src: 'assumption', chip: PV.derate },
];
export function e4Steps(): NStep[] {
  const ppv = Number(num((250 * 850 * PV.derate.value) / 1000, 2));
  return [
    { label: S.st.ppv, sym: 'P_PV = P_p·(G/G_ref)·k', formula: `250 × 850/1000 × ${num(PV.derate.value, 4)}`, value: ppv, unit: 'kW', frac: 2 },
    { label: S.st.net, sym: 'P_net = P_load − P_PV', formula: `200 − ${num(ppv, 2)}`, value: 200 - ppv, unit: 'kW', frac: 2, absTol: 0.1 },
  ];
}

export { q1, q2, q4, Q1_LENS, Q1_PS, Q2_LENS, Q4_CASES } from './items';

// ── «تحقّق» seeded items (spec §5, V-25) ────────────────────────────────────────────────────────────────────────
function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p>{bidi(tx(q.prompt))}</p>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={q.tol} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.03 * Math.abs(q.answer))} solution={<p class="k-ltr">{q.solution}</p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><Rx t={S.newQ} /></button>
    </div>
  );
}
export default function PvLab({ go, screen }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  const [scr, setScr] = useState(() => (screen && /^[1-5]$/.test(screen) ? Number(screen) - 1 : 0));
  const [c14, setC14] = useState(() => store.get('gs.labpv.c14') === '1');
  // «افهم», «تحقّق» and «للمتقدمين» parts open with their screen, so no idea, example or note names a key before its attempt
  const op = [1, 2, 3, 4, 5].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater(), lc = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); };
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
      {scr === 3 && <Screen4 />}
      {scr === 4 && <Screen5 />}
    </>
  );
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  // teaching template (rule 10, D-100): topics, one section each, then how to use. Titles, transition lines and case cards
  // are open; the prose, formulas, notes and worked examples of a topic wait for its screen
  const understand = (
    <>
      <TopicList topics={(['rise', 'host', 'duck', 'q', 'prot'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="rise" n={1} title={TOPICS.rise.title}>
        <CaseCard {...TOPICS.rise.case} test="case-rise" />
        {op[0] ? <div data-test="u-rise">
          <p><RxS t={S.u[0]} /></p>
          <p><RxS t={S.u[1]} /></p>
          {sf('rr')}{sf('drop')}{sf('rise0')}
          <Note kind="assume"><p><RxS t={NOTES.model} /> <SourceChip c={PV.stiff} /> <SourceChip c={PV.lumped} /> <SourceChip c={PV.r90} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.approx} /> <SourceChip c={PV.model} /></p></Note>
          <WorkedExample title={S.E1} intro={WORKED.e1} inputs={IN_E1} steps={e1Steps()} blank={[]} />
        </div> : lu(1)}
      </Topic>
      <Topic id="host" n={2} title={TOPICS.host.title} bridge={TOPICS.host.bridge}>
        <CaseCard {...TOPICS.host.case} test="case-host" />
        {op[1] ? <div data-test="u-host">
          <p><RxS t={S.u[2]} /> <SourceChip c={PV.sera} /></p>
          {sf('dumax')}{sf('host')}
          <Note kind="note"><p><RxS t={NOTES.limits} /> <SourceChip c={PV.band} /> <SourceChip c={PV.immunity} /></p></Note>
          <WorkedExample title={S.E3} intro={WORKED.e3} inputs={IN_E3} steps={e3Steps()} blank={[0, 1]} onDone={(ok) => recordEvidence('pv.host', ok, 'pv.e3')} />
        </div> : lu(2)}
      </Topic>
      <Topic id="duck" n={3} title={TOPICS.duck.title} bridge={TOPICS.duck.bridge}>
        <CaseCard {...TOPICS.duck.case} test="case-duck" />
        {op[2] ? <div data-test="u-duck">
          <p><RxS t={S.u[3]} /></p>
          {sf('ppv')}{sf('net')}
          <Note kind="assume"><p><RxS t={NOTES.month} /> <SourceChip c={PV.derate} /> <SourceChip c={PV.load} /></p></Note>
          <WorkedExample title={S.E4} intro={WORKED.e4} inputs={IN_E4} steps={e4Steps()} blank={[1]} />
        </div> : lu(3)}
      </Topic>
      <Topic id="q" n={4} title={TOPICS.q.title} bridge={TOPICS.q.bridge}>
        <CaseCard {...TOPICS.q.case} test="case-q" />
        {/* u[4] and E2 state the rise (C1's key): they wait for screen 1 too (review PV m-2) */}
        {op[3] && !op[0] ? lu(1) : op[3] ? <div data-test="u-q">
          <p><RxS t={S.u[4]} /></p>
          {sf('rise')}{sf('i')}
          <VariantTable {...VARIANTS} test="variants-du" />
          <Note kind="note"><p><RxS t={NOTES.sign} /></p><p><RxS t={NOTES.qv} /> <SourceChip c={PV.qv} /> <SourceChip c={PV.modes} /></p></Note>
          <WorkedExample title={S.E2} intro={WORKED.e2} inputs={IN_E2} steps={e2Steps()} blank={[4, 5]} onDone={(ok) => recordEvidence('pv.q', ok, 'pv.e2')} />
          <Challenge prompt={<p><RxS t={S.c14} /></p>} enStem={S.c14.en} answer={C14.key} tol={0.02} unit="kvar/kW" skill="pv.q" item="pv.c14" test="c14"
            onTry={() => { store.set('gs.labpv.c14', '1'); setC14(true); }}
            wrongMap={[{ value: C14.w21, why: S.w21 }, { value: C14.w22, why: S.w22 }]} solution={<p><RxS t={S.c14s} /></p>} />
          {/* R > X and Q/P = r/x answer C14: shown after its attempt */}
          {c14 && <><p><RxS t={S.u5b} /></p>{sf('qp')}</>}
        </div> : lu(4)}
      </Topic>
      <Topic id="prot" n={5} title={TOPICS.prot.title} bridge={TOPICS.prot.bridge}>
        <CaseCard {...TOPICS.prot.case} test="case-prot" />
        {op[4] ? <div data-test="u-prot">
          <p><RxS t={S.u[5]} /> <SourceChip c={PV.lom} /> <SourceChip c={PV.reconnect} /></p>
          <Note kind="note"><p><RxS t={NOTES.safe} /></p></Note>
        </div> : lu(5)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  const check = (
    <>
      {/* each item waits for its screen: a hint, option or solution here may name a «جرّب» key */}
      {op[0] ? <SeededQ id="pv.q1" make={q1} /> : lc(1)}
      {op[1] ? <SeededQ id="pv.q2" make={q2} /> : lc(2)}
      {op[2] ? <Quiz items={[Q3]} onAnswer={(id, ok) => recordEvidence('pv.duck', ok, `pv.${id}`)} /> : lc(3)}
      {op[3] ? <SeededQ id="pv.q4" make={q4} /> : lc(4)}
      {op[4] ? <Quiz items={[Q5]} onAnswer={(id, ok) => recordEvidence('pv.prot', ok, `pv.${id}`)} /> : lc(5)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const o = (n: number) => screenOpen(n);
  const advanced = (
    <>
      {o(1) && o(2) && <p><Rx t={S.adv.exact} /> <SourceChip c={PV.model} /></p>}
      {o(1) && <p><Rx t={S.adv.spread} /> <SourceChip c={PV.lumped} /></p>}
      {o(4) && <><p><Rx t={S.adv.qv} /> <SourceChip c={PV.qv} /> <SourceChip c={PV.ieee} /> <SourceChip c={PV.modes} /></p><p><Rx t={S.adv.sign} /> <SourceChip c={PV.qCap} /></p></>}
      {o(1) && <p><Rx t={S.adv.single} /> <SourceChip c={PV.imbalance} /></p>}
      {o(1) && <><p><Rx t={S.adv.hist} /> <SourceChip c={PV.ecra} /> <SourceChip c={PV.sera} /> <SourceChip c={PV.categories} /></p>
      <p><Rx t={S.adv.mitig} /> <SourceChip c={PV.curtail} /></p></>}
      {o(5) && <p><Rx t={S.adv.iface} /> <SourceChip c={PV.interface} /> <SourceChip c={PV.lom} /></p>}
      {!(o(1) && o(2) && o(4) && o(5)) && <p class="k-note" data-test="adv-later"><Rx t={S.adv.later} /></p>}
      <p class="k-note"><SourceChip c={PV.secStd} /> <SourceChip c={PV.iec61727} /> <SourceChip c={PV.ieeeIsland} /> <SourceChip c={PV.yield} /></p>
    </>
  );
  const inGrid = (
    <>
      <p><Rx t={S.grid.g1} /> <SourceChip c={TR.losses} /></p>
      <p><Rx t={S.grid.g2} /></p>
      <a class="btn ghost" href="#/lab/tx?s=4"><Rx t={S.grid.tx} /></a>
      <a class="btn ghost" href="#/lab/power?s=3"><Rx t={S.grid.pow} /></a>
      <a class="btn ghost" href="#/play?v=1&s=6&d=normal"><Rx t={S.grid.open} /></a>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={false} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
