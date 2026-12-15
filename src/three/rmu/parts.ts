import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FnId, FnKind } from '../../engine/switchgear';
import { RMU_GAUGE_DZ, type RmuExGroup } from './explode';

/**
 * Procedural parts of the generic RMU (research/X2 §2.5): built in code from boxes, lathes and tubes. No vendor
 * drawing or model was used; proportions are generic (3 functional units of 0.40 m, 1.40 m high, 0.80 m deep).
 * Local frame: metres, origin on the floor at the centre of the footprint, front = +z, functions r1 | t | r2 from
 * left to right seen from the front.
 *
 * Static parts are merged per material (a few draw calls per RMU); moving parts (switch shafts, covers, indicators,
 * lamps, padlocks, notices) are separate objects that the scene poses from the engine state.
 */
export const W = 1.2, H = 1.4, D = 0.8;
export const FX: Record<FnId, number> = { r1: -0.4, t: 0, r2: 0.4 };
export const PX = [-0.11, 0, 0.11];
/** 3-position switch shaft (along x) inside the gas tank */
export const PIVOT = { y: 0.92, z: -0.12, len: 0.12 };
export const TANK = { x: 0.57, y0: 0.3, y1: 1.32, z0: -0.37, z1: 0.12 };
export const FRONT = 0.4;
/** mimic panel: per unit 0.36 × 0.54 m, bottom at y = 0.68 */
export const PANEL = { w: 0.36, h: 0.54, y0: 0.68 };
/** mimic panel layout in panel coordinates (u across from the panel centre, v up from its bottom), metres */
export const LAY = {
  pivot: { u: 0, v: 0.3 }, bar: 0.065, flag: { u: -0.115, v: 0.4 }, cbFlag: { u: -0.115, v: 0.33 },
  main: { u: 0.105, v: 0.335 }, earth: { u: 0.105, v: 0.195 }, lamps: { v: 0.055, du: 0.06 }, fuseInd: { u: 0.125, v: 0.44 },
  busV: 0.455, earthC: { u: -0.056, v: 0.268 },
};
export const BUSH = { y: 0.36, z: 0.12 };

// ---------------------------------------------------------------------------------------------------------------
// canvas textures (Arabic is shaped by the browser)

export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Fine powder-coat "orange peel" as a tangent-space normal map from a seeded height field (CPU Sobel, once). */
function peelNormal(size = 128): THREE.CanvasTexture {
  const hgt = new Float32Array(size * size);
  let s = 12345;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < hgt.length; i++) hgt[i] = rnd();
  for (let pass = 0; pass < 2; pass++) { // blur
    const c = hgt.slice();
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let a = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) a += c[((y + dy + size) % size) * size + ((x + dx + size) % size)]!;
      hgt[y * size + x] = a / 9;
    }
  }
  const t = canvasTex(size, size, (c) => {
    const img = c.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const h = (dx: number, dy: number) => hgt[((y + dy + size) % size) * size + ((x + dx + size) % size)]!;
      const nx = (h(-1, 0) - h(1, 0)) * 3, ny = (h(0, -1) - h(0, 1)) * 3;
      const l = Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
      img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
  return t;
}

/** Brushed stainless: horizontal streaks in a roughness map. */
function brushedRough(): THREE.CanvasTexture {
  const t = canvasTex(64, 256, (c) => {
    c.fillStyle = '#6a6a6a'; c.fillRect(0, 0, 64, 256);
    let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let y = 0; y < 256; y++) { const g = 90 + rnd() * 60; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(0, y, 64, 1); }
  }, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3);
  return t;
}

const INK = '#e6e9ec';
/** Mimic diagram of one functional unit (the moving indicator bar, flag, sockets and lamps are meshes on top). */
function mimicTex(kind: FnKind, n: number): THREE.CanvasTexture {
  const S = 640; // px per metre
  const w = Math.round(PANEL.w * S), h = Math.round(PANEL.h * S);
  return canvasTex(w, h, (c) => {
    const X = (u: number) => (u + PANEL.w / 2) * S, Y = (v: number) => h - v * S;
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#30363d'); bg.addColorStop(1, '#262b31');
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#4a525b'; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12);
    // title strip
    c.fillStyle = '#16191d'; c.fillRect(14, 12, w - 28, 34);
    c.fillStyle = '#f2f3f1'; c.font = '600 21px "Tayyar Arabic", "IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const name = kind === 'ring' ? `${n} · حلقة  RING` : kind === 'fuse' ? `${n} · محوّل  FUSE` : `${n} · محوّل  CB`;
    c.fillText(name, w / 2, 30);
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 7;
    // busbar across the whole panel (it joins the neighbours)
    c.beginPath(); c.moveTo(0, Y(LAY.busV)); c.lineTo(w, Y(LAY.busV)); c.stroke();
    const p = LAY.pivot, top = p.v + LAY.bar;
    c.lineWidth = 5;
    if (kind === 'cb') { // busbar – CB – 3-position disconnector – cable
      c.beginPath(); c.moveTo(X(0), Y(LAY.busV)); c.lineTo(X(0), Y(0.44)); c.moveTo(X(0), Y(0.385)); c.lineTo(X(0), Y(top)); c.stroke();
      c.strokeRect(X(-0.025), Y(0.44), 0.05 * S, 0.055 * S);
      c.beginPath(); c.moveTo(X(-0.018), Y(0.432)); c.lineTo(X(0.018), Y(0.393)); c.moveTo(X(0.018), Y(0.432)); c.lineTo(X(-0.018), Y(0.393)); c.stroke();
    } else { c.beginPath(); c.moveTo(X(0), Y(LAY.busV)); c.lineTo(X(0), Y(top)); c.stroke(); }
    // fixed contacts: busbar side (top), earth (lower left) with the earth symbol
    c.fillStyle = INK;
    c.beginPath(); c.arc(X(0), Y(top), 7, 0, 7); c.fill();
    const ec = LAY.earthC;
    c.beginPath(); c.arc(X(ec.u), Y(ec.v), 7, 0, 7); c.fill();
    c.beginPath(); c.moveTo(X(ec.u), Y(ec.v)); c.lineTo(X(-0.14), Y(ec.v)); c.lineTo(X(-0.14), Y(0.215)); c.stroke();
    for (let k = 0; k < 3; k++) { const hw = 0.026 - k * 0.009; c.beginPath(); c.moveTo(X(-0.14 - hw), Y(0.215 - k * 0.012)); c.lineTo(X(-0.14 + hw), Y(0.215 - k * 0.012)); c.stroke(); }
    // cable side: pivot down to the cable, with the fuse for a fuse-switch
    c.beginPath(); c.moveTo(X(0), Y(p.v)); c.lineTo(X(0), Y(0.105)); c.stroke();
    if (kind === 'fuse') { c.fillStyle = '#2b3036'; c.fillRect(X(-0.016), Y(0.215), 0.032 * S, 0.075 * S); c.strokeRect(X(-0.016), Y(0.215), 0.032 * S, 0.075 * S); c.beginPath(); c.moveTo(X(0), Y(0.215)); c.lineTo(X(0), Y(0.14)); c.stroke(); }
    // cable end symbol
    c.beginPath(); c.moveTo(X(-0.02), Y(0.12)); c.lineTo(X(0), Y(0.105)); c.lineTo(X(0.02), Y(0.12)); c.stroke();
    // socket legends
    c.fillStyle = '#b9c0c7'; c.font = '600 17px "IBM Plex Sans", sans-serif'; c.textAlign = 'center';
    c.fillText('I ↔ O', X(LAY.main.u), Y(LAY.main.v + 0.042));
    c.fillText('O ↔ ⏚', X(LAY.earth.u), Y(LAY.earth.v + 0.042));
    // VPIS plate
    c.fillStyle = '#16191d'; c.fillRect(X(-0.105), Y(0.092), 0.21 * S, 0.07 * S);
    c.fillStyle = '#d5dadf'; c.font = '600 13px "IBM Plex Sans", sans-serif';
    c.fillText('VPIS', X(0), Y(0.083));
    for (let k = 0; k < 3; k++) c.fillText(`L${k + 1}`, X((k - 1) * LAY.lamps.du), Y(0.03));
    if (kind === 'fuse') { c.fillStyle = '#b9c0c7'; c.font = '600 12px "IBM Plex Sans", sans-serif'; c.fillText('FUSE', X(LAY.fuseInd.u), Y(LAY.fuseInd.v - 0.028)); }
  });
}

/** Position flag atlas: I (closed) white on red, O (open) white on green, earthed black on yellow (research/15 §2). */
function flagTex(): THREE.CanvasTexture {
  return canvasTex(192, 64, (c) => {
    const cells: [string, string, string][] = [['#c8102e', '#ffffff', 'I'], ['#008a45', '#ffffff', 'O'], ['#f5c400', '#111111', '⏚']];
    cells.forEach(([bg, fg, t], i) => {
      c.fillStyle = bg; c.fillRect(i * 64, 0, 64, 64);
      c.fillStyle = fg; c.font = '700 44px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(t, i * 64 + 32, 34);
    });
  });
}

/** Gas pressure gauge dial: green (normal) and red (low) zones, generic, no numbers. */
function gaugeTex(): THREE.CanvasTexture {
  return canvasTex(256, 256, (c) => {
    c.fillStyle = '#f4f4f0'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill();
    c.lineWidth = 22;
    const arc = (a0: number, a1: number, col: string) => { c.strokeStyle = col; c.beginPath(); c.arc(128, 128, 92, a0 - Math.PI / 2, a1 - Math.PI / 2); c.stroke(); };
    arc(-2.1, -0.4, '#d0202f'); arc(-0.4, 2.1, '#1d9a50');
    c.strokeStyle = '#333'; c.lineWidth = 3;
    for (let k = 0; k <= 10; k++) { const a = -2.1 + k * 0.42 - Math.PI / 2; c.beginPath(); c.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); c.lineTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); c.stroke(); }
    c.fillStyle = '#222'; c.font = '700 26px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.fillText('SF6', 128, 190);
    c.font = '600 22px "Tayyar Arabic", "IBM Plex Sans Arabic", sans-serif'; c.fillText('الضغط', 128, 92);
  });
}

/** Front plates: a generic nameplate (says it is a generic model) and the yellow-black interlock / danger stickers. */
function plateTex(kind: 'name' | 'warn' | 'notice' | 'tag'): THREE.CanvasTexture {
  if (kind === 'name') return canvasTex(256, 96, (c) => {
    c.fillStyle = '#e9eae6'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#555'; c.lineWidth = 3; c.strokeRect(4, 4, 248, 88);
    c.fillStyle = '#222'; c.textAlign = 'center'; c.font = '700 22px "IBM Plex Sans", sans-serif'; c.fillText('RMU  13.8 kV  SF6', 128, 36);
    c.font = '600 20px "Tayyar Arabic", "IBM Plex Sans Arabic", sans-serif'; c.fillText('نموذج تعليمي عام', 128, 70);
  });
  if (kind === 'warn') return canvasTex(128, 112, (c) => {
    c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(64, 6); c.lineTo(122, 106); c.lineTo(6, 106); c.closePath(); c.fill();
    c.strokeStyle = '#111'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(70, 34); c.lineTo(50, 70); c.lineTo(64, 70); c.lineTo(56, 96); c.lineTo(80, 58); c.lineTo(66, 58); c.lineTo(74, 34); c.closePath(); c.fill();
  });
  if (kind === 'notice') return canvasTex(256, 160, (c) => { // caution notice / barrier for adjacent live parts (rule 5)
    c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#c8102e'; c.fillRect(0, 0, 256, 56);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 34px "Tayyar Arabic", "IBM Plex Sans Arabic", sans-serif'; c.fillText('خطر', 128, 40);
    c.fillStyle = '#111'; c.font = '700 26px "Tayyar Arabic", "IBM Plex Sans Arabic", sans-serif'; c.fillText('أجزاء حيّة', 128, 94);
    c.font = '700 22px "IBM Plex Sans", sans-serif'; c.fillText('DANGER · LIVE', 128, 136);
    c.strokeStyle = '#c8102e'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 152);
  });
  return canvasTex(128, 192, (c) => { // caution tag hung with the padlock
    c.fillStyle = '#f5c400'; c.fillRect(0, 0, 128, 192); c.fillStyle = '#111'; c.fillRect(0, 150, 128, 42);
    c.beginPath(); c.arc(64, 18, 9, 0, 7); c.fillStyle = '#7a6a00'; c.fill();
    c.fillStyle = '#111'; c.textAlign = 'center'; c.font = '700 26px "Tayyar Arabic", "IBM Plex Sans Arabic", sans-serif'; c.fillText('لا تشغّل', 64, 72);
    c.font = '700 18px "IBM Plex Sans", sans-serif'; c.fillText('DO NOT', 64, 104); c.fillText('OPERATE', 64, 128);
    c.fillStyle = '#f5c400'; c.font = '700 16px "IBM Plex Sans", sans-serif'; c.fillText('⚠ ⚠ ⚠', 64, 176);
  });
}

/** Soft contact shadow under the unit (baked once into a canvas: research/X2 §2.3). */
function shadowTex(): THREE.CanvasTexture {
  return canvasTex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 20, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.45, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  });
}
/** Studio floor: a soft spot of light that fades into the background. */
function floorTex(bg: string): THREE.CanvasTexture {
  return canvasTex(512, 512, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, '#3a414b'); g.addColorStop(0.35, '#262c35'); g.addColorStop(1, bg);
    c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// materials

export type Mats = ReturnType<typeof makeMats>;
export function makeMats(tier: 'low' | 'medium' | 'high', bg: string) {
  const peel = peelNormal();
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  const paintParams: THREE.MeshPhysicalMaterialParameters = { color: 0xc7cac4, roughness: 0.5, metalness: 0.02, normalMap: peel, normalScale: new THREE.Vector2(0.12, 0.12) };
  const paint = tier === 'high' ? new THREE.MeshPhysicalMaterial({ ...paintParams, clearcoat: 0.35, clearcoatRoughness: 0.4 }) : std(paintParams);
  const mimic: Record<string, THREE.MeshStandardMaterial> = {};
  return {
    paint,
    paintDark: std({ color: 0xaeb1ab, roughness: 0.55, metalness: 0.02, normalMap: peel, normalScale: new THREE.Vector2(0.12, 0.12) }),
    frame: std({ color: 0x3a3f45, roughness: 0.6, metalness: 0.35 }),
    mech: std({ color: 0x55595e, roughness: 0.55, metalness: 0.5 }),
    tank: std({ color: 0x7f868d, roughness: 0.45, metalness: 0.85, roughnessMap: brushedRough(), envMapIntensity: 0.75 }),
    copper: std({ color: 0xd4875a, roughness: 0.3, metalness: 1 }),
    silver: std({ color: 0xdfe1e4, roughness: 0.22, metalness: 1 }),
    epoxy: std({ color: 0x9c8f78, roughness: 0.38, metalness: 0 }),
    porcelain: std({ color: 0xe8e4da, roughness: 0.2, metalness: 0 }),
    rubber: std({ color: 0x2a2d31, roughness: 0.75, metalness: 0 }),
    cable: std({ color: 0x141518, roughness: 0.5, metalness: 0 }),
    earth: std({ color: 0x3aa04a, roughness: 0.5, metalness: 0.1 }),
    yellow: std({ color: 0xe8c21a, roughness: 0.5, metalness: 0.1 }),
    black: std({ color: 0x0f1113, roughness: 0.55, metalness: 0.2 }),
    chrome: std({ color: 0xe6e8ea, roughness: 0.15, metalness: 1 }),
    brass: std({ color: 0xc9a24a, roughness: 0.3, metalness: 1 }),
    red: std({ color: 0xc8102e, roughness: 0.45, metalness: 0.1 }),
    white: std({ color: 0xf2f2ef, roughness: 0.5, metalness: 0 }),
    lampOff: std({ color: 0x3a1410, roughness: 0.3, metalness: 0 }),
    lampOn: std({ color: 0x4a0a00, emissive: 0xff5a1f, emissiveIntensity: 3.2, roughness: 0.3 }),
    fuseOk: std({ color: 0x15171a, roughness: 0.3 }),
    fuseRed: std({ color: 0x400000, emissive: 0xff2020, emissiveIntensity: 1.6, roughness: 0.3 }),
    alert: new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.95, depthTest: true }),
    flag: std({ map: flagTex(), roughness: 0.35 }),
    gauge: std({ map: gaugeTex(), roughness: 0.15, metalness: 0 }),
    name: std({ map: plateTex('name'), roughness: 0.4, metalness: 0.3 }),
    warn: std({ map: plateTex('warn'), roughness: 0.45, transparent: true, alphaTest: 0.5 }),
    notice: std({ map: plateTex('notice'), roughness: 0.6, side: THREE.DoubleSide }),
    tag: std({ map: plateTex('tag'), roughness: 0.6, side: THREE.DoubleSide }),
    shadow: new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: 0.9 }),
    floor: new THREE.MeshBasicMaterial({ map: floorTex(bg), toneMapped: false }),
    shadowCatcher: new THREE.ShadowMaterial({ opacity: 0.22 }),
    spring: std({ color: 0xdfe1e4, roughness: 0.25, metalness: 1 }),
    mimicOf(kind: FnKind, n: number) {
      const k = `${kind}${n}`;
      return (mimic[k] ??= std({ map: mimicTex(kind, n), roughness: 0.42, metalness: 0.05 }));
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// geometry helpers

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const rbox = (w: number, h: number, d: number, r = 0.012) => new RoundedBoxGeometry(w, h, d, 2, r);
const cyl = (r0: number, r1: number, h: number, s = 16) => new THREE.CylinderGeometry(r0, r1, h, s);
/** Lathe around +y from [radius, y] pairs. */
const lathe = (pts: [number, number][], s = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), s);
const M = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));

/** Collects geometries per material and merges them (non-indexed position/normal/uv). */
export class Batch {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Material, g: THREE.BufferGeometry, mat?: THREE.Matrix4) {
    let s = g.index ? g.toNonIndexed() : g.clone();
    if (s !== g) g.dispose();
    for (const k of Object.keys(s.attributes)) if (!['position', 'normal', 'uv'].includes(k)) s.deleteAttribute(k);
    if (!s.attributes.uv) s.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(s.attributes.position!.count * 2), 2));
    if (mat) s = s.applyMatrix4(mat);
    (this.parts.get(m) ?? this.parts.set(m, []).get(m)!).push(s);
  }
  flush(parent: THREE.Object3D, opts: { cast?: boolean; receive?: boolean; name?: (m: THREE.Material) => string | undefined } = {}): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const [m, gs] of this.parts) {
      if (!gs.length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(gs), m);
      mesh.castShadow = opts.cast ?? true; mesh.receiveShadow = opts.receive ?? true;
      const n = opts.name?.(m); if (n) mesh.name = n;
      parent.add(mesh); out.push(mesh);
      gs.forEach((g) => g.dispose());
    }
    this.parts.clear();
    return out;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// the unit

export interface FnParts {
  /** 3-position switch shaft: rotates about x (blades of the three phases) */
  shaft: THREE.Group;
  /** mimic indicator bar (rotates about the panel normal) */
  bar: THREE.Object3D;
  flags: THREE.Mesh[];
  cbFlags: THREE.Mesh[];
  lamps: THREE.Mesh[];
  cover: THREE.Group;
  test: THREE.Group;
  shutMain: THREE.Object3D;
  shutEarth: THREE.Object3D;
  lockMain: THREE.Object3D;
  lockEarth: THREE.Object3D;
  tag: THREE.Object3D;
  notice: THREE.Object3D;
  fuseInd: THREE.Mesh | null;
  strikers: THREE.Object3D[];
  /** red ring shown briefly when an operation on this unit is refused */
  alertMain: THREE.Object3D;
  alertEarth: THREE.Object3D;
}
/** `ex`: every object that moves in the exploded view (D-102), each with `userData.ex` = its group (src/three/rmu/explode.ts). */
export interface RmuParts { root: THREE.Group; fns: Record<FnId, FnParts>; needle: THREE.Object3D; housing: THREE.Mesh[]; inner: THREE.Mesh[]; ex: THREE.Object3D[] }

const panelAt = (fn: FnId, u: number, v: number, dz = 0) => new THREE.Vector3(FX[fn] + u, PANEL.y0 + v, FRONT + 0.004 + dz);

/** Padlock: brass body + steel shackle, hanging below a socket. */
function padlock(M_: Mats): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(rbox(0.032, 0.036, 0.014, 0.004), M_.brass); body.position.y = -0.03;
  const sh = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0028, 8, 18, Math.PI), M_.chrome); sh.position.y = -0.012;
  const hole = new THREE.Mesh(cyl(0.003, 0.003, 0.002, 8).rotateX(Math.PI / 2), M_.black); hole.position.set(0, -0.034, 0.0075);
  g.add(body, sh, hole);
  return g;
}

/**
 * Build one RMU. `tee` picks the tee-off kind; `n0` numbers its units on the mimic (1–3, 4–6 for a second RMU).
 */
export function buildRmu(M_: Mats, tee: 'fuse' | 'cb', n0 = 1): RmuParts {
  const root = new THREE.Group();
  // housing = closed solids only (the cutaway caps them by stencil counting); decor = open surfaces on the housing.
  // Static parts are merged per material within each exploded-view group (D-102): `G` is the group being built.
  // 'gauge' is the SF6 gauge: its own object in the tank's group, with the extra move RMU_GAUGE_DZ (review r1 I-2)
  let G: RmuExGroup | 'gauge' = 'shell';
  const batches = new Map<RmuExGroup | 'gauge', { h: Batch; d: Batch; i: Batch }>();
  const bat = () => { let b = batches.get(G); if (!b) { b = { h: new Batch(), d: new Batch(), i: new Batch() }; batches.set(G, b); } return b; };
  const H_ = (m: THREE.Material, g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => bat().h.add(m, g, M(x, y, z, rx, ry, rz));
  const D_ = (m: THREE.Material, g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => bat().d.add(m, g, M(x, y, z, rx, ry, rz));
  const I_ = (m: THREE.Material, g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => bat().i.add(m, g, M(x, y, z, rx, ry, rz));
  /** a moving object's group (it stays a child of the RMU root, so the scene's poses keep working) */
  const ex = <O extends THREE.Object3D>(o: O, g: RmuExGroup): O => { o.userData.ex = g; return o; };

  // ---- enclosure (housing: cut by the cutaway plane)
  H_(M_.frame, box(W, 0.08, D - 0.02), 0, 0.04, 0);
  H_(M_.frame, box(W - 0.08, 0.05, 0.012), 0, 0.045, D / 2 - 0.005); // base front lip
  for (const s of [-1, 1]) H_(M_.paint, rbox(0.022, H - 0.08, D, 0.008), s * (W / 2 - 0.011), 0.08 + (H - 0.08) / 2, 0);
  H_(M_.paint, box(W - 0.04, H - 0.08, 0.02), 0, 0.08 + (H - 0.08) / 2, -D / 2 + 0.01);
  H_(M_.paint, rbox(W + 0.02, 0.03, D + 0.02, 0.01), 0, H + 0.005, 0);
  H_(M_.paint, box(W - 0.04, 0.16, 0.02), 0, 1.32, FRONT - 0.01); // top fascia (gauge, nameplate)
  for (const x of [-0.56, 0.56]) for (const z of [-0.33, 0.33]) D_(M_.chrome, new THREE.TorusGeometry(0.022, 0.006, 8, 16, Math.PI), x * 0.92, H + 0.02, z, 0, Math.PI / 2, 0); // lifting lugs
  G = 'front';
  H_(M_.paintDark, box(W - 0.04, PANEL.h + 0.02, 0.02), 0, PANEL.y0 + PANEL.h / 2, FRONT - 0.012); // mechanism front plate
  // seams between the three units on the front
  for (const x of [-0.6 + 0.005, -0.2, 0.2, 0.6 - 0.005]) H_(M_.frame, box(0.006, PANEL.h, 0.004), x, PANEL.y0 + PANEL.h / 2, FRONT + 0.001);
  G = 'cable';
  H_(M_.paint, box(W - 0.04, 0.02, 0.28), 0, 0.655, 0.26); // shelf between mechanism and cable compartments
  for (const x of [-0.2, 0.2]) H_(M_.paint, box(0.012, 0.56, 0.28), x, 0.36, 0.26); // compartment dividers
  H_(M_.frame, box(W - 0.04, 0.012, 0.28), 0, 0.086, 0.26); // gland plate
  H_(M_.paint, box(W - 0.04, 0.22, 0.012), 0, 0.19, 0.12); // back plate below the tank
  G = 'gauge';
  // gas gauge (top centre): on the SF6 tank, seen through the fascia
  D_(M_.chrome, lathe([[0.0, -0.012], [0.056, -0.012], [0.058, -0.004], [0.054, 0.006], [0.05, 0.004]], 32), 0, 1.31, FRONT + 0.01, Math.PI / 2, 0, 0);
  D_(M_.gauge, new THREE.CircleGeometry(0.05, 40), 0, 1.31, FRONT + 0.0145);
  G = 'shell';
  // plates on the fascia
  D_(M_.name, new THREE.PlaneGeometry(0.2, 0.075), 0.4, 1.31, FRONT + 0.002);
  D_(M_.warn, new THREE.PlaneGeometry(0.07, 0.061), -0.4, 1.31, FRONT + 0.002);

  // ---- gas tank (stainless, welded): six walls (closed solids, so the cutaway can cap them)
  G = 'tank';
  const T = TANK, tw = 0.008, tx = T.x * 2, ty = T.y1 - T.y0, tz = T.z1 - T.z0, cy = (T.y0 + T.y1) / 2, cz = (T.z0 + T.z1) / 2;
  H_(M_.tank, box(tx, ty, tw), 0, cy, T.z1 - tw / 2);
  H_(M_.tank, box(tx, ty, tw), 0, cy, T.z0 + tw / 2);
  H_(M_.tank, box(tw, ty, tz), -T.x + tw / 2, cy, cz);
  H_(M_.tank, box(tw, ty, tz), T.x - tw / 2, cy, cz);
  H_(M_.tank, box(tx, tw, tz), 0, T.y1 - tw / 2, cz);
  H_(M_.tank, box(tx, tw, tz), 0, T.y0 + tw / 2, cz);
  for (const y of [0.5, 0.8, 1.1]) H_(M_.tank, box(tx - 0.04, 0.012, 0.012), 0, y, T.z1 + 0.006); // pressed stiffening ribs

  // ---- inside the tank (not cut): busbars, fixed contacts, earth bar, conductors, bushings
  const bz = [-0.24, -0.12, 0.0], by = 1.17, top = PIVOT.y + PIVOT.len;
  G = 'busbar';
  for (let k = 0; k < 3; k++) I_(M_.copper, cyl(0.012, 0.012, 1.06, 14), 0, by, bz[k]!, 0, 0, Math.PI / 2);
  const earthY = PIVOT.y + PIVOT.len * Math.sin((7 * Math.PI) / 6), earthZ = PIVOT.z + PIVOT.len * Math.cos((7 * Math.PI) / 6);
  G = 'earthing';
  I_(M_.copper, box(1.06, 0.02, 0.008), 0, earthY - 0.022, earthZ - 0.01); // internal earth bar
  for (const fn of ['r1', 't', 'r2'] as FnId[]) {
    const kind = fn === 't' ? tee : 'ring';
    for (let k = 0; k < 3; k++) {
      const x = FX[fn] + PX[k]!;
      // busbar dropper → fixed contact above the switch
      G = 'busbar';
      I_(M_.copper, box(0.016, by - 1.1, 0.016), x, (by + 1.1) / 2, bz[k]!);
      I_(M_.copper, box(0.016, 0.016, Math.abs(bz[k]! - PIVOT.z) + 0.016), x, 1.1, (bz[k]! + PIVOT.z) / 2);
      if (kind === 'cb') { // a vacuum interrupter in the line between busbar and switch (generic)
        G = 'fuse';
        I_(M_.porcelain, lathe([[0, 0], [0.026, 0], [0.028, 0.006], [0.028, 0.04], [0.026, 0.044], [0.028, 0.05], [0.028, 0.084], [0.026, 0.09], [0, 0.09]], 18), x, 0.995, PIVOT.z);
      }
      G = 'busbar';
      I_(M_.silver, box(0.026, 0.03, 0.03), x, top + 0.012, PIVOT.z); // busbar-side contact jaw
      G = 'earthing';
      I_(M_.silver, box(0.026, 0.026, 0.026), x, earthY - 0.006, earthZ - 0.006); // earthing contact
      // pivot down to the bushing
      G = 'switch';
      I_(M_.copper, cyl(0.009, 0.009, PIVOT.y - BUSH.y, 10), x, (PIVOT.y + BUSH.y) / 2, PIVOT.z);
      I_(M_.copper, cyl(0.009, 0.009, BUSH.z - PIVOT.z, 10), x, BUSH.y, (BUSH.z + PIVOT.z) / 2, Math.PI / 2);
      if (kind === 'fuse') { // fuse canister: horizontal epoxy tube from inside the tank into the compartment
        G = 'fuse';
        I_(M_.epoxy, cyl(0.027, 0.027, 0.32, 20), x, 0.56, 0.04, Math.PI / 2);
        I_(M_.white, cyl(0.02, 0.02, 0.3, 16), x, 0.56, 0.045, Math.PI / 2);
        I_(M_.rubber, cyl(0.031, 0.031, 0.03, 20), x, 0.56, 0.2, Math.PI / 2);
      }
      // outer-cone bushing on the tank front and the screened T-connector with its cable
      G = 'cable';
      I_(M_.epoxy, lathe([[0.034, 0], [0.034, 0.012], [0.026, 0.02], [0.02, 0.06], [0.016, 0.075], [0, 0.075]], 20), x, BUSH.y, BUSH.z, Math.PI / 2);
      I_(M_.rubber, lathe([[0, 0], [0.03, 0], [0.034, 0.02], [0.034, 0.13], [0.03, 0.15], [0, 0.15]], 20), x, BUSH.y, BUSH.z + 0.02, Math.PI / 2);
      I_(M_.rubber, lathe([[0.032, 0], [0.032, 0.05], [0.026, 0.07], [0.024, 0.16], [0.019, 0.17]], 20), x, BUSH.y - 0.005, BUSH.z + 0.11, Math.PI, 0, 0);
      I_(M_.rubber, cyl(0.016, 0.016, 0.012, 14), x, BUSH.y, BUSH.z + 0.175, Math.PI / 2); // capacitive test point cap
      I_(M_.cable, cyl(0.019, 0.019, 0.3, 14), x, BUSH.y - 0.175 - 0.15, BUSH.z + 0.11);
      I_(M_.earth, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x + 0.02, 0.2, BUSH.z + 0.11), new THREE.Vector3(x + 0.04, 0.16, BUSH.z + 0.16), new THREE.Vector3(x + 0.03, 0.115, 0.33)]), 8, 0.004, 6), 0, 0, 0);
    }
    // cable clamp bar
    G = 'cable';
    I_(M_.mech, box(0.34, 0.025, 0.03), FX[fn], 0.22, BUSH.z + 0.11 - 0.03);
    // operating mechanism behind the front plate: frame and two springs (the stored-energy drive)
    G = 'front';
    I_(M_.mech, box(0.3, 0.46, 0.02), FX[fn], 0.95, T.z1 + 0.03);
    for (const dx of [-0.07, 0.07]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 120; i++) { const a = i * 0.42; pts.push(new THREE.Vector3(FX[fn] + dx + Math.cos(a) * 0.022, 0.78 + i * 0.0028, T.z1 + 0.1 + Math.sin(a) * 0.022)); }
      I_(M_.spring, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.0035, 5), 0, 0, 0);
    }
    I_(M_.chrome, cyl(0.008, 0.008, 0.26, 10), FX[fn] + LAY.main.u, PANEL.y0 + LAY.main.v, T.z1 + 0.14, Math.PI / 2);
    I_(M_.chrome, cyl(0.008, 0.008, 0.26, 10), FX[fn] + LAY.earth.u, PANEL.y0 + LAY.earth.v, T.z1 + 0.14, Math.PI / 2);
  }
  G = 'cable';
  I_(M_.copper, box(1.12, 0.01, 0.04), 0, 0.105, 0.33); // main earth bar in the cable compartments
  I_(M_.earth, box(0.06, 0.012, 0.045), -0.5, 0.105, 0.33);

  const housingMeshes: THREE.Mesh[] = [], innerMeshes: THREE.Mesh[] = [];
  for (const [g, b] of batches) {
    const grp = ex(new THREE.Group(), g === 'gauge' ? 'tank' : g); grp.name = `ex-${g}`; root.add(grp);
    if (g === 'gauge') grp.userData.exDz = RMU_GAUGE_DZ;
    const hm = b.h.flush(grp);
    housingMeshes.push(...hm);
    for (const m of [...hm, ...b.d.flush(grp)]) m.userData.housing = true;
    innerMeshes.push(...b.i.flush(grp));
  }

  // ---- moving parts per unit
  const fns = {} as Record<FnId, FnParts>;
  (['r1', 't', 'r2'] as FnId[]).forEach((fn, i) => {
    const kind: FnKind = fn === 't' ? tee : 'ring';
    // mimic panel (housing: it is cut too)
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(PANEL.w, PANEL.h), M_.mimicOf(kind, n0 + i));
    panel.position.set(FX[fn], PANEL.y0 + PANEL.h / 2, FRONT + 0.0015); panel.receiveShadow = true; panel.userData.housing = true;
    root.add(panel);
    // 3-position switch: shaft with one blade per phase
    const shaft = new THREE.Group(); shaft.position.set(FX[fn], PIVOT.y, PIVOT.z);
    const sb = new Batch();
    sb.add(M_.chrome, cyl(0.011, 0.011, 0.34, 14), M(0, 0, 0, 0, 0, Math.PI / 2));
    for (let k = 0; k < 3; k++) {
      sb.add(M_.silver, box(0.012, 0.02, PIVOT.len + 0.012), M(PX[k]!, 0, PIVOT.len / 2)); // blade along +z, rotated by the shaft
      sb.add(M_.copper, cyl(0.022, 0.022, 0.03, 16), M(PX[k]!, 0, 0, 0, 0, Math.PI / 2));
    }
    sb.flush(shaft);
    root.add(ex(shaft, 'switch'));
    // indicator bar, flags, lamps on the panel
    const bar = new THREE.Group(); bar.position.copy(panelAt(fn, LAY.pivot.u, LAY.pivot.v, 0.004));
    const barMesh = new THREE.Mesh(rbox(LAY.bar + 0.012, 0.014, 0.006, 0.003), M_.white); barMesh.position.x = LAY.bar / 2 - 0.004;
    const hub = new THREE.Mesh(cyl(0.012, 0.012, 0.01, 18).rotateX(Math.PI / 2), M_.black);
    bar.add(barMesh, hub); root.add(bar);
    const flags = [0, 1, 2].map((c) => {
      const g = new THREE.PlaneGeometry(0.042, 0.042); const uv = g.attributes.uv!;
      for (let j = 0; j < uv.count; j++) uv.setX(j, (c + uv.getX(j)) / 3);
      const m = new THREE.Mesh(g, M_.flag); m.position.copy(panelAt(fn, LAY.flag.u, LAY.flag.v, 0.002)); root.add(m); return m;
    });
    const frameRing = new THREE.Mesh(rbox(0.056, 0.056, 0.006, 0.004), M_.black); frameRing.position.copy(panelAt(fn, LAY.flag.u, LAY.flag.v, -0.002)); root.add(frameRing);
    const cbFlags: THREE.Mesh[] = [];
    if (kind === 'cb') {
      for (const c of [0, 1]) { const g = new THREE.PlaneGeometry(0.03, 0.03); const uv = g.attributes.uv!; for (let j = 0; j < uv.count; j++) uv.setX(j, (c + uv.getX(j)) / 3); const m = new THREE.Mesh(g, M_.flag); m.position.copy(panelAt(fn, LAY.cbFlag.u, LAY.cbFlag.v, 0.002)); root.add(m); cbFlags.push(m); }
      for (const [du, mat] of [[0.085, M_.earth], [0.135, M_.red]] as [number, THREE.Material][]) { const b = new THREE.Mesh(cyl(0.012, 0.013, 0.012, 20).rotateX(Math.PI / 2), mat); b.position.copy(panelAt(fn, du, LAY.fuseInd.v, 0.006)); root.add(b); }
    }
    const lamps = [-1, 0, 1].map((k) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), M_.lampOff);
      m.position.copy(panelAt(fn, k * LAY.lamps.du, LAY.lamps.v, 0.002)); root.add(m);
      const bez = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0025, 6, 18), M_.chrome); bez.position.copy(m.position); root.add(bez);
      const sock = new THREE.Mesh(cyl(0.004, 0.004, 0.004, 8).rotateX(Math.PI / 2), M_.black); sock.position.copy(panelAt(fn, k * LAY.lamps.du + 0.022, LAY.lamps.v, 0.002)); root.add(sock);
      return m;
    });
    // operating-shaft sockets, their shutters, padlocks, alert rings
    const socket = (a: { u: number; v: number }) => {
      const p = panelAt(fn, a.u, a.v, 0.002);
      const ring = new THREE.Mesh(lathe([[0.022, -0.004], [0.024, 0.0], [0.024, 0.006], [0.016, 0.008], [0.012, 0.0]], 24).rotateX(Math.PI / 2), M_.chrome); ring.position.copy(p); root.add(ring);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.012, 6), M_.black); hole.position.copy(p).add(new THREE.Vector3(0, 0, 0.001)); root.add(hole);
      const hasp = new THREE.Mesh(box(0.012, 0.016, 0.01), M_.chrome); hasp.position.copy(p).add(new THREE.Vector3(0, -0.032, 0.003)); root.add(hasp);
      const shut = new THREE.Mesh(rbox(0.044, 0.044, 0.004, 0.003), M_.yellow); shut.position.copy(p).add(new THREE.Vector3(0, 0, 0.009)); shut.visible = false; root.add(shut);
      const lock = padlock(M_); lock.position.copy(p).add(new THREE.Vector3(0, -0.03, 0.012)); lock.visible = false; root.add(lock);
      const al = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 8, 32), M_.alert); al.position.copy(p).add(new THREE.Vector3(0, 0, 0.012)); al.visible = false; root.add(al);
      return { shut, lock, al };
    };
    const sm = socket(LAY.main), se = socket(LAY.earth);
    // caution tag hanging from the main padlock
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.075), M_.tag);
    tag.position.copy(panelAt(fn, LAY.main.u - 0.045, LAY.main.v - 0.085, 0.018)); tag.rotation.z = 0.12; tag.visible = false; root.add(tag);
    // caution notice for adjacent live parts (rule 5): hangs across the unit's cable cover
    const notice = new THREE.Group();
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.137), M_.notice); notice.add(np);
    const chain = new THREE.Mesh(cyl(0.002, 0.002, 0.3, 4).rotateZ(Math.PI / 2), M_.red); chain.position.y = 0.075; notice.add(chain);
    notice.position.set(FX[fn], 0.47, FRONT + 0.03); notice.visible = false; root.add(ex(notice, 'cable'));
    // fuse-blown indicator and strikers
    let fuseInd: THREE.Mesh | null = null;
    const strikers: THREE.Object3D[] = [];
    if (kind === 'fuse') {
      fuseInd = new THREE.Mesh(cyl(0.011, 0.011, 0.006, 20).rotateX(Math.PI / 2), M_.fuseOk); fuseInd.position.copy(panelAt(fn, LAY.fuseInd.u, LAY.fuseInd.v, 0.003)); root.add(fuseInd);
      for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(cyl(0.005, 0.005, 0.04, 8).rotateX(Math.PI / 2), M_.red); s.position.set(FX[fn] + PX[k]!, 0.56, 0.23); s.visible = false; root.add(ex(s, 'fuse')); strikers.push(s); }
    }
    // cable compartment cover, hinged on its left edge, with handle, warning sticker and the test access flap
    const cover = new THREE.Group(); cover.position.set(FX[fn] - 0.19, 0, FRONT + 0.006);
    const cb = new Batch();
    cb.add(M_.paint, rbox(0.378, 0.54, 0.018, 0.006), M(0.19, 0.365, 0));
    cb.add(M_.frame, box(0.3, 0.004, 0.004), M(0.19, 0.18, 0.011));
    cb.add(M_.black, rbox(0.026, 0.11, 0.02, 0.006), M(0.33, 0.37, 0.018)); // handle
    cb.add(M_.chrome, cyl(0.01, 0.01, 0.012, 14), M(0.33, 0.43, 0.012, Math.PI / 2));
    for (const y of [0.16, 0.56]) cb.add(M_.chrome, cyl(0.008, 0.008, 0.05, 10), M(0.0, y, 0.004)); // hinges
    cb.add(M_.warn, new THREE.PlaneGeometry(0.07, 0.061), M(0.19, 0.27, 0.0095));
    cb.flush(cover);
    for (const c of cover.children) c.userData.housing = true;
    const test = new THREE.Group(); test.position.set(0.19, 0.6, 0.012);
    const tb = new Batch(); tb.add(M_.paintDark, rbox(0.2, 0.05, 0.008, 0.004), M(0, -0.025, 0)); tb.add(M_.black, box(0.04, 0.006, 0.004), M(0, -0.04, 0.005)); tb.flush(test);
    for (const c of test.children) c.userData.housing = true;
    cover.add(test);
    root.add(ex(cover, 'cable'));
    fns[fn] = { shaft, bar, flags, cbFlags, lamps, cover, test, shutMain: sm.shut, shutEarth: se.shut, lockMain: sm.lock, lockEarth: se.lock, tag, notice, fuseInd, strikers, alertMain: sm.al, alertEarth: se.al };
  });

  // gas gauge needle
  const needle = new THREE.Group(); needle.position.set(0, 1.31, FRONT + 0.017);
  const nd = new THREE.Mesh(box(0.003, 0.04, 0.002), M_.black); nd.position.y = 0.018; needle.add(nd);
  const cap = new THREE.Mesh(cyl(0.005, 0.005, 0.004, 12).rotateX(Math.PI / 2), M_.black); needle.add(cap);
  root.add(ex(needle, 'tank')); needle.userData.exDz = RMU_GAUGE_DZ;
  // everything else on the unit's front (mimic panels, indicators, lamps, sockets, shutters, padlocks, tag) moves with
  // the front panel and the mechanism
  for (const c of root.children) if (!c.userData.ex) ex(c, 'front');
  for (const c of root.children) c.userData.ex0 = c.position.z;

  return { root, fns, needle, housing: housingMeshes, inner: innerMeshes, ex: [...root.children] };
}

/** Floor, contact shadow and (optionally) the cable trench between two RMUs. */
export function buildGround(M_: Mats, spans: number[], cableBetween: [THREE.Vector3, THREE.Vector3] | null): THREE.Group {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 48).rotateX(-Math.PI / 2), M_.floor); g.add(floor);
  const catcher = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40).rotateX(-Math.PI / 2), M_.shadowCatcher); catcher.position.y = 0.001; catcher.receiveShadow = true; g.add(catcher);
  for (const x of spans) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, D * 1.9).rotateX(-Math.PI / 2), M_.shadow); s.position.set(x, 0.002, 0.02); s.renderOrder = -1; g.add(s);
  }
  if (cableBetween) {
    const [a, b] = cableBetween;
    const pts = [a, new THREE.Vector3(a.x, -0.02, a.z), new THREE.Vector3((a.x + b.x) / 2, -0.06, a.z + 0.25), new THREE.Vector3(b.x, -0.02, b.z), b];
    for (let k = 0; k < 3; k++) {
      const off = new THREE.Vector3(PX[k]!, 0, 0);
      const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => p.clone().add(off))), 40, 0.019, 10), M_.cable);
      c.castShadow = true; g.add(c);
    }
    // a shallow open cable trench in the floor with a cover-slab edge
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(b.x - a.x) - 0.6, 0.42).rotateX(-Math.PI / 2), M_.frame); tr.position.set((a.x + b.x) / 2, 0.001, a.z + 0.22); tr.receiveShadow = true; g.add(tr);
  }
  return g;
}
