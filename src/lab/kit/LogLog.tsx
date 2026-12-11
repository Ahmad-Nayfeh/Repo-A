import type { ComponentChildren } from 'preact';
import { sig } from './format';
import { svgText, bidi } from './teach';
import { useBoxWidth, plotH, labelW } from './size';

/**
 * Log-log time–current plot (TCC) in SVG (research/26 §B2: SVG holds 60 fps at 4× throttle). Never mirrored in RTL.
 * One <path> per series; bands (shaded current ranges), markers (vertical current lines), boxes (gate rectangles).
 */
export interface Series { id: string; pts: [number, number][]; cls: string; label: string; dash?: boolean }
export interface Band { x0: number; x1: number; cls: string; label?: string }
export interface Marker { x: number; cls: string; label: string }
export interface Box { x0: number; x1: number; y0: number; y1: number; cls: string; label?: string }
export interface Dot { x: number; y: number; cls: string; label?: string }

const L = 48, R = 12, T = 12, B = 40;

export function LogLog({ x, y, series, bands = [], markers = [], boxes = [], dots = [], xLabel, yLabel, title, desc, children }: {
  x: [number, number]; y: [number, number]; series: Series[]; bands?: Band[]; markers?: Marker[]; boxes?: Box[]; dots?: Dot[];
  xLabel: string; yLabel: string; title: string; desc: string; children?: ComponentChildren;
}) {
  const [box, W] = useBoxWidth<HTMLElement>(360);
  const H = plotH(W, 260 / 360, 340);
  const lx0 = Math.log10(x[0]), lx1 = Math.log10(x[1]), ly0 = Math.log10(y[0]), ly1 = Math.log10(y[1]);
  const px = (v: number) => L + ((Math.log10(v) - lx0) / (lx1 - lx0)) * (W - L - R);
  const py = (v: number) => T + (1 - (Math.log10(v) - ly0) / (ly1 - ly0)) * (H - T - B);
  const inY = (v: number) => Number.isFinite(v) && v > 0;
  const path = (pts: [number, number][]) => {
    let d = '', pen = false;
    for (const [a, b] of pts) {
      if (!inY(b) || a < x[0] || a > x[1]) { pen = false; continue; }
      const yy = Math.min(Math.max(py(Math.min(Math.max(b, y[0]), y[1])), T), H - B);
      d += `${pen ? 'L' : 'M'}${px(a).toFixed(1)} ${yy.toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  const decTicks = (a: number, b: number) => {
    const out: { v: number; major: boolean }[] = [];
    for (let e = Math.floor(a); e <= Math.ceil(b); e++) for (const m of [1, 2, 5]) {
      const v = m * Math.pow(10, e);
      if (Math.log10(v) >= a - 1e-9 && Math.log10(v) <= b + 1e-9) out.push({ v, major: m === 1 });
    }
    return out;
  };
  const xt = decTicks(lx0, lx1), yt = decTicks(ly0, ly1);
  return (
    <figure class="k-plot k-fluid" dir="ltr" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${title}. ${desc}`} preserveAspectRatio="xMidYMid meet">
        {bands.map((b, i) => <rect key={`b${i}`} class={`band ${b.cls}`} x={px(Math.max(b.x0, x[0]))} y={T} width={Math.max(0, px(Math.min(b.x1, x[1])) - px(Math.max(b.x0, x[0])))} height={H - T - B} />)}
        {xt.map((k) => <line key={`gx${k.v}`} class={k.major ? 'grid major' : 'grid'} x1={px(k.v)} x2={px(k.v)} y1={T} y2={H - B} />)}
        {yt.map((k) => <line key={`gy${k.v}`} class={k.major ? 'grid major' : 'grid'} x1={L} x2={W - R} y1={py(k.v)} y2={py(k.v)} />)}
        {xt.filter((k) => k.major || xt.length < 8).map((k) => <text key={`tx${k.v}`} class="tick" x={px(k.v)} y={H - B + 15} text-anchor="middle">{sig(k.v, 2)}</text>)}
        {yt.filter((k) => k.major || yt.length < 8).map((k) => <text key={`ty${k.v}`} class="tick" x={L - 6} y={py(k.v) + 4} text-anchor="end">{sig(k.v, 2)}</text>)}
        <text class="axis" x={(L + W - R) / 2} y={H - 6} text-anchor="middle">{svgText(xLabel)}</text>
        <text class="axis" x={12} y={(T + H - B) / 2} text-anchor="middle" transform={`rotate(-90 12 ${(T + H - B) / 2})`}>{svgText(yLabel)}</text>
        {boxes.map((b, i) => <rect key={`x${i}`} class={`box ${b.cls}`} x={px(b.x0)} y={py(b.y1)} width={px(b.x1) - px(b.x0)} height={py(b.y0) - py(b.y1)} />)}
        <Markers markers={markers} px={px} W={W} T={T} bottom={H - B} />
        {series.map((s) => <path key={s.id} class={`trace ${s.cls}`} d={path(s.pts)} stroke-dasharray={s.dash ? '5 4' : undefined} />)}
        {dots.map((d, i) => inY(d.y) && <circle key={`d${i}`} class={`dot ${d.cls}`} cx={px(d.x)} cy={py(Math.min(Math.max(d.y, y[0]), y[1]))} r={4} />)}
      </svg>
      <figcaption class="k-legend">
        {series.map((s) => <span key={s.id} class={`lg ${s.cls}${s.dash ? ' dash' : ''}`}><i aria-hidden="true" />{bidi(s.label)}</span>)}
        {children}
      </figcaption>
    </figure>
  );
}

/**
 * Vertical marker lines with their labels as small chips (review design-r1 I1: a stroked label over grid lines looked
 * smeared). Labels stack one row per marker, flip to the left near the right edge, and never take the line's stroke.
 */
export function Markers({ markers, px, W, T, bottom }: { markers: Marker[]; px: (v: number) => number; W: number; T: number; bottom: number }) {
  return (
    <>
      {markers.map((m, i) => {
        const x = px(m.x), label = svgText(m.label), w = labelW(label), left = x + w + 6 > W;
        const y = T + 4 + 17 * i;
        return (
          <g key={`m${i}`} class={`marker ${m.cls}`}>
            <line x1={x} x2={x} y1={T} y2={bottom} />
            <rect class="chip" x={left ? x - 3 - w : x + 3} y={y} width={w} height={15} rx={4} />
            <text x={left ? x - 3 - w / 2 : x + 3 + w / 2} y={y + 11} text-anchor="middle">{label}</text>
          </g>
        );
      })}
    </>
  );
}

/** Log-spaced sample points for drawing a curve. */
export function logspace(a: number, b: number, n: number): number[] {
  const la = Math.log10(a), lb = Math.log10(b);
  return Array.from({ length: n }, (_, i) => Math.pow(10, la + ((lb - la) * i) / (n - 1)));
}
