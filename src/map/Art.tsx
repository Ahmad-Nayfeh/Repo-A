import type { JSX } from 'preact';
import type { PlaceId } from './places';

/**
 * The illustrated district (D-056): an isometric night scene drawn as inline SVG, no image files. Places sit on a
 * winding street; energised cables run from the grid station through every place. The SVG is decorative
 * (aria-hidden): the links are HTML (pins over the map for pointers, and the list for keyboard and screen readers).
 *
 * Coordinates: grid (gx, gy, z) → screen x = ox + (gx − gy)·0.866·u, y = oy + (gx + gy)·0.5·u − z·u.
 * Slots are given as [across, down] = [gx − gy, gx + gy].
 */
export type Layout = 'tall' | 'wide';
type V = [number, number];

interface Frame { w: number; h: number; u: number; ox: number; oy: number }

/**
 * Composition (review design-r1 C4/C5): the places sit on a block grid that snakes row by row, so the art keeps one
 * proportion whatever the screen: landscape (about 3:2) from 600 px up — three blocks a row — and portrait (about 4:5)
 * on phones — two blocks a row, the rows offset so a pin never stands in front of the building behind it.
 */
const GEO: Record<Layout, { cols: (n: number) => number; A: number; B: number; jog: number }> = {
  wide: { cols: (n) => (n <= 4 ? n : 3), A: 10.4, B: 10.4, jog: 1.2 },
  tall: { cols: (n) => (n <= 1 ? 1 : 2), A: 8.6, B: 6.6, jog: 1.5 },
};

/** Slot of the i-th visible place (of n), in [across, down]. */
export function slot(layout: Layout, i: number, n: number): V {
  const g = GEO[layout], cols = g.cols(n), r = Math.floor(i / cols), k = i % cols;
  const c = r % 2 ? cols - 1 - k : k; // the street snakes: left to right, then back
  return [(c - (cols - 1) / 2) * g.A + (r % 2 ? g.jog : -g.jog), r * g.B + (layout === 'wide' ? (c % 2) * 1.6 : 0)];
}
/** The grid station: up and to the start of the first row. */
function src(layout: Layout, n: number): V {
  const [a, b] = slot(layout, 0, n);
  return layout === 'tall' ? [a + 4.8, b - 4.8] : [a - 5.2, b - 5.2];
}
/** Pin anchor above a place, in u (the tallest building plus a gap). */
const PIN_UP: Record<Layout, number> = { wide: 2.5, tall: 2.25 };
/** Margins in u around the places: building half-width and pin, roof and pin, front of the plot. */
const PAD: Record<Layout, { x: number; top: number; bot: number }> = { wide: { x: 4.6, top: 5.4, bot: 3.2 }, tall: { x: 3.3, top: 4.4, bot: 2.4 } };
/** Plot half-size in grid units. */
export const PLOT: Record<Layout, number> = { wide: 2.2, tall: 1.75 };

/** The frame fits the grid station and the places with a safe area for pins, centred on the art (C5). */
export function frame(layout: Layout, n: number): Frame {
  const u = layout === 'tall' ? 27 : 34;
  const ab = [src(layout, n), ...Array.from({ length: n }, (_, i) => slot(layout, i, n))];
  const xs = ab.map(([a]) => a * 0.866 * u), ys = ab.map(([, b]) => b * 0.5 * u);
  const pad = PAD[layout];
  const half = Math.max(-Math.min(...xs), Math.max(...xs)) + pad.x * u; // symmetric: the art is centred in its frame
  const top = Math.min(...ys) - pad.top * u, bot = Math.max(...ys) + pad.bot * u;
  return { w: Math.round(2 * half), h: Math.round(bot - top), u, ox: half, oy: -top };
}

/** Background houses in [across, down]: beside the places' plots, inside the frame. */
function houses(layout: Layout, n: number): V[] {
  const out: V[] = [];
  const g = GEO[layout];
  for (let i = 0; i < n; i++) {
    const [a, b] = slot(layout, i, n);
    if (layout === 'tall') out.push([a + (a > 0 ? 4.2 : -4.2), b + 2.2], [a + (a > 0 ? -1.2 : 1.2), b - 3.6]);
    else out.push([a + g.A / 2, b + 3.4], [a - g.A / 2 + 0.6, b - 3.2], [a + 3.8, b - 3.8]);
  }
  return out;
}

const toGrid = ([a, b]: V): V => [(a + b) / 2, (b - a) / 2];

/** Hex colour shade: k > 0 lightens towards white, k < 0 darkens towards black. */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)));
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

const TINT: Record<string, string> = {
  control: '#3d4a7c', lab: '#2c5d68', yard: '#6b5f4c', auto: '#4b4275', codex: '#35577a', station: '#3b4656',
};

export function Scene({ layout, places, hl, next }: { layout: Layout; places: PlaceId[]; hl: PlaceId | null; next: PlaceId | null }) {
  const n = places.length;
  const F = frame(layout, n);
  const P = (gx: number, gy: number, z = 0): V => [F.ox + (gx - gy) * 0.866 * F.u, F.oy + (gx + gy) * 0.5 * F.u - z * F.u];
  const pts = (...v: V[]) => v.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const poly = (fill: string, ...v: V[]) => <polygon points={pts(...v)} fill={fill} />;
  type Item = { d: number; el: JSX.Element };
  const items: Item[] = [];
  const add = (d: number, el: JSX.Element) => items.push({ d, el });

  /** box centred at (cx, cy): visible faces are the top, the +gx face (right) and the +gy face (left) */
  const box = (cx: number, cy: number, w: number, d: number, h: number, tint: string, z0 = 0, key = '') => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    return (
      <g key={key}>
        {poly(shade(tint, -0.15), P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, h), P(x0, y1, h))}
        {poly(shade(tint, -0.45), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, h), P(x1, y0, h))}
        {poly(shade(tint, 0.18), P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h))}
        <polyline points={pts(P(x0, y1, h), P(x1, y1, h), P(x1, y0, h))} fill="none" stroke={shade(tint, 0.45)} stroke-width=".8" />
      </g>
    );
  };
  /** windows on the +gy (left) face and the +gx (right) face of a box */
  const windows = (cx: number, cy: number, w: number, d: number, z0: number, rows: number, colsL: number, colsR: number, lit: string, seed: number, off = '#1a2232') => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    const out: JSX.Element[] = [];
    const on = (k: number) => ((k * 7 + seed * 13) % 10) < 7;
    for (let r = 0; r < rows; r++) {
      const za = z0 + 0.28 + r * 0.55, zb = za + 0.3;
      for (let c = 0; c < colsL; c++) {
        const g = w / colsL, a = x0 + c * g + g * 0.22, b = a + g * 0.56;
        out.push(<polygon key={`l${r}${c}`} class={on(r * 5 + c) ? 'lit' : undefined} points={pts(P(a, y1, za), P(b, y1, za), P(b, y1, zb), P(a, y1, zb))} fill={on(r * 5 + c) ? lit : off} />);
      }
      for (let c = 0; c < colsR; c++) {
        const g = d / colsR, a = y0 + c * g + g * 0.22, b = a + g * 0.56;
        out.push(<polygon key={`r${r}${c}`} points={pts(P(x1, a, za), P(x1, b, za), P(x1, b, zb), P(x1, a, zb))} fill={on(r * 3 + c + 4) ? shade(lit, -0.25) : off} />);
      }
    }
    return <g>{out}</g>;
  };
  const cyl = (gx: number, gy: number, r: number, h: number, fill: string, z0 = 0) => {
    const [x, yb] = P(gx, gy, z0), yt = yb - (h - 0) * F.u, rx = r * F.u * 1.2247, ry = r * F.u * 0.7071;
    return (
      <g>
        <path d={`M${x - rx},${yb} L${x - rx},${yt} A${rx},${ry} 0 0 1 ${x + rx},${yt} L${x + rx},${yb} A${rx},${ry} 0 0 1 ${x - rx},${yb}Z`} fill={shade(fill, -0.3)} />
        <ellipse cx={x} cy={yt} rx={rx} ry={ry} fill={shade(fill, 0.2)} />
      </g>
    );
  };
  /** the plot a place stands on: a low slab with a lit kerb */
  const plot = (cx: number, cy: number, s: number, on: boolean) => {
    const x0 = cx - s, x1 = cx + s, y0 = cy - s, y1 = cy + s, z = 0.12;
    return (
      <g>
        {poly('#0d141f', P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, z), P(x0, y1, z))}
        {poly('#090e16', P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, z), P(x1, y0, z))}
        {poly('#141d2b', P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z))}
        <polygon class={`kerb${on ? ' on' : ''}`} points={pts(P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z))} fill="none" />
      </g>
    );
  };
  const lamp = (gx: number, gy: number) => {
    const [x, y] = P(gx, gy, 0), top = y - 1.1 * F.u;
    return (
      <g>
        <ellipse cx={x} cy={y} rx={F.u * 0.9} ry={F.u * 0.5} fill="url(#mp-pool)" />
        <line x1={x} y1={y} x2={x} y2={top} stroke="#4a5669" stroke-width="1.4" />
        <circle cx={x} cy={top} r="5" fill="url(#mp-halo)" />
        <circle cx={x} cy={top} r="1.8" fill="#ffd27a" />
      </g>
    );
  };
  const palm = (gx: number, gy: number, s = 1) => {
    const [x, y] = P(gx, gy, 0), top = y - 1.5 * F.u * s, r = F.u * 0.55 * s;
    const fr = [-150, -110, -70, -30, 10, 200].map((a) => {
      const t = (a * Math.PI) / 180, ex = x + Math.cos(t) * r, ey = top + Math.sin(t) * r * 0.6 + r * 0.35;
      return <path key={a} d={`M${x},${top} Q${(x + ex) / 2},${top - r * 0.35} ${ex.toFixed(1)},${ey.toFixed(1)}`} stroke="#3f8068" stroke-width={2.2 * s} fill="none" stroke-linecap="round" />;
    });
    return (
      <g>
        <ellipse cx={x} cy={y} rx={F.u * 0.35} ry={F.u * 0.18} fill="#05080d" opacity=".6" />
        <path d={`M${x},${y} Q${x + 3 * s},${(y + top) / 2} ${x},${top}`} stroke="#7a6347" stroke-width={2.4 * s} fill="none" />
        {fr}
      </g>
    );
  };

  const art = (id: string, cx: number, cy: number): JSX.Element => {
    const tint = TINT[id] ?? '#3b4656';
    switch (id) {
      case 'control': {
        const [mx, my] = P(cx + 0.3, cy - 0.3, 2.35);
        return (
          <g>
            {box(cx, cy, 3.2, 2.6, 1.7, tint)}
            {windows(cx, cy, 3.2, 2.6, 0, 1, 5, 4, '#7fd6ff', 1)}
            {windows(cx, cy, 3.2, 2.6, 0.55, 2, 5, 4, '#ffd27a', 3)}
            {box(cx + 0.3, cy - 0.3, 1.6, 1.3, 2.35, shade(tint, -0.1), 1.7)}
            <line x1={mx} y1={my} x2={mx} y2={my - 1.5 * F.u} stroke="#8a97ab" stroke-width="1.6" />
            <line x1={mx - 6} y1={my - 0.9 * F.u} x2={mx + 6} y2={my - 0.9 * F.u} stroke="#8a97ab" stroke-width="1.2" />
            <line x1={mx - 4} y1={my - 1.2 * F.u} x2={mx + 4} y2={my - 1.2 * F.u} stroke="#8a97ab" stroke-width="1.2" />
            <circle cx={mx} cy={my - 1.5 * F.u} r="2.6" fill="#f4b740" class="beacon" />
          </g>
        );
      }
      case 'lab': {
        const roof: JSX.Element[] = [];
        for (let i = 0; i < 3; i++) {
          const a = cx - 1.6 + i * 1.07, b = a + 1.07, y0 = cy - 1.2, y1 = cy + 1.2, h = 1.2;
          roof.push(<g key={i}>
            {poly(shade(tint, -0.4), P(b, y0, h), P(b, y1, h), P(b, y1, h + 0.55), P(b, y0, h + 0.55))}
            {poly('#5cc7e6', P(a, y0, h), P(b, y0, h + 0.55), P(b, y1, h + 0.55), P(a, y1, h))}
            {poly(shade(tint, -0.2), P(a, y1, h), P(b, y1, h), P(b, y1, h + 0.55))}
          </g>);
        }
        return (
          <g>
            {box(cx, cy, 3.2, 2.4, 1.2, tint)}
            {windows(cx, cy, 3.2, 2.4, 0, 2, 6, 4, '#ffd27a', 2)}
            <g opacity=".9">{roof}</g>
            {cyl(cx + 2.1, cy - 0.7, 0.45, 1.5, '#5b6f86')}
            {cyl(cx + 2.1, cy + 0.4, 0.45, 1.1, '#5b6f86')}
          </g>
        );
      }
      case 'yard': {
        const tx = (gx: number, gy: number, k: number) => (
          <g key={k}>
            {box(gx, gy, 0.95, 0.75, 0.8, '#6f7787')}
            {[0.2, 0.4, 0.6, 0.8].map((f) => { const a = P(gx - 0.475 + f * 0.95, gy + 0.375, 0.1), b = P(gx - 0.475 + f * 0.95, gy + 0.375, 0.7); return <line key={f} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#3a4250" stroke-width="1.6" />; })}
            {[-0.25, 0, 0.25].map((o) => <g key={o}>{cyl(gx + o, gy - 0.1, 0.07, 1.15, '#c9b48d', 0.8)}</g>)}
          </g>
        );
        const fence: JSX.Element[] = [];
        const s = 1.75, c = [P(cx - s, cy - s), P(cx + s, cy - s), P(cx + s, cy + s), P(cx - s, cy + s)];
        for (let i = 0; i < 4; i++) {
          const a = c[i]!, b = c[(i + 1) % 4]!;
          fence.push(<line key={i} x1={a[0]} y1={a[1] - 0.45 * F.u} x2={b[0]} y2={b[1] - 0.45 * F.u} stroke="#8a97ab" stroke-width="1" opacity=".55" />);
        }
        return (
          <g>
            {poly('#1a2230', ...c)}
            {box(cx - 0.9, cy - 0.9, 1.3, 1, 0.9, tint)}
            {windows(cx - 0.9, cy - 0.9, 1.3, 1, 0, 1, 2, 1, '#ffd27a', 4)}
            {tx(cx + 0.5, cy - 0.6, 1)}
            {tx(cx - 0.6, cy + 0.6, 2)}
            {tx(cx + 0.7, cy + 0.8, 3)}
            {fence}
          </g>
        );
      }
      case 'auto': {
        const [dx, dy] = P(cx - 0.4, cy - 0.4, 3.3);
        return (
          <g>
            {box(cx, cy, 2.6, 2.4, 1.3, tint)}
            {windows(cx, cy, 2.6, 2.4, 0, 2, 4, 4, '#7fd6ff', 5)}
            {box(cx - 0.4, cy - 0.4, 0.9, 0.9, 3.1, shade(tint, 0.05), 1.3)}
            {windows(cx - 0.4, cy - 0.4, 0.9, 0.9, 1.3, 3, 1, 1, '#ffd27a', 6)}
            <ellipse cx={dx + 9} cy={dy - 8} rx="10" ry="6" transform={`rotate(-30 ${dx + 9} ${dy - 8})`} fill="#c8d2e0" />
            <line x1={dx + 9} y1={dy - 8} x2={dx + 15} y2={dy - 15} stroke="#c8d2e0" stroke-width="1.2" />
            <line x1={dx - 4} y1={dy} x2={dx - 4} y2={dy - 26} stroke="#8a97ab" stroke-width="1.4" />
          </g>
        );
      }
      case 'codex': {
        const x0 = cx - 1.6, x1 = cx + 1.6, y0 = cy - 1.1, y1 = cy + 1.1, h = 1.25, r = 0.7;
        const cols = [0, 1, 2, 3, 4, 5].map((i) => { const g = x0 + 0.25 + i * 0.54, a = P(g, y1 + 0.05, 0.05), b = P(g, y1 + 0.05, h - 0.12); return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#d9e2ee" stroke-width="3" stroke-linecap="round" opacity=".85" />; });
        return (
          <g>
            {box(cx, cy, 3.2, 2.2, h, tint)}
            {windows(cx, cy, 3.2, 2.2, 0, 1, 6, 3, '#ffd27a', 7)}
            {cols}
            {poly(shade(tint, 0.05), P(x0, y0, h), P(x1, y0, h), P(x1, cy, h + r), P(x0, cy, h + r))}
            {poly(shade(tint, -0.1), P(x0, cy, h + r), P(x1, cy, h + r), P(x1, y1, h), P(x0, y1, h))}
            {poly(shade(tint, -0.5), P(x1, y0, h), P(x1, y1, h), P(x1, cy, h + r))}
          </g>
        );
      }
      default:
        return <g>{box(cx, cy, 2.6, 2.2, 1.3, tint)}{windows(cx, cy, 2.6, 2.2, 0, 2, 4, 3, '#ffd27a', 8)}</g>;
    }
  };
  const station = (cx: number, cy: number) => (
    <g>
      {poly('#151d2a', P(cx - 1.5, cy - 1.5), P(cx + 1.5, cy - 1.5), P(cx + 1.5, cy + 1.5), P(cx - 1.5, cy + 1.5))}
      {box(cx - 0.3, cy - 0.3, 1.3, 1.1, 1.1, '#6f7787')}
      {[-0.6, -0.3, 0].map((o) => <g key={o}>{cyl(cx + o - 0.1, cy - 0.5, 0.08, 1.7, '#c9b48d', 1.1)}</g>)}
      {[[0.8, -0.9], [0.8, 0.9]].map(([a, b]) => { const p = P(cx + a!, cy + b!, 0), q = P(cx + a!, cy + b!, 2.2); return <line key={b} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#8a97ab" stroke-width="1.6" />; })}
      {(() => { const p = P(cx + 0.8, cy - 0.9, 2.1), q = P(cx + 0.8, cy + 0.9, 2.1); return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#8a97ab" stroke-width="1.4" />; })()}
    </g>
  );

  // positions
  const G = places.map((_, i) => toGrid(slot(layout, i, n)));
  const st: V = toGrid(src(layout, n));
  const chain = [st, ...G];
  // streets: L-shaped along the grid axes, from the grid station through every place in order
  const legs: V[][] = [];
  for (let i = 1; i < chain.length; i++) { const a = chain[i - 1]!, b = chain[i]!; legs.push([a, [b[0], a[1]], b]); }
  const road = (l: V[], k: number) => {
    const w = 0.55;
    const seg = (a: V, b: V, j: number) => {
      const horiz = a[1] === b[1];
      const [ax, ay] = a, [bx, by] = b;
      const q = horiz
        ? [P(Math.min(ax, bx) - w, ay - w), P(Math.max(ax, bx) + w, ay - w), P(Math.max(ax, bx) + w, ay + w), P(Math.min(ax, bx) - w, ay + w)]
        : [P(ax - w, Math.min(ay, by) - w), P(ax + w, Math.min(ay, by) - w), P(ax + w, Math.max(ay, by) + w), P(ax - w, Math.max(ay, by) + w)];
      return <polygon key={`${k}-${j}`} points={pts(...q)} fill="#111926" />;
    };
    return <g key={k}>{seg(l[0]!, l[1]!, 0)}{seg(l[1]!, l[2]!, 1)}</g>;
  };
  const cablePath = (l: V[], off: number) => l.map((p, j) => { const [x, y] = P(p[0] + off, p[1] + off); return `${j ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join(' ');
  const centre = (l: V[]) => l.map((p, j) => { const [x, y] = P(p[0], p[1]); return `${j ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join(' ');

  // decoration: lamps at the street corners, palms beside the plots
  legs.forEach((l, k) => { const c = l[1]!; add(c[0] + c[1] + 0.6, <g key={`lp${k}`}>{lamp(c[0] + 0.75, c[1] + 0.75)}</g>); });
  G.forEach(([gx, gy], i) => {
    add(gx + gy + 4, <g key={`pa${i}`}>{palm(gx + 2.3, gy + 1.9, 0.9)}</g>);
    add(gx + gy - 3, <g key={`pb${i}`}>{palm(gx - 1.9, gy - 2.4, 0.75)}</g>);
  });
  add(st[0] + st[1], <g key="st">{station(st[0], st[1])}</g>);
  // the rest of the district: low houses with a few lit windows, so the places sit in a living neighbourhood
  houses(layout, n).forEach(([a, b], k) => {
    const [gx, gy] = toGrid([a, b]);
    const [hx, hy] = P(gx, gy);
    if (hx < F.u || hx > F.w - F.u || hy < 2 * F.u || hy > F.h) return; // only houses that sit inside the frame
    add(gx + gy, <g key={`h${k}`} class="house">{box(gx, gy, 1.5, 1.3, 0.75 + (k % 3) * 0.25, k % 2 ? '#2a3344' : '#30394b')}{windows(gx, gy, 1.5, 1.3, 0, 1, 2, 2, '#e9b45a', k + 2, '#161d29')}</g>);
  });
  places.forEach((id, i) => {
    const [gx, gy] = G[i]!;
    add(gx + gy, (
      <g key={id} class={`bld${hl === id ? ' hl' : ''}${next === id ? ' nx' : ''}`} data-place={id}>
        {art(id, gx, gy)}
      </g>
    ));
  });
  items.sort((a, b) => a.d - b.d);

  // ground grid
  const gl: JSX.Element[] = [];
  const R = layout === 'tall' ? 34 : 30;
  for (let k = -R; k <= R; k += 2) {
    const a = P(k, -R), b = P(k, R), c = P(-R, k), d = P(R, k);
    gl.push(<line key={`a${k}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />, <line key={`b${k}`} x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} />);
  }
  return (
    <svg class="map-svg" viewBox={`0 0 ${F.w} ${F.h}`} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="mp-fade" cx="50%" cy="48%" r="75%"><stop offset="0" stop-color="#fff" /><stop offset=".8" stop-color="#fff" /><stop offset="1" stop-color="#000" /></radialGradient>
        <mask id="mp-vig"><rect width={F.w} height={F.h} fill="url(#mp-fade)" /></mask>
        <radialGradient id="mp-halo"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9" /><stop offset="1" stop-color="#ffd27a" stop-opacity="0" /></radialGradient>
        <radialGradient id="mp-pool"><stop offset="0" stop-color="#f4b740" stop-opacity=".22" /><stop offset="1" stop-color="#f4b740" stop-opacity="0" /></radialGradient>
        <radialGradient id="mp-sky" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#14233a" /><stop offset="1" stop-color="#0a1019" /></radialGradient>
        <filter id="mp-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect class="map-bg" width={F.w} height={F.h} fill="url(#mp-sky)" />
      <g mask="url(#mp-vig)">
        <g class="grid-lines" stroke="#1b2738" stroke-width="1" opacity=".7">{gl}</g>
        {legs.map(road)}
        {G.map(([gx, gy], i) => <g key={`pl${i}`}>{plot(gx, gy, PLOT[layout], places[i] === hl)}</g>)}
        <g class="cables" filter="url(#mp-glow)">
          {legs.map((l, k) => <path key={`cb${k}`} class="cable" d={cablePath(l, 0)} />)}
        </g>
        <g class="flows">
          {legs.map((l, k) => <path key={`fl${k}`} class="flow" d={centre(l)} />)}
        </g>
        {items.map((x) => x.el)}
      </g>
    </svg>
  );
}

/** Screen position (in % of the frame) of the top of the i-th place, for the HTML pin over it. */
export function pinAt(layout: Layout, i: number, n: number): { x: number; y: number } {
  const F = frame(layout, n);
  const [gx, gy] = toGrid(slot(layout, i, n));
  const x = F.ox + (gx - gy) * 0.866 * F.u, y = F.oy + (gx + gy) * 0.5 * F.u - PIN_UP[layout] * F.u;
  return { x: (x / F.w) * 100, y: (y / F.h) * 100 };
}
