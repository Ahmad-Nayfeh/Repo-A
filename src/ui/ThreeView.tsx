import { useEffect, useRef, useState } from 'preact/hooks';
import type { GameSession } from './session';
import type { Selection } from './NetworkView';
import { analyze } from './hints';
import { t, store } from '../i18n/i18n';
import type { CityView } from '../three/city';

/** WebGL available? (checked once; the 2D mimic is the fallback) */
export function webglOk(): boolean {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
/**
 * WebGL backed by a GPU (not a software rasteriser such as SwiftShader or llvmpipe). The 3D city is the first-run
 * default only then: on a software renderer it costs seconds of main-thread time per frame (Lighthouse on #/play: 49).
 */
export function gpuGlOk(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).toLowerCase();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/.test(r);
  } catch { return false; }
}

/**
 * Realistic 3D view (D-023). Lazy-loads three.js and the city builder; the 2D mimic stays available.
 * Labels are HTML (Arabic shaping, spotlight via data-id); taps on equipment select the site.
 */
export function ThreeView({ s, selection, onSelect, close = false }: { s: GameSession; selection: Selection; onSelect: (x: Selection) => void; close?: boolean }) {
  void s.tick.value;
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<CityView | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const onSel = useRef(onSelect); onSel.current = onSelect;

  useEffect(() => {
    let dead = false;
    import('../three/city').then(({ CityView }) => {
      if (dead || !host.current) return;
      const q = store.get('gs.q3d'); // 'low' | 'high' override (settings, tests)
      const low = q ? q === 'low' : typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches;
      view.current = new CityView(host.current, s.scenario, { onPick: (p) => onSel.current({ kind: 'site', id: p.id }), quality: low ? 'low' : 'high' });
      (window as unknown as { __city: unknown }).__city = view.current; // test seam
      setState('ready');
    }).catch(() => setState('error'));
    return () => { dead = true; view.current?.dispose(); view.current = null; };
  }, [`${s.scenario.seed}|${s.scenario.difficulty}|${s.scenario.rings.length}|${s.scenario.spec.rmusPerRing.join(',')}|${s.mode}`]); // rebuild the city only when the district changes (demo steps swap sessions)

  // sync game state → scene after every action
  useEffect(() => {
    const v = view.current; if (!v) return;
    const sim = s.sim;
    const flags = new Set(sim.readings.filter((r) => r.phase || r.earth).map((r) => r.site));
    const nop = new Set(s.scenario.rings.map((r) => sim.net.switches.find((x) => x.id === r.nop)!.site));
    const located = sim.faultPresent && !sim.complete ? analyze(s.scenario, sim).located : null;
    v.update(sim, { located, selected: selection?.kind === 'site' ? selection.id : null, flags, nop });
  });
  useEffect(() => { if (selection?.kind === 'site' && view.current) view.current.focus(selection.id, close); }, [selection?.kind === 'site' ? selection.id : null, state]);

  return (
    <div class="city3d" ref={host} role="group" aria-label={t('networkView')}>
      {state === 'loading' && <p class="c3-wait">{t('loading3d')}</p>}
      {state === 'error' && <p class="c3-wait">{t('error3d')}</p>}
      {state === 'ready' && <button class="c3-home" onClick={() => view.current?.frameAll()} aria-label={t('viewAll')}>⤢</button>}
    </div>
  );
}
