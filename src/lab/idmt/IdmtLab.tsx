import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';

import { CURVES, elementTime, type ElementSetting } from '../../engine/protection';
import { marginSweep } from '../../engine/coordination';
import type { CurveId } from '../../engine/model';
import { PR } from '../../data/constants';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LogLog, logspace } from '../kit/LogLog';
import { Formula } from '../kit/Formula';
import { SourceChip, Challenge, Quiz, tx, type Text } from '../kit/teach';
import { num } from '../kit/format';
import F from './idmt.texmap';
import { S, QUIZ } from './strings';

/**
 * IDMT and grading lab (PLAN §7 lab 1, docs/labs/idmt.md). Engine: protection.ts (IEC 60255-151 curves), coordination.ts
 * (margin sweep, engineer review E9). Two relays in series on one radial feeder: the downstream (closer to the fault)
 * must trip first, the upstream one at least one CTI later at every current up to the maximum through-fault.
 */
type Curve = Extract<CurveId, 'IEC_SI' | 'IEC_VI' | 'IEC_EI'>;
const CB_S = 0.05; // breaker opening time used for the margin (s): illustrative, shown in the formula

export default function IdmtLab({ go, payload }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  const [iF, setIF] = useState(3000);
  const [down, setDown] = useState<{ curve: Curve; pickupA: number; tms: number }>({ curve: 'IEC_SI', pickupA: 300, tms: 0.1 });
  const [up, setUp] = useState<{ curve: Curve; pickupA: number; tms: number }>({ curve: 'IEC_SI', pickupA: 600, tms: 0.2 });
  const iMax = 8000;
  const d: ElementSetting = down, u: ElementSetting = up;
  const sweep = useMemo(() => marginSweep(d, u, iMax, { ctiS: PR.cti.value, breakerS: CB_S }), [down, up]);
  const tD = elementTime(d, iF), tU = elementTime(u, iF);
  const xs = logspace(100, 20000, 160);
  const curve = (s: ElementSetting): [number, number][] => xs.map((x) => [x, elementTime(s, x)]);
  const fmtT = (x: number) => (Number.isFinite(x) ? `${num(x, 2)} s` : tx(S.noTrip));
  const margin = tU - (tD + CB_S);
  const curveOpts = (['IEC_SI', 'IEC_VI', 'IEC_EI'] as Curve[]).map((c) => ({ id: c, label: tx(S.curve[c]) }));

  const relayCard = (who: 'down' | 'up', s: typeof down, set: (v: typeof down) => void) => (
    <fieldset class="card pad k-relay">
      <legend>{tx(who === 'down' ? S.down : S.up)}</legend>
      <span class="k-lbl">{tx(S.curveL)}</span>
      <Choices name={`${who}-curve`} value={s.curve} options={curveOpts} onChange={(c) => set({ ...s, curve: c as Curve })} />
      <Slider label={tx(S.pickup)} value={s.pickupA} min={50} max={2000} step={10} unit="A" frac={0} log onChange={(v) => set({ ...s, pickupA: v })} test={`${who}-is`} />
      <Slider label="TMS" value={s.tms} min={0.025} max={1.2} step={0.025} unit="" frac={3} onChange={(v) => set({ ...s, tms: v })} test={`${who}-tms`} />
    </fieldset>
  );

  const plot = (
    <LogLog x={[100, 20000]} y={[0.01, 100]} xLabel={tx(S.xAxis)} yLabel={tx(S.yAxis)} title={tx(S.plotT)}
      desc={`${tx(S.down)} ${fmtT(tD)}, ${tx(S.up)} ${fmtT(tU)}, ${num(iF, 0)} A`}
      series={[{ id: 'd', pts: curve(d), cls: 'c1', label: tx(S.down) }, { id: 'u', pts: curve(u), cls: 'c2', label: tx(S.up) }]}
      markers={[{ x: iF, cls: 'c3', label: `${num(iF, 0)} A` }, { x: sweep.worst.iA, cls: 'c4', label: tx(S.worstAt) }]}
      dots={[{ x: iF, y: tD, cls: 'c1' }, { x: iF, y: tU, cls: 'c2' }]} />
  );

  const verdict = (
    <div class={`k-fb ${sweep.ok ? 'ok' : 'no'}`} role="status" data-test="verdict">
      <b>{sweep.ok ? tx(S.okAll) : tx(S.failAt)}</b>
      <p>{tx(S.worst)} <bdi class="k-ltr">{num(sweep.worst.iA, 0)} A</bdi>: <bdi class="k-ltr">Δt = {num(sweep.worst.margin, 2)} s</bdi> — {tx(S.need)} <bdi class="k-ltr">≥ {num(PR.cti.value, 2)} s</bdi> <SourceChip c={PR.cti} /></p>
    </div>
  );

  const tryStep = (
    <>
      <p>{tx(S.tryIntro)}</p>
      {plot}
      <Slider label={tx(S.fault)} value={iF} min={200} max={iMax} step={50} unit="A" frac={0} log onChange={setIF} test="fault" />
      <dl class="k-readout">
        <div><dt>{tx(S.down)}</dt><dd dir="ltr">{fmtT(tD)}</dd></div>
        <div><dt>{tx(S.up)}</dt><dd dir="ltr">{fmtT(tU)}</dd></div>
        <div><dt>Δt</dt><dd dir="ltr">{Number.isFinite(margin) ? `${num(margin, 2)} s` : '—'}</dd></div>
      </dl>
      <div class="k-two">{relayCard('down', down, setDown)}{relayCard('up', up, setUp)}</div>
      {verdict}
    </>
  );

  const k = CURVES[down.curve];
  const understand = (
    <>
      <p>{tx(S.u1)}</p>
      <Formula mathml={F.law!} label={tx(S.lawL)} />
      <p>{tx(S.u2)}</p>
      <Formula mathml={F.live!} label={tx(S.liveL)} slots={{ 'slot-tms': num(down.tms, 3), 'slot-k': num(k.k, 2), 'slot-i': num(iF, 0), 'slot-is': num(down.pickupA, 0), 'slot-a': num(k.alpha, 2), 'slot-t': Number.isFinite(tD) ? num(tD, 3) : '∞' }} />
      <p>{tx(S.u3)} <SourceChip c={PR.mCap} /></p>
      <p>{tx(S.u4)}</p>
      <Formula mathml={F.margin!} label={tx(S.marginL)} />
      <p>{tx(S.u5)}</p>
    </>
  );

  const chal = { tms: 0.15, is: 400, i: 4000 };
  const chalT = elementTime({ curve: 'IEC_SI', pickupA: chal.is, tms: chal.tms }, chal.i);
  const check = (
    <>
      <Challenge prompt={<p>{tx(S.chal)}</p>} answer={chalT} unit="s" tol={0.02} hint={S.chalHint}
        solution={<p dir="ltr">t = 0.15 · 0.14 / ((4000/400)^0.02 − 1) = 0.15 · 0.14 / {num(Math.pow(10, 0.02) - 1, 4)} = {num(chalT, 3)} s</p>} />
      <Quiz items={QUIZ} />
    </>
  );

  return (
    <LabShell title={tx(S.title)} fromGame={!!payload} step={step} onStep={setStep} go={go}
      steps={{ try: tryStep, understand, check }}
      advanced={<><p>{tx(S.adv1)}</p><p>{tx(S.adv2)}</p></>}
      inGrid={<p>{tx(S.grid1)}</p>} />
  );
}

export type { Text };
