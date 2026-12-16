import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Shared building blocks for the 3D city (render layer only).
 * - `U`: uniforms shared by every patched material: the street-light map (one canvas texture of light pools over the
 *   whole district, drawn on the CPU), the per-feeder light level array (blackouts) and the facade window atlases.
 * - `lit()`: patches a MeshStandardMaterial so it receives the street-light map (ground AND facades, by height and
 *   facing), a height fog, and optionally the facade shader (recessed, parallax windows lit per feeder group).
 * - `glowing()`: patches an unlit material so its vertex colour is scaled by its feeder group's light level.
 * - `Batch`: collects geometries per material and merges them, so the whole city is a few dozen draw calls.
 */
export const MAX_GROUPS = 32;
export const U = {
  uLm: { value: null as THREE.Texture | null },
  uLmB: { value: new THREE.Vector4(0, 0, 1, 1) },
  uLmGain: { value: 2.8 },
  uLv: { value: new Array<number>(MAX_GROUPS).fill(1) },
  uWinA: { value: null as THREE.Texture | null },
  uWinB: { value: null as THREE.Texture | null },
  uWinGain: { value: 2.2 },
  /** window glass colour of an unlit window: near black at night (the city); the daytime journey sets a sky-tinted grey (D-107) */
  uGlass: { value: new THREE.Vector3(0.035, 0.045, 0.06) },
};

const LIT_VERT_HEAD = /* glsl */ `
attribute float aGroup;
attribute vec2 aBay;
uniform float uLv[${MAX_GROUPS}];
varying vec3 vLmW; varying vec3 vLmN; varying float vLv; varying vec2 vBay;
`;
const LIT_VERT_BODY = /* glsl */ `
{
  vec4 lmw = vec4(transformed, 1.0); vec3 lmn = objectNormal;
  #ifdef USE_INSTANCING
    lmw = instanceMatrix * lmw; lmn = mat3(instanceMatrix) * lmn;
  #endif
  lmw = modelMatrix * lmw; vLmW = lmw.xyz; vLmN = normalize(mat3(modelMatrix) * lmn);
  vLv = uLv[int(aGroup + 0.5)]; vBay = aBay;
}
`;
const LIT_FRAG_HEAD = /* glsl */ `
uniform sampler2D uLm; uniform vec4 uLmB; uniform float uLmGain;
uniform sampler2D uWinA; uniform sampler2D uWinB; uniform float uWinGain; uniform vec3 uGlass;
varying vec3 vLmW; varying vec3 vLmN; varying float vLv; varying vec2 vBay;
`;
/** street-light map: sample a little outside the surface (walls facing a lit street get its light) */
const LIT_FRAG_LIGHT = /* glsl */ `
{
  vec3 n = normalize(vLmN);
  vec2 lmuv = (vLmW.xz + n.xz * 2.2 - uLmB.xy) * uLmB.zw;
  vec3 lm = texture2D(uLm, lmuv).rgb;
  float vert = 1.0 - abs(n.y);
  float hf = mix(1.0 - smoothstep(2.0, 18.0, vLmW.y), (0.35 + 0.65 * smoothstep(-1.0, 6.0, vLmW.y)) * (1.0 - smoothstep(7.0, 19.0, vLmW.y)), vert);
  hf *= n.y < -0.5 ? 0.15 : mix(1.0, 0.36, vert);
  totalEmissiveRadiance += diffuseColor.rgb * pow(lm, vec3(1.4)) * uLmGain * hf;
}
`;
const FACADE_FRAG_MAP = /* glsl */ `
float fOpen = 0.0; float fIn = 0.0; vec3 fLit = vec3(0.0);
if (vBay.y >= 0.0) {
  vec3 N = normalize(vLmN); vec3 V = normalize(cameraPosition - vLmW);
  vec3 T = normalize(vec3(N.z, 0.0, -N.x));
  float vn = max(dot(V, N), 0.3);
  // recess depth ~0.3 m in bay units (a bay is 1/8 of the atlas, ~3.6 m wide and 3.4 m high)
  vec2 off = vec2(dot(V, T), V.y) / vn * vec2(0.3 / 28.8, 0.3 / 27.2);
  vec4 fa = texture2D(uWinA, vBay);
  float open = texture2D(uWinB, vBay).a;
  vec4 fb = texture2D(uWinB, vBay - off);
  fIn = fb.a;
  fOpen = open * (1.0 - fa.a);
  vec3 glass = uGlass + fb.rgb * 0.08;
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 0.35, glass, fIn), fOpen);
  diffuseColor.rgb = mix(diffuseColor.rgb, fa.rgb, fa.a);
  fLit = fb.rgb * fIn * fOpen;
}
`;

const FOG_FRAG = /* glsl */ `
#ifdef USE_FOG
  #ifdef FOG_EXP2
    float hfog = exp(-max(vLmW.y, 0.0) / 38.0);
    float fogF = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth * (0.5 + 1.1 * hfog));
  #else
    float fogF = smoothstep(fogNear, fogFar, vFogDepth);
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogF);
#endif
`;

/** Patch a standard material: street-light map, height fog, optional facade windows. */
export function lit<T extends THREE.MeshStandardMaterial>(m: T, o: { facade?: boolean; lamp?: boolean } = {}): T {
  const lamp = o.lamp !== false;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = LIT_VERT_HEAD + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n${LIT_VERT_BODY}`);
    let f = LIT_FRAG_HEAD + sh.fragmentShader;
    if (o.facade) {
      f = f.replace('#include <map_fragment>', `#include <map_fragment>\n${FACADE_FRAG_MAP}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.1, fOpen * fIn);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fLit * uWinGain * vLv;');
    }
    if (lamp) f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${LIT_FRAG_LIGHT}`);
    f = f.replace('#include <fog_fragment>', FOG_FRAG);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `lit${o.facade ? 'F' : ''}${lamp ? 'L' : ''}`;
  return m;
}

/** Patch an unlit (basic/points) material: vertex colour × the light level of the vertex's feeder group. */
export function glowing<T extends THREE.Material>(m: T): T {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLv = U.uLv;
    sh.vertexShader = `attribute float aGroup;\nuniform float uLv[${MAX_GROUPS}];\n` + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= uLv[int(aGroup + 0.5)];');
  };
  m.customProgramCacheKey = () => 'glow';
  return m;
}

export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

/** Normalise a geometry for merging: non-indexed, position/normal/uv + colour, group and bay attributes. */
export function norm(g: THREE.BufferGeometry, o: { color?: THREE.ColorRepresentation; group?: number; bay?: boolean } = {}): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  const n = s.attributes.position!.count;
  for (const k of Object.keys(s.attributes)) if (!['position', 'normal', 'uv', 'color', 'aGroup', 'aBay'].includes(k)) s.deleteAttribute(k);
  if (!s.attributes.normal) s.computeVertexNormals();
  if (!s.attributes.uv) s.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (!s.attributes.color) {
    const c = new THREE.Color(o.color ?? 0xffffff), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    s.setAttribute('color', new THREE.BufferAttribute(a, 3));
  }
  if (!s.attributes.aGroup) s.setAttribute('aGroup', new THREE.BufferAttribute(new Float32Array(n).fill(o.group ?? 0), 1));
  if (!s.attributes.aBay) s.setAttribute('aBay', new THREE.BufferAttribute(new Float32Array(n * 2).fill(-1), 2));
  return s;
}

/** Geometry collector: add(material key, geometry, matrix) … flush() → one merged mesh per material. */
export class Batch {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Material, g: THREE.BufferGeometry, mat?: THREE.Matrix4, o: { color?: THREE.ColorRepresentation; group?: number } = {}) {
    const n = norm(g.clone(), o); if (mat) n.applyMatrix4(mat);
    (this.parts.get(m) ?? this.parts.set(m, []).get(m)!).push(n);
  }
  flush(parent: THREE.Object3D, shadow: { cast?: boolean; receive?: boolean } = { cast: true, receive: true }): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const [m, gs] of this.parts) {
      if (!gs.length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(gs), m);
      mesh.castShadow = !!shadow.cast; mesh.receiveShadow = !!shadow.receive;
      parent.add(mesh); out.push(mesh);
      gs.forEach((g) => g.dispose());
    }
    this.parts.clear();
    return out;
  }
}

export const M4 = (x: number, y: number, z: number, ry = 0, s = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s));

/** Box with world-scaled UVs (uvm metres per repeat). */
export function boxUV(w: number, h: number, d: number, uvm = 3.4): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  const uv = g.attributes.uv!, n = g.attributes.normal!;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)) > 0.5, ay = Math.abs(n.getY(i)) > 0.5;
    const su = ay ? w : ax ? d : w, sv = ay ? d : h;
    uv.setXY(i, uv.getX(i) * su / uvm, uv.getY(i) * sv / uvm);
  }
  return g;
}

/**
 * Facade box: world-scaled plaster UVs plus window-bay UVs (aBay) on the side faces. Bays are `bw` m wide and 3.4 m
 * high (one floor); `cell` shifts the pattern in the 8×8 window atlas so neighbours differ. `skipBottom` floors carry
 * no windows (aBay.y < 0), e.g. a shop band.
 */
export function facadeBox(w: number, h: number, d: number, x: number, y0: number, z: number, bw: number, cell: [number, number], tint: THREE.Color, group: number, o: { noWin?: boolean; roofless?: boolean } = {}): THREE.BufferGeometry {
  const g = boxUV(w, h, d); g.translate(x, y0 + h / 2, z);
  const n = g.attributes.normal!, p = g.attributes.position!;
  const bay = new Float32Array(n.count * 2).fill(-1);
  for (let i = 0; i < n.count; i++) {
    if (o.noWin || Math.abs(n.getY(i)) > 0.5) continue;
    const along = Math.abs(n.getX(i)) > 0.5 ? (n.getX(i) > 0 ? -(p.getZ(i) - z) : p.getZ(i) - z) + d / 2 : (n.getZ(i) > 0 ? p.getX(i) - x : -(p.getX(i) - x)) + w / 2;
    const fl = (p.getY(i) - y0) / 3.4;
    bay[i * 2] = (along / bw + cell[0]) / 8; bay[i * 2 + 1] = (fl + cell[1]) / 8;
  }
  g.setAttribute('aBay', new THREE.BufferAttribute(bay, 2));
  return norm(g, { color: tint, group });
}
