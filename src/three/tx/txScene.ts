import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Stage } from '../stage';
import { CameraRig } from '../controls';
import { Overlay, TextAlt } from '../overlay';
import type { Tier } from '../tiers';
import { museumLights } from '../museum';
import { SpotLayer } from '../spots';
import type { TourStop } from '../../rmu/tour';
import { CONS, CORE, EARTH, HV_X, HV_Z, INSIDE_K, LV_X, LV_Z, OIL_Y, PLATE, TANK, TAP, TX_EX_MAIN, TX_EX_OFF, TX_EX_OUT, TX_PART_EX, WIND, cutZ, type TxExGroup, type TxPartId, type TxViewId } from './model';

/**
 * 3D distribution-transformer cutaway for «المعرض» (#/gallery/tx). Procedural geometry only (no downloaded model):
 * a generic oil-immersed ONAN unit with corrugated fins, a conservator, HV and LV bushings, an off-load tap-changer
 * head, a three-limb core with LV (inner) and HV (outer) windings, the oil surface, a rating plate and an earthing
 * terminal. Built on the 3D kit (D-052) like the RMU scene: Stage (tier, on-demand loop, dispose), CameraRig
 * (touch, mouse, keyboard), Overlay (Arabic HTML hotspots) and TextAlt (parts table + live region).
 *
 * Cutaway: one clipping plane z = c (src/three/tx/model.ts `cutZ`) cuts the tank walls, fins and skids, the core and
 * the windings; the cover and everything on it stays. Cut solids are capped with stencil caps on the medium and high
 * tiers and shown in a flat section colour (back faces) on the low tier, as in the RMU scene. Nothing moves on its
 * own: frames are drawn only for input, a view change or a cut change.
 *
 * Exploded view (D-102): `setExplode(1)` moves the main parts apart along y (src/three/tx/model.ts `TX_EX_OFF`) over
 * 1.2 s and `setExplode(0)` puts them back; under reduced motion each is a cut. The page keeps the cutaway at 0 while
 * the parts are apart (one clipping plane is for the assembled unit).
 */
export interface TxSpot { id: TxPartId; at: readonly [number, number, number]; inside?: boolean; label: string; text: string }
export interface TxSceneOpts {
  quality?: string | null;
  keysLabel: string;
  caption: string;
  spots: TxSpot[];
  onSpot: (id: TxPartId) => void;
  /** a preset view chosen from the canvas keyboard (number keys), so the page's view buttons stay in step */
  onView?: (v: TxViewId) => void;
  /** the main parts, pinned by default (D-096); the others show with «كل الأجزاء» */
  main?: string[];
}

const BG = '#0d131c';
const SECTION = 0xe2552d;

type V3 = [number, number, number];
const box = (w: number, h: number, d: number, [x, y, z]: V3) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const span = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => box(x1 - x0, y1 - y0, z1 - z0, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
/** Vertical cylinder from y0 to y1 at (x, z). */
const cyl = (r: number, y0: number, y1: number, x: number, z: number, seg = 16, r1 = r) => new THREE.CylinderGeometry(r1, r, y1 - y0, seg).translate(x, (y0 + y1) / 2, z);
/** Merge geometries (non-indexed position, normal, uv). Each part keeps its own closed surface (stencil caps). */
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
  for (const g of gs) g.dispose();
  for (const g of parts) g.dispose();
  return out;
}
/** A ring solid (winding) by lathe: inner and outer radius, height; closed, so it can be capped. */
const ring = (r0: number, r1: number, y0: number, y1: number, x: number, z: number) =>
  new THREE.LatheGeometry([new THREE.Vector2(r0, y1), new THREE.Vector2(r1, y1), new THREE.Vector2(r1, y0), new THREE.Vector2(r0, y0), new THREE.Vector2(r0, y1)], 40).translate(x, 0, z);
/** A bushing by lathe: flange, body with sheds, cap. */
function bushing(h: number, r: number, sheds: number, x: number, z: number, y0: number) {
  const p: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(r * 1.5, 0), new THREE.Vector2(r * 1.5, 0.02), new THREE.Vector2(r, 0.025)];
  const step = (h - 0.06) / sheds;
  for (let i = 0; i < sheds; i++) { const y = 0.04 + i * step; p.push(new THREE.Vector2(r, y), new THREE.Vector2(r * 1.75, y + step * 0.35), new THREE.Vector2(r * 1.7, y + step * 0.5), new THREE.Vector2(r, y + step * 0.6)); }
  p.push(new THREE.Vector2(r * 0.85, h), new THREE.Vector2(0, h));
  return new THREE.LatheGeometry(p, 20).translate(x, y0, z);
}

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const AR = '"Tayyar Arabic", "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif', LA = '"IBM Plex Sans", sans-serif';
function plateTex() {
  return canvasTex(512, 332, (c) => {
    c.fillStyle = '#e7e8e3'; c.fillRect(0, 0, 512, 332); c.strokeStyle = '#444'; c.lineWidth = 6; c.strokeRect(8, 8, 496, 316);
    c.fillStyle = '#1d1f22'; c.textAlign = 'center';
    c.font = `700 34px ${LA}`; c.fillText('DISTRIBUTION TRANSFORMER', 256, 58);
    c.font = `600 30px ${LA}`;
    c.fillText('500 kVA    ONAN    60 Hz', 256, 112);
    c.fillText('13.8 kV / 400 V    Dyn11', 256, 160);
    c.fillText('uk 5 %    TAPS ±2 × 2.5 %', 256, 208);
    c.fillStyle = '#8a1c1c'; c.font = `700 30px ${AR}`; c.fillText('نموذج تعليمي عام', 256, 262);
    c.font = `600 22px ${LA}`; c.fillText('GENERIC TEACHING MODEL', 256, 300);
  });
}
function dialTex(kind: 'tap' | 'oil' | 'earth') {
  return canvasTex(256, 256, (c) => {
    if (kind === 'earth') {
      c.fillStyle = '#1d8a3c'; c.fillRect(0, 0, 256, 256);
      for (let i = -2; i < 6; i++) { c.fillStyle = '#f2c500'; c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 32, 0); c.lineTo(i * 64 + 32 + 256, 256); c.lineTo(i * 64 + 256, 256); c.fill(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 84, 0, 7); c.fill();
      c.strokeStyle = '#111'; c.lineWidth = 12; c.lineCap = 'round';
      c.beginPath(); c.moveTo(128, 64); c.lineTo(128, 128); c.moveTo(78, 128); c.lineTo(178, 128); c.moveTo(96, 156); c.lineTo(160, 156); c.moveTo(114, 184); c.lineTo(142, 184); c.stroke();
      return;
    }
    c.fillStyle = '#f2f2ee'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill();
    c.strokeStyle = '#333'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#1d1f22'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (kind === 'tap') {
      c.font = `700 34px ${LA}`;
      for (let i = 0; i < 5; i++) { const a = -Math.PI * 0.8 + i * Math.PI * 0.4 - Math.PI / 2; c.fillText(String(i + 1), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
      c.font = `700 17px ${LA}`; c.fillStyle = '#a3171d'; c.fillText('DE-ENERGISED', 128, 186); c.fillText('ONLY', 128, 206);
    } else {
      c.lineWidth = 18;
      const arc = (a0: number, a1: number, col: string) => { c.strokeStyle = col; c.beginPath(); c.arc(128, 128, 92, a0, a1); c.stroke(); };
      arc(Math.PI * 0.75, Math.PI * 1.05, '#c62828'); arc(Math.PI * 1.05, Math.PI * 1.95, '#2e7d32'); arc(Math.PI * 1.95, Math.PI * 2.25, '#c62828');
      c.font = `700 26px ${LA}`; c.fillText('MIN', 66, 196); c.fillText('MAX', 190, 196); c.fillText('OIL', 128, 170);
    }
  });
}
/** Studio floor with the contact shadow baked in. */
function floorTex() {
  return canvasTex(512, 512, (c) => {
    c.fillStyle = BG; c.fillRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, '#3a414b'); g.addColorStop(0.4, '#262c35'); g.addColorStop(1, BG);
    c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    const s = c.createRadialGradient(256, 256, 10, 256, 256, 120);
    s.addColorStop(0, 'rgba(0,0,0,0.8)'); s.addColorStop(0.6, 'rgba(0,0,0,0.45)'); s.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(256, 256); c.scale(1.45, 0.85); c.translate(-256, -256); c.fillStyle = s; c.fillRect(0, 0, 512, 512); c.restore();
  });
}

export class TxScene {
  readonly stage: Stage;
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private rig: CameraRig;
  private overlay: Overlay;
  private alt: TextAlt;
  private plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), cutZ(0));
  private cutK = 0;
  private capPlane: THREE.Mesh | null = null;
  private capped: THREE.Mesh[] = [];
  private pickables: THREE.Mesh[] = [];
  private spots: { id: string; def: TxSpot; el: HTMLElement; world: THREE.Vector3 }[] = [];
  private layer: SpotLayer;
  private ndc = new THREE.Vector3();
  private down: { x: number; y: number } | null = null;
  private ray = new THREE.Raycaster();
  private viewNow: TxViewId = 'front';
  private exK = 0;
  private exTo = 0;
  private exMeshes: THREE.Object3D[] = [];
  private leads: THREE.Object3D[] = [];

  get tier(): Tier { return this.stage.tier; }
  get reduced() { return this.stage.reduced; }
  get frames() { return this.stage.frames; }
  get disposed() { return this.stage.disposed; }
  get cut() { return this.cutK; }
  /** explode now (0…1) and the value it is moving to */
  get explode() { return this.exK; }
  get explodeTarget() { return this.exTo; }
  get flying() { return this.rig.flying; }
  get spinning() { return this.rig.spinning; }
  get touchRotate() { return this.rig.touchRotate; }

  constructor(host: HTMLElement, private opts: TxSceneOpts) {
    this.stage = new Stage(host, { quality: opts.quality, toneMapping: THREE.NeutralToneMapping, exposure: 1.0, stencil: true, ambientMs: 0 });
    this.renderer = this.stage.renderer;
    this.renderer.localClippingEnabled = true;
    const tier = this.stage.tier, low = tier === 'low';
    this.renderer.shadowMap.enabled = !low;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    const { w, h } = this.stage.size();
    this.overlay = new Overlay(host, w, h);
    this.alt = new TextAlt(host, opts.caption);
    // the page shows the same parts table visibly: screen readers meet one table, not two (as the RMU pages)
    this.alt.table.setAttribute('aria-hidden', 'true'); this.alt.table.dir = 'auto';
    this.scene.background = new THREE.Color(BG);

    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.05, 40);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.12;
    this.controls.minDistance = 0.8; this.controls.maxDistance = 8;
    this.controls.maxPolarAngle = 1.52; this.controls.minPolarAngle = 0.12;
    this.controls.screenSpacePanning = true;
    this.rig = new CameraRig(this.camera, this.controls, this.stage, { home: () => this.view('front', true), label: opts.keysLabel, touchGate: true });
    this.layer = new SpotLayer(this.camera, this.renderer.domElement, opts.main ? new Set(opts.main) : null);

    // museum lighting (D-096): environment, warm key spot (shadow on medium/high), cool rim, floor reflection on medium/high
    this.stage.roomEnv(this.scene, 0.8);
    museumLights(this.stage, this.scene, { center: [0, 0.75, 0], radius: 1.05, key: [1.4, 3.7, 2.8], rim: [-3, 2.2, -2.6], keyIntensity: 2.2, rimIntensity: 1.05 });

    this.build(low);
    this.setupClipping(low);
    this.scene.add(this.overlay.group);
    this.makeSpots();
    this.view('front', true);

    this.stage.draw = () => { this.renderer.render(this.scene, this.camera); this.overlay.render(this.scene, this.camera); this.updateSpots(); };
    this.stage.onResize = (w, h) => { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.overlay.setSize(w, h); if (this.exTo > 0) this.frameExplode(true); else this.view(this.viewNow, true); };
    this.stage.onFrame(this.tick);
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
  private build(low: boolean) {
    const std = (color: number, roughness: number, metalness: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
    const paint = std(0x8e9a9b, 0.55, 0.25), steel = std(0x5b6169, 0.42, 0.65), copper = std(0xc27a45, 0.32, 0.85), paper = std(0xb89466, 0.7, 0.05);
    const porcelain = std(0x6e3a24, 0.22, 0.05), brass = std(0xc9a24a, 0.3, 0.9), dark = std(0x30353b, 0.5, 0.4), gel = std(0xd9862b, 0.6, 0);
    const oil = std(0xd9a13b, 0.15, 0, { transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
    const T = TANK, top = T.y1;
    const add = (g: THREE.BufferGeometry, m: THREE.Material, part: TxPartId, o: { clip?: boolean; cap?: boolean; shadow?: boolean; ex?: TxExGroup; lead?: boolean } = {}) => {
      const mesh = new THREE.Mesh(g, m);
      mesh.userData.part = part; mesh.userData.clip = !!o.clip;
      this.exTag(mesh, o.ex ?? TX_PART_EX[part]);
      if (o.lead) this.leads.push(mesh);
      if (!low && o.shadow !== false) { mesh.castShadow = true; mesh.receiveShadow = true; }
      if (o.cap) this.capped.push(mesh);
      this.pickables.push(mesh);
      this.scene.add(mesh);
      return mesh;
    };

    // tank: walls, bottom, skids and corrugated fins (front, back, left); each a closed box, merged into one mesh
    const t = T.wall, hs: THREE.BufferGeometry[] = [
      span(T.x0, T.x1, T.y0, top, T.z1 - t, T.z1), span(T.x0, T.x1, T.y0, top, T.z0, T.z0 + t),
      span(T.x0, T.x0 + t, T.y0, top, T.z0 + t, T.z1 - t), span(T.x1 - t, T.x1, T.y0, top, T.z0 + t, T.z1 - t),
      span(T.x0 + t, T.x1 - t, T.y0, T.y0 + t, T.z0 + t, T.z1 - t),
      span(T.x0 + 0.05, T.x1 - 0.05, 0, T.y0, 0.17, 0.25), span(T.x0 + 0.05, T.x1 - 0.05, 0, T.y0, -0.25, -0.17),
    ];
    const fy0 = T.y0 + 0.06, fy1 = top - 0.07, fh = fy1 - fy0, fw = 0.006;
    for (let x = T.x0 + 0.05; x < T.x1 - 0.03; x += T.pitch) {
      hs.push(box(fw, fh, T.fin, [x, (fy0 + fy1) / 2, T.z1 + T.fin / 2]), box(fw, fh, T.fin, [x, (fy0 + fy1) / 2, T.z0 - T.fin / 2]));
    }
    for (let z = T.z0 + 0.05; z < T.z1 - 0.03; z += T.pitch) hs.push(box(T.fin, fh, fw, [T.x0 - T.fin / 2, (fy0 + fy1) / 2, z]));
    add(merge(hs), paint, 'tank', { clip: true, cap: true });
    // cover (not cut) with its rim, and two lifting lugs
    add(merge([span(T.x0 - 0.03, T.x1 + 0.03, top, top + 0.03, T.z0 - 0.03, T.z1 + 0.03), box(0.012, 0.06, 0.05, [T.x0 + 0.06, top + 0.06, 0]), box(0.012, 0.06, 0.05, [T.x1 - 0.06, top + 0.06, 0])]), paint, 'tank', { ex: 'cover' });

    // core: three octagonal limbs (stepped section) and two yokes
    const C = CORE, ly0 = C.y0 + C.yoke, ly1 = C.y1 - C.yoke, yx = C.limbs[2] + C.r + 0.02;
    add(merge([
      ...C.limbs.map((x) => cyl(C.r, ly0, ly1, x, 0, 8)),
      span(-yx, yx, C.y0, ly0, -C.depth / 2, C.depth / 2), span(-yx, yx, ly1, C.y1, -C.depth / 2, C.depth / 2),
    ]), steel, 'core', { clip: true, cap: true });
    // windings: LV inside (copper foil), HV outside (paper-covered wire)
    add(merge(C.limbs.map((x) => ring(WIND.lv[0], WIND.lv[1], WIND.y0, WIND.y1, x, 0))), copper, 'lvWinding', { clip: true, cap: true });
    add(merge(C.limbs.map((x) => ring(WIND.hv[0], WIND.hv[1], WIND.y0 + 0.02, WIND.y1 - 0.02, x, 0))), paper, 'hvWinding', { clip: true, cap: true });
    // leads from the windings up to the bushings (cut with the tank, not capped: thin)
    const hvR = (WIND.hv[0] + WIND.hv[1]) / 2, lvR = (WIND.lv[0] + WIND.lv[1]) / 2;
    add(merge([...HV_X.map((x) => cyl(0.006, WIND.y1 - 0.02, top, x, Math.min(hvR, HV_Z), 6)), ...LV_X.map((x) => cyl(0.008, WIND.y1, top, x, Math.max(-lvR, LV_Z), 6))]), copper, 'lvWinding', { clip: true, shadow: false, lead: true });
    // oil surface just under the cover
    add(new THREE.PlaneGeometry(T.x1 - T.x0 - 2 * t, T.z1 - T.z0 - 2 * t).rotateX(-Math.PI / 2).translate(0, OIL_Y, 0), oil, 'oil', { clip: true, shadow: false });

    // bushings on the cover
    add(merge(HV_X.map((x) => bushing(0.32, 0.032, 5, x, HV_Z, top + 0.03))), porcelain, 'hv');
    add(merge(LV_X.map((x) => bushing(0.15, 0.03, 2, x, LV_Z, top + 0.03))), porcelain, 'lv');
    add(merge([...HV_X.map((x) => cyl(0.012, top + 0.34, top + 0.4, x, HV_Z, 10)), ...LV_X.map((x) => cyl(0.016, top + 0.17, top + 0.23, x, LV_Z, 10))]), brass, 'hv');

    // conservator on two brackets, its pipe to the cover, the oil gauge, and the breather on the right wall
    const K = CONS;
    add(merge([
      new THREE.CylinderGeometry(K.r, K.r, K.x1 - K.x0, 28).rotateZ(Math.PI / 2).translate(0, K.y, K.z),
      span(-0.3, -0.28, top + 0.03, K.y - K.r * 0.6, K.z - 0.04, K.z + 0.04), span(0.28, 0.3, top + 0.03, K.y - K.r * 0.6, K.z - 0.04, K.z + 0.04),
      cyl(0.016, top + 0.03, K.y - K.r + 0.01, -0.12, K.z, 10),
      new THREE.CylinderGeometry(0.008, 0.008, T.x1 + 0.06 - K.x1, 8).rotateZ(Math.PI / 2).translate((K.x1 + T.x1 + 0.06) / 2, K.y - 0.04, K.z),
      cyl(0.008, 1.02, K.y - 0.04, T.x1 + 0.06, K.z, 8),
    ]), paint, 'conservator');
    add(cyl(0.032, 0.86, 1.02, T.x1 + 0.06, K.z, 14), gel, 'conservator');
    const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.045, 32), new THREE.MeshStandardMaterial({ map: dialTex('oil'), roughness: 0.4 }));
    gauge.position.set(0.27, K.y, K.z + K.r + 0.003); gauge.userData.part = 'conservator'; this.exTag(gauge, 'conservator'); this.scene.add(gauge); this.pickables.push(gauge);

    // off-load tap-changer head: boss, dial, handle with its pointer and the locking pin
    add(cyl(0.05, top + 0.03, top + 0.07, TAP.x, TAP.z, 24), dark, 'tap');
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.048, 32).rotateX(-Math.PI / 2).translate(TAP.x, top + 0.0705, TAP.z), new THREE.MeshStandardMaterial({ map: dialTex('tap'), roughness: 0.4 }));
    dial.userData.part = 'tap'; this.exTag(dial, 'cover'); this.scene.add(dial); this.pickables.push(dial);
    add(merge([box(0.016, 0.03, 0.075, [TAP.x, top + 0.088, TAP.z - 0.01]), cyl(0.006, top + 0.07, top + 0.1, TAP.x + 0.035, TAP.z - 0.02, 8)]), new THREE.MeshStandardMaterial({ color: 0xd8c021, roughness: 0.45 }), 'tap');

    // rating plate and earthing terminal on the right wall (no fins there)
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(PLATE.w, PLATE.h).rotateY(Math.PI / 2).translate(T.x1 + 0.003, PLATE.y, PLATE.z), new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.35, metalness: 0.2 }));
    plate.userData.part = 'plate'; plate.userData.clip = true; this.exTag(plate, 'tank'); this.scene.add(plate); this.pickables.push(plate);
    add(merge([new THREE.CylinderGeometry(0.022, 0.022, 0.03, 16).rotateZ(Math.PI / 2).translate(T.x1 + 0.015, EARTH.y, EARTH.z), new THREE.CylinderGeometry(0.008, 0.008, 0.05, 10).rotateZ(Math.PI / 2).translate(T.x1 + 0.04, EARTH.y, EARTH.z)]), brass, 'earth');
    const sym = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05).rotateY(Math.PI / 2).translate(T.x1 + 0.003, EARTH.y + 0.06, EARTH.z), new THREE.MeshStandardMaterial({ map: dialTex('earth'), roughness: 0.5 }));
    sym.userData.part = 'earth'; this.exTag(sym, 'tank'); this.scene.add(sym); this.pickables.push(sym);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.95 }));
    floor.receiveShadow = !low; this.scene.add(floor);
  }

  // ------------------------------------------------------------------------------------------------ cutaway
  private setupClipping(low: boolean) {
    this.scene.traverse((o) => {
      if (!o.userData.clip) return;
      const m = (o as THREE.Mesh).material as THREE.Material; m.clippingPlanes = [this.plane]; m.clipShadows = true;
    });
    if (low) {
      const sec = new THREE.MeshBasicMaterial({ color: SECTION, side: THREE.BackSide, clippingPlanes: [this.plane] });
      for (const m of this.capped) { const b = new THREE.Mesh(m.geometry, sec); b.name = 'section'; this.exTag(b, m.userData.ex as TxExGroup); this.scene.add(b); }
    } else {
      // stencil caps (three.js webgl_clipping_stencil): back faces +1, front faces −1, a cap plane where ≠ 0
      const base = { depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, clippingPlanes: [this.plane] };
      const back = new THREE.MeshBasicMaterial({ ...base, side: THREE.BackSide, stencilFail: THREE.IncrementWrapStencilOp, stencilZFail: THREE.IncrementWrapStencilOp, stencilZPass: THREE.IncrementWrapStencilOp });
      const front = new THREE.MeshBasicMaterial({ ...base, side: THREE.FrontSide, stencilFail: THREE.DecrementWrapStencilOp, stencilZFail: THREE.DecrementWrapStencilOp, stencilZPass: THREE.DecrementWrapStencilOp });
      for (const m of this.capped) for (const mat of [back, front]) { const s = new THREE.Mesh(m.geometry, mat); s.renderOrder = 1; s.name = 'stencil'; s.userData.noReflect = true; this.exTag(s, m.userData.ex as TxExGroup); this.scene.add(s); }
      const capMat = new THREE.MeshStandardMaterial({ color: SECTION, roughness: 0.7, metalness: 0, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp });
      this.capPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), capMat);
      this.capPlane.position.y = 0.75;
      this.capPlane.renderOrder = 1.1; this.capPlane.userData.noReflect = true;
      this.capPlane.onAfterRender = (r) => r.clearStencil();
      this.scene.add(this.capPlane);
    }
    this.setCut(0);
  }
  /** Cutaway 0 (closed) … 1 (through the middle of the core). */
  setCut(k: number) {
    this.cutK = Math.min(1, Math.max(0, k));
    const c = cutZ(this.cutK);
    this.plane.constant = c; // normal (0, 0, −1): keeps points with z < c
    const on = this.cutK > 0.001;
    this.scene.traverse((o) => { if (o.name === 'section' || o.name === 'stencil') o.visible = on; });
    if (this.capPlane) { this.capPlane.visible = on; this.capPlane.position.z = c; }
    this.renderer.shadowMap.needsUpdate = true;
    this.stage.invalidate();
  }

  // ------------------------------------------------------------------------------------------------ exploded view
  private exTag(o: THREE.Object3D, g: TxExGroup) { o.userData.ex = g; this.exMeshes.push(o); }
  /** Move the parts apart (1) or together (0): eased over 1.2 s, a cut under reduced motion; the camera frames them. */
  setExplode(k: number) {
    const to = k > 0.5 ? 1 : 0;
    if (to === this.exTo && to === this.exLin) return;
    this.exTo = to;
    if (this.stage.reduced) { this.exLin = to; this.poseExplode(to); }
    this.controls.maxDistance = to ? 16 : 8;
    if (to) this.frameExplode(this.stage.reduced); else this.view(this.viewNow === 'cut' ? 'front' : this.viewNow, this.stage.reduced);
    this.stage.wake();
  }
  /** Back together without moving the camera (a tour stop moves it). */
  private assemble() {
    if (!this.exTo && !this.exLin) return;
    this.exTo = 0; this.controls.maxDistance = 8;
    if (this.stage.reduced) { this.exLin = 0; this.poseExplode(0); }
    this.stage.wake();
  }
  private frameExplode(cut: boolean) {
    const k = Math.min(2.3, Math.max(1, 1.3 / (this.camera.aspect || 1.5)));
    this.rig.aim([0.5, 0.22, 0.84], 8.6 * k, [0, 2.15, 0], cut);
  }
  private poseExplode(k: number) {
    this.exK = k;
    for (const o of this.exMeshes) o.position.y = TX_EX_OFF[o.userData.ex as TxExGroup] * k;
    for (const o of this.leads) o.visible = k < 0.02;
    for (const s of this.spots) { s.world.set(s.def.at[0], s.def.at[1] + TX_EX_OFF[TX_PART_EX[s.def.id]] * k, s.def.at[2]); this.overlay.move(s.id, s.world); }
    this.layer.setMain(k > 0.5 ? new Set(TX_EX_MAIN) : this.opts.main ? new Set(this.opts.main) : null);
    this.renderer.shadowMap.needsUpdate = true;
  }
  /** The linear clock of the move (0…1); the pose follows its smoothstep, so the parts start and stop gently. */
  private exLin = 0;
  private tick = (f: { dt: number; reduced: boolean }) => {
    if (this.exLin === this.exTo) return false;
    const step = f.reduced ? 1 : f.dt / 1.2;
    this.exLin = this.exTo > this.exLin ? Math.min(this.exTo, this.exLin + step) : Math.max(this.exTo, this.exLin - step);
    const u = this.exLin;
    this.poseExplode(u * u * (3 - 2 * u));
    return this.exLin !== this.exTo;
  };

  // ------------------------------------------------------------------------------------------------ camera
  /** Preset views; the distance grows on narrow (portrait) screens so the unit stays in frame. */
  view(id: TxViewId, cut = false) {
    this.viewNow = id;
    const a = this.camera.aspect || 1.5;
    const k = Math.min(2.3, Math.max(1, 1.3 / a));
    const V = (dx: number, dy: number, dz: number, d: number, tx: number, ty: number, tz: number): [THREE.Vector3, number, THREE.Vector3] => [new THREE.Vector3(dx, dy, dz).normalize(), d, new THREE.Vector3(tx, ty, tz)];
    const P: Record<TxViewId, [THREE.Vector3, number, THREE.Vector3]> = {
      front: V(0.42, 0.3, 0.86, 4.3, 0, 0.8, 0),
      cut: V(0.3, 0.16, 0.94, 3.6, 0, 0.72, 0),
      top: V(0.25, 0.85, 0.47, 3.2, 0, 1.2, 0),
      side: V(0.93, 0.2, 0.3, 3.2, 0.3, 0.72, -0.05),
    };
    const [dir, dist, tgt] = P[id];
    const pos = tgt.clone().addScaledVector(dir, dist * k);
    if (cut) this.rig.jump(pos, tgt); else this.rig.flyTo(pos, tgt);
  }

  /** A tour stop (D-096 B3): camera (widened on narrow stages like the views), cutaway and pinned part. */
  tourTo(s: TourStop | null) {
    this.layer.tour = s?.part ?? null;
    if (!s) { this.stage.invalidate(); return; }
    this.assemble(); // a stop shows the assembled unit
    if (s.cut !== undefined) this.setCut(s.cut);
    const k = Math.min(2.3, Math.max(1, 1.3 / (this.camera.aspect || 1.5)));
    this.rig.aim(s.cam.dir, s.cam.d * k, s.cam.at);
  }
  /** On-stage buttons (D-096 B1): zoom (factor < 1 is closer), back to the first view, touch rotation, all parts. */
  zoom(f: number) { this.rig.dolly(f); }
  reset() { if (this.exTo) this.frameExplode(false); else this.view('front'); }
  setTouchRotate(on: boolean) { this.rig.setTouchRotate(on); }
  showAll(on: boolean) { this.layer.all = on; this.stage.invalidate(); }
  select(id: string | null) { this.layer.selected = id; this.stage.invalidate(); }

  private onKey = (e: KeyboardEvent) => {
    const v = ({ '1': 'front', '2': 'cut', '3': 'top', '4': 'side' } as Record<string, TxViewId>)[e.key];
    if (v) { e.preventDefault(); this.view(v); this.opts.onView?.(v); }
  };
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; };
  private onUp = (e: PointerEvent) => {
    const d = this.down; this.down = null;
    if (!d || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6) return;
    const rc = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1), this.camera);
    // the raycaster ignores clipping: skip hits on the cut-away part of a clipped mesh
    const c = cutZ(this.cutK);
    const hit = this.ray.intersectObjects(this.pickables, false).find((h) => !(h.object.userData.clip && h.point.z > c));
    if (hit) this.opts.onSpot(hit.object.userData.part as TxPartId);
  };

  // ------------------------------------------------------------------------------------------------ hotspots
  private makeSpots() {
    for (const def of this.opts.spots) {
      const world = new THREE.Vector3(...def.at);
      const el = this.overlay.hotspot({ id: def.id, at: world, label: `${def.text} · ${def.label}`, className: 'rmu-spot rmu-spot-part', onActivate: (id) => this.opts.onSpot(id as TxPartId) });
      const n = document.createElement('span'); n.className = 'n'; n.textContent = def.text; el.replaceChildren(n);
      this.spots.push({ id: def.id, def, el, world });
    }
  }
  private updateSpots() {
    const cam = this.camera.position;
    this.layer.place(this.spots, (s) => {
      // off-stage: hidden so Tab never lands on an invisible hotspot
      const p = this.ndc.copy(s.world).project(this.camera);
      if (p.x < -0.98 || p.x > 0.98 || p.y < -0.98 || p.y > 0.98 || p.z > 1) return false;
      // an inside part shows through the cutaway, or once the exploded view has lifted it out of the tank (D-102)
      if (s.def.inside && this.cutK < INSIDE_K && !(TX_PART_EX[s.def.id] !== 'tank' && this.exK >= TX_EX_OUT)) return false;
      return cam.z >= s.world.z - 0.2; // not behind the unit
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
    // stencil/section meshes share their geometry with the capped meshes: disposeObject frees each geometry once
    this.stage.dispose(this.scene);
  }
}
