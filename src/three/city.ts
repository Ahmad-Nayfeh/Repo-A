import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Scenario } from '../engine/scenario/district';
import type { Simulation } from '../engine/sim';
import { Rng } from '../engine/rng';
import { Batch, M4, U, lit } from './kit';
import { windowAtlas, flowTex } from './textures';
import { nightSky } from './sky';
import { buildWorld, carsMesh, GRID, LightMap, ROAD, type LightSrc } from './world';
import { equipMats, gridStation, rmuKiosk, utilityTruck } from './equipment';
import { dprCap, gpuFacts, pickTier, probeVerdict, reducedMotionQuery, type Tier } from './tiers';
import { beacon, blackoutLevel, faultPulse } from './anim';

/**
 * Realistic night view of the district (D-023, research/14 and 17). Render layer only: it reads the simulation, never
 * changes it, and uses its own seeded RNG for scenery, so the engine stays deterministic and testable.
 * Units: metres. Scenario layout (0..100 × ±30) is scaled ×6 and snapped to a 50 m street grid.
 * Lighting model: moonlight + sky, and one CPU-drawn street-light map that every material samples (pools on roads,
 * pavements and facades; per-feeder levels for blackouts). Modules: kit (shared shader patches, batching), textures,
 * sky, world (streets, buildings, lamps), equipment (RMU, unit substation, grid station, vehicles).
 * Assets: CC0 textures and sky (public/assets3d/LICENSES.md); every model is built in code.
 */
const S = 6;
const ASSET = (p: string) => `./assets3d/${p}`;
/** Strength of the reflections from the runtime environment (it replaced a 1.27 MB night HDR used at 0.1). */
const ENV_INTENSITY = 0.1;
const ENV_TINT = new THREE.Color(0.86, 0.92, 1);

export interface Pick { kind: 'site'; id: string }
/** `quality`: the player's override (`gs.q3d`: low | medium | high); empty = automatic by GPU (tiers.ts). */
export interface CityOpts { onPick: (p: Pick) => void; quality?: string | null }
/** Ambient motion (traffic, cable flow, beacons) settles this long after the last input or state change. */
const AMBIENT_MS = 20_000;

type V2 = { x: number; z: number };
const snap = (v: number) => Math.round(v / GRID) * GRID;

export class CityView {
  readonly renderer: THREE.WebGLRenderer;
  private labels: CSS2DRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: MapControls;
  private composer: EffectComposer;
  private raf = 0;
  /** on-demand loop (D-051): a frame is drawn only while something moves; then the loop stops until invalidate() */
  private running = false;
  private last = 0;
  /** animation time (s), advanced only while frames are drawn; dt capped */
  private t = 0;
  private ambientUntil = 0;
  private visible = true;
  private onscreen = true;
  private shadowStale = false;
  private io: IntersectionObserver | null = null;
  private mq = reducedMotionQuery();
  /** prefers-reduced-motion: no flicker, pulse, traffic or flow; camera flights and fades cut */
  reduced = !!this.mq?.matches;
  /** frames drawn since creation (tests: the loop goes idle) */
  frames = 0;
  readonly tier: Tier;
  /** test seam: when an array is set on window.__cityTrace, each frame pushes the animation time and feeder levels */
  private trace: { t: number; lv: number[] }[] | null = null;
  private tween: { from: THREE.Vector3; to: THREE.Vector3; camFrom: THREE.Vector3; camTo: THREE.Vector3; t0: number } | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private extraTex: THREE.Texture[] = [];
  /** feeder groups: index into the shared light-level uniform (0 = rest of the city, always supplied) */
  private groups = new Map<string, { idx: number; level: number; target: number }>();
  private cables = new Map<string, { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }>();
  private sites = new Map<string, { pos: THREE.Vector3; label: HTMLElement; kerb: THREE.Vector3; flags: number[]; lamp: number }>();
  /** one truck per crew; drives along the street grid (x then z) to its target, real-time animation only */
  private trucks: { obj: THREE.Object3D; path: THREE.Vector3[]; target: string }[] = [];
  private base = new THREE.Vector3();
  private traffic: { cars: { axis: 'x' | 'z'; line: number; pos: number; dir: number; v: number; suv: boolean; k: number }[]; bodies: THREE.InstancedMesh[]; heads: THREE.InstancedMesh; tails: THREE.InstancedMesh; lo: number[]; hi: number[] } | null = null;
  private flow: THREE.CanvasTexture;
  private pickables: THREE.Object3D[] = [];
  private ro: ResizeObserver;
  private beacons: THREE.MeshStandardMaterial[] = [];
  private lightMap!: LightMap;
  private lmDirty = false;
  private flagIM!: THREE.InstancedMesh;
  private lampIM!: THREE.InstancedMesh;
  private sky!: THREE.Mesh;
  private cones: THREE.InstancedMesh | null = null;
  private frame = 0;
  disposed = false;

  constructor(private host: HTMLElement, private sc: Scenario, private opts: CityOpts) {
    const w = host.clientWidth || 800, h = host.clientHeight || 500;
    // no preserveDrawingBuffer: nothing reads the canvas back (no screenshot/share feature), and it costs tiled mobile GPUs
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const facts = gpuFacts(this.renderer.getContext());
    this.tier = pickTier(opts.quality, facts);
    this.mobile = facts.mobile;
    const low = this.tier === 'low';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap(this.tier, facts.mobile)));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; // night mood: ACES (Neutral is for equipment close-ups)
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !low;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false; // static city: re-rendered about once a second (moving vehicles only)
    host.appendChild(this.renderer.domElement);
    this.labels = new CSS2DRenderer();
    this.labels.setSize(w, h);
    Object.assign(this.labels.domElement.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
    this.labels.domElement.dir = 'ltr'; // CSS2D positions from the top-left corner; RTL pages would anchor labels to the right
    host.appendChild(this.labels.domElement);

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.5, 9000);
    this.controls = new MapControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = 1.32;
    this.controls.minDistance = 25;
    this.controls.maxDistance = 1400;
    this.controls.screenSpacePanning = false;

    // dusty desert-city night air: warm grey haze, thicker near the ground (height fog in the patched materials)
    this.scene.fog = new THREE.FogExp2(0x1d1b20, 0.0007);
    this.flow = flowTex();
    this.build();
    this.frameAll();

    // the composer renders off-screen, so the canvas 'antialias' flag does not apply: MSAA on the target (R17-21).
    // Every tier uses MSAA ×4 (cheap on tiled mobile GPUs) instead of the former SMAA pass on the low tier.
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (this.tier === 'high') { const ao = new GTAOPass(this.scene, this.camera, w, h); ao.blendIntensity = 0.75; this.composer.addPass(ao); }
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.62, 0.42, 0.86));
    this.composer.addPass(new OutputPass());

    const cv = this.renderer.domElement;
    cv.addEventListener('pointerup', this.onPointer);
    cv.addEventListener('pointerdown', this.onDown);
    cv.addEventListener('wheel', this.wake, { passive: true });
    cv.addEventListener('webglcontextlost', this.onLost);
    cv.addEventListener('webglcontextrestored', this.wake);
    this.controls.addEventListener('change', this.invalidate);
    this.controls.addEventListener('start', this.wake);
    this.ro = new ResizeObserver(() => { this.resize(); this.invalidate(); });
    this.ro.observe(host);
    document.addEventListener('visibilitychange', this.onVisibility);
    if (typeof IntersectionObserver === 'function') {
      this.io = new IntersectionObserver((es) => { this.onscreen = es.some((e) => e.isIntersecting); if (this.onscreen) this.invalidate(); });
      this.io.observe(host);
    }
    this.mq?.addEventListener?.('change', this.onMotionPref);
    this.trace = (window as unknown as { __cityTrace?: CityView['trace'] }).__cityTrace ?? null;
    this.probeTier();
    this.wake();
  }
  private mobile = false;

  // ---------------- world building ----------------
  private world(p: { x: number; y: number }): V2 { return { x: p.x * S, z: p.y * S }; }

  private build() {
    const sc = this.sc, scene = this.scene, low = this.tier === 'low';
    const rng = Rng.stream(sc.seed, 'city');
    const tl = new THREE.TextureLoader();
    const tex = (name: string, srgb = false) => {
      const t = tl.load(ASSET(`tex/${name}.webp`), () => this.invalidate());
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    // sky dome (moon, stars, skyglow); faint reflections from a runtime RoomEnvironment through PMREM (no HDR file)
    const moonDir = new THREE.Vector3(-0.45, 0.42, 0.35).normalize();
    this.sky = nightSky(moonDir); scene.add(this.sky);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    // moonlit tint: the white studio room becomes a cool night sky (matches the former HDR's colour within a few levels)
    room.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined; if (m) { m.color?.multiply(ENV_TINT); m.emissive?.multiply(ENV_TINT); } });
    this.envRT = pmrem.fromScene(room, 0.04);
    room.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); });
    pmrem.dispose();
    scene.environment = this.envRT.texture; scene.environmentIntensity = ENV_INTENSITY;
    scene.add(new THREE.HemisphereLight(0x3f5488, 0x2a2018, 0.2));
    const moon = new THREE.DirectionalLight(0x9fb4ff, 0.3);
    moon.position.copy(moonDir).multiplyScalar(900); moon.target.position.set(0, 0, 0);
    moon.castShadow = !low; moon.shadow.mapSize.setScalar(this.tier === 'high' ? 2048 : 1024);
    Object.assign(moon.shadow.camera, { left: -520, right: 520, top: 420, bottom: -420, near: 10, far: 2400 });
    moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.4;
    scene.add(moon, moon.target);

    // extents
    const sites = sc.sites.map((s) => ({ ...s, w: this.world(s) }));
    const xs = sites.map((s) => s.w.x), zs = sites.map((s) => s.w.z);
    const x0 = snap(Math.min(...xs)) - 7 * GRID, x1 = snap(Math.max(...xs)) + 7 * GRID;
    const z0 = snap(Math.min(...zs)) - 7 * GRID, z1 = snap(Math.max(...zs)) + 6 * GRID;
    const sx = (x0 + x1) / 2, sz = (z0 + z1) / 2;
    moon.position.add(new THREE.Vector3(sx, 0, sz)); moon.target.position.set(sx, 0, sz);

    // equipment positions: RMUs snapped to grid corners (deduplicated), grid stations at their ends
    const used = new Set<string>();
    const place = (w: V2): V2 => {
      let p = { x: snap(w.x), z: snap(w.z) };
      for (let k = 0; used.has(`${p.x},${p.z}`) && k < 8; k++) p = { x: p.x + GRID * (k % 2 ? -1 : 1) * Math.ceil((k + 1) / 2), z: p.z };
      used.add(`${p.x},${p.z}`);
      return p;
    };
    const pos = new Map<string, V2>();
    for (const s of sites) pos.set(s.id, place(s.w));

    // feeder groups: one per RMU (its customers); buildings and lamps belong to the nearest RMU
    const rmus = sites.filter((s) => s.kind === 'rmu');
    this.groups.set('city', { idx: 0, level: 1, target: 1 });
    rmus.forEach((r, i) => this.groups.set(r.id, { idx: Math.min(i + 1, U.uLv.value.length - 1), level: 1, target: 1 }));
    U.uLv.value.fill(1);
    const groupAt = (x: number, z: number) => {
      let b = rmus[0]!, bd = Infinity;
      for (const r of rmus) { const p = pos.get(r.id)!; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = r; } }
      return Math.sqrt(bd) > 140 ? 0 : this.groups.get(b.id)!.idx; // beyond our district: other feeders, always supplied
    };
    const reserved = new Map<string, [number, number]>();
    for (const s of rmus) { const p = pos.get(s.id)!; reserved.set(`${p.x + GRID / 2},${p.z + GRID / 2}`, [-1, -1]); }
    const gsPos = [pos.get('GA')!, pos.get('GB')!];
    const cableX = new Set<number>(), cableZ = new Set<number>();
    for (const ring of sc.rings) { const chain = ['GA', ...ring.rmus, 'GB']; for (let i = 0; i + 1 < chain.length; i++) { cableX.add(pos.get(chain[i]!)!.z); cableZ.add(pos.get(chain[i + 1]!)!.x); } }

    // facade material: plaster PBR + recessed, lit windows (facade shader)
    const winA = windowAtlas(rng); U.uWinA.value = winA.a; U.uWinB.value = winA.b;
    const facade = lit(new THREE.MeshStandardMaterial({ map: tex('plaster_col', true), normalMap: tex('plaster_nrm'), roughnessMap: tex('plaster_rgh'), vertexColors: true, roughness: 0.95, normalScale: new THREE.Vector2(0.6, 0.6) }), { facade: true });

    const out = buildWorld(scene, {
      rng, quality: low ? 'low' : 'high', x0, x1, z0, z1, groupAt, reserved, cableX, cableZ, facade, tex,
      skip: (cx, cz) => gsPos.some((p) => Math.abs(p.x - cx) < GRID * 1.1 && Math.abs(p.z - cz) < GRID * 0.9),
    });
    this.cones = out.cones;
    const lights: LightSrc[] = out.lights;

    // parked cars (two body shapes)
    for (const suv of [false, true]) {
      const list = out.parked.filter((p) => p.suv === suv);
      const m = carsMesh(suv ? 'suv' : 'saloon', list.length);
      list.forEach((c, i) => { m.setMatrixAt(i, c.m); m.setColorAt(i, c.c); }); m.count = list.length;
      scene.add(m);
    }

    // network: cable routes along the streets (overlay at street level), RMUs + kiosks, grid stations
    for (const ring of sc.rings) {
      const chain = ['GA', ...ring.rmus, 'GB'];
      ring.cables.forEach((cid, i) => {
        const a = pos.get(chain[i]!)!, b = pos.get(chain[i + 1]!)!;
        const pts = [new THREE.Vector3(a.x, 0.3, a.z), new THREE.Vector3(b.x, 0.3, a.z), new THREE.Vector3(b.x, 0.3, b.z)]
          .filter((p, k, arr) => k === 0 || p.distanceTo(arr[k - 1]!) > 0.1);
        const path = new THREE.CurvePath<THREE.Vector3>();
        for (let k = 0; k + 1 < pts.length; k++) path.add(new THREE.LineCurve3(pts[k]!, pts[k + 1]!));
        const geo = new THREE.TubeGeometry(path, Math.max(8, Math.round(path.getLength() / 6)), 0.6, 6, false);
        const mat = new THREE.MeshStandardMaterial({ color: 0x0d2a3a, emissive: 0x47c2ff, emissiveIntensity: 2.0, emissiveMap: this.flow.clone(), roughness: 0.4 });
        mat.emissiveMap!.repeat.set(path.getLength() / 30, 1); mat.emissiveMap!.needsUpdate = true;
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.pick = { kind: 'site', id: chain[i + 1] === 'GB' ? chain[i]! : chain[i + 1]! };
        scene.add(mesh);
        this.cables.set(cid, { mesh, mat });
      });
    }
    const EM = equipMats(), EB = new Batch();
    const flagMs: THREE.Matrix4[] = [], lampMs: THREE.Matrix4[] = [];
    for (const s of sites) {
      const p = pos.get(s.id)!;
      // equipment on the block corner (pavement + a cleared forecourt), not in the junction
      const off = s.kind === 'gs' ? { x: s.id === 'GA' ? -GRID * 0.75 : GRID * 0.75, z: 0 } : { x: ROAD / 2 + 5, z: ROAD / 2 + 4.5 };
      const at = new THREE.Vector3(p.x + off.x, 0, p.z + off.z);
      let flags: number[] = [], lamp = -1;
      if (s.kind === 'gs') gridStation(EB, EM, facade, M4(at.x, 0, at.z, s.id === 'GA' ? 0 : Math.PI), lights);
      else {
        const r = rmuKiosk(EB, EM, M4(at.x, 0.18, at.z));
        flags = r.flags.map((m) => flagMs.push(m) - 1); lamp = lampMs.push(r.lamp) - 1;
        lights.push({ x: at.x, z: at.z + 5, r: 7, k: 0.12, col: 3, g: 0 }); // small site light: the kiosk stays readable
      }
      // invisible pick volume
      const hit = new THREE.Mesh(new THREE.BoxGeometry(s.kind === 'gs' ? 70 : 22, 14, s.kind === 'gs' ? 50 : 22), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.copy(at).add(new THREE.Vector3(0, 7, 0)); hit.userData.pick = { kind: 'site', id: s.id };
      scene.add(hit); this.pickables.push(hit);
      const el = document.createElement('div');
      el.className = `c3-label ${s.kind}`; el.dataset.id = s.id; el.setAttribute('role', 'button'); el.tabIndex = 0;
      el.addEventListener('click', (e) => { e.stopPropagation(); this.opts.onPick({ kind: 'site', id: s.id }); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.opts.onPick({ kind: 'site', id: s.id }); });
      const lab = new CSS2DObject(el); lab.position.set(at.x, s.kind === 'gs' ? 26 : 12, at.z); scene.add(lab);
      this.sites.set(s.id, { pos: at.clone().setY(s.kind === 'gs' ? 0 : 0.18), label: el, kerb: new THREE.Vector3(p.x + ROAD / 4, 0, p.z), flags, lamp });
    }
    EB.flush(scene);
    // SEC position flags and status lamps: instanced, coloured from the simulation in update()
    this.flagIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075), new THREE.MeshBasicMaterial({ color: 0xffffff }), Math.max(1, flagMs.length));
    flagMs.forEach((m, i) => { this.flagIM.setMatrixAt(i, m); this.flagIM.setColorAt(i, new THREE.Color(0xc8102e)); }); this.flagIM.count = flagMs.length;
    this.lampIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), Math.max(1, lampMs.length));
    lampMs.forEach((m, i) => { this.lampIM.setMatrixAt(i, m); this.lampIM.setColorAt(i, new THREE.Color(0x31e08a)); }); this.lampIM.count = lampMs.length;
    scene.add(this.flagIM, this.lampIM);
    for (const c of this.cables.values()) this.pickables.push(c.mesh);

    // street-light map (pools on roads, pavements, facades); redrawn when a feeder's level changes
    this.lightMap = new LightMap(lights, x0 - 60, x1 + 60, z0 - 60, z1 + 60, low ? 768 : 1024);
    U.uLm.value = this.lightMap.tex; U.uLmB.value.copy(this.lightMap.bounds);
    this.lightMap.draw(U.uLv.value);

    const bw = this.world(sc.crewBase); this.base.set(snap(bw.x) + ROAD / 4, 0, snap(bw.z));
    this.buildTraffic(rng, x0, x1, z0, z1);
    this.bounds = { x0, x1, z0, z1 };
    const px = [...pos.values()].map((p) => p.x), pz = [...pos.values()].map((p) => p.z);
    this.netBounds = { x0: Math.min(...px) - 60, x1: Math.max(...px) + 60, z0: Math.min(...pz) - 40, z1: Math.max(...pz) + 40 };
    this.renderer.shadowMap.needsUpdate = true;
  }
  private bounds = { x0: 0, x1: 600, z0: -200, z1: 200 };
  private netBounds = { x0: 0, x1: 600, z0: -200, z1: 200 };

  /** Night traffic: instanced cars (saloons and SUVs) on the street grid with head- and tail-lights. */
  private buildTraffic(rng: Rng, x0: number, x1: number, z0: number, z1: number) {
    const n = this.tier === 'low' ? 30 : 70;
    const cols = [0xf2f2f2, 0xf2f2f2, 0xcfd3d8, 0x1d1f24, 0x7d838c, 0x8a1f1f, 0x203a6b, 0xb8a37c, 0xeeeeee];
    const cars: NonNullable<CityView['traffic']>['cars'] = [];
    const count = [0, 0];
    for (let i = 0; i < n; i++) {
      const axis: 'x' | 'z' = rng.next() < 0.5 ? 'x' : 'z';
      const lines = axis === 'x' ? Math.round((z1 - z0) / GRID) : Math.round((x1 - x0) / GRID);
      const line = (axis === 'x' ? z0 : x0) + GRID * Math.floor(rng.next() * (lines + 1));
      const suv = rng.next() < 0.45;
      cars.push({ axis, line, pos: axis === 'x' ? x0 + rng.next() * (x1 - x0) : z0 + rng.next() * (z1 - z0), dir: rng.next() < 0.5 ? 1 : -1, v: 9 + rng.next() * 6, suv, k: count[suv ? 1 : 0]!++ });
    }
    const bodies = [carsMesh('saloon', count[0]!), carsMesh('suv', count[1]!)];
    cars.forEach((c) => bodies[c.suv ? 1 : 0]!.setColorAt(c.k, new THREE.Color(cols[rng.int(0, cols.length - 1)]!)));
    const lg = new THREE.BoxGeometry(1.5, 0.16, 0.05);
    const heads = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4dc).multiplyScalar(4) }), n);
    const tails = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff1a1a).multiplyScalar(2.5) }), n);
    this.scene.add(...bodies, heads, tails);
    this.traffic = { cars, bodies, heads, tails, lo: [x0, z0], hi: [x1, z1] };
    this.moveTraffic(0);
  }

  private moveTraffic(dt: number) {
    const tr = this.traffic; if (!tr) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    tr.cars.forEach((c, i) => {
      const k = c.axis === 'x' ? 0 : 1;
      c.pos += c.dir * c.v * dt;
      if (c.pos > tr.hi[k]!) c.pos = tr.lo[k]!; else if (c.pos < tr.lo[k]!) c.pos = tr.hi[k]!;
      const lane = c.dir * 3; // drive on the right
      const x = c.axis === 'x' ? c.pos : c.line - lane, z = c.axis === 'x' ? c.line + lane : c.pos;
      const yaw = c.axis === 'x' ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.dir > 0 ? 0 : Math.PI);
      q.setFromAxisAngle(up, yaw);
      m.compose(new THREE.Vector3(x, 0, z), q, one); tr.bodies[c.suv ? 1 : 0]!.setMatrixAt(c.k, m);
      const len = c.suv ? 2.47 : 2.38;
      const f = new THREE.Vector3(0, c.suv ? 0.85 : 0.72, len).applyQuaternion(q), b = new THREE.Vector3(0, c.suv ? 0.95 : 0.8, -len).applyQuaternion(q);
      m.compose(new THREE.Vector3(x + f.x, f.y, z + f.z), q, one); tr.heads.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x + b.x, b.y, z + b.z), q, one); tr.tails.setMatrixAt(i, m);
    });
    for (const b of tr.bodies) b.instanceMatrix.needsUpdate = true;
    tr.heads.instanceMatrix.needsUpdate = tr.tails.instanceMatrix.needsUpdate = true;
  }

  frameAll() {
    const b = this.netBounds;
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, W = b.x1 - b.x0, D = b.z1 - b.z0;
    const vf = THREE.MathUtils.degToRad(this.camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * this.camera.aspect);
    const dist = Math.max(W / (2 * Math.tan(hf / 2)), D * 1.6 / (2 * Math.tan(vf / 2))) * 1.05;
    const dir = new THREE.Vector3(-0.08, 0.7, 0.71).normalize();
    this.tween = null;
    this.controls.target.set(cx, 0, cz);
    this.camera.position.set(cx, 0, cz).addScaledVector(dir, dist);
    this.controls.update();
    this.wake();
  }

  /** Fly to a site. `close` = inspection distance: the equipment fills the view (doors, flags, plates readable). */
  focus(id: string, close = false) {
    const s = this.sites.get(id); if (!s) return;
    const from = this.controls.target.clone(), to = s.pos.clone().add(new THREE.Vector3(close ? 0.4 : 0, close ? 1.2 : 0, 0));
    const camFrom = this.camera.position.clone();
    const camTo = to.clone().add(close ? new THREE.Vector3(-2.8, 1.5, 6.6) : new THREE.Vector3(-35, 62, 88));
    if (close) this.controls.minDistance = 3;
    if (this.reduced) { // reduced motion: cut, no flight
      this.tween = null; this.controls.target.copy(to); this.camera.position.copy(camTo); this.controls.update();
    } else this.tween = { from, to, camFrom, camTo, t0: performance.now() };
    this.wake();
  }
  private stepTween(now: number): boolean {
    const tw = this.tween; if (!tw) return false;
    const k = Math.min(1, (now - tw.t0) / 900), e = k * k * (3 - 2 * k);
    this.controls.target.lerpVectors(tw.from, tw.to, e); this.camera.position.lerpVectors(tw.camFrom, tw.camTo, e);
    if (k >= 1) this.tween = null;
    return k < 1;
  }

  // ---------------- state sync ----------------
  update(sim: Simulation, opts: { located: string | null; selected: string | null; flags: Set<string>; nop: Set<string> }) {
    sim.crews.forEach((c, i) => {
      let tr = this.trucks[i];
      if (!tr) {
        const obj = utilityTruck(); obj.position.copy(this.base).add(new THREE.Vector3(i * 6, 0, 0)); this.scene.add(obj);
        this.beacons.push((obj.getObjectByName('beacon') as THREE.Mesh).material as THREE.MeshStandardMaterial);
        tr = this.trucks[i] = { obj, path: [], target: 'base' };
      }
      const target = c.travellingTo ?? c.site ?? 'base';
      if (target !== tr.target) {
        tr.target = target;
        const to = target === 'base' ? this.base.clone().add(new THREE.Vector3(i * 6, 0, 0)) : this.sites.get(target)!.kerb.clone().add(new THREE.Vector3(0, 0, -6 - i * 6.5));
        const from = tr.obj.position.clone();
        tr.path = [new THREE.Vector3(from.x, 0, to.z), to].filter((p, k, a) => k === a.length - 1 || p.distanceTo(from) > 0.5);
        if (Math.abs(from.x - to.x) > 0.5 && Math.abs(from.z - to.z) > 0.5) tr.path = [new THREE.Vector3(from.x, 0, to.z), to];
      }
    });
    for (const [id, g] of this.groups) g.target = id === 'city' || sim.isEnergised(`${id}B`) ? 1 : 0;
    for (const [cid, c] of this.cables) {
      const live = sim.cableEnergised(cid);
      const faulted = opts.located === cid;
      const earthed = sim.switchesBounding(cid).some((e) => e.earthed);
      c.mat.emissive.set(live ? 0x47c2ff : faulted ? 0xff4040 : earthed ? 0x3ccf7e : 0x8a93a3);
      c.mat.emissiveIntensity = live ? 2.0 : faulted ? 2.4 : earthed ? 1.4 : 0.18;
      c.mat.color.set(live ? 0x0d2a3a : 0x3a3f47);
      c.mesh.userData.faulted = faulted;
    }
    const col = new THREE.Color();
    for (const [id, s] of this.sites) {
      const site = this.sc.sites.find((x) => x.id === id)!;
      const on = site.kind === 'gs' || sim.isEnergised(`${id}B`);
      if (s.lamp >= 0) this.lampIM.setColorAt(s.lamp, col.set(on ? 0x31e08a : 0xff4a4a).multiplyScalar(3));
      // SEC position flags: ON white-on-red, OFF white-on-green, EARTH black-on-yellow (32-SDMS-01 §5.4.1)
      (['L', 'T', 'R'] as const).forEach((k, i) => {
        const x = sim.net.switches.find((y) => y.id === `${id}-${k}`); const f = s.flags[i]; if (!x || f === undefined) return;
        this.flagIM.setColorAt(f, col.set(x.earthed ? 0xf2c200 : x.closed ? 0xc8102e : 0x1f9d55).multiplyScalar(0.9));
      });
      const crews = sim.crews.filter((c) => c.site === id).length;
      const sw = (side: 'L' | 'R') => sim.net.switches.find((x) => x.id === `${id}-${side}`);
      const glyph = (x: ReturnType<typeof sw>) => (x ? `<i data-id="sw:${x.id}" class="${x.closed ? 'c' : 'o'}${x.earthed ? ' e' : ''}"></i>` : '');
      const cust = site.customers ?? 0;
      s.label.className = `c3-label ${site.kind} ${on ? 'on' : 'off'} ${opts.selected === id ? 'sel' : ''}`;
      s.label.setAttribute('aria-label', `${id}`);
      s.label.innerHTML = site.kind === 'gs'
        ? `<b>${site.label === 'A' ? 'A' : 'B'}</b>${this.sc.rings.map((r) => { const cb = sim.net.switches.find((x) => x.id === (id === 'GA' ? r.ringSwitches[0] : r.ringSwitches[r.ringSwitches.length - 1]))!; const tr = sim.relayRecords.some((q) => q.cb === cb.id) && !cb.closed; return `<i data-id="sw:${cb.id}" class="${cb.closed ? 'c' : 'o'}${tr ? ' t' : ''}"></i>`; }).join('')}`
        : `${glyph(sw('L'))}<b data-short="${id.split('-')[1]}">${id}</b>${glyph(sw('R'))}${opts.nop.has(id) ? '<em>NOP</em>' : ''}${opts.flags.has(id) ? '<span class="flag"></span>' : ''}<small>${cust}</small>${crews ? '<span class="crew"></span>' : ''}`;
    }
    if (this.flagIM.instanceColor) this.flagIM.instanceColor.needsUpdate = true;
    if (this.lampIM.instanceColor) this.lampIM.instanceColor.needsUpdate = true;
    // draw only when the scene actually changed (the host re-renders for unrelated reasons too)
    const key = this.stateKey();
    if (key !== this.lastKey) { this.lastKey = key; this.wake(); }
  }
  private lastKey = '';
  private stateKey(): string {
    let k = '';
    for (const g of this.groups.values()) k += g.target;
    for (const c of this.cables.values()) k += c.mat.emissive.getHexString() + (c.mesh.userData.faulted ? 'f' : '');
    for (const tr of this.trucks) k += tr.target + ',';
    for (const s of this.sites.values()) k += s.label.className + s.label.innerHTML;
    const f = this.flagIM.instanceColor?.array, l = this.lampIM.instanceColor?.array;
    if (f) k += Array.prototype.join.call(f, ''); if (l) k += Array.prototype.join.call(l, '');
    return k;
  }

  // ---------------- loop & input ----------------
  /** Request frames. Safe to call often: at most one loop runs, and only while visible and on screen. */
  invalidate = () => {
    if (this.running || this.disposed || !this.visible || !this.onscreen) return;
    this.running = true; this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  };
  /** Input or a state change: ambient motion resumes for AMBIENT_MS, and frames are drawn. */
  private wake = () => { this.ambientUntil = performance.now() + AMBIENT_MS; this.invalidate(); };
  private get ambient() { return !this.reduced && this.tier !== 'low' && performance.now() < this.ambientUntil; }
  private onVisibility = () => {
    this.visible = document.visibilityState !== 'hidden';
    if (!this.visible) { cancelAnimationFrame(this.raf); this.running = false; } else this.wake();
  };
  private onMotionPref = () => { this.reduced = !!this.mq?.matches; this.wake(); };
  private onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(this.raf); this.running = false; };

  private loop = (now: number) => {
    if (this.disposed) return;
    const raw = Math.max(0, (now - this.last) / 1000); this.last = now;
    const dt = Math.min(0.05, raw); this.t += dt;
    const t = this.t, reduced = this.reduced, ambient = this.ambient;
    let busy = false;
    if (ambient) {
      this.flow.offset.x -= dt * 0.9;
      this.moveTraffic(Math.min(0.1, raw));
      this.shadowStale = true; busy = true;
    }
    for (const c of this.cables.values()) {
      if (c.mat.emissiveMap) c.mat.emissiveMap.offset.x = this.flow.offset.x;
      if (c.mesh.userData.faulted) c.mat.emissiveIntensity = faultPulse(t, !ambient);
    }
    const lv = U.uLv.value;
    for (const g of this.groups.values()) {
      if (g.level !== g.target) {
        // reduced motion: the lights go out (or back) at once, no fade and no flicker
        g.level = reduced ? g.target : g.level + Math.sign(g.target - g.level) * Math.min(Math.abs(g.target - g.level), dt * 1.6);
        // flicker on the way down (lights do not fade evenly in a blackout), at most 2.5 Hz (WCAG 2.3.1)
        lv[g.idx] = blackoutLevel(g.level, g.target, t, reduced);
        this.lmDirty = true; busy ||= g.level !== g.target;
      }
    }
    if (this.lmDirty) { this.lightMap.draw(lv); this.lmDirty = false; }
    for (const b of this.beacons) b.emissiveIntensity = beacon(t, !ambient);
    for (const tr of this.trucks) {
      const next = tr.path[0]; if (!next) continue;
      if (reduced) { // reduced motion: the truck is simply there
        const end = tr.path[tr.path.length - 1]!, prev = tr.path.length > 1 ? tr.path[tr.path.length - 2]! : tr.obj.position;
        const d = end.clone().sub(prev); if (d.lengthSq() > 0.01) tr.obj.rotation.y = Math.atan2(d.x, d.z);
        tr.obj.position.copy(end); tr.path = []; this.shadowStale = true; continue;
      }
      const d = next.clone().sub(tr.obj.position); const len = d.length();
      if (len < 0.5) { tr.obj.position.copy(next); tr.path.shift(); busy = true; continue; }
      const v = Math.min(len, Math.min(0.5, raw) * 70); // ~250 km/h on screen: time is compressed in the game
      tr.obj.position.addScaledVector(d.normalize(), v);
      tr.obj.rotation.y = Math.atan2(d.x, d.z);
      this.shadowStale = true; busy = true;
    }
    if (this.stepTween(now)) busy = true;
    if (this.controls.update()) busy = true; // damping still moving
    const dist = this.camera.position.distanceTo(this.controls.target);
    // lamp haze only when the camera is close (from far away it reads as white rings)
    if (this.cones) (this.cones.material as THREE.MeshBasicMaterial).opacity = 0.05 * THREE.MathUtils.clamp((240 - dist) / 160, 0, 1);
    // label level of detail: far away only the RMU number shows, so labels never pile up (owner feedback)
    this.labels.domElement.classList.toggle('far', dist > 330);
    // the moon shadow is redrawn about once a second while vehicles move, and once more when they stop
    if (this.shadowStale && (++this.frame % 60 === 0 || !busy)) { this.renderer.shadowMap.needsUpdate = true; this.shadowStale = false; }
    this.sky.position.copy(this.camera.position);
    this.composer.render();
    this.labels.render(this.scene, this.camera);
    this.frames++;
    this.trace?.push({ t, lv: lv.slice(0, this.groups.size) });
    // ambient frames keep the loop alive until AMBIENT_MS after the last input; the next frame then draws the steady state
    if (busy) this.raf = requestAnimationFrame(this.loop); else this.running = false;
  };

  /** Current feeder light levels (tests). */
  levels(): number[] { return U.uLv.value.slice(0, this.groups.size); }

  /**
   * Short frame-time probe at start (research/17 §6.10, X2 §3.2): a few synchronous frames, each closed by a 1-pixel
   * read so the GPU work is counted. A slow median drops the tier one step (one-way; never oscillates). Skipped when
   * the player chose a quality or the tier is already low.
   */
  private probeTier() {
    if (this.opts.quality || this.tier === 'low') return;
    const gl = this.renderer.getContext(), px = new Uint8Array(4), ms: number[] = [];
    try {
      this.composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // warm-up: shader compile
      for (let i = 0; i < 3; i++) { const t0 = performance.now(); this.composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.now() - t0); }
    } catch { return; }
    this.probeMs = ms;
    const next = probeVerdict(this.tier, ms);
    if (next === this.tier) return;
    (this as { tier: Tier }).tier = next;
    if (next !== 'high') for (const p of this.composer.passes) if (p instanceof GTAOPass) p.enabled = false;
    if (next === 'low') { this.renderer.shadowMap.enabled = false; if (this.cones) this.cones.visible = false; }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap(next, this.mobile))); this.resize();
  }
  probeMs: number[] = [];

  private down = { x: 0, y: 0 };
  private ray = new THREE.Raycaster();
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; this.wake(); };
  private onPointer = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 6) return; // a drag, not a tap
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    const hit = this.ray.intersectObjects(this.pickables, false)[0];
    if (hit?.object.userData.pick) this.opts.onPick(hit.object.userData.pick as Pick);
  };

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h); this.composer.setSize(w, h); this.labels.setSize(w, h);
  }

  /**
   * Free every GPU resource (D-051): geometries, materials and every texture they hold (maps, uniforms), the shared
   * light-map and window atlases, the PMREM environment, the composer's render targets and passes, then the context.
   * renderer.info.memory reads zero afterwards (e2e test), so rebuilding the district does not grow GPU memory.
   */
  dispose() {
    if (this.disposed) return;
    this.disposed = true; cancelAnimationFrame(this.raf); this.running = false;
    this.ro.disconnect(); this.io?.disconnect(); this.controls.dispose();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.mq?.removeEventListener?.('change', this.onMotionPref);
    const cv = this.renderer.domElement;
    cv.removeEventListener('pointerup', this.onPointer); cv.removeEventListener('pointerdown', this.onDown);
    cv.removeEventListener('wheel', this.wake); cv.removeEventListener('webglcontextlost', this.onLost); cv.removeEventListener('webglcontextrestored', this.wake);
    const tex = new Set<THREE.Texture>(this.extraTex);
    const texOf = (v: unknown) => { if (v && (v as THREE.Texture).isTexture) tex.add(v as THREE.Texture); };
    const mats = new Set<THREE.Material>();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m as unknown as THREE.InstancedMesh).dispose?.();
      const mm = m.material; if (mm) for (const x of Array.isArray(mm) ? mm : [mm]) mats.add(x);
    });
    for (const m of mats) {
      for (const v of Object.values(m)) texOf(v);
      const u = (m as THREE.ShaderMaterial).uniforms; if (u) for (const x of Object.values(u)) texOf(x?.value);
      m.dispose();
    }
    for (const x of Object.values(U)) texOf(x.value);
    texOf(this.flow); texOf(this.scene.environment); texOf(this.scene.background);
    for (const x of tex) x.dispose();
    U.uLm.value = U.uWinA.value = U.uWinB.value = null;
    this.envRT?.dispose(); this.scene.environment = null;
    for (const p of this.composer.passes) p.dispose();
    this.composer.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose(); this.renderer.forceContextLoss();
    cv.remove(); this.labels.domElement.remove();
  }
}
