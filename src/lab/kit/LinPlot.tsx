import type { ComponentChildren } from 'preact';
import { num } from './format';
import { svgText, bidi } from './teach';
import type { Series, Marker, Dot } from './LogLog';

/** Linear-axis plot in SVG (e.g. fault current vs distance). Same conventions as LogLog: LTR, never mirrored. */
const W = 360, H = 230, L = 40, R = 10, T = 10, B = 34;
export function LinPlot({ x, y, series, markers = [], dots = [], xLabel, yLabel, title, desc, xStep, yStep, children }: {
  x: [number, number]; y: [number, number]; series: Series[]; markers?: Marker[]; dots?: Dot[]; xLabel: string; yLabel: string; title: string; desc: string;
  xStep: number; yStep: number; children?: ComponentChildren;
}) {
  const px = (v: number) => L + ((v - x[0]) / (x[1] - x[0])) * (W - L - R);
  const py = (v: number) => T + (1 - (Math.min(Math.max(v, y[0]), y[1]) - y[0]) / (y[1] - y[0])) * (H - T - B);
  const ticks = (a: number, b: number, s: number) => { const o: number[] = []; for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) o.push(Math.round(v * 1e6) / 1e6 + 0) /* +0 turns −0 into 0 */; return o; };
  const d = (pts: [number, number][]) => pts.filter(([a, b]) => Number.isFinite(b) && a >= x[0] && a <= x[1]).map(([a, b], i) => `${i ? 'L' : 'M'}${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join('');
  return (
    <figure class="k-plot" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. ${desc}`}>
        {ticks(x[0], x[1], xStep).map((v) => <g key={`x${v}`}><line class="grid" x1={px(v)} x2={px(v)} y1={T} y2={H - B} /><text class="tick" x={px(v)} y={H - B + 13} text-anchor="middle">{num(v, 1)}</text></g>)}
        {ticks(y[0], y[1], yStep).map((v) => <g key={`y${v}`}><line class="grid" x1={L} x2={W - R} y1={py(v)} y2={py(v)} /><text class="tick" x={L - 4} y={py(v) + 3} text-anchor="end">{num(v, 1)}</text></g>)}
        <text class="axis" x={(L + W - R) / 2} y={H - 4} text-anchor="middle">{svgText(xLabel)}</text>
        <text class="axis" x={10} y={(T + H - B) / 2} text-anchor="middle" transform={`rotate(-90 10 ${(T + H - B) / 2})`}>{svgText(yLabel)}</text>
        {markers.map((m, i) => <g key={`m${i}`} class={`marker ${m.cls}`}><line x1={px(m.x)} x2={px(m.x)} y1={T} y2={H - B} /><text x={px(m.x) > W - 90 ? px(m.x) - 3 : px(m.x) + 3} text-anchor={px(m.x) > W - 90 ? 'end' : 'start'} y={T + 10 + 11 * i}>{svgText(m.label)}</text></g>)}
        {series.map((s) => <path key={s.id} class={`trace ${s.cls}`} d={d(s.pts)} stroke-dasharray={s.dash ? '5 4' : undefined} />)}
        {dots.map((p, i) => Number.isFinite(p.y) && <circle key={`d${i}`} class={`dot ${p.cls}`} cx={px(p.x)} cy={py(p.y)} r={4} />)}
      </svg>
      <figcaption class="k-legend">{series.map((s) => <span key={s.id} class={`lg ${s.cls}${s.dash ? ' dash' : ''}`}><i aria-hidden="true" />{bidi(s.label)}</span>)}{children}</figcaption>
    </figure>
  );
}
