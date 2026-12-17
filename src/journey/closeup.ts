import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildRmu, makeMats, FX, PX, PIVOT, BUSH, W as RMU_W, D as RMU_D } from '../three/rmu/parts';
import { RMU_EX_OFF, RMU_EX_ORDER, type RmuExGroup } from '../three/rmu/explode';
import { COVER_ANGLE, SW_ANGLE } from '../three/rmu/pose';
import { CONS, CORE, HV_X, HV_Z, LV_X, LV_Z, OIL_Y, TANK, TAP, TX_EX_OFF, WIND, cutZ, type TxExGroup } from '../three/tx/model';
import { CABLE, CORE as CC, CORES, GAP, LAYERS, X0, type LayerId } from '../three/cable/model';
import { CABLE_AT, CABLE_S, CABLE_Y, PROP_AT, SET_AT, SET_PAD as PAD, SET_S, SET_X, type FlowId, type Look, type U2PropId } from './layout';
import { VOLT_COLOR } from './palette';

/**
 * Unit 2's close-up models (D-108), built only when a step first shows them, on a pad south of the focus street:
 *   set    the package substation opened: back and end walls with louvres, the LV board (main breaker, busbars, eight
 *          outgoing ways), the MV and LV cables between the parts, the earth bar and an earth rod in its pit
 *   rmu    the gallery's own ring main unit (src/three/rmu/parts.ts `buildRmu`, a circuit-breaker tee-off as in
 *          SEC 32-SDMS-01), baked into a few meshes
 *   tx     the distribution transformer, from the gallery's facts (src/three/tx/model.ts)
 *   fuse   an MV fuse cut open (an element in sand, a striker)
 *   cable  the MV cable stripped back layer by layer (src/three/cable/model.ts)
 * The RMU and the transformer are drawn SET_S (6) times their real size, the cable CABLE_S (40) times, so a phone shows
 * their insides; the lesson's notes say so.
 *
 * Draw calls (budget D-107: 110 a frame, shadow pass included): each model is one merged, vertex-coloured mesh; the
 * parts that move on their own are separate (the RMU's three switch shafts, its VPIS lamps, one cable cover; the
 * transformer's oil surface); the RMU's mimic panels and gas gauge keep their textures (four meshes). Everything else
 * that changes is in the shader, from per-vertex attributes: `aEx` (how far a part moves when pulled apart) and `aStr`
 * (how much a cable layer stretches), `aClip` (cut away by the cutaway plane), `aKey` (which part it is: a part can be
 * lit amber for the caption, or hidden). The same displacement and cut run in the shadow pass (a custom depth
 * material), so shadows follow the parts.
 */

// ---------------------------------------------------------------- shared shader patch
interface Uni {
  uEx: { value: number }; uDir: { value: THREE.Vector3 }; uO: { value: THREE.Vector3 };
  uCut: { value: THREE.Vector4 }; uCutOn: { value: number };
  uHiV: { value: THREE.Vector4 }; uHiK: { value: number }; uHideV: { value: THREE.Vector4 };
}
const uni = (dir: THREE.Vector3, o = new THREE.Vector3()): Uni => ({
  uEx: { value: 0 }, uDir: { value: dir }, uO: { value: o },
  uCut: { value: new THREE.Vector4(0, 0, 1, 1e9) }, uCutOn: { value: 0 },
  uHiV: { value: new THREE.Vector4(-9, -9, -9, -9) }, uHiK: { value: 0 }, uHideV: { value: new THREE.Vector4(-9, -9, -9, -9) },
});
const VERT_HEAD = /* glsl */ `
attribute float aEx; attribute float aStr; attribute float aClip; attribute float aKey;
uniform float uEx; uniform vec3 uDir; uniform vec3 uO; uniform vec4 uHideV;
varying vec3 vCW; varying float vClip; varying float vKey; varying float vHide;
`;
const VERT_MOVE = /* glsl */ `
transformed += uDir * (aEx + aStr * dot(transformed - uO, uDir)) * uEx;
`;
const VERT_OUT = /* glsl */ `
vCW = (modelMatrix * vec4(transformed, 1.0)).xyz; vClip = aClip; vKey = aKey;
vHide = (abs(aKey - uHideV.x) < 0.5 || abs(aKey - uHideV.y) < 0.5 || abs(aKey - uHideV.z) < 0.5 || abs(aKey - uHideV.w) < 0.5) ? 1.0 : 0.0;
`;
const FRAG_HEAD = /* glsl */ `
uniform vec4 uCut; uniform float uCutOn; uniform vec4 uHiV; uniform float uHiK;
varying vec3 vCW; varying float vClip; varying float vKey; varying float vHide;
`;
const FRAG_CUT = /* glsl */ `
if (vHide > 0.5 || (uCutOn > 0.5 && vClip > 0.5 && dot(uCut.xyz, vCW) > uCut.w)) discard;
`;
const FRAG_HI = /* glsl */ `
{
  float hk = (abs(vKey - uHiV.x) < 0.5 || abs(vKey - uHiV.y) < 0.5 || abs(vKey - uHiV.z) < 0.5 || abs(vKey - uHiV.w) < 0.5) ? 1.0 : 0.0;
  totalEmissiveRadiance += vec3(1.0, 0.6, 0.08) * 0.55 * uHiK * hk;
}
`;
/** Patch a material (standard or depth) with the move, cut, hide and light of its model's uniforms. */
function patch<M extends THREE.Material>(m: M, u: Uni, depth = false): M {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = VERT_HEAD + sh.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT_MOVE}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${VERT_OUT}`);
    let f = FRAG_HEAD + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${FRAG_CUT}`);
    if (!depth) f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${FRAG_HI}`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => (depth ? 'jr-xd' : 'jr-x');
  return m;
}
const depthOf = (u: Uni) => patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), u, true);

// ---------------------------------------------------------------- geometry helpers
interface A { ex?: number; str?: number; clip?: boolean; key?: number }
/** A geometry ready to merge: non-indexed position, normal, uv, a colour and the four model attributes. */
function prep(g: THREE.BufferGeometry, c: THREE.ColorRepresentation, a: A = {}, m?: THREE.Matrix4): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  if (s !== g) g.dispose();
  for (const k of Object.keys(s.attributes)) if (!['position', 'normal', 'uv'].includes(k)) s.deleteAttribute(k);
  if (!s.attributes.normal) s.computeVertexNormals();
  const n = s.attributes.position!.count;
  if (!s.attributes.uv) s.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (m) s.applyMatrix4(m);
  const C = new THREE.Color(c), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([C.r, C.g, C.b], i * 3);
  s.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const one = (v: number) => new THREE.BufferAttribute(new Float32Array(n).fill(v), 1);
  s.setAttribute('aEx', one(a.ex ?? 0)); s.setAttribute('aStr', one(a.str ?? 0)); s.setAttribute('aClip', one(a.clip ? 1 : 0)); s.setAttribute('aKey', one(a.key ?? -1));
  return s;
}
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const span = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const cyl = (r: number, y0: number, y1: number, x: number, z: number, seg = 16) => new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(x, (y0 + y1) / 2, z);
const ringG = (r0: number, r1: number, y0: number, y1: number, x: number, z: number) =>
  new THREE.LatheGeometry([new THREE.Vector2(r0, y1), new THREE.Vector2(r1, y1), new THREE.Vector2(r1, y0), new THREE.Vector2(r0, y0), new THREE.Vector2(r0, y1)], 40).translate(x, 0, z);
function bushing(h: number, r: number, sheds: number, x: number, z: number, y0: number) {
  const p: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(r * 1.5, 0), new THREE.Vector2(r * 1.5, 0.02), new THREE.Vector2(r, 0.025)];
  const st = (h - 0.06) / sheds;
  for (let i = 0; i < sheds; i++) { const y = 0.04 + i * st; p.push(new THREE.Vector2(r, y), new THREE.Vector2(r * 1.75, y + st * 0.35), new THREE.Vector2(r * 1.7, y + st * 0.5), new THREE.Vector2(r, y + st * 0.6)); }
  p.push(new THREE.Vector2(r * 0.85, h), new THREE.Vector2(0, h));
  return new THREE.LatheGeometry(p, 18).translate(x, y0, z);
}
/** a tube through points (cables, earth wires) */
const tube = (pts: THREE.Vector3[], r: number, seg = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.2), Math.max(8, pts.length * 6), r, seg, false);
const vcMat = (o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.08, side: THREE.DoubleSide, ...o });
const smooth = (k: number) => k * k * (3 - 2 * k);

// ---------------------------------------------------------------- keys of the parts that a step can light
/** RMU parts: the exploded-view groups of the gallery (src/three/rmu/explode.ts); `cb` is the tee-off's breaker. */
const RMU_KEY: Record<string, number> = Object.fromEntries(RMU_EX_ORDER.map((g, i) => [g === 'fuse' ? 'cb' : g, i]));
/** ring switch 2's own shaft (the demonstration switch), lit apart from the other switches (review r3 m-10) */
RMU_KEY.sw2 = RMU_EX_ORDER.length;
const TX_KEYS = ['tank', 'core', 'lvWinding', 'hvWinding', 'cover', 'conservator', 'tap', 'hv', 'lv', 'oil', 'leads', 'short', 'pad'] as const;
const TX_KEY = Object.fromEntries(TX_KEYS.map((k, i) => [k, i])) as Record<(typeof TX_KEYS)[number], number>;
const SET_KEYS = ['walls', 'lvboard', 'earth', 'mvcable', 'lvcable', 'louvre', 'main', 'ways', 'busbars'] as const;
const SET_KEY = Object.fromEntries(SET_KEYS.map((k, i) => [k, i])) as Record<(typeof SET_KEYS)[number], number>;
const CABLE_KEY = Object.fromEntries(LAYERS.map((l) => [l.id, l.i])) as Record<LayerId, number>;
/** the names a step may light (`look.hi`), checked by tests/unit/journey.test.ts */
export const HI_NAMES: readonly string[] = [
  ...Object.keys(RMU_KEY).map((k) => `rmu.${k}`), ...TX_KEYS.map((k) => `tx.${k}`), ...SET_KEYS.map((k) => `set.${k}`),
  ...LAYERS.map((l) => `cable.${l.id}`), 'fuse.element',
];

// ---------------------------------------------------------------- places inside the set (scene metres from SET_AT)
/** the LV board's frame (scene metres, relative to SET_AT) and where its parts sit */
const LVB = { x: SET_X.lvb, w: 6, h: 9.6, z0: -2.2, z1: 0.4 };
const MAIN = { x: LVB.x - 1.6, y: PAD + 8.0, z: -0.1 };
const BARS_Y = [PAD + 6.7, PAD + 6.3, PAD + 5.9, PAD + 5.5];
/** the eight outgoing ways: two rows of four */
const WAYS = [0, 1, 2, 3].flatMap((i) => [PAD + 3.9, PAD + 1.9].map((y) => ({ x: LVB.x - 2.1 + i * 1.4, y })));
/** the tops of the transformer's bushings, in scene metres relative to SET_AT */
const txTop = TANK.y1 + 0.03;
const TX_HV = HV_X.map((x) => v3(SET_X.tx + x * SET_S, PAD + (txTop + 0.4) * SET_S, HV_Z * SET_S));
const TX_LV = LV_X.map((x) => v3(SET_X.tx + x * SET_S, PAD + (txTop + 0.23) * SET_S, LV_Z * SET_S));
/** the RMU's cable connectors (real metres in the RMU's frame → scene, relative to SET_AT), per functional unit */
const rmuCable = (fn: 'r1' | 't' | 'r2') => v3(SET_X.rmu + FX[fn] * SET_S, PAD + 0.02 * SET_S, (BUSH.z + 0.11) * SET_S);
const BUS_Y = PAD + 1.17 * SET_S, BUS_Z = -0.12 * SET_S;

/** Paths of the set's flows (scene coordinates), known without building a mesh: 13.8 kV through the RMU and on to the
 * transformer, then 400/230 V from the transformer through the LV board to three of its outgoing cables. */
export function setFlows(): Partial<Record<FlowId, THREE.Vector3[][]>> {
  const o = v3(...SET_AT), at = (p: THREE.Vector3) => p.clone().add(o);
  const r1 = rmuCable('r1'), r2 = rmuCable('r2'), t = rmuCable('t');
  const ringIn = [v3(r1.x, 0.3, -14), v3(r1.x, 0.3, r1.z), v3(r1.x, BUS_Y, r1.z), v3(r1.x, BUS_Y, BUS_Z)].map(at);
  const bus = [v3(r1.x, BUS_Y, BUS_Z), v3(r2.x, BUS_Y, BUS_Z), v3(r2.x, BUS_Y, r2.z), v3(r2.x, 0.3, r2.z), v3(r2.x, 0.3, -14)].map(at);
  const tee = [v3(t.x, BUS_Y, BUS_Z), v3(t.x, BUS_Y, t.z), ...teeRoute()].map(at);
  const lvIn = [TX_LV[1]!, v3(TX_LV[1]!.x, PAD + 10.6, TX_LV[1]!.z), v3(MAIN.x, PAD + 10.6, MAIN.z), v3(MAIN.x, BARS_Y[0]!, MAIN.z), v3(LVB.x + 2.4, BARS_Y[0]!, MAIN.z)].map(at);
  const outs = [0, 3, 6].map((i) => { const w = WAYS[i]!; return [v3(w.x, BARS_Y[0]!, -0.1), v3(w.x, w.y, -0.1), v3(w.x, 0.3, 0.9), v3(w.x, 0.3, -14)].map(at); });
  return { set138: [ringIn, bus, tee], set400: [lvIn, ...outs] };
}
/** the tee-off cable: down from the RMU's tee connector, back behind the pads, east, up behind the transformer and over
 * its cover to the MV bushings (kept out of the views into the RMU and the transformer) */
function teeRoute(): THREE.Vector3[] {
  const t = rmuCable('t'), x1 = SET_X.tx - (TANK.x1 + TANK.fin) * SET_S - 0.6, zb = -2.9, y = PAD + 11.0;
  return [v3(t.x, 0.35, t.z), v3(t.x, 0.35, zb), v3(x1, 0.35, zb), v3(x1, y - 0.4, zb), v3(x1 + 0.4, y, zb + 0.4), v3(x1 + 0.8, y, TX_HV[0]!.z), v3(TX_HV[0]!.x, y, TX_HV[0]!.z), TX_HV[0]!];
}

// ---------------------------------------------------------------- the models
interface Model { root: THREE.Group; u: Uni; keyOf: (name: string) => number | undefined; meshes: THREE.Mesh[] }

export class Closeups {
  readonly group = new THREE.Group();
  private models = new Map<U2PropId, Model>();
  private owned: { dispose(): void }[] = [];
  /** eased states: current value and target */
  private st = { rmuCut: [0, 0], rmuEx: [0, 0], txCut: [0, 0], txEx: [0, 0], cableEx: [0, 0], sw: [SW_ANGLE.closed, SW_ANGLE.closed], cover: [0, 0] } as Record<string, [number, number]>;
  private cycle = false;
  private cycleT = 0;
  private hiOn = false;
  private shown: U2PropId[] = [];
  private shafts: THREE.Object3D[] = [];
  private lamps: THREE.Mesh | null = null;
  private lampMat: THREE.MeshStandardMaterial | null = null;
  private cover: THREE.Object3D | null = null;
  private exObjs: { o: THREE.Object3D; z0: number; g: RmuExGroup }[] = [];

  constructor(private shadows: boolean) {}

  /** every mesh of the shown models (the scene switches the world's shadow casters off while they show) */
  get any(): boolean { return this.shown.length > 0; }
  /** something moves on its own while the lesson plays (the switch going through its positions) */
  get animated(): boolean { return this.cycle && this.shown.includes('rmu'); }

  set(ids: readonly U2PropId[], look: Look, now: boolean) {
    for (const id of ids) if (!this.models.has(id)) this.build(id);
    for (const [id, m] of this.models) m.root.visible = ids.includes(id);
    this.shown = [...ids];
    const S = this.st;
    S.rmuCut![1] = look.rmuCut ?? 0; S.rmuEx![1] = look.rmuEx ?? 0; S.txCut![1] = look.txCut ?? 0; S.txEx![1] = look.txEx ?? 0; S.cableEx![1] = look.cableEx ?? 0;
    this.cycle = look.sw === 'cycle';
    S.sw![1] = SW_ANGLE[look.sw && look.sw !== 'cycle' ? look.sw : this.cycle ? 'open' : 'closed'];
    if (this.cycle) this.cycleT = 0;
    S.cover![1] = look.cover ? COVER_ANGLE.open : COVER_ANGLE.closed;
    // lit parts (signalling inside a model) and the parts that only some steps show
    for (const [id, m] of this.models) {
      const keys = (look.hi ?? []).filter((h) => h.startsWith(`${id}.`)).map((h) => m.keyOf(h.slice(id.length + 1))).filter((k): k is number => k !== undefined);
      m.u.uHiV.value.set(keys[0] ?? -9, keys[1] ?? -9, keys[2] ?? -9, keys[3] ?? -9);
    }
    this.hiOn = !!look.hi?.length;
    const tx = this.models.get('tx');
    if (tx) tx.u.uHideV.value.x = look.short ? -9 : TX_KEY.short;
    if (this.lampMat) { this.lampMat.emissive.set(look.vpis ? 0xff5a1f : 0x000000); this.lampMat.emissiveIntensity = look.vpis ? 2.4 : 0; }
    if (now) for (const k of Object.keys(S)) S[k]![0] = S[k]![1];
    this.apply();
  }

  /** Ease toward the step's look (about 1.2 s; a cut when `reduced`); the switch cycles while `moving`. */
  tick(dt: number, reduced: boolean, moving: boolean, now: number): boolean {
    let busy = false;
    for (const [k, s] of Object.entries(this.st)) {
      if (k === 'sw' && this.cycle) continue;
      if (reduced) { s[0] = s[1]; continue; }
      const d = s[1] - s[0];
      if (Math.abs(d) < 1e-3) { s[0] = s[1]; continue; }
      s[0] += Math.sign(d) * Math.min(Math.abs(d), dt * (k === 'sw' || k === 'cover' ? 1.6 : 0.85));
      busy = true;
    }
    if (this.cycle) {
      // closed → open → earthed → open → closed, 2 s a move and 1.2 s held at each position (slowed, under the 3 Hz limit)
      if (moving) { this.cycleT += dt; busy = true; }
      const seq = [SW_ANGLE.closed, SW_ANGLE.open, SW_ANGLE.earthed, SW_ANGLE.open], T = 3.2;
      const i = Math.floor(this.cycleT / T) % 4, f = Math.min(1, (this.cycleT % T) / 2);
      this.st.sw![0] = reduced && !moving ? SW_ANGLE.open : seq[i]! + (seq[(i + 1) % 4]! - seq[i]!) * smooth(f);
    }
    // a lit part pulses gently (0.8 Hz); steady under reduced motion
    const hk = this.hiOn ? (moving ? 0.65 + 0.35 * Math.sin((now / 1000) * 2 * Math.PI * 0.8) : 1) : 0;
    for (const m of this.models.values()) m.u.uHiK.value = hk;
    if (this.hiOn && moving && this.shown.length) busy = true;
    this.apply();
    return busy;
  }

  private apply() {
    const S = this.st, e = (k: string) => smooth(Math.min(1, Math.max(0, S[k]![0])));
    const rmu = this.models.get('rmu');
    if (rmu) {
      rmu.u.uEx.value = e('rmuEx');
      const c = 0.45 + (-0.02 - 0.45) * e('rmuCut');
      rmu.u.uCut.value.set(0, 0, 1, SET_AT[2] + c * SET_S); rmu.u.uCutOn.value = e('rmuCut') > 0.002 ? 1 : 0;
      for (const x of this.exObjs) x.o.position.z = x.z0 + RMU_EX_OFF[x.g] * e('rmuEx');
      const sw = S.sw![0];
      this.shafts.forEach((s, i) => { s.rotation.x = -(i === 2 ? sw : SW_ANGLE.closed); });
      if (this.cover) this.cover.rotation.y = S.cover![0];
    }
    const tx = this.models.get('tx');
    if (tx) {
      tx.u.uEx.value = e('txEx');
      tx.u.uCut.value.set(0, 0, 1, SET_AT[2] + cutZ(0.45 * e('txCut')) * SET_S); tx.u.uCutOn.value = e('txCut') > 0.002 ? 1 : 0;
      // the leads to the bushings hide while the parts are apart (as in the gallery)
      tx.u.uHideV.value.y = e('txEx') > 0.02 ? TX_KEY.leads : -9;
    }
    const cab = this.models.get('cable');
    if (cab) cab.u.uEx.value = e('cableEx');
  }

  /** the shadow casters among the shown models */
  castShadows(on: boolean) { for (const m of this.models.values()) for (const x of m.meshes) x.castShadow = on && !(x.material as THREE.Material).transparent; }

  private model(id: U2PropId, u: Uni, keyOf: (n: string) => number | undefined): Model {
    const root = new THREE.Group();
    const m: Model = { root, u, keyOf, meshes: [] };
    this.models.set(id, m); this.group.add(root);
    return m;
  }
  /** one mesh with the model's patched material (and depth material for its shadow) */
  private mesh(m: Model, g: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = m.root): THREE.Mesh {
    const x = new THREE.Mesh(g, patch(mat, m.u));
    const d = depthOf(m.u); this.owned.push(d);
    x.customDepthMaterial = d;
    x.castShadow = this.shadows && !mat.transparent; x.receiveShadow = this.shadows;
    parent.add(x); m.meshes.push(x);
    return x;
  }

  private build(id: U2PropId) {
    if (id === 'rmu') this.buildRmu();
    else if (id === 'tx') this.buildTx();
    else if (id === 'set') this.buildSet();
    else if (id === 'fuse') this.buildFuse();
    else this.buildCable();
  }

  // ---------------------------------------------------------------- RMU (the gallery's model, baked)
  private buildRmu() {
    const u = uni(v3(0, 0, 1));
    const m = this.model('rmu', u, (n) => RMU_KEY[n]);
    m.root.position.set(...PROP_AT.rmu); m.root.position.y = 0;
    // a pad under the unit (scene metres)
    const pad = prep(box(RMU_W * SET_S + 1.2, PAD, RMU_D * SET_S + 1.2, 0, PAD / 2, 0), 0xd2cbbd);
    const M_ = makeMats('low', '#d9d1c1');
    const parts = buildRmu(M_, 'cb', 1);
    const unit = new THREE.Group(); unit.position.y = PAD; unit.scale.setScalar(SET_S); m.root.add(unit);
    const R = parts.root;
    // the gauge needle at "normal"; the moving parts are baked apart from the rest
    parts.needle.rotation.z = -0.55;
    const shaftOf = new Set(Object.values(parts.fns).map((f) => f.shaft));
    const r2 = parts.fns.r2;
    const lampSet = new Set(Object.values(parts.fns).flatMap((f) => f.lamps));
    R.updateMatrixWorld(true);
    const vc: THREE.BufferGeometry[] = [], tex = new Map<THREE.Material, THREE.BufferGeometry[]>(), lampG: THREE.BufferGeometry[] = [];
    const groupOf = (o: THREE.Object3D): RmuExGroup => { let p: THREE.Object3D | null = o; while (p && p.parent !== R) p = p.parent; return ((p?.userData.ex as RmuExGroup) ?? 'shell'); };
    const housing = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p && p !== R; p = p.parent) if (p.userData.housing) return true; return false; };
    const shown = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p && p !== R; p = p.parent) if (!p.visible) return false; return true; };
    const inside = (o: THREE.Object3D, roots: Set<THREE.Object3D>) => { for (let p: THREE.Object3D | null = o; p && p !== R; p = p.parent) if (roots.has(p)) return true; return false; };
    const coverSet = new Set<THREE.Object3D>([r2.cover]);
    R.traverse((o) => {
      const x = o as THREE.Mesh;
      if (!x.isMesh || !shown(x) || inside(x, shaftOf) || inside(x, coverSet)) return;
      const mat = x.material as THREE.MeshStandardMaterial;
      if (!mat || (mat as THREE.Material).type === 'MeshBasicMaterial' || (mat as THREE.Material).type === 'ShadowMaterial') return;
      if (mat === M_.flag || mat === M_.name || mat === M_.warn) return; // printed plates: left out (draw calls)
      let dz = 0;
      for (let p: THREE.Object3D | null = x; p && p !== R; p = p.parent) if (typeof p.userData.exDz === 'number') dz = p.userData.exDz as number;
      // the cut removes the housing and the whole front group (the mechanism behind the panels), so the tank's inside shows
      const g = groupOf(x), a: A = { ex: RMU_EX_OFF[g] + dz, clip: housing(x) || g === 'front', key: RMU_EX_ORDER.indexOf(g) };
      const geo = x.geometry.clone().applyMatrix4(x.matrixWorld);
      if (lampSet.has(x)) { lampG.push(prep(geo, 0xffffff, { ...a, ex: 0 })); return; }
      if (mat.map) { const arr = tex.get(mat) ?? []; arr.push(prep(geo, 0xffffff, a)); tex.set(mat, arr); }
      else vc.push(prep(geo, mat.color ?? 0xffffff, a));
    });
    this.mesh(m, pad, vcMat());
    this.mesh(m, mergeGeometries(vc), vcMat({ roughness: 0.5, metalness: 0.15, emissive: 0x23272c }), unit); // a little self light: the cut tank's inside is never black
    for (const [mat, gs] of tex) this.mesh(m, mergeGeometries(gs), vcMat({ map: (mat as THREE.MeshStandardMaterial).map, roughness: 0.45 }), unit);
    // the VPIS lamps (they light on the VPIS step), on the front: they move with the front group when apart
    const lampHolder = new THREE.Group(); unit.add(lampHolder);
    this.lampMat = vcMat({ roughness: 0.3, color: 0x6a2418 });
    this.lamps = this.mesh(m, mergeGeometries(lampG), this.lampMat, lampHolder);
    this.exObjs.push({ o: lampHolder, z0: 0, g: 'front' });
    // the three switch shafts, each one mesh about its pivot; ring 2's is the demonstration switch
    for (const fn of ['r1', 't', 'r2'] as const) {
      const s = parts.fns[fn].shaft, gs: THREE.BufferGeometry[] = [];
      s.rotation.set(0, 0, 0); s.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(s.matrixWorld).invert();
      s.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) gs.push(prep(x.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, x.matrixWorld)), (x.material as THREE.MeshStandardMaterial).color ?? 0xcccccc, { key: RMU_KEY.switch })); });
      // the blades drawn a little thicker than the gallery's, so their three positions read from a few metres away
      for (const px of PX) gs.push(prep(box(0.026, 0.034, PIVOT.len + 0.01, px, 0, PIVOT.len / 2), 0xe6e8ea, { key: RMU_KEY.switch }));
      if (fn === 'r2') for (const g of gs) (g.getAttribute('aKey') as THREE.BufferAttribute).array.fill(RMU_KEY.sw2!);
      const piv = new THREE.Group(); piv.position.copy(s.position); unit.add(piv);
      this.mesh(m, mergeGeometries(gs), vcMat({ roughness: 0.35, metalness: 0.3 }), piv);
      this.shafts.push(piv); this.exObjs.push({ o: piv, z0: s.position.z, g: 'switch' });
    }
    // ring 2's cable cover, on its hinge (the interlock step opens it)
    {
      const c = r2.cover, gs: THREE.BufferGeometry[] = [];
      c.rotation.set(0, 0, 0); c.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(c.matrixWorld).invert();
      c.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh && (x.material as THREE.MeshStandardMaterial).color) gs.push(prep(x.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, x.matrixWorld)), (x.material as THREE.MeshStandardMaterial).color, { key: RMU_KEY.cable, clip: true })); });
      const piv = new THREE.Group(); piv.position.copy(c.position); unit.add(piv);
      this.mesh(m, mergeGeometries(gs), vcMat(), piv);
      this.cover = piv; this.exObjs.push({ o: piv, z0: c.position.z, g: 'cable' });
    }
    // what the bake does not keep: the source model and every material and texture of the set it was built with
    R.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) x.geometry.dispose(); });
    const keep = new Set([...tex.keys()].map((k) => (k as THREE.MeshStandardMaterial).map));
    for (const v of Object.values(M_)) if (v instanceof THREE.Material) { for (const t of Object.values(v)) if (t instanceof THREE.Texture && !keep.has(t)) t.dispose(); v.dispose(); }
  }

  // ---------------------------------------------------------------- the transformer (the gallery's facts)
  private buildTx() {
    const u = uni(v3(0, 1, 0));
    const m = this.model('tx', u, (n) => (TX_KEY as Record<string, number>)[n]);
    m.root.position.set(PROP_AT.tx[0], PAD, PROP_AT.tx[2]); m.root.scale.setScalar(SET_S);
    const gs: THREE.BufferGeometry[] = [];
    const P = (g: THREE.BufferGeometry, c: number, key: (typeof TX_KEYS)[number], ex: TxExGroup | null, clip = false) => gs.push(prep(g, c, { key: TX_KEY[key], ex: ex ? TX_EX_OFF[ex] : 0, clip }));
    const T = TANK, top = T.y1, t = T.wall;
    const PAINT = 0xa7b2b3, STEEL = 0x6d737a, CU = 0xc8804a, PAPER = 0xcaa577, PORC = 0x8a5038, BRASS = 0xc9a24a, DARK = 0x3a3f45;
    // tank: walls, bottom, skids, fins (front, back, left; the right wall carries the earthing terminal)
    for (const g of [span(T.x0, T.x1, T.y0, top, T.z1 - t, T.z1), span(T.x0, T.x1, T.y0, top, T.z0, T.z0 + t), span(T.x0, T.x0 + t, T.y0, top, T.z0 + t, T.z1 - t), span(T.x1 - t, T.x1, T.y0, top, T.z0 + t, T.z1 - t), span(T.x0 + t, T.x1 - t, T.y0, T.y0 + t, T.z0 + t, T.z1 - t)]) P(g, PAINT, 'tank', 'tank', true);
    for (const z of [0.21, -0.21]) P(span(T.x0 + 0.05, T.x1 - 0.05, 0, T.y0, z - 0.04, z + 0.04), DARK, 'tank', 'tank', true);
    const fy0 = T.y0 + 0.06, fy1 = top - 0.07, fh = fy1 - fy0, fw = 0.006;
    for (let x = T.x0 + 0.05; x < T.x1 - 0.03; x += T.pitch) { P(box(fw, fh, T.fin, x, (fy0 + fy1) / 2, T.z1 + T.fin / 2), PAINT, 'tank', 'tank', true); P(box(fw, fh, T.fin, x, (fy0 + fy1) / 2, T.z0 - T.fin / 2), PAINT, 'tank', 'tank', true); }
    for (let z = T.z0 + 0.05; z < T.z1 - 0.03; z += T.pitch) P(box(T.fin, fh, fw, T.x0 - T.fin / 2, (fy0 + fy1) / 2, z), PAINT, 'tank', 'tank', true);
    P(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12).rotateZ(Math.PI / 2).translate(T.x1 + 0.015, 0.26, -0.16), BRASS, 'tank', 'tank');
    // cover and lugs
    P(span(T.x0 - 0.03, T.x1 + 0.03, top, top + 0.03, T.z0 - 0.03, T.z1 + 0.03), PAINT, 'cover', 'cover');
    // core: three limbs (octagons) and two yokes
    const C = CORE, ly0 = C.y0 + C.yoke, ly1 = C.y1 - C.yoke, yx = C.limbs[2] + C.r + 0.02;
    for (const x of C.limbs) P(cyl(C.r, ly0, ly1, x, 0, 8), STEEL, 'core', 'core');
    P(span(-yx, yx, C.y0, ly0, -C.depth / 2, C.depth / 2), STEEL, 'core', 'core'); P(span(-yx, yx, ly1, C.y1, -C.depth / 2, C.depth / 2), STEEL, 'core', 'core');
    // windings: LV inside (next to the core), HV outside
    for (const x of C.limbs) { P(ringG(WIND.lv[0], WIND.lv[1], WIND.y0, WIND.y1, x, 0), CU, 'lvWinding', 'lvWinding'); P(ringG(WIND.hv[0], WIND.hv[1], WIND.y0 + 0.02, WIND.y1 - 0.02, x, 0), PAPER, 'hvWinding', 'hvWinding'); }
    // leads from the windings to the bushings
    const hvR = (WIND.hv[0] + WIND.hv[1]) / 2, lvR = (WIND.lv[0] + WIND.lv[1]) / 2;
    for (const x of HV_X) P(cyl(0.006, WIND.y1 - 0.02, top, x, Math.min(hvR, HV_Z), 6), CU, 'leads', null);
    for (const x of LV_X) P(cyl(0.008, WIND.y1, top, x, Math.max(-lvR, LV_Z), 6), CU, 'leads', null);
    // bushings on the cover: three MV at the front, four LV (a, b, c, n) behind; brass terminals
    for (const x of HV_X) { P(bushing(0.32, 0.032, 5, x, HV_Z, top + 0.03), PORC, 'hv', 'cover'); P(cyl(0.012, top + 0.34, top + 0.4, x, HV_Z, 10), BRASS, 'hv', 'cover'); }
    for (const x of LV_X) { P(bushing(0.15, 0.03, 2, x, LV_Z, top + 0.03), PORC, 'lv', 'cover'); P(cyl(0.016, top + 0.17, top + 0.23, x, LV_Z, 10), BRASS, 'lv', 'cover'); }
    // the short across the LV terminals (the uk test; shown on that step only)
    P(span(LV_X[0] - 0.03, LV_X[3] + 0.03, top + 0.22, top + 0.26, LV_Z - 0.02, LV_Z + 0.02), 0xb87333, 'short', 'cover');
    // conservator, its pipe, the breather
    const K = CONS;
    P(new THREE.CylinderGeometry(K.r, K.r, K.x1 - K.x0, 24).rotateZ(Math.PI / 2).translate(0, K.y, K.z), PAINT, 'conservator', 'conservator');
    P(span(-0.3, -0.28, top + 0.03, K.y - K.r * 0.6, K.z - 0.04, K.z + 0.04), PAINT, 'conservator', 'conservator'); P(span(0.28, 0.3, top + 0.03, K.y - K.r * 0.6, K.z - 0.04, K.z + 0.04), PAINT, 'conservator', 'conservator');
    P(cyl(0.016, top + 0.03, K.y - K.r + 0.01, -0.12, K.z, 8), PAINT, 'conservator', 'conservator');
    P(cyl(0.032, 0.86, 1.02, T.x1 + 0.06, K.z, 12), 0xd9862b, 'conservator', 'conservator');
    P(cyl(0.008, 1.02, K.y - 0.04, T.x1 + 0.06, K.z, 6), PAINT, 'conservator', 'conservator');
    // the off-load tap changer's head: boss and handle
    P(cyl(0.05, top + 0.03, top + 0.07, TAP.x, TAP.z, 20), DARK, 'tap', 'cover');
    P(box(0.016, 0.03, 0.075, TAP.x, top + 0.088, TAP.z - 0.01), 0xd8c021, 'tap', 'cover');
    // a pad under the tank (not moved)
    P(box(1.5, PAD / SET_S, 0.95, 0, -PAD / SET_S / 2, 0), 0xd2cbbd, 'pad', null);
    this.mesh(m, mergeGeometries(gs), vcMat({ roughness: 0.55, metalness: 0.12 }));
    // the oil surface just under the cover: amber and translucent (cut with the tank)
    const oil = prep(new THREE.PlaneGeometry(T.x1 - T.x0 - 2 * t, T.z1 - T.z0 - 2 * t).rotateX(-Math.PI / 2).translate(0, OIL_Y, 0), 0xd9a13b, { key: TX_KEY.oil, clip: true, ex: 0 });
    this.mesh(m, oil, vcMat({ transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.15 }));
    u.uHideV.value.x = TX_KEY.short;
  }

  // ---------------------------------------------------------------- the package substation opened
  private buildSet() {
    const u = uni(v3(0, 1, 0));
    const m = this.model('set', u, (n) => (SET_KEY as Record<string, number>)[n]);
    m.root.position.set(...SET_AT);
    const gs: THREE.BufferGeometry[] = [];
    const P = (g: THREE.BufferGeometry, c: THREE.ColorRepresentation, key: (typeof SET_KEYS)[number]) => gs.push(prep(g, c, { key: SET_KEY[key] }));
    const WALL = 0xd8dbd4, SEAM = 0x8d9296, X0s = -16, X1s = 17, Zb = -3.4, H = 11.4;
    // back wall, end walls, partitions (no front panels and no roof: drawn open), a plinth kerb along the front
    P(span(X0s, X1s, 0, H, Zb - 0.25, Zb), WALL, 'walls');
    for (const x of [X0s, X1s]) P(span(x - 0.12, x + 0.12, 0, H, Zb, 3.6), WALL, 'walls');
    for (const x of [-6.4, 6.6]) P(span(x - 0.08, x + 0.08, PAD, H, Zb, -1.2), SEAM, 'walls');
    P(span(X0s, X1s, H, H + 0.3, Zb - 0.5, Zb + 0.6), 0xc9cdc6, 'walls'); P(span(X0s, X1s, H, H + 0.3, 3.0, 3.8), 0xc9cdc6, 'walls');
    P(span(X0s, X1s, H - 1.2, H, 3.4, 3.6), WALL, 'walls');
    // louvres in the end walls: low (cool air in) and high (warm air out)
    for (const x of [X0s - 0.14, X1s + 0.14]) for (const y0 of [1.2, 8.2]) for (let k = 0; k < 7; k++) P(box(0.06, 0.18, 4.2, x, y0 + k * 0.32, 0.2), SEAM, 'louvre');
    // the LV board: frame, back plate, main breaker, busbars L1 L2 L3 N, eight outgoing ways
    P(span(LVB.x - LVB.w / 2, LVB.x + LVB.w / 2, 0, PAD, LVB.z0 - 0.6, LVB.z1 + 0.6), 0xd2cbbd, 'lvboard');
    P(span(LVB.x - LVB.w / 2, LVB.x + LVB.w / 2, PAD, PAD + LVB.h, LVB.z0, LVB.z0 + 0.2), 0xe4e6e1, 'lvboard');
    for (const x of [LVB.x - LVB.w / 2, LVB.x + LVB.w / 2]) P(span(x - 0.12, x + 0.12, PAD, PAD + LVB.h, LVB.z0, LVB.z1), 0x9aa1a8, 'lvboard');
    P(span(LVB.x - LVB.w / 2, LVB.x + LVB.w / 2, PAD + LVB.h - 0.2, PAD + LVB.h, LVB.z0, LVB.z1), 0x9aa1a8, 'lvboard');
    P(new RoundedBoxGeometry(1.6, 1.5, 1.0, 2, 0.08).translate(MAIN.x, MAIN.y, MAIN.z), 0x5f666d, 'main');
    P(box(0.3, 0.6, 0.3, MAIN.x, MAIN.y, MAIN.z + 0.6), 0x15171a, 'main');
    BARS_Y.forEach((y, i) => P(box(5.2, 0.16, 0.16, LVB.x, y, -1.4), i < 3 ? 0xc8804a : 0x6b8fb8, 'busbars'));
    for (const w of WAYS) {
      P(new RoundedBoxGeometry(1.0, 1.4, 0.8, 2, 0.06).translate(w.x, w.y, -0.4), 0x7d848b, 'ways');
      P(box(0.16, 0.42, 0.2, w.x, w.y + 0.1, 0.06), 0x15171a, 'ways');
      P(box(0.08, BARS_Y[0]! - w.y - 0.7, 0.08, w.x, (BARS_Y[0]! + w.y + 0.7) / 2, -1.3), 0xc8804a, 'busbars');
    }
    // LV cables: the four-wire link from the transformer's LV terminals over the partition to the main breaker; one
    // outgoing cable from each way, down into the ground and away to the street (north)
    const lv = new THREE.Color(VOLT_COLOR.v400);
    for (let k = 0; k < 4; k++) {
      const b = TX_LV[k]!, dz = (k - 1.5) * 0.28;
      P(tube([b, v3(b.x, PAD + 10.6, b.z + dz), v3(MAIN.x - 0.4 + k * 0.25, PAD + 10.6, MAIN.z + dz), v3(MAIN.x - 0.4 + k * 0.25, MAIN.y + 0.8, MAIN.z)], 0.13), lv, 'lvcable');
    }
    for (const w of WAYS) P(tube([v3(w.x, w.y - 0.7, -0.1), v3(w.x, 0.5, 0.9), v3(w.x, 0.25, 0.9), v3(w.x, 0.25, -8), v3(w.x, -1.2, -12)], 0.18), lv, 'lvcable');
    // MV cables: the two ring cables down from the RMU's ring units and away north under the pad; the tee-off cable to
    // the transformer's MV bushings (all 13.8 kV blue)
    const mv = new THREE.Color(VOLT_COLOR.v138);
    for (const fn of ['r1', 'r2'] as const) { const c = rmuCable(fn); P(tube([v3(c.x, PAD + 0.1, c.z), v3(c.x, 0.3, c.z + 0.6), v3(c.x, 0.3, -6), v3(c.x, 0.3, -12), v3(c.x, -1.4, -16)], 0.4), mv, 'mvcable'); }
    P(tube(teeRoute(), 0.34), mv, 'mvcable');
    // earthing: a green-and-yellow earth bar along the front, bonds to the RMU, the transformer tank and the LV board,
    // and a rod in its inspection pit (drawn: the bar stands for the main earth bar)
    const G = 0x2e9a44, Y = 0xe8c21a;
    for (let x = X0s + 0.6; x < X1s - 0.6; x += 1.2) P(box(0.6, 0.22, 0.14, x + 0.3, 0.45, 4.1), (Math.round((x - X0s) / 1.2) % 2) ? G : Y, 'earth');
    const bond = (x: number, y: number, z: number) => P(tube([v3(x, y, z), v3(x, 0.6, 3.6), v3(x, 0.45, 4.1)], 0.07), G, 'earth');
    bond(SET_X.rmu - 3.3, PAD + 0.6, 2.3); bond(SET_X.tx + TANK.x1 * SET_S, PAD + 1.5, -1.0); bond(LVB.x + 2.6, PAD + 0.4, 0.3);
    P(span(X1s + 1.2, X1s + 3.2, 0.02, 0.18, 2.6, 4.6), 0x9aa1a8, 'earth');
    P(cyl(0.12, -2, 1.2, X1s + 2.2, 3.6, 10), 0xb87333, 'earth');
    P(tube([v3(X1s - 0.6, 0.45, 4.1), v3(X1s + 1.0, 0.35, 4.1), v3(X1s + 2.2, 0.9, 3.6)], 0.07), G, 'earth');
    this.mesh(m, mergeGeometries(gs), vcMat({ roughness: 0.7, metalness: 0.05 }));
  }

  // ---------------------------------------------------------------- an MV fuse cut open
  private buildFuse() {
    const u = uni(v3(1, 0, 0));
    const m = this.model('fuse', u, (n) => (n === 'element' ? 1 : undefined));
    m.root.position.set(...PROP_AT.fuse);
    const gs: THREE.BufferGeometry[] = [];
    const L = 6.4, R = 0.62, y = 2.0;
    // two holders on a base, the cartridge (the front half cut away), its end caps, sand, the element and the striker
    gs.push(prep(box(L + 1.6, 0.3, 2.2, 0, 0.15, 0), 0xd2cbbd));
    for (const x of [-L / 2 - 0.2, L / 2 + 0.2]) gs.push(prep(box(0.5, y, 0.9, x, y / 2, 0), 0x8d939a));
    gs.push(prep(new THREE.CylinderGeometry(R, R, L, 28, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate(0, y, 0), 0xa89778));
    for (const x of [-L / 2, L / 2]) gs.push(prep(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.5, 28).rotateZ(Math.PI / 2).translate(x, y, 0), 0xc0c6cc));
    gs.push(prep(new THREE.CylinderGeometry(R * 0.9, R * 0.9, L - 0.5, 24, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate(0, y, 0), 0xeee4cc));
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) { const a = i * 0.32; pts.push(v3(-L / 2 + 0.3 + ((L - 0.6) * i) / 160, y + Math.sin(a) * 0.32, Math.cos(a) * 0.32 + 0.05)); }
    gs.push(prep(tube(pts, 0.045, 5), 0xdfe1e4, { key: 1 }));
    gs.push(prep(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 10).rotateZ(Math.PI / 2).translate(L / 2 + 0.5, y, 0), 0xc8102e));
    gs.push(prep(new THREE.PlaneGeometry(L - 0.5, 2 * R * 0.9).translate(0, y, 0), 0xeee4cc));
    this.mesh(m, mergeGeometries(gs), vcMat({ roughness: 0.5 }));
  }

  // ---------------------------------------------------------------- the MV cable, stripped back layer by layer
  private buildCable() {
    // object space in mm along the cable (the gallery's model), x from the flat cut face X0; scaled CABLE_S / 1000
    const u = uni(v3(1, 0, 0), v3(X0, 0, 0));
    const m = this.model('cable', u, (n) => CABLE_KEY[n as LayerId]);
    m.root.position.set(CABLE_AT[0], CABLE_Y, CABLE_AT[2]); m.root.scale.setScalar(CABLE_S / 1000);
    const gs: THREE.BufferGeometry[] = [];
    const end = (id: LayerId) => LAYERS.find((l) => l.id === id)!.end;
    const str = (id: LayerId) => (LAYERS.find((l) => l.id === id)!.i * GAP) / (end(id) - X0);
    /** a layer: an open cylinder (along x) from X0 to its step, and its two end faces (annulus r0 … r1) */
    const layer = (id: LayerId, r0: number, r1: number, c: number, cy = 0, cz = 0) => {
      const len = end(id) - X0, a: A = { key: CABLE_KEY[id], str: str(id) };
      gs.push(prep(new THREE.CylinderGeometry(r1, r1, len, 40, 1, true).rotateZ(-Math.PI / 2).translate(X0 + len / 2, cy, cz), c, a));
      for (const x of [X0, end(id)]) gs.push(prep(new THREE.RingGeometry(Math.max(0.01, r0), r1, 40).rotateY(-Math.PI / 2).translate(x, cy, cz), c, a));
    };
    // the sheath (red PVC in the catalogue), the binder tape, the fillers (a section with three holes for the cores)
    layer('sheath', CABLE.RB, CABLE.RS, 0xb3261e);
    layer('binder', CABLE.RL, CABLE.RB, 0xe9e4d8);
    {
      const id: LayerId = 'fillers', len = end(id) - X0, a: A = { key: CABLE_KEY[id], str: str(id) };
      gs.push(prep(new THREE.CylinderGeometry(CABLE.RL, CABLE.RL, len, 40, 1, true).rotateZ(-Math.PI / 2).translate(X0 + len / 2, 0, 0), 0xd7d2c4, a));
      const sh = new THREE.Shape().absarc(0, 0, CABLE.RL, 0, Math.PI * 2, false);
      for (const c of CORES) sh.holes.push(new THREE.Path().absarc(c.z, c.y, CC.rCore, 0, Math.PI * 2, true));
      for (const x of [X0, end(id)]) gs.push(prep(new THREE.ShapeGeometry(sh, 24).rotateY(-Math.PI / 2).translate(x, 0, 0), 0xd7d2c4, a));
    }
    // each core: copper wire screen, insulation screen, XLPE, conductor screen, aluminium conductor
    for (const c of CORES) {
      layer('screen', CC.rIS, CC.rCore, 0xc8804a, c.y, c.z);
      layer('insScreen', CC.rX, CC.rIS, 0x23262b, c.y, c.z);
      layer('xlpe', CC.rCS, CC.rX, 0xf1eee4, c.y, c.z);
      layer('condScreen', CC.rC, CC.rCS, 0x23262b, c.y, c.z);
      layer('conductor', 0, CC.rC, 0xb9c0c7, c.y, c.z);
    }
    // two stands under the cable (not moved)
    for (const x of [X0 + 40, end('sheath') - 30]) gs.push(prep(box(30, CABLE_Y * (1000 / CABLE_S) - CABLE.RS, 50, x, -(CABLE_Y * (1000 / CABLE_S) + CABLE.RS) / 2, 0), 0x8d939a));
    this.mesh(m, mergeGeometries(gs), vcMat({ roughness: 0.5 }));
  }

  dispose() {
    for (const x of this.owned) x.dispose();
    this.owned = [];
  }
}

