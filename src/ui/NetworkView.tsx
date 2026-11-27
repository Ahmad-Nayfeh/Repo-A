import type { GameSession } from './session';
import { t, fmt } from '../i18n/i18n';
import { analyze } from './hints';

export type Selection = { kind: 'site'; id: string; sw?: string } | { kind: 'cable'; id: string } | null;

interface Props {
  s: GameSession;
  selection: Selection;
  onSelect: (sel: Selection) => void;
  ringFilter: string | null;
  /** draw the ring top-to-bottom (phones) */
  vertical?: boolean;
}

type Pt = { x: number; y: number };

/**
 * Network view v2 (D-019, research/13 §6, research/14 §2): a readable "control-room mimic".
 * - Live cables glow and carry moving current dashes in the direction of supply; dead cables are grey and dashed.
 * - Every RMU feeds a cluster of homes whose windows light or go dark with supply (customer impact is visible).
 * - Switches are drawn as single-line symbols on both sides of each RMU and are tappable on their own.
 * - Fault indicators are flags (filled = fault current passed, hollow = read and not passed), shown as read.
 * Nothing relies on colour alone: dash pattern, symbol shape and labels carry the same information.
 * Diagrams are never mirrored in RTL (SYNTHESIS §6): the element is dir="ltr".
 * Every element carries data-id ("R1-3", "GA", "sw:R1-3-L", "cable:R1-C4") for the guide spotlight.
 */
export function NetworkView({ s, selection, onSelect, ringFilter, vertical = false }: Props) {
  void s.tick.value;
  const sim = s.sim, sc = s.scenario;
  const sites = new Map(sc.sites.map((x) => [x.id, x]));
  const rings = ringFilter ? sc.rings.filter((r) => r.id === ringFilter) : sc.rings;
  const P = (p: Pt): Pt => (vertical ? { x: p.y * 1.5, y: p.x * 1.1 } : p);
  // bounds
  const raw: Pt[] = [{ x: 0, y: 0 }, { x: 100, y: 0 }, ...rings.flatMap((r) => r.rmus.map((id) => sites.get(id)!)).flatMap((p) => [p, { x: p.x, y: p.y + (p.y > 0 ? 13 : -13) }])];
  const pp = raw.map(P);
  const pad = 9;
  const minX = Math.min(...pp.map((p) => p.x)) - pad - (vertical ? 4 : 6), maxX = Math.max(...pp.map((p) => p.x)) + pad + (vertical ? 4 : 6);
  const minY = Math.min(...pp.map((p) => p.y)) - pad, maxY = Math.max(...pp.map((p) => p.y)) + pad;
  const sw = (id: string) => sim.net.switches.find((x) => x.id === id)!;
  const latestRead = new Map<string, { lit: boolean; t: number }>();
  for (const r of sim.readings) latestRead.set(r.fpi, { lit: r.phase || r.earth, t: r.t });
  const selId = selection?.kind === 'site' ? selection.id : selection?.kind === 'cable' ? `cable:${selection.id}` : null;
  // the cable the player's own evidence has pinned down (never the hidden truth)
  const located = sim.faultPresent && !sim.complete ? analyze(sc, sim).located : null;
  const key = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };

  return (
    <svg class={`net v2 ${vertical ? 'vertical' : ''}`} viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} dir="ltr" role="group" aria-label={t('networkView')} preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="winglow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="0.6" /></filter>
        <pattern id="hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.6" class="hatch" /></pattern>
        <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="gridline" /></pattern>
        <symbol id="house" viewBox="0 0 10 10"><path d="M1 5 5 1.4 9 5V9.2H1Z" style="fill: var(--hb); stroke: var(--hs); stroke-width: 0.5" /><rect x="2.3" y="5.3" width="2" height="1.9" style="fill: var(--wf)" /><rect x="5.7" y="5.3" width="2" height="1.9" style="fill: var(--wf)" /></symbol>
        <symbol id="truck" viewBox="0 0 12 7"><path d="M0.5 1h6.5v4.2H0.5zM7 2.4h2.4l2 1.8v1H7z" style="fill: #f2f4f8; stroke: #8794a8; stroke-width: 0.2" /><circle cx="2.8" cy="5.6" r="1" style="fill: #20283a" /><circle cx="9" cy="5.6" r="1" style="fill: #20283a" /><rect x="3" y="0.2" width="1.4" height="0.8" style="fill: var(--beacon)" /></symbol>
      </defs>
      <rect x={minX} y={minY} width={maxX - minX} height={maxY - minY} fill="url(#grid)" class="bg" />
      {rings.map((ring) => {
        const chain: Pt[] = [{ x: 0, y: 0 }, ...ring.rmus.map((id) => sites.get(id)!), { x: 100, y: 0 }];
        // supply direction: walk from each grid station through closed switches
        const closedUpTo = (k: number) => ring.ringSwitches.slice(0, 2 * k + 1).every((id) => sw(id).closed);
        const closedFrom = (k: number) => ring.ringSwitches.slice(2 * k + 1).every((id) => sw(id).closed);
        return (
          <g key={ring.id} class="ring">
            {ring.cables.map((cid, i) => {
              const a = P(chain[i]!), b = P(chain[i + 1]!);
              const live = sim.cableEnergised(cid);
              const dir = live ? (closedUpTo(i) ? 1 : closedFrom(i) ? -1 : 1) : 0;
              const [x1, y1, x2, y2] = dir < 0 ? [b.x, b.y, a.x, a.y] : [a.x, a.y, b.x, b.y];
              const permit = sim.permits.has(cid);
              const earthed = sim.switchesBounding(cid).some((e) => e.earthed);
              const suspect = sim.suspect.has(cid) && !live;
              const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
              const select = () => onSelect({ kind: 'cable', id: cid });
              return (
                <g key={cid} data-id={`cable:${cid}`} class={`cable-g ${selId === `cable:${cid}` ? 'sel' : ''}`} onClick={select} role="button" tabindex={0}
                  aria-label={`${t('cable', { id: cid })}: ${live ? t('cableLive') : t('cableDead')}${earthed ? ` · ${t('earthed')}` : ''}${permit ? ` · ${t('permitHeld')}` : ''}`}
                  onKeyDown={(e) => key(e, select)}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} class="cable-hit" />
                  {permit && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} class="cable-permit" stroke="url(#hatch)" />}
                  <line x1={x1} y1={y1} x2={x2} y2={y2} class={`cable ${live ? 'live' : 'dead'} ${suspect ? 'suspect' : ''}`} filter={live ? 'url(#glow)' : undefined} />
                  {live && <line x1={x1} y1={y1} x2={x2} y2={y2} class="flow" />}
                  {earthed && <g class="earth-g" transform={`translate(${mx} ${my - 3.2})`}><path d="M0 -1.6V0M-1.6 0H1.6M-1.05 0.75H1.05M-0.5 1.5H0.5" class="earth-sym" /></g>}
                  {located === cid && <g class="fault-mark" transform={`translate(${mx} ${my})`}><circle r="1.9" /><path d="M0.3 -1.3 -0.7 0.2H0.1L-0.3 1.3 0.8 -0.3H0Z" /></g>}
                </g>
              );
            })}
            {ring.rmus.map((id, k) => {
              const st = sites.get(id)!;
              const c = P(st);
              const on = sim.isEnergised(`${id}B`);
              const L = sw(`${id}-L`), R = sw(`${id}-R`);
              const prev = P(chain[k]!), next = P(chain[k + 2]!);
              const out = st.y > 0.5 ? 1 : -1; // homes on the outside of the ring
              const select = (swId?: string) => onSelect({ kind: 'site', id, sw: swId });
              // v3 (owner feedback 2026-11-27): one clear card per RMU; both ring switches sit INSIDE the card as two
              // large indicators (filled = closed, hollow orange = open, green ring = earthed); no squares on the cable.
              const gap = (vertical ? 110 : 100) / (ring.rmus.length + 1);
              const cw = Math.min(10, gap * 0.66), ch = 5.6;
              const along = vertical ? { x: 0, y: 1 } : { x: 1, y: 0 };
              void prev; void next;
              const ind = (s0: typeof L, side: -1 | 1) => {
                const ix = c.x + along.x * side * cw * 0.3, iy = c.y + along.y * side * ch * 0.28;
                const isNop = ring.nop === s0.id;
                const fpi = latestRead.get(`${id}-F${side < 0 ? 'L' : 'R'}`);
                return (
                  <g data-id={`sw:${s0.id}`} class={`ind ${s0.closed ? 'closed' : 'open'} ${s0.earthed ? 'earthed' : ''} ${selection?.kind === 'site' && selection.sw === s0.id ? 'sel' : ''}`}
                    onClick={(e) => { e.stopPropagation(); select(s0.id); }} role="button" tabindex={0}
                    aria-label={`${t(side < 0 ? 'switchL' : 'switchR', { to: side < 0 ? 'A' : 'B' })} ${s0.id}: ${s0.closed ? t('closed') : t('open')}${isNop ? ` · ${t('nop')}` : ''}`}
                    onKeyDown={(e) => key(e, () => select(s0.id))}>
                    <circle cx={ix} cy={iy} r="2.2" class="sw-hit" />
                    <circle cx={ix} cy={iy} r="1.15" class="ind-dot" />
                    {sim.secured.has(s0.id) && <circle cx={ix} cy={iy} r="1.75" class="ind-lock" />}
                    {isNop && <text x={ix} y={vertical ? iy + 0.7 : iy - (out > 0 ? -4.4 : 3.2)} dx={vertical ? (out > 0 ? -2.8 : 2.8) : 0} text-anchor={vertical ? (out > 0 ? 'end' : 'start') : 'middle'} class="nop-txt">NOP</text>}
                    {fpi && <path transform={`translate(${vertical ? ix + (out > 0 ? 3.4 : -5.2) : ix - 0.9} ${vertical ? iy + 1 : iy + (out > 0 ? 4.6 : -3.4)})`} d="M0 1.6V-1.8M0 -1.8H1.9L1.5 -1.1L1.9 -0.4H0" class={`fpi-flag2 ${fpi.lit ? 'lit' : 'dark'}`} />}
                  </g>
                );
              };
              const crewsHere = sim.crews.filter((cr) => cr.site === id);
              const coming = sim.crews.filter((cr) => cr.travellingTo === id);
              const hp = vertical ? { x: c.x + out * (cw / 2 + 4.5), y: c.y } : { x: c.x, y: c.y + out * (ch / 2 + 4) };
              return (
                <g key={id} data-id={id} class={`rmu v3 ${on ? 'on' : 'off'} ${selId === id ? 'sel' : ''}`} onClick={() => select()} role="button" tabindex={0}
                  aria-label={`${t('rmu', { id })}: ${on ? t('supplyOn') : t('supplyOff')} · ${t('homesN', { n: st.customers ?? 0 })}`}
                  onKeyDown={(e) => key(e, () => select())}>
                  <rect x={c.x - cw / 2 - 1} y={c.y - ch / 2 - 1} width={cw + 2} height={ch + 2} class="hit" />
                  <rect x={(vertical ? c.x - ch / 2 : c.x - cw / 2)} y={(vertical ? c.y - cw / 2 : c.y - ch / 2)} width={vertical ? ch : cw} height={vertical ? cw : ch} rx="1.2" class="card" />
                  {ind(L, -1)}{ind(R, 1)}
                  <text x={c.x} y={c.y + 0.75} class="card-id" text-anchor="middle">{id.split('-')[1]}</text>
                  <g class={`homes2 ${on ? 'lit' : 'dark'}`}>
                    <use href="#house" x={hp.x - 1.7} y={hp.y - 2.4} width="3.4" height="3.4" />
                    <text x={hp.x} y={hp.y + 2.6} text-anchor="middle" class="homes-n">{fmt(st.customers ?? 0)}</text>
                  </g>
                  {(crewsHere.length > 0 || coming.length > 0) && <use href="#truck" class={`truck ${crewsHere.length ? 'here' : 'coming'}`} x={vertical ? c.x - out * (ch / 2 + 6) - 2 : c.x - 2.1} y={vertical ? c.y - 1.2 : c.y - out * (ch / 2 + 3.6) - 1.2} width="4.2" height="2.45" />}
                </g>
              );
            })}
          </g>
        );
      })}
      {(['GA', 'GB'] as const).map((g) => {
        const c = P({ x: g === 'GA' ? 0 : 100, y: 0 });
        const select = () => onSelect({ kind: 'site', id: g });
        return (
          <g key={g} data-id={g} class={`gs ${selId === g ? 'sel' : ''}`} onClick={select} role="button" tabindex={0}
            aria-label={t('gridStation', { name: g === 'GA' ? 'A' : 'B' })} onKeyDown={(e) => key(e, select)}>
            <rect x={c.x - 6} y={c.y - 6} width="12" height="12" class="hit" />
            <rect x={c.x - 4.2} y={c.y - 4.2} width="8.4" height="8.4" rx="1.4" class="gs-box" />
            <circle cx={c.x - 0.9} cy={c.y - 0.4} r="1.6" class="gs-coil" /><circle cx={c.x + 0.9} cy={c.y - 0.4} r="1.6" class="gs-coil" />
            <text x={c.x} y={c.y + 3.3} class="gs-label" text-anchor="middle">{g === 'GA' ? 'A' : 'B'}</text>
            {rings.map((r) => {
              const cbId = g === 'GA' ? r.ringSwitches[0]! : r.ringSwitches[r.ringSwitches.length - 1]!;
              const cb = sw(cbId);
              const tripped = sim.relayRecords.some((rr) => rr.cb === cbId) && !cb.closed;
              const first = sites.get(g === 'GA' ? r.rmus[0]! : r.rmus[r.rmus.length - 1]!)!;
              const f = P(first);
              const d = Math.hypot(f.x - c.x, f.y - c.y) || 1;
              const bx = c.x + ((f.x - c.x) / d) * 6.4, by = c.y + ((f.y - c.y) / d) * 6.4;
              return (
                <g key={cbId} data-id={`sw:${cbId}`} class={`cb-g ${cb.closed ? 'closed' : 'open'} ${tripped ? 'tripped' : ''}`} onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'site', id: g, sw: cbId }); }}
                  role="button" tabindex={0} aria-label={`${t('breakerName')} ${cbId}: ${cb.closed ? t('closed') : t('open')}${tripped ? ` · ${t('tripped')}` : ''}`}
                  onKeyDown={(e) => key(e, () => onSelect({ kind: 'site', id: g, sw: cbId }))}>
                  <circle cx={bx} cy={by} r="2.6" class="sw-hit" />
                  {tripped && <circle cx={bx} cy={by} r="2.3" class="trip-ring" />}
                  <rect x={bx - 1.3} y={by - 1.3} width="2.6" height="2.6" rx="0.3" class="cb-box" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
