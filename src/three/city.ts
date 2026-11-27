import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Scenario } from '../engine/scenario/district';
import type { Simulation } from '../engine/sim';
import { Rng } from '../engine/rng';

/**
 * Realistic night view of the district (D-023, research/14). Render layer only: it reads the simulation, never
 * changes it, and uses its own seeded RNG for scenery, so the engine stays deterministic and testable.
 * Units: metres. Scenario layout (0..100 × ±30) is scaled ×6 and snapped to a 50 m street grid.
 * Assets: CC0 textures and sky (public/assets3d/LICENSES.md); every model is built here in code.
 */
const S = 6, GRID = 50, ROAD = 12;
const ASSET = (p: string) => `./assets3d/${p}`;

export interface Pick { kind: 'site'; id: string }
export interface CityOpts { onPick: (p: Pick) => void; quality?: 'high' | 'low' }

type V2 = { x: number; z: number };
const snap = (v: number) => Math.round(v / GRID) * GRID;

export class CityView {
  readonly renderer: THREE.WebGLRenderer;
  private labels: CSS2DRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: MapControls;
  private composer: EffectComposer;
  private clock = new THREE.Clock();
  private raf = 0;
  private groups = new Map<string, { win: THREE.MeshStandardMaterial; lamps: THREE.MeshStandardMaterial; pools: THREE.MeshBasicMaterial; halos?: THREE.PointsMaterial; signs?: THREE.MeshStandardMaterial; cones?: THREE.MeshBasicMaterial; level: number; target: number }>();
  private cables = new Map<string, { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }>();
  private sites = new Map<string, { pos: THREE.Vector3; lamp: THREE.MeshStandardMaterial; label: HTMLElement; kerb: THREE.Vector3; flags: (THREE.MeshStandardMaterial | undefined)[] }>();
  /** one truck per crew; drives along the street grid (x then z) to its target, real-time animation only */
  private trucks: { obj: THREE.Object3D; path: THREE.Vector3[]; target: string }[] = [];
  private base = new THREE.Vector3();
  private traffic: { cars: { axis: 'x' | 'z'; line: number; pos: number; dir: number; v: number }[]; body: THREE.InstancedMesh; heads: THREE.InstancedMesh; tails: THREE.InstancedMesh; lo: number[]; hi: number[] } | null = null;

  /** Night traffic: instanced cars on the street grid with head- and tail-lights (light, no physics). */
  private buildTraffic(rng: Rng, x0: number, x1: number, z0: number, z1: number) {
    const n = this.opts.quality === 'low' ? 30 : 70;
    const body = new THREE.BoxGeometry(1.8, 0.75, 4.4); body.translate(0, 0.62, 0);
    const cabin = new THREE.BoxGeometry(1.6, 0.6, 2.3); cabin.translate(0, 1.28, -0.2);
    const geo = mergeGeometries([body.toNonIndexed(), cabin.toNonIndexed()]);
    const bodyM = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.3 }), n);
    const lg = new THREE.BoxGeometry(1.5, 0.18, 0.05);
    const heads = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xfff4dc, emissiveIntensity: 5 }), n);
    const tails = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1a1a, emissiveIntensity: 3 }), n);
    const cols = [0xf2f2f2, 0xcfd3d8, 0x1d1f24, 0x7d838c, 0x8a1f1f, 0x203a6b, 0xb8a37c, 0xeeeeee];
    const cars = [];
    for (let i = 0; i < n; i++) {
      const axis: 'x' | 'z' = rng.next() < 0.5 ? 'x' : 'z';
      const lines = axis === 'x' ? Math.round((z1 - z0) / GRID) : Math.round((x1 - x0) / GRID);
      const line = (axis === 'x' ? z0 : x0) + GRID * Math.floor(rng.next() * (lines + 1));
      cars.push({ axis, line, pos: axis === 'x' ? x0 + rng.next() * (x1 - x0) : z0 + rng.next() * (z1 - z0), dir: rng.next() < 0.5 ? 1 : -1, v: 9 + rng.next() * 6 });
      bodyM.setColorAt(i, new THREE.Color(cols[rng.int(0, cols.length - 1)]!));
    }
    bodyM.castShadow = true;
    this.scene.add(bodyM, heads, tails);
    this.traffic = { cars, body: bodyM, heads, tails, lo: [x0, z0], hi: [x1, z1] };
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
      m.compose(new THREE.Vector3(x, 0, z), q, one); tr.body.setMatrixAt(i, m);
      const f = new THREE.Vector3(0, 0.65, 2.22).applyQuaternion(q), b = new THREE.Vector3(0, 0.75, -2.22).applyQuaternion(q);
      m.compose(new THREE.Vector3(x + f.x, f.y, z + f.z), q, one); tr.heads.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x + b.x, b.y, z + b.z), q, one); tr.tails.setMatrixAt(i, m);
    });
    tr.body.instanceMatrix.needsUpdate = tr.heads.instanceMatrix.needsUpdate = tr.tails.instanceMatrix.needsUpdate = true;
  }
  private flowTex: THREE.CanvasTexture;
  private pickables: THREE.Object3D[] = [];
  private ro: ResizeObserver;
  private beacons: THREE.MeshStandardMaterial[] = [];
  disposed = false;

  constructor(private host: HTMLElement, private sc: Scenario, private opts: CityOpts) {
    const w = host.clientWidth || 800, h = host.clientHeight || 500;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.quality === 'low' ? 1 : 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = opts.quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(this.renderer.domElement);
    this.labels = new CSS2DRenderer();
    this.labels.setSize(w, h);
    Object.assign(this.labels.domElement.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
    this.labels.domElement.dir = 'ltr'; // CSS2D positions from the top-left corner; RTL pages would anchor labels to the right
    host.appendChild(this.labels.domElement);

    this.camera = new THREE.PerspectiveCamera(34, w / h, 5, 6000);
    this.controls = new MapControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = 1.25;
    this.controls.minDistance = 25;
    this.camera.near = 0.5;
    this.controls.maxDistance = 1400;
    this.controls.screenSpacePanning = false;

    this.scene.fog = new THREE.FogExp2(0x0a1222, 0.0011);
    this.flowTex = flowTexture();
    this.build();
    this.frameAll();

    // the composer renders off-screen, so the canvas 'antialias' flag does not apply: MSAA on the target (R17-21)
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: opts.quality === 'low' ? 0 : 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (opts.quality !== 'low') { const ao = new GTAOPass(this.scene, this.camera, w, h); ao.blendIntensity = 0.9; this.composer.addPass(ao); }
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.85, 0.55, 0.82));
    this.composer.addPass(new OutputPass());
    if (opts.quality === 'low') this.composer.addPass(new SMAAPass());

    this.renderer.domElement.addEventListener('pointerup', this.onPointer);
    this.renderer.domElement.addEventListener('pointerdown', this.onDown);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.loop();
  }

  // ---------------- world building ----------------
  private world(p: { x: number; y: number }): V2 { return { x: p.x * S, z: p.y * S }; }

  private build() {
    const sc = this.sc, scene = this.scene;
    const rng = Rng.stream(sc.seed, 'city');
    const tl = new THREE.TextureLoader();
    const tex = (name: string, rep: number, srgb = false) => {
      const t = tl.load(ASSET(`tex/${name}.webp`));
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const pbr = (n: string, rep: number, o: THREE.MeshStandardMaterialParameters = {}) =>
      new THREE.MeshStandardMaterial({ map: tex(`${n}_col`, rep, true), normalMap: tex(`${n}_nrm`, rep), roughnessMap: tex(`${n}_rgh`, rep), ...o });

    // sky / environment (CC0 HDRI), dimmed for night
    new HDRLoader().load(ASSET('sky_qwantani_moonrise_1k.hdr'), (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = hdr; scene.background = hdr;
      scene.backgroundIntensity = 0.9; scene.environmentIntensity = 0.14;
    });
    scene.add(new THREE.HemisphereLight(0x5a76b8, 0x181210, 0.34));
    const moon = new THREE.DirectionalLight(0x9fb6ff, 1.05);
    moon.position.set(-400, 600, 300); moon.target.position.set(300, 0, 0);
    moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
    Object.assign(moon.shadow.camera, { left: -500, right: 500, top: 400, bottom: -400, near: 10, far: 2000 });
    moon.shadow.bias = -0.0005;
    scene.add(moon, moon.target);

    // extents
    const sites = sc.sites.map((s) => ({ ...s, w: this.world(s) }));
    const xs = sites.map((s) => s.w.x), zs = sites.map((s) => s.w.z);
    const x0 = snap(Math.min(...xs)) - 7 * GRID, x1 = snap(Math.max(...xs)) + 7 * GRID;
    const z0 = snap(Math.min(...zs)) - 7 * GRID, z1 = snap(Math.max(...zs)) + 6 * GRID;

    // ground (sand) and road grid
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 2000, z1 - z0 + 2000), pbr('sand', 120, { color: 0x8a7a62, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set((x0 + x1) / 2, -0.05, (z0 + z1) / 2); ground.receiveShadow = true;
    scene.add(ground);
    const roadMat = pbr('road', 1, { color: 0x9a9a9a });
    const asphalt = pbr('asphalt', 1, { color: 0x6c6c6c });
    const walk = pbr('concrete', 1, { color: 0xb8b0a2 });
    const roadsX: THREE.BufferGeometry[] = [], roadsZ: THREE.BufferGeometry[] = [], walks: THREE.BufferGeometry[] = [], cross: THREE.BufferGeometry[] = [];
    for (let z = z0; z <= z1; z += GRID) roadsX.push(stripUV(x0, x1, z, ROAD, 'x'));
    for (let x = x0; x <= x1; x += GRID) roadsZ.push(stripUV(z0, z1, x, ROAD, 'z'));
    for (let z = z0; z <= z1; z += GRID) for (let x = x0; x <= x1; x += GRID) cross.push(quad(x, z, ROAD + 0.2, ROAD + 0.2, 0.02));
    const blocks: { cx: number; cz: number }[] = [];
    for (let z = z0; z < z1; z += GRID) for (let x = x0; x < x1; x += GRID) {
      const cx = x + GRID / 2, cz = z + GRID / 2, inner = GRID - ROAD;
      walks.push(slab(cx, cz, inner, inner, 0.18, 1 / 3));
      blocks.push({ cx, cz });
    }
    const addMerged = (gs: THREE.BufferGeometry[], m: THREE.Material, shadow = true) => { const mesh = new THREE.Mesh(mergeGeometries(gs), m); mesh.receiveShadow = shadow; scene.add(mesh); return mesh; };
    addMerged(roadsX, roadMat); addMerged(roadsZ, roadMat); addMerged(cross, asphalt); addMerged(walks, walk);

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

    // feeder groups: one per RMU (its customers); buildings belong to the nearest RMU
    const rmus = sites.filter((s) => s.kind === 'rmu');
    for (const r of rmus) {
      this.groups.set(r.id, {
        win: windowMaterial(rng),
        lamps: new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffb45e, emissiveIntensity: 6 }),
        pools: new THREE.MeshBasicMaterial({ map: poolTexture(), color: 0xffb06a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }),
        level: 1, target: 1,
      });
    }
    this.groups.set('city', {
      win: windowMaterial(rng),
      lamps: new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffb45e, emissiveIntensity: 6 }),
      pools: new THREE.MeshBasicMaterial({ map: poolTexture(), color: 0xffb06a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }),
      level: 1, target: 1,
    });
    const nearest = (x: number, z: number) => { let b = rmus[0]!, bd = Infinity; for (const r of rmus) { const p = pos.get(r.id)!; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = r; } } return { id: b.id, d: Math.sqrt(bd) }; };

    // buildings (Riyadh: plastered villas with parapets, apartment blocks on main roads, palms)
    const plaster = pbr('plaster', 1);
    const roof = pbr('concrete', 1, { color: 0x9c9488 });
    const tints = [0xe9dcc4, 0xd8c7a6, 0xefe6d6, 0xcdb894, 0xe2d2b4];
    const perGroupWalls = new Map<string, THREE.BufferGeometry[]>(), perGroupWin = new Map<string, THREE.BufferGeometry[]>(), roofs: THREE.BufferGeometry[] = [];
    const reserved = new Set([...pos.values()].map((p) => `${p.x},${p.z}`));
    const gsPos = [pos.get('GA')!, pos.get('GB')!];
    const perGroupSigns = new Map<string, THREE.BufferGeometry[]>();
    const mosques: { x: number; z: number; g: string }[] = [], parks: { x: number; z: number }[] = [], emptyLots: THREE.BufferGeometry[] = [];
    const palms: THREE.Matrix4[] = [], tanks: THREE.Matrix4[] = [], acs: THREE.Matrix4[] = [], cars: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const lampPos = new Map<string, V2[]>();
    for (const b of blocks) {
      const g = { ...nearest(b.cx, b.cz) };
      if (g.d > 140) g.id = 'city'; // beyond our district: other feeders, always supplied
      if (gsPos.some((p) => Math.abs(p.x - b.cx) < GRID * 1.1 && Math.abs(p.z - b.cz) < GRID * 0.9)) continue; // grid-station compounds
      const roll = rng.next();
      if (roll < 0.05) { mosques.push({ x: b.cx, z: b.cz, g: g.id }); continue; }
      if (roll < 0.10) { parks.push({ x: b.cx, z: b.cz }); continue; }
      if (roll < 0.15) { emptyLots.push(quad(b.cx, b.cz, GRID - ROAD - 1, GRID - ROAD - 1, 0.19)); continue; }
      const apt = roll < 0.36;
      const pick = rng.next();
      const lots = apt ? (pick < 0.5 ? [[0, 0, 34]] : [[-9, 0, 16], [9, 0, 16]])
        : pick < 0.25 ? [[-9.5, 0, 17], [9.5, -9.5, 15], [9.5, 9.5, 15]]
        : [[-9.5, -9.5, 15], [9.5, -9.5, 15], [-9.5, 9.5, 15], [9.5, 9.5, 15]];
      for (const [dx, dz, size] of lots as [number, number, number][]) {
        const fw = size * (0.78 + rng.next() * 0.2), fd = size * (0.78 + rng.next() * 0.2);
        const floors = apt ? 4 + rng.int(0, 3) : 2 + (rng.next() < 0.35 ? 1 : 0);
        const h = floors * 3.4 + 0.8;
        const x = b.cx + dx, z = b.cz + dz;
        const tint = new THREE.Color(tints[rng.int(0, tints.length - 1)]!).multiplyScalar(0.62);
        const walls = boxUV(fw, h, fd, x, h / 2 + 0.18, z, 3.4, tint);
        (perGroupWalls.get(g.id) ?? perGroupWalls.set(g.id, []).get(g.id)!).push(walls);
        // window band: a slightly larger shell, emissive window texture (only side faces)
        (perGroupWin.get(g.id) ?? perGroupWin.set(g.id, []).get(g.id)!).push(sidesUV(fw + 0.04, h - 1.4, fd + 0.04, x, (h - 1.4) / 2 + 0.9, z, 4.2, 3.4));
        roofs.push(quad(x, z, fw, fd, h + 0.19).toNonIndexed());
        roofs.push(...parapet(x, z, fw, fd, h + 0.18));
        // rooftop clutter (white water tanks, split-AC condensers) and villa boundary walls
        for (let k = 0, n = apt ? 4 : 1 + rng.int(0, 1); k < n; k++) tanks.push(new THREE.Matrix4().makeTranslation(x + (rng.next() - 0.5) * fw * 0.6, h + 0.2, z + (rng.next() - 0.5) * fd * 0.6));
        for (let k = 0, n = apt ? 8 : 3; k < n; k++) acs.push(new THREE.Matrix4().makeTranslation(x + (rng.next() - 0.5) * fw * 0.8, h + 0.2, z + (rng.next() - 0.5) * fd * 0.8));
        if (apt) {
          // balconies (front and back) and a ground-floor shop band with lit Arabic signs (research/17 §6.6)
          const bal = tint.clone().multiplyScalar(1.08);
          for (let f = 1; f < floors; f++) for (const sx of [-0.27, 0.27]) for (const side of [1, -1]) {
            const bx = x + sx * fw, bz = z + side * (fd / 2 + 0.65), by = 0.18 + f * 3.4;
            (perGroupWalls.get(g.id)!).push(boxUV(fw * 0.26, 0.18, 1.3, bx, by, bz, 3.4, bal), boxUV(fw * 0.26, 1.0, 0.1, bx, by + 0.55, bz + side * 0.6, 3.4, bal));
          }
          for (const side of [1, -1]) for (const sx of [-0.3, 0, 0.3]) {
            const sg = new THREE.PlaneGeometry(fw * 0.26, 1.0); if (side < 0) sg.rotateY(Math.PI);
            sg.translate(x + sx * fw, 3.5, z + side * (fd / 2 + 0.14));
            const cell = rng.int(0, SHOPS.length - 1), uv = sg.attributes.uv!;
            for (let k = 0; k < uv.count; k++) uv.setXY(k, (cell + uv.getX(k)) / SHOPS.length, uv.getY(k));
            (perGroupSigns.get(g.id) ?? perGroupSigns.set(g.id, []).get(g.id)!).push(sg.toNonIndexed());
          }
        }
        if (!apt) { const lw = size + 2.6, ld = size + 2.6; for (const [px, pz, pw, pd] of [[x, z - ld / 2, lw, 0.25], [x, z + ld / 2, lw, 0.25], [x - lw / 2, z, 0.25, ld], [x + lw / 2, z, 0.25, ld]] as [number, number, number, number][]) (perGroupWalls.get(g.id)!).push(boxUV(pw, 2.6, pd, px, 1.3 + 0.18, pz, 3.4, tint.clone().multiplyScalar(0.9))); }
        if (!apt && rng.next() < 0.55) palms.push(new THREE.Matrix4().makeTranslation(x + (dx > 0 ? 1 : -1) * (fw / 2 + 1.8), 0, z + (dz > 0 ? 1 : -1) * (fd / 2 + 1.5)));
      }
      void reserved;
      // parked cars along the kerb
      const carCols = [0xf2f2f2, 0xcfd3d8, 0x1d1f24, 0x7d838c, 0x8a1f1f, 0x203a6b, 0xb8a37c];
      for (let k = 0; k < 5; k++) if (rng.next() < 0.6) {
        const along = -18 + k * 9 + rng.next() * 2;
        const side = rng.next() < 0.5;
        const m = new THREE.Matrix4().makeRotationY(side ? 0 : Math.PI / 2).setPosition(side ? b.cx + along : b.cx - GRID / 2 + ROAD / 2 + 1.6, 0, side ? b.cz - GRID / 2 + ROAD / 2 + 1.6 : b.cz + along);
        cars.push({ m, c: new THREE.Color(carCols[rng.int(0, carCols.length - 1)]!) });
      }
      // street lamps along the block's road edges
      const L = lampPos.get(g.id) ?? lampPos.set(g.id, []).get(g.id)!;
      for (const t of [-15, 15]) { L.push({ x: b.cx + t, z: b.cz - GRID / 2 + ROAD / 2 + 0.6 }); L.push({ x: b.cx - GRID / 2 + ROAD / 2 + 0.6, z: b.cz + t }); }
    }
    for (const [id, gs] of perGroupWalls) {
      const walls = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ map: plaster.map, normalMap: plaster.normalMap, roughnessMap: plaster.roughnessMap, vertexColors: true }));
      walls.castShadow = walls.receiveShadow = true; scene.add(walls);
      const win = new THREE.Mesh(mergeGeometries(perGroupWin.get(id)!), this.groups.get(id)!.win);
      win.receiveShadow = true;
      scene.add(win);
    }
    const atlas = signAtlas();
    for (const [id, gs] of perGroupSigns) {
      const m = new THREE.MeshStandardMaterial({ map: atlas, emissiveMap: atlas, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: 0.6 });
      this.groups.get(id)!.signs = m;
      scene.add(new THREE.Mesh(mergeGeometries(gs), m));
    }
    const roofMesh = new THREE.Mesh(mergeGeometries(roofs), roof); roofMesh.castShadow = roofMesh.receiveShadow = true; scene.add(roofMesh);
    scene.add(...rooftops(tanks, acs), parkedCars(cars));
    if (emptyLots.length) { const m = new THREE.Mesh(mergeGeometries(emptyLots), pbr('sand', 1, { color: 0x6e604c })); m.receiveShadow = true; scene.add(m); }
    for (const p of parks) {
      const grass = new THREE.Mesh(new THREE.PlaneGeometry(GRID - ROAD - 2, GRID - ROAD - 2), new THREE.MeshStandardMaterial({ color: 0x2f4a26, roughness: 1 }));
      grass.rotation.x = -Math.PI / 2; grass.position.set(p.x, 0.2, p.z); grass.receiveShadow = true; scene.add(grass);
      for (let k = 0; k < 10; k++) palms.push(new THREE.Matrix4().makeTranslation(p.x + (rng.next() - 0.5) * 30, 0, p.z + (rng.next() - 0.5) * 30));
    }
    for (const m of mosques) scene.add(mosque(m.x, m.z, this.groups.get(m.g)!.win));
    if (palms.length) scene.add(...palmTrees(palms, rng));

    // street lamps per feeder group (poles + heads + light pools on the ground)
    const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 9, 6); poleGeo.translate(0, 4.5, 0);
    const headGeo = new THREE.BoxGeometry(1.4, 0.25, 0.5); headGeo.translate(0.6, 9, 0);
    const poolGeo = new THREE.PlaneGeometry(24, 24); poolGeo.rotateX(-Math.PI / 2); poolGeo.translate(0.6, 0.06, 0);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5a5f66, metalness: 0.6, roughness: 0.5 });
    const halo = haloTexture();
    const coneGeo = new THREE.ConeGeometry(5.5, 8.6, 20, 1, true); coneGeo.translate(0, 4.3, 0);
    for (const [id, ps] of lampPos) {
      const gr = this.groups.get(id)!;
      gr.pools.vertexColors = false; gr.lamps.vertexColors = false;
      const poles = new THREE.InstancedMesh(poleGeo, poleMat, ps.length), heads = new THREE.InstancedMesh(headGeo, gr.lamps, ps.length), pools = new THREE.InstancedMesh(poolGeo, gr.pools, ps.length);
      const hp = new Float32Array(ps.length * 3), hc = new Float32Array(ps.length * 3);
      ps.forEach((p, i) => {
        const m = new THREE.Matrix4().makeTranslation(p.x, 0, p.z); poles.setMatrixAt(i, m); heads.setMatrixAt(i, m); pools.setMatrixAt(i, m);
        // mostly white LED, some older sodium lamps (Riyadh is replacing sodium with LED; mix is an assumption, R16-37)
        const sodium = rng.next() < 0.3;
        const c = new THREE.Color(sodium ? 0xffa040 : 0xd6def0).multiplyScalar(sodium ? 1 : 0.72);
        heads.setColorAt(i, c); pools.setColorAt(i, c);
        hp.set([p.x + 0.6, 8.85, p.z], i * 3); hc.set([c.r, c.g, c.b], i * 3);
      });
      gr.lamps.emissive.set(0xffffff); gr.pools.color.set(0xffffff);
      const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setAttribute('color', new THREE.BufferAttribute(hc, 3));
      const hm = new THREE.PointsMaterial({ map: halo, size: 3.2, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
      gr.halos = hm;
      // faint light cone under each lamp: the dusty-air haze of a desert city at night (research/17 §6.4)
      const cm = new THREE.MeshBasicMaterial({ color: 0xfff1dc, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      gr.cones = cm;
      const cones = new THREE.InstancedMesh(coneGeo, cm, ps.length);
      ps.forEach((p, i) => cones.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x + 0.6, 0, p.z)));
      poles.castShadow = true; scene.add(poles, heads, pools, new THREE.Points(hg, hm), ...(this.opts.quality === 'low' ? [] : [cones]));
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
        const geo = new THREE.TubeGeometry(path, Math.max(8, Math.round(path.getLength() / 6)), 0.75, 6, false);
        const mat = new THREE.MeshStandardMaterial({ color: 0x0d2a3a, emissive: 0x47c2ff, emissiveIntensity: 2.2, emissiveMap: this.flowTex.clone(), roughness: 0.4 });
        mat.emissiveMap!.repeat.set(path.getLength() / 30, 1); mat.emissiveMap!.needsUpdate = true;
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.pick = { kind: 'site', id: chain[i + 1] === 'GB' ? chain[i]! : chain[i + 1]! };
        scene.add(mesh);
        this.cables.set(cid, { mesh, mat });
      });
    }
    for (const s of sites) {
      const p = pos.get(s.id)!;
      const obj = s.kind === 'gs' ? gridStation(rng) : rmuWithKiosk();
      // place equipment on the block corner (sidewalk), not in the junction
      const off = s.kind === 'gs' ? { x: s.id === 'GA' ? -GRID * 0.75 : GRID * 0.75, z: 0 } : { x: ROAD / 2 + 3.5, z: ROAD / 2 + 3 };
      obj.position.set(p.x + off.x, 0, p.z + off.z);
      if (s.kind === 'gs') obj.rotation.y = s.id === 'GA' ? 0 : Math.PI;
      scene.add(obj);
      const lamp = (obj.getObjectByName('lamp') as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined;
      // invisible pick volume
      const hit = new THREE.Mesh(new THREE.BoxGeometry(s.kind === 'gs' ? 70 : 22, 14, s.kind === 'gs' ? 50 : 22), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.copy(obj.position).add(new THREE.Vector3(0, 7, 0)); hit.userData.pick = { kind: 'site', id: s.id };
      scene.add(hit); this.pickables.push(hit);
      const el = document.createElement('div');
      el.className = `c3-label ${s.kind}`; el.dataset.id = s.id; el.setAttribute('role', 'button'); el.tabIndex = 0;
      el.addEventListener('click', (e) => { e.stopPropagation(); this.opts.onPick({ kind: 'site', id: s.id }); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.opts.onPick({ kind: 'site', id: s.id }); });
      const lab = new CSS2DObject(el); lab.position.set(obj.position.x, s.kind === 'gs' ? 26 : 12, obj.position.z); scene.add(lab);
      const flags = (['L', 'T', 'R'] as const).map((k) => (obj.getObjectByName(`flag-${k}`) as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined);
      this.sites.set(s.id, { pos: obj.position.clone(), lamp: lamp ?? new THREE.MeshStandardMaterial(), label: el, kerb: new THREE.Vector3(p.x + ROAD / 4, 0, p.z), flags });
    }
    for (const c of this.cables.values()) this.pickables.push(c.mesh);
    const bw = this.world(sc.crewBase); this.base.set(snap(bw.x) + ROAD / 4, 0, snap(bw.z));
    this.buildTraffic(rng, x0, x1, z0, z1);
    this.bounds = { x0, x1, z0, z1 };
    const px = [...pos.values()].map((p) => p.x), pz = [...pos.values()].map((p) => p.z);
    this.netBounds = { x0: Math.min(...px) - 60, x1: Math.max(...px) + 60, z0: Math.min(...pz) - 40, z1: Math.max(...pz) + 40 };
  }
  private bounds = { x0: 0, x1: 600, z0: -200, z1: 200 };
  private netBounds = { x0: 0, x1: 600, z0: -200, z1: 200 };

  frameAll() {
    const b = this.netBounds;
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, W = b.x1 - b.x0, D = b.z1 - b.z0;
    const vf = THREE.MathUtils.degToRad(this.camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * this.camera.aspect);
    const dist = Math.max(W / (2 * Math.tan(hf / 2)), D * 1.6 / (2 * Math.tan(vf / 2))) * 1.05;
    const dir = new THREE.Vector3(-0.08, 0.78, 0.62).normalize();
    this.controls.target.set(cx, 0, cz);
    this.camera.position.set(cx, 0, cz).addScaledVector(dir, dist);
    this.controls.update();
  }

  /** Fly to a site. `close` = inspection distance: the equipment fills the view (doors, flags, plates readable). */
  focus(id: string, close = false) {
    const s = this.sites.get(id); if (!s) return;
    const from = this.controls.target.clone(), to = s.pos.clone().add(new THREE.Vector3(close ? 0.6 : 0, close ? 1.1 : 0, 0));
    const camFrom = this.camera.position.clone();
    const camTo = to.clone().add(close ? new THREE.Vector3(-3.5, 3.2, 8.5) : new THREE.Vector3(-35, 70, 85));
    if (close) this.controls.minDistance = 4;
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / 900); const e = k * k * (3 - 2 * k);
      this.controls.target.lerpVectors(from, to, e); this.camera.position.lerpVectors(camFrom, camTo, e);
      if (k < 1) requestAnimationFrame(step);
    };
    step();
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
      c.mat.emissiveIntensity = live ? 2.2 : faulted ? 2.4 : earthed ? 1.4 : 0.18;
      c.mat.color.set(live ? 0x0d2a3a : 0x3a3f47);
      c.mesh.userData.faulted = faulted;
    }
    for (const [id, s] of this.sites) {
      const site = this.sc.sites.find((x) => x.id === id)!;
      const on = site.kind === 'gs' || sim.isEnergised(`${id}B`);
      s.lamp.emissive?.set(on ? 0x31e08a : 0xff4a4a);
      // SEC position flags: ON white-on-red, OFF white-on-green, EARTH black-on-yellow (32-SDMS-01 §5.4.1)
      (['L', 'T', 'R'] as const).forEach((k, i) => {
        const x = sim.net.switches.find((y) => y.id === `${id}-${k}`); const f = s.flags[i]; if (!x || !f) return;
        const col = x.earthed ? 0xf2c200 : x.closed ? 0xc8102e : 0x1f9d55;
        f.color.set(col); f.emissive.set(col).multiplyScalar(0.35);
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
  }

  // ---------------- loop & input ----------------
  private loop = () => {
    if (this.disposed) return;
    const raw = this.clock.getDelta(), dt = Math.min(0.05, raw), t = this.clock.elapsedTime;
    this.flowTex.offset.x -= dt * 0.9;
    for (const c of this.cables.values()) {
      if (c.mat.emissiveMap) c.mat.emissiveMap.offset.x = this.flowTex.offset.x;
      if (c.mesh.userData.faulted) c.mat.emissiveIntensity = 1.2 + 1.4 * (0.5 + 0.5 * Math.sin(t * 6));
    }
    for (const g of this.groups.values()) {
      if (g.level !== g.target) {
        g.level += Math.sign(g.target - g.level) * Math.min(Math.abs(g.target - g.level), dt * 1.6);
        // flicker on the way down: lights do not fade evenly in a blackout
        const l = g.target < g.level && g.level > 0.15 ? g.level * (0.75 + 0.25 * Math.sin(t * 40)) : g.level;
        g.win.emissiveIntensity = 2.4 * l; g.lamps.emissiveIntensity = 6 * l; g.pools.opacity = 0.5 * l; if (g.halos) g.halos.opacity = 0.7 * l; if (g.signs) g.signs.emissiveIntensity = 1.3 * l; if (g.cones) g.cones.userData.level = l;
      }
    }
    for (const b of this.beacons) b.emissiveIntensity = Math.sin(t * 9) > 0 ? 6 : 0.2;
    this.moveTraffic(Math.min(0.1, raw));
    this.probe(raw);
    // lamp haze only when the camera is close (from far away it reads as white rings)
    const near = THREE.MathUtils.clamp((260 - this.camera.position.distanceTo(this.controls.target)) / 180, 0, 1);
    for (const g of this.groups.values()) if (g.cones) g.cones.opacity = 0.06 * near * (g.cones.userData.level ?? 1);
    // label level of detail: far away only the RMU number shows, so labels never pile up (owner feedback)
    this.labels.domElement.classList.toggle('far', this.camera.position.distanceTo(this.controls.target) > 330);
    for (const tr of this.trucks) {
      const next = tr.path[0]; if (!next) continue;
      const d = next.clone().sub(tr.obj.position); const len = d.length();
      if (len < 0.5) { tr.obj.position.copy(next); tr.path.shift(); continue; }
      const v = Math.min(len, Math.min(0.5, raw) * 70); // ~250 km/h on screen: time is compressed in the game
      tr.obj.position.addScaledVector(d.normalize(), v);
      tr.obj.rotation.y = Math.atan2(d.x, d.z);
    }
    this.controls.update();
    this.composer.render();
    this.labels.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.loop);
  };

  private probeN = 0; private probeT = 0; private probed = false;
  /** Frame-time probe (research/17 §6.10): if the first ~2 s average over 45 ms, fall back to the light tier. */
  private probe(raw: number) {
    if (this.probed || this.opts.quality === 'low') return;
    this.probeN++; this.probeT += raw;
    if (this.probeT < 2.5) return;
    this.probed = true;
    if (this.probeT / this.probeN > 0.045) {
      for (const p of this.composer.passes) if (p instanceof GTAOPass) p.enabled = false;
      this.renderer.shadowMap.enabled = false;
      this.renderer.setPixelRatio(1); this.resize();
    }
  }

  private down = { x: 0, y: 0 };
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; };
  private onPointer = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 6) return; // a drag, not a tap
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, this.camera);
    const hit = ray.intersectObjects(this.pickables, false)[0];
    if (hit?.object.userData.pick) this.opts.onPick(hit.object.userData.pick as Pick);
  };

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h); this.composer.setSize(w, h); this.labels.setSize(w, h);
  }

  dispose() {
    this.disposed = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls.dispose();
    this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mm = m.material; if (Array.isArray(mm)) mm.forEach((x) => x.dispose()); else (mm as THREE.Material | undefined)?.dispose(); });
    this.renderer.dispose(); this.renderer.domElement.remove(); this.labels.domElement.remove();
  }
}

// ---------------- geometry helpers ----------------
function quad(cx: number, cz: number, w: number, d: number, y: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(cx, y, cz);
  const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * d / 8);
  return g;
}
function stripUV(a: number, b: number, c: number, width: number, axis: 'x' | 'z'): THREE.BufferGeometry {
  const len = b - a;
  const g = new THREE.PlaneGeometry(axis === 'x' ? len : width, axis === 'x' ? width : len);
  g.rotateX(-Math.PI / 2);
  g.translate(axis === 'x' ? (a + b) / 2 : c, 0.01, axis === 'x' ? c : (a + b) / 2);
  const uv = g.attributes.uv!;
  // the road texture runs along V: map length to V (one repeat per road width), width to U
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    if (axis === 'x') uv.setXY(i, v, u * len / width); else uv.setXY(i, u, v * len / width);
  }
  return g;
}
function slab(cx: number, cz: number, w: number, d: number, h: number, uvs: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(cx, h / 2, cz);
  const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * uvs / 4, uv.getY(i) * d * uvs / 4);
  return g;
}
/** Box with world-scaled UVs and a vertex colour tint. */
function boxUV(w: number, h: number, d: number, x: number, y: number, z: number, uvm: number, tint: THREE.Color): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
  const uv = g.attributes.uv!, n = g.attributes.normal!;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)) > 0.5, ay = Math.abs(n.getY(i)) > 0.5;
    const su = ay ? w : ax ? d : w, sv = ay ? d : h;
    uv.setXY(i, uv.getX(i) * su / uvm, uv.getY(i) * sv / uvm);
  }
  const col = new Float32Array(uv.count * 3); for (let i = 0; i < uv.count; i++) col.set([tint.r, tint.g, tint.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
/** Four side faces only (window band), UVs in bays (bw metres) × floors (fh metres). */
function sidesUV(w: number, h: number, d: number, x: number, y: number, z: number, bw: number, fh: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
  const uv = g.attributes.uv!, n = g.attributes.normal!;
  const keep: number[] = [];
  for (let i = 0; i < uv.count; i += 3) if (Math.abs(n.getY(i)) < 0.5) keep.push(i, i + 1, i + 2);
  const pos = g.attributes.position!;
  const P = new Float32Array(keep.length * 3), U = new Float32Array(keep.length * 2), N = new Float32Array(keep.length * 3);
  keep.forEach((i, k) => {
    P.set([pos.getX(i), pos.getY(i), pos.getZ(i)], k * 3); N.set([n.getX(i), n.getY(i), n.getZ(i)], k * 3);
    const along = Math.abs(n.getX(i)) > 0.5 ? d : w;
    U.set([uv.getX(i) * along / (bw * 8), uv.getY(i) * h / (fh * 8)], k * 2);
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  return out;
}
function parapet(x: number, z: number, w: number, d: number, y: number): THREE.BufferGeometry[] {
  const t = 0.25, h = 0.9, out: THREE.BufferGeometry[] = [];
  for (const [px, pz, pw, pd] of [[x, z - d / 2 + t / 2, w, t], [x, z + d / 2 - t / 2, w, t], [x - w / 2 + t / 2, z, t, d], [x + w / 2 - t / 2, z, t, d]] as [number, number, number, number][]) {
    const g = new THREE.BoxGeometry(pw, h, pd); g.translate(px, y + h / 2, pz); out.push(g.toNonIndexed());
  }
  return out.map((g) => { g.deleteAttribute('uv'); const n = g.attributes.position!.count; g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g; });
}

// ---------------- procedural textures ----------------
function windowMaterial(rng: Rng): THREE.MeshStandardMaterial {
  const { glass, lit } = windowTextures(rng);
  return new THREE.MeshStandardMaterial({ map: glass, alphaTest: 0.5, metalness: 0.55, roughness: 0.18, emissive: 0xffd08a, emissiveMap: lit, emissiveIntensity: 2.4, polygonOffset: true, polygonOffsetFactor: -2 });
}

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
/** 8×8 bays: glass + frame (with alpha) and the matching lit-window map (about 70 % lit, warm and cool tones). */
function windowTextures(rng: Rng): { glass: THREE.CanvasTexture; lit: THREE.CanvasTexture } {
  const lay: { x: number; y: number; w: number; h: number; on: boolean; col: string; a: number; blind: boolean }[] = [];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const wide = rng.next() < 0.3;
    lay.push({ x: i * 64 + (wide ? 10 : 18), y: j * 64 + 18, w: wide ? 44 : 28, h: 28, on: rng.next() > 0.3,
      col: ['#ffd58a', '#ffc46b', '#ffe7b8', '#fff1d6', '#d6ecff'][Math.floor(rng.next() * 5)]!, a: 0.5 + 0.5 * rng.next(), blind: rng.next() < 0.35 });
  }
  const glass = canvasTex(512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    for (const L of lay) {
      c.fillStyle = '#d9d2c3'; c.fillRect(L.x - 3, L.y - 3, L.w + 6, L.h + 8);           // frame + sill
      const g = c.createLinearGradient(L.x, L.y, L.x + L.w, L.y + L.h); g.addColorStop(0, '#2b3440'); g.addColorStop(0.5, '#56657a'); g.addColorStop(1, '#1d242e');
      c.fillStyle = g; c.fillRect(L.x, L.y, L.w, L.h);
      c.fillStyle = '#b9b2a4'; c.fillRect(L.x + L.w / 2 - 1, L.y, 2, L.h);                  // mullion
    }
  });
  const lit = canvasTex(512, 512, (c) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512);
    for (const L of lay) {
      if (!L.on) continue;
      const g = c.createLinearGradient(L.x, L.y, L.x, L.y + L.h); g.addColorStop(0, L.col); g.addColorStop(1, '#6a4a1e');
      c.globalAlpha = L.a; c.fillStyle = g; c.fillRect(L.x, L.y, L.w, L.h);
      if (L.blind) { c.globalAlpha = 0.55; c.fillStyle = '#000'; for (let y = L.y + 2; y < L.y + L.h * 0.6; y += 4) c.fillRect(L.x, y, L.w, 2); }
      c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(L.x + L.w / 2 - 1, L.y, 2, L.h);
    }
  });
  return { glass, lit };
}
function poolTexture(): THREE.CanvasTexture {
  return canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
}
function flowTexture(): THREE.CanvasTexture {
  return canvasTex(256, 16, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#2a6f99'); g.addColorStop(0.45, '#bdefff'); g.addColorStop(0.55, '#ffffff'); g.addColorStop(1, '#2a6f99');
    c.fillStyle = g; c.fillRect(0, 0, 256, 16);
  });
}
const SHOPS = ['بقالة', 'صيدلية', 'مطعم', 'مخبز', 'حلاق', 'قهوة', 'خياط', 'مغسلة'];
/** Shop-sign atlas: one lit sign per cell, Arabic names, varied colours (drawn here, no fonts embedded). */
function signAtlas(): THREE.CanvasTexture {
  const cols = ['#0f6e3a', '#b3121f', '#123f8a', '#7a4a12', '#0d5c63', '#5b1f7a', '#8a6d0f', '#1d3557'];
  return canvasTex(256 * SHOPS.length, 96, (c) => {
    SHOPS.forEach((name, i) => {
      const x = i * 256;
      c.fillStyle = cols[i]!; c.fillRect(x, 0, 256, 96);
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x + 6, 6, 244, 84);
      c.fillStyle = '#fff'; c.font = 'bold 54px "Noto Sans Arabic", "IBM Plex Sans Arabic", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.direction = 'rtl'; c.fillText(name, x + 128, 52);
    });
  });
}

function haloTexture(): THREE.CanvasTexture {
  return canvasTex(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
}

function louverTexture(): THREE.CanvasTexture {
  return canvasTex(64, 64, (c) => { c.fillStyle = '#c9c4b6'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#6b685f'; for (let y = 4; y < 64; y += 8) c.fillRect(6, y, 52, 3); });
}

// ---------------- models (built in code) ----------------
/** Ring main unit cabinet + package substation kiosk on a concrete plinth (SEC-style outdoor package unit, generic). */
/**
 * SEC-style package unit substation + RMU, built to published dimensions and colours (research/16–17):
 * unit substation ≈2.4 × 1.8 × 2.2 m and 3-way RMU 1.5 × 1.1 × 1.7 m, both light grey RAL 7035; red Arabic/English
 * danger plates; three position flags in SEC colours (ON red, OFF green, EARTH yellow) updated from the simulation;
 * yellow RAL 1018 bollards with 183 mm black stripes, ~1 m high, around the footprint (32-SDMS-01, SDCS-02).
 */
function rmuWithKiosk(): THREE.Group {
  const g = new THREE.Group();
  const ral7035 = 0xc9ccc4;
  const plinthM = new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.95 });
  const box = new THREE.MeshStandardMaterial({ color: ral7035, metalness: 0.25, roughness: 0.55 });
  const seam = new THREE.MeshStandardMaterial({ color: 0x8e928b, metalness: 0.3, roughness: 0.6 });
  const louver = new THREE.MeshStandardMaterial({ map: louverTexture(), roughness: 0.8 });
  const plate = new THREE.MeshStandardMaterial({ map: dangerPlate(), roughness: 0.6, emissive: 0x220000 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, name?: string) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; if (name) mesh.name = name; g.add(mesh); return mesh; };
  add(new THREE.BoxGeometry(5.2, 0.25, 2.6), plinthM, 0, 0.125, 0);
  // unit substation (transformer + LV board), louvred doors
  add(new THREE.BoxGeometry(2.4, 2.2, 1.8), box, -1.15, 1.35, 0);
  add(new THREE.BoxGeometry(2.6, 0.08, 2.0), box, -1.15, 2.49, 0);
  for (const dx of [-0.6, 0.6]) { add(new THREE.PlaneGeometry(1.0, 1.1), louver, -1.15 + dx, 1.25, 0.905); add(new THREE.BoxGeometry(0.02, 2.0, 0.02), seam, -1.15 + dx + (dx < 0 ? 0.55 : -0.55), 1.3, 0.91); }
  add(new THREE.PlaneGeometry(0.42, 0.3), plate, -1.15, 2.0, 0.905);
  // RMU: 3 functional units L – T – L (ring, transformer CB, ring), position flags, handles, plate
  add(new THREE.BoxGeometry(1.5, 1.7, 1.1), box, 1.4, 1.1, 0.1);
  for (let k = 0; k < 3; k++) {
    const x = 0.9 + k * 0.5;
    add(new THREE.BoxGeometry(0.46, 1.45, 0.02), seam, x, 1.05, 0.66);
    add(new THREE.BoxGeometry(0.04, 0.16, 0.05), seam, x + 0.16, 1.05, 0.68);
    add(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshStandardMaterial({ color: 0xc8102e, emissive: 0x3a0008, roughness: 0.4 }), x, 1.62, 0.675, `flag-${['L', 'T', 'R'][k]}`);
  }
  add(new THREE.PlaneGeometry(0.34, 0.24), plate, 1.4, 1.84, 0.655);
  add(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x31e08a, emissiveIntensity: 4 }), 2.05, 1.86, 0.66, 'lamp');
  // bollards around the footprint (yellow/black, ~1 m)
  const bGeo = new THREE.CylinderGeometry(0.076, 0.076, 1.0, 12); bGeo.translate(0, 0.5, 0);
  const bMat = new THREE.MeshStandardMaterial({ map: bollardTexture(), roughness: 0.5 });
  const posts: [number, number][] = [];
  for (let x = -2.9; x <= 2.91; x += 1.45) posts.push([x, 1.6]);
  for (const x of [-2.9, 2.9]) posts.push([x, 0.2], [x, -1.4]);
  const bol = new THREE.InstancedMesh(bGeo, bMat, posts.length);
  posts.forEach(([x, z], i) => bol.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0, z)));
  bol.castShadow = true; g.add(bol);
  return g;
}

function dangerPlate(): THREE.CanvasTexture {
  return canvasTex(128, 96, (c) => {
    c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, 128, 96);
    c.fillStyle = '#c8102e'; c.fillRect(0, 0, 128, 30); c.fillRect(0, 70, 128, 26);
    c.fillStyle = '#fff'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.fillText('خطر', 64, 23); c.fillText('DANGER', 64, 90);
    c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(70, 32); c.lineTo(52, 52); c.lineTo(63, 52); c.lineTo(56, 68); c.lineTo(76, 46); c.lineTo(65, 46); c.closePath(); c.fill();
  });
}
function bollardTexture(): THREE.CanvasTexture {
  // 1 m tall: stripes of 183 mm, top stripe yellow (SDCS-02 drawing)
  return canvasTex(16, 256, (c) => {
    const band = 256 * 0.183;
    for (let k = 0; k * band < 256; k++) { c.fillStyle = k % 2 === 0 ? '#f2c230' : '#151515'; c.fillRect(0, k * band, 16, band); }
  });
}

function gridStation(rng: Rng): THREE.Group {
  const g = new THREE.Group();
  const wallM = new THREE.MeshStandardMaterial({ color: 0xd7cbb2, roughness: 0.9 });
  const gravel = new THREE.MeshStandardMaterial({ color: 0x6f6a62, roughness: 1 });
  const tankM = new THREE.MeshStandardMaterial({ color: 0x7c8580, metalness: 0.4, roughness: 0.55 });
  const finM = new THREE.MeshStandardMaterial({ color: 0x6a726e, metalness: 0.45, roughness: 0.5 });
  const porcelain = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.35 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh; };
  const W = 64, D = 46;
  add(new THREE.BoxGeometry(W, 0.1, D), gravel, 0, 0.05, 0);
  for (const [x, z, w, d] of [[0, -D / 2, W, 0.4], [0, D / 2, W, 0.4], [-W / 2, 0, 0.4, D], [W / 2, 0, 0.4, D]] as [number, number, number, number][]) add(new THREE.BoxGeometry(w, 3, d), wallM, x, 1.5, z);
  // control / 13.8 kV switchgear building
  add(new THREE.BoxGeometry(26, 6.5, 11), wallM, -12, 3.25, -13);
  const winM = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff1d6, emissiveIntensity: 1.6 });
  for (let k = 0; k < 6; k++) add(new THREE.PlaneGeometry(1.4, 0.9), winM, -22 + k * 4, 4.2, -7.45);
  // two power transformers with radiator banks and bushings
  for (const tz of [-2, 12]) {
    const tx = 14;
    add(new THREE.BoxGeometry(6, 3.8, 3.6), tankM, tx, 2.2, tz);
    add(new THREE.BoxGeometry(6.4, 0.3, 4), tankM, tx, 4.25, tz);
    add(new THREE.CylinderGeometry(0.9, 0.9, 3.4, 16).rotateZ(Math.PI / 2), tankM, tx, 5.2, tz - 1.2);
    for (let f = 0; f < 9; f++) add(new THREE.BoxGeometry(0.08, 3, 1.4), finM, tx - 2.6 + f * 0.65, 2.1, tz + 2.6);
    for (let b = 0; b < 3; b++) add(new THREE.CylinderGeometry(0.16, 0.24, 1.8, 10), porcelain, tx - 1.5 + b * 1.5, 5.2, tz + 0.6);
  }
  // flood lights on poles
  const flood = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xf2f6ff, emissiveIntensity: 5 });
  for (const [x, z] of [[-28, 20], [28, 20], [28, -20], [-28, -20]] as [number, number][]) {
    add(new THREE.CylinderGeometry(0.15, 0.2, 12, 6), new THREE.MeshStandardMaterial({ color: 0x55595f }), x, 6, z);
    add(new THREE.BoxGeometry(1, 0.4, 0.6), flood, x, 12, z);
  }
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshBasicMaterial({ map: poolTexture(), color: 0xdfe8ff, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.12; g.add(pool);
  void rng;
  return g;
}

function utilityTruck(): THREE.Group {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xf1f3f6, metalness: 0.3, roughness: 0.35 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x1a2330, metalness: 0.6, roughness: 0.1 });
  const tyre = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.9 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, name?: string) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = true; if (name) mesh.name = name; g.add(mesh); return mesh; };
  add(new THREE.BoxGeometry(2.1, 1.0, 5.4), white, 0, 1.0, 0);
  add(new THREE.BoxGeometry(2.0, 0.9, 2.2), white, 0, 1.9, 1.0);
  add(new THREE.BoxGeometry(2.02, 0.6, 1.6), glass, 0, 2.0, 1.25);
  add(new THREE.BoxGeometry(2.1, 0.6, 2.6), new THREE.MeshStandardMaterial({ color: 0xd0d4da, metalness: 0.4, roughness: 0.4 }), 0, 1.8, -1.3);
  for (const [x, z] of [[-1, 1.7], [1, 1.7], [-1, -1.7], [1, -1.7]] as [number, number][]) add(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 14).rotateZ(Math.PI / 2), tyre, x, 0.42, z);
  add(new THREE.BoxGeometry(1.2, 0.18, 0.3), new THREE.MeshStandardMaterial({ color: 0x331a00, emissive: 0xffa000, emissiveIntensity: 6 }), 0, 2.45, 1.0, 'beacon');
  add(new THREE.BoxGeometry(1.8, 0.3, 0.05), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xfff6e0, emissiveIntensity: 3 }), 0, 1.1, 2.71); // headlights
  return g;
}

function palmTrees(ms: THREE.Matrix4[], rng: Rng): THREE.Object3D[] {
  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.34, 7, 8, 6); trunkGeo.translate(0, 3.5, 0);
  // gentle lean
  const p = trunkGeo.attributes.position!; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + 0.012 * y * y); }
  const fronds: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 11; k++) {
    const f = new THREE.PlaneGeometry(1.3, 4.2, 1, 4); f.translate(0, 2.1, 0);
    const q = f.attributes.position!; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setZ(i, -0.09 * y * y); } // droop
    f.rotateX(-0.55 - (k % 3) * 0.25); f.rotateY((k / 11) * Math.PI * 2 + (k % 2) * 0.2); f.translate(0.58, 7, 0);
    fronds.push(f.toNonIndexed());
  }
  const frondGeo = mergeGeometries(fronds);
  const leaf = canvasTex(64, 256, (c) => {
    c.clearRect(0, 0, 64, 256);
    for (let y = 8; y < 250; y += 6) { const w = 30 * Math.sin((y / 256) * Math.PI) + 4; c.strokeStyle = y % 12 ? '#3f6e2f' : '#557f3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, y); c.lineTo(32 - w, y - 10); c.moveTo(32, y); c.lineTo(32 + w, y - 10); c.stroke(); }
    c.strokeStyle = '#6b8a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 0); c.lineTo(32, 256); c.stroke();
  });
  const trunk = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x6b5236, roughness: 1 }), ms.length);
  const crown = new THREE.InstancedMesh(frondGeo, new THREE.MeshStandardMaterial({ map: leaf, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 }), ms.length);
  ms.forEach((m, i) => { const s = 0.85 + rng.next() * 0.35; const mm = m.clone().multiply(new THREE.Matrix4().makeRotationY(rng.next() * 6.28)).multiply(new THREE.Matrix4().makeScale(s, s, s)); trunk.setMatrixAt(i, mm); crown.setMatrixAt(i, mm); });
  trunk.castShadow = crown.castShadow = true;
  return [trunk, crown];
}

function rooftops(tanks: THREE.Matrix4[], acs: THREE.Matrix4[]): THREE.Object3D[] {
  const tg = new THREE.CylinderGeometry(0.75, 0.75, 1.5, 12); tg.translate(0, 0.75, 0);
  const ag = new THREE.BoxGeometry(0.9, 0.65, 0.45); ag.translate(0, 0.33, 0);
  const t = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0xbfc3c4, roughness: 0.5 }), tanks.length);
  const a = new THREE.InstancedMesh(ag, new THREE.MeshStandardMaterial({ color: 0x9fa4a6, metalness: 0.3, roughness: 0.6 }), acs.length);
  tanks.forEach((m, i) => t.setMatrixAt(i, m)); acs.forEach((m, i) => a.setMatrixAt(i, m));
  t.castShadow = a.castShadow = true;
  return [t, a];
}

function parkedCars(cars: { m: THREE.Matrix4; c: THREE.Color }[]): THREE.Object3D {
  const body = new THREE.BoxGeometry(1.8, 0.75, 4.4); body.translate(0, 0.62, 0);
  const cabin = new THREE.BoxGeometry(1.6, 0.6, 2.3); cabin.translate(0, 1.28, -0.2);
  const geo = mergeGeometries([body.toNonIndexed(), cabin.toNonIndexed()]);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.32 }), Math.max(1, cars.length));
  cars.forEach((c, i) => { mesh.setMatrixAt(i, c.m); mesh.setColorAt(i, c.c); });
  mesh.count = cars.length; mesh.castShadow = true;
  return mesh;
}

/** Neighbourhood mosque: prayer hall, dome, minaret with a lit gallery (generic, built in code). */
function mosque(x: number, z: number, winMat: THREE.Material): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const wall = new THREE.MeshStandardMaterial({ color: 0x9e937c, roughness: 0.85 });
  const dome = new THREE.MeshStandardMaterial({ color: 0x7f8a86, metalness: 0.3, roughness: 0.5 });
  const glow = new THREE.MeshStandardMaterial({ color: 0, emissive: 0x9fffd0, emissiveIntensity: 2.5 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, px: number, py: number, pz: number) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(px, py, pz); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh; };
  add(new THREE.BoxGeometry(24, 7, 20), wall, 0, 3.6, 2);
  add(new THREE.SphereGeometry(6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), dome, 0, 7.2, 2);
  add(new THREE.BoxGeometry(3, 26, 3), wall, 13, 13, -9);
  add(new THREE.CylinderGeometry(2.1, 2.1, 0.6, 12), glow, 13, 22, -9);
  add(new THREE.ConeGeometry(1.6, 4, 12), dome, 13, 28, -9);
  const w = new THREE.Mesh(new THREE.BoxGeometry(24.1, 3, 20.1), winMat); w.position.set(0, 4, 2); g.add(w);
  return g;
}
