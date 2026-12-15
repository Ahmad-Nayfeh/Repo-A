import { useRef, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { indices, kwOf, type Mode, type Step } from '../../engine/reliability';
import { LabShell, type StepId } from '../kit/Shell';
import { Choices } from '../kit/controls';
import { Challenge, Quiz, SourceChip, tx, type Text, type WrongEntry, type NStep, type WInput, Rx, RxS, bidi, svgText } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, VariantTable } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { FromShift, FromShiftNone } from '../kit/FromShift';
import { num } from '../kit/format';
import { lang, store } from '../../i18n/i18n';
import { RL } from '../../data/constants';
import F from './rel.texmap';
import { S, C1, C3, C4, C6, C7, C8, C10, Q2, Q4, CHR, CHAIN_REL } from './strings';
import { OpeningChain, CHAIN_UI } from '../kit/OpeningChain';
import { RING, NIGHT, MODES, s1, year, flisr, ringState, S1_CABLE, YEAR, PF_LOAD, KV, type RingView } from './model';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED, FREQ_VARIANTS } from './teach';

/**
 * Reliability and FLISR lab, built from docs/labs/rel.md (procedure lab, predict first, as the power lab).
 * Numbers from src/engine/reliability.ts, cross-checked in validation/check_rel.py; tests/unit/rel-lab.test.ts pins them.
 */
const sep = () => (lang.value === 'ar' ? '، ' : ', ');
const mins = (t: number) => `${num(t, t < 1 ? 3 : 1)} min`;

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><Rx t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><Rx t={label} /></span>{children}</div>;
}

/**
 * Predict-first gate (as the power lab, review T-I3): items one after another, because a later stem names an earlier
 * answer (C2's stem lists the RMUs that went off, C1's answer; C8's stem names the isolated cable, C7's answer).
 * Controls, plots and readouts open once every item has had one attempt. Persisted in gs.labrel.open.N / done.N.
 */
export const screenOpen = (n: number) => store.get(`gs.labrel.open.${n}`) === '1';
function useGate(screen: number, ids: string[]) {
  const key = `gs.labrel.open.${screen}`;
  const [open, setOpen] = useState(() => store.get(key) === '1');
  const dKey = `gs.labrel.done.${screen}`;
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
  return <div class="k-predict"><p class="k-note"><Rx t={S.predict} /></p>{children}</div>;
}
function Locked() { return <p class="k-note k-locked" data-test="locked"><Rx t={S.locked} /></p>; }

// ── names ───────────────────────────────────────────────────────────────────────────────────────────────────────
const ids = RING.rmus.map((r) => r.id);
/** «A3 (نحو A2)»: an RMU ring switch named by the neighbour it faces. */
export function swName(sw: string): string {
  if (sw === 'CB-A' || sw === 'CB-B') return tx(S.cbName(sw.slice(3)));
  const [id, side] = sw.split('.') as [string, 'L' | 'R'];
  const k = ids.indexOf(id);
  const nb = side === 'L' ? (k === 0 ? tx(S.gsA) : ids[k - 1]!) : (k === ids.length - 1 ? tx(S.gsB) : ids[k + 1]!);
  return `${id} (${tx(S.towards)} ${nb})`;
}
const cableName = (c: number) => tx(S.cable(c === 0 ? 'CB-A' : ids[c - 1]!, c === ids.length ? 'CB-B' : ids[c]!));
const deviceName = (d: string) => (d.startsWith('CB-') ? swName(d) : tx(S.mbName(swName(d))));
export function stepText(s: Step): string {
  const who = s.restores.join(sep());
  const a = S.act;
  const t = s.action === 'trip' ? a.trip(deviceName(s.site)) : s.action === 'read' ? a.read(s.site, !!s.flagged) : s.action === 'located' ? a.located(cableName(Number(s.site.slice(1))))
    : s.action === 'open' ? a.open(swName(s.site)) : s.action === 'reclose' ? a.reclose(deviceName(s.site), who) : s.action === 'check' ? a.check()
    : s.action === 'closeNop' ? a.closeNop(swName(s.site), who) : a.repair(cableName(Number(s.site.slice(1))), who);
  return `t = ${mins(s.t)} · ${tx(S.actor[s.actor])}: ${tx(t)}`;
}

// ── drawings (LTR figures, never mirrored) ──────────────────────────────────────────────────────────────────────
const RW = 360, RH = 104, Y = 44;
const xOf = (k: number) => (k < 0 ? 12 : k >= ids.length ? RW - 12 : 52 + k * 42.7);
/** The open ring: grid stations, RMUs with their two ring switches, cables live or dead, FPI flags, the fault. */
function RingDiagram({ v, desc }: { v: RingView; desc: string }) {
  const n = ids.length;
  const sw = (key: string, x: number) => { const o = v.open.includes(key); return <circle key={key} cx={x} cy={Y} r={3.2} style={{ fill: o ? 'var(--panel2)' : 'var(--text)', stroke: 'var(--text)', strokeWidth: 1.2 }} />; };
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox={`0 0 ${RW} ${RH}`} role="img" aria-label={`${tx(S.diag)}. ${desc}`}>
        {Array.from({ length: n + 1 }, (_, c) => {
          const x1 = xOf(c - 1) + (c === 0 ? 8 : 13), x2 = xOf(c) - (c === n ? 8 : 13), dead = v.dead.includes(c);
          return <g key={`c${c}`}>
            <line x1={x1} x2={x2} y1={Y} y2={Y} style={{ stroke: dead ? 'var(--off)' : 'var(--live)', strokeWidth: dead ? 2 : 3, strokeDasharray: dead ? '4 3' : undefined }} />
            {v.fault === c && <polyline points={`${(x1 + x2) / 2 - 6},${Y - 9} ${(x1 + x2) / 2 + 2},${Y - 2} ${(x1 + x2) / 2 - 2},${Y + 2} ${(x1 + x2) / 2 + 6},${Y + 9}`} style={{ fill: 'none', stroke: 'var(--warn)', strokeWidth: 2.4 }} />}
          </g>;
        })}
        {[-1, n].map((k) => <g key={`gs${k}`}><rect x={xOf(k) - 8} y={Y - 12} width={16} height={24} rx={2} style={{ fill: 'var(--panel)', stroke: 'var(--accent)', strokeWidth: 1.5 }} /><text class="tick" x={xOf(k)} y={Y + 26} text-anchor="middle">{k < 0 ? 'A' : 'B'}</text>{sw(k < 0 ? 'CB-A' : 'CB-B', xOf(k) + (k < 0 ? 8 : -8))}</g>)}
        {RING.rmus.map((r, k) => {
          const off = v.off.includes(r.id), x = xOf(k);
          return <g key={r.id}>
            <rect x={x - 8} y={Y - 8} width={16} height={16} rx={2} style={{ fill: off ? 'var(--panel2)' : 'color-mix(in srgb, var(--live) 30%, var(--panel))', stroke: off ? 'var(--off)' : 'var(--live)', strokeWidth: 1.5 }} />
            {sw(`${r.id}.L`, x - 11)}{sw(`${r.id}.R`, x + 11)}
            {v.flags.includes(r.id) && <polygon points={`${x - 5},${Y - 14} ${x + 5},${Y - 14} ${x},${Y - 22}`} style={{ fill: 'var(--warn)' }} />}
            <text class="tick" x={x} y={Y + 22} text-anchor="middle" style={{ fill: 'var(--text)' }}>{r.id}</text>
            <text class="tick" x={x} y={Y + 34} text-anchor="middle">{r.customers}</text>
          </g>;
        })}
      </svg>
      <figcaption class="k-legend">
        <span class="lg c1"><i aria-hidden="true" /><Rx t={S.lgOn} /></span><span class="lg c3"><i aria-hidden="true" /><Rx t={S.lgOff} /></span>
        <span class="lg c2"><i aria-hidden="true" style={{ background: 'var(--warn)' }} /><Rx t={S.lgFlag} /></span><span class="lg"><i aria-hidden="true" style={{ background: 'var(--muted)' }} /><Rx t={S.lgOpen} /> ○</span>
      </figcaption>
    </figure>
  );
}
const viewDesc = (v: RingView) => {
  const parts = [`${tx(S.lgOff)}: ${v.off.length ? v.off.join(sep()) : '-'}`, `${tx(S.lgOpen)}: ${v.open.map(swName).join(sep())}`];
  if (v.flags.length) parts.push(`${tx(S.lgFlag)}: ${v.flags.join(sep())}`);
  if (v.fault !== null) parts.push(`${tx(S.faultOn)} ${cableName(v.fault)}`);
  return parts.join('; ');
};

/** Horizontal bars: how long each RMU was off, with the 5-minute IEEE line when it falls inside the axis. */
function Timeline({ rows }: { rows: { id: string; t: number }[] }) {
  const max = Math.max(...rows.map((r) => r.t));
  const xMax = [1, 2, 5, 10, 15, 20, 30, 60, 80, 100, 120, 240, 400].find((m) => m >= max * 1.05) ?? max * 1.1;
  const L = 34, R = 56, T = 8, rowH = 24, W = 360, H = T + rows.length * rowH + 30;
  const px = (t: number) => L + (t / xMax) * (W - L - R);
  const ticks = Array.from({ length: 6 }, (_, i) => (xMax * i) / 5);
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${tx(S.tlTitle)}. ${rows.map((r) => `${r.id} ${mins(r.t)}`).join(sep())}${xMax >= 5 ? `. ${tx(S.tl5)} (IEEE 1366)` : ''}`}>
        {ticks.map((t) => <g key={t}><line class="grid" x1={px(t)} x2={px(t)} y1={T} y2={H - 26} /><text class="tick" x={px(t)} y={H - 14} text-anchor="middle">{num(t, xMax < 2 ? 1 : 0)}</text></g>)}
        {xMax >= 5 && <g class="marker c2"><line x1={px(5)} x2={px(5)} y1={T} y2={H - 26} /></g>}
        {rows.map((r, i) => <g key={r.id}>
          <text class="tick" x={L - 6} y={T + i * rowH + 15} text-anchor="end" style={{ fill: 'var(--text)' }}>{r.id}</text>
          <rect x={L} y={T + i * rowH + 5} width={Math.max(1, px(r.t) - L)} height={14} rx={2} style={{ fill: 'var(--off)' }} />
          <text class="tick" x={px(r.t) + 4} y={T + i * rowH + 15}>{mins(r.t)}</text>
        </g>)}
        <text class="axis" x={(L + W - R) / 2} y={H - 2} text-anchor="middle">{svgText(tx(S.tlX))}</text>
      </svg>
      {xMax >= 5 && <figcaption class="k-legend"><span class="lg c2"><i aria-hidden="true" />{bidi(`${tx(S.tl5)} (IEEE 1366)`)}</span></figcaption>}
    </figure>
  );
}

/** Grouped bars per restoration method: without and with the extra breaker; the chosen pair is outlined. */
function YearBars({ title, yLabel, vals, sel, frac }: { title: Text; yLabel: Text; vals: number[][]; sel: [number, number]; frac: number }) {
  const max = Math.max(...vals.flat()) * 1.18;
  const L = 34, R = 8, T = 16, B = 38, W = 360, H = 190;
  const py = (v: number) => T + (1 - v / max) * (H - T - B);
  const gw = (W - L - R) / 3, bw = 30;
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${tx(title)}. ${MODES.map((m, i) => `${tx(S.modeShort[m])}: ${tx(S.barNo)} ${num(vals[i]![0]!, frac)}${sep()}${tx(S.barMb)} ${num(vals[i]![1]!, frac)}`).join(lang.value === 'ar' ? '؛ ' : '; ')}`}>
        <line class="grid" x1={L} x2={W - R} y1={py(0)} y2={py(0)} />
        <text class="axis" x={10} y={(T + H - B) / 2} text-anchor="middle" transform={`rotate(-90 10 ${(T + H - B) / 2})`}>{svgText(tx(yLabel))}</text>
        {MODES.map((m, i) => {
          const cx = L + gw * i + gw / 2;
          return <g key={m}>
            {[0, 1].map((b) => {
              const x = cx + (b === 0 ? -bw - 3 : 3), v = vals[i]![b]!, on = sel[0] === i && sel[1] === b;
              return <g key={b}>
                <rect class={b === 0 ? 'c1' : 'c4'} x={x} y={py(v)} width={bw} height={Math.max(0.5, py(0) - py(v))} style={{ strokeWidth: 0 }} />
                {on && <rect class="box c2" x={x - 3} y={py(v) - 3} width={bw + 6} height={py(0) - py(v) + 6} style={{ strokeWidth: 2, strokeDasharray: 'none' }} />}
                <text class="tick" x={x + bw / 2} y={py(v) - 5} text-anchor="middle">{num(v, frac)}</text>
              </g>;
            })}
            <text class="tick" x={cx} y={H - B + 16} text-anchor="middle" style={{ fill: 'var(--text)' }}>{tx(S.modeShort[m])}</text>
          </g>;
        })}
      </svg>
      <figcaption class="k-legend"><span class="lg c1"><i aria-hidden="true" /><Rx t={S.barNo} /></span><span class="lg c4"><i aria-hidden="true" /><Rx t={S.barMb} /></span></figcaption>
    </figure>
  );
}

// ── screens ─────────────────────────────────────────────────────────────────────────────────────────────────────
const s1View = ringState(RING, null, S1_CABLE, 0);

function Screen1() {
  const [mode, setMode] = useState<Mode>('manual');
  const g = useGate(1, ['c1', 'c2', 'c3']);
  const r = s1(mode);
  const key = s1('manual').ix.cmi;
  return (
    <>
      <p><Rx t={S.ringIntro} /> <SourceChip c={RL.ring} /></p>
      <RingDiagram v={s1View} desc={viewDesc(s1View)} />
      <p><Rx t={S.intro1} /></p>
      <Predict>
        <Quiz items={[C1]} onAnswer={(id, ok) => { recordEvidence('rel.ci', ok, `rel.${id}`); g.mark('c1'); }} />
        {g.done('c1') && <Challenge prompt={<p><Rx t={S.c2} /> <SourceChip c={RL.times} /></p>} enStem={S.c2.en} answer={key} tol={0.02} unit="customer·min" skill="rel.ci" item="rel.c2" test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: 320 * 77, why: S.w01 }, { value: 320 * 60, why: S.w02 }, { value: 200 * 60, why: S.w03 }, { value: 120 * 77, why: S.w03 }, { value: (320 * (60 + 77)) / 2, why: S.w04, tol: 0.01 }]}
          solution={<p><Rx t={S.c2s} /></p>} />}
        {g.done('c2') && <Quiz items={[C3]} onAnswer={(id, ok) => { recordEvidence('rel.ci', ok, `rel.${id}`); g.mark('c3'); }} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.modeL}><Choices name="mode1" value={mode} options={MODES.map((m) => ({ id: m, label: tx(S.mode[m]) }))} onChange={(v) => setMode(v as Mode)} /></Field>
        <p class="k-note"><Rx t={S.modeNote[mode]} /> <SourceChip c={RL.times} /> <SourceChip c={RL.flisr} /></p>
        <Timeline rows={r.p.interrupted.map((id) => ({ id, t: r.p.off[id]! }))} />
        <h3 class="k-h"><Rx t={S.steps} /></h3>
        {/* locating by FPIs and the reclose are C7/C8's method on the neighbouring cable: they wait for screen 3 (review REL m-2) */}
        <ol class="k-steps" data-test="steps">{r.p.steps.map((s, i) => <li key={i}>{!screenOpen(3) && (s.action === 'located' || s.action === 'reclose') ? <Rx t={S.stepLater} /> : bidi(stepText(s))}</li>)}</ol>
        <Readout rows={[[S.ciL, num(r.ix.ci, 0)], [S.cmiL, num(r.ix.cmi, 0)], [S.saidiPart, `${num(r.ix.saidi, 2)} min`], [S.mciL, num(r.ix.mci, 0)], [S.ensL, `${num(r.ix.ens, 0)} kWh`]]} />
        {mode === 'auto' && <p class="k-note"><Rx t={S.autoNote} /></p>}
        <p class="k-note"><Rx t={S.timesNote} /></p>
      </>}
    </>
  );
}

function Screen2() {
  const [mode, setMode] = useState<Mode>('remote');
  const [mb, setMb] = useState(false);
  const g = useGate(2, ['c4', 'c5', 'c6']);
  const all = MODES.map((m) => [year(m, false), year(m, true)]);
  const y = all[MODES.indexOf(mode)]![mb ? 1 : 0]!;
  const r0 = year('remote', false).ix;
  // Review REL-I1: the FLISR year rows and note name C10's answer (A2 at the peak stays out); shown once screen 3 is open.
  const hideAuto = mode === 'auto' && store.get('gs.labrel.open.3') !== '1';
  return (
    <>
      <p><Rx t={S.intro2} /> <SourceChip c={RL.ring} /></p>
      <Predict>
        <Quiz items={[C4]} onAnswer={(id, ok) => { recordEvidence('rel.idx', ok, `rel.${id}`); g.mark('c4'); }} />
        {g.done('c4') && <Challenge prompt={<p><Rx t={S.c5} /></p>} enStem={S.c5.en} answer={r0.saidi} tol={0.02} unit="min" skill="rel.idx" item="rel.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: r0.caidi, why: S.w05 }, { value: r0.saifi, why: S.w06 }, { value: r0.saidi / YEAR.length, why: S.w07 }]} solution={<p><Rx t={S.c5s} /></p>} />}
        {g.done('c5') && <Quiz items={[C6]} onAnswer={(id, ok) => { recordEvidence('rel.idx', ok, `rel.${id}`); g.mark('c6'); }} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.modeL}><Choices name="mode2" value={mode} options={MODES.map((m) => ({ id: m, label: tx(S.mode[m]) }))} onChange={(v) => setMode(v as Mode)} /></Field>
        <Field label={S.mbL}><Choices name="mb" value={mb ? '1' : '0'} options={[{ id: '0', label: tx(S.mbOff) }, { id: '1', label: tx(S.mbOn) }]} onChange={(v) => setMb(v === '1')} /></Field>
        <YearBars title={S.saifiT} yLabel={S.saifiY} vals={all.map((p) => p.map((q) => q.ix.saifi))} sel={[MODES.indexOf(mode), mb ? 1 : 0]} frac={2} />
        <YearBars title={S.saidiT} yLabel={S.saidiY} vals={all.map((p) => p.map((q) => q.ix.saidi))} sel={[MODES.indexOf(mode), mb ? 1 : 0]} frac={0} />
        <Readout rows={[[S.saidiL, num(y.ix.saidi, 1)], [S.saifiL, num(y.ix.saifi, 2)], [S.caidiL, Number.isFinite(y.ix.caidi) ? num(y.ix.caidi, 1) : '-'], [S.maifiL, num(y.ix.maifi, 2)], [S.ensYL, num(y.ix.ens / 1000, 1)]]} />
        {hideAuto ? <p class="k-note" data-test="year-later"><Rx t={S.yearLater} /></p> : <>
        <div class="table-wrap" tabIndex={0} role="region" aria-label={tx(S.yearTable)}>
          <table class="k-table k-tight" data-test="year">
            <caption><Rx t={S.yearTable} /> <SourceChip c={RL.times} /></caption>
            <thead><tr><th><Rx t={S.thEvent} /></th><th><abbr title={tx(S.thCiFull)}><Rx t={S.thCi} /></abbr></th><th dir="ltr">customer·min</th><th><abbr title={tx(S.thMciFull)}><Rx t={S.thMci} /></abbr></th></tr></thead>
            <tbody>{y.per.map((e, i) => <tr key={i}><th><Rx t={S.ev[i]!} /></th><td dir="ltr">{num(e.ci, 0)}</td><td dir="ltr">{num(e.cmi, 0)}</td><td dir="ltr">{num(e.mci, 0)}</td></tr>)}</tbody>
          </table>
        </div>
        {mode === 'auto' && <p class="k-note"><Rx t={S.yearNote} /></p>}
        </>}
      </>}
    </>
  );
}

function Screen3() {
  const [cable, setCable] = useState(1);
  const [peak, setPeak] = useState(true);
  const [stage, setStage] = useState(0);
  const resetRef = useRef<HTMLButtonElement>(null);
  // the fifth «next» disables its own button: focus moves to «from the start» instead of the page (review REL m-4)
  const advance = () => { const n = stage + 1; setStage(n); if (n >= 5) setTimeout(() => resetRef.current?.focus(), 0); };
  const g = useGate(3, ['c7', 'c8', 'c9', 'c10']);
  const p = flisr(cable, peak ? 1 : NIGHT);
  const v = ringState(RING, p, cable, stage);
  const offNow = RING.rmus.filter((r) => v.off.includes(r.id)).reduce((a, r) => a + r.customers, 0);
  const pick = (f: () => void) => { f(); setStage(0); };
  const S3 = flisr(1, 1);
  return (
    <>
      <p><Rx t={S.intro3} /> <SourceChip c={RL.times} /> <SourceChip c={RL.ring} /></p>
      <Predict>
        <Quiz items={[C7]} onAnswer={(id, ok) => { recordEvidence('rel.flisr', ok, `rel.${id}`); g.mark('c7'); }} />
        {g.done('c7') && <Quiz items={[C8]} onAnswer={(id, ok) => { recordEvidence('rel.flisr', ok, `rel.${id}`); g.mark('c8'); }} />}
        {g.done('c8') && <Challenge prompt={<p><Rx t={S.c9} /></p>} enStem={S.c9.en} answer={S3.otherIfAll} tol={0.01} unit="A" skill="rel.flisr" item="rel.c9" test="c9" onTry={() => g.mark('c9')}
          wrongMap={[{ value: S3.otherIfAll - S3.otherBefore, why: S.w08 }, { value: S3.otherIfAll + 45, why: S.w09 }, { value: S3.otherBefore, why: S.w10 }]} solution={<p><Rx t={S.c9s} /></p>} />}
        {g.done('c9') && <Quiz items={[C10]} onAnswer={(id, ok) => { recordEvidence('rel.flisr', ok, `rel.${id}`); g.mark('c10'); }} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.faultL}><Choices name="fault" value={String(cable)} options={[0, 1, 2, 3].map((c) => ({ id: String(c), label: cableName(c) }))} onChange={(x) => pick(() => setCable(Number(x)))} /></Field>
        <Field label={S.levelL}><Choices name="level" value={peak ? 'p' : 'n'} options={[{ id: 'n', label: tx(S.night) }, { id: 'p', label: tx(S.peak) }]} onChange={(x) => pick(() => setPeak(x === 'p'))} /></Field>
        <p role="status" data-test="stage"><b>{`${stage}/5 · `}<Rx t={S.stage[stage]!} /></b> - <Rx t={S.st[stage as 0]} />
          {stage === 4 && !p.upstream.length && <> <Rx t={S.noUp} /></>}
          {stage === 5 && p.leftOff.length > 0 && <> <Rx t={S.shedNote} /></>}
        </p>
        <RingDiagram v={v} desc={viewDesc(v)} />
        <div class="k-num-row">
          <button class="primary" disabled={stage >= 5} onClick={advance} data-test="next"><Rx t={S.next} /></button>
          <button class="ghost" ref={resetRef} onClick={() => setStage(0)} data-test="reset"><Rx t={S.reset} /></button>
        </div>
        <Readout rows={[[S.otherL, `${num(stage >= 5 ? p.otherAfter : p.otherBefore, 0)} A`], [S.ifAllL, `${num(p.otherIfAll, 0)} A`], [S.ratingL, `${RING.ratingA} A`], [S.offNowL, num(offNow, 0)]]} />
        <p class="k-note"><SourceChip c={RL.rating} /> <SourceChip c={RL.ring} /></p>
        <aside class="k-worked"><p><Rx t={S.safe3} /></p></aside>
      </>}
    </>
  );
}

// ── «افهم» worked examples (docs/labs/rel.md §4; teaching rule 4, D-101: inputs first, steps in symbols, each numeric
// line from the numbers it prints) ───────────────────────────────────────────────────────────────────────────────
const recs = 'records' as const;
/** E0 (topic 1): customer minutes and energy not supplied for one fault, two groups. */
export const E0 = { g: [[150, 45, 900], [90, 120, 540]] as [number, number, number][] };
export const IN_E0: WInput[] = [
  { sym: 'N_1', value: '150', unit: '', src: recs }, { sym: 'r_1', value: '45', unit: 'min', src: recs }, { sym: 'P_1', value: '900', unit: 'kW', src: recs },
  { sym: 'N_2', value: '90', unit: '', src: recs }, { sym: 'r_2', value: '120', unit: 'min', src: recs }, { sym: 'P_2', value: '540', unit: 'kW', src: recs },
];
export function e0Steps(): NStep[] {
  const [[n1, r1, p1], [n2, r2, p2]] = E0.g as [[number, number, number], [number, number, number]];
  return [
    { label: S.st0[0]!, sym: 'CMI = N_1·r_1 + N_2·r_2', formula: `${n1} × ${r1} + ${n2} × ${r2}`, value: n1 * r1 + n2 * r2, unit: 'customer·min', frac: 0 },
    { label: S.st0[1]!, sym: 'ENS = (P_1·r_1 + P_2·r_2)/60', formula: `(${p1} × ${r1} + ${p2} × ${r2}) / 60`, value: (p1 * r1 + p2 * r2) / 60, unit: 'kWh', frac: 0 },
  ];
}
/** E1, E2 (topic 2): customer minutes, SAIDI, SAIFI, CAIDI for one fault (every group sustained: r_i > 5 min). */
function exSteps(nt: number, g: [number, number][]): NStep[] {
  const ix = indices(g.map(([c, m]) => ({ customers: c, minutes: m })), nt);
  const n = g.reduce((a, [c]) => a + c, 0);
  const terms = g.map((_x, i) => `N_${i + 1}·r_${i + 1}`).join(' + '), ns = g.map((_x, i) => `N_${i + 1}`).join(' + ');
  return [
    { label: S.stE[0]!, sym: `CMI = ${terms}`, formula: g.map(([c, m]) => `${c} × ${m}`).join(' + '), value: ix.cmi, unit: 'customer·min', frac: 0 },
    { label: S.stE[1]!, sym: 'SAIDI = CMI/N_T', formula: `SAIDI = ${num(ix.cmi, 0)} / ${nt}`, value: ix.saidi, unit: 'min', frac: 2 },
    { label: S.stE[2]!, sym: `SAIFI = (${ns})/N_T`, formula: `SAIFI = ${n} / ${nt}`, value: ix.saifi, unit: '', frac: 3, absTol: 0.002 },
    { label: S.stE[3]!, sym: `CAIDI = SAIDI/SAIFI = CMI/(${ns})`, formula: `CAIDI = ${num(ix.cmi, 0)} / ${n}`, value: ix.caidi, unit: 'min', frac: 1 },
  ];
}
export const E1: [number, [number, number][]] = [10000, [[300, 40], [200, 75], [100, 360]]];
export const E2: [number, [number, number][]] = [2000, [[250, 12], [150, 50], [60, 180]]];
const inputsOf = ([nt, g]: [number, [number, number][]]): WInput[] => [
  { sym: 'N_T', value: String(nt), unit: '', src: recs },
  ...g.flatMap(([c, m], i): WInput[] => [{ sym: `N_${i + 1}`, value: String(c), unit: '', src: recs }, { sym: `r_${i + 1}`, value: String(m), unit: 'min', src: recs }]),
];
export const IN_E1 = inputsOf(E1), IN_E2 = inputsOf(E2);
/** E3 (topic 3): the other feeder's current after a transfer, against its cable rating. */
export const E3 = { iF: 150, ij: [40, 35, 50] };
export const IN_E3: WInput[] = [
  { sym: 'I_F', value: String(E3.iF), unit: 'A', src: recs },
  { sym: 'I_j', value: E3.ij.join(' · '), unit: 'A', src: recs, note: { ar: '(الوحدات الثلاث بعد الكابل المعزول)', en: '(the three units past the isolated cable)' } },
  { sym: 'I_z', value: String(RING.ratingA), unit: 'A', src: 'datasheet', chip: RL.rating },
];
export function e3Steps(): NStep[] {
  const sum = E3.ij.reduce((a, b) => a + b, 0), it = E3.iF + sum;
  return [
    { label: S.st3[0]!, sym: 'ΣI_j', formula: E3.ij.join(' + '), value: sum, unit: 'A', frac: 0 },
    { label: S.st3[1]!, sym: 'I_T = I_F + ΣI_j', formula: `${E3.iF} + ${sum}`, value: it, unit: 'A', frac: 0 },
    { label: S.st3[2]!, sym: 'ΔI = I_z − I_T', formula: `${RING.ratingA} − ${it}`, value: RING.ratingA - it, unit: 'A', frac: 0, note: S.e3note },
  ];
}

/** Seeded numeric item (Q1, Q3). */
interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string }
function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p>{bidi(tx(q.prompt))}</p>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={0.02} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.03 * Math.max(q.answer, 1e-9))} solution={<p class="k-ltr">{q.solution}</p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><Rx t={S.newQ} /></button>
    </div>
  );
}
const pickN = (r: () => number, lo: number, step: number, n: number) => lo + step * Math.floor(r() * n);
/** Q1: SAIDI over a year with one momentary group (4 min) that IEEE 1366 leaves out. */
export function q1(r: () => number): Made {
  const nt = pickN(r, 1000, 500, 9), a = pickN(r, 300, 50, 13), b = pickN(r, 100, 10, 16), tb = pickN(r, 10, 5, 5), c = pickN(r, 20, 10, 5), tc = pickN(r, 60, 30, 5);
  const ix = indices([{ customers: a, minutes: 4 }, { customers: b, minutes: tb }, { customers: c, minutes: tc }], nt);
  return { prompt: S.q1(nt, a, b, tb, c, tc), answer: ix.saidi, skill: 'rel.idx', unit: 'min',
    wrong: [{ value: ix.cmiAll / nt, why: S.w14 }, { value: ix.cmi / (b + c), why: S.w15 }],
    solution: `4 min ≤ 5 min → MAIFI;  SAIDI = (${b} × ${tb} + ${c} × ${tc}) / ${nt} = ${num(ix.cmi, 0)} / ${nt} = ${num(ix.saidi, 3)} min` };
}
/** Q3: energy not supplied for one substation. */
export function q3(r: () => number): Made {
  const ia = pickN(r, 20, 5, 9), t = pickN(r, 30, 15, 11);
  const kw = kwOf(ia, PF_LOAD, KV), ens = indices([{ customers: 1, minutes: t, kw }], 1).ens;
  return { prompt: S.q3(ia, t), answer: ens, skill: 'rel.idx', unit: 'kWh',
    wrong: [{ value: ens / Math.sqrt(3), why: S.w16 }, { value: ens / PF_LOAD, why: S.w17 }, { value: ens * 60, why: S.w18 }],
    solution: `P = √3 × 13.8 × ${ia} × 0.85 = ${num(kw, 1)} kW;  ENS = ${num(kw, 1)} × ${t}/60 = ${num(ens, 1)} kWh` };
}
/** C11: SAIFI for one fault, 4000 customers served, one group restored by FLISR in 1 min. */
export const C11 = indices([{ customers: 500, minutes: 1 }, { customers: 300, minutes: 12 }, { customers: 100, minutes: 200 }], 4000);

export default function RelLab({ go, screen, payload, shiftCase, back }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  // −1 = the opening chain (D-093), the default unless an address or a shift names a screen; 0…2 = the reviewed screens 1–3
  const [scr, setScr] = useState(() => (screen && /^[1-3]$/.test(screen) ? Number(screen) - 1 : payload || shiftCase ? 0 : -1));
  // «لماذا؟» from a finished shift (D-081): its own totals, which name no key of this lab (C2's numbers are given)
  const from = shiftCase?.kind === 'restoration' ? shiftCase : null;
  const tryStep = (
    <>
      {from && <FromShift c={from} reveal={() => true} />}
      {payload && !shiftCase && <FromShiftNone />}
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={[{ id: '-1', label: tx(CHAIN_UI.chainName) }, ...S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))]} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === -1 && <OpeningChain storeKey="gs.labrel.chain2" texts={CHR} steps={CHAIN_REL} screenOpen={screenOpen} onGo={(n) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); }} />}
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
      {scr >= 0 && <p class="k-note"><Rx t={S.ringData} /></p>}
    </>
  );
  // «افهم», «تحقّق» and «للمتقدمين» parts open with the screen whose Try items they answer (review REL m-1); the teaching
  // template (rule 10, D-101): topics, one section each, then how to use. Titles, transition lines and case cards are open;
  // a topic's prose, formulas, notes and worked examples wait for its screen. Topic 2 also waits for screen 1 (it states
  // C3's threshold and "momentary"); C11 lives in topic 2.
  const op = [1, 2, 3].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater(), lc = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); };
  const [q2Done, setQ2Done] = useState(() => store.get('gs.labrel.q2') === '1');
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  const understand = (
    <>
      <TopicList topics={(['fault', 'year', 'flisr'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="fault" n={1} title={TOPICS.fault.title}>
        <CaseCard {...TOPICS.fault.case} test="case-fault" />
        {op[0] ? <div data-test="u-fault">
          <p><RxS t={S.u[0]!} /> <SourceChip c={RL.ring} /></p>
          <p><RxS t={S.u[1]!} /> <SourceChip c={RL.ieee} /> <SourceChip c={RL.ens} /></p>
          {sf('cmi')}{sf('p')}{sf('ens')}
          <Note kind="assume"><p><RxS t={NOTES.times} /> <SourceChip c={RL.times} /></p><p><RxS t={NOTES.ring} /></p></Note>
          <WorkedExample title={S.E0} intro={WORKED.e0} inputs={IN_E0} steps={e0Steps()} blank={[]} />
        </div> : lu(1)}
      </Topic>
      <Topic id="year" n={2} title={TOPICS.year.title} bridge={TOPICS.year.bridge}>
        <CaseCard {...TOPICS.year.case} test="case-year" />
        {op[0] && op[1] ? <div data-test="u-year">
          <p><RxS t={S.u[2]!} /> <SourceChip c={RL.ieee} /></p>
          <p><RxS t={S.u[3]!} /></p>
          {sf('saidi')}{sf('saifi')}
          <VariantTable caption={FREQ_VARIANTS.caption} head={FREQ_VARIANTS.head} rows={FREQ_VARIANTS.rows} test="variants-freq" />
          {sf('caidi')}
          <Note kind="assume"><p><RxS t={NOTES.year} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.caidi} /></p></Note>
          <WorkedExample title={S.E1} intro={WORKED.e1} inputs={IN_E1} steps={exSteps(E1[0], E1[1])} blank={[]} />
          <WorkedExample title={S.E2} intro={WORKED.e2} inputs={IN_E2} steps={exSteps(E2[0], E2[1])} blank={[1, 3]} tol={0.02} onDone={(ok) => recordEvidence('rel.idx', ok, 'rel.e2')} />
          <Challenge prompt={<p><RxS t={S.c11} /></p>} enStem={S.c11.en} answer={C11.saifi} tol={0.02} unit="" skill="rel.ci" item="rel.c11" test="c11"
            wrongMap={[{ value: 900 / 4000, why: S.w11 }, { value: 100 / 4000, why: S.w12 }, { value: 400 / 900, why: S.w13 }]} solution={<p><RxS t={S.c11s} /></p>} />
        </div> : lu(op[0] ? 2 : 1)}
      </Topic>
      <Topic id="flisr" n={3} title={TOPICS.flisr.title} bridge={TOPICS.flisr.bridge}>
        <CaseCard {...TOPICS.flisr.case} test="case-flisr" />
        {op[0] && op[2] ? <div data-test="u-flisr">
          <p><RxS t={S.u[4]!} /> <SourceChip c={RL.flisr} /></p>
          <p><RxS t={S.u[5]!} /></p>
          {sf('transfer')}{sf('fit')}
          <Note kind="assume"><p><RxS t={NOTES.auto} /> <SourceChip c={RL.flisr} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.safe} /></p></Note>
          <WorkedExample title={S.E3} intro={WORKED.e3} inputs={IN_E3} steps={e3Steps()} blank={[]} />
        </div> : lu(op[0] ? 3 : 1)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  const check = (
    <>
      {op[0] && op[1] ? <SeededQ id="rel.q1" make={q1} /> : lc(op[0] ? 2 : 1)}
      {op[0] ? <Quiz items={[Q2]} onAnswer={(id, ok) => { recordEvidence('rel.ci', ok, `rel.${id}`); store.set('gs.labrel.q2', '1'); setQ2Done(true); }} /> : null}
      {op[0] ? <SeededQ id="rel.q3" make={q3} /> : null}
      {op[2] ? <Quiz items={[Q4]} onAnswer={(id, ok) => recordEvidence('rel.flisr', ok, `rel.${id}`)} /> : lc(3)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const o = (n: number) => screenOpen(n);
  // «للمتقدمين» and «في الشبكة» wait for the screens they cue (D-100 decision 6): the game note on FLISR states C7, C8 and
  // C10; the Ofgem threshold and IEEE's sit next to C3/Q2; the EPB and SEC figures are yearly indices (screen 2)
  const advanced = (
    <>
      {o(1) && <p><Rx t={S.adv.med} /> <SourceChip c={RL.ieee} /></p>}
      {q2Done ? <p><Rx t={S.adv.ofgem} /> <SourceChip c={RL.ofgem} /></p> : <p class="k-note" data-test="ofgem-later"><Rx t={S.ofgemLater} /></p>}
      {o(3) && <><p><Rx t={S.adv.fpi} /></p><p><Rx t={S.adv.comms} /></p><p><Rx t={S.adv.reenergise} /></p></>}
      {o(2) && <><p><Rx t={S.adv.public} /> <SourceChip c={RL.epb} /></p>
        <p><Rx t={S.adv.sec} /> <SourceChip c={RL.secAuto} /> <SourceChip c={RL.secTrend} /> <SourceChip c={RL.restore} /></p></>}
      {!(o(1) && o(2) && o(3)) && <p class="k-note" data-test="adv-later"><Rx t={S.adv.later} /></p>}
    </>
  );
  const inGrid = (
    <>
      {o(3) && <p><Rx t={S.grid.g1} /></p>}
      {o(1) && <p><Rx t={S.grid.g2} /> <SourceChip c={RL.ofgem} /></p>}
      <p><Rx t={S.grid.g3} /></p>
      {!(o(1) && o(3)) && <p class="k-note" data-test="grid-later"><Rx t={S.adv.later} /></p>}
      <a class="btn ghost" href="#/play?v=1&s=6&d=easy"><Rx t={S.grid.open} /></a>
      <p class="k-note"><Rx t={S.grid.note} /></p>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={!!from} ret={back} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
