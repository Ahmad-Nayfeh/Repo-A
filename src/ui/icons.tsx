/**
 * One consistent icon set (24×24, stroke = currentColor) replacing emoji in the game UI (research/13 §6: custom
 * icons, no emoji). Drawn for this project; no third-party artwork.
 */
const P: Record<string, string> = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
  house: 'M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5',
  truck: 'M2 7h11v9H2zM13 10h4l3 3v3h-7M6.5 18.5a1.5 1.5 0 1 0 0-.01M16.5 18.5a1.5 1.5 0 1 0 0-.01',
  flag: 'M6 21V4M6 4h11l-2 4 2 4H6',
  bolt: 'M13 2 5 14h6l-1 8 8-12h-6z',
  antenna: 'M12 10v11M8 21h8M8.5 6.5a5 5 0 0 1 7 0M6 4a8.5 8.5 0 0 1 12 0M12 10a1 1 0 1 0 0-.01',
  lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  earth: 'M12 3v9M5 12h14M7.5 15.5h9M10 19h4',
  permit: 'M7 3h7l4 4v14H7zM14 3v4h4M9.5 12h6M9.5 15.5h6',
  wrench: 'M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  fwd: 'M5 5l8 7-8 7zM13 5l8 7-8 7z',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h3.5v16H7zM13.5 4H17v16h-3.5z',
  stepf: 'M6 5l9 7-9 7zM17 5h2v14h-2z',
  stepb: 'M18 5l-9 7 9 7zM5 5h2v14H5z',
  check: 'M4 12.5l5 5L20 6.5',
  x: 'M6 6l12 12M18 6 6 18',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  read: 'M4 17h3l3-8 4 12 3-7h3',
  open: 'M4 16h5l8-7M15 16h5',
  close: 'M4 16h16',
  hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1V4.5a1.5 1.5 0 0 1 3 0V12m0-.5v-5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.5 14a1.5 1.5 0 0 1 2.5-1.7L8 15',
  gs: 'M3 21V9l9-5 9 5v12zM8 21v-6h8v6M9 11.5a2 2 0 1 0 0-.01M15 11.5a2 2 0 1 0 0-.01',
  rmu: 'M5 4h14v17H5zM5 9h14M9 13v4M15 13v4M12 6.5h.01',
  cable: 'M3 17c4 0 4-10 9-10s5 10 9 10',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  mute: 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6',
  map: 'M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20',
  flask: 'M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10',
  book: 'M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V20',
  sliders: 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4',
  copy: 'M9 9h11v11H9zM15 9V4H4v11h5',
  share: 'M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v8h14v-8',
  import: 'M12 3v12M7.5 10.5 12 15l4.5-4.5M5 15v5h14v-5',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
  chev: 'M9 6l6 6-6 6',
  'arrow-back': 'M20 12H4.5M10.5 6l-6 6 6 6',
  circle: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  'star-o': 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  'play-c': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5v7l5.5-3.5z',
  // one icon per lab (review design-r1 P5): same 24 grid and stroke as the rest of the set
  'lab-idmt': 'M4 4v16h16M7.5 6c.8 6 4 9.5 11.5 10.5M7.5 13.5h.01',
  'lab-sc': 'M13.5 3 7 12.5h5M10.5 21 17 11.5h-5M4 20l3-3M20 4l-3 3',
  'lab-3ph': 'M3 7.5c1.5-2.5 3-2.5 4.5 0s3 2.5 4.5 0 3-2.5 4.5 0 3 2.5 4.5 0M3 12c1.5 2.5 3 2.5 4.5 0s3-2.5 4.5 0 3 2.5 4.5 0 3-2.5 4.5 0M3 16.5c1.5-2.5 3-2.5 4.5 0s3 2.5 4.5 0 3-2.5 4.5 0 3 2.5 4.5 0',
  'lab-power': 'M4 19h15V6zM4 19 19 6M9 19a5 5 0 0 0-1.2-3.3',
  'lab-tx': 'M9 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM15 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  'lab-rel': 'M20 12a8 8 0 1 1-3.3-6.5M20 12l1.5-5.5M16.7 5.5h.01',
  'lab-load': 'M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0zM12 9v8M17.5 6h2.5M17.5 10h2.5',
  'lab-cable': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7.2 14.2a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12.8 14.2a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  'lab-pv': 'M7 13h13l-2.5 7.5h-13zM5.8 16.8h13M12 13l-2 7.5M16 13l-2 7.5M6 7.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M8.5 2v1.2M3 7.5h1.2M12.8 7.5H14M4.6 3.6l.8.8M12.4 3.6l-.8.8',
  'lab-earth': 'M12 3v9M5 12h14M7.5 15.5h9M10 19h4',
  'lab-ilock': 'M4 11h10v10H4zM6.5 11V8a2.5 2.5 0 0 1 5 0v3M9 15v2.5M18 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 9.5V20M18 16h2.5M18 13h2',
  'lab-tprot': 'M12 3l7 3v5.5c0 4.3-3 7.8-7 9.5-4-1.7-7-5.2-7-9.5V6zM10.5 9.5a2.5 2.5 0 1 0 0 5M13.5 9.5a2.5 2.5 0 1 1 0 5',
};
/** The icon of each lab (catalogue, home). */
export const LAB_ICON: Record<string, string> = { idmt: 'lab-idmt', sc: 'lab-sc', '3ph': 'lab-3ph', power: 'lab-power', tx: 'lab-tx', rel: 'lab-rel', load: 'lab-load', cable: 'lab-cable', pv: 'lab-pv', earth: 'lab-earth', tprot: 'lab-tprot', ilock: 'lab-ilock' };

export function Icon({ name, size = 20, class: cls = '', title }: { name: keyof typeof P | string; size?: number; class?: string; title?: string }) {
  const d = P[name] ?? P.x!;
  const filled = name === 'play' || name === 'pause' || name === 'stepf' || name === 'stepb' || name === 'fwd' || name === 'bolt' || name === 'star';
  return (
    <svg class={`ico ${cls}`} width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
      stroke-width={filled ? 0 : 1.75} stroke-linecap="round" stroke-linejoin="round" aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}

/** 0–3 stars as icons (review design-r1 M7: no ☆ glyphs in the line-icon UI); the count is read out once. */
export function Stars({ n, of = 3, size = 16 }: { n: number; of?: number; size?: number }) {
  return (
    <span class="stars" role="img" aria-label={`${n}/${of}`}>
      {Array.from({ length: of }, (_, i) => <Icon key={i} name={i < n ? 'star' : 'star-o'} size={size} class={i < n ? 'on' : 'off'} />)}
    </span>
  );
}
