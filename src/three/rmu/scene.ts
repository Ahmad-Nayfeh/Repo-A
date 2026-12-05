import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { FnId } from '../../engine/switchgear';
import { Stage } from '../stage';
import { CameraRig } from '../controls';
import { Overlay, TextAlt } from '../overlay';
import type { Tier } from '../tiers';
import { buildGround, buildRmu, makeMats, BUSH, FRONT, FX, LAY, PANEL, PIVOT, TANK, W, type Mats, type RmuParts } from './parts';
import { approach, cutZ, poseOf, GAUGE_ANGLE, type FnPose, type SceneView } from './pose';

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
}

const BG = '#0d131c';
const SECTION = 0xe2552d; // cut-surface colour (classic cutaway orange-red)
type Anim = { shaft: number; cover: number; test: number };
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
  private offsets: number[];
  private anim: Anim[][] = [];
  private target: FnPose[][] = [];
  private gauge: { cur: number; to: number }[] = [];
  private plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), cutZ(0));
  private cutK = 0;
  private capPlane: THREE.Mesh | null = null;
  private key: THREE.DirectionalLight;
  private alerts: { obj: THREE.Object3D; until: number }[] = [];
  private spots: { def: SpotDef; el: HTMLElement; world: THREE.Vector3 }[] = [];
  private ndc = new THREE.Vector3();
  private pickables: THREE.Object3D[] = [];
  private down: { x: number; y: number } | null = null;
  private viewNow: ViewId;
  private ray = new THREE.Raycaster();

  get tier(): Tier { return this.stage.tier; }
  get reduced() { return this.stage.reduced; }
  get frames() { return this.stage.frames; }
  get disposed() { return this.stage.disposed; }
  get cut() { return this.cutK; }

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
    this.rig = new CameraRig(this.camera, this.controls, this.stage, { home: () => this.view(this.home(), true), label: opts.keysLabel });
    this.viewNow = this.home();

    // lighting: image-based light from RoomEnvironment, a key light (shadow on medium/high) and a cool rim light
    this.stage.roomEnv(this.scene, 0.85);
    this.key = new THREE.DirectionalLight(0xfff4e8, 2.1);
    this.key.position.set(1.4, 4.2, 2.8);
    if (!low) {
      this.key.castShadow = true;
      const sz = tier === 'high' ? 2048 : 1024;
      this.key.shadow.mapSize.set(sz, sz);
      const cam = this.key.shadow.camera; const e = opts.layout === 'two' ? 2.4 : 1.4;
      cam.left = -e; cam.right = e; cam.top = e; cam.bottom = -e; cam.near = 1; cam.far = 9;
      this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.012; this.key.shadow.radius = 3;
    }
    const rim = new THREE.DirectionalLight(0xbcd4ff, 0.9); rim.position.set(-3, 2.2, -2.6);
    this.scene.add(this.key, rim, this.key.target);

    this.M = makeMats(tier, BG);
    this.offsets = opts.layout === 'two' ? [-0.85, 0.85] : [0];
    opts.ids.forEach((id, i) => {
      const r = buildRmu(this.M, opts.tees[i] ?? 'fuse', 1 + i * 3);
      r.root.position.x = this.offsets[i]!;
      r.root.name = id;
      this.scene.add(r.root);
      this.rmus.push(r);
      this.anim.push((['r1', 't', 'r2'] as FnId[]).map(() => ({ shaft: Math.PI / 2, cover: 0, test: 0 })));
      this.target.push([]);
      this.gauge.push({ cur: GAUGE_ANGLE.ok, to: GAUGE_ANGLE.ok });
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
  }

  private home(): ViewId { return this.opts.layout === 'two' ? 'both' : 'front'; }

  // ------------------------------------------------------------------------------------------------ cutaway
  /** Clip the housing (not the live parts); stencil caps on medium/high, flat back faces on low. */
  private setupClipping() {
    const clipped = new Set<THREE.Material>();
    const inner = new Set<THREE.Material>([this.M.copper, this.M.silver, this.M.epoxy, this.M.porcelain, this.M.rubber, this.M.cable, this.M.earth, this.M.floor, this.M.shadow, this.M.shadowCatcher]);
    for (const r of this.rmus) r.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !inner.has(m)) clipped.add(m); });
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
        const s = new THREE.Mesh(m.geometry, mat); s.renderOrder = 1; s.name = 'stencil'; m.parent!.add(s);
      }
      const capMat = new THREE.MeshStandardMaterial({ color: SECTION, roughness: 0.7, metalness: 0, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp });
      this.capPlane = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), capMat);
      this.capPlane.renderOrder = 1.1;
      this.capPlane.onAfterRender = (r) => r.clearStencil();
      this.scene.add(this.capPlane);
    }
    this.setCut(0);
  }
  private syncCap() {
    if (this.capPlane) { this.capPlane.position.set(0, 1, -this.plane.constant * this.plane.normal.z); this.capPlane.lookAt(0, 1, this.capPlane.position.z + 1); }
  }
  /** Cutaway 0 (closed) … 1 (cut to the switch shafts). */
  setCut(k: number) {
    this.cutK = Math.min(1, Math.max(0, k));
    this.plane.constant = -cutZ(this.cutK) * this.plane.normal.z; // plane z = c: keep points with z < c
    const on = this.cutK > 0.001;
    this.scene.traverse((o) => { if (o.name === 'section' || o.name === 'stencil') o.visible = on; });
    if (this.capPlane) this.capPlane.visible = on;
    this.renderer.shadowMap.needsUpdate = true;
    this.stage.invalidate();
  }

  // ------------------------------------------------------------------------------------------------ state
  /** Show an engine state (targets; the loop eases toward them, or jumps under reduced motion). */
  apply(v: SceneView) {
    v.rmus.forEach((rv, i) => {
      const r = this.rmus[i]; if (!r) return;
      this.gauge[i]!.to = rv.gasOk ? GAUGE_ANGLE.ok : GAUGE_ANGLE.low;
      (['r1', 't', 'r2'] as FnId[]).forEach((fn, j) => {
        const f = rv.fns[fn], p = poseOf(f), P = r.fns[fn];
        this.target[i]![j] = p;
        P.flags.forEach((m, c) => { m.visible = c === p.flag; });
        P.cbFlags.forEach((m, c) => { m.visible = c === p.cbFlag; });
        P.lamps.forEach((m, c) => { m.material = p.lamps[c] ? this.M.lampOn : this.M.lampOff; });
        P.shutMain.visible = p.shutMain; P.shutEarth.visible = p.shutEarth;
        P.lockMain.visible = f.lockMain; P.lockEarth.visible = f.lockEarth; P.tag.visible = f.tag;
        P.notice.visible = f.screen;
        if (P.fuseInd) P.fuseInd.material = p.fuseRed ? this.M.fuseRed : this.M.fuseOk;
        P.strikers.forEach((s, c) => { s.visible = !!p.blown[c]; });
      });
    });
    this.renderer.shadowMap.needsUpdate = true;
    this.stage.wake();
  }

  /** A refused operation: a red ring around the socket that would have to turn, for 1.4 s (steady: no flashing). */
  refuse(port: string, shaft: 'main' | 'earth' = 'main') {
    const [rid, fn] = port.split('.') as [string, FnId];
    const r = this.rmus[this.opts.ids.indexOf(rid)]; if (!r || !r.fns[fn]) return;
    const obj = shaft === 'earth' ? r.fns[fn].alertEarth : r.fns[fn].alertMain;
    obj.visible = true;
    this.alerts.push({ obj, until: performance.now() + 1400 });
    this.stage.wake();
  }

  private tick = (f: { dt: number; now: number; reduced: boolean }) => {
    let busy = false;
    this.rmus.forEach((r, i) => {
      (['r1', 't', 'r2'] as FnId[]).forEach((fn, j) => {
        const t = this.target[i]![j]; if (!t) return;
        const a = this.anim[i]![j]!, P = r.fns[fn];
        const step = (cur: number, to: number) => (f.reduced ? to : approach(cur, to, f.dt, 7));
        a.shaft = step(a.shaft, t.shaft); a.cover = step(a.cover, t.cover); a.test = step(a.test, t.test);
        P.shaft.rotation.x = -a.shaft; // the shaft turns the blades from the front (+z) toward the top (+y)
        P.bar.rotation.z = a.shaft;
        P.cover.rotation.y = a.cover;
        P.test.rotation.x = a.test;
        if (a.shaft !== t.shaft || a.cover !== t.cover || a.test !== t.test) busy = true;
      });
      const g = this.gauge[i]!; g.cur = f.reduced ? g.to : approach(g.cur, g.to, f.dt, 4); r.needle.rotation.z = -g.cur; if (g.cur !== g.to) busy = true;
    });
    if (this.alerts.length) {
      this.alerts = this.alerts.filter((a) => { if (f.now >= a.until) { a.obj.visible = false; return false; } return true; });
      busy = busy || this.alerts.length > 0;
    }
    if (busy) this.renderer.shadowMap.needsUpdate = true;
    return busy;
  };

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
      this.spots.push({ def, el, world });
    }
  }
  private updateSpots() {
    const cam = this.camera.position;
    for (const s of this.spots) {
      let show = true;
      // off-stage (clipped by the stage box): hidden so Tab never lands on an invisible hotspot (review m-7)
      const p = this.ndc.copy(s.world).project(this.camera);
      if (p.x < -0.98 || p.x > 0.98 || p.y < -0.98 || p.y > 0.98 || p.z > 1) show = false;
      if (s.def.inside && this.cutK < 0.3) show = false;
      if (!s.def.inside && s.world.z > cutZ(this.cutK) + 0.005) show = false; // the part is cut away
      if (s.def.front !== false && cam.z < s.world.z - 0.2) show = false; // behind the unit
      const was = s.el.dataset.hidden === '1';
      if (show === was) { s.el.dataset.hidden = show ? '' : '1'; s.el.style.visibility = show ? '' : 'hidden'; if (!show && document.activeElement === s.el) s.el.blur(); }
    }
    this.layoutCallouts();
  }
  /**
   * Review RMU m-12: on a narrow stage the unit pins (A1…B3) sat on the mimic, VPIS lamps and indicators, and their 44 px
   * targets overlapped. When two visible unit pins are closer than 46 px, each pin moves to a row along the stage's
   * bottom edge (46 px apart, kept inside the stage) with a leader line back to its function; otherwise pins sit on
   * their anchors as before.
   */
  private layoutCallouts() {
    const W = this.renderer.domElement.clientWidth, H = this.renderer.domElement.clientHeight;
    const units = this.spots.filter((s) => s.def.kind === 'unit' && s.el.dataset.hidden !== '1')
      .map((s) => { const p = this.ndc.copy(s.world).project(this.camera); return { s, x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; })
      .sort((a, b) => a.x - b.x);
    const GAP = 46;
    const tight = units.some((u, i) => i > 0 && Math.hypot(u.x - units[i - 1]!.x, u.y - units[i - 1]!.y) < GAP);
    const xs = units.map((u) => u.x);
    if (tight) {
      for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i]!, xs[i - 1]! + GAP);
      const over = xs.length ? xs[xs.length - 1]! - (W - 24) : 0;
      if (over > 0) for (let i = 0; i < xs.length; i++) xs[i] = xs[i]! - over;
      for (let i = 0; i < xs.length; i++) xs[i] = Math.max(xs[i]!, 24 + i * GAP);
    }
    const rowY = H - 26;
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
