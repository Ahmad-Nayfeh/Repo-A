import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Stage } from '../stage';
import { CameraRig } from '../controls';
import { Overlay, TextAlt } from '../overlay';
import type { Tier } from '../tiers';
import { Batch, buildRmu, canvasTex, makeMats, type Mats } from '../rmu/parts';
import { RmuRig } from '../rmu/rig';
import type { RmuView } from '../rmu/pose';
import type { FnId } from '../../engine/switchgear';
import { museumLights } from '../museum';
import { SpotLayer } from '../spots';
import type { TourStop } from '../../rmu/tour';
import {
  COMP, DOOR_Y, DOORS, ENC, FLOW_PATHS, FLOW_STEPS, INSIDE_K, LV, LV_LEAD_Y, PARTS_X, PLINTH, RMU_AT, RMU_CABLE, RMU_CLOSED, RMU_FX, RMU_S, ROD, TX,
  TX_BOX, TX_LV_X, TX_LV_Z, TX_TOP, doorAngle, type SubPartId, type SubViewId,
} from './model';

/**
 * 3D package (pad-mounted) distribution substation for «المعرض» (#/gallery/substation, D-080). Procedural geometry
 * only: a generic outdoor steel enclosure on a concrete plinth with three compartments behind opening doors (MV with the
 * RMU exhibit's model at 0.88 scale, transformer, LV board), the cable trench cut open in the plinth's front wall,
 * ventilation louvres, generic warning signs, earth bar and an earth electrode in its pit. Built on the 3D kit like the
 * other exhibits: Stage (tier, on-demand loop, dispose), CameraRig, Overlay (HTML hotspots) and TextAlt.
 *
 * Motion: the doors swing in ~0.9 s (a cut under reduced motion); the power-flow highlight is an x-ray line through
 * the equipment whose dashes move only while ambient motion is allowed (not reduced, not the low tier, for a short
 * window after input); otherwise it is drawn still. Nothing else moves; frames are drawn on demand.
 */
export interface SubSpot { id: SubPartId; at: readonly [number, number, number]; inside?: boolean; label: string; text: string }
export interface SubSceneOpts {
  quality?: string | null;
  keysLabel: string;
  caption: string;
  spots: SubSpot[];
  onSpot: (id: SubPartId) => void;
  onView?: (v: SubViewId) => void;
  /** the main parts, pinned by default (D-096); the others show with «كل الأجزاء» */
  main?: string[];
}

const BG = '#0d131c';
type V3 = readonly [number, number, number];
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const at = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
/** Box spanning two corners, as (geometry, matrix). */
const span = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): [THREE.BufferGeometry, THREE.Matrix4] =>
  [box(x1 - x0, y1 - y0, z1 - z0), at((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)];

/** A polyline with rounded corners (radius r), as a smooth curve: cables and flow lines. */
function bent(pts: readonly V3[], r = 0.08): THREE.CatmullRomCurve3 {
  const v = pts.map((p) => new THREE.Vector3(...p)), out: THREE.Vector3[] = [v[0]!];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1]!, b = v[i]!, c = v[i + 1]!;
    const ra = Math.min(r, a.distanceTo(b) / 2), rc = Math.min(r, c.distanceTo(b) / 2);
    out.push(b.clone().lerp(a, ra / a.distanceTo(b)), b.clone().lerp(a, ra / a.distanceTo(b) / 3).lerp(b.clone().lerp(c, rc / c.distanceTo(b) / 3), 0.5), b.clone().lerp(c, rc / c.distanceTo(b)));
  }
  out.push(v[v.length - 1]!);
  return new THREE.CatmullRomCurve3(out, false, 'centripetal');
}
const tube = (pts: readonly V3[], radius: number, seg = 6, r = 0.08) => { const c = bent(pts, r); return new THREE.TubeGeometry(c, Math.max(24, Math.round(c.getLength() * 30)), radius, seg, false); };

/** Generic warning sign: yellow triangle with a lightning flash over «خطر» / DANGER. No utility's design or branding. */
function signTex() {
  return canvasTex(256, 320, (c) => {
    c.fillStyle = '#f4f4ef'; c.fillRect(0, 0, 256, 320);
    c.fillStyle = '#f6c800'; c.strokeStyle = '#111'; c.lineWidth = 14; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(128, 22); c.lineTo(238, 206); c.lineTo(18, 206); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(142, 64); c.lineTo(100, 140); c.lineTo(132, 140); c.lineTo(110, 192); c.lineTo(160, 118); c.lineTo(128, 118); c.lineTo(150, 64); c.closePath(); c.fill();
    c.textAlign = 'center'; c.fillStyle = '#111';
    c.font = '700 44px "Tayyar Arabic", "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif'; c.fillText('خطر', 128, 262);
    c.font = '700 30px "IBM Plex Sans", sans-serif'; c.fillText('DANGER', 128, 302);
  });
}
/** The generic plate on the LV door. */
function plateTex() {
  return canvasTex(384, 240, (c) => {
    c.fillStyle = '#e8e9e4'; c.fillRect(0, 0, 384, 240); c.strokeStyle = '#3a3d40'; c.lineWidth = 6; c.strokeRect(6, 6, 372, 228);
    c.fillStyle = '#1d1f22'; c.textAlign = 'center';
    c.font = '700 30px "Tayyar Arabic", "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif'; c.fillText('محطة توزيع مدمجة', 192, 52);
    c.font = '600 26px "IBM Plex Sans", sans-serif'; c.fillText('13.8 kV / 400 V · 500 kVA', 192, 102);
    c.fillText('Dyn11 · ONAN', 192, 142);
    c.fillStyle = '#8a1c1c'; c.font = '700 22px "Tayyar Arabic", "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif'; c.fillText('نموذج تعليمي عام', 192, 184);
    c.font = '600 18px "IBM Plex Sans", sans-serif'; c.fillText('GENERIC TEACHING MODEL', 192, 214);
  });
}
/** Green/yellow earth-lead stripes. */
function gyTex() {
  const t = canvasTex(64, 8, (c) => { c.fillStyle = '#2f9e44'; c.fillRect(0, 0, 64, 8); c.fillStyle = '#f2cc00'; for (let x = 0; x < 64; x += 16) c.fillRect(x, 0, 8, 8); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 1);
  return t;
}
/** Flow dashes: a dim base with one bright chevron per tile (u along the line). */
function flowTex(col: string) {
  const t = canvasTex(128, 16, (c) => {
    c.fillStyle = col; c.globalAlpha = 0.45; c.fillRect(0, 0, 128, 16);
    c.globalAlpha = 1; const g = c.createLinearGradient(40, 0, 100, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, col); g.addColorStop(1, '#ffffff');
    c.fillStyle = g; c.fillRect(40, 0, 60, 16);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/** Studio floor with the plinth's contact shadow baked in. */
function floorTex() {
  return canvasTex(512, 512, (c) => {
    c.fillStyle = BG; c.fillRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, '#3a414b'); g.addColorStop(0.42, '#252b34'); g.addColorStop(1, BG);
    c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    const s = c.createRadialGradient(256, 256, 8, 256, 256, 110);
    s.addColorStop(0, 'rgba(0,0,0,0.8)'); s.addColorStop(0.6, 'rgba(0,0,0,0.42)'); s.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(256, 256); c.scale(1.3, 0.7); c.translate(-256, -256); c.fillStyle = s; c.fillRect(0, 0, 512, 512); c.restore();
  });
}

export class SubScene {
  readonly stage: Stage;
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private rig: CameraRig;
  private overlay: Overlay;
  private alt: TextAlt;
  private doors: { g: THREE.Group; sign: 1 | -1; open: number }[] = [];
  private doorK = 0;
  private doorTo = 0;
  private flowOn = false;
  private flowGroup = new THREE.Group();
  private flowMaps: THREE.Texture[] = [];
  private spare: THREE.Texture[] = [];
  private spareMats: THREE.Material[] = [];
  private pickables: THREE.Object3D[] = [];
  private spots: { id: string; def: SubSpot; el: HTMLElement; world: THREE.Vector3 }[] = [];
  private layer: SpotLayer;
  private R!: Mats;
  private rmuRig!: RmuRig;
  private glow = new THREE.MeshStandardMaterial({ color: 0xffc233, emissive: 0xff9d00, emissiveIntensity: 1.4, roughness: 0.5 });
  private ndc = new THREE.Vector3();
  private down: { x: number; y: number } | null = null;
  private ray = new THREE.Raycaster();
  private viewNow: SubViewId = 'front';

  get tier(): Tier { return this.stage.tier; }
  get reduced() { return this.stage.reduced; }
  get frames() { return this.stage.frames; }
  get disposed() { return this.stage.disposed; }
  get flying() { return this.rig.flying; }
  /** door fraction now (0 shut … 1 open) and the one asked for */
  get doorsNow() { return this.doorK; }
  get doorsOpen() { return this.doorTo === 1; }
  get flow() { return this.flowOn; }
  get spinning() { return this.rig.spinning; }
  get touchRotate() { return this.rig.touchRotate; }

  constructor(host: HTMLElement, private opts: SubSceneOpts) {
    this.stage = new Stage(host, { quality: opts.quality, toneMapping: THREE.NeutralToneMapping, exposure: 1.0, ambientMs: 12_000 });
    this.renderer = this.stage.renderer;
    const tier = this.stage.tier, low = tier === 'low';
    this.renderer.shadowMap.enabled = !low;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    const { w, h } = this.stage.size();
    this.overlay = new Overlay(host, w, h);
    this.alt = new TextAlt(host, opts.caption);
    // the page shows the same parts table visibly: screen readers meet one table, not two (as the other exhibits)
    this.alt.table.setAttribute('aria-hidden', 'true'); this.alt.table.dir = 'auto';
    this.scene.background = new THREE.Color(BG);
    this.scene.fog = new THREE.Fog(BG, 11, 22);

    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.05, 60);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.12;
    this.controls.minDistance = 1.2; this.controls.maxDistance = 14;
    this.controls.maxPolarAngle = 1.5; this.controls.minPolarAngle = 0.1;
    this.controls.screenSpacePanning = true;
    this.rig = new CameraRig(this.camera, this.controls, this.stage, { home: () => this.view('front', true), label: opts.keysLabel, touchGate: true });
    this.layer = new SpotLayer(this.camera, this.renderer.domElement, opts.main ? new Set(opts.main) : null);

    // museum lighting (D-096): environment, warm key spot (shadow on medium/high), cool rim, a soft fill (the open
    // compartments stay readable), and a floor reflection on medium/high
    this.stage.roomEnv(this.scene, 0.75);
    museumLights(this.stage, this.scene, { center: [0.1, 1.0, 0], radius: 2.3, key: [2.4, 5.4, 5.0], rim: [-4, 2.6, -3], keyIntensity: 2.0, rimIntensity: 1.0 });
    const fill = new THREE.DirectionalLight(0xffe6cc, 0.45); fill.position.set(-3, 1.6, 4);
    this.scene.add(fill);

    this.build(tier);
    this.scene.add(this.overlay.group);
    this.makeSpots();
    this.view('front', true);

    this.stage.onFrame(this.tick);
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
    const low = tier === 'low';
    const std = (color: number, roughness: number, metalness: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
    const R = makeMats(tier, BG); // the RMU's materials (its own textures); the ones the RMU does not use are freed on dispose
    this.R = R;
    const paint = R.paint.clone(), inner = std(0xa9ada8, 0.6, 0.05), dark = std(0x161a1f, 0.8, 0.2), alu = std(0xc6cad0, 0.32, 0.9);
    const concrete = std(0x7f7b74, 0.95, 0), cut = std(0xa89f90, 0.9, 0), trench = std(0x8a8170, 1, 0);
    paint.color.set(0xb2b6b0); // RAL 7035, a touch darker than the RMU so the two read apart
    const copper = R.copper, porcelain = std(0x6e3a24, 0.22, 0.05), brass = R.brass, rubber = std(0x17191c, 0.62, 0);
    const duct = std(0xc9692a, 0.5, 0), tank = std(0x88928f, 0.5, 0.3), mccb = std(0x2c3036, 0.5, 0.15), steel = std(0x9aa1a8, 0.4, 0.75);
    const white = R.white, gy = std(0xffffff, 0.5, 0, { map: gyTex() });
    const sign = std(0xffffff, 0.45, 0, { map: signTex() }), plate = std(0xffffff, 0.4, 0.2, { map: plateTex() });
    const parts = new Map<SubPartId, Batch>();
    const B = (p: SubPartId) => parts.get(p) ?? parts.set(p, new Batch()).get(p)!;
    const add = (p: SubPartId, m: THREE.Material, [g, mx]: [THREE.BufferGeometry, THREE.Matrix4]) => B(p).add(m, g, mx);
    const put = (p: SubPartId, m: THREE.Material, g: THREE.BufferGeometry, mx = new THREE.Matrix4()) => B(p).add(m, g, mx);
    const E = ENC, P = PLINTH;

    // ---- plinth (concrete) with the cable trench: the front wall is cut open between two piers
    const pw = P.wall, sy = P.h - P.slab;
    add('trench', concrete, span(P.x0, P.x1, 0, P.h, P.z0, P.z0 + pw));
    add('trench', concrete, span(P.x0, P.x0 + pw, 0, P.h, P.z0 + pw, P.z1));
    add('trench', concrete, span(P.x1 - pw, P.x1, 0, P.h, P.z0 + pw, P.z1));
    add('trench', concrete, span(P.x0 + pw, P.x1 - pw, sy, P.h, P.z0 + pw, P.z1)); // top slab
    add('trench', concrete, span(P.x0 + pw, P.x0 + 0.22, 0, sy, P.z1 - pw, P.z1)); // piers
    add('trench', concrete, span(P.x1 - 0.22, P.x1 - pw, 0, sy, P.z1 - pw, P.z1));
    add('trench', concrete, span(P.x0 + 0.22, P.x1 - 0.22, 0, 0.05, P.z1 - pw, P.z1)); // sill
    // the cut faces of the opening in a lighter section colour, the trench floor darker
    add('trench', cut, span(P.x0 + 0.22, P.x1 - 0.22, 0.045, 0.055, P.z1 - pw, P.z1 + 0.002));
    add('trench', cut, span(P.x0 + 0.22, P.x1 - 0.22, sy - 0.006, sy + 0.004, P.z1 - pw, P.z1 + 0.002));
    for (const x of [P.x0 + 0.22, P.x1 - 0.22]) add('trench', cut, span(x - 0.005, x + 0.005, 0.05, sy, P.z1 - pw, P.z1 + 0.002));
    add('trench', trench, span(P.x0 + pw, P.x1 - pw, 0.001, 0.004, P.z0 + pw, P.z1 - pw));
    // ducts through the back wall: two for the ring cables, four for the LV feeders
    const TY = 0.17;
    for (const x of [RMU_FX.r1, RMU_FX.r2]) put('ringIn', duct, new THREE.CylinderGeometry(0.062, 0.062, 0.26, 20, 1, true).rotateX(Math.PI / 2), at(x, TY, P.z0 + 0.06));
    for (const x of LV.mccbX) put('trench', duct, new THREE.CylinderGeometry(0.05, 0.05, 0.26, 18, 1, true).rotateX(Math.PI / 2), at(x, TY, P.z0 + 0.06));

    // ---- enclosure: back and side walls, partitions, roof with a watershed ridge, front frame and the fixed top band
    const t = E.wall, top = DOOR_Y[1];
    add('enclosure', paint, span(E.x0, E.x1, E.y0, E.y1, E.z0, E.z0 + t));
    add('enclosure', paint, span(E.x0, E.x0 + t, E.y0, E.y1, E.z0 + t, E.z1));
    add('enclosure', paint, span(E.x1 - t, E.x1, E.y0, E.y1, E.z0 + t, E.z1));
    for (const x of PARTS_X) add('enclosure', inner, span(x - 0.012, x + 0.012, E.y0, E.y1, E.z0 + t, E.z1 - 0.01));
    add('enclosure', inner, span(E.x0 + t, E.x1 - t, E.y0, E.y0 + 0.012, E.z0 + t, E.z1)); // floor plate
    add('enclosure', inner, span(E.x0 + t, E.x1 - t, E.y0 + t, E.y1 - 0.03, E.z0 + t, E.z0 + t + 0.004)); // inner face of the back wall
    const ev = E.eave, rl = E.x1 - E.x0 + 2 * ev, half = (E.z1 - E.z0) / 2 + ev, pitch = 0.07;
    add('enclosure', paint, span(E.x0 - ev, E.x1 + ev, E.y1, E.y1 + 0.04, E.z0 - ev, E.z1 + ev));
    for (const s of [1, -1]) put('enclosure', paint, box(rl, 0.03, half / Math.cos(pitch)), at(0, E.y1 + 0.04 + Math.tan(pitch) * half / 2, s * half / 2, s * pitch));
    for (const x of [E.x0, E.x1 - 0.035, PARTS_X[0] - 0.02, PARTS_X[1] - 0.02]) add('enclosure', paint, span(x, x + 0.035, E.y0, E.y1, E.z1 - 0.03, E.z1));
    add('enclosure', paint, span(E.x0, E.x1, E.y0, DOOR_Y[0], E.z1 - 0.03, E.z1));
    add('enclosure', paint, span(E.x0, PARTS_X[0], top, E.y1, E.z1 - 0.03, E.z1));
    add('enclosure', paint, span(PARTS_X[1], E.x1, top, E.y1, E.z1 - 0.03, E.z1));
    // the fixed louvre band over the transformer compartment (front), and louvres on the back wall behind it
    const lx0 = PARTS_X[0] + 0.02, lx1 = PARTS_X[1] - 0.02;
    add('louvres', paint, span(lx0, lx1, top, top + 0.03, E.z1 - 0.03, E.z1));
    add('louvres', paint, span(lx0, lx1, E.y1 - 0.03, E.y1, E.z1 - 0.03, E.z1));
    add('louvres', dark, span(lx0, lx1, top + 0.03, E.y1 - 0.03, E.z1 - 0.035, E.z1 - 0.03));
    for (let y = top + 0.05; y < E.y1 - 0.04; y += 0.036) put('louvres', paint, box(lx1 - lx0, 0.03, 0.006), at((lx0 + lx1) / 2, y, E.z1 - 0.012, -0.75));
    for (const y0 of [E.y0 + 0.3, E.y1 - 0.55]) {
      add('louvres', dark, span(lx0 + 0.1, lx1 - 0.1, y0, y0 + 0.3, E.z0 - 0.002, E.z0));
      for (let y = y0 + 0.02; y < y0 + 0.29; y += 0.036) put('louvres', paint, box(lx1 - lx0 - 0.2, 0.03, 0.006), at((lx0 + lx1) / 2, y, E.z0 - 0.012, 0.75));
    }

    // ---- MV compartment: the RMU exhibit's model (two ring switches, circuit-breaker tee-off), all closed, in service
    const rmu = buildRmu(R, 'cb', 1);
    rmu.root.scale.setScalar(RMU_S); rmu.root.position.set(RMU_AT.x, RMU_AT.y, RMU_AT.z);
    for (const f of Object.values(rmu.fns)) {
      f.shaft.rotation.x = -RMU_CLOSED; f.bar.rotation.z = RMU_CLOSED;
      f.flags.forEach((m, c) => { m.visible = c === 0; });
      f.cbFlags.forEach((m, c) => { m.visible = c === 0; });
      f.lamps.forEach((m) => { m.material = R.lampOn; });
      f.cover.traverse((o) => { o.userData.part = 'interlock'; });
    }
    rmu.needle.rotation.z = -0.55;
    rmu.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.userData.part ??= 'rmu'; if (!low) { o.castShadow = true; o.receiveShadow = true; } } });
    this.scene.add(rmu.root); this.pickables.push(rmu.root);
    this.rmuRig = new RmuRig(rmu, R, this.glow); // the switching sequence moves the tee-off (D-096 B2)
    for (const m of [R.lampOff, R.fuseOk, R.fuseRed, R.shadow, R.floor, R.shadowCatcher]) this.spareMats.push(m);

    // cables in the trench: the two ring cables (in from the back, up into the RMU) and the tee-off to the transformer box
    const cy = RMU_CABLE.y + 0.06, cz = RMU_CABLE.z;
    for (const x of [RMU_FX.r1, RMU_FX.r2]) put('ringIn', rubber, tube([[x, TY, P.z0 - 0.1], [x, TY, cz], [x, cy, cz]], 0.034, 10, 0.12));
    put('teeOff', rubber, tube([[RMU_FX.t, cy, cz], [RMU_FX.t, TY + 0.04, cz], [TX_BOX.x0 + 0.06, TY + 0.04, cz], [TX_BOX.x0 + 0.06, TY + 0.04, TX.z], [TX_BOX.x0 + 0.06, TX_BOX.y0 + 0.01, TX.z]], 0.026, 10));

    // ---- transformer compartment: hermetic tank on skids, corrugated fins front and back, cover, LV bushings, MV cable box
    const T = TX, tx0 = T.x - T.w / 2, tx1 = T.x + T.w / 2, tz0 = T.z - T.d / 2, tz1 = T.z + T.d / 2;
    for (const z of [tz0 + 0.08, tz1 - 0.08]) add('transformer', steel, span(tx0 + 0.04, tx1 - 0.04, E.y0, T.y0, z - 0.04, z + 0.04));
    add('transformer', tank, span(tx0, tx1, T.y0, TX_TOP, tz0, tz1));
    add('transformer', tank, span(tx0 - 0.02, tx1 + 0.02, TX_TOP, TX_TOP + 0.03, tz0 - 0.02, tz1 + 0.02));
    for (let x = tx0 + 0.04; x < tx1 - 0.02; x += T.pitch) for (const s of [1, -1]) put('transformer', tank, box(0.006, T.h - 0.14, T.fin), at(x, T.y0 + T.h / 2, s > 0 ? tz1 + T.fin / 2 : tz0 - T.fin / 2));
    for (const x of [tx0 + 0.07, tx1 - 0.07]) put('transformer', steel, new THREE.TorusGeometry(0.025, 0.007, 8, 14, Math.PI), at(x, TX_TOP + 0.03, T.z, 0, Math.PI / 2));
    // LV bushings (a b c n) and their brass terminals
    TX_LV_X.forEach((x) => {
      put('transformer', porcelain, new THREE.LatheGeometry([[0, 0], [0.04, 0], [0.04, 0.02], [0.026, 0.025], [0.026, 0.05], [0.045, 0.07], [0.026, 0.09], [0.026, 0.12], [0.02, 0.13], [0, 0.13]].map(([r, y]) => new THREE.Vector2(r, y)), 18), at(x, TX_TOP + 0.03, TX_LV_Z));
      put('transformer', brass, new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), at(x, TX_TOP + 0.19, TX_LV_Z));
    });
    // off-load tap-changer knob and a dial on the cover, front right
    put('transformer', dark, new THREE.CylinderGeometry(0.04, 0.04, 0.03, 20), at(tx1 - 0.12, TX_TOP + 0.045, tz1 - 0.08));
    put('transformer', R.yellow, box(0.012, 0.025, 0.06), at(tx1 - 0.12, TX_TOP + 0.07, tz1 - 0.08));
    put('transformer', white, new THREE.CylinderGeometry(0.035, 0.035, 0.012, 20), at(tx1 - 0.26, TX_TOP + 0.036, tz1 - 0.06));
    // the MV cable box on the left wall (tee-off cable from the RMU enters from below) with its bolted cover
    add('teeOff', tank, span(TX_BOX.x0, TX_BOX.x1, TX_BOX.y0, TX_BOX.y1, TX_BOX.z0, TX_BOX.z1));
    for (const y of [TX_BOX.y0 + 0.04, TX_BOX.y1 - 0.04]) for (const z of [TX_BOX.z0 + 0.04, TX_BOX.z1 - 0.04]) put('teeOff', steel, new THREE.CylinderGeometry(0.008, 0.008, 0.012, 8).rotateZ(Math.PI / 2), at(TX_BOX.x0 - 0.004, y, z));
    put('teeOff', sign, new THREE.PlaneGeometry(0.1, 0.125).rotateY(-Math.PI / 2), at(TX_BOX.x0 - 0.003, (TX_BOX.y0 + TX_BOX.y1) / 2, TX.z));
    // LV leads from the bushings over the partition into the LV board's incomer
    TX_LV_X.forEach((x, i) => {
      const y = LV_LEAD_Y + 0.12 - i * 0.04, ix = LV.x - LV.incomer.w / 2, iy = LV.incomer.y1 - 0.06 - i * 0.07;
      put('lvIncomer', rubber, tube([[x, TX_TOP + 0.21, TX_LV_Z], [x, y, TX_LV_Z], [ix - 0.1 - i * 0.02, y, TX_LV_Z], [ix - 0.1 - i * 0.02, iy, LV.plateZ + 0.1], [ix, iy, LV.plateZ + 0.1]], 0.016, 8, 0.07));
    });

    // ---- LV compartment: mounting plate, incomer breaker, busbars, two rows of four outgoing MCCBs, N and earth bars
    const lp = LV.plateZ, lc0 = COMP.lv[0] + 0.04, lc1 = COMP.lv[1] - 0.04;
    add('lvIncomer', inner, span(lc0, lc1, E.y0 + 0.08, E.y1 - 0.1, lp - 0.01, lp));
    const I = LV.incomer;
    add('lvIncomer', mccb, span(LV.x - I.w / 2, LV.x + I.w / 2, I.y0, I.y1, lp, lp + I.d));
    add('lvIncomer', dark, span(LV.x - 0.12, LV.x + 0.12, I.y0 + 0.06, I.y1 - 0.08, lp + I.d, lp + I.d + 0.006));
    put('lvIncomer', rubber, box(0.04, 0.09, 0.05), at(LV.x, (I.y0 + I.y1) / 2, lp + I.d + 0.03));
    put('lvIncomer', R.red, box(0.05, 0.022, 0.004), at(LV.x - 0.08, I.y1 - 0.05, lp + I.d + 0.008));
    put('lvIncomer', white, box(0.12, 0.03, 0.004), at(LV.x + 0.06, I.y1 - 0.05, lp + I.d + 0.008));
    LV.bus.y.forEach((y, i) => put('lvIncomer', alu, box(LV.bus.x1 - LV.bus.x0, 0.03, 0.008), at((LV.bus.x0 + LV.bus.x1) / 2, y, lp + 0.05 + (i === 3 ? 0.02 : 0))));
    for (const x of [LV.bus.x0 + 0.02, LV.bus.x1 - 0.02]) put('lvIncomer', white, box(0.03, 0.24, 0.04), at(x, LV.bus.y[1]! + 0.02, lp + 0.03)); // insulating supports
    put('lvIncomer', alu, box(0.03, I.y0 - LV.bus.y[0]!, 0.01), at(LV.x, (I.y0 + LV.bus.y[0]!) / 2, lp + 0.06));
    const M = LV.mccb;
    for (const [r, y] of LV.mccbY.entries()) for (const [i, x] of LV.mccbX.entries()) {
      add('lvFeeders', mccb, span(x - M.w / 2, x + M.w / 2, y - M.h / 2, y + M.h / 2, lp, lp + M.d));
      put('lvFeeders', dark, box(M.w * 0.7, 0.06, 0.006), at(x, y + 0.02, lp + M.d + 0.002));
      put('lvFeeders', white, box(0.016, 0.04, 0.03), at(x, y + 0.02, lp + M.d + 0.015));
      const yb = LV.bus.y[3]!, yt = y + M.h / 2;
      put('lvFeeders', alu, box(0.014, yb - yt, 0.006), at(x - 0.03, (yb + yt) / 2, lp + 0.02)); // dropper from the busbars
      const z = lp + M.d + 0.03 + r * 0.045 + (i % 2) * 0.012;
      put('lvFeeders', rubber, tube([[x, y - M.h / 2, lp + M.d / 2], [x, y - M.h / 2 - 0.05, z], [x, TY, z], [x, TY, P.z0 - 0.1]], 0.02, 8, 0.07));
    }
    // neutral and main earth bars at the bottom of the plate, earth leads, the main earth conductor down into the trench
    add('lvIncomer', copper, span(LV.x - 0.3, LV.x + 0.3, LV.earthY + 0.07, LV.earthY + 0.1, lp, lp + 0.03)); // neutral bar
    add('earthing', copper, span(LV.x - 0.3, LV.x + 0.3, LV.earthY, LV.earthY + 0.04, lp, lp + 0.035));
    for (let i = 0; i < 6; i++) put('earthing', steel, new THREE.CylinderGeometry(0.007, 0.007, 0.012, 8).rotateX(Math.PI / 2), at(LV.x - 0.25 + i * 0.1, LV.earthY + 0.02, lp + 0.04));
    put('earthing', gy, tube([[LV.x - 0.25, LV.earthY, lp + 0.04], [LV.x - 0.25, TY + 0.1, lp + 0.04], [P.x1 - 0.1, TY + 0.1, lp + 0.04]], 0.01, 6));
    put('earthing', gy, tube([[LV.x - 0.15, LV.earthY, lp + 0.04], [LV.x - 0.15, E.y0 + 0.03, lp + 0.05], [PARTS_X[1] - 0.1, E.y0 + 0.03, lp + 0.05], [TX.x + 0.4, E.y0 + 0.03, TX.z - 0.1]], 0.008, 6)); // to the tank
    // earth electrode: inspection pit at the right front corner, rod top with its clamp, bare copper tape to the plinth
    const pr = 0.17;
    for (const [dx, dz, w, d] of [[0, -pr, 2 * pr, 0.04], [0, pr, 2 * pr, 0.04], [-pr, 0, 0.04, 2 * pr], [pr, 0, 0.04, 2 * pr]] as const) put('earthing', concrete, box(w, 0.06, d), at(ROD.x + dx, 0.03, ROD.z + dz));
    put('earthing', trench, box(2 * pr - 0.03, 0.004, 2 * pr - 0.03), at(ROD.x, 0.006, ROD.z));
    put('earthing', copper, new THREE.CylinderGeometry(0.009, 0.009, 0.09, 12), at(ROD.x, 0.045, ROD.z));
    put('earthing', brass, box(0.05, 0.03, 0.03), at(ROD.x, 0.07, ROD.z));
    put('earthing', copper, box(ROD.x - P.x1 + 0.02, 0.004, 0.025), at((ROD.x + P.x1) / 2 - 0.01, 0.004, ROD.z));

    // ---- doors: hinged groups (swing out about their hinge edge); signs, handles, louvres on the transformer leaves
    const dh = DOOR_Y[1] - DOOR_Y[0];
    for (const d of DOORS) {
      const g = new THREE.Group(), w = d.x1 - d.x0, s = d.hinge === 'l' ? 1 : -1;
      g.position.set(d.hinge === 'l' ? d.x0 : d.x1, DOOR_Y[0], E.z1 - 0.005);
      const part: SubPartId = d.comp === 'mv' ? 'interlock' : d.comp === 'tx' ? 'louvres' : 'lvIncomer';
      const b = new Batch(), cx = s * w / 2;
      b.add(paint, box(w - 0.006, dh, 0.025), at(cx, dh / 2, 0.0125));
      b.add(dark, box(0.03, 0.16, 0.03), at(s * (w - 0.06), dh * 0.52, 0.035)); // handle
      b.add(steel, new THREE.CylinderGeometry(0.014, 0.014, 0.03, 12).rotateX(Math.PI / 2), at(s * (w - 0.06), dh * 0.6, 0.03)); // lock
      for (const y of [0.15, dh - 0.15]) b.add(steel, new THREE.CylinderGeometry(0.012, 0.012, 0.09, 10), at(0, y, 0.02)); // hinges
      b.add(sign, new THREE.PlaneGeometry(0.2, 0.25), at(cx, dh * (d.louvres ? 0.55 : 0.72), 0.0262));
      if (d.louvres) for (const y0 of [0.12, dh - 0.62]) {
        b.add(dark, box(w - 0.14, 0.3, 0.004), at(cx, y0 + 0.15, 0.026));
        for (let y = y0 + 0.02; y < y0 + 0.29; y += 0.036) b.add(paint, box(w - 0.14, 0.03, 0.006), at(cx, y, 0.034, -0.75));
      }
      if (d.comp === 'lv') b.add(plate, new THREE.PlaneGeometry(0.26, 0.1625), at(cx, dh * 0.45, 0.0262));
      if (d.comp === 'mv') b.add(steel, box(0.05, 0.02, 0.02), at(s * (w - 0.06), dh * 0.6 - 0.06, 0.035)); // padlock hasp
      const meshes = b.flush(g, { cast: !low, receive: !low });
      for (const m of meshes) m.userData.part = part;
      this.scene.add(g); this.pickables.push(g);
      this.doors.push({ g, sign: s as 1 | -1, open: d.open });
    }

    for (const [p, b] of parts) {
      // the enclosure shell casts no shadow, so its compartments stay lit with the doors open
      const meshes = b.flush(this.scene, { cast: !low && p !== 'enclosure' && p !== 'louvres', receive: !low });
      for (const m of meshes) { m.userData.part = p; this.pickables.push(m); }
    }

    // ---- floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), std(0xffffff, 0.95, 0, { map: floorTex() }));
    floor.receiveShadow = !low; this.scene.add(floor);

    // ---- power-flow highlight (hidden until asked): warm MV, cool LV, drawn over the equipment
    const mk = (col: string) => { const map = flowTex(col); this.flowMaps.push(map); return new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); };
    const mvM = mk('#ffb547'), lvM = mk('#5fd4ff');
    for (const s of FLOW_STEPS) {
      const f = FLOW_PATHS[s];
      for (const path of f.paths) {
        const c = bent(path, 0.06), len = c.getLength();
        const g = new THREE.TubeGeometry(c, Math.max(16, Math.round(len * 24)), 0.02, 6, false);
        const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len * 5); // 0.2 m per dash
        const m = new THREE.Mesh(g, f.mv ? mvM : lvM); m.renderOrder = 10; m.name = `flow-${s}`; m.userData.noReflect = true;
        this.flowGroup.add(m);
      }
    }
    this.flowGroup.visible = false;
    this.scene.add(this.flowGroup);
    // textures of RMU materials that nothing in the scene uses: freed on dispose
    for (const m of this.spareMats) for (const v of Object.values(m)) if (v && (v as THREE.Texture).isTexture) this.spare.push(v as THREE.Texture);
  }

  // ------------------------------------------------------------------------------------------------ state
  /** Open (true) or shut the doors: they swing in about 0.9 s, or at once under reduced motion. */
  setDoors(open: boolean) {
    this.doorTo = open ? 1 : 0;
    if (this.stage.reduced) this.poseDoors(this.doorTo);
    this.renderer.shadowMap.needsUpdate = true;
    this.stage.invalidate();
  }
  /** Show or hide the power-flow highlight; its dashes move for a short while after input unless motion is reduced. */
  setFlow(on: boolean) {
    this.flowOn = on; this.flowGroup.visible = on;
    if (on) this.stage.wake(); else this.stage.invalidate();
  }
  /** The RMU's state (switching sequence): shafts, flags, lamps and covers ease toward it. */
  applyRmu(rv: RmuView) { this.rmuRig.apply(rv, this.R); this.renderer.shadowMap.needsUpdate = true; this.stage.wake(); }
  blocked(fn: FnId, shaft: 'main' | 'earth', cover: boolean, lever = true) { this.rmuRig.blocked(fn, shaft, cover, this.stage.reduced, lever); this.stage.wake(); }
  lever(fn: FnId | null, shaft: 'main' | 'earth' = 'main') { this.rmuRig.setLever(fn, shaft); this.stage.wake(); }
  slow(on: boolean) { this.rmuRig.rate = on ? 3 : 7; }
  /** A tour stop (D-096 B3): camera (widened on narrow stages like the views), doors and pinned part. */
  tourTo(s: TourStop | null) {
    this.layer.tour = s?.part ?? null;
    if (!s) { this.stage.invalidate(); return; }
    if (s.doors !== undefined) this.setDoors(s.doors);
    const k = Math.min(2.4, Math.max(1, 1.5 / (this.camera.aspect || 1.5)));
    this.rig.aim(s.cam.dir, s.cam.d * k, s.cam.at);
  }
  /** On-stage buttons (D-096 B1): zoom (factor < 1 is closer), back to the first view, touch rotation, all parts. */
  zoom(f: number) { this.rig.dolly(f); }
  reset() { this.view('front'); }
  setTouchRotate(on: boolean) { this.rig.setTouchRotate(on); }
  showAll(on: boolean) { this.layer.all = on; this.stage.invalidate(); }
  /** Part pins off while a switching sequence runs (review 3d-r2 M-2). */
  showPins(on: boolean) { this.layer.pins = on; this.stage.invalidate(); }
  select(id: string | null) { this.layer.selected = id; this.stage.invalidate(); }

  private poseDoors(k: number) {
    this.doorK = k;
    for (const d of this.doors) d.g.rotation.y = -d.sign * doorAngle(k, d.open);
  }
  private tick = (f: { dt: number; ambient: boolean; reduced: boolean }) => {
    let busy = false;
    if (this.doorK !== this.doorTo) {
      const k = f.reduced ? this.doorTo : this.doorK + Math.sign(this.doorTo - this.doorK) * Math.min(Math.abs(this.doorTo - this.doorK), f.dt / 0.9);
      this.poseDoors(k);
      this.renderer.shadowMap.needsUpdate = true;
      busy = this.doorK !== this.doorTo;
    }
    if (this.rmuRig.tick(f.dt, performance.now(), f.reduced)) { busy = true; this.renderer.shadowMap.needsUpdate = true; }
    if (this.flowOn && f.ambient) {
      for (const m of this.flowMaps) m.offset.x -= f.dt * 1.6;
      busy = true;
    }
    return busy;
  };

  // ------------------------------------------------------------------------------------------------ camera
  /** Preset views; the distance grows on narrow (portrait) screens so the unit stays in frame. */
  view(id: SubViewId, cut = false) {
    this.viewNow = id;
    const a = this.camera.aspect || 1.5;
    const k = Math.min(2.4, Math.max(1, 1.5 / a));
    const V = (dx: number, dy: number, dz: number, d: number, tx: number, ty: number, tz: number): [THREE.Vector3, number, THREE.Vector3] => [new THREE.Vector3(dx, dy, dz).normalize(), d, new THREE.Vector3(tx, ty, tz)];
    const P: Record<SubViewId, [THREE.Vector3, number, THREE.Vector3]> = {
      front: V(0.3, 0.3, 0.9, 7.6, 0.12, 1.0, 0.1),
      mv: V(0.1, 0.22, 0.97, 3.3, -1.02, 0.95, 0.15),
      tx: V(0.04, 0.3, 0.95, 4.0, 0.15, 1.05, 0),
      lv: V(-0.12, 0.2, 0.97, 3.4, 1.17, 1.25, -0.3),
    };
    const [dir, dist, tgt] = P[id];
    const pos = tgt.clone().addScaledVector(dir, dist * k);
    if (cut) this.rig.jump(pos, tgt); else this.rig.flyTo(pos, tgt);
  }

  private onKey = (e: KeyboardEvent) => {
    const v = ({ '1': 'front', '2': 'mv', '3': 'tx', '4': 'lv' } as Record<string, SubViewId>)[e.key];
    if (v) { e.preventDefault(); this.view(v); this.opts.onView?.(v); }
  };
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; };
  private onUp = (e: PointerEvent) => {
    const d = this.down; this.down = null;
    if (!d || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6) return;
    const rc = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1), this.camera);
    const hit = this.ray.intersectObjects(this.pickables, true).find((h) => h.object.visible && h.object.userData.part);
    if (hit) this.opts.onSpot(hit.object.userData.part as SubPartId);
  };

  // ------------------------------------------------------------------------------------------------ hotspots
  private makeSpots() {
    for (const def of this.opts.spots) {
      const world = new THREE.Vector3(...def.at);
      const el = this.overlay.hotspot({ id: def.id, at: world, label: `${def.text} · ${def.label}`, className: 'rmu-spot rmu-spot-part', onActivate: (id) => this.opts.onSpot(id as SubPartId) });
      const n = document.createElement('span'); n.className = 'n'; n.textContent = def.text; el.replaceChildren(n);
      this.spots.push({ id: def.id, def, el, world });
    }
  }
  private updateSpots() {
    const cam = this.camera.position;
    this.layer.place(this.spots, (s) => {
      // off-stage: hidden so Tab never lands on an invisible hotspot
      const p = this.ndc.copy(s.world).project(this.camera);
      if (p.x < -0.97 || p.x > 0.97 || p.y < -0.97 || p.y > 0.97 || p.z > 1) return false;
      if (s.def.inside && this.doorK < INSIDE_K) return false;
      return cam.z >= s.world.z - 0.3; // not behind the unit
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
    this.rmuRig.reset(); this.glow.dispose();
    for (const m of this.spareMats) m.dispose();
    this.stage.dispose(this.scene, this.spare);
  }
}
