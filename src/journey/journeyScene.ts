import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Rng } from '../engine/rng';
import { Stage } from '../three/stage';
import { Overlay } from '../three/overlay';
import { Batch, M4, U, facadeBox, lit } from '../three/kit';
import { windowAtlas } from '../three/textures';
import { equipMats, gridStation, rmuKiosk } from '../three/equipment';
import {
  FOCUS_HOUSES, KIOSKS, KIOSK_S, PARTS, PLANT, STATION_BULK, STATION_SUB, TOWERS_132, TOWERS_380, U2_PROPS, VIEW_ALL, VIEW_ALL_TALL, camPos,
  type FlowId, type LabelId, type PartId, type PropId, type U2PropId, type V3, type View,
} from './layout';
import type { Step, Tag } from './lesson';
import { VOLT_COLOR, WATER_COLOR, type VoltId } from './palette';
import { Props, propFlows } from './props';
import { Closeups, setFlows } from './closeup';
import { RUN } from '../lab/kit/bidi';
import { flatPicture, type Diag3d } from '../three/diag';

/**
 * The 3D world of the journeys (D-106; daytime look D-107): plant, step-up transformer, 380 kV line, bulk supply
 * station, 132 kV line, grid substation, a 13.8 kV ring of RMU kiosks and a street of houses, on a bright, hazy day.
 * Built from the 3D kit: Stage (renderer, quality tier, pixel-ratio cap, on-demand loop, reduced motion, disposal),
 * Overlay (Arabic HTML labels and choice buttons), the city's lit materials and facade shader (src/three/kit.ts), and
 * its equipment models in their light day finish (`equipMats('day')`, `gridStation`, `rmuKiosk`).
 *
 * Look (D-107): a sky gradient with a warm sun and a matching haze; a hemisphere fill; soft sun shadows only where the
 * tier affords them (high: 2048², PCF with a wider radius; medium: 1024²; low: none) and a soft contact shadow under every building on
 * every tier (one draw call); a light sand ground with a fine grain, paved district, asphalt roads with markings,
 * walled house plots and palms (instanced). One accent colour per voltage level (src/journey/palette.ts) on the
 * labels, the moving dots and the underground cables, which are drawn on the surface so they show.
 *
 * A step states the whole scene: `show(step)` flies the camera on an eased arc (a cut under reduced motion), rings
 * the focus parts and fades the others into the haze, shows the step's labels as the flight lands, runs its flows,
 * its demonstration models (src/journey/props.ts) and sets the lights of the houses. While the lesson plays (and
 * motion is not reduced) the dots move, the models turn and the camera drifts slowly, like a filmed shot; otherwise
 * the loop goes idle (a still frame).
 * Budget (research/X2 §3; D-107): at most 110 draw calls in any frame, shadow pass included (tests/e2e/journey.spec.ts
 * reads `peakCalls`); one
 * point cloud per flow, one instanced mesh per repeated part (palms, lamps, flags), pixel ratio capped by tier.
 */
export interface JourneyOpts {
  quality?: string | null;
  /** visible text of each label, in the page language */
  labels: Record<LabelId, string>;
  /** the page language, for the lessons' own labels */
  lang: 'ar' | 'en';
  /** accessible name of the canvas */
  name: string;
  onChoice: (id: string) => void;
  /** the fallback level to build at (src/three/diag.ts: 0 all, 1 no shadows or room light, 2 also plain materials) */
  fallback?: number;
  /** the self-check after the first landing (shader programs linked, picture not flat); `ok: false` asks the player to step down */
  onHealth?: (ok: boolean, d: Diag3d) => void;
  /** developer and test switch: pretend a shader failed at this level and below (`gs.dev.q3dFail`) */
  failBelow?: number;
}

const LABEL_AT: Record<LabelId, V3> = {
  plant: [-800, 84, 0], gsu: [-737, 24, 0], line380: [-595, 58, 0], bulk: [-400, 32, 14], line132: [-268, 46, 0], sub: [-180, 32, 14],
  ring: [15, 26, -10], rmu: [62.9, 10, 46], dtx: [57.7, 13, 46], lv: [80, 16, 80], homes: [80, 26, 85],
  vgen: [-757, 15, 0], v380: [-650, 47, 0], v132: [-318, 36, 0], v138: [-60, 10, 40], v400: [104, 8, 78],
};
const VOLT_OF: Partial<Record<LabelId, VoltId>> = { vgen: 'gen', v380: 'v380', v132: 'v132', v138: 'v138', v400: 'v400' };
/** each flow in its voltage level's colour (the water of the analogy in its own) */
const FLOW_COLOR: Record<FlowId, string> = {
  gen: VOLT_COLOR.gen, hv380: VOLT_COLOR.v380, hv132: VOLT_COLOR.v132, mv: VOLT_COLOR.v138, lv: VOLT_COLOR.v400,
  water: WATER_COLOR, bench138: VOLT_COLOR.v138, bench132: VOLT_COLOR.v132, set138: VOLT_COLOR.v138, set400: VOLT_COLOR.v400,
};
const isU2 = (p: PropId): p is U2PropId => (U2_PROPS as readonly string[]).includes(p);

/** Sun and sky (D-107): the sun high in the south-west, so the usual cameras (from the south) see lit faces. */
const SUN = new THREE.Vector3(-0.45, 0.78, 0.43).normalize();
const HAZE = new THREE.Color(0xdbe6ee);
/** the fade of a part that is not in focus: towards the haze, so the world stays light (not darkened) */
const FADE = 0.62;
/** views farther than this keep the last shadow map (D-107) */
const SHADOW_DIST = 260; // D-108: 420 let a wide desktop view refresh shadows over the whole line (127 draw calls on high)

type P3 = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const rbox = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 2, r);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
/** a thin box between two points (tower members) */
function strut(a: P3, b: P3, w: number): THREE.BufferGeometry {
  const len = a.distanceTo(b), g = box(w, len, w);
  const q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize());
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, v(1, 1, 1)));
}
/** a sagging conductor between two points, as points */
function catenary(a: P3, b: P3, sag: number, n = 10): P3[] {
  const out: P3[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; out.push(a.clone().lerp(b, t).add(v(0, -4 * sag * t * (1 - t), 0))); }
  return out;
}
const tube = (pts: P3[], r: number, seg = 4) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), Math.max(2, pts.length * 2), r, seg, false);
const poly = (pts: [number, number][], y: number) => pts.map(([x, z]) => v(x, y, z));
/** a polyline path with its cumulative lengths (particles move along it) */
interface Path { pts: P3[]; acc: number[]; len: number }
function path(pts: P3[]): Path {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1]! + pts[i]!.distanceTo(pts[i - 1]!));
  return { pts, acc, len: acc[acc.length - 1]! };
}
function at(p: Path, d: number, out: P3): P3 {
  let i = 1; while (i < p.acc.length - 1 && p.acc[i]! < d) i++;
  const a = p.acc[i - 1]!, b = p.acc[i]!, k = b > a ? (d - a) / (b - a) : 0;
  return out.copy(p.pts[i - 1]!).lerp(p.pts[i]!, Math.min(1, Math.max(0, k)));
}
/**
 * Dots on one path of a flow: `n` on the flow's first (main) path and the same density on the others (the short wires
 * through a station get two or three, not as many as a whole line); `n = 0` means 0.22 a metre.
 */
const dotsOn = (f: { paths: { len: number }[]; n: number }, p: { len: number }) =>
  f.n ? Math.max(2, Math.round((f.n * p.len) / Math.max(1, f.paths[0]!.len))) : Math.max(4, Math.round(p.len * 0.22));
const smooth = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/** Station gantry conductor ends (gridStation turned by +90°: its local −z portal faces west). */
const gantry = (c: V3, side: 'w' | 'e'): P3[] => [17, 14, 11].map((lx) => v(c[0] + (side === 'w' ? -14 : 20), 10.4, c[2] - lx));

interface Flow { paths: Path[]; n: number; size: number; color: THREE.Color; speed: number }
interface PartLook { mats: THREE.Material[]; base: Map<THREE.Material, THREE.Color> }

export class JourneyScene {
  readonly stage: Stage;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private overlay: Overlay;
  private sun: THREE.DirectionalLight;
  private shadows = false;
  private parts = new Map<PartId, PartLook>();
  private dim = new Map<PartId, { k: number; target: number }>();
  private rings: THREE.Mesh[] = [];
  private tags = new Map<string, { el: HTMLElement; obj: CSS2DObject }>();
  private flows = new Map<FlowId, Flow>();
  private on = new Set<FlowId>();
  private dots = new Map<FlowId, THREE.Points>();
  private ac = false;
  private flowT = 0;
  private playing = true;
  private lights = { focus: { k: 0, target: 0 }, city: { k: 0, target: 0 } };
  private cables: { mat: THREE.MeshStandardMaterial; flow: FlowId; k: number }[] = [];
  private lamps!: THREE.InstancedMesh;
  private lampGroup: number[] = [];
  private lampOn: boolean | null = null;
  private houseLamps!: THREE.InstancedMesh;
  private houseLampState = [-1, -1];
  private flight: { p0: P3; p1: P3; t0: P3; t1: P3; s: number; ms: number; lift: number } | null = null;
  private target = v(0, 0, 0);
  private choiceEls = new Map<string, HTMLElement>();
  private view: View | null = null;
  /** seconds the camera has drifted on the current view (while playing, motion allowed) */
  private drift = 0;
  /** labels of the step, shown once the flight lands */
  private pending: { order: string[]; focus: string[] } | null = null;
  private black: THREE.DataTexture;
  private atlas: { a: THREE.Texture; b: THREE.Texture };
  private props: Props;
  /** Unit 2's close-up models (D-108) */
  private close: Closeups;
  /** the world's shadow casters: switched off while a close-up model shows, so its shadow pass stays small (D-108) */
  private casters: THREE.Object3D[] = [];
  private studio = false;
  private maxCalls = 0;

  get frames() { return this.stage.frames; }
  get tier() { return this.stage.tier; }
  get reduced() { return this.stage.reduced; }
  /** draw calls of the last frame, and the most in any frame so far (tests: the budget) */
  get calls() { return this.stage.renderer.info.render.calls; }
  get peakCalls() { return this.maxCalls; }
  get shadowsOn() { return this.shadows; }
  /** the fallback level this scene was built at */
  get level() { return Math.max(0, Math.floor(this.opts?.fallback ?? 0)); } // `opts` is not set yet while class fields initialise (footing)
  /** the last self-check (null until the first landing) */
  get health(): Diag3d | null { return this.report; }
  private shaderErrors: string[] = [];
  private report: Diag3d | null = null;
  private checkAt = 0;
  /** landings checked so far: the first three are (the first sun-shadow pass comes after the first landing) */
  private checks = 0;
  private checkDue = true;

  /** Level 2: every material the city kit patched (lit(): window shader, street-light map, height fog) goes back to plain three.js. */
  private plain() {
    const base = THREE.Material.prototype;
    this.scene.traverse((o) => {
      const ms = (o as THREE.Mesh).material;
      for (const m of (Array.isArray(ms) ? ms : ms ? [ms] : []) as THREE.Material[]) {
        if (m.onBeforeCompile === base.onBeforeCompile || !String(m.customProgramCacheKey()).startsWith('lit')) continue;
        m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; m.needsUpdate = true;
      }
    });
  }

  /**
   * After the first landing (no flight, a few frames drawn): did every program link, and is the lower half of the
   * picture more than one flat colour? Read right after the render, so no preserved drawing buffer is needed. Runs once.
   */
  private selfCheck() {
    if (!this.checkDue || this.flight || this.stage.frames < 3) return;
    if (!this.checkAt) { this.checkAt = this.stage.frames; return; }
    if (this.stage.frames < this.checkAt + 1) return;
    this.checkDue = false; this.checkAt = 0; this.checks++;
    const r = this.stage.renderer, gl = r.getContext();
    const bad = r.info.programs?.filter((p) => (p as unknown as { diagnostics?: { runnable: boolean } }).diagnostics?.runnable === false).length ?? 0;
    const fake = (this.opts.failBelow ?? -1) >= this.level;
    const errors = [...this.shaderErrors, ...(fake ? ['simulated shader failure (gs.dev.q3dFail)'] : [])];
    let pixels: Diag3d['pixels'] = 'skipped';
    try {
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(4 * 40), one = new Uint8Array(4);
      let k = 0;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) {
        gl.readPixels(Math.floor(((i + 0.5) / 8) * W), Math.floor(((j + 0.5) / 5) * H * 0.42), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
        px.set(one, 4 * k++);
      }
      pixels = flatPicture(px) ? 'flat' : 'ok';
    } catch { pixels = 'skipped'; }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    this.report = {
      at: new Date().toISOString(), renderer: String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), tier: this.stage.tier,
      fallback: this.level, errors, pixels, calls: this.maxCalls,
      note: bad ? `${bad} shader program(s) not runnable` : undefined,
    };
    const ok = !errors.length && !bad && pixels !== 'flat';
    if (!ok) this.checks = 99; // one failure is enough: the player rebuilds one level down
    this.opts.onHealth?.(ok, this.report);
  }

  constructor(host: HTMLElement, private opts: JourneyOpts) {
    this.stage = new Stage(host, { quality: opts.quality, toneMapping: THREE.NeutralToneMapping, exposure: 1.0 });
    const { w, h } = this.stage.size();
    this.camera = new THREE.PerspectiveCamera(45, w / h, 1, 12000);
    this.fitFov(w, h);
    this.overlay = new Overlay(host, w, h);
    this.scene.add(this.overlay.group);
    const cv = this.stage.canvas;
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', opts.name);
    cv.tabIndex = -1;
    cv.style.touchAction = 'pan-y pinch-zoom'; // no scroll trap: a finger on the scene scrolls the page (D-096)

    // the city kit's shared uniforms: no street-light map here (a black texel), feeder groups 1 (the focus street)
    // and 2 (the rest of the district) start dark; group 0 (plant and station buildings) is always lit. By day the
    // window glass reflects the sky (a light grey-blue) instead of the night's near black.
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.black.needsUpdate = true;
    U.uLm.value = this.black; U.uLmB.value.set(0, 0, 1, 1);
    U.uLv.value.fill(1); U.uLv.value[1] = 0; U.uLv.value[2] = 0;
    U.uGlass.value.set(0.2, 0.27, 0.34);
    this.atlas = windowAtlas(Rng.stream(7, 'journey'));
    U.uWinA.value = this.atlas.a; U.uWinB.value = this.atlas.b;

    this.sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
    this.props = new Props((o) => this.std(o));
    this.stage.probe(); // a slow GPU drops one tier before shadows are chosen
    this.setupShadows();
    this.close = new Closeups(this.shadows);
    this.build();
    if (this.level >= 2) this.plain();
    this.buildLabels();

    // shader errors are recorded (three's default only logs them): a failed program draws nothing, which is how a GPU can
    // show an empty, hazy world (D-108)
    this.stage.renderer.debug.onShaderError = (gl, prog, vs, fs) => {
      const log = [gl.getProgramInfoLog(prog), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs)].filter(Boolean).join(' | ').trim();
      this.shaderErrors.push(log || 'program did not link');
    };
    this.stage.draw = () => {
      this.stage.renderer.render(this.scene, this.camera);
      this.maxCalls = Math.max(this.maxCalls, this.stage.renderer.info.render.calls);
      this.overlay.render(this.scene, this.camera);
      this.selfCheck();
    };
    this.stage.onResize = (W, H) => { this.fitFov(W, H); this.sizeDots(); this.camera.updateProjectionMatrix(); this.overlay.setSize(W, H); if (this.step && !this.flight) { this.view = this.fit(this.step.view); this.place(this.view, 0); } };
    this.stage.onFrame(this.tick);
    this.sizeDots();
  }

  /** Sun shadows only where the tier affords them: soft 2048² on high, 1024² on medium, none on low (D-107). */
  private setupShadows() {
    const r = this.stage.renderer, t = this.stage.tier;
    this.shadows = t !== 'low' && this.level < 1;
    r.shadowMap.enabled = this.shadows;
    if (!this.shadows) return;
    // PCF on every tier, softened by `radius` on high. three r187 removed PCFSoftShadowMap: asking for it made the first
    // shadow pass switch the type and recompile every material in the middle of a flight, after which the world drew
    // as empty haze on real GPUs (the owner's 1.8.0 report, reproduced on Mesa lavapipe; D-108)
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false;
    const s = t === 'high' ? 2048 : 1024;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(s, s);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.6;
    this.sun.shadow.radius = t === 'high' ? 3 : 1;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 3000;
  }

  /**
   * The shadow camera covers the area around what the camera looks at (sized by the view), snapped to texels. Only
   * views closer than SHADOW_DIST (260 m) refresh it: shadows read there, and a far view keeps the last (still correct) map instead of
   * one shadow pass over the whole world, which would double that frame's draw calls.
   */
  private fitShadow(t: P3, dist: number) {
    if (!this.shadows || dist > SHADOW_DIST) return;
    const half = Math.min(300, Math.max(40, dist * 0.85)), c = this.sun.shadow.camera;
    const texel = (2 * half) / this.sun.shadow.mapSize.x;
    const cx = Math.round(t.x / texel) * texel, cz = Math.round(t.z / texel) * texel;
    c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.updateProjectionMatrix();
    this.sun.target.position.set(cx, 0, cz);
    this.sun.position.set(cx + SUN.x * 1200, SUN.y * 1200, cz + SUN.z * 1200);
    this.sun.target.updateMatrixWorld(); this.sun.updateMatrixWorld();
    this.stage.renderer.shadowMap.needsUpdate = true;
  }

  /** Dots keep a constant size in CSS pixels: their point size follows the renderer's current pixel ratio. */
  private sizeDots() {
    const px = this.stage.renderer.getPixelRatio();
    for (const [id, pts] of this.dots) (pts.material as THREE.PointsMaterial).size = this.flows.get(id)!.size * px;
  }

  /** Portrait phones keep the same width of the world in view: the horizontal field of view is held at 64°. */
  private fitFov(w: number, h: number) {
    const a = w / Math.max(1, h);
    this.camera.aspect = a;
    const hf = (64 * Math.PI) / 180;
    // landscape (desktop) stages keep at least 48° vertically: tall models were cut at the top at 38° (D-108 desktop QA)
    this.camera.fov = Math.min(82, Math.max(a > 1 ? 48 : 38, (2 * Math.atan(Math.tan(hf / 2) / a) * 180) / Math.PI));
    this.camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- the world
  private std(o: THREE.MeshStandardMaterialParameters) { const m = new THREE.MeshStandardMaterial(o); return this.level >= 2 ? m : lit(m); }
  private look(id: PartId, mats: Iterable<THREE.Material>) {
    const L: PartLook = this.parts.get(id) ?? { mats: [], base: new Map() };
    for (const m of mats) {
      if (L.base.has(m)) continue;
      const sm = m as THREE.MeshStandardMaterial;
      L.mats.push(m); L.base.set(m, sm.color ? sm.color.clone() : new THREE.Color(1, 1, 1));
    }
    this.parts.set(id, L);
    if (!this.dim.has(id)) this.dim.set(id, { k: 0, target: 0 });
  }
  /** Merge a batch into meshes; casters cast sun shadows on the tiers that have them. */
  private flush(b: Batch, id: PartId | null, cast = true) {
    const meshes = b.flush(this.scene, { cast: cast && this.shadows, receive: this.shadows });
    if (id) this.look(id, meshes.map((m) => m.material as THREE.Material));
    return meshes;
  }

  private build() {
    const sc = this.scene;
    sc.fog = new THREE.FogExp2(HAZE.getHex(), 0.00026);
    sc.add(this.sky());
    sc.add(new THREE.HemisphereLight(0xd8e9ff, 0xcdb48c, 1.35));
    sc.add(this.sun, this.sun.target);
    if (this.stage.tier !== 'low' && this.level < 1) this.stage.roomEnv(sc, 0.3);

    this.buildGround();
    this.buildPlant();
    this.buildLines();
    for (const [id, c] of [['bulk', STATION_BULK], ['sub', STATION_SUB]] as [PartId, V3][]) {
      const b = new Batch(), M = equipMats('day');
      const facade = lit(this.std({ color: 0xeee6d6, vertexColors: true, roughness: 0.9 }), { facade: true });
      gridStation(b, M, facade, M4(c[0], 0, c[2], Math.PI / 2), []);
      this.flush(b, id);
    }
    this.buildRing();
    this.buildHouses();
    this.buildFlows();
    if (this.shadows) sc.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.castShadow) this.casters.push(o); });
    this.props.group.traverse((o) => { o.castShadow = this.shadows; });
    sc.add(this.props.group, this.close.group);
    // highlight rings (one per focus part, at most two)
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb000, transparent: true, opacity: 0.9, depthWrite: false, fog: false, toneMapped: false }));
      m.visible = false; m.renderOrder = 2; sc.add(m); this.rings.push(m);
    }
  }

  /** Daytime sky: deep blue at the zenith to a pale haze at the horizon, a warm glow and disc towards the sun. */
  private sky(): THREE.Mesh {
    const lin = (c: number) => new THREE.Color(c);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uSun: { value: SUN.clone() }, uZen: { value: lin(0x3f7fc6) }, uHor: { value: HAZE.clone() }, uGlow: { value: lin(0xfff0d2) } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: `uniform vec3 uSun; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGlow; varying vec3 vD;
        void main(){
          vec3 d = normalize(vD); float h = max(d.y, 0.0);
          vec3 col = mix(uHor, uZen, pow(smoothstep(0.0, 0.62, h), 0.8));
          float s = max(dot(d, uSun), 0.0);
          col = mix(col, uGlow, pow(s, 12.0) * 0.55 + pow(s, 600.0));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), mat);
    m.renderOrder = -10; m.frustumCulled = false;
    return m;
  }

  /** Sand with a fine grain, the district's paving, asphalt roads with kerbs and markings, low hills in the haze. */
  private buildGround() {
    const sc = this.scene, rng = Rng.stream(5, 'journey-ground');
    const grain = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d')!;
      g.fillStyle = '#ecdcb9'; g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 900; i++) { const t = rng.next(); g.fillStyle = t < 0.5 ? 'rgba(176,146,98,0.22)' : 'rgba(255,248,230,0.3)'; g.fillRect(rng.next() * 128, rng.next() * 128, 1 + rng.next() * 3, 1 + rng.next() * 2); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
      return t;
    })();
    // large, soft patches of darker and lighter sand (an AO map with its own, much larger repeat): the plain reads as
    // ground, not as a flat colour, from the whole view
    const patches = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d')!;
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 60; i++) {
        const x = rng.next() * 128, y = rng.next() * 128, r = 6 + rng.next() * 22, k = 0.55 + rng.next() * 0.35;
        for (const [dx, dy] of [[0, 0], [128, 0], [-128, 0], [0, 128], [0, -128]]) {
          const gr = g.createRadialGradient(x + dx!, y + dy!, 0, x + dx!, y + dy!, r);
          gr.addColorStop(0, `rgba(${Math.round(255 * k)},${Math.round(255 * k)},${Math.round(255 * k)},0.8)`); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.fillRect(x + dx! - r, y + dy! - r, 2 * r, 2 * r);
        }
      }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.035, 0.035);
      return t;
    })();
    const sand = this.std({ map: grain, aoMap: patches, aoMapIntensity: 0.9, roughness: 1 });
    const pave = this.std({ color: 0xdcd5c7, roughness: 0.95 }), road = this.std({ color: 0x55595f, roughness: 0.9 });
    const kerb = this.std({ color: 0xece6da, roughness: 0.9 }), mark = this.std({ color: 0xf8f9fa, roughness: 0.8 });
    const yard = this.std({ color: 0xd9d1c1, roughness: 0.95 });
    const G = new Batch();
    const flat = (m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => G.add(m, new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), M4((x0 + x1) / 2, y, (z0 + z1) / 2));
    const sandG = new THREE.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2);
    sandG.attributes.uv!.array.forEach((_, i, a) => { (a as Float32Array)[i] = a[i]! * 400; });
    G.add(sand, sandG, M4(-1000, 0, 0));
    flat(pave, -150, 245, -120, 125, 0.05);
    flat(yard, -880, -700, -70, 70, 0.04); // the plant's yard
    for (const [x0, x1, z0, z1] of [[-136, 215, 34, 46], [-136, 215, -72, -60], [-136, -124, -72, 46], [166, 178, -72, 46], [-10, 172, 80, 90], [-160, -136, 0, 30]] as number[][]) {
      flat(road, x0!, x1!, z0!, z1!, 0.08);
      const along = x1! - x0! > z1! - z0!;
      if (along) { flat(kerb, x0!, x1!, z0! - 1, z0!, 0.12); flat(kerb, x0!, x1!, z1!, z1! + 1, 0.12); for (let x = x0! + 3; x < x1! - 3; x += 9) flat(mark, x, x + 4.5, (z0! + z1!) / 2 - 0.15, (z0! + z1!) / 2 + 0.15, 0.1); }
      else { flat(kerb, x0! - 1, x0!, z0!, z1!, 0.12); flat(kerb, x1!, x1! + 1, z0!, z1!, 0.12); for (let z = z0! + 3; z < z1! - 3; z += 9) flat(mark, (x0! + x1!) / 2 - 0.15, (x0! + x1!) / 2 + 0.15, z, z + 4.5, 0.1); }
    }
    // a service track under the lines; a highway north of everything, with its markings (structure in the whole view)
    flat(this.std({ color: 0xd8c49c, roughness: 1 }), -700, -160, -5, 5, 0.03);
    flat(road, -1400, 900, -178, -160, 0.08); flat(kerb, -1400, 900, -179, -178, 0.12); flat(kerb, -1400, 900, -160, -159, 0.12);
    for (let x = -1396; x < 896; x += 12) flat(mark, x, x + 6, -169.2, -168.8, 0.1);
    flat(road, -12, 6, -160, -120, 0.08); flat(road, -720, -706, -160, -70, 0.08);
    this.flush(G, null, false);
    // low hills far out in the haze: they give the horizon a shape (one mesh)
    const hills: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2 + rng.next() * 0.15, r = 2900 + rng.next() * 900, hgt = 35 + rng.next() * 90, w = 700 + rng.next() * 900;
      hills.push(new THREE.SphereGeometry(1, 16, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(w, hgt, w * 0.35).rotateY(Math.PI / 2 - a).translate(-400 + Math.cos(a) * r, -hgt * 0.15, Math.sin(a) * r));
    }
    const hm = new THREE.Mesh(mergeGeometries(hills), this.std({ color: 0xdcc49a, roughness: 1 }));
    sc.add(hm);
    // desert scrub: low olive bushes scattered over the plain, away from the network (one instanced mesh)
    const bush = new THREE.IcosahedronGeometry(1, 0).scale(1, 0.55, 1).translate(0, 0.35, 0);
    const spots: THREE.Matrix4[] = [];
    while (spots.length < 420) {
      const x = -1300 + rng.next() * 2100, z = -700 + rng.next() * 1300;
      const nearLine = x > -880 && x < -150 && Math.abs(z) < 60, inTown = x > -170 && x < 260 && z > -190 && z < 190, inYard = x > -890 && x < -690 && Math.abs(z) < 120;
      const onPad = x > -40 && x < 140 && z > 130 && z < 240; // Unit 2's close-up pad (D-108)
      if (nearLine || inTown || inYard || onPad || Math.abs(z + 169) < 14) continue;
      spots.push(M4(x, 0, z, rng.next() * 6, 0.9 + rng.next() * 2.2));
    }
    const scrub = new THREE.InstancedMesh(bush, this.std({ color: 0x8a8a52, roughness: 1, flatShading: true }), spots.length);
    spots.forEach((m, i) => scrub.setMatrixAt(i, m));
    scrub.castShadow = this.shadows;
    sc.add(scrub);
  }

  /** A thermal plant that reads at a glance: turbine hall, boiler blocks, two tall banded chimneys, fuel tanks, a wall. */
  private buildPlant() {
    const b = new Batch();
    const clad = this.std({ color: 0xdfe4e8, roughness: 0.7 }), rib = this.std({ color: 0xc3cbd2, roughness: 0.7 });
    const glass = this.std({ color: 0x8fb0c6, roughness: 0.25, metalness: 0.1 }), concrete = this.std({ color: 0xdcd6cc, roughness: 0.9 });
    const red = this.std({ color: 0xc92a2a, roughness: 0.6 }), white = this.std({ color: 0xf8f9fa, roughness: 0.7 });
    const boiler = this.std({ color: 0xcfd5da, roughness: 0.75 }), pipe = this.std({ color: 0x9aa4ad, roughness: 0.5 });
    const wall = this.std({ color: 0xece3d0, roughness: 0.9 });
    const facade = lit(this.std({ color: 0xf1e9d8, vertexColors: true, roughness: 0.9 }), { facade: true });
    const [hx, , hz] = PLANT.hall;
    b.add(clad, box(62, 30, 40), M4(hx, 15, hz));
    for (let x = -28; x <= 28; x += 4) b.add(rib, box(0.6, 30, 40.4), M4(hx + x, 15, hz)); // cladding ribs
    b.add(glass, box(58, 3, 40.6), M4(hx, 24, hz)); // window band
    b.add(rib, box(64, 1.4, 42), M4(hx, 30.6, hz));
    b.add(clad, box(30, 18, 26), M4(hx + 40, 9, hz - 26));
    b.add(glass, box(26, 2, 26.6), M4(hx + 40, 13, hz - 26));
    b.add(facade, facadeBox(16, 6.8, 12, hx - 10, 0, hz + 30, 3.5, [2, 3], new THREE.Color(0xf1e9d8), 0)); // control building
    // boiler blocks in front of the chimneys, with a pipe rack to the hall
    for (const [sx, , sz] of PLANT.stacks) {
      b.add(boiler, box(16, 26, 16), M4(sx + 14, 13, sz));
      b.add(rib, box(16.4, 1.2, 16.4), M4(sx + 14, 26.6, sz));
      b.add(pipe, new THREE.CylinderGeometry(1.4, 1.4, 14, 12).rotateZ(Math.PI / 2), M4(sx + 7, 20, sz));
      b.add(concrete, new THREE.CylinderGeometry(3.2, 4.4, 80, 24).translate(0, 40, 0), M4(sx, 0, sz));
      for (const [y, m] of [[64, red], [68, white], [72, red], [76, white]] as [number, THREE.Material][]) b.add(m, new THREE.CylinderGeometry(3.32, 3.38, 4, 24).translate(0, y, 0), M4(sx, 0, sz));
    }
    // two fuel tanks behind the hall
    for (const x of [-850, -818]) { b.add(white, new THREE.CylinderGeometry(11, 11, 13, 32).translate(0, 6.5, 0), M4(x, 0, -52)); b.add(rib, new THREE.CylinderGeometry(11.2, 11.2, 0.8, 32).translate(0, 9, 0), M4(x, 0, -52)); }
    // the yard's wall
    for (const [x, z, w, d] of [[-790, -70, 180, 0.6], [-790, 70, 180, 0.6], [-880, 0, 0.6, 140], [-700, -40, 0.6, 60], [-700, 40, 0.6, 60]] as number[][]) b.add(wall, box(w!, 2.6, d!), M4(x!, 1.3, z!));
    // generator bus duct from the hall to the step-up transformer
    b.add(pipe, box(30, 1.6, 1.6), M4(hx + 47, 6, 0));
    this.flush(b, 'plant');
    // step-up transformer: tank, radiators, conservator, three tall HV bushings (×1.6 of the grid station's units)
    const g = new Batch(), M = equipMats('day'), s = 1.6, [gx, , gz] = PLANT.gsu;
    const A = (m: THREE.Material, geo: THREE.BufferGeometry, x: number, y: number, z: number) => g.add(m, geo, M4(gx + x * s, y * s, gz + z * s, 0, s));
    A(M.concrete, box(8, 0.4, 6), 0, 0.2, 0);
    A(M.tank, rbox(5.4, 3.6, 3.2, 0.08), 0, 2.2, 0);
    A(M.tank, box(5.8, 0.25, 3.6), 0, 4.1, 0);
    A(M.tank, new THREE.CylinderGeometry(0.55, 0.55, 3.6, 16).rotateZ(Math.PI / 2), 0, 5, -1.2);
    for (const side of [1, -1]) for (let f = 0; f < 10; f++) A(M.tank, box(0.05, 2.8, 1.0), -2.2 + f * 0.48, 2.1, side * 2.15);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) A(M.porcelain, new THREE.CylinderGeometry(i % 2 ? 0.12 : 0.2, i % 2 ? 0.12 : 0.2, 0.22, 12), 1.4, 4.4 + i * 0.22, -1.3 + k * 1.3);
    this.flush(g, 'gsu');
  }

  /** Lattice towers and their three conductors, plant → bulk station (380 kV) and bulk → grid substation (132 kV). */
  private buildLines() {
    const lines: { id: PartId; xs: number[]; h: number; arm: number; r: number; from: P3[]; to: P3[] }[] = [
      { id: 'line380', xs: TOWERS_380, h: 44, arm: 9, r: 0.32, from: [-1.3, 0, 1.3].map((dz) => v(PLANT.gsu[0] + 1.4 * 1.6, 9.2, dz * 1.6)), to: gantry(STATION_BULK, 'w') },
      { id: 'line132', xs: TOWERS_132, h: 32, arm: 6, r: 0.24, from: gantry(STATION_BULK, 'e'), to: gantry(STATION_SUB, 'w') },
    ];
    this.phases = {};
    for (const L of lines) {
      const b = new Batch();
      const steel = this.std({ color: 0xb4bcc4, roughness: 0.55 }), wire = this.std({ color: 0x7c838a, roughness: 0.45 });
      const glass = this.std({ color: 0x7fa39a, roughness: 0.3 });
      const ya = L.h - 6, yc = ya - 3.2;
      for (const x of L.xs) {
        const leg = (sx: number, sz: number) => [v(x + sx * 4.5, 0, sz * 4.5), v(x + sx * 1.1, L.h, sz * 1.1)] as const;
        const legs = [leg(1, 1), leg(1, -1), leg(-1, -1), leg(-1, 1)];
        const pt = (l: readonly [P3, P3], y: number) => l[0].clone().lerp(l[1], y / L.h);
        for (const l of legs) b.add(steel, strut(l[0], l[1], 0.42));
        for (let y = 0; y < L.h - 2; y += 6) for (let i = 0; i < 4; i++) {
          const a = legs[i]!, c = legs[(i + 1) % 4]!;
          b.add(steel, strut(pt(a, y), pt(c, y + 6), 0.18)); b.add(steel, strut(pt(c, y), pt(a, y + 6), 0.18));
          b.add(steel, strut(pt(a, y + 6), pt(c, y + 6), 0.2));
        }
        b.add(steel, box(1.1, 1.1, 2 * L.arm + 3), M4(x, ya, 0));
        b.add(steel, strut(v(x, L.h, 0), v(x, L.h + 5, 0), 0.4));
        for (const z of [-L.arm, 0, L.arm]) b.add(glass, new THREE.CylinderGeometry(0.28, 0.28, 3.2, 8).translate(0, -1.6, 0), M4(x, ya, z));
        for (const sx of [1, -1]) for (const sz of [1, -1]) b.add(this.footing, box(1.8, 0.5, 1.8), M4(x + sx * 4.5, 0.25, sz * 4.5));
      }
      // conductors, span by span, and the particles' path of each phase
      const ph: P3[][] = [[], [], []];
      for (let k = 0; k < 3; k++) {
        const stops = [L.from[k]!, ...L.xs.map((x) => v(x, yc, [-L.arm, 0, L.arm][k]!)), L.to[k]!];
        for (let i = 0; i + 1 < stops.length; i++) {
          const a = stops[i]!, c = stops[i + 1]!, sag = Math.min(5, a.distanceTo(c) / 22);
          const pts = catenary(a, c, sag);
          b.add(wire, tube(pts, L.r));
          ph[k]!.push(...(i === 0 ? pts : pts.slice(1)));
        }
      }
      this.phases[L.id] = ph;
      this.flush(b, L.id);
    }
  }
  private phases: Partial<Record<PartId, P3[][]>> = {};
  private footing = this.std({ color: 0xd2cbbd, roughness: 0.95 });

  private ring: { a: P3[]; b: P3[]; link: P3[]; lv: P3[][] } = { a: [], b: [], link: [], lv: [] };
  private buildRing() {
    // kiosks: R2 is the focus (rmu + dtx); the others belong to the ring
    const M2 = equipMats('day'), Mo = equipMats('day');
    const flags: THREE.Matrix4[] = [], lamps: THREE.Matrix4[] = [];
    const b2 = new Batch(), bo = new Batch();
    for (const k of KIOSKS) {
      const r = rmuKiosk(k.id === 'R2' ? b2 : bo, k.id === 'R2' ? M2 : Mo, M4(k.at[0], 0, k.at[2], k.ry, KIOSK_S));
      flags.push(...r.flags); lamps.push(r.lamp);
    }
    this.flush(b2, 'rmu'); this.look('dtx', this.parts.get('rmu')!.mats);
    this.flush(bo, 'ring');
    this.lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05 * KIOSK_S * 1.6, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), lamps.length);
    lamps.forEach((m, i) => { this.lamps.setMatrixAt(i, m); this.lamps.setColorAt(i, LAMP_OFF); });
    const fl = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075), new THREE.MeshBasicMaterial({ color: 0xffffff }), flags.length);
    // SEC position flags: ring switches closed (red), except R4's switch towards R3, the open point (green)
    flags.forEach((m, i) => { fl.setMatrixAt(i, m); fl.setColorAt(i, new THREE.Color(i === 9 ? 0x1f9d55 : 0xc8102e)); });
    this.scene.add(this.lamps, fl);

    // 13.8 kV ring: path A (R1, R2, R3), path B (R5, R4), the open link R3-R4; underground, drawn on the surface
    const det = (x: number, z: number, dz: number): [number, number][] => [[x - 6, z], [x + 1.9, z + dz], [x + 3.9, z + dz], [x + 12, z]];
    const A: [number, number][] = [[-157, 22], [-130, 22], [-130, 40], ...det(-40, 40, 5), ...det(60, 40, 5), ...det(160, 40, 5)];
    const B: [number, number][] = [[-157, 6], [-130, 6], [-130, -60], ...det(40, -60, 9), ...det(160, -60, 9)];
    const link: [number, number][] = [[172, 40], [172, -60]];
    this.ring = { a: poly(A, 0.45), b: poly(B, 0.45), link: poly(link, 0.45), lv: [] };
    const c138 = new THREE.Color(VOLT_COLOR.v138), c400 = new THREE.Color(VOLT_COLOR.v400);
    const mv = this.std({ color: c138, emissive: c138, emissiveIntensity: 0.05, roughness: 0.5 });
    const off = this.std({ color: 0x9aa5b1, roughness: 0.5 });
    const rb = new Batch();
    rb.add(mv, tube(this.ring.a, 0.45)); rb.add(mv, tube(this.ring.b, 0.45)); rb.add(off, tube(this.ring.link, 0.45));
    this.flush(rb, 'ring', false);
    this.cables.push({ mat: mv, flow: 'mv', k: 0 });
    // LV: riser from the transformer side of R2, across the street, mains along both pavements
    const kx = PARTS.dtx.at[0];
    const riser = poly([[kx, 48], [kx, 78], [kx, 92]], 0.35);
    const mains = [poly([[kx, 78], [3, 78]], 0.35), poly([[kx, 78], [157, 78]], 0.35), poly([[kx, 92], [3, 92]], 0.35), poly([[kx, 92], [157, 92]], 0.35)];
    this.ring.lv = [poly([[kx, 48], [kx, 78]], 0.35), poly([[kx, 78], [kx, 92]], 0.35), ...mains];
    const lvm = this.std({ color: c400, emissive: c400, emissiveIntensity: 0.05, roughness: 0.5 });
    const lb = new Batch();
    lb.add(lvm, tube(riser, 0.38));
    for (const m of mains) lb.add(lvm, tube(m, 0.34));
    for (const h of FOCUS_HOUSES) lb.add(lvm, tube([v(h.x, 0.35, h.z < STREET ? 78 : 92), v(h.x, 0.35, h.z < STREET ? 76 : 94)], 0.26));
    this.flush(lb, 'lv', false);
    this.cables.push({ mat: lvm, flow: 'lv', k: 0 });
  }

  /**
   * Riyadh-style villas: two or three floors with windows (the facade shader), a parapet and a roof stair, a walled
   * plot with a gate and a lamp beside it, palms in the yards and street lights along the focus street. The lamps
   * (one instanced mesh) light with their street (the focus street, group 1; the rest, group 2).
   */
  private buildHouses() {
    const rng = Rng.stream(11, 'journey-houses');
    const tints = [0xf3ecdc, 0xeadcc0, 0xf7f2e8, 0xe6d3b2, 0xefe2c9];
    const mk = () => lit(this.std({ color: 0xffffff, vertexColors: true, roughness: 0.92 }), { facade: true });
    const focus = mk(), city = mk(), roof = this.std({ color: 0xe9e3d6, roughness: 0.95 }), wallM = this.std({ color: 0xd9c9aa, roughness: 0.95 });
    const gate = this.std({ color: 0x5c4a3a, roughness: 0.7 }), pole = this.std({ color: 0x9aa1a8, roughness: 0.6 });
    const bf = new Batch(), bc = new Batch(), bw = new Batch();
    const lampAt: { m: THREE.Matrix4; g: number }[] = [], palms: THREE.Matrix4[] = [], blobs: THREE.BufferGeometry[] = [];
    const blob = (x: number, z: number, w: number, d: number) => blobs.push(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, 0.11, z));
    const house = (b: Batch, m: THREE.Material, x: number, z: number, g: number, floors = 2) => {
      const tint = new THREE.Color(tints[rng.int(0, tints.length - 1)]!);
      const hh = floors * 3.4, front = z < STREET && z > 0 ? 1 : -1; // the gate faces the street
      b.add(m, facadeBox(14, hh, 12, x, 0, z, 3.5, [rng.int(0, 7), rng.int(0, 7)], tint, g));
      b.add(roof, box(14.2, 0.3, 12.2), M4(x, hh + 0.15, z));
      for (const [dx, dz, w, d] of [[0, 6, 14.4, 0.3], [0, -6, 14.4, 0.3], [7, 0, 0.3, 12.4], [-7, 0, 0.3, 12.4]] as number[][]) b.add(m, facadeBox(w!, 0.9, d!, x + dx!, hh, z + dz!, 3.5, [0, 0], tint, g, { noWin: true }));
      b.add(m, facadeBox(5, 3, 5, x - 3, hh + 0.3, z - 2, 2.5, [0, 0], tint, g, { noWin: true }));
      // the plot's wall (2 m) with a gate towards the street, and a lamp beside the gate
      const pw = 9.5, pd = 8, gz = z + front * pd;
      for (const [dx, dz, w, d] of [[0, -front * pd, 2 * pw, 0.4], [-pw, 0, 0.4, 2 * pd], [pw, 0, 0.4, 2 * pd], [-5.75, front * pd, 7.5, 0.4], [5.75, front * pd, 7.5, 0.4]] as number[][]) bw.add(wallM, box(w!, 2, d!), M4(x + dx!, 1, z + dz!));
      bw.add(gate, box(3.8, 1.8, 0.25), M4(x, 0.9, gz));
      lampAt.push({ m: M4(x + 2.4, 2.3, gz + front * 0.35), g });
      if (rng.next() < 0.75) palms.push(M4(x + (rng.next() < 0.5 ? -6.5 : 6.5), 0, z + front * 5.6, rng.next() * 6, 0.8 + rng.next() * 0.35));
      blob(x, z, 17, 15);
    };
    for (const h of FOCUS_HOUSES) house(bf, focus, h.x, h.z, 1);
    for (const x of [-110, -88, -66, 190, 212]) for (const z of [70, 100]) house(bc, city, x, z, 2);
    for (let x = -110; x <= 210; x += 24) for (const z of [-30, -88]) house(bc, city, x, z, 2, z === -88 && x % 48 === 0 ? 4 : 2);
    for (const [x, z] of [[-100, 10], [-70, 10], [200, 10], [220, -10], [110, 10], [10, 10]] as [number, number][]) house(bc, city, x, z, 2, 3);
    // street lights along the focus street (their lamps light with the street)
    for (let x = 0; x <= 160; x += 32) for (const z of [79.2, 90.8]) {
      bw.add(pole, new THREE.CylinderGeometry(0.12, 0.18, 8, 8).translate(0, 4, 0), M4(x, 0, z));
      bw.add(pole, box(0.2, 0.2, 2), M4(x, 8, z + (z < STREET ? 1 : -1)));
      lampAt.push({ m: M4(x, 7.8, z + (z < STREET ? 1.9 : -1.9)), g: 1 });
    }
    this.flush(bf, 'homes'); this.look('lv', this.parts.get('homes')!.mats);
    this.flush(bc, 'ring');
    this.flush(bw, null);
    // contact shadows under the buildings and the kiosks (every tier): one soft quad each, one draw call
    for (const k of KIOSKS) blob(k.at[0], k.at[2], 13, 8);
    for (const c of [STATION_BULK, STATION_SUB]) blob(c[0], c[2], 52, 70);
    blob(PLANT.hall[0], 0, 80, 58);
    const soft = new THREE.CanvasTexture((() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 6, 32, 32, 32);
      r.addColorStop(0, 'rgba(60,45,25,0.55)'); r.addColorStop(1, 'rgba(60,45,25,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      return c;
    })());
    this.stage.own(soft);
    const bm = new THREE.Mesh(mergeGeometries(blobs), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, opacity: this.shadows ? 0.6 : 1 }));
    bm.renderOrder = 1; this.scene.add(bm);
    // lamps: off (a pale glass) by day, warm when their street has power
    this.houseLamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), lampAt.length);
    lampAt.forEach((l, i) => { this.houseLamps.setMatrixAt(i, l.m); this.houseLamps.setColorAt(i, HOUSE_LAMP_OFF); this.lampGroup.push(l.g); });
    this.scene.add(this.houseLamps);
    // palms: a curved trunk and a crown of fronds, vertex-coloured, one instanced mesh
    const trunk = new THREE.CylinderGeometry(0.25, 0.38, 7, 7).translate(0, 3.5, 0);
    const parts = [paintGeo(trunk, 0x8a6a48)];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2, fr = new THREE.BoxGeometry(0.5, 0.12, 4.2).translate(0, 0, 2.1).rotateX(0.5).rotateY(a).translate(0, 7, 0);
      parts.push(paintGeo(fr, k % 2 ? 0x4f7a3a : 0x5e8c45));
    }
    const palm = new THREE.InstancedMesh(mergeGeometries(parts), this.std({ vertexColors: true, roughness: 0.8 }), palms.length);
    palms.forEach((m, i) => palm.setMatrixAt(i, m));
    palm.castShadow = this.shadows;
    this.scene.add(palm);
  }

  // ---------------------------------------------------------------- flows of particles
  private buildFlows() {
    const ph = (id: PartId) => (this.phases[id] ?? []).map((p) => path(p));
    const gsuIn = v(PLANT.gsu[0] - 4, 6, 0);
    // inside the stations, the gantry wires join the west portal to the east portal
    const through = (c: V3) => gantry(c, 'w').map((w, k) => path([w, gantry(c, 'e')[k]!]));
    const P = { ...propFlows(), ...setFlows() };
    // density stands for current: at the same power, current falls as the voltage rises (I = P / V)
    const F = (id: FlowId, paths: Path[], n: number, size: number, speed: number) => this.flows.set(id, { paths, n, size, color: new THREE.Color(FLOW_COLOR[id]), speed });
    F('gen', [path([v(PLANT.hall[0] + 30, 6, 0), gsuIn])], 16, 10, 7);
    F('hv380', [...ph('line380'), ...through(STATION_BULK)], 8, 11, 38);
    F('hv132', [...ph('line132'), ...through(STATION_SUB)], 9, 10, 26);
    F('mv', [path(this.ring.a), path(this.ring.b)], 26, 9, 14);
    F('lv', this.ring.lv.map(path), 0, 8, 6);
    F('water', P.water!.map(path), 30, 9, 9);
    F('bench138', P.bench138!.map(path), 34, 9, 10);
    F('bench132', P.bench132!.map(path), 4, 9, 10);
    F('set138', P.set138!.map(path), 16, 9, 7);
    F('set400', P.set400!.map(path), 18, 8, 5);
    // one point cloud per flow: round dots with a white rim (drawn by the dot shader), of a constant size on screen,
    // so they read on sand and on sky
    const rim = document.createElement('canvas'); rim.width = rim.height = 64;
    const rg = rim.getContext('2d')!;
    rg.beginPath(); rg.arc(32, 32, 31, 0, Math.PI * 2); rg.fillStyle = '#ffffff'; rg.fill();
    const tex = this.stage.own(new THREE.CanvasTexture(rim));
    const px = this.stage.renderer.getPixelRatio();
    for (const [id, f] of this.flows) {
      const count = f.paths.reduce((s, p) => s + dotsOn(f, p), 0);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(g, dotMaterial(f.color, f.size * px, tex));
      pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 3;
      this.scene.add(pts); this.dots.set(id, pts);
    }
  }

  private placeDots() {
    const p = v(0, 0, 0);
    // alternating current: each dot swings about its place (slowed: one swing every two seconds, enlarged to show)
    const swing = Math.sin(this.flowT * Math.PI);
    for (const [id, pts] of this.dots) {
      pts.visible = this.on.has(id);
      if (!pts.visible) continue;
      const f = this.flows.get(id)!, a = pts.geometry.attributes.position as THREE.BufferAttribute;
      const ac = this.ac && id !== 'water';
      let i = 0;
      for (const P of f.paths) {
        const n = dotsOn(f, P), gap = P.len / n;
        for (let j = 0; j < n; j++) {
          const d = ac ? (j + 0.5) * gap + swing * gap * 0.42 : ((j / n) * P.len + this.flowT * f.speed) % P.len;
          at(P, d, p); a.setXYZ(i++, p.x, p.y, p.z);
        }
      }
      a.needsUpdate = true;
    }
  }

  // ---------------------------------------------------------------- labels and choices
  private tagEl(id: string, text: string, cls: string, volt?: VoltId) {
    const el = document.createElement('div');
    el.className = `jr-tag${cls}`;
    el.dataset.id = id; el.setAttribute('aria-hidden', 'true'); // the caption and the step list say the same in text
    // a pure value («380 kV») reads left to right; a chip with Arabic words keeps the page's direction (review r2 m-1)
    el.dir = volt && !/[\u0600-\u06FF]/.test(text) ? 'ltr' : document.documentElement.dir || 'auto';
    if (volt) el.style.setProperty('--vc', VOLT_COLOR[volt]);
    isolate(el, text);
    return el;
  }
  private buildLabels() {
    for (const id of Object.keys(LABEL_AT) as LabelId[]) {
      const volt = VOLT_OF[id];
      const el = this.tagEl(id, this.opts.labels[id], volt ? ' volt' : '', volt);
      const obj = new CSS2DObject(el); obj.position.set(...LABEL_AT[id]); obj.visible = false;
      this.overlay.group.add(obj);
      this.tags.set(id, { el, obj });
    }
  }
  /**
   * A lesson's own label (D-107), made the first time a step shows it. Steps may reuse an id with other text or another
   * voltage («I = 725 A», then «I = 75.8 A»): the label is then rewritten, never shown stale.
   */
  private lessonTag(t: Tag) {
    const key = `t:${t.id}`, text = t.text[this.opts.lang];
    const cls = t.volt ? ' volt' : t.kind === 'analogy' ? ' analogy' : t.kind === 'value' ? ' value' : '';
    let x = this.tags.get(key);
    if (!x) {
      const el = this.tagEl(key, text, cls, t.volt);
      const obj = new CSS2DObject(el); obj.visible = false;
      this.overlay.group.add(obj);
      x = { el, obj }; this.tags.set(key, x);
    } else if (x.el.dataset.text !== text || x.el.dataset.cls !== cls + (t.volt ?? '')) {
      x.el.className = `jr-tag${cls}`;
      x.el.dir = t.volt && !/[\u0600-\u06FF]/.test(text) ? 'ltr' : document.documentElement.dir || 'auto';
      if (t.volt) x.el.style.setProperty('--vc', VOLT_COLOR[t.volt]); else x.el.style.removeProperty('--vc');
      isolate(x.el, text);
      this.widths.delete(key);
    }
    x.el.dataset.text = text; x.el.dataset.cls = cls + (t.volt ?? '');
    x.obj.position.set(...t.at);
    return key;
  }

  /** Show the in-scene choices of a check (null removes them); `marks` colours the answered ones. */
  ask(choices: { id: string; at: V3; label: string; dy?: number }[] | null, marks: Record<string, 'ok' | 'no'> = {}) {
    const same = !!choices && choices.length === this.choiceEls.size && choices.every((c) => this.choiceEls.has(c.id));
    if (!same) {
      for (const o of [...this.overlay.group.children]) if (o instanceof CSS2DObject && o.element.classList.contains('jr-choice')) { this.overlay.group.remove(o); o.element.remove(); }
      this.choiceEls.clear();
      for (const c of choices ?? []) {
        const el = this.overlay.hotspot({ id: c.id, at: v(...c.at), className: 'jr-choice', label: c.label, onActivate: (id) => this.opts.onChoice(id) });
        el.dataset.test = `choice-${c.id}`; el.dir = document.documentElement.dir || 'auto';
        isolate(el, c.label);
        this.choiceEls.set(c.id, el);
      }
    }
    this.choiceList = choices ?? [];
    this.declutter();
    if (!same && choices) requestAnimationFrame(() => this.stage.invalidate()); // a second frame measures new buttons (CSS2D shows them on render)
    for (const [id, el] of this.choiceEls) { el.classList.toggle('ok', marks[id] === 'ok'); el.classList.toggle('no', marks[id] === 'no'); }
    this.stage.wake();
  }

  // ---------------------------------------------------------------- steps
  /** Particles, models and the camera's drift move only while the lesson plays (and motion is not reduced). */
  setPlaying(on: boolean) { this.playing = on; this.stage.wake(); }

  /** The whole view has a tall variant for stages that are not clearly landscape (phones: the line runs up the screen). */
  private fit(vw: View): View { return vw === VIEW_ALL && this.camera.aspect < 1.25 ? VIEW_ALL_TALL : vw; }

  private step: Step | null = null;
  show(s: Step, cut = false) {
    this.step = s;
    if (this.checks < 3) { this.checkDue = true; this.checkAt = 0; }
    this.view = this.fit(s.view); this.drift = 0;
    const now = cut || this.stage.reduced || this.stage.frames === 0;
    // camera: an eased flight on an arc (longer flights rise higher), a cut under reduced motion or when asked
    const vw = this.view, p1 = v(...camPos(vw)), t1 = v(...vw.at);
    if (now) { this.flight = null; this.camera.position.copy(p1); this.target.copy(t1); this.camera.lookAt(this.target); this.fitShadow(t1, vw.dist); }
    else {
      const d = this.camera.position.distanceTo(p1) + this.target.distanceTo(t1) * 0.5;
      this.flight = { p0: this.camera.position.clone(), p1, t0: this.target.clone(), t1, s: performance.now(), ms: Math.min(3400, 1400 + d * 1.0), lift: Math.min(280, d * 0.2) };
    }
    // highlight: rings under the focus parts, the other parts fade into the haze
    this.rings.forEach((r, i) => {
      const id = s.focus[i];
      r.visible = !!id;
      // the ring stays a marker, not a crater: at most 18 % of the view's distance (it was the part's whole radius, very large on a desktop; D-108)
      if (id) { const P = PARTS[id]; r.position.set(P.at[0], 0.6, P.at[2]); r.scale.setScalar(Math.min(P.r * 0.75, vw.dist * 0.18)); }
    });
    for (const [id, d] of this.dim) d.target = !s.focus.length || s.focus.includes(id) || (s.focus.includes('rmu') && id === 'dtx') || (s.focus.includes('dtx') && id === 'rmu') ? 0 : 1;
    // labels: the part names and voltages of the step, then the lesson's own labels; shown as the flight lands
    // a label the caption names (`keep`) is placed first, so the others yield to it (review r3 I-1)
    const tg = (s.tags ?? []).map((t) => ({ t, key: this.lessonTag(t) }));
    const order = [...tg.filter((x) => x.t.keep).map((x) => x.key), ...s.labels.filter((id) => this.tags.has(id)), ...tg.filter((x) => !x.t.keep).map((x) => x.key)];
    this.keep = new Set(tg.filter((x) => x.t.keep).map((x) => x.key));
    const focus = [...(s.focus as string[]), ...(s.tags ?? []).filter((t) => t.kind === 'value').map((t) => `t:${t.id}`)];
    this.pending = { order, focus };
    for (const t of this.tags.values()) t.obj.visible = false;
    this.order = [];
    if (now) this.applyLabels();
    this.on = new Set(s.flows);
    this.ac = !!s.ac;
    const ids = s.props ?? [];
    this.props.set(ids.filter((p) => !isU2(p)), s.board ?? null);
    this.props.group.traverse((o) => { o.castShadow = this.shadows && o instanceof THREE.Mesh && !(o.material instanceof THREE.ShaderMaterial); });
    // Unit 2's close-ups (D-108): while one shows, only the models cast sun shadows (the world keeps the last map's look
    // through its contact shadows), so a close view stays within the draw-call budget
    const u2 = ids.filter(isU2);
    this.close.set(u2, s.look ?? {}, now);
    const studio = u2.length > 0;
    if (studio !== this.studio) { this.studio = studio; for (const o of this.casters) o.castShadow = this.shadows && !studio; }
    this.close.castShadows(this.shadows);
    if (!this.playing || this.stage.reduced) this.props.tick(this.stage.reduced ? 0.12 : this.flowT / 2);
    this.lights.focus.target = s.lights; this.lights.city.target = s.city;
    if (now) { for (const d of this.dim.values()) d.k = d.target; this.lights.focus.k = s.lights; this.lights.city.k = s.city; for (const c of this.cables) c.k = this.on.has(c.flow) ? 1 : 0; }
    this.placeDots();
    if (this.shadows && now && vw.dist <= SHADOW_DIST) this.stage.renderer.shadowMap.needsUpdate = true; // a flight refreshes near its end (tick)
    this.stage.wake();
  }

  private applyLabels() {
    const p = this.pending;
    if (!p) return;
    this.pending = null;
    this.order = p.order;
    for (const [id, t] of this.tags) {
      const show = p.order.includes(id);
      t.obj.visible = show;
      t.el.classList.toggle('on', show && p.focus.includes(id));
      t.el.toggleAttribute('data-keep', show && this.keep.has(id));
    }
    this.widths.clear();
  }

  /** Aim at a view, turned by the drift (degrees of yaw). */
  private place(vw: View, yaw: number) {
    this.camera.position.set(...camPos(yaw ? { ...vw, yaw: vw.yaw + yaw } : vw)); this.target.set(...vw.at); this.camera.lookAt(this.target);
  }

  private tick = (f: { dt: number; now: number; reduced: boolean }): boolean => {
    let busy = false;
    const fl = this.flight;
    const moving = this.playing && !f.reduced;
    if (fl) {
      const k = Math.min(1, (f.now - fl.s) / fl.ms), e = smooth(k);
      this.camera.position.lerpVectors(fl.p0, fl.p1, e); this.camera.position.y += fl.lift * Math.sin(Math.PI * e);
      this.target.lerpVectors(fl.t0, fl.t1, e);
      // shadows follow the flight only near its end: mid-flight the camera still sees the wide world, and a shadow pass on
      // top of that went over the frame budget on a desktop (D-108)
      if (this.shadows && (this.view?.dist ?? 0) <= SHADOW_DIST && k >= 0.7) this.fitShadow(this.target, this.view!.dist);
      if (k >= 0.72 && this.pending) this.applyLabels();
      if (k >= 1) { this.flight = null; this.applyLabels(); } else busy = true;
    } else if (this.view && moving && this.stage.tier !== 'low') {
      // a slow drift on the view (±2.5° of yaw over 26 s), as a filmed shot keeps moving; not on the low tier, where
      // ambient motion is off to save the battery (src/three/tiers.ts; review r2 m-11)
      this.drift += f.dt;
      this.place(this.view, 2.5 * Math.sin((this.drift / 26) * 2 * Math.PI));
      busy = true;
    }
    this.camera.lookAt(this.target);
    this.camera.updateMatrixWorld();
    this.declutter();
    if (this.unmeasured) { this.retries++; busy = true; } else this.retries = 0;
    // fade and light levels ease towards their targets (about 0.6 s)
    const ease = (o: { k: number; target: number }) => { const d = o.target - o.k; if (Math.abs(d) < 0.01) { o.k = o.target; return false; } o.k += d * Math.min(1, f.dt * 5); return true; };
    for (const [id, d] of this.dim) {
      if (ease(d)) busy = true;
      const L = this.parts.get(id)!;
      for (const m of L.mats) { const sm = m as THREE.MeshStandardMaterial; sm.color?.copy(L.base.get(m)!).lerp(HAZE, FADE * d.k); }
    }
    if (ease(this.lights.focus)) busy = true;
    if (ease(this.lights.city)) busy = true;
    U.uLv.value[1] = this.lights.focus.k; U.uLv.value[2] = this.lights.city.k;
    for (let g = 1; g <= 2; g++) {
      const on = (g === 1 ? this.lights.focus.k : this.lights.city.k) > 0.5 ? 1 : 0;
      if (this.houseLampState[g - 1] === on) continue;
      this.houseLampState[g - 1] = on;
      this.lampGroup.forEach((lg, i) => { if (lg === g) this.houseLamps.setColorAt(i, on ? HOUSE_LAMP_ON : HOUSE_LAMP_OFF); });
      if (this.houseLamps.instanceColor) this.houseLamps.instanceColor.needsUpdate = true;
    }
    // energised cables glow in their voltage's colour; the kiosk lamps show supply (green)
    for (const c of this.cables) { const t = this.on.has(c.flow) ? 1 : 0; c.k += (t - c.k) * Math.min(1, f.dt * 4); if (Math.abs(t - c.k) > 0.01) busy = true; else c.k = t; c.mat.emissiveIntensity = 0.05 + 0.6 * c.k; }
    const mvOn = this.on.has('mv');
    if (mvOn !== this.lampOn) {
      this.lampOn = mvOn;
      for (let i = 0; i < this.lamps.count; i++) this.lamps.setColorAt(i, mvOn ? LAMP_ON : LAMP_OFF);
      if (this.lamps.instanceColor) this.lamps.instanceColor.needsUpdate = true;
    }
    // rings pulse gently (0.8 Hz, well under the flash limit); steady under reduced motion
    for (const r of this.rings) if (r.visible) (r.material as THREE.MeshBasicMaterial).opacity = f.reduced ? 0.9 : 0.6 + 0.3 * (0.5 + 0.5 * Math.sin((f.now / 1000) * 2 * Math.PI * 0.8));
    // particles and models move while playing
    if (moving && (this.on.size || this.props.animated)) { this.flowT += f.dt; this.placeDots(); this.props.tick(this.flowT / 2); busy = true; }
    const closeBusy = this.close.tick(f.dt, f.reduced, moving, f.now);
    if (closeBusy) busy = true;
    if (moving && this.rings.some((r) => r.visible)) busy = true;
    const landed = !fl || Math.min(1, (f.now - fl.s) / fl.ms) >= 0.7;
    if (this.shadows && landed && (this.view?.dist ?? 1e9) <= SHADOW_DIST && (fl || closeBusy || (moving && this.props.animated))) this.stage.renderer.shadowMap.needsUpdate = true;
    // the self-check needs two frames after a landing (D-108)
    if (this.checkDue) busy = true;
    return busy;
  };

  /**
   * Labels that would overlap on screen are stacked upwards (bottom ones keep their place: they are usually nearer).
   * At most nine labels show at once, so this is a few projections per drawn frame.
   */
  private widths = new Map<string, number>();
  private order: string[] = [];
  /** labels of the step that never yield (the caption names them) */
  private keep = new Set<string>();
  /** a shown label had no width yet (CSS2D displays it on the next render): one more frame places it (review r2 I-1) */
  private unmeasured = false;
  private retries = 0;
  private declutter() {
    this.unmeasured = false;
    const { w: W, h: H } = this.stage.size(), placed: [number, number, number, number][] = [], p = v(0, 0, 0);
    // the step's own order is the priority: a label that still collides after one nudge upwards is hidden, so a label
    // never drifts away from its part (spatial contiguity)
    for (const id of this.order) {
      const t = this.tags.get(id)!;
      p.copy(t.obj.position).project(this.camera);
      const behind = p.z > 1;
      let wd = this.widths.get(id) ?? 0;
      if (!wd) { wd = t.el.offsetWidth; if (wd) this.widths.set(id, wd); else if (!behind && p.z >= -1 && this.retries < 3) this.unmeasured = true; }
      const hw = (wd || 100) / 2 + 3, hh = 17;
      // a label near an edge slides inwards (it stays whole on a phone); one behind the camera hides
      // both axes (review r1 I-3): a label at the bottom of a whole view stays whole too
      const x0 = ((p.x + 1) / 2) * W, xb = Math.min(W - hw - 2, Math.max(hw + 2, x0));
      const y0 = ((1 - p.y) / 2) * H, y = Math.min(H - hh - 2, Math.max(hh + 2, y0));
      const yo = Math.round(y - y0);
      const hit = (x: number, dy: number) => placed.some(([x0, y0, x1, y1]) => x + hw > x0 && x - hw < x1 && y + dy + hh > y0 && y + dy - hh < y1);
      // one nudge up, else one down, and only while the label stays wholly inside the stage
      const fits = ([x, dy]: [number, number]) => x - hw >= 2 && x + hw <= W - 2 && y + dy - hh >= 2 && y + dy + hh <= H - 2 && !hit(x, dy);
      // a label the caption names (`keep`, review r3 I-1) also tries two more rows each way and a shift sideways by its
      // own width; it is never hidden (at worst it stays where its part is)
      const R = 2 * hh + 2, S = 2 * hw + 4;
      const tries: [number, number][] = this.keep.has(id)
        ? [0, -1, 1, -2, 2, -3, 3].flatMap((k) => [[xb, k * R], [xb - S, k * R], [xb + S, k * R]] as [number, number][])
        : [[xb, 0], [xb, -R], [xb, R]];
      const pick = behind ? null : tries.find(fits) ?? (this.keep.has(id) ? ([xb, 0] as [number, number]) : null);
      const vis = pick === null ? 'hidden' : '';
      if (t.el.style.visibility !== vis) t.el.style.visibility = vis;
      if (pick === null) continue;
      const [x, dy] = pick;
      const ml = `${Math.round(x - x0)}px`;
      if (t.el.style.marginLeft !== ml) t.el.style.marginLeft = ml;
      placed.push([x - hw, y + dy - hh, x + hw, y + dy + hh]);
      const m = `${dy + yo}px`;
      if (t.el.style.marginTop !== m) t.el.style.marginTop = m;
    }
    // the choices of a check: kept wholly inside the stage, with their authored offset (`dy`)
    for (const c of this.choiceList) {
      const el = this.choiceEls.get(c.id);
      if (!el) continue;
      p.set(...c.at).project(this.camera);
      const w = el.offsetWidth || 120, h = el.offsetHeight || 48;
      const x0 = ((p.x + 1) / 2) * W, y0 = ((1 - p.y) / 2) * H + (c.dy ?? 0);
      const x = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, x0)), y = Math.min(H - h / 2 - 4, Math.max(h / 2 + 4, y0));
      const ml = `${Math.round(x - x0)}px`, mt = `${Math.round(y - y0 + (c.dy ?? 0))}px`;
      if (el.style.marginLeft !== ml) el.style.marginLeft = ml;
      if (el.style.marginTop !== mt) el.style.marginTop = mt;
    }
  }
  private choiceList: { id: string; at: V3; dy?: number }[] = [];

  dispose() {
    this.close.dispose();
    this.overlay.dispose();
    this.stage.dispose(this.scene, [this.black, this.atlas.a, this.atlas.b]);
    U.uLm.value = null; U.uLv.value.fill(1); U.uWinA.value = null; U.uWinB.value = null; U.uGlass.value.set(0.035, 0.045, 0.06);
  }
}

const STREET = 85;
/**
 * Label text in the page direction with each Latin or number run («13.8 kV», «RMU», «400/230 V») in an LTR isolate, as
 * the app's bidi() does: the overlay itself is LTR (CSS2D positions from the left), so Arabic needs its own direction.
 */
function isolate(el: HTMLElement, text: string) {
  el.replaceChildren();
  // the app's own run pattern (src/lab/kit/bidi.tsx): «30°», «I = 8.7 A», «230 × 1.732 = 398 V» stay whole
  for (const [i, part] of text.split(RUN).entries()) {
    if (!part) continue;
    if (i % 2) { const b = document.createElement('bdi'); b.dir = 'ltr'; b.textContent = part; el.appendChild(b); }
    else el.appendChild(document.createTextNode(part));
  }
}
/** a geometry in one vertex colour (for the palms' single instanced mesh) */
function paintGeo(g: THREE.BufferGeometry, c: number): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(s.attributes)) if (!['position', 'normal'].includes(k)) s.deleteAttribute(k);
  const n = s.attributes.position!.count, a = new Float32Array(n * 3), C = new THREE.Color(c);
  for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3);
  s.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return s;
}
/** A round dot in a flow's colour with a white rim (reads on sand and on sky): a points shader, one draw call per flow. */
function dotMaterial(c: THREE.Color, size: number, map: THREE.Texture): THREE.PointsMaterial {
  const m = new THREE.PointsMaterial({ color: c, size, sizeAttenuation: false, map, transparent: true, depthWrite: false, fog: false, toneMapped: false });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  { vec4 mv2 = mvPosition; mv2.xyz *= 0.965; gl_Position = projectionMatrix * mv2; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_particle_fragment>', `#include <map_particle_fragment>
      { vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), smoothstep(0.62, 0.72, r)); diffuseColor.a *= 1.0 - smoothstep(0.9, 1.0, r); }`);
  };
  m.customProgramCacheKey = () => 'jr-dot';
  return m;
}
const LAMP_ON = new THREE.Color(0x31e08a), LAMP_OFF = new THREE.Color(0x3a3f46);
const HOUSE_LAMP_ON = new THREE.Color(0xffd27a), HOUSE_LAMP_OFF = new THREE.Color(0xc9cdd1);
