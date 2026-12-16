import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Batch, lit, norm, facadeBox } from './kit';
import { bollardTex, dangerPlate, rmuPanelTex } from './textures';

/**
 * Electrical equipment and vehicles, built in code to SEC dimensions and colours (research/15–17):
 * package unit substation ≈2.4 × 2.2 × 1.8 m and 3-way RMU 1.5 × 1.7 × 1.1 m in RAL 7035 light grey, bevelled
 * cabinets, door seams, louvre slats, handles and hinges, red Arabic/English danger plates, SEC position flags
 * (ON red, OFF green, EARTH yellow) and yellow RAL 1018 bollards with 183 mm black stripes (light barrier, OD 152 mm).
 * Everything static is added to a Batch (merged per material across all sites); flags and status lamps are instanced.
 */
export type EquipMats = ReturnType<typeof equipMats>;
/**
 * `look: 'day'` (the daytime 3D lessons, D-107): the same parts in light, low-metal finishes, readable in sunlight without
 * an environment map: light grey enclosures and tanks, galvanised steel, pale walls and gravel. The night city keeps
 * the default.
 */
export function equipMats(look: 'night' | 'day' = 'night') {
  const std = (o: THREE.MeshStandardMaterialParameters) => lit(new THREE.MeshStandardMaterial(o));
  const d = look === 'day';
  return {
    ral7035: std(d ? { color: 0xd8dbd4, metalness: 0.1, roughness: 0.55 } : { color: 0xb3b6af, metalness: 0.3, roughness: 0.45 }),
    seam: std(d ? { color: 0x6f736f, roughness: 0.7 } : { color: 0x3c3e3c, metalness: 0.3, roughness: 0.7 }),
    dark: std({ color: d ? 0x3a3d41 : 0x141516, roughness: 0.8 }),
    chrome: std(d ? { color: 0xe4e6e8, metalness: 0.3, roughness: 0.3 } : { color: 0xd8dadc, metalness: 0.9, roughness: 0.25 }),
    concrete: std({ color: d ? 0xd2cbbd : 0x8f8a80, roughness: 0.95 }),
    plate: std({ map: dangerPlate(), roughness: 0.5 }),
    panelL: std({ map: rmuPanelTex('L'), metalness: d ? 0.1 : 0.3, roughness: 0.45 }),
    panelT: std({ map: rmuPanelTex('T'), metalness: d ? 0.1 : 0.3, roughness: 0.45 }),
    bollard: std({ map: bollardTex(), roughness: 0.45, metalness: d ? 0 : 0.2 }),
    steel: std(d ? { color: 0xc0c6cc, metalness: 0.25, roughness: 0.5 } : { color: 0x7d838a, metalness: 0.7, roughness: 0.45 }),
    tank: std(d ? { color: 0xb9c0c3, metalness: 0.15, roughness: 0.55 } : { color: 0x7a827d, metalness: 0.45, roughness: 0.5 }),
    porcelain: std({ color: d ? 0x8a5038 : 0x6b3f2a, roughness: 0.25 }),
    wall: std({ color: d ? 0xeadfc8 : 0xcdbfa2, roughness: 0.9 }),
    gravel: std({ color: d ? 0xb9ae9c : 0x5f5a53, roughness: 1 }),
    glow: new THREE.MeshBasicMaterial({ color: 0xf2f6ff }),
  };
}

const rbox = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, r);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const at = (base: THREE.Matrix4, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) =>
  base.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));

/** Unit substation + RMU on a plinth with bollards. Returns world matrices of the 3 flags (L,T,R) and the status lamp. */
export function rmuKiosk(b: Batch, M: EquipMats, base: THREE.Matrix4): { flags: THREE.Matrix4[]; lamp: THREE.Matrix4 } {
  const A = (m: THREE.Material, g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => b.add(m, g, at(base, x, y, z, rx, ry, rz));
  A(M.concrete, rbox(5.4, 0.3, 2.8, 0.05), 0, 0.15, 0);
  // ---- unit substation (transformer + LV board), x = -1.15
  const sx = -1.15, sy = 0.3;
  A(M.seam, box(2.36, 0.12, 1.76), sx, sy + 0.06, 0);
  A(M.ral7035, rbox(2.4, 2.1, 1.8, 0.035), sx, sy + 0.12 + 1.05, 0);
  A(M.ral7035, rbox(2.62, 0.07, 2.02, 0.02), sx, sy + 2.25, 0);
  A(M.ral7035, rbox(2.5, 0.1, 1.9, 0.04), sx, sy + 2.31, 0, 0, 0, 0);
  for (const side of [1, -1]) {
    const z = side * 0.9, ry = side > 0 ? 0 : Math.PI;
    for (const dx of [-0.58, 0.58]) {
      const dxs = dx * side;
      A(M.ral7035, rbox(1.1, 1.95, 0.03, 0.01), sx + dxs, sy + 1.17, z + side * 0.012, 0, ry);
      // louvres: dark backing + inclined slats (upper and lower)
      for (const ly of [0.55, 1.62]) {
        A(M.dark, box(0.8, 0.5, 0.01), sx + dxs, sy + ly, z + side * 0.03, 0, ry);
        for (let k = 0; k < 7; k++) A(M.ral7035, box(0.8, 0.075, 0.012), sx + dxs, sy + ly - 0.21 + k * 0.07, z + side * 0.045, side * -0.6, ry);
      }
      // handle (base plate + lever) and two hinges on the outer edge
      const hx = sx + dxs - Math.sign(dxs) * 0.44;
      A(M.dark, box(0.05, 0.2, 0.02), hx, sy + 1.1, z + side * 0.035, 0, ry);
      A(M.chrome, box(0.025, 0.16, 0.03), hx, sy + 1.1, z + side * 0.055, 0, ry);
      for (const hy of [0.4, 1.9]) A(M.chrome, new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), sx + dxs + Math.sign(dxs) * 0.55, sy + hy, z + side * 0.02);
      A(M.plate, new THREE.PlaneGeometry(0.26, 0.32), sx + dxs, sy + 1.1, z + side * 0.031, 0, ry);
    }
    A(M.seam, box(0.012, 1.95, 0.02), sx, sy + 1.17, z + side * 0.02, 0, ry); // centre seam
  }
  for (const side of [1, -1]) { A(M.dark, box(0.01, 0.5, 1.0), sx + side * 1.205, sy + 1.6, 0); for (let k = 0; k < 7; k++) A(M.ral7035, box(0.012, 0.075, 1.0), sx + side * 1.22, sy + 1.39 + k * 0.07, 0, 0, 0, side * 0.6); }
  // ---- RMU: 3 functional units L – T – R, x = 1.4
  const rx = 1.45, rz = 0.1, front = rz + 0.55;
  A(M.seam, box(1.46, 0.1, 1.06), rx, sy + 0.05, rz);
  A(M.ral7035, rbox(1.5, 1.6, 1.1, 0.03), rx, sy + 0.1 + 0.8, rz);
  A(M.ral7035, rbox(1.62, 0.06, 1.22, 0.02), rx, sy + 1.73, rz);
  const flags: THREE.Matrix4[] = [];
  for (let k = 0; k < 3; k++) {
    const x = rx - 0.5 + k * 0.5;
    A(k === 1 ? M.panelT : M.panelL, new THREE.PlaneGeometry(0.46, 0.92), x, sy + 1.2, front + 0.012);
    A(M.ral7035, rbox(0.46, 0.5, 0.03, 0.008), x, sy + 0.42, front + 0.012); // cable compartment door
    A(M.seam, box(0.47, 0.012, 0.02), x, sy + 0.7, front + 0.01);
    A(M.chrome, box(0.03, 0.1, 0.04), x + 0.17, sy + 0.45, front + 0.04);  // padlock hasp
    A(M.dark, new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10).rotateX(Math.PI / 2), x - 0.08, sy + 1.07, front + 0.03); // operating socket
    A(M.dark, new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10).rotateX(Math.PI / 2), x + 0.08, sy + 1.07, front + 0.03);
    flags.push(at(base, x - 0.083, sy + 1.2 + 0.305, front + 0.022));
  }
  for (let k = 0; k <= 3; k++) A(M.seam, box(0.012, 1.45, 0.02), rx - 0.75 + k * 0.5, sy + 0.85, front + 0.008);
  A(M.plate, new THREE.PlaneGeometry(0.22, 0.27), rx + 0.62, sy + 1.45, front + 0.02);
  const lamp = at(base, rx + 0.62, sy + 1.82, front - 0.05);
  // ---- bollards (light barrier) around the footprint, ~0.3 m off the equipment, ~1.45 m centres
  const bg = mergeGeometries([norm(new THREE.CylinderGeometry(0.076, 0.076, 1.0, 14, 1, true).translate(0, 0.5, 0)), norm(new THREE.SphereGeometry(0.076, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.0, 0))]);
  for (let x = -2.9; x <= 2.91; x += 1.45) A(M.bollard, bg, x, 0, 1.75);
  for (const x of [-2.9, 2.9]) for (const z of [0.35, -1.1]) A(M.bollard, bg, x, 0, z);
  return { flags, lamp };
}

/** 132/13.8 kV grid station compound: wall with lights, control building, two power transformers, gantry, floods. */
export function gridStation(b: Batch, M: EquipMats, facade: THREE.Material, base: THREE.Matrix4, lights: { x: number; z: number; r: number; k: number; col: number; g: number }[]) {
  const A = (m: THREE.Material, g: THREE.BufferGeometry, x: number, y: number, z: number, ry = 0, rz = 0) => b.add(m, g, at(base, x, y, z, 0, ry, rz));
  const W = 64, D = 46;
  A(M.gravel, box(W, 0.1, D), 0, 0.05, 0);
  for (const [x, z, w, d] of [[0, -D / 2, W, 0.4], [-W / 2, 0, 0.4, D], [W / 2, 0, 0.4, D], [-W / 4 - 4, D / 2, W / 2 - 8, 0.4], [W / 4 + 4, D / 2, W / 2 - 8, 0.4]] as [number, number, number, number][]) {
    A(M.wall, box(w, 3, d), x, 1.5, z); A(M.wall, box(w + 0.3, 0.15, d + 0.3), x, 3.07, z);
  }
  A(M.steel, box(8, 2.6, 0.08), 0, 1.4, D / 2); // sliding gate
  for (let x = -W / 2 + 6; x < W / 2; x += 12) for (const z of [-D / 2 - 0.25, D / 2 + 0.25]) { A(M.glow, box(0.3, 0.15, 0.12), x, 2.85, z); lights.push({ ...wpt(base, x, z + Math.sign(z) * 4), r: 9, k: 0.35, col: 3, g: 0 }); }
  // control / 13.8 kV switchgear building (lit windows through the facade shader, group 0 = always supplied)
  const g = facadeBox(26, 6.8, 11, 0, 0, 0, 4, [3, 2], new THREE.Color(0xb9ab8f), 0);
  b.add(facade, g, at(base, -12, 0, -13));
  A(M.wall, box(26.4, 0.4, 11.4), -12, 6.9, -13);
  // power transformers: tank, radiator banks, conservator, bushings with sheds; fire wall between them
  for (const tz of [-4, 12]) {
    const tx = 14;
    A(M.concrete, box(8, 0.4, 6), tx, 0.2, tz);
    A(M.tank, rbox(5.4, 3.6, 3.2, 0.08), tx, 2.2, tz);
    A(M.tank, box(5.8, 0.25, 3.6), tx, 4.1, tz);
    A(M.tank, new THREE.CylinderGeometry(0.55, 0.55, 3.6, 16).rotateZ(Math.PI / 2), tx, 5.0, tz - 1.0);
    for (const side of [1, -1]) for (let f = 0; f < 12; f++) A(M.tank, box(0.05, 2.8, 1.1), tx - 2.4 + f * 0.43, 2.1, tz + side * 2.25);
    for (const side of [1, -1]) A(M.tank, box(5, 0.12, 0.12), tx, 3.55, tz + side * 1.75);
    for (let k = 0; k < 3; k++) for (let s = 0; s < 6; s++) A(M.porcelain, new THREE.CylinderGeometry(s % 2 ? 0.14 : 0.22, s % 2 ? 0.14 : 0.22, 0.2, 12), tx - 1.6 + k * 1.6, 4.4 + s * 0.22, tz + 0.5);
    for (let k = 0; k < 4; k++) for (let s = 0; s < 3; s++) A(M.porcelain, new THREE.CylinderGeometry(s % 2 ? 0.08 : 0.13, s % 2 ? 0.08 : 0.13, 0.14, 10), tx - 1.8 + k * 1.2, 4.35 + s * 0.15, tz - 0.6);
  }
  A(M.concrete, box(0.4, 6, 9), 14, 3, 4);
  // gantry: two steel portals with cross-beam, insulator strings and conductors to the transformers
  for (const gx of [4, 24]) for (const gz of [-14, 20]) A(M.steel, box(0.45, 12, 0.45), gx, 6, gz);
  for (const gz of [-14, 20]) { A(M.steel, box(20.5, 0.6, 0.5), 14, 11.8, gz); for (let k = 0; k < 3; k++) for (let s = 0; s < 5; s++) A(M.porcelain, new THREE.CylinderGeometry(0.16, 0.16, 0.12, 10), 11 + k * 3, 11.2 - s * 0.18, gz); }
  for (let k = 0; k < 3; k++) A(M.steel, new THREE.CylinderGeometry(0.03, 0.03, 34, 6).rotateX(Math.PI / 2), 11 + k * 3, 10.3, 3);
  // flood lights on poles
  for (const [x, z] of [[-28, 20], [28, 20], [28, -20], [-28, -20]] as [number, number][]) {
    A(M.steel, new THREE.CylinderGeometry(0.12, 0.2, 12, 8), x, 6, z);
    A(M.dark, box(1, 0.45, 0.4), x, 12, z); A(M.glow, box(0.85, 0.05, 0.3), x, 11.76, z);
    lights.push({ ...wpt(base, x * 0.7, z * 0.7), r: 30, k: 0.55, col: 3, g: 0 });
  }
}
function wpt(base: THREE.Matrix4, x: number, z: number) { const v = new THREE.Vector3(x, 0, z).applyMatrix4(base); return { x: v.x, z: v.z }; }

/** Utility crew truck (white, no logo or name), amber LED beacon bar named 'beacon'. Front is +z. */
export function utilityTruck(): THREE.Group {
  const g = new THREE.Group();
  const white = lit(new THREE.MeshStandardMaterial({ color: 0xeef0f3, metalness: 0.35, roughness: 0.3 }));
  const glass = lit(new THREE.MeshStandardMaterial({ color: 0x0c1118, metalness: 0.8, roughness: 0.08 }));
  const dark = lit(new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.85 }));
  const alu = lit(new THREE.MeshStandardMaterial({ color: 0xb9bdc2, metalness: 0.85, roughness: 0.3 }));
  const b = new Batch();
  const A = (m: THREE.Material, geo: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0) => b.add(m, geo, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(1, 1, 1)));
  A(dark, box(1.9, 0.25, 6.4), 0, 0.75, 0); // chassis
  A(white, rbox(2.3, 1.55, 1.9, 0.12), 0, 1.75, 2.15); // cab
  A(white, rbox(2.25, 0.5, 0.6, 0.1), 0, 1.15, 3.15); // nose
  A(glass, box(2.0, 0.75, 0.04), 0, 2.05, 3.08, -0.18); // windscreen
  for (const s of [1, -1]) { A(glass, box(0.04, 0.6, 1.0), s * 1.155, 2.05, 2.3); A(dark, box(0.08, 0.3, 0.15), s * 1.3, 2.0, 3.0); }
  A(dark, box(2.3, 0.3, 0.12), 0, 0.85, 3.45); // bumper
  A(dark, box(1.4, 0.35, 0.03), 0, 1.25, 3.46); // grille
  A(white, rbox(2.4, 1.95, 4.1, 0.06), 0, 1.95, -1.25); // utility body
  for (const s of [1, -1]) {
    for (const z of [-2.55, -1.25, 0.05]) { A(dark, box(0.01, 1.6, 0.02), s * 1.205, 1.95, z + 0.64); A(alu, box(0.03, 0.05, 0.25), s * 1.215, 1.7, z); }
    A(dark, box(0.02, 0.06, 4.0), s * 1.205, 1.0, -1.25);
    A(alu, box(0.06, 0.06, 4.0), s * 0.95, 3.1, -1.25); // ladder rack rails
  }
  for (let k = 0; k < 6; k++) A(alu, box(1.9, 0.04, 0.05), 0, 3.12, -3.0 + k * 0.7);
  for (const z of [-2.9, 0.4]) for (const x of [0.95, -0.95]) A(alu, box(0.06, 0.2, 0.06), x, 3.0, z);
  for (const [x, z] of [[-1.0, 2.2], [1.0, 2.2], [-1.0, -2.0], [1.0, -2.0]] as [number, number][]) {
    A(dark, new THREE.CylinderGeometry(0.48, 0.48, 0.34, 18).rotateZ(Math.PI / 2), x, 0.48, z);
    A(alu, new THREE.CylinderGeometry(0.26, 0.26, 0.36, 12).rotateZ(Math.PI / 2), x, 0.48, z);
  }
  b.flush(g, { cast: true, receive: true });
  const beacon = new THREE.Mesh(box(1.3, 0.14, 0.32), new THREE.MeshStandardMaterial({ color: 0x331a00, emissive: 0xffa000, emissiveIntensity: 6 }));
  beacon.position.set(0, 2.6, 2.4); beacon.name = 'beacon'; g.add(beacon);
  const lights = new THREE.Mesh(mergeGeometries([norm(box(0.4, 0.16, 0.04).translate(-0.85, 1.25, 3.47)), norm(box(0.4, 0.16, 0.04).translate(0.85, 1.25, 3.47))]), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xfff6e0, emissiveIntensity: 4 }));
  const tails = new THREE.Mesh(mergeGeometries([norm(box(0.2, 0.3, 0.04).translate(-1.05, 1.3, -3.32)), norm(box(0.2, 0.3, 0.04).translate(1.05, 1.3, -3.32))]), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff2020, emissiveIntensity: 3 }));
  g.add(lights, tails);
  return g;
}

/**
 * Car body with vertex colours: paint = white (tinted by the instance colour), glass and tyres dark. Length along z,
 * front +z. Two shapes: a saloon and a large SUV (very common in Riyadh).
 */
export function carGeometry(kind: 'saloon' | 'suv'): THREE.BufferGeometry {
  const L = kind === 'suv' ? 4.9 : 4.7, W = kind === 'suv' ? 1.95 : 1.8;
  const prof: [number, number][] = kind === 'suv'
    ? [[-2.45, 0.42], [-2.45, 1.05], [2.3, 1.05], [2.45, 0.95], [2.45, 0.42]]
    : [[-2.35, 0.38], [-2.35, 0.86], [-2.0, 0.95], [1.4, 0.92], [2.3, 0.82], [2.35, 0.55], [2.3, 0.38]];
  const shape = new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y)));
  const lower = new THREE.ExtrudeGeometry(shape, { depth: W - 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
  lower.translate(0, 0, -(W - 0.12) / 2);
  const gh: [number, number][] = kind === 'suv'
    ? [[-2.4, 1.04], [-2.3, 1.82], [1.0, 1.85], [1.55, 1.06]]
    : [[-1.95, 0.94], [-1.3, 1.38], [0.25, 1.4], [1.1, 0.95]];
  const glass = new THREE.ExtrudeGeometry(new THREE.Shape(gh.map(([x, y]) => new THREE.Vector2(x, y))), { depth: W - 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 });
  glass.translate(0, 0, -(W - 0.3) / 2);
  const roofY = kind === 'suv' ? 1.86 : 1.41, roofX0 = kind === 'suv' ? -2.25 : -1.25, roofX1 = kind === 'suv' ? 0.95 : 0.2;
  const roof = new THREE.BoxGeometry(roofX1 - roofX0, 0.05, W - 0.28); roof.translate((roofX0 + roofX1) / 2, roofY, 0);
  const parts: THREE.BufferGeometry[] = [norm(lower), norm(glass, { color: 0x0a0d12 }), norm(roof)];
  for (const x of [-L * 0.33, L * 0.3]) for (const z of [-W / 2 + 0.12, W / 2 - 0.12]) parts.push(norm(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14).rotateX(Math.PI / 2).translate(x, 0.34, z), { color: 0x0b0b0b }));
  const g = mergeGeometries(parts); g.rotateY(-Math.PI / 2); // length along +z, front +z
  for (const k of ['aGroup', 'aBay']) g.deleteAttribute(k);
  return g;
}
