import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Formula } from '../kit/Formula';
import { Challenge, Quiz, FadedSteps, SourceChip, tx, type Text, type NStep, Rx, bidi, svgText } from '../kit/teach';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import { lang, store } from '../../i18n/i18n';
import { EA } from '../../data/constants';
import F from './earth.texmap';
import { q1, q2, q3, type Made } from './items';
import { OpeningChain, CHAIN_UI } from '../kit/OpeningChain';
import { CHE, CHAIN_EARTH } from './strings';
import { S, C1, C3, C4, C6, C7, C9, C10, C11, C12, C13, Q4, Q5 } from './strings';
import { s1, s2, C2, C5, C8, E1, E2, E3, LENGTHS, NRODS, RHOS, dwight, secR, oneRod, type Earthing } from './model';

/**
 * Earthing lab, built from docs/labs/earth.md (concept lab, predict first; EPR and the rod by faded worked examples).
 * Numbers from src/engine/earth.ts and the `sc`/`idmt` engine calls, cross-checked in validation/check_earth.py;
 * tests/unit/earth-lab.test.ts pins them. Potentials only: no tolerable voltage, body current, probability, colour
 * verdict or limit line on a touch/step plot (spec §0, O-1); the only limit lines are SEC's resistance targets.
 */
const sep = () => (lang.value === 'ar' ? '، ' : ', ');

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><Rx t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><Rx t={label} /></span>{children}</div>;
}
/** The owner has not chosen a shock criterion (O-1): this banner is on every screen. */
function Banner() { return <p class="k-note" role="note" data-test="banner"><b><Rx t={S.banner} /></b></p>; }

/**
 * Predict-first gate (as `pv`; D-050): items appear one after another because a later stem or solution names an
 * earlier answer. Controls, plots and readouts open once every item has had one attempt. Opened screens and attempts
 * persist (gs.labearth.open.N, gs.labearth.done.N); «افهم», «تحقّق» and «للمتقدمين» read the same flags.
 */
const openKey = (n: number) => `gs.labearth.open.${n}`;
export const screenOpen = (n: number) => store.get(openKey(n)) === '1';
function useGate(screen: number, ids: string[]) {
  const [open, setOpen] = useState(() => screenOpen(screen));
  const dKey = `gs.labearth.done.${screen}`;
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
const ans = (skill: string, mark: (id: string) => void) => (id: string, ok: boolean) => { recordEvidence(skill, ok, `earth.${id}`); mark(id); };

/** Screen-1 settings, shared with screens 2 and 4 (spec §3: R_E and I_E come from screen 1). */
interface Net { earthing: Earthing; km: number; rE: number; share: number }
const DEFAULT_NET: Net = { earthing: 'ner', km: 2, rE: 5, share: 1 };

/** An arrow from (x1, y1) to (x2, y2) with a drawn head (no <marker>, so no shared ids). */
function Arrow({ x1, y1, x2, y2, color, dash }: { x1: number; y1: number; x2: number; y2: number; color: string; dash?: boolean }) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const hx = x2 - ux * 8, hy = y2 - uy * 8;
  return <g>
    <line x1={x1} y1={y1} x2={hx} y2={hy} style={{ stroke: color, strokeWidth: 2.2, strokeDasharray: dash ? '4 3' : undefined }} />
    <polygon points={`${x2},${y2} ${hx - uy * 5},${hy + ux * 5} ${hx + uy * 5},${hy - ux * 5}`} style={{ fill: color }} />
  </g>;
}
const lbl = (x: number, y: number, t: Text, anchor: 'start' | 'middle' | 'end' = 'middle', color = 'var(--text)') =>
  <text class="tick" x={x} y={y} text-anchor={anchor} style={{ fill: color }}>{svgText(tx(t))}</text>;
const rod = (x: number, y0: number, len: number) => <line x1={x} y1={y0} x2={x} y2={y0 + len} style={{ stroke: 'var(--text)', strokeWidth: 3 }} />;

/** Screen 1 drawing: grid station with NER, the cable, the substation and its electrode, the soil return. LTR. */
function Path({ share }: { share: number }) {
  const G = 70, live = 'var(--live)', warn = 'var(--warn)', soil = 'var(--accent)';
  return (
    <figure class="k-plot" dir="ltr" data-test="path">
      <svg viewBox="0 0 360 170" role="img" aria-label={`${tx(S.pathT)}: ${tx(S.pathDesc)}${share < 1 ? ` ${tx(S.pathSplit)}` : ''}`}>
        <rect x={0} y={G} width={360} height={100} style={{ fill: 'color-mix(in srgb, var(--accent) 10%, var(--panel))', stroke: 'none' }} />
        <line x1={0} y1={G} x2={360} y2={G} style={{ stroke: 'var(--muted)', strokeWidth: 1.2 }} />
        <rect x={14} y={G - 46} width={58} height={36} rx={3} style={{ fill: 'var(--panel)', stroke: 'var(--text)', strokeWidth: 1.2 }} />
        {lbl(43, G - 52, S.tagGS)}
        <rect x={34} y={G - 8} width={18} height={8} style={{ fill: 'var(--panel)', stroke: 'var(--text)' }} />
        <text class="tick" x={58} y={G - 2} text-anchor="start">NER</text>
        {rod(43, G, 26)}
        <rect x={262} y={G - 40} width={50} height={30} rx={3} style={{ fill: 'var(--panel)', stroke: 'var(--text)', strokeWidth: 1.2 }} />
        {lbl(287, G - 46, S.tagSS)}
        {rod(287, G, 30)}
        <line x1={72} y1={G - 30} x2={262} y2={G - 30} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        <text class="tick" x={167} y={G - 36} text-anchor="middle">3×300 Al</text>
        <Arrow x1={90} y1={G - 22} x2={250} y2={G - 22} color={live} />
        <polyline points={`${287 - 6},${G - 20} ${287 + 2},${G - 14} ${287 - 2},${G - 10} ${287 + 6},${G - 4}`} style={{ fill: 'none', stroke: warn, strokeWidth: 2.4 }} />
        <Arrow x1={278} y1={G + 34} x2={58} y2={G + 34} color={soil} />
        {lbl(167, G + 52, S.tagSoil, 'middle', 'var(--text)')}
        {share < 1 && <><line x1={72} y1={G - 14} x2={262} y2={G - 14} style={{ stroke: 'var(--muted)', strokeWidth: 1, strokeDasharray: '2 2' }} />
          <Arrow x1={250} y1={G - 10} x2={90} y2={G - 10} color={soil} dash />
          {lbl(167, G - 2, S.tagScreen)}</>}
        <line x1={340} y1={G + 10} x2={340} y2={G + 90} style={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }} />
        {lbl(352, G + 100, S.tagRemote, 'end', 'var(--muted)')}
      </svg>
    </figure>
  );
}

// ── screen 1 ────────────────────────────────────────────────────────────────────────────────────────────────────
function Screen1({ net, setNet }: { net: Net; setNet: (n: Net) => void }) {
  const g = useGate(1, ['c1', 'c2', 'c3']);
  const a = s1(net.km, net.earthing, net.rE, net.share);
  const pc = num(net.share * 100, 0);
  return (
    <>
      <p><Rx t={S.net} /> <SourceChip c={EA.nerGame} /></p>
      <p class="k-note"><Rx t={S.remote} /></p>
      <p><Rx t={S.intro1} /></p>
      <Predict>
        <Quiz items={[C1]} onAnswer={ans('earth.why', g.mark)} />
        {g.done('c1') && <Challenge prompt={<p><Rx t={S.c2} /></p>} enStem={S.c2.en} answer={C2.key} tol={0.01} unit="V" skill="earth.epr" item="earth.c2" test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: C2.w02, why: S.w02 }, { value: C2.w03, why: S.w03 }, { value: C2.w04, why: S.w04 }]} solution={<p><Rx t={S.c2s} /></p>} />}
        {g.done('c2') && <Quiz items={[C3]} onAnswer={ans('earth.why', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.earthL}><Choices name="earthing" value={net.earthing} options={[{ id: 'ner', label: tx(S.ner) }, { id: 'solid', label: tx(S.solid) }]} onChange={(v) => setNet({ ...net, earthing: v as Earthing })} /></Field>
        <Slider label={tx(S.kmL)} value={net.km} min={0} max={7} step={0.5} unit="km" frac={1} onChange={(v) => setNet({ ...net, km: v })} test="km" />
        <Slider label={tx(S.reL)} value={net.rE} min={1} max={25} step={1} unit="Ω" frac={0} onChange={(v) => setNet({ ...net, rE: v })} test="re" />
        <p class="k-note"><Rx t={S.reNote} /> <SourceChip c={EA.limits} /></p>
        <Slider label={tx(S.shareL)} value={net.share * 100} min={10} max={100} step={10} unit="%" frac={0} onChange={(v) => setNet({ ...net, share: v / 100 })} test="share" />
        <p class="k-note"><Rx t={S.shareNote} /> <SourceChip c={EA.share} /></p>
        <p class="k-note" data-test="loop"><Rx t={S.loopNote} /></p>
        <Path share={net.share} />
        <Readout rows={[[S.i3L, `${num(a.i3, 1)} A`], [S.ieL, `${num(a.iE, 1)} A`]]} />
        <dl class="k-readout"><div><dt><Rx t={S.eprL} /> <span class="k-note">{bidi(tx(S.eprShare).replace('{s}', pc))}</span></dt><dd dir="ltr" data-test="epr">{num(a.epr, 0)} V</dd></div></dl>
        <Readout rows={[[S.pctL, `${num(a.pct, 1)} %`], [S.tL, `${num(a.tRelay, 3)} s + ${num(a.tClear - a.tRelay, 2)} s = ${num(a.tClear, 3)} s`]]} />
        <p class="k-note"><SourceChip c={EA.sc} /> <SourceChip c={EA.model} /> <SourceChip c={EA.share} /></p>
        <aside class="k-worked">
          <h3><Rx t={S.whatT} /></h3>
          <p><Rx t={S.what1} /> <SourceChip c={EA.neutral} /></p>
          <p><Rx t={S.what2} /> <SourceChip c={EA.code} /></p>
          <p class="k-note"><Rx t={S.what3} /> <SourceChip c={EA.ner} /> <SourceChip c={EA.nerGame} /></p>
        </aside>
      </>}
      <Banner />
    </>
  );
}

/** The three published approaches side by side, as text (spec §6.3). A focusable labelled wrapper scrolls at 360 px. */
function Standards() {
  return (
    <>
      <p class="k-note" role="note"><b><Rx t={S.banner} /></b></p>
      <div class="table-wrap" tabIndex={0} role="region" aria-label={tx(S.adv.stdCap)} data-test="standards">
        <table class="k-table k-tight">
          <caption><Rx t={S.adv.stdCap} /></caption>
          <thead><tr><td /><th dir="ltr">IEEE Std 80</th><th dir="ltr">IEC TS 60479-1</th><th dir="ltr">EN 50522</th></tr></thead>
          <tbody>
            {S.adv.rows.map((r, i) => <tr key={i}><th><Rx t={r[0]} /></th><td><Rx t={r[1]} /></td><td><Rx t={r[2]} /></td><td><Rx t={r[3]} /></td></tr>)}
            <tr><th><Rx t={S.adv.srcRow} /></th><td><SourceChip c={EA.ieee80} /></td><td><SourceChip c={EA.iec60479} /></td><td><SourceChip c={EA.en50522} /></td></tr>
          </tbody>
        </table>
      </div>
      <p><Rx t={S.adv.stdNeeds} /></p>
    </>
  );
}

/** A "nice" axis top (1, 2, 5 × 10^k) at or above v. */
function niceTop(v: number): number {
  let p = 1;
  while (p * 10 <= v) p *= 10;
  while (p > v && p > 1e-6) p /= 10;
  for (const m of [1, 2, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

// ── screen 2 ────────────────────────────────────────────────────────────────────────────────────────────────────
function Screen2({ net }: { net: Net }) {
  const [rho, setRho] = useState(100);
  const [mode, setMode] = useState<'touch' | 'walk'>('touch');
  const [r, setR] = useState(10);
  const g = useGate(2, ['c4', 'c5', 'c6']);
  const ready = g.open && screenOpen(1);
  const iE = s1(net.km, net.earthing, net.rE, net.share).iE;
  const m = s2(rho, iE, net.rE);
  const rr = Math.max(r, m.r0);
  const feet: [number, number] = mode === 'touch' ? [m.r0 + 1, m.r0 + 1] : [rr, rr + 1];
  const top = niceTop(m.epr / 1000);
  const pts = useMemo(() => {
    const out: [number, number][] = [];
    if (m.r0 < 50) for (let k = 0; k <= 80; k++) { const x = m.r0 + ((50 - m.r0) * k) / 80; out.push([x, m.v(x) / 1000]); }
    return out;
  }, [m.r0, iE, rho]);
  const stepHere = mode === 'walk' ? m.step(rr) : m.step(m.r0 + 1);
  return (
    <>
      <p><Rx t={S.intro2} /> <SourceChip c={EA.hemi} /></p>
      <Predict>
        <Quiz items={[C4]} onAnswer={ans('earth.profile', g.mark)} />
        {g.done('c4') && <Challenge prompt={<p><Rx t={S.c5} /></p>} enStem={S.c5.en} answer={C5.key} tol={0.01} unit="V" skill="earth.profile" item="earth.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: C5.w07, why: S.w07 }, { value: C5.w08, why: S.w08 }]} solution={<p><Rx t={S.c5s} /></p>} />}
        {g.done('c5') && <Quiz items={[C6]} onAnswer={ans('earth.profile', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : !ready ? <p class="k-note" data-test="need-s1"><Rx t={S.needS1} /></p> : <>
        <Field label={S.rhoL}><Choices name="rho" value={String(rho)} options={RHOS.map((x) => ({ id: String(x), label: `${x} Ω·m` }))} onChange={(v) => setRho(Number(v))} /></Field>
        <Field label={S.personL}><Choices name="person" value={mode} options={[{ id: 'touch', label: tx(S.touchP) }, { id: 'walk', label: tx(S.walkP) }]} onChange={(v) => setMode(v as 'touch' | 'walk')} /></Field>
        {mode === 'walk' && <Slider label={tx(S.rL)} value={r} min={1} max={45} step={1} unit="m" frac={0} onChange={setR} test="r" />}
        {m.r0 >= 50 ? <p class="k-note" data-test="big"><Rx t={S.big} /></p> :
          <div data-test="touch-plot">
            <LinPlot x={[0, 50]} y={[0, top]} xStep={10} yStep={top / 5} xLabel={tx(S.xM)} yLabel={tx(S.yKV)} title={tx(S.plot2)}
              desc={`EPR ${num(m.epr, 0)} V${sep()}r₀ ${num(m.r0, 2)} m${sep()}U_T ${num(m.touch, 0)} V${sep()}U_S ${num(stepHere, 0)} V`}
              series={[{ id: 'v', pts, cls: 'c1', label: tx(S.sV) }]}
              dots={[{ x: feet[0], y: m.v(feet[0]) / 1000, cls: 'c2' }, ...(mode === 'walk' ? [{ x: feet[1], y: m.v(feet[1]) / 1000, cls: 'c2' }] : [{ x: m.r0, y: m.epr / 1000, cls: 'c4' }])]}>
              <span class="lg c2"><i aria-hidden="true" /><Rx t={S.sFeet} /></span>
            </LinPlot>
            <p class="k-note"><Rx t={S.noLine} /></p>
          </div>}
        <div data-test="touch-readout">
          <Readout rows={[[S.r0L, `${num(m.r0, 2)} m`], [S.eprL, `${num(m.epr, 0)} V`], [S.feetL, `${num(m.v(feet[0]), 0)} V`], [S.touchL, `${num(m.touch, 0)} V`], [S.stepL, `${num(stepHere, 0)} V`]]} />
        </div>
        <p class="k-note"><SourceChip c={EA.hemi} /> <SourceChip c={EA.model} /> <SourceChip c={EA.soil} /> {bidi(tx(S.eprShare).replace('{s}', num(net.share * 100, 0)))}</p>
        <details class="k-worked" data-test="std-card" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <summary><Rx t={S.stdT} /></summary>
          <Standards />
        </details>
      </>}
      <Banner />
    </>
  );
}

/** Two rods with overlapping potential funnels (screen 3). LTR, never mirrored. */
function Funnels() {
  const G = 40;
  const funnel = (x: number) => `M${x - 70},${G} Q${x - 14},${G + 4} ${x - 6},${G + 70} L${x + 6},${G + 70} Q${x + 14},${G + 4} ${x + 70},${G}`;
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox="0 0 360 130" role="img" aria-label={tx(S.funnelDesc)}>
        <line x1={0} y1={G} x2={360} y2={G} style={{ stroke: 'var(--muted)' }} />
        <path d={funnel(140)} style={{ fill: 'color-mix(in srgb, var(--accent) 25%, transparent)', stroke: 'var(--accent)' }} />
        <path d={funnel(220)} style={{ fill: 'color-mix(in srgb, var(--accent) 25%, transparent)', stroke: 'var(--accent)' }} />
        {rod(140, G - 6, 76)}{rod(220, G - 6, 76)}
        <text class="tick" x={180} y={G - 10} text-anchor="middle">4 m</text>
      </svg>
    </figure>
  );
}

// ── screen 3 ────────────────────────────────────────────────────────────────────────────────────────────────────
const SOIL_LABEL: Record<number, Text | undefined> = { 1000: S.soilDry, 100: S.soilDamp, 10: S.soilWet };
function Screen3() {
  const [rho, setRho] = useState(100);
  const [len, setLen] = useState(2.4);
  const [n, setN] = useState(4);
  const g = useGate(3, ['c7', 'c8', 'c9', 'c10']);
  const dw = dwight(rho, len), sec = secR(rho, len, n), r1 = oneRod(rho, len), rn = r1 / n;
  const top = niceTop(Math.max(r1 * 1.05, 12));
  const secPts = NRODS.map((k) => [k, secR(rho, len, k)] as [number, number | undefined]).filter((p): p is [number, number] => p[1] !== undefined);
  const lim = EA.limits.value;
  return (
    <>
      <p><Rx t={S.intro3} /> <SourceChip c={EA.rod} /></p>
      <Predict>
        <Quiz items={[C7]} onAnswer={ans('earth.rod', g.mark)} />
        {g.done('c7') && <Challenge prompt={<p><Rx t={S.c8} /></p>} enStem={S.c8.en} answer={C8.key} tol={0.01} unit="Ω" skill="earth.rod" item="earth.c8" test="c8" onTry={() => g.mark('c8')}
          wrongMap={[{ value: C8.w12, why: S.w12 }]} solution={<p><Rx t={S.c8s} /></p>} />}
        {g.done('c8') && <Quiz items={[C9]} onAnswer={ans('earth.rod', g.mark)} />}
        {g.done('c9') && <Quiz items={[C10]} onAnswer={ans('earth.rod', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Field label={S.soilL}><Choices name="soil" value={String(rho)} options={RHOS.map((x) => ({ id: String(x), label: SOIL_LABEL[x] ? tx(SOIL_LABEL[x]) : `${x} Ω·m · ${tx(S.soilTab)}` }))} onChange={(v) => setRho(Number(v))} /></Field>
        {SOIL_LABEL[rho] && <p class="k-note"><SourceChip c={EA.soil} /></p>}
        <Field label={S.lenL}><Choices name="len" value={String(len)} options={LENGTHS.map((x) => ({ id: String(x), label: `${num(x, 1, 1)} m` }))} onChange={(v) => setLen(Number(v))} /></Field>
        <Field label={S.nL}><Choices name="nrods" value={String(n)} options={NRODS.map((x) => ({ id: String(x), label: String(x) }))} onChange={(v) => setN(Number(v))} /></Field>
        <Readout rows={[[S.dwL, `${num(dw, 2)} Ω`]]} />
        <dl class="k-readout"><div><dt><Rx t={S.secL} /> <SourceChip c={EA.table1} /></dt><dd data-test="sec">{sec !== undefined ? <bdi dir="ltr">{num(sec, 2)} Ω</bdi> : <Rx t={S.secNone} />}</dd></div></dl>
        <dl class="k-readout"><div><dt><Rx t={S.rnL} /></dt><dd dir="ltr">{num(rn, 2)} Ω</dd></div></dl>
        {sec !== undefined && n > 1 && <Readout rows={[[S.ratioL, num(sec / rn, 3)]]} />}
        <LinPlot x={[1, 12]} y={[0, top]} xStep={1} yStep={top / 5} xLabel={tx(S.xN)} yLabel={tx(S.yOhm)} title={tx(S.plot3)}
          desc={`${tx(S.dwL)} ${num(dw, 2)} Ω${sep()}${tx(S.rnL)} ${num(rn, 2)} Ω${sec !== undefined ? `${sep()}${tx(S.secL)} ${num(sec, 2)} Ω` : ''}`}
          series={[
            ...(secPts.length > 1 ? [{ id: 'sec', pts: secPts, cls: 'c1', label: tx(S.sSec) }] : []),
            { id: 'rn', pts: NRODS.map((k) => [k, r1 / k] as [number, number]), cls: 'c2', label: tx(S.sRn), dash: true },
            { id: 'l5', pts: [[1, lim.substation], [12, lim.substation]], cls: 'c3', label: tx(S.sLim5), dash: true },
            { id: 'l10', pts: [[1, lim.lvPanel], [12, lim.lvPanel]], cls: 'c4', label: tx(S.sLim10), dash: true },
          ]}
          dots={[...secPts.map(([x, y]) => ({ x, y, cls: 'c1' })), { x: n, y: rn, cls: 'c2' }]} />
        {secPts.length <= 1 && <p class="k-note" data-test="sec-only"><Rx t={S.secOnly} /></p>}
        <p class="k-note"><SourceChip c={EA.dwight} /> <SourceChip c={EA.table1} /> <SourceChip c={EA.limits} /> <SourceChip c={EA.model} /></p>
        <aside class="k-worked">
          <h3><Rx t={S.rodCardT} /></h3>
          <p><Rx t={S.rodCard1} /> <SourceChip c={EA.lrm} /></p>
          <p><Rx t={S.rodCard2} /> <SourceChip c={EA.spacing} /></p>
        </aside>
        <aside class="k-worked">
          <h3><Rx t={S.funnelT} /></h3>
          <Funnels />
          <p><Rx t={S.funnel} /></p>
        </aside>
      </>}
      <Banner />
    </>
  );
}

/** Picture 1: the raised substation, the screen to the next station, the neutral to a house and an appliance. LTR. */
function Transfer() {
  const G = 96, up = 'var(--warn)';
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox="0 0 360 150" role="img" aria-label={`${tx(S.p1T)}. ${tx(S.p1Desc)}`}>
        <line x1={0} y1={G} x2={360} y2={G} style={{ stroke: 'var(--muted)' }} />
        <rect x={150} y={G - 40} width={56} height={32} rx={3} style={{ fill: 'var(--panel)', stroke: up, strokeWidth: 2 }} />
        {lbl(178, G - 46, S.tagSS)}
        {rod(178, G, 30)}
        <rect x={10} y={G - 34} width={50} height={26} rx={3} style={{ fill: 'var(--panel)', stroke: 'var(--text)' }} />
        {lbl(35, G - 40, S.tagNext)}
        <line x1={60} y1={G - 22} x2={150} y2={G - 22} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        <Arrow x1={146} y1={G - 14} x2={66} y2={G - 14} color={up} dash />
        {lbl(105, G - 28, S.tagScreen)}
        <rect x={290} y={G - 34} width={40} height={28} style={{ fill: 'var(--panel)', stroke: 'var(--text)' }} />
        <polygon points={`${286},${G - 34} ${310},${G - 52} ${334},${G - 34}`} style={{ fill: 'var(--panel)', stroke: 'var(--text)' }} />
        {lbl(310, G + 16, S.tagHouse)}
        <rect x={300} y={G - 22} width={14} height={14} style={{ fill: 'none', stroke: up, strokeWidth: 2 }} />
        <line x1={206} y1={G - 22} x2={290} y2={G - 22} style={{ stroke: 'var(--text)', strokeWidth: 2 }} />
        <Arrow x1={210} y1={G - 14} x2={296} y2={G - 14} color={up} dash />
        {lbl(250, G - 28, S.tagN)}
      </svg>
    </figure>
  );
}

// ── screen 4 ────────────────────────────────────────────────────────────────────────────────────────────────────
function Screen4({ net }: { net: Net }) {
  const g = useGate(4, ['c11', 'c12', 'c13']);
  const a = s1(net.km, net.earthing, net.rE, net.share);
  return (
    <>
      <p><Rx t={S.intro4} /></p>
      {/* Safety first (as the pv lab, D-064): the card is on this screen from the start, never withheld. */}
      <aside class="k-worked" data-test="safety">
        <h3><Rx t={S.safeT} /></h3>
        <p><Rx t={S.safe} /> <SourceChip c={EA.osha} /> <SourceChip c={EA.codeSafety} /></p>
        <a class="btn ghost" href="#/field/isolate"><Rx t={S.fieldL} /></a>
      </aside>
      <Predict>
        <Quiz items={[C11]} onAnswer={ans('earth.safe', g.mark)} />
        {g.done('c11') && <Quiz items={[C12]} onAnswer={ans('earth.safe', g.mark)} />}
        {g.done('c12') && <Quiz items={[C13]} onAnswer={ans('earth.safe', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <aside class="k-worked" data-test="p1">
          <h3><Rx t={S.p1T} /> <SourceChip c={EA.neutral} /></h3>
          <Transfer />
          <p><Rx t={S.p1} /></p>
          {screenOpen(1) ? <dl class="k-readout"><div><dt><Rx t={S.eprL} /> <span class="k-note">{bidi(tx(S.eprShare).replace('{s}', num(net.share * 100, 0)))}</span></dt><dd dir="ltr">{num(a.epr, 0)} V</dd></div></dl>
            : <p class="k-note"><Rx t={S.needS1} /></p>}
          <p class="k-note"><Rx t={S.p1Num} /></p>
        </aside>
        <aside class="k-worked">
          <h3><Rx t={S.p2T} /></h3>
          <p><Rx t={S.p2} /> <SourceChip c={EA.codeSafety} /></p>
        </aside>
        <aside class="k-worked">
          <h3><Rx t={S.p3T} /></h3>
          <p><Rx t={S.p3} /> <SourceChip c={EA.osha} /></p>
          <a class="btn ghost" href="#/field/isolate"><Rx t={S.fieldL} /></a>
        </aside>
      </>}
      <Banner />
    </>
  );
}

// ── «افهم» worked examples (spec §4) ────────────────────────────────────────────────────────────────────────────
export function e1Steps(): NStep[] {
  return [
    { label: S.st.epr, formula: 'EPR = 600 × 2', value: E1.a, unit: 'V', frac: 0 },
    { label: S.st.pct, formula: '1200 / 7967 × 100', value: E1.pct, unit: '%', frac: 1, note: S.noteE1 },
  ];
}
export function e2Steps(): NStep[] {
  return [
    { label: S.st.r0, formula: 'r₀ = 50 / (2π × 4)', value: E2.r0, unit: 'm', frac: 3 },
    { label: S.st.epr, formula: 'EPR = 500 × 4', value: E2.epr, unit: 'V', frac: 0 },
    { label: S.st.v3, formula: 'V(3) = 50 × 500 / (2π × 3)', value: E2.v3, unit: 'V', frac: 1 },
    { label: S.st.touch, formula: `U_T = 2000 × (1 − ${num(E2.r0, 3)} / ${num(E2.r0 + 1, 3)})`, value: E2.touch, unit: 'V', frac: 1 },
  ];
}
export function e3Steps(): NStep[] {
  const k = 200 / (2 * Math.PI * 3);
  return [
    { label: S.st.k, formula: 'ρ/(2πL) = 200 / (2π × 3.0)', value: k, unit: 'Ω', frac: 3 },
    { label: S.st.ln, formula: 'ln(4 × 3.0 / 0.008) = ln 1500', value: E3.r / k + 1, unit: '', frac: 4 },
    { label: S.st.r, formula: `R = ${num(k, 3)} × (${num(E3.r / k + 1, 4)} − 1)`, value: E3.r, unit: 'Ω', frac: 2 },
  ];
}

export { q1, q2, q3, Q1_CASES, Q2_CASES, Q3_CASES } from './items';

// ── «تحقّق» seeded items (spec §5, V-17) ────────────────────────────────────────────────────────────────────────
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
export default function EarthLab({ go, screen }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  // −1 = the opening chain (D-089), the default unless the address names a screen; 0…3 = the reviewed screens 1–4
  const [scr, setScr] = useState(() => (screen && /^[1-4]$/.test(screen) ? Number(screen) - 1 : -1));
  const [net, setNet] = useState<Net>(DEFAULT_NET);
  // «افهم», «تحقّق» and «للمتقدمين» parts open with their screen, so no idea, example or note names a key before its attempt
  const op = [1, 2, 3, 4].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater(), lc = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); };
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={[{ id: '-1', label: tx(CHAIN_UI.chainName) }, ...S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))]} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === -1 && <OpeningChain storeKey="gs.labearth.chain" texts={CHE} steps={CHAIN_EARTH} screenOpen={screenOpen} onGo={(n) => { goScr(n); window.scrollTo?.({ top: 0 }); }} onCheck={() => setStep('check')} extra={<Banner />} />}
      {scr === 0 && <Screen1 net={net} setNet={setNet} />}
      {scr === 1 && <Screen2 net={net} />}
      {scr === 2 && <Screen3 />}
      {scr === 3 && <Screen4 net={net} />}
    </>
  );
  const understand = (
    <>
      <h2 class="k-h"><Rx t={S.idea} /></h2>
      {op[0] ? <div>
        <p><Rx t={S.u[0]} /> <SourceChip c={EA.code} /></p>
        <p><Rx t={S.u[1]} /></p>
        <Formula mathml={F.epr!} label={tx(S.fL.epr)} />
        <Formula mathml={F.ie!} label={tx(S.fL.ie)} />
        <p><Rx t={S.E1d} /></p>
        <FadedSteps title={S.E1} steps={e1Steps()} blank={[]} />
      </div> : lu(1)}
      {op[1] ? <div>
        <p><Rx t={S.u[2]} /> <SourceChip c={EA.hemi} /></p>
        <Formula mathml={F.r0!} label={tx(S.fL.r0)} />
        <Formula mathml={F.v!} label={tx(S.fL.v)} />
        <Formula mathml={F.ut!} label={tx(S.fL.ut)} />
        <Formula mathml={F.us!} label={tx(S.fL.us)} />
        <p><Rx t={S.E2d} /></p>
        <FadedSteps title={S.E2} steps={e2Steps()} blank={[3]} onDone={(ok) => recordEvidence('earth.profile', ok, 'earth.e2')} />
      </div> : lu(2)}
      {op[2] ? <div>
        <p><Rx t={S.u[3]} /> <SourceChip c={EA.rod} /></p>
        <Formula mathml={F.rod!} label={tx(S.fL.rod)} />
        <p><Rx t={S.E3d} /></p>
        <FadedSteps title={S.E3} steps={e3Steps()} blank={[0, 1, 2]} onDone={(ok) => recordEvidence('earth.rod', ok, 'earth.e3')} />
      </div> : lu(3)}
      {op[3] ? <p><Rx t={S.u[4]} /> <SourceChip c={EA.osha} /></p> : lu(4)}
      <Banner />
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const check = (
    <>
      {/* each item waits for its screen: a hint, option or solution here may name a «جرّب» key */}
      {op[0] ? <><SeededQ id="earth.q1" make={q1} /><Quiz items={[Q5]} onAnswer={(id, ok) => recordEvidence('earth.why', ok, `earth.${id}`)} /></> : lc(1)}
      {op[1] ? <SeededQ id="earth.q2" make={q2} /> : lc(2)}
      {op[2] ? <SeededQ id="earth.q3" make={q3} /> : lc(3)}
      {op[3] ? <Quiz items={[Q4]} onAnswer={(id, ok) => recordEvidence('earth.safe', ok, `earth.${id}`)} /> : lc(4)}
      <Banner />
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const o = (n: number) => screenOpen(n);
  const advanced = (
    <>
      <p class="k-note" role="note"><b><Rx t={S.banner} /></b></p>
      {o(1) && <><p><Rx t={S.adv.ner} /> <SourceChip c={EA.ner} /> <SourceChip c={EA.nerGame} /> <SourceChip c={EA.sc} /></p>
        <a class="btn ghost" href="#/lab/sc?s=2"><Rx t={S.adv.scLink} /></a>
        <p><Rx t={S.adv.split} /> <SourceChip c={EA.share} /></p></>}
      {o(2) && <><h3><Rx t={S.adv.stdT} /></h3><Standards />
        <p><Rx t={S.adv.soil} /> <SourceChip c={EA.hemi} /> <SourceChip c={EA.mat} /></p>
        <p><Rx t={S.adv.lv50} /></p></>}
      {o(3) && <><p><Rx t={S.adv.dwight} /> <SourceChip c={EA.table1} /> <SourceChip c={EA.dwight} /></p>
        <p><Rx t={S.adv.ksa} /> <SourceChip c={EA.lrm} /> <SourceChip c={EA.spacing} /> <SourceChip c={EA.soil} /></p></>}
      {o(4) && <><p><Rx t={S.adv.paths} /> <SourceChip c={EA.neutral} /></p>
        <p><Rx t={S.adv.temp} /> <SourceChip c={EA.osha} /> <SourceChip c={EA.codeSafety} /></p></>}
      {!(o(1) && o(2) && o(3) && o(4)) && <p class="k-note" data-test="adv-later"><Rx t={S.adv.later} /></p>}
      <p class="k-note"><SourceChip c={EA.objectives} /> <SourceChip c={EA.limits} /></p>
    </>
  );
  const inGrid = (
    <>
      <p><Rx t={S.grid.g1} /> <SourceChip c={EA.nerGame} /></p>
      <p><Rx t={S.grid.g2} /></p>
      <p><Rx t={S.grid.g3} /></p>
      <a class="btn ghost" href="#/lab/sc?s=2"><Rx t={S.grid.sc} /></a>
      <a class="btn ghost" href="#/lab/cable?s=3"><Rx t={S.grid.cable} /></a>
      <a class="btn ghost" href="#/lab/idmt"><Rx t={S.grid.idmt} /></a>
      <a class="btn ghost" href="#/field/isolate"><Rx t={S.fieldL} /></a>
      <a class="btn ghost" href="#/play?v=1&s=28&d=normal"><Rx t={S.grid.open} /></a>
    </>
  );
  return <LabShell title={tx(S.title)} fromGame={false} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
