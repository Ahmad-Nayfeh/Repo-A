import type { Unit, Setting } from './sldCases';
import { lang } from '../i18n/i18n';

/**
 * Single-line diagram renderer with IEC 617-7 style symbols (R15-17): × on the contact = circuit breaker;
 * bar + small semicircle = switch-disconnector (load-break switch); fuse = rectangle on the blade.
 * Units are drawn as columns under the RMU busbar. Clickable units (marked) for review jobs.
 */
export function Sld({ units, txKVA, marked, onToggle, settings, readOnly = false, highlight }: {
  units: Unit[]; txKVA: number; marked: Set<string>; onToggle?: (id: string) => void; settings?: Setting[]; readOnly?: boolean; highlight?: Set<string>;
}) {
  const W = 150, x0 = 70, top = 40, w = x0 * 2 + W * (units.length - 1);
  const ar = lang.value === 'ar';
  return (
    <div class={`sld-wrap${units.length > 3 ? ' scroll' : ''}`} dir="ltr" tabIndex={0} role="region" aria-label={ar ? "مخطط أحادي الخط" : "Single-line diagram"}>
      <svg class={`sld${units.length > 3 ? ' wide' : ''}`} viewBox={`0 0 ${w} 430`} dir="ltr" role="group" aria-label="SLD">
        <text x={w / 2} y={18} class="sld-cap" text-anchor="middle">RMU 13.8 kV · 17.5 kV · 21 kA 1 s</text>
        <line x1={x0 - 40} y1={top} x2={x0 + W * (units.length - 1) + 40} y2={top} class="bus" />
        {units.map((u, i) => {
          const x = x0 + i * W;
          const sel = marked.has(u.id), hi = highlight?.has(u.id);
          const toggle = () => !readOnly && onToggle?.(u.id);
          return (
            <g key={u.id} class={`unit ${sel ? 'marked' : ''} ${hi ? 'hi' : ''}`} onClick={toggle} role={readOnly ? undefined : 'button'} tabindex={readOnly ? undefined : 0}
              aria-pressed={readOnly ? undefined : sel} onKeyDown={(e) => { if (e.key === 'Enter') toggle(); }} data-id={u.id}>
              <rect x={x - 62} y={top + 6} width="124" height="370" rx="10" class="unit-bg" />
              <text x={x} y={top + 24} class="u-lbl" text-anchor="middle">{u.id} · {u.kind}</text>
              {u.vt === 'bus' && <VT x={x + 34} y={top + 44} />}
              <line x1={x} y1={top} x2={x} y2={top + 70} class="w" />
              {/* switching device */}
              <line x1={x} y1={top + 70} x2={x - 16} y2={top + 108} class="w blade" />
              {u.kind === 'LBS' && <path d={`M${x - 7} ${top + 70} a7 7 0 0 1 14 0`} class="w" />}
              {u.kind === 'CB' && <path d={`M${x - 6} ${top + 64}l12 12M${x + 6} ${top + 64}l-12 12`} class="w" />}
              {u.kind === 'FS' && <rect x={x - 6} y={top + 118} width="12" height="24" class="w fuse" />}
              <line x1={x} y1={top + 110} x2={x} y2={u.kind === 'FS' ? top + 118 : top + 160} class="w" />
              {u.kind === 'FS' && <line x1={x} y1={top + 142} x2={x} y2={top + 160} class="w" />}
              {/* CT + relay */}
              {u.relay && u.relay.ct && <><circle cx={x} cy={top + 172} r="9" class="w ct" /><circle cx={x} cy={top + 184} r="9" class="w ct" /></>}
              <line x1={x} y1={top + 160} x2={x} y2={top + 300} class="w" />
              {u.relay && <g>
                <rect x={x + 16} y={top + 148} width="50" height="46" rx="4" class="relay" />
                <text x={x + 41} y={top + 166} class="r-lbl" text-anchor="middle">50/51</text>
                <text x={x + 41} y={top + 182} class="r-lbl" text-anchor="middle">50N/51N</text>
                {u.relay.ct && <line x1={x + 9} y1={top + 178} x2={x + 18} y2={top + 178} class="w thin" />}
                {u.relay.trip && <path d={`M${x + 41} ${top + 148} V${top + 90} H${x + 4}`} class="trip" />}
              </g>}
              {/* earthing switch */}
              {u.earth && <g>
                <line x1={x} y1={top + 220} x2={x - 30} y2={top + 220} class="w thin" />
                <line x1={x - 30} y1={top + 220} x2={x - 44} y2={top + 244} class="w thin" />
                <path d={`M${x - 52} ${top + 250}h22M${x - 48} ${top + 256}h14M${x - 44} ${top + 262}h6`} class="w thin" />
                <text x={x - 56} y={top + 214} class="r-lbl">{u.earth}</text>
              </g>}
              {u.vt === 'feeder' && <VT x={x + 34} y={top + 238} />}
              {u.efi && <g><circle cx={x} cy={top + 275} r="8" class="efi" /><text x={x + 14} y={top + 279} class="r-lbl">EFI</text></g>}
              {/* what the unit feeds */}
              {u.role === 'tx' ? <g>
                <circle cx={x} cy={top + 316} r="15" class="w tx" /><circle cx={x} cy={top + 338} r="15" class="w tx" />
                <text x={x} y={top + 372} class="u-lbl" text-anchor="middle">{`${txKVA} kVA · Dyn11`}</text>
              </g> : <g>
                <path d={`M${x} ${top + 300}v36M${x - 6} ${top + 328}l6 8 6-8`} class="w" />
                <text x={x} y={top + 356} class="u-lbl" text-anchor="middle">{u.role === 'ring' ? (ar ? 'كابل الحلقة' : 'ring cable') : u.role === 'incomer' ? (ar ? 'مدخل العميل' : 'customer incomer') : (ar ? 'إلى العميل' : 'to customer')}</text>
              </g>}
            </g>
          );
        })}
      </svg>
      {settings && (
        <table class="settings">
          <tbody>
            {settings.map((s) => (
              <tr key={s.id} class={`${marked.has(s.id) ? 'marked' : ''} ${highlight?.has(s.id) ? 'hi' : ''}`} onClick={() => !readOnly && onToggle?.(s.id)} tabindex={readOnly ? undefined : 0} role={readOnly ? undefined : 'button'} data-id={s.id}>
                <th>{ar ? s.label.ar : s.label.en}</th><td><bdi>{s.value}</bdi></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function VT({ x, y }: { x: number; y: number }) {
  return <g><circle cx={x} cy={y} r="8" class="w thin" /><circle cx={x} cy={y + 10} r="8" class="w thin" /><text x={x + 12} y={y + 8} class="r-lbl">VT</text></g>;
}
