import { useMemo, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import {
  ratedA, throughFaultA, inrushA, damageTime, damageEnd, DAMAGE_FROM, UK, SIZES, type Kva, inrushWave, INRUSH_S,
  FUSE_RATINGS, fuse, fuseMelt, fuseClear, fuseCheck, smallestFuse, feederOnly,
  relayTime, relayCheck, type TRelay, type TCurve, HS_REACH, BREAKER_S,
  RATIOS, RELAY_VA, burdenOhm, ctCheck, saturation, rct, alfEff, accurateA, requiredA, WAKE_A,
} from '../../engine/tprot';
import { elementTime, type ElementSetting } from '../../engine/protection';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LogLog, logspace, type Series, type Marker, type Band, type Dot } from '../kit/LogLog';
import { LinPlot } from '../kit/LinPlot';
import { ButSoChain, ButSoTable, useChain } from '../kit/ButSoChain';
import { Challenge, Quiz, SourceChip, tx, type Text, type NStep, type WInput, RxS, SymProse, bidi, svgText } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, VariantTable } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num, sig } from '../kit/format';
import { store } from '../../i18n/i18n';
import { PR, TP, TR } from '../../data/constants';
import { maxFault } from '../idmt/model';
import F from './tprot.texmap';
import { S, CHAIN, QA } from './strings';
import { q1, q2, q3, SK_MVA, type Made } from './items';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED, VARIANTS } from './teach';

/**
 * Transformer protection, built up as a "but… so…" chain (docs/labs/tprot.md, docs/METHOD-but-so.md; D-083).
 * Screen 1 is the chain (predict each break before it is shown); screens 2–4 show the breaks on curves: no protection
 * and the fuse (inrush, withstand, earth fault, size), the breaker and relay (load, inrush, LV window, withstand,
 * grading with the feeder), the CT (effective ALF, saturation, self-power). Numbers from src/engine/tprot.ts,
 * cross-checked in validation/check_tprot.py.
 */
const LAB = 'tprot';
const openKey = (n: number) => `gs.lab${LAB}.open.${n}`;
const CHAIN_KEY = `gs.lab${LAB}.chain`;
/** screen 1 opens when the whole chain is open; screens 2–4 when their predict items had one attempt each */
export const screenOpen = (n: number) => (n === 1 ? Number(store.get(CHAIN_KEY)) >= CHAIN.length : store.get(openKey(n)) === '1');

function useGate(screen: number, ids: string[]) {
  const [open, setOpen] = useState(() => screenOpen(screen));
  const dKey = `gs.lab${LAB}.done.${screen}`;
  const [done, setDone] = useState<string[]>(() => { try { return JSON.parse(store.get(dKey) || '[]') as string[]; } catch { return []; } });
  const mark = (id: string) => setDone((d) => {
    const n = d.includes(id) ? d : [...d, id];
    store.set(dKey, JSON.stringify(n));
    if (ids.every((x) => n.includes(x))) { store.set(openKey(screen), '1'); setOpen(true); }
    return n;
  });
  return { open, mark, done: (id: string) => open || done.includes(id) };
}
function Predict({ children }: { children: ComponentChildren }) { return <div class="k-predict"><p class="k-note"><RxS t={S.predict} /></p>{children}</div>; }
function Locked() { return <p class="k-note k-locked" data-test="locked"><RxS t={S.locked} /></p>; }
function Field({ label, children, n }: { label: Text; children: ComponentChildren; n?: number }) { return <div class={`k-field${n ? ` tp-c${n}` : ''}`}><span class="k-lbl"><RxS t={label} /></span>{children}</div>; }
function Readout({ rows, test }: { rows: [Text, string][]; test?: string }) {
  return <dl class={`k-readout tp-n${rows.length}`} data-test={test}>{rows.map(([l, v], i) => <div key={i}><dt><RxS t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
/** Verdict lamps: green on, red off; the state is also text for screen readers. */
function Lamps({ rows, test }: { rows: [Text, boolean][]; test: string }) {
  return (
    <ul class="k-lamps tp" data-test={test}>
      {rows.map(([l, ok], i) => <li key={i} class={ok ? 'on' : ''} data-ok={ok ? '1' : '0'}><i aria-hidden="true" /><span><RxS t={l} /></span> <span class="sr-only">{ok ? '✓' : '✗'}</span></li>)}
    </ul>
  );
}
const ans = (skill: string, mark: (id: string) => void) => (id: string, ok: boolean) => { recordEvidence(skill, ok, `${LAB}.${id}`); mark(id); };

/** The lab-wide settings: transformer size, relay, earth setting, feeder TMS (screens 2–4 share them). */
interface Net { kva: Kva; relay: TRelay; ie: number; fTms: number }
const DEFAULT_NET: Net = { kva: 1000, relay: { curve: 'IEC_SI', isA: 65, tms: 0.1 }, ie: 40, fTms: 0.1 };
const FEEDER = (tms: number): ElementSetting => ({ curve: 'IEC_SI', pickupA: 400, tms });
const EARTH_A = TP.earthEx.value;
const X: [number, number] = [10, 30000], Y: [number, number] = [0.01, 1000];
const kvaOpts = () => SIZES.map((k) => ({ id: String(k), label: `${k} kVA` }));

/** withstand curve points (I²t from 2·In to In/uk) */
function damagePts(kva: number): [number, number][] {
  const uk = UK[kva] ?? 6;
  return logspace(DAMAGE_FROM * ratedA(kva), damageEnd(kva, uk), 30).map((i) => [i, damageTime(i, kva, uk)]);
}
/** an inverse curve from just above its start; `t` may return 0 (instantaneous), drawn at 0.02 s with a vertical drop */
function curvePts(t: (i: number) => number, from: number, i2?: number): [number, number][] {
  const xs = logspace(from * 1.0005, X[1], 90);
  if (i2 !== undefined && i2 > from && i2 < X[1]) xs.push(i2 * 0.9999, i2);
  return xs.sort((a, b) => a - b).map((i) => [i, Math.max(t(i), 0.02)]);
}

// ── screen 1: the chain ─────────────────────────────────────────────────────────────────────────────────────────
function Screen1({ goScr, onChain }: { goScr: (n: number) => void; onChain: () => void }) {
  const chain = useChain(CHAIN_KEY, CHAIN.length);
  const onAnswer = (id: string, ok: boolean) => recordEvidence('tprot.chain', ok, `${LAB}.chain.${id}`);
  const c = { ...chain, open: (k: number) => { chain.open(k); if (k >= CHAIN.length) onChain(); } };
  return (
    <>
      <p><RxS t={S.chainIntro} /></p>
      <ButSoChain goal={S.goal} start={S.start} steps={CHAIN} result={S.result} labels={S.lbl} chain={c} onSim={goScr} onAnswer={onAnswer}
        after={<>
          <p class="k-note" data-test="chain-done"><RxS t={S.chainDone} /></p>
          <ButSoTable steps={CHAIN} caption={S.sumCap} cols={S.sumCols} />
        </>} />
      <p class="k-note"><SourceChip c={TP.striker} /> <SourceChip c={TP.vendorCb} /> <SourceChip c={TP.secRelay} /> <SourceChip c={TP.secSmart} /></p>
    </>
  );
}

// ── screen 2: no protection, then the fuse ──────────────────────────────────────────────────────────────────────
function Screen2({ net, setNet }: { net: Net; setNet: (n: Net) => void }) {
  const g = useGate(2, ['c1', 'c2']);
  const [dev, setDev] = useState<'none' | 'fuse'>('none');
  const kva = net.kva, uk = UK[kva] ?? 6;
  const auto = smallestFuse(kva, SK_MVA);
  const [inF, setInF] = useState<number>(63);
  const feeder = FEEDER(0.1);
  const itf = throughFaultA(kva, uk, SK_MVA);
  const fo = feederOnly(kva, feeder, SK_MVA), fc = fuseCheck(kva, inF, SK_MVA, EARTH_A);
  const f = fuse(inF);
  const series: Series[] = [
    { id: 'dmg', pts: damagePts(kva), cls: 'c3', label: tx(S.sDamage), dash: true },
    { id: 'feeder', pts: curvePts((i) => elementTime(feeder, i), 1.1 * feeder.pickupA), cls: 'c1', label: tx(S.sFeeder) },
  ];
  if (dev === 'fuse') {
    series.push({ id: 'melt', pts: logspace(f.iminMult * inF * 1.002, X[1], 90).map((i): [number, number] => [i, fuseMelt(inF, i)]).filter(([, t]) => t >= Y[0]), cls: 'c2', label: `${tx(S.sFuse)} ${num(inF, 1)} A` });
    series.push({ id: 'clr', pts: logspace(f.iminMult * inF * 1.002, X[1], 90).map((i): [number, number] => [i, fuseClear(inF, i)]).filter(([, t]) => t >= Y[0]), cls: 'c4', label: tx(S.sFuseClr), dash: true });
  }
  const bands: Band[] = dev === 'none' ? [{ x0: feeder.pickupA, x1: 1.1 * feeder.pickupA, cls: 'c1' }] : [{ x0: f.iminMult * inF, x1: f.i3Mult * inF, cls: 'c2' }];
  const markers: Marker[] = [{ x: itf, cls: 'c3', label: tx(S.mLv) }, { x: EARTH_A, cls: 'c4', label: tx(S.mEarth) }];
  const inrushOk = dev === 'fuse' ? fc.inrush : true;
  const dots: Dot[] = [{ x: inrushA(kva), y: INRUSH_S, cls: inrushOk ? 'c4' : 'c3' }];
  const wave = useMemo(() => {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 720; k++) { const t = (0.3 * k) / 720; pts.push([t, inrushWave(kva, t) / ratedA(kva)]); }
    return pts;
  }, [kva]);
  const desc = `${tx(S.mLv)} ${num(itf, 1)} A; ${tx(S.dInrush)} ${num(inrushA(kva), 1)} A, 0.1 s`;
  return (
    <>
      <p><RxS t={S.intro2} /> <SourceChip c={TR.uk} /> <SourceChip c={TP.withstand} /></p>
      <Predict>
        <Challenge prompt={<p><RxS t={S.c1} /></p>} enStem={S.c1.en} answer={throughFaultA(500, 5, SK_MVA)} tol={0.01} unit="A" skill="tprot.fuse" item={`${LAB}.c1`} test="c1" onTry={() => g.mark('c1')}
          wrongMap={[{ value: throughFaultA(500, 5), why: S.c1w.inf, accept: true }, { value: throughFaultA(500, 5, SK_MVA) * 34.5, why: S.c1w.lv }, { value: ratedA(500) * 0.05, why: S.c1w.mul }]}
          solution={<p><RxS t={S.c1s} /></p>} />
        {g.done('c1') && <Challenge prompt={<p><RxS t={S.c2} /></p>} enStem={S.c2.en} answer={inrushA(1000)} tol={0.01} unit="A" skill="tprot.fuse" item={`${LAB}.c2`} test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: ratedA(1000), why: S.c2w.in1 }, { value: 10 * ratedA(1000), why: S.c2w.ten }, { value: inrushA(1000) * 34.5, why: S.c2w.lv }]}
          solution={<p><RxS t={S.c2s} /> <SourceChip c={TP.inrush} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <div class="tp-dev" data-test="s2-open">
        <Field label={S.devL}><Choices name="dev" value={dev} options={[{ id: 'none', label: tx(S.devNone) }, { id: 'fuse', label: tx(S.devFuse) }]} onChange={(v) => setDev(v as 'none' | 'fuse')} /></Field>
        <Field label={S.kvaL} n={4}><Choices name="kva" value={String(kva)} options={kvaOpts()} onChange={(v) => setNet({ ...net, kva: Number(v) as Kva })} /></Field>
        {dev === 'fuse' && <Field label={S.fuseL}><Choices name="fuse" value={String(inF)} options={FUSE_RATINGS.map((r) => ({ id: String(r), label: `${num(r, 1)} A` }))} onChange={(v) => setInF(Number(v))} /></Field>}
        <div data-test="tcc2">
          <LogLog x={X} y={Y} series={series} bands={bands} markers={markers} dots={dots} xLabel={tx(S.xI)} yLabel={tx(S.yT)} title={tx(S.plot2)} desc={desc}>
            <span class="lg dot c4"><i aria-hidden="true" />{bidi(tx(S.dInrush))}</span>
            <span class={`lg lgband ${dev === 'none' ? 'c1' : 'c2'}`}><i aria-hidden="true" />{bidi(tx(dev === 'none' ? S.bandNo : S.bandStriker))}</span>
          </LogLog>
        </div>
        <Readout test="read2" rows={[[S.readLv, `${num(itf, 1)} A`], [S.readInrush, `${num(inrushA(kva), 1)} A`], [S.readDamage, `${num(fo.tDamage, 2)} s`],
          [S.readClear, dev === 'none' ? (fo.guaranteed ? `${num(fo.t, 2)} s` : '-') : Number.isFinite(fc.tThrough) ? `${num(fc.tThrough, 3)} s` : '-']]} />
        {dev === 'none'
          ? <Lamps test="lamps2" rows={[[S.lamp.feederSees, fo.guaranteed], [S.lamp.feederInTime, fo.inTime], [S.lamp.alone, false]]} />
          : <Lamps test="lamps2" rows={[[S.lamp.inrush, fc.inrush], [S.lamp.overload, fc.overload], [S.lamp.protects, fc.protects], [S.lamp.earth, fc.earth]]} />}
        {dev === 'fuse' && (auto === null ? <p class="k-note" data-test="nofuse"><b><RxS t={S.noFuse} /></b> <SourceChip c={TP.fuseMax} /></p>
          : <p class="k-note" data-test="smallest">{bidi(tx(S.smallest).replace('{r}', num(auto, 1)))} <SourceChip c={PR.mvFuse} /></p>)}
        {dev === 'fuse' && <p class="k-note"><RxS t={S.strikerNote} /> <SourceChip c={TP.backup} /> <SourceChip c={TP.strikerTime} /></p>}
        <p class="k-note"><SourceChip c={TP.damageShape} /> {kva === 2000 && <SourceChip c={TP.uk2000} />} <SourceChip c={TP.earthEx} /></p>
        <div data-test="wave">
          <LinPlot x={[0, 0.3]} y={[0, 18]} xStep={0.05} yStep={3} series={[{ id: 'w', pts: wave, cls: 'c2', label: tx(S.sWave) }, { id: 'r', pts: [[0, Math.SQRT2], [0.3, Math.SQRT2]], cls: 'c1', label: tx(S.sRated), dash: true }]}
            xLabel={tx(S.xMs)} yLabel={tx(S.yIn)} title={tx(S.wave)} desc={tx(S.waveNote)} />
        </div>
        <p class="k-note"><RxS t={S.waveNote} /> <SourceChip c={TP.inrushShape} /> <SourceChip c={PR.harm2} /></p>
      </div>}
    </>
  );
}

// ── screen 3: the breaker and relay ─────────────────────────────────────────────────────────────────────────────
function Screen3({ net, setNet, iMax }: { net: Net; setNet: (n: Net) => void; iMax: number }) {
  const g = useGate(3, ['c3', 'c4']);
  const kva = net.kva, r = net.relay, uk = UK[kva] ?? 6;
  const itf = throughFaultA(kva, uk, SK_MVA);
  const feeder = FEEDER(net.fTms);
  const c = relayCheck(kva, r, feeder, iMax, SK_MVA, net.ie, EARTH_A);
  const setR = (p: Partial<TRelay>) => setNet({ ...net, relay: { ...r, ...p } });
  const hs = r.i2A !== undefined;
  const series: Series[] = [
    { id: 'dmg', pts: damagePts(kva), cls: 'c3', label: tx(S.sDamage), dash: true },
    { id: 'feeder', pts: curvePts((i) => elementTime(feeder, i), 1.1 * feeder.pickupA), cls: 'c1', label: `${tx(S.sFeeder)} · TMS ${num(net.fTms, 3)}` },
    { id: 'relay', pts: curvePts((i) => relayTime(r, i), 1.1 * r.isA, r.i2A), cls: 'c2', label: tx(S.sRelay) },
  ];
  const markers: Marker[] = [{ x: itf, cls: 'c3', label: tx(S.mLv) }, { x: iMax, cls: 'c1', label: tx(S.mMax) }];
  const dots: Dot[] = [{ x: inrushA(kva), y: INRUSH_S, cls: c.inrush ? 'c4' : 'c3' }];
  const all = c.load && c.inrush && c.lv && c.damage && c.upstream && c.earth;
  return (
    <>
      <p><RxS t={S.intro3} /></p>
      <Predict>
        <Challenge prompt={<p><RxS t={S.c3} /></p>} enStem={S.c3.en} answer={relayTime({ curve: 'IEC_SI', isA: 65, tms: 0.1 }, 672.4)} tol={0.02} unit="s" skill="tprot.relay" item={`${LAB}.c3`} test="c3" onTry={() => g.mark('c3')}
          wrongMap={[{ value: 0.1, why: S.c3w.tms }, { value: relayTime({ curve: 'IEC_SI', isA: ratedA(1000), tms: 0.1 }, 672.4), why: S.c3w.inA }, { value: relayTime({ curve: 'IEC_SI', isA: 65, tms: 0.1 }, 672.4) + BREAKER_S, why: S.c3w.brk }]}
          solution={<p><RxS t={S.c3s} /></p>} />
        {g.done('c3') && <Quiz items={[{ id: 'c4', stem: S.c4, enStem: S.c4.en, options: S.c4o.map((t, i) => ({ id: 'abc'[i]!, text: t })), answer: 'b', wrong: S.c4w, solution: S.c4s }]} onAnswer={ans('tprot.relay', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <div class="tp-dev" data-test="s3-open">
        <Field label={S.kvaL} n={4}><Choices name="kva3" value={String(kva)} options={kvaOpts()} onChange={(v) => setNet({ ...net, kva: Number(v) as Kva })} /></Field>
        <Field label={S.curveL}><Choices name="curve" value={r.curve} options={(['IEC_SI', 'IEC_VI', 'IEC_EI'] as TCurve[]).map((k) => ({ id: k, label: k.slice(4) }))} onChange={(v) => setR({ curve: v as TCurve })} /></Field>
        <Slider label={svgText(tx(S.isL))} value={r.isA} min={20} max={200} step={5} unit="A" frac={0} onChange={(v) => setR({ isA: v })} test="is" />
        <Slider label={svgText(tx(S.tmsL))} value={r.tms} min={0.05} max={0.5} step={0.025} unit="" frac={3} onChange={(v) => setR({ tms: Math.round(v * 1000) / 1000 })} test="tms" />
        <Field label={S.hsL}><Choices name="hs" value={hs ? 'yes' : 'no'} options={[{ id: 'no', label: tx(S.hsOff) }, { id: 'yes', label: tx(S.hsOn) }]} onChange={(v) => setR({ i2A: v === 'yes' ? Math.ceil((HS_REACH * itf) / 50) * 50 : undefined })} /></Field>
        {hs && <Slider label={svgText(tx(S.hsA))} value={r.i2A!} min={200} max={4000} step={50} unit="A" frac={0} onChange={(v) => setR({ i2A: v })} test="hs" />}
        <Slider label={svgText(tx(S.ieL))} value={net.ie} min={10} max={100} step={5} unit="A" frac={0} onChange={(v) => setNet({ ...net, ie: v })} test="ie" />
        <Slider label={svgText(tx(S.fTmsL))} value={net.fTms} min={0.05} max={0.5} step={0.025} unit="" frac={3} onChange={(v) => setNet({ ...net, fTms: Math.round(v * 1000) / 1000 })} test="ftms" />
        <div data-test="tcc3">
          <LogLog x={X} y={Y} series={series} markers={markers} dots={dots} xLabel={tx(S.xI)} yLabel={tx(S.yT)} title={tx(S.plot2)} desc={`${tx(S.readTlv)} ${num(c.tLv, 3)} s`}>
            <span class="lg dot c4"><i aria-hidden="true" />{bidi(tx(S.dInrush))}</span>
          </LogLog>
        </div>
        <Readout test="read3" rows={[[S.readTlv, Number.isFinite(c.tLv) ? `${num(c.tLv, 3)} s` : '-'], [S.readTin, Number.isFinite(c.tInrush) ? `${num(c.tInrush, 3)} s` : '-'],
          [S.readWorst, `${num(c.sweep.worst.margin, 3)} s · ${sig(c.sweep.worst.iA, 3)} A`]]} />
        <Lamps test="lamps3" rows={[[S.lamp3.load, c.load], [S.lamp3.inrush, c.inrush], [S.lamp3.lv, c.lv], [S.lamp3.damage, c.damage], [S.lamp3.upstream, c.upstream], [S.lamp3.earth, c.earth]]} />
        {all && <p class="k-fb ok" role="status" data-test="all-on"><RxS t={S.allOn} /></p>}
        <p class="k-note" data-test="cap-note"><RxS t={S.capNote} /> <SourceChip c={TP.cap} /></p>
        <p class="k-note"><SourceChip c={TP.pickup} /> <SourceChip c={TP.lvWindow} /> <SourceChip c={TP.hsReach} /> <SourceChip c={PR.cti} /> <SourceChip c={TP.withstand} /></p>
        <p class="k-note"><RxS t={S.inrushRelay} /> <SourceChip c={PR.harm2} /></p>
        <a class="btn ghost" href="#/lab/idmt?s=3"><RxS t={S.toIdmt} /></a>
      </div>}
    </>
  );
}

// ── screen 4: the CT ────────────────────────────────────────────────────────────────────────────────────────────
function Screen4({ net }: { net: Net }) {
  const g = useGate(4, ['c5', 'c6']);
  const [ratio, setRatio] = useState<number>(100);
  const [rel, setRel] = useState<'numerical' | 'electromech'>('numerical');
  const [iF, setIF] = useState(12000);
  const va = RELAY_VA[rel], rb = burdenOhm(va);
  const cc = ctCheck(net.kva, ratio, va, net.relay, EARTH_A);
  const sat = useMemo(() => saturation(iF, ratio, rb), [iF, ratio, rb]);
  const peak = (Math.SQRT2 * iF) / ratio;
  const step = peak > 100 ? 50 : peak > 40 ? 20 : peak > 20 ? 10 : 5;
  const top = Math.ceil(peak / step) * step;
  const settings = tx(S.fromRelay).replace('{is}', num(net.relay.isA, 0)).replace('{hs}', net.relay.i2A !== undefined ? `${num(net.relay.i2A, 0)} A` : tx(S.hsOffWord)).replace('{ie}', num(net.ie, 0));
  return (
    <>
      <p><RxS t={S.intro4} /> <SourceChip c={TP.alf} /></p>
      <Predict>
        <Challenge prompt={<p><RxS t={S.c5} /></p>} enStem={S.c5.en} answer={accurateA(100, 0.116)} tol={0.01} unit="A" skill="tprot.ct" item={`${LAB}.c5`} test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: 1000, why: S.c5w.plate }, { value: (10 * 2.5 / 0.116) * 100, why: S.c5w.noRct }]}
          solution={<p><RxS t={S.c5s} /></p>} />
        {g.done('c5') && <Challenge prompt={<p><RxS t={S.c6} /></p>} enStem={S.c6.en} answer={0.1} tol={0.01} unit="A" skill="tprot.ct" item={`${LAB}.c6`} test="c6" onTry={() => g.mark('c6')}
          wrongMap={[{ value: 10, why: S.c6w.inv }, { value: 4000, why: S.c6w.mul }]}
          solution={<p><RxS t={S.c6s} /> <SourceChip c={TP.wake} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <div class="tp-dev" data-test="s4-open">
        <p class="k-note">{bidi(settings)}</p>
        <Field label={S.ratioL} n={4}><Choices name="ratio" value={String(ratio)} options={RATIOS.map((x) => ({ id: String(x), label: `${x}/1` }))} onChange={(v) => setRatio(Number(v))} /></Field>
        <Field label={S.relayL}><Choices name="rel" value={rel} options={[{ id: 'numerical', label: tx(S.relNum) }, { id: 'electromech', label: tx(S.relEm) }]} onChange={(v) => setRel(v as 'numerical' | 'electromech')} /></Field>
        <Slider label={svgText(tx(S.faultL))} value={iF} min={500} max={21000} step={1} log unit="A" frac={0} onChange={setIF} test="ifault" />
        <div data-test="sat">
          <LinPlot x={[0, 360]} y={[-top, top]} xStep={90} yStep={step} series={[{ id: 'i', pts: sat.pts.map((p) => [p.deg, p.ideal]), cls: 'c1', label: tx(S.sIdeal), dash: true }, { id: 'r', pts: sat.pts.map((p) => [p.deg, p.real]), cls: 'c2', label: tx(S.sReal) }]}
            xLabel={tx(S.xDeg)} yLabel={tx(S.yIs)} title={tx(S.plot4)} desc={`${num(iF, 0)} A, ${ratio}/1: ${num((100 * sat.rmsReal) / sat.rmsIdeal, 0)} %`} />
        </div>
        <Readout test="read4" rows={[[S.readRct, `${num(rct(ratio), 2)} Ω`], [S.readAlf, num(cc.alf, 1)], [S.readAcc, `${num(cc.accA, 0)} A`], [S.readReq, `${num(cc.reqA, 0)} A`],
          [S.readSec, `${num(cc.wakeSec, 3)} A`], [S.readSeen, `${num((100 * sat.rmsReal) / sat.rmsIdeal, 0)} %`]]} />
        <Lamps test="lamps4" rows={[[S.lamp4.cont, cc.cont], [S.lamp4.acc, cc.acc], [S.lamp4.wake, cc.wake]]} />
        <p class="k-note"><RxS t={S.satNote} /> <SourceChip c={TP.sat} /></p>
        <p class="k-note"><RxS t={S.ratioWhy} /> <SourceChip c={TP.ctIllus} /> <SourceChip c={TP.reqRule} /> <SourceChip c={TP.wake} /></p>
      </div>}
    </>
  );
}

// ── «افهم» worked examples (values from the engine; teaching rule 4: inputs first with their sources, D-097) ────
const IN_E1: WInput[] = [
  { sym: 'S_r', value: '1000', unit: 'kVA', src: 'nameplate' }, { sym: 'U_r', value: '13.8', unit: 'kV', src: 'nameplate' },
  { sym: 'u_k', value: '6', unit: '%', src: 'nameplate' }, { sym: 'S″k', value: String(SK_MVA), unit: 'MVA', src: 'study' },
  { sym: 'k_inr', value: '12', unit: '', src: 'manual' }, { sym: 't_inr', value: '0.1', unit: 's', src: 'manual' },
  { sym: 't_k', value: '2', unit: 's', src: 'standard' },
];
function e1Steps(): NStep[] {
  const inA = ratedA(1000), itf = throughFaultA(1000, 6, SK_MVA);
  return [
    { label: S.e1[0]!, sym: 'I_n = S_r/(√3·U_r)', formula: '1000/(√3 × 13.8)', value: inA, unit: 'A', frac: 2 },
    { label: S.e1[1]!, sym: 'I_tf = I_n/(u_k + S_r/S″k)', formula: `${num(inA, 2)}/(0.06 + 1 MVA/${SK_MVA} MVA)`, value: itf, unit: 'A', frac: 1 },
    { label: S.e1[2]!, sym: 'I_inr = k_inr·I_n', formula: `12 × ${num(inA, 2)}`, value: inrushA(1000), unit: 'A', frac: 1, limit: true },
    { label: S.e1[3]!, sym: 't_w = t_k·((I_n/u_k)/I_tf)²', formula: `2 × (${num(inA / 0.06, 1)}/${num(itf, 1)})²`, value: damageTime(itf, 1000, 6), unit: 's', frac: 3, limit: true },
  ];
}
function inE2(): WInput[] {
  return [
    { sym: 'k', value: '0.14', unit: 's', src: 'standard' }, { sym: 'α', value: '0.02', unit: '', src: 'standard' },
    { sym: 'I_s', value: '65', unit: 'A', src: 'settings' }, { sym: 'TMS', value: '0.15', unit: '', src: 'settings' },
    { sym: 'I = I_tf', value: num(throughFaultA(1000, 6, SK_MVA), 1), unit: 'A', src: 'lab' }, { sym: 'm_hs', value: String(HS_REACH), unit: '', src: 'manual' },
  ];
}
function e2Steps(): NStep[] {
  const itf = throughFaultA(1000, 6, SK_MVA), m = itf / 65, den = Math.pow(m, 0.02) - 1;
  return [
    { label: S.e2[0]!, sym: 'M = I/I_s', formula: `${num(itf, 1)}/65`, value: m, unit: '', frac: 3 },
    { label: S.e2[1]!, sym: 'M^α − 1', formula: `${num(m, 3)}^0.02 − 1`, value: den, unit: '', frac: 5, tol: 0.03 },
    { label: S.e2[2]!, sym: 't = TMS·k/(M^α − 1)', formula: `0.15 × 0.14/${num(den, 5)}`, value: relayTime({ curve: 'IEC_SI', isA: 65, tms: 0.15 }, itf), unit: 's', frac: 3 },
    { label: S.e2[3]!, sym: 'I>> ≥ m_hs·I_tf', formula: `${HS_REACH} × ${num(itf, 1)}`, value: HS_REACH * itf, unit: 'A', frac: 1, limit: true },
  ];
}
const IN_E3: WInput[] = [
  { sym: 'ALF', value: '10', unit: '', src: 'nameplate', note: { ar: '(5P10)', en: '(5P10)' } }, { sym: 'S_ct', value: '2.5', unit: 'VA', src: 'nameplate' },
  { sym: 'I_sn', value: '1', unit: 'A', src: 'nameplate' }, { sym: 'I_pn', value: '100', unit: 'A', src: 'nameplate' },
  { sym: 'R_CT', value: '0.5', unit: 'Ω', src: 'test' }, { sym: 'S_rel', value: '0.1', unit: 'VA', src: 'manual' },
  { sym: 'R_w', value: '0.016', unit: 'Ω', src: 'assumption', note: { ar: '(حلقة 3 m، 4 mm²، 75 °C)', en: '(3 m loop, 4 mm², 75 °C)' } }, { sym: 'I_s', value: '65', unit: 'A', src: 'settings' },
  { sym: 'I>>', value: '900', unit: 'A', src: 'settings' }, { sym: 'm_1, m_2', value: '2, 20', unit: '', src: 'manual' },
];
function e3Steps(): NStep[] {
  const rb = 0.1 + 0.016, a = alfEff(100, rb);
  return [
    { label: S.e3n[0]!, sym: 'R_n = S_ct/I_sn²', formula: '2.5/1²', value: 2.5, unit: 'Ω', frac: 1 },
    { label: S.e3n[1]!, sym: 'R_b = S_rel/I_sn² + R_w', formula: '0.1/1² + 0.016', value: rb, unit: 'Ω', frac: 3 },
    { label: S.e3[0]!, sym: 'ALF_eff = ALF·(R_CT + R_n)/(R_CT + R_b)', formula: `10 × (${num(rct(100), 2)} + 2.5)/(${num(rct(100), 2)} + ${num(rb, 3)})`, value: a, unit: '', frac: 2 },
    { label: S.e3[1]!, sym: 'I_acc = ALF_eff·I_pn', formula: `${num(a, 2)} × 100`, value: a * 100, unit: 'A', frac: 0 },
    { label: S.e3[2]!, sym: 'I_req = max(m_1·I>>, m_2·I_s)', formula: 'max(2 × 900, 20 × 65)', value: requiredA({ curve: 'IEC_SI', isA: 65, tms: 0.15, i2A: 900 }), unit: 'A', frac: 0, limit: true },
  ];
}

function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const gen = splitmix32(seed);
  const q = make(() => gen() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p><RxS t={q.prompt} /></p>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={q.tol} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.03 * Math.abs(q.answer))} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><RxS t={S.newQ} /></button>
    </div>
  );
}

export { q1, q2, q3 } from './items';

export default function TprotLab({ go, screen, ret }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  const [scr, setScr] = useState(() => (screen && /^[1-4]$/.test(screen) ? Number(screen) - 1 : 0));
  const [net, setNet] = useState<Net>(DEFAULT_NET);
  const [, bump] = useState(0);
  const iMax = useMemo(() => maxFault(2), []);
  const op = [1, 2, 3, 4].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater(), lc = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); };
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === 0 && <Screen1 goScr={goScr} onChain={() => bump((x) => x + 1)} />}
      {scr === 1 && <Screen2 net={net} setNet={setNet} />}
      {scr === 2 && <Screen3 net={net} setNet={setNet} iMax={iMax} />}
      {scr === 3 && <Screen4 net={net} />}
      <p class="k-note" role="note"><RxS t={S.model} /></p>
    </>
  );
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} />;
  // teaching template (rule 10, D-097): topics, one section each, then how to use; formulas, cases and notes are open,
  // each worked example waits for its screen (no key before its attempt, METHOD M8)
  const understand = (
    <>
      <TopicList topics={(['limits', 'relay', 'ct', 'chain'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="limits" n={1} title={TOPICS.limits.title}>
        <CaseCard {...TOPICS.limits.case} test="case-limits" />
        {/* the topic's prose waits for its screen like the worked example (review r2: it states what the screen asks) */}
        {op[1] && <p data-test="u-limits"><RxS t={S.u[0]!} /> <SourceChip c={TP.withstand} /> <SourceChip c={TP.inrush} /></p>}
        {sf('in')}{sf('itf')}{sf('inr')}{sf('dmg')}
        <Note kind="assume"><p><RxS t={NOTES.damage} /> <SourceChip c={TP.damageShape} /></p><p><RxS t={NOTES.inrush} /> <SourceChip c={TP.inrush} /></p></Note>
        <Note kind="note"><p><RxS t={NOTES.source} /> <SourceChip c={TP.withstand} /></p></Note>
        {op[1] ? <WorkedExample title={S.E1} intro={WORKED.e1} inputs={IN_E1} steps={e1Steps()} blank={[3]} onDone={(ok) => recordEvidence('tprot.fuse', ok, `${LAB}.e1`)} /> : lu(2)}
      </Topic>
      <Topic id="relay" n={2} title={TOPICS.relay.title} bridge={TOPICS.relay.bridge}>
        <CaseCard {...TOPICS.relay.case} test="case-relay" />
        {op[2] && <p data-test="u-relay"><RxS t={S.u[1]!} /> <SourceChip c={TP.hsReach} /></p>}
        {sf('t')}
        <VariantTable {...VARIANTS} test="variants-t" />
        {sf('hs')}
        <Note kind="assume"><p><RxS t={NOTES.cap} /> <SourceChip c={TP.cap} /></p></Note>
        <Note kind="note"><p><RxS t={NOTES.grading} /> <SourceChip c={PR.cti} /></p></Note>
        {op[2] ? <WorkedExample title={S.E2} intro={WORKED.e2} inputs={inE2()} steps={e2Steps()} blank={[2, 3]} onDone={(ok) => recordEvidence('tprot.relay', ok, `${LAB}.e2`)} /> : lu(3)}
      </Topic>
      <Topic id="ct" n={3} title={TOPICS.ct.title} bridge={TOPICS.ct.bridge}>
        <CaseCard {...TOPICS.ct.case} test="case-ct" />
        {op[3] && <p data-test="u-ct"><RxS t={S.u[2]!} /> <SourceChip c={TP.alf} /></p>}
        {sf('rn')}{sf('rb')}{sf('alf')}{sf('acc')}{sf('req')}
        <Note kind="assume"><p><RxS t={NOTES.ctData} /> <SourceChip c={TP.ctIllus} /></p><p><RxS t={NOTES.rule} /> <SourceChip c={TP.reqRule} /></p></Note>
        <Note kind="note"><p><RxS t={NOTES.thermal} /></p></Note>
        {op[3] ? <WorkedExample title={S.E3} intro={WORKED.e3} inputs={IN_E3} steps={e3Steps()} blank={[2, 3, 4]} onDone={(ok) => recordEvidence('tprot.ct', ok, `${LAB}.e3`)} /> : lu(4)}
      </Topic>
      <Topic id="chain" n={4} title={TOPICS.chain.title} bridge={TOPICS.chain.bridge}>
        <CaseCard {...TOPICS.chain.case} test="case-chain" />
        {op[0] ? <section data-test="u-table"><ButSoTable steps={CHAIN} caption={S.sumCap} cols={S.sumCols} /></section> : lu(1)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  const check = (
    <>
      {op[0] ? <Quiz items={[QA]} onAnswer={(id, ok) => recordEvidence('tprot.chain', ok, `${LAB}.${id}`)} /> : lc(1)}
      {op[1] ? <SeededQ id="tprot.q1" make={q1} /> : lc(2)}
      {/* q2 prints an LV fault current, C1's key for 500 kVA: it waits for screens 2 and 3 (review I-6) */}
      {op[2] && op[1] ? <SeededQ id="tprot.q2" make={q2} /> : lc(op[2] ? 2 : 3)}
      {op[3] ? <SeededQ id="tprot.q3" make={q3} /> : lc(4)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const advanced = (
    <>
      <p><RxS t={S.adv.guide} /></p>
      <p><RxS t={S.adv.residual} /></p>
      <p><RxS t={S.adv.where} /> <SourceChip c={TP.secSmart} /></p>
      <p><RxS t={S.adv.power} /> <SourceChip c={TP.secRelay} /> <SourceChip c={TP.secSmart} /></p>
      <p><RxS t={S.adv.takeover} /> <SourceChip c={TP.striker} /></p>
      <p><RxS t={S.adv.transfer} /> <SourceChip c={TP.striker} /></p>
      <p><RxS t={S.adv.isolate} /></p>
      <a class="btn ghost" href="#/field/isolate"><RxS t={S.adv.fieldL} /></a>
      <p><RxS t={S.adv.more} /></p>
      <p class="k-note"><RxS t={S.adv.notModel} /></p>
    </>
  );
  const inGrid = (
    <>
      <p><RxS t={S.grid.g1} /></p>
      <p><RxS t={S.grid.g2} /></p>
      <a class="btn ghost" href="#/lab/idmt"><RxS t={S.grid.idmt} /></a>
      <a class="btn ghost" href="#/lab/sc?s=3"><RxS t={S.grid.sc} /></a>
      <a class="btn ghost" href="#/lab/tx"><RxS t={S.grid.tx} /></a>
      <a class="btn ghost" href="#/lab/load"><RxS t={S.grid.load} /></a>
      <a class="btn ghost" href="#/gallery/rmu"><RxS t={S.grid.rmu} /></a>
      <a class="btn ghost" href="#/gallery/tx"><RxS t={S.grid.txg} /></a>
      <a class="btn ghost" href="#/gallery/substation"><RxS t={S.grid.sub} /></a>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} />} fromGame={false} step={step} onStep={setStep} go={go} ret={ret} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}

/** exported for tests: the chain's step ids and the gate keys */
export const _test = { CHAIN_KEY, openKey, WAKE_A, accurateA, fuseCheck };
