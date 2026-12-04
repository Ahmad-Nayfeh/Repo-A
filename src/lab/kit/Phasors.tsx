import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';
import type { C } from '../../engine/math/complex';

/**
 * Phasor diagram in SVG: counter-clockwise, 0° to the right, LTR in both languages (never mirrored, 3ph.md §8).
 * Each arrow starts at the origin, or at `from` (used to draw the neutral current as the closing side of a polygon).
 */
/** `mid`: label beside the arrow's middle (for a closing side whose tip meets another arrow's tip, review T-I4). */
export interface Arrow { z: C; cls: string; label: string; from?: C; dash?: boolean; labelAt?: 'tip' | 'mid' }
const S = 260, R = 112, O = S / 2;
/** Label 10 px to the side of the segment's middle (screen coordinates). An arrow too short to draw gets no label. */
function midLabel(x1: number, y1: number, x2: number, y2: number, label: string) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const x = (x1 + x2) / 2 + 10 * nx, y = (y1 + y2) / 2 + 10 * ny + 4;
  return <text x={x} y={y} text-anchor="middle">{label}</text>;
}
export function Phasors({ items, max, title, desc, children }: { items: Arrow[]; max: number; title: string; desc: string; children?: ComponentChildren }) {
  const uid = useId();
  const k = R / Math.max(max, 1e-9);
  const X = (z: C) => O + z.re * k, Y = (z: C) => O - z.im * k;
  return (
    <figure class="k-plot k-phasor" dir="ltr">
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`${title}. ${desc}`}>
        <defs>{['c1', 'c2', 'c3', 'c4'].map((c) => <marker key={c} id={`${uid}-${c}`} class={`ah ${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" /></marker>)}</defs>
        <circle class="grid" cx={O} cy={O} r={R} fill="none" />
        <line class="grid" x1={O - R - 6} x2={O + R + 6} y1={O} y2={O} /><line class="grid" x1={O} x2={O} y1={O - R - 6} y2={O + R + 6} />
        {items.map((a, i) => {
          const f = a.from ?? { re: 0, im: 0 };
          const t = { re: f.re + a.z.re, im: f.im + a.z.im };
          const long = Math.hypot(a.z.re, a.z.im) * k > 3;
          return (
            <g key={i} class={`phasor ${a.cls}`}>
              {long && <line x1={X(f)} y1={Y(f)} x2={X(t)} y2={Y(t)} stroke-dasharray={a.dash ? '4 3' : undefined} marker-end={`url(#${uid}-${a.cls})`} />}
              {long && (a.labelAt === 'mid' ? midLabel(X(f), Y(f), X(t), Y(t), a.label)
                : <text x={X(t) + (t.re >= f.re ? 4 : -4)} y={Y(t) + (t.im >= f.im ? -4 : 12)} text-anchor={t.re >= f.re ? 'start' : 'end'}>{a.label}</text>)}
            </g>
          );
        })}
      </svg>
      <figcaption class="k-legend">{children}</figcaption>
    </figure>
  );
}
