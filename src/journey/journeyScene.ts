import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Rng } from '../engine/rng';
import { Stage } from '../three/stage';
import { Overlay } from '../three/overlay';
import { Batch, M4, U, facadeBox, lit } from '../three/kit';
import { windowAtlas } from '../three/textures';
import { equipMats, gridStation, rmuKiosk } from '../three/equipment';
import {
  FOCUS_HOUSES, KIOSKS, KIOSK_S, PARTS, PLANT, STATION_BULK, STATION_SUB, TOWERS_132, TOWERS_380, camPos,
  type FlowId, type LabelId, type PartId, type V3, type View,
} from './layout';
import type { Step } from './lesson';

/**
 * The 3D world of the journeys (D-106): plant, step-up transformer, 380 kV line, bulk supply station, 132 kV line,
 * grid substation, a 13.8 kV ring of RMU kiosks and a street of houses, at dusk. Built from the 3D kit: Stage
 * (renderer, quality tier, on-demand loop, reduced motion, disposal), Overlay (Arabic HTML labels and choice buttons),
 * the city's lit materials and facade shader (src/three/kit.ts), and its equipment models (`gridStation`, `rmuKiosk`).
 *
 * A step states the whole scene: `show(step)` flies the camera (cuts under reduced motion), rings and highlights the
 * focus parts and dims the rest, shows the step's labels, runs its flows and sets the street lights. Particles move
 * only while the lesson plays and motion is not reduced; otherwise the loop goes idle (a still frame).
 * Budget (research/X2 §3): about 80 draw calls, one instanced mesh for every particle, DPR capped by tier.
 */
export interface JourneyOpts {
  quality?: string | null;
  /** visible text of each label, in the page language */
  labels: Record<LabelId, string>;
  /** accessible name of the canvas */
  name: string;
  onChoice: (id: string) => void;
}

const LABEL_AT: Record<LabelId, V3> = {
  plant: [-800, 52, 0], gsu: [-737, 24, 0], line380: [-595, 58, 0], bulk: [-400, 32, 14], line132: [-268, 46, 0], sub: [-180, 32, 14],
  ring: [15, 26, -10], rmu: [62.9, 10, 46], dtx: [57.7, 13, 46], lv: [80, 16, 80], homes: [80, 26, 85],
  vgen: [-757, 15, 0], v380: [-650, 47, 0], v132: [-318, 36, 0], v138: [-60, 10, 40], v400: [104, 8, 78],
};
const VOLT: ReadonlySet<LabelId> = new Set(['vgen', 'v380', 'v132', 'v138', 'v400']);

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

/** Station gantry conductor ends (gridStation turned by +90°: its local −z portal faces west). */
const gantry = (c: V3, side: 'w' | 'e'): P3[] => [17, 14, 11].map((lx) => v(c[0] + (side === 'w' ? -14 : 20), 10.4, c[2] - lx));

interface Flow { paths: Path[]; n: number; size: number; color: THREE.Color; speed: number }
interface PartLook { mats: THREE.Material[]; base: Map<THREE.Material, { c: THREE.Color; e: number }> }

export class JourneyScene {
  readonly stage: Stage;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private overlay: Overlay;
  private composer: EffectComposer | null = null;
  private parts = new Map<PartId, PartLook>();
  private dim = new Map<PartId, { k: number; target: number }>();
  private rings: THREE.Mesh[] = [];
  private tags = new Map<LabelId, { el: HTMLElement; obj: CSS2DObject }>();
  private flows = new Map<FlowId, Flow>();
  private on = new Set<FlowId>();
  private dots = new Map<FlowId, THREE.Points>();
  private flowT = 0;
  private playing = true;
  private lights = { focus: { k: 0, target: 0 }, city: { k: 0, target: 0 } };
  private cables: { mat: THREE.MeshStandardMaterial; flow: FlowId; k: number }[] = [];
  private lamps!: THREE.InstancedMesh;
  private lampOn: boolean | null = null;
  private flight: { p0: P3; p1: P3; t0: P3; t1: P3; s: number; ms: number; lift: number } | null = null;
  private target = v(0, 0, 0);
  private choiceEls = new Map<string, HTMLElement>();
  private view: View | null = null;
  private black: THREE.DataTexture;
  private atlas: { a: THREE.Texture; b: THREE.Texture };

  get frames() { return this.stage.frames; }
  get tier() { return this.stage.tier; }
  get reduced() { return this.stage.reduced; }

  constructor(host: HTMLElement, private opts: JourneyOpts) {
    this.stage = new Stage(host, { quality: opts.quality, toneMapping: THREE.ACESFilmicToneMapping, exposure: 1.05 });
    const { w, h } = this.stage.size();
    this.camera = new THREE.PerspectiveCamera(45, w / h, 1, 9000);
    this.fitFov(w, h);
    this.overlay = new Overlay(host, w, h);
    this.scene.add(this.overlay.group);
    const cv = this.stage.canvas;
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', opts.name);
    cv.tabIndex = -1;
    cv.style.touchAction = 'pan-y pinch-zoom'; // no scroll trap: a finger on the scene scrolls the page (D-096)

    // the city kit's shared uniforms: no street-light map here (a black texel), feeder groups 1 (the focus street)
    // and 2 (the rest of the district) start dark; group 0 (plant and station buildings) is always lit
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.black.needsUpdate = true;
    U.uLm.value = this.black; U.uLmB.value.set(0, 0, 1, 1);
    U.uLv.value.fill(1); U.uLv.value[1] = 0; U.uLv.value[2] = 0;
    this.atlas = windowAtlas(Rng.stream(7, 'journey'));
    U.uWinA.value = this.atlas.a; U.uWinB.value = this.atlas.b;

    this.build();
    this.buildLabels();

    this.stage.draw = () => { this.stage.renderer.render(this.scene, this.camera); };
    this.stage.probe(); // a slow GPU drops one tier before the post-processing is set up
    if (this.stage.tier !== 'low') {
      const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
      const comp = this.stage.own(new EffectComposer(this.stage.renderer, rt));
      comp.addPass(new RenderPass(this.scene, this.camera));
      comp.addPass(new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.5, 0.35, 0.82));
      comp.addPass(new OutputPass());
      for (const p of comp.passes) this.stage.own(p);
      this.composer = comp;
    }
    this.stage.draw = () => { if (this.composer) this.composer.render(); else this.stage.renderer.render(this.scene, this.camera); this.overlay.render(this.scene, this.camera); };
    this.stage.onResize = (W, H) => { this.fitFov(W, H); this.sizeDots(); this.camera.updateProjectionMatrix(); this.composer?.setSize(W, H); this.overlay.setSize(W, H); if (this.view && !this.flight) this.place(this.view); };
    this.stage.onFrame(this.tick);
    this.sizeDots(); // after the probe, which may have lowered the pixel ratio (review r1 m-8)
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
    this.camera.fov = Math.min(82, Math.max(38, (2 * Math.atan(Math.tan(hf / 2) / a) * 180) / Math.PI));
    this.camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- the world
  private std(o: THREE.MeshStandardMaterialParameters) { return lit(new THREE.MeshStandardMaterial(o)); }
  private look(id: PartId, mats: Iterable<THREE.Material>) {
    const L: PartLook = this.parts.get(id) ?? { mats: [], base: new Map() };
    for (const m of mats) {
      if (L.base.has(m)) continue;
      const sm = m as THREE.MeshStandardMaterial;
      L.mats.push(m); L.base.set(m, { c: sm.color ? sm.color.clone() : new THREE.Color(1, 1, 1), e: sm.emissiveIntensity ?? 1 });
    }
    this.parts.set(id, L);
    if (!this.dim.has(id)) this.dim.set(id, { k: 1, target: 1 });
  }
  private flush(b: Batch, id: PartId | null) {
    const meshes = b.flush(this.scene, { cast: false, receive: false });
    if (id) this.look(id, meshes.map((m) => m.material as THREE.Material));
  }

  private build() {
    const sc = this.scene;
    sc.fog = new THREE.FogExp2(0x4a5674, 0.00042);
    sc.add(this.sky());
    sc.add(new THREE.HemisphereLight(0xa9bde6, 0x40342a, 1.25));
    const sun = new THREE.DirectionalLight(0xffc79e, 1.35); sun.position.set(-900, 420, 380); sc.add(sun, sun.target);

    // ground: desert, the district's paving and roads
    const G = new Batch();
    const sand = this.std({ color: 0x8c7a5c, roughness: 1 }), pave = this.std({ color: 0x6c675f, roughness: 0.95 }), road = this.std({ color: 0x2f3034, roughness: 0.9 });
    const flat = (m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => G.add(m, new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), M4((x0 + x1) / 2, y, (z0 + z1) / 2));
    flat(sand, -9000, 7000, -8000, 8000, 0);
    flat(pave, -150, 245, -120, 125, 0.05);
    for (const [x0, x1, z0, z1] of [[-136, 215, 34, 46], [-136, 215, -72, -60], [-136, -124, -72, 46], [166, 178, -72, 46], [-10, 172, 80, 90], [-160, -136, 0, 30]] as number[][]) flat(road, x0!, x1!, z0!, z1!, 0.08);
    G.flush(sc, { receive: false });

    this.buildPlant();
    this.buildLines();
    for (const [id, c] of [['bulk', STATION_BULK], ['sub', STATION_SUB]] as [PartId, V3][]) {
      const b = new Batch(), M = equipMats();
      const facade = this.std({ color: 0xc9bb9e, vertexColors: true, roughness: 0.9 });
      lit(facade, { facade: true });
      gridStation(b, M, facade, M4(c[0], 0, c[2], Math.PI / 2), []);
      this.flush(b, id);
    }
    this.buildRing();
    this.buildHouses();
    this.buildFlows();
    // highlight rings (one per focus part, at most two)
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.85, depthWrite: false, fog: false, toneMapped: false }));
      m.visible = false; m.renderOrder = 2; sc.add(m); this.rings.push(m);
    }
  }

  private sky(): THREE.Mesh {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 vD;
        void main(){
          vec3 d = normalize(vD); float h = max(d.y, 0.0);
          vec3 zen = vec3(0.05, 0.09, 0.22), hor = vec3(0.42, 0.40, 0.52), glow = vec3(0.95, 0.52, 0.30);
          vec3 col = mix(hor, zen, smoothstep(0.0, 0.55, h));
          float west = max(0.0, -d.x * 0.8 + d.z * 0.2);
          col += glow * exp(-h * 7.0) * pow(west, 2.0) * 0.9;
          if (d.y < 0.0) col = vec3(0.30, 0.26, 0.24);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(7000, 32, 16), mat);
    m.renderOrder = -10; m.frustumCulled = false;
    return m;
  }

  private buildPlant() {
    const b = new Batch();
    const concrete = this.std({ color: 0x9a948a, roughness: 0.9 }), dark = this.std({ color: 0x2a2c30, roughness: 0.8 });
    const red = this.std({ color: 0xa8322c, roughness: 0.6 }), white = this.std({ color: 0xd9d6cf, roughness: 0.7 });
    const facade = lit(this.std({ color: 0xbfb6a2, vertexColors: true, roughness: 0.9 }), { facade: true });
    const [hx, , hz] = PLANT.hall;
    const clad = this.std({ color: 0x7f8b93, metalness: 0.35, roughness: 0.6 }), strip = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
    b.add(clad, box(62, 30, 40), M4(hx, 15, hz));
    for (let x = -28; x <= 28; x += 4) b.add(dark, box(0.5, 30, 40.4), M4(hx + x, 15, hz)); // cladding ribs
    b.add(strip, box(58, 1.4, 40.6), M4(hx, 24, hz)); // lit window band
    b.add(clad, box(30, 18, 26), M4(hx + 40, 9, hz - 26));
    b.add(strip, box(26, 1.2, 26.6), M4(hx + 40, 13, hz - 26));
    b.add(facade, facadeBox(16, 6.8, 12, hx - 10, 0, hz + 30, 3.5, [2, 3], new THREE.Color(0xcfc3a8), 0)); // control building
    b.add(dark, box(64, 1.2, 42), M4(hx, 30.6, hz));
    for (const [sx, , sz] of PLANT.stacks) {
      b.add(concrete, new THREE.CylinderGeometry(3.2, 4.2, 76, 20).translate(0, 38, 0), M4(sx, 0, sz));
      for (const [y, m] of [[66, red], [70, white], [74, red]] as [number, THREE.Material][]) b.add(m, new THREE.CylinderGeometry(3.3, 3.35, 4, 20).translate(0, y, 0), M4(sx, 0, sz));
    }
    // generator bus duct from the hall to the step-up transformer
    b.add(dark, box(30, 1.6, 1.6), M4(hx + 47, 6, 0));
    this.flush(b, 'plant');
    // step-up transformer: tank, radiators, conservator, three tall HV bushings (×1.6 of the grid station's units)
    const g = new Batch(), M = equipMats(), s = 1.6, [gx, , gz] = PLANT.gsu;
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
      const steel = this.std({ color: 0x8d949c, metalness: 0.6, roughness: 0.45 }), wire = this.std({ color: 0x55595f, metalness: 0.7, roughness: 0.4 });
      const glass = this.std({ color: 0x5d7f86, roughness: 0.3 });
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

  private ring: { a: P3[]; b: P3[]; link: P3[]; lv: P3[][] } = { a: [], b: [], link: [], lv: [] };
  private buildRing() {
    // kiosks: R2 is the focus (rmu + dtx); the others belong to the ring
    const M2 = equipMats(), Mo = equipMats();
    const flags: THREE.Matrix4[] = [], lamps: THREE.Matrix4[] = [];
    const b2 = new Batch(), bo = new Batch();
    for (const k of KIOSKS) {
      const r = rmuKiosk(k.id === 'R2' ? b2 : bo, k.id === 'R2' ? M2 : Mo, M4(k.at[0], 0, k.at[2], k.ry, KIOSK_S));
      flags.push(...r.flags); lamps.push(r.lamp);
    }
    this.flush(b2, 'rmu'); this.look('dtx', this.parts.get('rmu')!.mats);
    this.flush(bo, 'ring');
    this.lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05 * KIOSK_S * 1.6, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), lamps.length);
    lamps.forEach((m, i) => { this.lamps.setMatrixAt(i, m); this.lamps.setColorAt(i, new THREE.Color(0x3a3f46)); });
    const fl = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075), new THREE.MeshBasicMaterial({ color: 0xffffff }), flags.length);
    // SEC position flags: ring switches closed (red), except R4's switch towards R3, the open point (green)
    flags.forEach((m, i) => { fl.setMatrixAt(i, m); fl.setColorAt(i, new THREE.Color(i === 9 ? 0x1f9d55 : 0xc8102e)); });
    this.scene.add(this.lamps, fl);

    // 13.8 kV ring: path A (R1, R2, R3), path B (R5, R4), the open link R3-R4
    const det = (x: number, z: number, dz: number): [number, number][] => [[x - 6, z], [x + 1.9, z + dz], [x + 3.9, z + dz], [x + 12, z]];
    const A: [number, number][] = [[-157, 22], [-130, 22], [-130, 40], ...det(-40, 40, 5), ...det(60, 40, 5), ...det(160, 40, 5)];
    const B: [number, number][] = [[-157, 6], [-130, 6], [-130, -60], ...det(40, -60, 9), ...det(160, -60, 9)];
    const link: [number, number][] = [[172, 40], [172, -60]];
    this.ring = { a: poly(A, 0.45), b: poly(B, 0.45), link: poly(link, 0.45), lv: [] };
    const mv = this.std({ color: 0x0d2a30, emissive: 0x3fe0c0, emissiveIntensity: 0.15, roughness: 0.5 });
    const off = this.std({ color: 0x1b2326, emissive: 0x3fe0c0, emissiveIntensity: 0.05, roughness: 0.5 });
    const rb = new Batch();
    rb.add(mv, tube(this.ring.a, 0.4)); rb.add(mv, tube(this.ring.b, 0.4)); rb.add(off, tube(this.ring.link, 0.45));
    this.flush(rb, 'ring');
    this.cables.push({ mat: mv, flow: 'mv', k: 0 });
    // LV: riser from the transformer side of R2, across the street, mains along both pavements
    const kx = PARTS.dtx.at[0];
    const riser = poly([[kx, 48], [kx, 78], [kx, 92]], 0.35);
    const mains = [poly([[kx, 78], [3, 78]], 0.35), poly([[kx, 78], [157, 78]], 0.35), poly([[kx, 92], [3, 92]], 0.35), poly([[kx, 92], [157, 92]], 0.35)];
    this.ring.lv = [poly([[kx, 48], [kx, 78]], 0.35), poly([[kx, 78], [kx, 92]], 0.35), ...mains];
    const lvm = this.std({ color: 0x3a2b12, emissive: 0xffb547, emissiveIntensity: 0.1, roughness: 0.5 });
    const lb = new Batch();
    lb.add(lvm, tube(riser, 0.35));
    for (const m of mains) lb.add(lvm, tube(m, 0.32));
    for (const h of FOCUS_HOUSES) lb.add(lvm, tube([v(h.x, 0.35, h.z < STREET ? 78 : 92), v(h.x, 0.35, h.z < STREET ? 76 : 94)], 0.25));
    this.flush(lb, 'lv');
    this.cables.push({ mat: lvm, flow: 'lv', k: 0 });
  }

  private buildHouses() {
    const rng = Rng.stream(11, 'journey-houses');
    const tints = [0xe4d6bb, 0xd8c7a6, 0xeee4d0, 0xcdb89a, 0xe0cfb4];
    const mk = () => lit(this.std({ color: 0xffffff, vertexColors: true, roughness: 0.92 }), { facade: true });
    const focus = mk(), city = mk(), roof = this.std({ color: 0x9c907e, roughness: 0.95 });
    const bf = new Batch(), bc = new Batch();
    const house = (b: Batch, m: THREE.Material, x: number, z: number, g: number, floors = 2) => {
      const tint = new THREE.Color(tints[rng.int(0, tints.length - 1)]!);
      const hh = floors * 3.4;
      b.add(m, facadeBox(14, hh, 12, x, 0, z, 3.5, [rng.int(0, 7), rng.int(0, 7)], tint, g));
      b.add(roof, box(14.6, 0.6, 12.6), M4(x, hh + 0.3, z));
      b.add(m, facadeBox(5, 3, 5, x - 3, hh + 0.6, z - 2, 2.5, [0, 0], tint, g, { noWin: true }));
    };
    for (const h of FOCUS_HOUSES) house(bf, focus, h.x, h.z, 1);
    for (const x of [-110, -88, -66, 190, 212]) for (const z of [70, 100]) house(bc, city, x, z, 2);
    for (let x = -110; x <= 210; x += 24) for (const z of [-30, -88]) house(bc, city, x, z, 2, z === -88 && x % 48 === 0 ? 4 : 2);
    for (const [x, z] of [[-100, 10], [-70, 10], [200, 10], [220, -10], [110, 10], [10, 10]] as [number, number][]) house(bc, city, x, z, 2, 3);
    this.flush(bf, 'homes'); this.look('lv', this.parts.get('homes')!.mats);
    this.flush(bc, 'ring');
  }

  // ---------------------------------------------------------------- flows of particles
  private buildFlows() {
    const ph = (id: PartId) => (this.phases[id] ?? []).map((p) => path(p));
    const gsuIn = v(PLANT.gsu[0] - 4, 6, 0);
    // inside the stations, the gantry wires join the west portal to the east portal
    const through = (c: V3) => gantry(c, 'w').map((w, k) => path([w, gantry(c, 'e')[k]!]));
    // density stands for current: at the same power, current falls as the voltage rises (I = P / V)
    this.flows.set('gen', { paths: [path([v(PLANT.hall[0] + 30, 6, 0), gsuIn])], n: 16, size: 9, color: new THREE.Color(0xffa94d), speed: 7 });
    this.flows.set('hv380', { paths: [...ph('line380'), ...through(STATION_BULK)], n: 8, size: 11, color: new THREE.Color(0x9ad8ff), speed: 38 });
    this.flows.set('hv132', { paths: [...ph('line132'), ...through(STATION_SUB)], n: 9, size: 10, color: new THREE.Color(0xb7e9ff), speed: 26 });
    this.flows.set('mv', { paths: [path(this.ring.a), path(this.ring.b)], n: 26, size: 9, color: new THREE.Color(0x4ff0cc), speed: 14 });
    this.flows.set('lv', { paths: this.ring.lv.map(path), n: 0, size: 8, color: new THREE.Color(0xffd166), speed: 6 });
    // one point cloud per flow: round dots of a constant size on screen, so a far line and a near cable both show
    const dot = new THREE.CanvasTexture((() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.95)'); r.addColorStop(0.7, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      return c;
    })());
    this.stage.own(dot);
    const px = this.stage.renderer.getPixelRatio();
    for (const [id, f] of this.flows) {
      const count = f.paths.reduce((s, p) => s + (f.n || Math.max(4, Math.round(p.len * 0.22))), 0);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: f.color, size: f.size * px, sizeAttenuation: false, map: dot, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
      pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 3;
      this.scene.add(pts); this.dots.set(id, pts);
    }
  }

  private placeDots() {
    const p = v(0, 0, 0);
    for (const [id, pts] of this.dots) {
      pts.visible = this.on.has(id);
      if (!pts.visible) continue;
      const f = this.flows.get(id)!, a = pts.geometry.attributes.position as THREE.BufferAttribute;
      let i = 0;
      for (const P of f.paths) {
        const n = f.n || Math.max(4, Math.round(P.len * 0.22));
        for (let j = 0; j < n; j++) { at(P, ((j / n) * P.len + this.flowT * f.speed) % P.len, p); a.setXYZ(i++, p.x, p.y, p.z); }
      }
      a.needsUpdate = true;
    }
  }

  // ---------------------------------------------------------------- labels and choices
  private buildLabels() {
    for (const id of Object.keys(LABEL_AT) as LabelId[]) {
      const el = document.createElement('div');
      el.className = `jr-tag${VOLT.has(id) ? ' volt' : ''}`;
      el.dataset.id = id; el.setAttribute('aria-hidden', 'true'); // the caption and the step list say the same in text
      el.dir = VOLT.has(id) ? 'ltr' : document.documentElement.dir || 'auto';
      isolate(el, this.opts.labels[id]);
      const obj = new CSS2DObject(el); obj.position.set(...LABEL_AT[id]); obj.visible = false;
      this.overlay.group.add(obj);
      this.tags.set(id, { el, obj });
    }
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
  /** Particles move only while the lesson plays (and motion is not reduced). */
  setPlaying(on: boolean) { this.playing = on; this.stage.wake(); }

  show(s: Step, cut = false) {
    this.view = s.view;
    // camera: a flight (an arc on long ones), a cut under reduced motion or when asked
    const p1 = v(...camPos(s.view)), t1 = v(...s.view.at);
    if (cut || this.stage.reduced || this.stage.frames === 0) { this.flight = null; this.camera.position.copy(p1); this.target.copy(t1); this.camera.lookAt(this.target); }
    else {
      const d = this.camera.position.distanceTo(p1);
      this.flight = { p0: this.camera.position.clone(), p1, t0: this.target.clone(), t1, s: performance.now(), ms: Math.min(3200, 1300 + d * 1.1), lift: Math.min(260, d * 0.18) };
    }
    // highlight: rings under the focus parts, the other parts dimmed
    this.rings.forEach((r, i) => {
      const id = s.focus[i];
      r.visible = !!id;
      if (id) { const P = PARTS[id]; r.position.set(P.at[0], 0.6, P.at[2]); r.scale.setScalar(P.r); }
    });
    for (const [id, d] of this.dim) d.target = !s.focus.length || s.focus.includes(id) || (s.focus.includes('rmu') && id === 'dtx') || (s.focus.includes('dtx') && id === 'rmu') ? 1 : 0.4;
    this.order = s.labels.filter((id) => this.tags.has(id));
    for (const [id, t] of this.tags) {
      const show = s.labels.includes(id);
      t.obj.visible = show;
      t.el.classList.toggle('on', show && (s.focus as string[]).includes(id));
    }
    this.on = new Set(s.flows);
    this.lights.focus.target = s.lights; this.lights.city.target = s.city;
    if (cut || this.stage.reduced) { for (const d of this.dim.values()) d.k = d.target; this.lights.focus.k = s.lights; this.lights.city.k = s.city; for (const c of this.cables) c.k = this.on.has(c.flow) ? 1 : 0; }
    this.placeDots();
    this.stage.wake();
  }

  /** Re-aim at the current view (after a resize). */
  private place(vw: View) { this.camera.position.set(...camPos(vw)); this.target.set(...vw.at); this.camera.lookAt(this.target); }

  private tick = (f: { dt: number; now: number; reduced: boolean }): boolean => {
    let busy = false;
    const fl = this.flight;
    if (fl) {
      const k = Math.min(1, (f.now - fl.s) / fl.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.camera.position.lerpVectors(fl.p0, fl.p1, e); this.camera.position.y += fl.lift * Math.sin(Math.PI * e);
      this.target.lerpVectors(fl.t0, fl.t1, e);
      if (k >= 1) this.flight = null; else busy = true;
    }
    this.camera.lookAt(this.target);
    this.camera.updateMatrixWorld();
    this.declutter();
    // dim and light levels ease towards their targets (about 0.6 s)
    const ease = (o: { k: number; target: number }) => { const d = o.target - o.k; if (Math.abs(d) < 0.01) { o.k = o.target; return false; } o.k += d * Math.min(1, f.dt * 5); return true; };
    for (const [id, d] of this.dim) {
      if (ease(d)) busy = true;
      const L = this.parts.get(id)!;
      for (const m of L.mats) { const b = L.base.get(m)!, sm = m as THREE.MeshStandardMaterial; sm.color?.copy(b.c).multiplyScalar(d.k); }
    }
    if (ease(this.lights.focus)) busy = true;
    if (ease(this.lights.city)) busy = true;
    U.uLv.value[1] = this.lights.focus.k; U.uLv.value[2] = this.lights.city.k;
    // energised cables glow; the kiosk lamps show supply (green)
    for (const c of this.cables) { const t = this.on.has(c.flow) ? 1 : 0; c.k += (t - c.k) * Math.min(1, f.dt * 4); if (Math.abs(t - c.k) > 0.01) busy = true; else c.k = t; c.mat.emissiveIntensity = 0.12 + 0.95 * c.k; }
    const mvOn = this.on.has('mv');
    if (mvOn !== this.lampOn) {
      this.lampOn = mvOn;
      for (let i = 0; i < this.lamps.count; i++) this.lamps.setColorAt(i, mvOn ? LAMP_ON : LAMP_OFF);
      if (this.lamps.instanceColor) this.lamps.instanceColor.needsUpdate = true;
    }
    // rings pulse gently (0.8 Hz, well under the flash limit); steady under reduced motion
    const pulse = f.reduced ? 1 : 1 + 0.05 * Math.sin(f.now / 1000 * 2 * Math.PI * 0.8);
    for (const r of this.rings) if (r.visible) (r.material as THREE.MeshBasicMaterial).opacity = f.reduced ? 0.85 : 0.55 + 0.3 * (pulse - 0.95) * 10;
    // particles move while playing
    if (this.playing && !f.reduced && this.on.size) { this.flowT += f.dt; this.placeDots(); busy = true; }
    if (!f.reduced && this.rings.some((r) => r.visible) && this.playing) busy = true;
    return busy;
  };

  /**
   * Labels that would overlap on screen are stacked upwards (bottom ones keep their place: they are usually nearer).
   * At most nine labels show at once, so this is a few projections per drawn frame.
   */
  private widths = new Map<LabelId, number>();
  private order: LabelId[] = [];
  private declutter() {
    const { w: W, h: H } = this.stage.size(), placed: [number, number, number, number][] = [], p = v(0, 0, 0);
    // the step's own order is the priority: a label that still collides after one nudge upwards is hidden, so a label
    // never drifts away from its part (spatial contiguity)
    for (const id of this.order) {
      const t = this.tags.get(id)!;
      p.copy(t.obj.position).project(this.camera);
      const behind = p.z > 1;
      let wd = this.widths.get(id) ?? 0;
      if (!wd) { wd = t.el.offsetWidth; if (wd) this.widths.set(id, wd); }
      const hw = (wd || 100) / 2 + 3, hh = 17;
      // a label near an edge slides inwards (it stays whole on a phone); one behind the camera hides
      // both axes (review r1 I-3): a label at the bottom of a whole view stays whole too
      const x0 = ((p.x + 1) / 2) * W, x = Math.min(W - hw - 2, Math.max(hw + 2, x0));
      const y0 = ((1 - p.y) / 2) * H, y = Math.min(H - hh - 2, Math.max(hh + 2, y0));
      const ml = `${Math.round(x - x0)}px`;
      if (t.el.style.marginLeft !== ml) t.el.style.marginLeft = ml;
      const yo = Math.round(y - y0);
      const hit = (dy: number) => placed.some(([x0, y0, x1, y1]) => x + hw > x0 && x - hw < x1 && y + dy + hh > y0 && y + dy - hh < y1);
      const dy = behind ? null : !hit(0) ? 0 : !hit(-2 * hh - 2) ? -2 * hh - 2 : null;
      const vis = dy === null ? 'hidden' : '';
      if (t.el.style.visibility !== vis) t.el.style.visibility = vis;
      if (dy === null) continue;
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
    this.overlay.dispose();
    this.stage.dispose(this.scene, [this.black, this.atlas.a, this.atlas.b]);
    U.uLm.value = null; U.uLv.value.fill(1); U.uWinA.value = null; U.uWinB.value = null;
  }
}

const STREET = 85;
/**
 * Label text in the page direction with each Latin or number run («13.8 kV», «RMU», «400/230 V») in an LTR isolate, as
 * the app's bidi() does: the overlay itself is LTR (CSS2D positions from the left), so Arabic needs its own direction.
 */
function isolate(el: HTMLElement, text: string) {
  el.replaceChildren();
  for (const part of text.split(/([A-Za-z0-9][A-Za-z0-9./ ]*[A-Za-z0-9]|[A-Za-z0-9])/)) {
    if (!part) continue;
    if (/^[A-Za-z0-9]/.test(part)) { const b = document.createElement('bdi'); b.dir = 'ltr'; b.textContent = part; el.appendChild(b); }
    else el.appendChild(document.createTextNode(part));
  }
}
const LAMP_ON = new THREE.Color(0x31e08a), LAMP_OFF = new THREE.Color(0x3a3f46);
