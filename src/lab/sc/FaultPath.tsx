import { useEffect, useRef, useState } from 'preact/hooks';
import { lang } from '../../i18n/i18n';
import { RxS, svgText, tx, type Text } from '../kit/teach';
import { itemTried, useRecheck } from '../kit/FromShift';
import { num } from '../kit/format';
import { onMotionChange, reducedMotion } from '../../ui/motion';
import { PATH, PATH_UI as U, waitScreen, type PathStep, type Seg } from './path';

/**
 * «مسار تيار العطل» (D-102): a 2D drawing of the fault-current path on each screen of the short-circuit lab, walked one
 * step at a time. A drawing, not a 3D scene: the path runs over kilometres of cable from a grid station to an RMU, and on
 * a 360 px phone a schematic reads at a glance where a 3D model would need camera moves to show both ends (decision 1
 * of D-102). No three.js, so the lab chunk stays light.
 *
 * - Steps go forward with «الخطوة التالية»; «شغّل المسار» walks them by itself (1.8 s a step) with dashes moving along
 *   the new parts; with reduced motion there is no play button and nothing moves (static steps).
 * - Every step is also written in an ordered list under the drawing (the current one marked), and the caption is
 *   announced as a polite live region: the drawing itself is decorative (aria-hidden).
 * - A step that states an item's key waits for that item (src/lab/sc/path.ts): its caption is the waiting line and its
 *   new parts are not drawn.
 */
const fill = (s: Text, v: Record<string, string | number>): Text => ({ ar: s.ar.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? '')), en: s.en.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? '')) });
const isOpen = (s: PathStep) => (s.wait ?? []).every(itemTried);

/** Conductor paths (viewBox units, LTR) per screen; `y` is the fault point on the 13.8 kV cable. */
function geom(lv: boolean, y: number): Record<Seg, string> {
  const cab = (x: number, fx: number, end: number) => `M170 140 L${fx} 150 V${end}`;
  const end = lv ? 228 : y;
  return {
    grid: 'M170 41 V52', stx: 'M170 94 V108',
    bus: 'M140 108 H200 M170 108 V118 M170 132 V140',
    cabA: cab(170, 158, end), cabB: cab(170, 170, end), cabC: cab(170, 182, end),
    flt3: `M152 ${y} H188`,
    flt1: `M158 ${y} H128 L118 ${y + 8} L124 ${y + 8} L112 ${y + 18}`,
    ret: `M104 ${y + 30} V${y + 38} H56 V128`,
    ner: 'M56 118 V82 H158',
    rmu: 'M170 228 V268',
    dtx: 'M170 310 V312',
    lv: 'M170 312 L158 322 V350',
    lvBC: 'M170 312 V350 M170 312 L182 322 V350',
    lvf3: 'M152 350 H188',
    lvf1: 'M158 350 H128 L118 358 L124 358 L112 368',
    lvRet: 'M104 380 V388 H76 V316 H96',
    lvStar: 'M96 316 V298 H158',
  };
}

/** Earth symbol (three bars) with its top at (x, y). */
const earth = (x: number, y: number) => `M${x - 9} ${y} H${x + 9} M${x - 6} ${y + 4} H${x + 6} M${x - 3} ${y + 8} H${x + 3}`;

export function FaultPath({ screen, km }: { screen: 1 | 2 | 3; km: number }) {
  useRecheck(); // an item answered on this screen opens its waiting steps without a reload
  void lang.value;
  const P = PATH[screen];
  const n = P.steps.length;
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [reduce, setReduce] = useState(() => reducedMotion());
  useEffect(() => onMotionChange(() => { const r = reducedMotion(); setReduce(r); if (r) setPlay(false); }), []);
  const nextB = useRef<HTMLButtonElement>(null);
  const st = P.steps[i]!;
  const open = isOpen(st);
  // the drawing shows the last open step up to here: a waiting step adds nothing
  let shown: PathStep | null = null;
  for (let k = i; k >= 0; k--) if (isOpen(P.steps[k]!)) { shown = P.steps[k]!; break; }
  const lit = new Set<Seg>(shown?.on ?? []);
  const back = new Set<Seg>(shown?.back ?? []);
  const pend = new Set<Seg>(shown?.pend ?? []);
  const flow = new Set<Seg>(shown === st && !reduce ? [...st.add, ...(st.back ?? [])] : []);
  // a gated part is drawn once a step that lists it is open (the LV star point's direct earth states C9's reason)
  const drawn = (s: Seg) => !P.gated?.includes(s) || P.steps.some((q) => isOpen(q) && [...q.on, ...(q.back ?? [])].includes(s));

  // play: one step every 1.8 s, stopping before a waiting step or at the end
  useEffect(() => {
    if (!play) return;
    const id = window.setInterval(() => {
      setI((k) => {
        const nx = k + 1;
        if (nx >= n || !isOpen(P.steps[nx]!)) { setPlay(false); return k; }
        if (nx + 1 >= n || !isOpen(P.steps[nx + 1]!)) setPlay(false);
        return nx;
      });
    }, 1800);
    return () => window.clearInterval(id);
  }, [play, screen]);

  const lvSide = P.at === 'lv';
  const y = lvSide ? 350 : Math.round(166 + (Math.min(7.5, Math.max(0, km)) / 7.5) * 120);
  const g = geom(lvSide, y);
  const H = lvSide ? 400 : y + 64;
  const cls = (s: Seg) => `fp-c${lit.has(s) ? ' fp-on' : ''}${back.has(s) ? ' fp-back' : ''}${pend.has(s) ? ' fp-pend' : ''}`;
  const seg = (s: Seg) => drawn(s) ? (
    <g key={s} data-seg={s} class={lit.has(s) || back.has(s) ? 'fp-lit' : ''}>
      <path d={g[s]} class={cls(s)} />
      {/* the cable phases are drawn from the source: as a return their dashes run backwards */}
      {flow.has(s) && <path d={g[s]} class={`fp-flow${back.has(s) && s.startsWith('cab') ? ' fp-rev' : ''}`} />}
    </g>
  ) : null;
  const label = (t: Text, x: number, yy: number) => (
    <text x={x} y={yy} class="fp-lbl">{svgText(tx(t))}</text>
  );
  const on = (s: Seg) => (lit.has(s) ? ' on' : pend.has(s) ? ' pend' : '');
  const caption = open ? st.text : fill(U.wait, { n: waitScreen(st) });
  const segs: Seg[] = lvSide
    ? ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'rmu', 'dtx', 'lv', 'lvBC', 'lvf3', 'lvf1', 'lvRet', 'lvStar', 'ner']
    : screen === 1 ? ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'flt3'] : ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'flt1', 'ret', 'ner'];
  const withNer = screen !== 1;
  const go = (k: number) => { setPlay(false); setI(Math.max(0, Math.min(n - 1, k))); };

  return (
    <section class="fp" data-test={`fault-path-${screen}`} aria-labelledby={`fp-h-${screen}`}>
      <p class="fp-h" id={`fp-h-${screen}`}><b><RxS t={U.head} /></b></p>
      <p class="small"><RxS t={U.intro} /></p>
      <svg class="fp-svg" viewBox={`0 0 340 ${H}`} dir="ltr" aria-hidden="true" data-step={st.id} data-shown={shown?.id ?? ''}>
        {/* equipment symbols, lit with the step that reaches them */}
        <circle cx="170" cy="26" r="15" class={`fp-sym${on('grid')}`} /><path d="M161 26 q4.5 -8 9 0 t9 0" class={`fp-sym${on('grid')}`} />
        <circle cx="170" cy="64" r="12" class={`fp-sym${on('stx')}`} /><circle cx="170" cy="82" r="12" class={`fp-sym${on('stx')}`} />
        <rect x="163" y="118" width="14" height="14" class={`fp-sym${on('bus')}`} />
        {withNer && <><path d="M158 82 H56 V88" class="fp-sym" /><rect x="50" y="88" width="12" height="24" class={`fp-sym${back.has('ner') ? ' back' : ''}`} /><path d={`M56 112 V118 ${earth(56, 118)}`} class="fp-sym" />{label(U.lbl.ner, 68, 104)}</>}
        {lvSide && <>
          <rect x="146" y="230" width="48" height="26" rx="3" class={`fp-sym${on('rmu')}`} /><rect x="166" y="236" width="8" height="14" class={`fp-sym${on('rmu')}`} />
          <circle cx="170" cy="280" r="12" class={`fp-sym${on('dtx')}`} /><path d="M164 284 L170 274 L176 284 Z" class={`fp-sym${on('dtx')}`} />
          <circle cx="170" cy="298" r="12" class={`fp-sym${on('dtx')}`} /><path d="M170 298 V306 M170 298 L164 292 M170 298 L176 292" class={`fp-sym${on('dtx')}`} />
          {drawn('lvStar') && <path d={`M96 298 V316 ${earth(96, 316)}`} class="fp-sym" />}
          {label(U.lbl.rmu, 206, 248)}{label(U.lbl.dtx, 206, 292)}{label(U.lbl.lv, 206, 354)}
        </>}
        {segs.map(seg)}
        {/* the fault point and the earth at the fault */}
        {!lvSide && screen === 1 && <path d={`M196 ${y - 12} l-6 10 h6 l-6 10`} class={`fp-bolt${on('flt3')}`} />}
        {!lvSide && screen === 2 && <path d={earth(104, y + 22)} class="fp-sym" />}
        {lvSide && <><path d="M196 338 l-6 10 h6 l-6 10" class={`fp-bolt${lit.has('lvf3') || lit.has('lvf1') ? ' on' : ''}`} /><path d={earth(104, 372)} class="fp-sym" /></>}
        {label(U.lbl.grid, 206, 31)}{label(U.lbl.stx, 206, 78)}{label(U.lbl.bus, 206, 113)}
        {label({ ar: `${U.lbl.cab.ar} = ${num(km, 2)} km`, en: `${U.lbl.cab.en} = ${num(km, 2)} km` }, 206, lvSide ? 190 : Math.round((150 + y) / 2))}
        {!lvSide && label(U.lbl.flt, 214, y + 4)}
        {!lvSide && screen === 2 && label(U.lbl.earth, 60, y + 54)}
      </svg>
      {/* each key stays on the line of its own label when the legend wraps on a phone */}
      <p class="fp-legend small"><span class="fp-lg"><span class="fp-key fwd" aria-hidden="true" /> <RxS t={U.legendFwd} /></span> <span class="fp-lg"><span class="fp-key bk" aria-hidden="true" /> <RxS t={U.legendBack} /></span>{P.steps.some((q) => q.pend) && <> <span class="fp-lg"><span class="fp-key pd" aria-hidden="true" /> <RxS t={U.legendPend} /></span></>}</p>
      {/* the visible caption is the live region: read once, with the symbols as drawn (review r1 m-9) */}
      <p class="fp-cap" data-test="fp-caption" aria-live="polite"><b>{tx(fill(U.stepOf, { n: i + 1, of: n }))}</b>{' · '}<RxS t={caption} /></p>
      <div class="fp-ctl">
        <button type="button" class="ghost" aria-disabled={i <= 0 ? 'true' : undefined} onClick={() => i > 0 && go(i - 1)} data-test="fp-prev"><RxS t={U.prev} /></button>
        <button type="button" ref={nextB} class="primary" aria-disabled={i >= n - 1 ? 'true' : undefined} onClick={() => i < n - 1 && go(i + 1)} data-test="fp-next"><RxS t={U.next} /></button>
        {!reduce && <button type="button" class="ghost" aria-pressed={play} onClick={() => { if (play) { setPlay(false); return; } if (i >= n - 1 || !isOpen(P.steps[i + 1] ?? st)) setI(0); setPlay(true); }} data-test="fp-play"><RxS t={play ? U.pause : U.play} /></button>}
        <button type="button" class="ghost" onClick={() => go(0)} data-test="fp-start"><RxS t={U.again} /></button>
      </div>
      <details class="fp-steps">
        <summary><RxS t={U.steps} /> <bdi dir="ltr">({n})</bdi></summary>
        <ol class="fp-list" data-test="fp-list">
          {P.steps.map((s, k) => (
            <li key={s.id} aria-current={k === i ? 'step' : undefined} class={k === i ? 'cur' : ''} data-test={`fp-li-${s.id}`} data-open={isOpen(s) ? '1' : '0'}>
              <RxS t={isOpen(s) ? s.text : fill(U.wait, { n: waitScreen(s) })} />
            </li>
          ))}
        </ol>
      </details>
      <p class="small muted fp-src"><RxS t={U.src} /></p>
    </section>
  );
}
