import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Stage } from '../stage';
import { CameraRig } from '../controls';
import { Overlay, TextAlt } from '../overlay';
import type { Tier } from '../tiers';
import { museumLights } from '../museum';
import { SpotLayer } from '../spots';
import type { TourStop } from '../../rmu/tour';
import { AXIS_Y, CABLE, CORE, CORES, LAYERS, MM, TAPE_END, X0, spotAt, stretch, type CablePartId, type CableViewId, type LayerId } from './model';
import { SCC_300 } from '../../data/cables';

/**
 * 3D MV cable for «المعرض» (#/gallery/cable, D-079). Procedural geometry only: the game's three-core 300 mm² Al XLPE
 * cable (Saudi Cable MV catalogue pp. 118–119) as a stepped cut-back. Left end cut flat (the whole section shows),
 * right end stripped layer by layer: PVC sheath, separation tape, polypropylene fillers, and on each core the copper
 * wire screen over red / yellow / blue identification tapes, the semiconductive insulation screen, the XLPE, the
 * semiconductive conductor screen and the compacted aluminium conductor. Built on the 3D kit like the RMU and the
 * transformer: Stage (tier, on-demand loop, dispose), CameraRig, Overlay (HTML hotspots) and TextAlt.
 *
 * The slider separates the layers along the axis (src/three/cable/model.ts `stretch`): each layer is a group whose
 * geometry starts at the cut face, and its x scale lengthens its step; no clipping. Nothing moves on its own.
 */
export interface CableSpot { id: CablePartId; label: string; text: string }
export interface CableSceneOpts {
  quality?: string | null;
  keysLabel: string;
  caption: string;
  spots: CableSpot[];
  onSpot: (id: CablePartId) => void;
  onView?: (v: CableViewId) => void;
  /** the main layers, pinned by default (D-096); the others show with «كل الأجزاء» */
  main?: string[];
}

const BG = '#0d131c';
const S = MM;

/** Merge geometries (non-indexed position, normal, uv). */
function merge(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const parts = gs.map((g) => (g.index ? g.toNonIndexed() : g));
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv'] as const) {
    const size = name === 'uv' ? 2 : 3;
    const arr = new Float32Array(parts.reduce((n, g) => n + g.attributes.position!.count * size, 0));
    let o = 0;
    for (const g of parts) { const a = g.getAttribute(name); const n = g.attributes.position!.count * size; if (a) arr.set(a.array as Float32Array, o); o += n; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  for (const g of new Set([...gs, ...parts])) g.dispose();
  return out;
}
/** An open cylinder of radius r (mm) along x from 0 to L (units), centred at (y, z) mm. */
const shell = (r: number, L: number, y: number, z: number, seg: number, t0?: number, tl?: number) =>
  new THREE.CylinderGeometry(r * S, r * S, L, seg, 1, true, t0, tl).rotateZ(-Math.PI / 2).translate(L / 2, y * S, z * S);
/** A flat ring (or disc) facing −x at x = 0, or +x at x = L. */
const cap = (r0: number, r1: number, x: number, y: number, z: number, seg: number, out: 1 | -1) =>
  (r0 > 0 ? new THREE.RingGeometry(r0 * S, r1 * S, seg, 1) : new THREE.CircleGeometry(r1 * S, seg)).rotateY((out * Math.PI) / 2).translate(x, y * S, z * S);
/** A layer tube (annulus r0…r1 mm) from 0 to L: outer and inner walls and both end faces. */
const tube = (r0: number, r1: number, L: number, y: number, z: number, seg: number) =>
  [shell(r1, L, y, z, seg), ...(r0 > 0 ? [shell(r0, L, y, z, seg)] : []), cap(r0, r1, 0, y, z, seg, -1), cap(r0, r1, L, y, z, seg, 1)];

/** A helix along x (local 0…L units) of radius r (mm) round (y, z) mm, lay length `lay` mm, start angle a0. */
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private L: number, private r: number, private y: number, private z: number, private lay: number, private a0: number) { super(); }
  override getPoint(t: number, out = new THREE.Vector3()) {
    const a = this.a0 + (2 * Math.PI * t * this.L) / (this.lay * S);
    return out.set(t * this.L, (this.y + this.r * Math.sin(a)) * S, (this.z + this.r * Math.cos(a)) * S);
  }
}

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
/** The compacted conductor's end face: 1 + 6 + 12 + 18 strands pressed into a round section. */
function strandTex() {
  return canvasTex(256, 256, (c) => {
    c.fillStyle = '#4c525a'; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill();
    const R = 124, rows: [number, number][] = [[0, 1], [0.26, 6], [0.52, 12], [0.785, 18]];
    for (const [rr, n] of rows) {
      const rs = rr === 0 ? 0.17 * R : (Math.PI * rr * R) / n * 1.12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rr * 3, x = 128 + rr * R * Math.cos(a), y = 128 + rr * R * Math.sin(a);
        const g = c.createRadialGradient(x - rs * 0.3, y - rs * 0.3, rs * 0.1, x, y, rs);
        g.addColorStop(0, '#eef0f2'); g.addColorStop(0.7, '#c3c8ce'); g.addColorStop(1, '#8d939b');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, rs, 0, 7); c.fill();
        c.strokeStyle = 'rgba(40,44,50,0.55)'; c.lineWidth = 1.5; c.stroke();
      }
    }
  });
}
/** Overlapping helical tape: soft diagonal bands. */
function tapeTex() {
  const t = canvasTex(128, 128, (c) => {
    c.fillStyle = '#dfe3e6'; c.fillRect(0, 0, 128, 128);
    for (let i = -2; i < 4; i++) {
      const g = c.createLinearGradient(i * 64, 0, i * 64 + 64, 0);
      g.addColorStop(0, 'rgba(150,160,170,0.55)'); g.addColorStop(0.15, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.25)');
      c.save(); c.setTransform(1, 0, 0.5, 1, 0, 0); c.fillStyle = g; c.fillRect(i * 64, 0, 64, 128); c.restore();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/** The legend printed along the sheath (generic; no maker's name). */
function printTex() {
  const t = canvasTex(64, 2048, (c) => {
    c.clearRect(0, 0, 64, 2048);
    c.translate(32, 1024); c.rotate(-Math.PI / 2);
    c.fillStyle = 'rgba(244,236,226,0.92)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '600 30px "IBM Plex Sans", sans-serif';
    c.fillText('GENERIC TEACHING MODEL · 8.7/15 kV · 3 × 300/25 mm² Al · XLPE · PVC', 0, 0);
  });
  return t;
}
/** Polypropylene filler strings: fine streaks along the cable. */
function fibreTex() {
  const t = canvasTex(256, 16, (c) => {
    c.fillStyle = '#e4e0d6'; c.fillRect(0, 0, 256, 16);
    for (let i = 0; i < 90; i++) { const x = (i * 97) % 256, g = 150 + ((i * 53) % 90); c.fillStyle = `rgba(${g},${g - 6},${g - 16},0.5)`; c.fillRect(x, 0, 1 + (i % 3), 16); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/** Studio floor with a long soft contact shadow under the cable baked in. */
function floorTex() {
  return canvasTex(512, 512, (c) => {
    c.fillStyle = BG; c.fillRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, '#363d47'); g.addColorStop(0.45, '#232932'); g.addColorStop(1, BG);
    c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    const s = c.createRadialGradient(256, 256, 4, 256, 256, 100);
    s.addColorStop(0, 'rgba(0,0,0,0.75)'); s.addColorStop(0.55, 'rgba(0,0,0,0.4)'); s.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(256, 256); c.scale(1.15, 0.14); c.translate(-256, -256); c.fillStyle = s; c.fillRect(0, 0, 512, 512); c.restore();
  });
}

export class CableScene {
  readonly stage: Stage;
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private rig: CameraRig;
  private overlay: Overlay;
  private alt: TextAlt;
  private k = 0;
  private groups = new Map<LayerId, THREE.Group>();
  private pickables: THREE.Mesh[] = [];
  private spots: { id: string; def: CableSpot; el: HTMLElement; n: number; out: THREE.Vector3; world: THREE.Vector3 }[] = [];
  private layer!: SpotLayer;
  private ndc = new THREE.Vector3();
  private tmp = new THREE.Vector3();
  private down: { x: number; y: number } | null = null;
  private ray = new THREE.Raycaster();
  private viewNow: CableViewId = 'front';

  get tier(): Tier { return this.stage.tier; }
  get reduced() { return this.stage.reduced; }
  get frames() { return this.stage.frames; }
  get disposed() { return this.stage.disposed; }
  get explode() { return this.k; }
  get flying() { return this.rig.flying; }
  get spinning() { return this.rig.spinning; }
  get touchRotate() { return this.rig.touchRotate; }

  constructor(host: HTMLElement, private opts: CableSceneOpts) {
    this.stage = new Stage(host, { quality: opts.quality, toneMapping: THREE.NeutralToneMapping, exposure: 1.0, ambientMs: 0 });
    this.renderer = this.stage.renderer;
    const tier = this.stage.tier, low = tier === 'low';
    this.renderer.shadowMap.enabled = !low;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    const { w, h } = this.stage.size();
    this.overlay = new Overlay(host, w, h);
    this.alt = new TextAlt(host, opts.caption);
    // the page shows the same layers table visibly: screen readers meet one table, not two (as the other exhibits)
    this.alt.table.setAttribute('aria-hidden', 'true'); this.alt.table.dir = 'auto';
    this.scene.background = new THREE.Color(BG);
    this.scene.fog = new THREE.Fog(BG, 7.5, 15); // the floor's far edge fades into the background

    this.camera = new THREE.PerspectiveCamera(30, w / h, 0.03, 40);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.12;
    this.controls.minDistance = 0.45; this.controls.maxDistance = 10;
    this.controls.maxPolarAngle = 1.56; this.controls.minPolarAngle = 0.08;
    this.controls.screenSpacePanning = true;
    this.rig = new CameraRig(this.camera, this.controls, this.stage, { home: () => this.view('front', true), label: opts.keysLabel, touchGate: true });
    this.layer = new SpotLayer(this.camera, this.renderer.domElement, opts.main ? new Set(opts.main) : null);

    // museum lighting (D-096): environment, warm key spot (shadow on medium/high), cool rim, a soft fill, and a floor
    // reflection on medium/high
    this.stage.roomEnv(this.scene, 0.9);
    museumLights(this.stage, this.scene, { center: [0, 0.4, 0], radius: 2.7, key: [1.0, 4.0, 3.4], rim: [-3.5, 2.0, -2.4], keyIntensity: 2.3, rimIntensity: 1.1 });
    const fill = new THREE.DirectionalLight(0xffe6cc, 0.35); fill.position.set(-2.5, 1.2, 3.2);
    this.scene.add(fill);

    this.build(tier);
    this.scene.add(this.overlay.group);
    this.makeSpots();
    this.setExplode(0);
    this.view('front', true);

    this.stage.draw = () => { this.renderer.render(this.scene, this.camera); this.overlay.render(this.scene, this.camera); this.updateSpots(); };
    this.stage.onResize = (w, h) => { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.overlay.setSize(w, h); this.view(this.viewNow, true); };
    const cv = this.renderer.domElement;
    cv.addEventListener('keydown', this.onKey);
    cv.addEventListener('pointerdown', this.onDown);
    cv.addEventListener('pointerup', this.onUp);
    this.renderer.shadowMap.needsUpdate = true;
    if (this.stage.probe() === 'low') this.renderer.shadowMap.enabled = false; // a slow GPU drops one tier (one-way)
    this.stage.invalidate();
    this.rig.idleSpin();
  }

  // ------------------------------------------------------------------------------------------------ model
  private build(tier: Tier) {
    const low = tier === 'low', seg = low ? 40 : 72;
    const std = (color: number, roughness: number, metalness: number, o: THREE.MeshStandardMaterialParameters = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide, ...o });
    const phys = (o: THREE.MeshPhysicalMaterialParameters) => (low ? std(o.color as number, o.roughness ?? 0.5, o.metalness ?? 0) : new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...o }));
    const alu = std(0xc6cad0, 0.3, 1), cu = std(0xc97b4a, 0.27, 1), semi = std(0x18191b, 0.86, 0);
    const xlpe = phys({ color: 0xebe6d6, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25, sheen: 0.4, sheenColor: new THREE.Color(0xfff8e8), sheenRoughness: 0.5 });
    const sheath = phys({ color: 0xa3241c, roughness: 0.48, clearcoat: 0.3, clearcoatRoughness: 0.4 });
    const tapeMap = tapeTex(); tapeMap.repeat.set(4, 24);
    const binder = std(0xe3e6e8, 0.55, 0, { map: tapeMap });
    const fibre = fibreTex(); fibre.repeat.set(14, 1);
    const fillers = std(0xd6d2c8, 0.95, 0, { map: fibre });
    const C = CORE, K = CABLE;
    const len = (id: LayerId) => (LAYERS.find((l) => l.id === id)!.end - X0) * S;
    const group = (id: LayerId) => { const g = new THREE.Group(); g.position.x = X0 * S; this.groups.set(id, g); this.scene.add(g); return g; };
    const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, part: CablePartId, shadow = true) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.userData.part = part;
      if (!low && shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
      g.add(mesh); this.pickables.push(mesh);
      return mesh;
    };
    const Y = AXIS_Y;

    // sheath with its printed legend (a thin band on the front-top, drawn over the sheath)
    const gs = group('sheath'), Ls = len('sheath');
    add(gs, merge(tube(K.RB, K.RS, Ls, Y, 0, seg)), sheath, 'sheath');
    const print = new THREE.MeshStandardMaterial({ map: printTex(), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, depthWrite: false });
    add(gs, shell(K.RS, Ls * 0.78, Y, 0, 24, (-30 - 6) * (Math.PI / 180), 12 * (Math.PI / 180)).translate(Ls * 0.11, 0, 0), print, 'sheath', false);
    // separation tape and fillers (the fillers fill the laid-up circle round the three cores)
    const gb = group('binder');
    add(gb, merge(tube(K.RL, K.RB, len('binder'), Y, 0, seg)), binder, 'binder');
    const gf = group('fillers'), Lf = len('fillers');
    const shape = new THREE.Shape().absarc(0, 0, K.RL * S, 0, Math.PI * 2, false);
    for (const c of CORES) shape.holes.push(new THREE.Path().absarc(-c.z * S, c.y * S, (C.rCore - 0.05) * S, 0, Math.PI * 2, true));
    add(gf, new THREE.ExtrudeGeometry(shape, { depth: Lf, bevelEnabled: false, curveSegments: low ? 24 : 48 }).rotateY(Math.PI / 2).translate(0, Y * S, 0), fillers, 'fillers');

    // metallic screen: copper wires over the identification tapes, on each core
    const gw = group('screen'), Lw = len('screen'), Lt = (TAPE_END - X0) * S;
    const nW = low ? 25 : SCC_300.wiresApprox, wr = C.rIS + C.rWire;
    const wires: THREE.BufferGeometry[] = [];
    for (const c of CORES) for (let i = 0; i < nW; i++) wires.push(new THREE.TubeGeometry(new Helix(Lw, wr, Y + c.y, c.z, 300, (i / nW) * Math.PI * 2), low ? 20 : 36, C.rWire * S, low ? 4 : 6, false));
    add(gw, merge(wires), cu, 'screen');
    CORES.forEach((c, i) => {
      const g = new THREE.TubeGeometry(new Helix(Lt, C.rIS + 0.22, Y + c.y, c.z, 55, i), low ? 60 : 120, 0.28 * S, 4, false);
      add(gw, g, std(c.tape, 0.5, 0), 'screen', false);
    });
    // per core: insulation screen, XLPE, conductor screen
    for (const [id, r0, r1, m] of [['insScreen', C.rX, C.rIS, semi], ['xlpe', C.rCS, C.rX, xlpe], ['condScreen', C.rC, C.rCS, semi]] as const) {
      const g = group(id), L = len(id);
      add(g, merge(CORES.flatMap((c) => tube(r0, r1, L, Y + c.y, c.z, seg))), m, id);
    }
    // conductor: a core rod, the outer layer of 18 compacted helical strands, and the strand pattern on both end faces
    const gc = group('conductor'), Lc = len('conductor');
    const ns = 18, rs = (C.rC * Math.sin(Math.PI / ns)) / (1 + Math.sin(Math.PI / ns)), rsC = rs * 1.12;
    const strands: THREE.BufferGeometry[] = [];
    for (const c of CORES) {
      strands.push(shell(C.rC - rs, Lc, Y + c.y, c.z, seg));
      for (let i = 0; i < ns; i++) strands.push(new THREE.TubeGeometry(new Helix(Lc, C.rC - rsC, Y + c.y, c.z, 260, (i / ns) * Math.PI * 2), low ? 40 : 80, rsC * S, low ? 5 : 8, false));
    }
    add(gc, merge(strands), alu, 'conductor');
    const face = new THREE.MeshStandardMaterial({ map: strandTex(), metalness: 0.85, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    add(gc, merge(CORES.flatMap((c) => [cap(0, C.rC, -0.0004, Y + c.y, c.z, 40, -1), cap(0, C.rC, Lc + 0.0004, Y + c.y, c.z, 40, 1)])), face, 'conductor', false);

    // the floor (the sheath lies on it)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.95 }));
    floor.receiveShadow = !low; this.scene.add(floor);
  }

  /** Separate the layers along the axis: 0 = the plain cut-back … 1 = every step lengthened. */
  setExplode(k: number) {
    this.k = Math.min(1, Math.max(0, k));
    for (const [id, g] of this.groups) g.scale.x = stretch(id, this.k);
    for (const s of this.spots) {
      const o = this.overlay.group.children[s.n]!;
      o.position.set(...spotAt(s.n, this.k).at);
    }
    this.renderer.shadowMap.needsUpdate = true;
    this.stage.invalidate();
  }

  // ------------------------------------------------------------------------------------------------ camera
  /** Preset views; the distance grows on narrow (portrait) screens so the cable stays in frame. */
  view(id: CableViewId, cut = false) {
    this.viewNow = id;
    const a = this.camera.aspect || 1.5;
    const k = Math.min(2.6, Math.max(1, (a < 1.45 ? 1.3 : 1.55) / a));
    const y = AXIS_Y * S;
    const V = (dx: number, dy: number, dz: number, d: number, tx: number, ty: number, tz: number): [THREE.Vector3, number, THREE.Vector3] => [new THREE.Vector3(dx, dy, dz).normalize(), d, new THREE.Vector3(tx, ty, tz)];
    const P: Record<CableViewId, [THREE.Vector3, number, THREE.Vector3]> = {
      // narrow (portrait or 4:3) stages look along the cable more, so it fills the frame diagonally
      front: a < 1.45 ? V(0.62, 0.5, 0.6, 5.8, 0.25, y - 0.05, 0) : V(0.2, 0.4, 0.89, 6.6, 0.0, y - 0.05, 0),
      end: V(-0.85, 0.3, 0.45, 1.9, X0 * S + 0.3, y, 0),
      steps: V(0.3, 0.48, 0.83, 2.7, 1.1, y, 0),
      top: V(0.02, 0.96, 0.28, 6.4, 0.0, y, 0),
    };
    const [dir, dist, tgt] = P[id];
    const pos = tgt.clone().addScaledVector(dir, dist * k);
    if (cut) this.rig.jump(pos, tgt); else this.rig.flyTo(pos, tgt);
  }

  /** A tour stop (D-096 B3): camera (widened on narrow stages like the views), explode and pinned part. */
  tourTo(s: TourStop | null) {
    this.layer.tour = s?.part ?? null;
    if (!s) { this.stage.invalidate(); return; }
    if (s.explode !== undefined) this.setExplode(s.explode);
    const a = this.camera.aspect || 1.5, k = Math.min(2.6, Math.max(1, (a < 1.45 ? 1.3 : 1.55) / a));
    this.rig.aim(s.cam.dir, s.cam.d * k, s.cam.at);
  }
  /** On-stage buttons (D-096 B1): zoom (factor < 1 is closer), back to the first view, touch rotation, all parts. */
  zoom(f: number) { this.rig.dolly(f); }
  reset() { this.view('front'); }
  setTouchRotate(on: boolean) { this.rig.setTouchRotate(on); }
  showAll(on: boolean) { this.layer.all = on; this.stage.invalidate(); }
  select(id: string | null) { this.layer.selected = id; this.stage.invalidate(); }

  private onKey = (e: KeyboardEvent) => {
    const v = ({ '1': 'front', '2': 'end', '3': 'steps', '4': 'top' } as Record<string, CableViewId>)[e.key];
    if (v) { e.preventDefault(); this.view(v); this.opts.onView?.(v); }
  };
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; };
  private onUp = (e: PointerEvent) => {
    const d = this.down; this.down = null;
    if (!d || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6) return;
    const rc = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1), this.camera);
    const hit = this.ray.intersectObjects(this.pickables, false)[0];
    if (hit) this.opts.onSpot(hit.object.userData.part as CablePartId);
  };

  // ------------------------------------------------------------------------------------------------ hotspots
  private makeSpots() {
    this.opts.spots.forEach((def, n) => {
      const { at, out } = spotAt(n, 0);
      const el = this.overlay.hotspot({ id: def.id, at: new THREE.Vector3(...at), label: `${def.text} · ${def.label}`, className: 'rmu-spot rmu-spot-part', onActivate: (id) => this.opts.onSpot(id as CablePartId) });
      const s = document.createElement('span'); s.className = 'n'; s.textContent = def.text; el.replaceChildren(s);
      this.spots.push({ id: def.id, def, el, n, out: new THREE.Vector3(...out), world: this.overlay.group.children[n]!.position });
    });
  }
  private updateSpots() {
    const cam = this.camera.position;
    this.layer.place(this.spots, (s) => {
      // off-stage: hidden so Tab never lands on an invisible hotspot
      const p = this.ndc.copy(s.world).project(this.camera);
      if (p.x < -0.97 || p.x > 0.97 || p.y < -0.97 || p.y > 0.97 || p.z > 1) return false;
      // on the far side of its layer: hidden
      return this.tmp.subVectors(cam, s.world).normalize().dot(s.out) >= -0.08;
    });
  }
  /** Ids of the hotspots currently shown (tests). */
  visibleSpots(): string[] { return this.spots.filter((s) => s.el.dataset.hidden !== '1').map((s) => s.def.id); }

  // ------------------------------------------------------------------------------------------------ text alternative
  table(head: string[], rows: string[][]) { this.alt.rows(head, rows); }
  announce(msg: string) { this.alt.announce(msg); }

  dispose() {
    const cv = this.renderer.domElement;
    cv.removeEventListener('keydown', this.onKey); cv.removeEventListener('pointerdown', this.onDown); cv.removeEventListener('pointerup', this.onUp);
    this.rig.dispose();
    this.overlay.dispose(); this.alt.dispose();
    this.stage.dispose(this.scene);
  }
}
