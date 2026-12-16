import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BOARD_MODES, PROP_AT, type BoardMode, type FlowId, type PropId, type V3 } from './layout';
import { NEUTRAL_COLOR, PHASE_COLOR, TRACE_I, TRACE_V, VOLT_COLOR, WATER_COLOR } from './palette';

/**
 * Demonstration models of the Unit 1 lessons (D-107), built only when a step first shows them: the water analogy (a
 * water tower, a pipe with a narrow part and a wheel), a generator cut open (a magnet turning inside one coil or three
 * coils 120° apart), a transformer's two windings on one core, two test cables, and the wave board, a dark screen that
 * draws voltages over time in a shader (one draw call, no texture upload). Everything turns at one slowed clock: one
 * cycle every two seconds (0.5 Hz, far below the 3 Hz flash limit), so the magnet's turn and the board's wave stay in
 * step; under reduced motion they hold one still frame. They stand on their own pads beside the network and are never
 * dimmed: the lesson's labels say what each one is (an analogy is always labelled as one).
 */
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const col = (c: string | number) => new THREE.Color(c);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
/** a geometry painted in one colour (vertex colours), so several parts share one material and one draw call */
function paint(g: THREE.BufferGeometry, c: string | number, m?: THREE.Matrix4): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(s.attributes)) if (!['position', 'normal'].includes(k)) s.deleteAttribute(k);
  const n = s.attributes.position!.count, a = new Float32Array(n * 3), C = col(c);
  for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3);
  s.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (m) s.applyMatrix4(m);
  return s;
}
const T = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), v(1, 1, 1));

/** Paths of the props' flows (the water and the two test cables), known without building any mesh. */
export function propFlows(): Partial<Record<FlowId, THREE.Vector3[][]>> {
  const [wx, , wz] = PROP_AT.water, [bx, , bz] = PROP_AT.bench;
  return {
    water: [[v(wx, 21, wz + 1.6), v(wx, 1.2, wz + 1.6), v(wx + 70, 1.2, wz + 1.6)]],
    bench138: [[v(bx - 22, 3.2, bz - 6), v(bx + 22, 3.2, bz - 6)]],
    bench132: [[v(bx - 22, 3.2, bz + 6), v(bx + 22, 3.2, bz + 6)]],
  };
}

const BOARD_VS = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/**
 * The wave board. Time runs left to right; the newest value is at the right edge (a dot). Modes:
 * 0 sine: one voltage · 1 rms: the same with its peak and RMS levels · 2 vi: a voltage and a current that lags it by 30°
 * 3 three: three voltages 120° apart · 4 sum: the three, and their sum (zero at every instant) · 5 phasor: three
 * rotating arrows (left) and the line voltage between two tips, √3 times as long (white), with the three waves (right).
 * 6 dyn11 (D-108): a still clock diagram: the MV phase voltages A, B, C at 12, 4 and 8 o'clock with the line voltage
 * from B's tip to A's (white, pointing to 11 o'clock), and the LV phase voltages a, b, c at 11, 3 and 7 o'clock beside
 * a faint 12 o'clock reference and a 30° arc.
 */
const BOARD_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uT; uniform int uMode;
uniform vec3 cV; uniform vec3 cI; uniform vec3 cL1; uniform vec3 cL2; uniform vec3 cL3; uniform vec3 cN;
const float PI = 3.14159265;
const float ASP = 1.7778;
float wave(float x, float ph, float amp, float cyc) { return amp * sin(2.0 * PI * (uT - (1.0 - x) * cyc) + ph); }
float SPAN = 0.92;
/** distance from p to the trace, in board heights (slope corrected for the trace's span and the board's aspect) */
float lineD(vec2 p, float x, float ph, float amp, float cyc, float y0) {
  float f = wave(x, ph, amp, cyc);
  float df = amp * 2.0 * PI * cyc * cos(2.0 * PI * (uT - (1.0 - x) * cyc) + ph) / (SPAN * ASP);
  return abs(p.y - (y0 + f)) / sqrt(1.0 + df * df);
}
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
vec3 ink(vec3 c, vec3 col, float d, float w) { return mix(c, col, 1.0 - smoothstep(w * 0.6, w, d)); }
void main() {
  vec2 uv = vUv;
  // linear colours (the output is converted to sRGB): a dark navy screen, a faint grid, a light frame
  vec3 c = vec3(0.006, 0.011, 0.03);
  vec2 gg = abs(fract(vec2(uv.x * 16.0, uv.y * 9.0) + 0.5) - 0.5);
  c = ink(c, vec3(0.025, 0.035, 0.06), min(gg.x / 16.0 * ASP, gg.y / 9.0), 0.003);
  float edge = min(min(uv.x, 1.0 - uv.x) * ASP, min(uv.y, 1.0 - uv.y));
  c = mix(vec3(0.6, 0.65, 0.7), c, smoothstep(0.01, 0.016, edge));
  float w = 0.012, cyc = 2.0, A = 0.36;
  vec2 p = uv;
  float x0 = uMode == 5 ? 0.5 : 0.04, x1 = 0.96;
  if (uMode == 6) x0 = 2.0;
  float x = (uv.x - x0) / (x1 - x0);
  SPAN = x1 - x0;
  if (x >= 0.0 && x <= 1.0 && uv.y > 0.05 && uv.y < 0.95) {
    c = ink(c, vec3(0.2, 0.25, 0.33), abs(uv.y - 0.5), 0.004);
    if (uMode <= 1) {
      if (uMode == 1) {
        // the peak (solid grey) and the RMS level, peak ÷ √2 (dashed, in the voltage's colour)
        float dash = step(0.5, fract(x * 24.0));
        c = ink(c, vec3(0.55), abs(abs(uv.y - 0.5) - A), 0.004);
        if (dash > 0.5) c = ink(c, cV, abs(abs(uv.y - 0.5) - A * 0.7071), 0.006);
      }
      c = ink(c, cV, lineD(p, x, 0.0, A, cyc, 0.5), w);
    } else if (uMode == 2) {
      c = ink(c, cI, lineD(p, x, -PI / 6.0, A * 0.6, cyc, 0.5), w);
      c = ink(c, cV, lineD(p, x, 0.0, A, cyc, 0.5), w);
    } else {
      float a3 = uMode == 5 ? 0.3 : A;
      c = ink(c, cL1, lineD(p, x, 0.0, a3, cyc, 0.5), w * 0.9);
      c = ink(c, cL2, lineD(p, x, -2.0 * PI / 3.0, a3, cyc, 0.5), w * 0.9);
      c = ink(c, cL3, lineD(p, x, -4.0 * PI / 3.0, a3, cyc, 0.5), w * 0.9);
      if (uMode == 4) c = ink(c, cN, abs(uv.y - 0.5), w * 1.4);
    }
  }
  // the newest value: a dot at the right edge
  if (uMode <= 2) c = ink(c, cV, length(vec2((uv.x - x1) * ASP, uv.y - 0.5 - wave(1.0, 0.0, A, cyc))), 0.024);
  if (uMode == 6) {
    float R = 0.3, D = PI / 180.0;
    for (int s = 0; s < 2; s++) {
      vec2 o = s == 0 ? vec2(0.27, 0.5) : vec2(0.73, 0.5), pp = vec2((uv.x - o.x) * ASP, uv.y - o.y);
      // a clock face: a faint ring and twelve ticks
      c = ink(c, vec3(0.3, 0.36, 0.45), abs(length(pp) - R * 1.12), 0.004);
      float a = atan(pp.y, pp.x), k = floor(a / (30.0 * D) + 0.5) * 30.0 * D;
      if (abs(length(pp) - R * 1.12) < 0.03) c = ink(c, vec3(0.55), length(pp - R * 1.12 * vec2(cos(k), sin(k))), 0.012);
      float off = s == 0 ? 0.0 : 30.0 * D;
      vec2 t1 = R * vec2(cos(90.0 * D + off), sin(90.0 * D + off)), t2 = R * vec2(cos(-30.0 * D + off), sin(-30.0 * D + off)), t3 = R * vec2(cos(210.0 * D + off), sin(210.0 * D + off));
      if (s == 1) {
        // the 12 o'clock reference (dashed) and the 30° between it and a
        if (fract(pp.y * 40.0) > 0.5 && pp.y > 0.0) c = ink(c, vec3(0.6), abs(pp.x), 0.004);
        float ang = atan(pp.y, pp.x);
        if (ang > 90.0 * D && ang < 120.0 * D) c = ink(c, vec3(1.0), abs(length(pp) - R * 0.42), 0.006);
      }
      c = ink(c, cL3, seg(pp, vec2(0.0), t3), w);
      c = ink(c, cL2, seg(pp, vec2(0.0), t2), w);
      c = ink(c, cL1, seg(pp, vec2(0.0), t1), w);
      if (s == 0) c = ink(c, vec3(1.0), seg(pp, t2, t1), w * 1.2);
      c = ink(c, cL1, length(pp - t1), 0.026);
      c = ink(c, cL2, length(pp - t2), 0.026);
      c = ink(c, cL3, length(pp - t3), 0.026);
      c = ink(c, vec3(0.9), length(pp), 0.02);
    }
  }
  if (uMode == 5) {
    // phasors: three arrows from a centre, turning with the cycle; the line voltage between the tips of L1 and L2
    vec2 o = vec2(0.25, 0.5), pp = vec2((uv.x - o.x) * ASP, uv.y - o.y);
    float R = 0.32, th = 2.0 * PI * uT;
    c = ink(c, vec3(0.3, 0.36, 0.45), abs(length(pp) - R), 0.004);
    vec2 t1 = R * vec2(cos(th), sin(th)), t2 = R * vec2(cos(th - 2.0 * PI / 3.0), sin(th - 2.0 * PI / 3.0)), t3 = R * vec2(cos(th - 4.0 * PI / 3.0), sin(th - 4.0 * PI / 3.0));
    c = ink(c, cL3, seg(pp, vec2(0.0), t3), w);
    c = ink(c, cL2, seg(pp, vec2(0.0), t2), w);
    c = ink(c, cL1, seg(pp, vec2(0.0), t1), w);
    c = ink(c, vec3(1.0), seg(pp, t2, t1), w * 1.2);
    c = ink(c, cL1, length(pp - t1), 0.026);
    c = ink(c, cL2, length(pp - t2), 0.026);
    c = ink(c, cL3, length(pp - t3), 0.026);
    c = ink(c, vec3(0.9), length(pp), 0.02);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

export class Props {
  readonly group = new THREE.Group();
  private built = new Map<PropId, THREE.Object3D>();
  private board: THREE.Mesh | null = null;
  private boardU = { uT: { value: 0.12 }, uMode: { value: 0 } };
  private rotors: THREE.Object3D[] = [];
  private wheel: THREE.Object3D | null = null;
  private shown: PropId[] = [];

  constructor(private std: (o: THREE.MeshStandardMaterialParameters) => THREE.MeshStandardMaterial) {}

  /** true when something shown moves with the clock */
  get animated(): boolean { return !!this.board?.visible || this.shown.some((p) => p !== 'coils' && p !== 'bench'); }

  set(ids: readonly PropId[], board: { mode: BoardMode; at: V3; yaw: number } | null) {
    for (const id of ids) if (!this.built.has(id)) this.build(id);
    for (const [id, o] of this.built) o.visible = ids.includes(id);
    this.shown = [...ids];
    if (board) {
      if (!this.board) this.buildBoard();
      const b = this.board!;
      b.visible = true;
      b.position.set(...board.at);
      b.rotation.y = (board.yaw * Math.PI) / 180;
      this.boardU.uMode.value = BOARD_MODES.indexOf(board.mode);
    } else if (this.board) this.board.visible = false;
  }

  /** `t` in cycles of the slowed clock (one cycle every two seconds while playing) */
  tick(t: number) {
    this.boardU.uT.value = t;
    for (const r of this.rotors) r.rotation.z = 2 * Math.PI * t;
    if (this.wheel) this.wheel.rotation.z = -t * 1.4;
  }

  // ---------------------------------------------------------------- builders
  private add(id: PropId, o: THREE.Object3D) { this.group.add(o); this.built.set(id, o); }
  private vc(o: THREE.MeshStandardMaterialParameters = {}) { return this.std({ vertexColors: true, roughness: 0.6, ...o }); }

  private build(id: PropId) {
    const at = PROP_AT[id], g = new THREE.Group();
    g.position.set(...at);
    if (id === 'water') this.water(g);
    else if (id === 'gen1' || id === 'gen3') this.generator(g, id === 'gen3');
    else if (id === 'coils') this.coils(g);
    else this.bench(g);
    this.add(id, g);
  }

  /** A water tower (a stem and a wide tank), a pipe down and along the ground with a narrow part, and a wheel. */
  private water(g: THREE.Group) {
    const parts: THREE.BufferGeometry[] = [];
    parts.push(paint(new THREE.CylinderGeometry(9, 9, 0.4, 32), 0xd6cfc0, T(0, 0.2, 0)));
    parts.push(paint(new THREE.CylinderGeometry(1.4, 2.2, 22, 20), 0xf1efe9, T(0, 11, 0)));
    const prof = [v(0, 0, 0), v(2.2, 0, 0), v(7.5, 4.5, 0), v(7.5, 7.5, 0), v(6.8, 8.6, 0), v(0, 9.2, 0)].map((p) => new THREE.Vector2(p.x, p.y));
    parts.push(paint(new THREE.LatheGeometry(prof, 32), 0xf4f2ee, T(0, 21, 0)));
    parts.push(paint(new THREE.CylinderGeometry(7.56, 7.56, 1.2, 32, 1, true), WATER_COLOR, T(0, 27.2, 0)));
    // the pipe: down the stem, then along the ground to the wheel, narrow between x 30 and 42
    const pipe = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
      const len = a.distanceTo(b), m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize()), v(1, 1, 1));
      parts.push(paint(new THREE.CylinderGeometry(r, r, len, 14, 1, true), 0x8fa3ad, m));
    };
    pipe(v(0, 21, 1.6), v(0, 1.2, 1.6), 0.8);
    pipe(v(0, 1.2, 1.6), v(30, 1.2, 1.6), 0.8);
    pipe(v(30, 1.2, 1.6), v(42, 1.2, 1.6), 0.32);
    pipe(v(42, 1.2, 1.6), v(70, 1.2, 1.6), 0.8);
    for (const x of [30, 42]) parts.push(paint(new THREE.CylinderGeometry(0.8, 0.32, 0.6, 14).rotateZ(x === 30 ? Math.PI / 2 : -Math.PI / 2), 0x8fa3ad, T(x + (x === 30 ? -0.3 : 0.3), 1.2, 1.6)));
    parts.push(paint(new THREE.SphereGeometry(0.85, 14, 10), 0x8fa3ad, T(0, 1.2, 1.6)));
    for (const x of [8, 20, 52, 64]) parts.push(paint(box(0.4, 0.8, 1.2), 0x6c757d, T(x, 0.4, 1.6)));
    // the wheel's frame
    parts.push(paint(box(0.5, 6, 0.5), 0x6c757d, T(70, 3, -0.4))); parts.push(paint(box(0.5, 6, 0.5), 0x6c757d, T(70, 3, 3.6)));
    const mesh = new THREE.Mesh(mergeGeometries(parts), this.vc());
    mesh.castShadow = true;
    g.add(mesh);
    // the wheel turns while the water flows
    const wp: THREE.BufferGeometry[] = [paint(new THREE.CylinderGeometry(0.3, 0.3, 4.2, 10).rotateX(Math.PI / 2), 0x495057, T(0, 0, 0))];
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; wp.push(paint(box(0.3, 2.6, 2.4), WATER_COLOR, T(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0, 0, 0, a + Math.PI / 2))); }
    const wheel = new THREE.Mesh(mergeGeometries(wp), this.vc());
    wheel.position.set(70, 3.4, 1.6);
    g.add(wheel); this.wheel = wheel;
  }

  /** A generator cut open, facing south: a stator ring, one or three coils, a bar magnet that turns (the rotor). */
  private generator(g: THREE.Group, three: boolean) {
    const parts: THREE.BufferGeometry[] = [paint(box(18, 1, 10), 0xd2cbbd, T(0, 0.5, 0)), paint(box(3, 5, 3), 0x8d939a, T(0, 3, -1.5))];
    const sh = new THREE.Shape().absarc(0, 0, 6.6, 0, Math.PI * 2, false);
    sh.holes.push(new THREE.Path().absarc(0, 0, 5.2, 0, Math.PI * 2, true));
    const ringG = new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 48 });
    parts.push(paint(ringG, 0xa7b0b8, T(0, 10, -1.2)));
    parts.push(paint(box(14, 1.2, 3), 0x8d939a, T(0, 3.6, 0)));
    parts.push(paint(box(1.2, 3, 3), 0x8d939a, T(-5.5, 2.4, 0))); parts.push(paint(box(1.2, 3, 3), 0x8d939a, T(5.5, 2.4, 0)));
    // coils: one pair (top and bottom) or three pairs 120° apart, each in its phase's colour
    const pairs = three ? [0, 1, 2] : [0];
    for (const k of pairs) for (const s of [0, 1]) {
      const a = Math.PI / 2 - (k * 2 * Math.PI) / 3 + s * Math.PI;
      const c = three ? PHASE_COLOR[k]! : '#b87333';
      parts.push(paint(box(2.4, 1.3, 2.8), c, T(Math.cos(a) * 4.6, 10 + Math.sin(a) * 4.6, 0, 0, 0, a - Math.PI / 2)));
    }
    const m = new THREE.Mesh(mergeGeometries(parts), this.vc({ roughness: 0.5 }));
    m.castShadow = true;
    g.add(m);
    const rp = [paint(box(3.4, 1.5, 1.6), 0xc92a2a, T(1.7, 0, 0)), paint(box(3.4, 1.5, 1.6), 0x495057, T(-1.7, 0, 0)), paint(new THREE.CylinderGeometry(0.45, 0.45, 3.2, 12).rotateX(Math.PI / 2), 0x868e96, T(0, 0, -1))];
    const rotor = new THREE.Mesh(mergeGeometries(rp), this.vc({ roughness: 0.4 }));
    rotor.position.set(0, 10, 0);
    g.add(rotor); this.rotors.push(rotor);
  }

  /** A transformer's iron core (a frame of steel sheets) with the primary winding (more turns) and the secondary (fewer). */
  private coils(g: THREE.Group) {
    const parts: THREE.BufferGeometry[] = [paint(box(20, 0.4, 10), 0xd2cbbd, T(0, 0.2, 0))];
    const core = 0x7d858c;
    parts.push(paint(box(14, 1.8, 2), core, T(0, 1.6, 0)), paint(box(14, 1.8, 2), core, T(0, 14.4, 0)), paint(box(1.8, 14.6, 2), core, T(-6.1, 8, 0)), paint(box(1.8, 14.6, 2), core, T(6.1, 8, 0)));
    const helix = (x: number, turns: number, r: number, wire: number, c: string) => {
      const pts: THREE.Vector3[] = [], y0 = 3.4, y1 = 12.6, n = turns * 24;
      for (let i = 0; i <= n; i++) { const a = (i / 24) * Math.PI * 2; pts.push(v(x + Math.cos(a) * r, y0 + ((y1 - y0) * i) / n, Math.sin(a) * r)); }
      parts.push(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 6, false), c));
    };
    helix(-6.1, 12, 1.9, 0.22, VOLT_COLOR.v132);
    helix(6.1, 4, 2.1, 0.5, VOLT_COLOR.v138);
    const m = new THREE.Mesh(mergeGeometries(parts), this.vc({ roughness: 0.45 }));
    m.castShadow = true;
    g.add(m);
  }

  /** Two test cables on stands: the same power at 13.8 kV (hot: glowing) and at 132 kV (cool). */
  private bench(g: THREE.Group) {
    const parts: THREE.BufferGeometry[] = [paint(box(52, 0.3, 22), 0xd2cbbd, T(0, 0.15, 0))];
    for (const z of [-6, 6]) for (const x of [-22, 0, 22]) parts.push(paint(box(0.5, 3, 0.5), 0x6c757d, T(x, 1.6, z)), paint(box(1.4, 0.3, 1.4), 0x6c757d, T(x, 3.0, z)));
    const m = new THREE.Mesh(mergeGeometries(parts), this.vc());
    m.castShadow = true;
    g.add(m);
    // both sheaths the same grey; the one at 13.8 kV glows red with the heat of its 725 A (the dots carry the colours)
    const cable = (z: number, hot: boolean) => {
      const mat = this.std({ color: hot ? 0x7a3a2a : 0x5c636a, roughness: 0.5, emissive: hot ? 0xff3d0d : 0x000000, emissiveIntensity: hot ? 1.1 : 0 });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 46, 16, 1, true).rotateZ(Math.PI / 2), mat);
      mesh.position.set(0, 3.2, z); mesh.castShadow = true;
      g.add(mesh);
    };
    cable(-6, true);
    cable(6, false);
  }

  private buildBoard() {
    const mat = new THREE.ShaderMaterial({
      vertexShader: BOARD_VS, fragmentShader: BOARD_FS, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { ...this.boardU, cV: { value: col(TRACE_V) }, cI: { value: col(TRACE_I) }, cL1: { value: col(PHASE_COLOR[0]) }, cL2: { value: col(PHASE_COLOR[1]) }, cL3: { value: col(PHASE_COLOR[2]) }, cN: { value: col(NEUTRAL_COLOR) } },
    });
    const b = new THREE.Group();
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.5), mat);
    screen.position.set(0, 9.6, 0.36);
    const frame = new THREE.Mesh(mergeGeometries([paint(box(25, 14.5, 0.6), 0x343a40, T(0, 9.6, 0)), paint(box(0.7, 3, 0.7), 0x495057, T(-8, 1.5, 0)), paint(box(0.7, 3, 0.7), 0x495057, T(8, 1.5, 0)), paint(box(26, 0.3, 4), 0xd2cbbd, T(0, 0.15, 0))]), this.vc());
    frame.castShadow = true;
    b.add(frame, screen);
    this.group.add(b);
    this.board = b as unknown as THREE.Mesh;
  }
}
