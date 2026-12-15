import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { FnId } from '../../engine/switchgear';
import { Stage } from '../stage';
import { CameraRig } from '../controls';
import { Overlay, TextAlt } from '../overlay';
import type { Tier } from '../tiers';
import { museumLights } from '../museum';
import { SpotLayer, setShown } from '../spots';
import { PIN_GAP } from '../declutter';
import type { TourStop } from '../../rmu/tour';
import { buildGround, buildRmu, makeMats, BUSH, FRONT, FX, LAY, PANEL, PIVOT, TANK, W, type Mats, type RmuParts } from './parts';
import { cutZ, type SceneView } from './pose';
import { RmuRig } from './rig';
import { RMU_EX_MAIN, RMU_EX_OFF, RMU_EX_OUT, RMU_PART_DZ, RMU_PART_EX, type RmuExGroup } from './explode';

/**
 * 3D ring main unit for «المعرض» (explorer) and «الميدان» (field procedures). Render layer only: it shows the
 * switchgear engine's state (src/engine/switchgear.ts) and never changes it; every operation goes through the engine
 * in the page, which then calls `apply()`. Built on the 3D kit (D-052): Stage (tier, on-demand loop, dispose),
 * CameraRig (touch, mouse, keyboard), Overlay (Arabic HTML hotspots) and TextAlt (state table + live region).
 *
 * Look (research/X2 §2.2–2.3): PBR materials (powder-coat RAL 7035 with an orange-peel normal map, brushed
 * stainless tank, copper, epoxy, rubber), Neutral tone mapping, RoomEnvironment lighting through PMREM, a key light
 * with a soft shadow on the medium and high tiers and a baked contact shadow on every tier.
 * Cutaway: one clipping plane (z = c) cuts the housing (enclosure, front, tank) but not the live parts inside; the cut
 * walls are capped with stencil caps on the medium and high tiers and shown in a flat section colour (back faces) on
 * the low tier. Motion (switch shafts, indicators, covers) eases; under reduced motion it cuts to the end state.
 * Exploded view (gallery, D-102): `setExplode(1)` pulls the groups of src/three/rmu/explode.ts apart along the depth (z)
 * over 1.2 s and `setExplode(0)` puts them back (a cut under reduced motion); the clipping plane is moved out of the way
 * while the parts are apart, and the page keeps the cutaway at 0.
 */
export interface SpotDef {
  id: string;
  /** anchor: RMU id, unit and a local point, or a world point */
  rmu?: string;
  at: readonly [number, number, number];
  /** accessible name and the short visible text (the number of the part in the list) */
  label: string;
  text: string;
  /** shown only once the cutaway reveals it (cut ≥ 0.3) */
  inside?: boolean;
  /** shown only from the front half (hidden when the camera is behind the unit) */
  front?: boolean;
  kind?: 'part' | 'unit' | 'tag';
}
export interface RmuSceneOpts {
  layout: 'one' | 'two';
  tees: ('fuse' | 'cb')[];
  ids: string[];
  quality?: string | null;
  keysLabel: string;
  caption: string;
  spots: SpotDef[];
  onSpot: (id: string) => void;
  /** a click on a unit's front (panel or cover): `${rmu}.${fn}` */
  onPick?: (port: string) => void;
  /** a preset view chosen from the canvas keyboard (number keys), so the page's view buttons stay in step */
  onView?: (v: ViewId) => void;
  /** the main parts, pinned by default (D-096); the others show with «كل الأجزاء» */
  main?: string[];
}

const BG = '#0d131c';
const SECTION = 0xe2552d; // cut-surface colour (classic cutaway orange-red)
export type ViewId = 'front' | 'cut' | 'cable' | 'panel' | 'both' | 'A' | 'B';

export class RmuScene {
  readonly stage: Stage;
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private rig: CameraRig;
  private overlay: Overlay;
  private alt: TextAlt;
  private M: Mats;
  private rmus: RmuParts[] = [];
  private rigs: RmuRig[] = [];
  private glow = new THREE.MeshStandardMaterial({ color: 0xffc233, emissive: 0xff9d00, emissiveIntensity: 1.4, roughness: 0.5 });
  private offsets: number[];
  private plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), cutZ(0));
  private cutK = 0;
  private capPlane: THREE.Mesh | null = null;
  private spots: { id: string; def: SpotDef; el: HTMLElement; world: THREE.Vector3 }[] = [];
  private layer: SpotLayer;
  private ndc = new THREE.Vector3();
  private pickables: THREE.Object3D[] = [];
  private down: { x: number; y: number } | null = null;
  private viewNow: ViewId;
  private ray = new THREE.Raycaster();
  private exK = 0;
  private exLin = 0;
  private exTo = 0;

  get tier(): Tier { return this.stage.tier; }
  get reduced() { return this.stage.reduced; }
  get frames() { return this.stage.frames; }
  get disposed() { return this.stage.disposed; }
  get cut() { return this.cutK; }
  get explode() { return this.exK; }
  get explodeTarget() { return this.exTo; }
  get flying() { return this.rig.flying; }
  get spinning() { return this.rig.spinning; }
  get touchRotate() { return this.rig.touchRotate; }

  constructor(private host: HTMLElement, private opts: RmuSceneOpts) {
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
    // the RMU pages show the same state table visibly next to the stage: hide this copy from screen readers so
    // they meet one table, not two (review m-9); the live region stays
    this.alt.table.setAttribute('aria-hidden', 'true'); this.alt.table.dir = 'auto';
    this.scene.background = new THREE.Color(BG);

    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.05, 40);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.12;
    this.controls.minDistance = 0.6; this.controls.maxDistance = 7;
    this.controls.maxPolarAngle = 1.52; this.controls.minPolarAngle = 0.15;
    this.controls.screenSpacePanning = true;
    this.rig = new CameraRig(this.camera, this.controls, this.stage, { home: () => this.view(this.home(), true), label: opts.keysLabel, touchGate: true });
    this.viewNow = this.home();
    this.layer = new SpotLayer(this.camera, this.renderer.domElement, opts.main ? new Set(opts.main) : null);

    // museum lighting (D-096): image-based light from RoomEnvironment, a warm key spot (shadow on medium/high), a cool
    // rim light and, on medium/high, a faint floor reflection
    this.stage.roomEnv(this.scene, 0.8);
    const two = opts.layout === 'two';
    museumLights(this.stage, this.scene, { center: [0, 0.6, 0], radius: two ? 1.9 : 0.95, key: two ? [1.6, 4.4, 3.6] : [1.2, 3.6, 2.9], rim: [-3, 2.2, -2.6], keyIntensity: 2.2, rimIntensity: 1.05, reflect: !two });

    this.M = makeMats(tier, BG);
    this.offsets = opts.layout === 'two' ? [-0.85, 0.85] : [0];
    opts.ids.forEach((id, i) => {
      const r = buildRmu(this.M, opts.tees[i] ?? 'fuse', 1 + i * 3);
      r.root.position.x = this.offsets[i]!;
      r.root.name = id;
      this.scene.add(r.root);
      this.rmus.push(r);
      this.rigs.push(new RmuRig(r, this.M, this.glow));
      for (const fn of ['r1', 't', 'r2'] as FnId[]) {
        r.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.userData.housing && Math.abs(o.position.x - FX[fn]) < 0.01 && Math.abs(o.position.z - (FRONT + 0.0015)) < 0.002) { o.userData.pick = `${id}.${fn}`; this.pickables.push(o); } });
        const cv = r.fns[fn].cover; cv.traverse((o) => { o.userData.pick = `${id}.${fn}`; }); this.pickables.push(cv);
      }
    });
    const cable: [THREE.Vector3, THREE.Vector3] | null = opts.layout === 'two'
      ? [new THREE.Vector3(this.offsets[0]! + FX.r2, 0.1, BUSH.z + 0.11), new THREE.Vector3(this.offsets[1]! + FX.r1, 0.1, BUSH.z + 0.11)] : null;
    this.scene.add(buildGround(this.M, this.offsets, cable));
    this.setupClipping();
    this.scene.add(this.overlay.group);
    this.makeSpots();
    this.view(this.viewNow, true);

    this.stage.draw = () => { this.syncCap(); this.renderer.render(this.scene, this.camera); this.overlay.render(this.scene, this.camera); this.updateSpots(); };
    this.stage.onResize = (w, h) => { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.overlay.setSize(w, h); this.view(this.viewNow, true); };
    this.stage.onFrame(this.tick);
    const cv = this.renderer.domElement;
    cv.addEventListener('keydown', this.onKey);
    cv.addEventListener('pointerdown', this.onDown);
    cv.addEventListener('pointerup', this.onUp);
    this.renderer.shadowMap.needsUpdate = true;
    if (this.stage.probe() === 'low') this.renderer.shadowMap.enabled = false; // a slow GPU drops one tier (one-way)
    this.stage.invalidate();
    if (!two) this.rig.idleSpin(); // the gallery only: the field page is about the procedure (review 3d-r1 M-9)
  }

  private home(): ViewId { return this.opts.layout === 'two' ? 'both' : 'front'; }

  // ------------------------------------------------------------------------------------------------ cutaway
  /** Clip the housing (not the live parts); stencil caps on medium/high, flat back faces on low. */
  private setupClipping() {
    const clipped = new Set<THREE.Material>();
    const inner = new Set<THREE.Material>([this.M.copper, this.M.silver, this.M.epoxy, this.M.porcelain, this.M.rubber, this.M.cable, this.M.earth, this.M.floor, this.M.shadow, this.M.shadowCatcher]);
    // the operating lever (D-096) stands in front of the panel, where the cut plane is even when closed: never clipped (review 3d-r1 I-1)
    for (const r of this.rmus) r.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !inner.has(m) && !o.userData.noClip) clipped.add(m); });
    for (const m of [this.M.lampOn, this.M.lampOff, this.M.fuseOk, this.M.fuseRed]) clipped.add(m); // swapped in by apply()
    for (const m of clipped) { m.clippingPlanes = [this.plane]; m.clipShadows = true; }
    const capped = this.rmus.flatMap((r) => r.housing);
    if (this.tier === 'low') {
      const sec = new THREE.MeshBasicMaterial({ color: SECTION, side: THREE.BackSide, clippingPlanes: [this.plane] });
      for (const m of capped) { const b = new THREE.Mesh(m.geometry, sec); b.name = 'section'; m.parent!.add(b); } // housing meshes sit at the RMU origin
    } else {
      // stencil caps (three.js webgl_clipping_stencil): back faces +1, front faces −1, a cap plane where ≠ 0
      const base = { depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, clippingPlanes: [this.plane] };
      const back = new THREE.MeshBasicMaterial({ ...base, side: THREE.BackSide, stencilFail: THREE.IncrementWrapStencilOp, stencilZFail: THREE.IncrementWrapStencilOp, stencilZPass: THREE.IncrementWrapStencilOp });
      const front = new THREE.MeshBasicMaterial({ ...base, side: THREE.FrontSide, stencilFail: THREE.DecrementWrapStencilOp, stencilZFail: THREE.DecrementWrapStencilOp, stencilZPass: THREE.DecrementWrapStencilOp });
      for (const m of capped) for (const mat of [back, front]) {
        const s = new THREE.Mesh(m.geometry, mat); s.renderOrder = 1; s.name = 'stencil'; s.userData.noReflect = true; m.parent!.add(s);
      }
      const capMat = new THREE.MeshStandardMaterial({ color: SECTION, roughness: 0.7, metalness: 0, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp });
      this.capPlane = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), capMat);
      this.capPlane.renderOrder = 1.1; this.capPlane.userData.noReflect = true;
      this.capPlane.onAfterRender = (r) => r.clearStencil();
      this.scene.add(this.capPlane);
    }
    this.setCut(0);
  }
  private syncCap() {
    if (this.capPlane) { this.capPlane.position.set(0, 1, -this.plane.constant * this.plane.normal.z); this.capPlane.lookAt(0, 1, this.capPlane.position.z + 1); }
  }
  /** Cutaway 0 (closed) … 1 (cut to the switch shafts). */
  /** The clipping plane's z: the cutaway's, or far in front while the parts are apart (nothing is cut then). */
  private cz() { return this.exK > 0 ? 50 : cutZ(this.cutK); }
  setCut(k: number) {
    this.cutK = Math.min(1, Math.max(0, k));
    this.plane.constant = -this.cz() * this.plane.normal.z; // plane z = c: keep points with z < c
    const on = this.cutK > 0.001;
    for (const r of this.rigs) r.hideLever = this.cutK > 0.2;
    this.scene.traverse((o) => { if (o.name === 'section' || o.name === 'stencil') o.visible = on; });
    if (this.capPlane) this.capPlane.visible = on;
    this.renderer.shadowMap.needsUpdate = true;
    this.stage.invalidate();
  }

  // ------------------------------------------------------------------------------------------------ state
  /** Show an engine state (targets; the loop eases toward them, or jumps under reduced motion). */
  apply(v: SceneView) {
    v.rmus.forEach((rv, i) => { this.rigs[i]?.apply(rv, this.M); });
    this.renderer.shadowMap.needsUpdate = true;
    this.stage.wake();
  }

  /** A refused operation: a red ring around the socket that would have to turn, for 1.6 s (steady: no flashing). */
  refuse(port: string, shaft: 'main' | 'earth' = 'main') {
    const [rid, fn] = port.split('.') as [string, FnId];
    this.rigs[this.opts.ids.indexOf(rid)]?.refuse(fn, shaft);
    this.stage.wake();
  }
  /** The interlock blocks a move (switching sequences, D-096 B2): the lever is held off the shutter, which glows. */
  blocked(port: string, shaft: 'main' | 'earth', cover: boolean, lever = true) {
    const [rid, fn] = port.split('.') as [string, FnId];
    this.rigs[this.opts.ids.indexOf(rid)]?.blocked(fn, shaft, cover, this.stage.reduced, lever);
    this.stage.wake();
  }
  /** The operating lever in a socket (sequences), or none. */
  lever(port: string | null, shaft: 'main' | 'earth' = 'main') {
    const [rid, fn] = (port ?? '').split('.') as [string, FnId];
    this.rigs.forEach((r, i) => r.setLever(port && this.opts.ids[i] === rid ? fn : null, shaft));
    this.stage.wake();
  }
  /** Slow (sequences) or normal easing of the moving parts. */
  slow(on: boolean) { for (const r of this.rigs) r.rate = on ? 3 : 7; }

  private tick = (f: { dt: number; now: number; reduced: boolean }) => {
    let busy = false;
    for (const r of this.rigs) if (r.tick(f.dt, f.now, f.reduced)) busy = true;
    if (this.exLin !== this.exTo) {
      const step = f.reduced ? 1 : f.dt / 1.2;
      this.exLin = this.exTo > this.exLin ? Math.min(this.exTo, this.exLin + step) : Math.max(this.exTo, this.exLin - step);
      const u = this.exLin;
      this.poseExplode(u * u * (3 - 2 * u)); // smoothstep: the parts start and stop gently
      if (this.exLin !== this.exTo) busy = true;
    }
    if (busy) this.renderer.shadowMap.needsUpdate = true;
    return busy;
  };

  // ------------------------------------------------------------------------------------------------ exploded view
  /** Pull the groups apart (1) or put them back (0); the camera frames them. */
  setExplode(k: number) {
    const to = k > 0.5 ? 1 : 0;
    if (to === this.exTo && to === this.exLin) return;
    this.exTo = to;
    if (to) for (const r of this.rigs) r.setLever(null, 'main');
    if (this.stage.reduced) { this.exLin = to; this.poseExplode(to); }
    this.controls.maxDistance = to ? 14 : 7;
    if (to) this.frameExplode(this.stage.reduced); else this.view(this.viewNow === 'cut' ? this.home() : this.viewNow, this.stage.reduced);
    this.stage.wake();
  }
  private frameExplode(cut: boolean) {
    const k = Math.min(2.2, Math.max(1, 1.3 / (this.camera.aspect || 1.5)));
    this.rig.aim([0.78, 0.36, 0.51], 6.2 * k, [0, 0.62, 0.0], cut);
  }
  private assemble() {
    if (!this.exTo && !this.exLin) return;
    this.exTo = 0; this.controls.maxDistance = 7;
    if (this.stage.reduced) { this.exLin = 0; this.poseExplode(0); }
    this.stage.wake();
  }
  private poseExplode(k: number) {
    const was = this.exK > 0;
    this.exK = k;
    for (const r of this.rmus) for (const o of r.ex) o.position.z = (o.userData.ex0 as number) + (RMU_EX_OFF[o.userData.ex as RmuExGroup] + ((o.userData.exDz as number | undefined) ?? 0)) * k;
    for (const s of this.spots) {
      const g = (s.def.kind ?? 'part') === 'part' ? RMU_PART_EX[s.def.id] : undefined;
      if (!g) continue;
      s.world.z = s.def.at[2] + (RMU_EX_OFF[g] + (RMU_PART_DZ[s.def.id] ?? 0)) * k;
      this.overlay.move(s.id, s.world);
    }
    this.layer.setMain(k > 0.5 ? new Set(RMU_EX_MAIN) : this.opts.main ? new Set(this.opts.main) : null);
    if (was !== k > 0) this.setCut(this.cutK); // the clipping plane steps aside while apart
    this.renderer.shadowMap.needsUpdate = true;
  }

  // ------------------------------------------------------------------------------------------------ camera
  /** Preset views; the distance grows on narrow (portrait) screens so the unit stays in frame. */
  view(id: ViewId, cut = false) {
    this.viewNow = id;
    const a = this.camera.aspect || 1.5;
    const k = Math.min(2.2, Math.max(1, 1.3 / a));
    const two = this.opts.layout === 'two';
    const ox = id === 'A' ? this.offsets[0]! : id === 'B' ? this.offsets[1]! : 0;
    // [direction from the target, distance, target]
    const V = (dx: number, dy: number, dz: number, d: number, tx: number, ty: number, tz: number): [THREE.Vector3, number, THREE.Vector3] => [new THREE.Vector3(dx, dy, dz).normalize(), d, new THREE.Vector3(tx, ty, tz)];
    const P: Record<ViewId, [THREE.Vector3, number, THREE.Vector3]> = {
      front: V(0.34, 0.24, 0.91, 3.2, 0, 0.7, 0),
      cut: V(0.5, 0.3, 0.81, 3.0, 0.02, 0.72, -0.05),
      cable: V(0.3, 0.12, 0.95, 1.55, 0, 0.38, 0.25),
      panel: V(0.12, 0.08, 0.99, 1.45, 0, 0.95, 0.4),
      both: V(0.12, 0.3, 0.95, 5.0, 0, 0.66, 0),
      A: V(0.34, 0.24, 0.91, 3.0, ox, 0.7, 0.05),
      B: V(0.34, 0.24, 0.91, 3.0, ox, 0.7, 0.05),
    };
    const [dir, dist, tgt] = P[id] ?? P[two ? 'both' : 'front'];
    const pos = tgt.clone().addScaledVector(dir, dist * k);
    if (cut) this.rig.jump(pos, tgt); else this.rig.flyTo(pos, tgt);
  }
  /** Fly to the unit of a port (field: selecting a unit in the controls). */
  focusRmu(id: string) { if (this.opts.layout === 'two') this.view(id === this.opts.ids[0] ? 'A' : 'B'); }
  /** A tour stop (D-096 B3): its camera (widened on narrow stages like the views), cutaway and pinned part. */
  tourTo(s: TourStop | null) {
    this.layer.tour = s?.part ?? null;
    if (!s) { this.stage.invalidate(); return; }
    this.assemble(); // a stop (or a sequence step) shows the assembled unit
    if (s.cut !== undefined) this.setCut(s.cut);
    const k = Math.min(2.2, Math.max(1, 1.3 / (this.camera.aspect || 1.5)));
    this.rig.aim(s.cam.dir, s.cam.d * k, s.cam.at);
  }
  /** On-stage buttons (D-096 B1): zoom (factor < 1 is closer), back to the first view, touch rotation, all parts. */
  zoom(f: number) { this.rig.dolly(f); }
  reset() { if (this.exTo) this.frameExplode(false); else this.view(this.home()); }
  setTouchRotate(on: boolean) { this.rig.setTouchRotate(on); }
  showAll(on: boolean) { this.layer.all = on; this.stage.invalidate(); }
  /** Part pins off while a switching sequence runs (review 3d-r2 M-2). */
  showPins(on: boolean) { this.layer.pins = on; this.stage.invalidate(); }
  select(id: string | null) { this.layer.selected = id; this.stage.invalidate(); }

  private onKey = (e: KeyboardEvent) => {
    const map: Record<string, ViewId> = this.opts.layout === 'two' ? { '1': 'both', '2': 'A', '3': 'B' } : { '1': 'front', '2': 'cut', '3': 'panel', '4': 'cable' };
    const v = map[e.key];
    if (v) { e.preventDefault(); this.view(v); this.opts.onView?.(v); }
  };
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; };
  private onUp = (e: PointerEvent) => {
    const d = this.down; this.down = null;
    if (!d || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6 || !this.opts.onPick) return;
    const rc = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1), this.camera);
    const hit = this.ray.intersectObjects(this.pickables, true)[0];
    let o: THREE.Object3D | null = hit?.object ?? null;
    while (o && !o.userData.pick) o = o.parent;
    if (o) this.opts.onPick(o.userData.pick as string);
  };

  // ------------------------------------------------------------------------------------------------ hotspots
  private makeSpots() {
    for (const def of this.opts.spots) {
      const i = def.rmu ? this.opts.ids.indexOf(def.rmu) : -1;
      const world = new THREE.Vector3(...def.at).add(new THREE.Vector3(i >= 0 ? this.offsets[i]! : 0, 0, 0));
      const el = this.overlay.hotspot({ id: def.id, at: world, label: `${def.text} · ${def.label}`, className: `rmu-spot rmu-spot-${def.kind ?? 'part'}`, onActivate: (id) => this.opts.onSpot(id) });
      const n = document.createElement('span'); n.className = 'n'; n.textContent = def.text; el.replaceChildren(n);
      if (def.kind === 'tag') { el.removeAttribute('role'); el.removeAttribute('tabindex'); el.removeAttribute('aria-label'); el.setAttribute('aria-hidden', 'true'); }
      this.spots.push({ id: def.id, def, el, world });
    }
  }
  private updateSpots() {
    const cam = this.camera.position;
    const can = (s: { def: SpotDef; world: THREE.Vector3 }) => {
      // off-stage (clipped by the stage box): hidden so Tab never lands on an invisible hotspot (review m-7)
      const p = this.ndc.copy(s.world).project(this.camera);
      if (p.x < -0.98 || p.x > 0.98 || p.y < -0.98 || p.y > 0.98 || p.z > 1) return false;
      // an inside part shows through the cutaway, or once the exploded view has pulled it out (D-102)
      if (s.def.inside && this.cutK < 0.3 && this.exK < RMU_EX_OUT) return false;
      if (!s.def.inside && s.world.z > this.cz() + 0.005) return false; // the part is cut away
      if (s.def.front !== false && cam.z < s.world.z - 0.2) return false; // behind the unit
      return true;
    };
    // gallery part pins: main parts by default, declutter (D-096, M-1); unit pins and tags as before
    this.layer.place(this.spots.filter((s) => (s.def.kind ?? 'part') === 'part'), can);
    for (const s of this.spots) if ((s.def.kind ?? 'part') !== 'part') setShown(s.el, can(s));
    this.layoutCallouts();
  }
  /**
   * Review RMU m-12: on a narrow stage the unit pins (A1…B3) sat on the mimic, VPIS lamps and indicators, and their 44 px
   * targets overlapped. When two visible unit pins are closer than PIN_GAP (50 px for 48 px pins, D-104), each pin moves to a
   * row along the stage's bottom edge (PIN_GAP apart, kept inside the stage) with a leader line back to its function; otherwise pins sit on
   * their anchors as before.
   */
  private layoutCallouts() {
    const W = this.renderer.domElement.clientWidth, H = this.renderer.domElement.clientHeight;
    const units = this.spots.filter((s) => s.def.kind === 'unit' && s.el.dataset.hidden !== '1')
      .map((s) => { const p = this.ndc.copy(s.world).project(this.camera); return { s, x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; })
      .sort((a, b) => a.x - b.x);
    const GAP = PIN_GAP;
    const tight = units.some((u, i) => i > 0 && Math.hypot(u.x - units[i - 1]!.x, u.y - units[i - 1]!.y) < GAP);
    const xs = units.map((u) => u.x);
    if (tight) {
      for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i]!, xs[i - 1]! + GAP);
      const over = xs.length ? xs[xs.length - 1]! - (W - 26) : 0;
      if (over > 0) for (let i = 0; i < xs.length; i++) xs[i] = xs[i]! - over;
      for (let i = 0; i < xs.length; i++) xs[i] = Math.max(xs[i]!, 26 + i * GAP);
    }
    const rowY = H - 28;
    units.forEach((u, i) => {
      const el = u.s.el, dx = tight ? xs[i]! - u.x : 0, dy = tight ? rowY - u.y : 0;
      el.style.marginLeft = tight ? `${dx}px` : ''; el.style.marginTop = tight ? `${dy}px` : '';
      el.classList.toggle('rmu-callout', tight);
      let lead = el.querySelector<HTMLElement>('.lead');
      if (!tight) { lead?.remove(); return; }
      if (!lead) { lead = document.createElement('i'); lead.className = 'lead'; lead.setAttribute('aria-hidden', 'true'); el.prepend(lead); }
      // from the pin's centre back to the anchor
      lead.style.width = `${Math.hypot(dx, dy)}px`;
      lead.style.transform = `rotate(${Math.atan2(-dy, -dx)}rad)`;
    });
  }
  /** Ids of the hotspots currently shown (tests, the parts list). */
  visibleSpots(): string[] { return this.spots.filter((s) => s.el.dataset.hidden !== '1').map((s) => s.def.id); }

  // ------------------------------------------------------------------------------------------------ text alternative
  table(head: string[], rows: string[][]) { this.alt.rows(head, rows); }
  announce(msg: string) { this.alt.announce(msg); }

  dispose() {
    const cv = this.renderer.domElement;
    cv.removeEventListener('keydown', this.onKey); cv.removeEventListener('pointerdown', this.onDown); cv.removeEventListener('pointerup', this.onUp);
    this.rig.dispose();
    this.overlay.dispose(); this.alt.dispose();
    for (const r of this.rigs) r.reset();
    this.glow.dispose();
    // stencil/section meshes share their geometry with the housing: disposeObject frees each geometry once
    this.stage.dispose(this.scene);
  }
}

/** Default anchors (local metres) used by the pages for the hotspot list. */
export const ANCHOR = {
  tank: [-0.5, 1.22, -0.05], busbar: [0.25, 1.17, -0.12], switch: [0.4, PIVOT.y + 0.07, PIVOT.z + 0.04], earthC: [0.52, 0.84, -0.23],
  gauge: [0, 1.31, FRONT + 0.03], mimic: [-0.4 + LAY.flag.u, PANEL.y0 + LAY.flag.v + 0.04, FRONT + 0.01], shafts: [0.4 + LAY.main.u + 0.04, PANEL.y0 + LAY.main.v, FRONT + 0.02],
  vpis: [0.4, PANEL.y0 + LAY.lamps.v + 0.02, FRONT + 0.02], padlock: [-0.4 + LAY.earth.u + 0.04, PANEL.y0 + LAY.earth.v - 0.04, FRONT + 0.02],
  cable: [-0.4, 0.3, FRONT + 0.03], bushing: [0.4, BUSH.y + 0.06, BUSH.z + 0.06], fuse: [0, 0.6, 0.24], earthBar: [-0.5, 0.11, 0.36], test: [-0.4 + 0.07, 0.6, FRONT + 0.03],
  tankWall: [TANK.x, 0.6, 0], width: [W, 0, 0],
} as const;
