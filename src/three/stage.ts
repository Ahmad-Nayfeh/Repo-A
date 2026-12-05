import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { dprCap, gpuFacts, pickTier, probeVerdict, type Tier } from './tiers';
import { onMotionChange, reducedMotion } from '../ui/motion';

/**
 * Scene shell of the 3D kit (D-052, research/X2 §3.3). Every 3D scene (the city now; the equipment explorers next)
 * gets the same renderer set-up, quality tier, on-demand loop, resize, reduced motion and safe disposal from here.
 *
 * Loop contract: a frame is drawn only after `invalidate()` (state change, texture loaded, resize) or `wake()` (input:
 * also opens the ambient-motion window), and the loop keeps running only while a frame callback returns `true`
 * (something still moves). Hidden tab, off-screen host and a lost context stop it. `frames` counts drawn frames.
 * Never imported by the entry chunk (scripts/gates.mjs checks it).
 */
export interface Frame {
  /** seconds since the last drawn frame, capped at 0.05 (animation time never jumps) */
  dt: number;
  /** uncapped seconds since the last drawn frame */
  raw: number;
  /** animation time in seconds: advances only while frames are drawn */
  t: number;
  /** performance.now() of this frame */
  now: number;
  /** ambient (decorative) motion allowed this frame: not reduced, not the low tier, within the window after input */
  ambient: boolean;
  reduced: boolean;
}
export type FrameFn = (f: Frame) => boolean | void;

export interface StageOpts {
  /** the player's override (`gs.q3d`); empty = by GPU */
  quality?: string | null;
  powerPreference?: WebGLPowerPreference;
  /** ACES for the night city mood; Neutral (Khronos PBR Neutral) keeps equipment colours (RAL greys, SEC flags) true */
  toneMapping?: THREE.ToneMapping;
  exposure?: number;
  /** how long ambient motion runs after the last input or state change */
  ambientMs?: number;
  /** a stencil buffer on the canvas (cutaway caps, research/X2 §2.5); off by default since three r163 */
  stencil?: boolean;
}

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  readonly mobile: boolean;
  tier: Tier;
  /** reduced motion: the in-app setting resolved against prefers-reduced-motion (live, D-074) */
  reduced: boolean;
  /** frames drawn since creation (tests: the loop goes idle) */
  frames = 0;
  disposed = false;
  /** median frame times of the start probe, ms (empty when skipped) */
  probeMs: number[] = [];
  /** draws one frame (set by the scene: a composer, or renderer.render) */
  draw: () => void = () => {};
  /** called with the host size after a resize (camera aspect, composer, overlay) */
  onResize: (w: number, h: number) => void = () => {};

  private fns: FrameFn[] = [];
  private raf = 0;
  private running = false;
  private last = 0;
  private t = 0;
  private ambientUntil = 0;
  private visible = true;
  private onscreen = true;
  private ambientMs: number;
  private ro: ResizeObserver;
  private io: IntersectionObserver | null = null;
  private offMotion: () => void = () => {};
  private owned: { dispose(): void }[] = [];

  constructor(readonly host: HTMLElement, private opts: StageOpts = {}) {
    // no preserveDrawingBuffer: nothing reads the canvas back, and it costs tiled mobile GPUs a buffer copy per frame
    this.renderer = new THREE.WebGLRenderer({ antialias: true, stencil: !!opts.stencil, powerPreference: opts.powerPreference ?? 'default' });
    this.canvas = this.renderer.domElement;
    const facts = gpuFacts(this.renderer.getContext());
    this.mobile = facts.mobile;
    this.tier = pickTier(opts.quality, facts);
    this.reduced = reducedMotion();
    this.ambientMs = opts.ambientMs ?? 20_000;
    this.setDpr();
    const { w, h } = this.size();
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = opts.toneMapping ?? THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = opts.exposure ?? 1;
    host.appendChild(this.canvas);

    this.canvas.addEventListener('pointerdown', this.wake);
    this.canvas.addEventListener('wheel', this.wake, { passive: true });
    this.canvas.addEventListener('webglcontextlost', this.onLost);
    this.canvas.addEventListener('webglcontextrestored', this.wake);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.offMotion = onMotionChange(this.onMotionPref);
    this.ro = new ResizeObserver(() => { this.resize(); this.invalidate(); });
    this.ro.observe(host);
    if (typeof IntersectionObserver === 'function') {
      this.io = new IntersectionObserver((es) => { this.onscreen = es.some((e) => e.isIntersecting); if (this.onscreen) this.invalidate(); });
      this.io.observe(host);
    }
  }

  size(): { w: number; h: number } { return { w: this.host.clientWidth || 800, h: this.host.clientHeight || 500 }; }
  setDpr() { this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap(this.tier, this.mobile))); }

  /** Register a per-frame callback; return true while it still animates. */
  onFrame(fn: FrameFn) { this.fns.push(fn); }
  /** Keep something until dispose (render targets, composers, passes, textures not reachable from the scene). */
  own<T extends { dispose(): void }>(x: T): T { this.owned.push(x); return x; }

  /** Request frames. Cheap and idempotent: at most one loop, only while visible and on screen. */
  invalidate = () => {
    if (this.running || this.disposed || !this.visible || !this.onscreen) return;
    this.running = true; this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  };
  /** Input or a state change: ambient motion resumes for `ambientMs`, and frames are drawn. */
  wake = () => { this.ambientUntil = performance.now() + this.ambientMs; this.invalidate(); };
  /** true when no frame is scheduled (tests) */
  get idle() { return !this.running; }
  get ambient() { return !this.reduced && this.tier !== 'low' && performance.now() < this.ambientUntil; }

  private loop = (now: number) => {
    if (this.disposed) return;
    const raw = Math.max(0, (now - this.last) / 1000); this.last = now;
    const dt = Math.min(0.05, raw); this.t += dt;
    const f: Frame = { dt, raw, t: this.t, now, ambient: this.ambient, reduced: this.reduced };
    let busy = false;
    for (const fn of this.fns) if (fn(f)) busy = true;
    this.draw();
    this.frames++;
    // ambient callbacks return true until the window closes; the next frame then draws the steady state and stops
    if (busy) this.raf = requestAnimationFrame(this.loop); else this.running = false;
  };

  private onVisibility = () => {
    this.visible = document.visibilityState !== 'hidden';
    if (!this.visible) { cancelAnimationFrame(this.raf); this.running = false; } else this.wake();
  };
  private onMotionPref = () => { this.reduced = reducedMotion(); this.wake(); };
  private onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(this.raf); this.running = false; };

  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.onResize(w, h);
  }

  /**
   * Faint image-based lighting without a file: three.js RoomEnvironment through PMREM, optionally tinted
   * (the city uses a moonlit tint). The generator and the room are freed at once; the target is owned by the stage.
   */
  roomEnv(scene: THREE.Scene, intensity = 1, tint?: THREE.Color) {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    if (tint) room.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined; if (m) { m.color?.multiply(tint); m.emissive?.multiply(tint); } });
    const rt = this.own(pmrem.fromScene(room, 0.04));
    disposeObject(room);
    pmrem.dispose();
    scene.environment = rt.texture; scene.environmentIntensity = intensity;
  }

  /**
   * Short frame-time probe (X2 §3.2): one warm-up frame (shader compile), then 3 frames each closed by a 1-pixel read
   * so GPU time counts. A slow median lowers the tier one step (never raises; never oscillates). Skipped when the
   * player chose a quality or the tier is already low. Returns the new tier when it changed.
   */
  probe(): Tier | null {
    if (this.opts.quality || this.tier === 'low') return null;
    const gl = this.renderer.getContext(), px = new Uint8Array(4), ms: number[] = [];
    try {
      this.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let i = 0; i < 3; i++) { const t0 = performance.now(); this.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.now() - t0); }
    } catch { return null; }
    this.probeMs = ms;
    const next = probeVerdict(this.tier, ms);
    if (next === this.tier) return null;
    this.tier = next; this.setDpr(); this.resize();
    return next;
  }

  /** Free the scene and everything owned, then the context (renderer.info.memory reads 0 afterwards). */
  dispose(scene?: THREE.Scene, extra: Iterable<THREE.Texture | null | undefined> = []) {
    if (this.disposed) return;
    this.disposed = true; cancelAnimationFrame(this.raf); this.running = false;
    this.ro.disconnect(); this.io?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.offMotion();
    const cv = this.canvas;
    cv.removeEventListener('pointerdown', this.wake); cv.removeEventListener('wheel', this.wake);
    cv.removeEventListener('webglcontextlost', this.onLost); cv.removeEventListener('webglcontextrestored', this.wake);
    if (scene) { disposeObject(scene, extra); scene.environment = null; scene.background = null; }
    for (const x of this.owned) x.dispose();
    this.owned = []; this.fns = [];
    this.renderer.renderLists.dispose();
    this.renderer.dispose(); this.renderer.forceContextLoss();
    cv.remove();
  }
}

/**
 * Dispose an object tree: geometries, instance buffers, materials and every texture they hold (material maps and
 * ShaderMaterial uniforms), plus the scene's environment/background and any `extra` textures (e.g. shared uniforms).
 */
export function disposeObject(root: THREE.Object3D, extra: Iterable<THREE.Texture | null | undefined> = []) {
  const tex = new Set<THREE.Texture>();
  const add = (v: unknown) => { if (v && (v as THREE.Texture).isTexture) tex.add(v as THREE.Texture); };
  for (const x of extra) add(x);
  const mats = new Set<THREE.Material>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    (o as THREE.InstancedMesh).dispose?.();
    const mm = m.material; if (mm) for (const x of Array.isArray(mm) ? mm : [mm]) mats.add(x);
  });
  for (const m of mats) {
    for (const v of Object.values(m)) add(v);
    const u = (m as THREE.ShaderMaterial).uniforms; if (u) for (const x of Object.values(u)) add(x?.value);
    m.dispose();
  }
  const sc = root as THREE.Scene;
  if (sc.isScene) { add(sc.environment); add(sc.background); }
  for (const x of tex) x.dispose();
}
