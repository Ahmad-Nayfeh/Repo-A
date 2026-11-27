import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Rng } from '../engine/rng';
import { Batch, boxUV, facadeBox, glowing, lit, norm, M4 } from './kit';
import { crenelTex, haloTex, kerbTex, leafTex, pavingTex, poolSprite, signAtlas, SHOPS, trunkTex, uplightTex } from './textures';
import { carGeometry } from './equipment';

/**
 * The neighbourhood: streets (asphalt, lane markings, painted kerbs, interlock pavements, medians with palms on main
 * streets), Riyadh villas (boundary walls with gates and lit pillars, set-back volumes, roof rooms, Najdi stepped
 * parapets, up-lit facades) and apartment blocks (balconies, ground-floor shops with lit Arabic signs), mosques,
 * parks, street lamps. Lamps do not use real lights: every light source is also drawn into one street-light map
 * (`LightMap`) that the patched materials sample, so pools fall on roads, pavements AND nearby facades.
 */
export const GRID = 50, ROAD = 12, SIDEWALK = 2.5;
export interface LightSrc { x: number; z: number; r: number; k: number; col: number; g: number; ax?: 'x' | 'z' }
export const LIGHT_COLS = ['#e4ecff', '#ffa548', '#ffcf8e', '#f2f5ff'];

export interface WorldIn {
  rng: Rng; quality: 'high' | 'low';
  x0: number; x1: number; z0: number; z1: number;
  /** group index of the feeder that supplies a point (0 = the rest of the city, always supplied) */
  groupAt: (x: number, z: number) => number;
  /** block quadrants kept free for equipment: key `${cx},${cz}` → quadrant signs */
  reserved: Map<string, [number, number]>;
  /** block centres to skip entirely (grid-station compounds) */
  skip: (cx: number, cz: number) => boolean;
  /** street lines that carry cables (no median there) */
  cableX: Set<number>; cableZ: Set<number>;
  facade: THREE.MeshStandardMaterial;
  tex: (name: string, srgb?: boolean) => THREE.Texture;
}
export interface WorldOut { lights: LightSrc[]; cones: THREE.InstancedMesh | null; parked: { m: THREE.Matrix4; c: THREE.Color; suv: boolean }[] }

export function buildWorld(scene: THREE.Scene, P: WorldIn): WorldOut {
  const { rng, x0, x1, z0, z1 } = P;
  const lights: LightSrc[] = [];
  const B = new Batch();          // shadow casters
  const F = new Batch();          // flat ground layers (receive only)
  const G = new Batch();          // glowing, unlit (group-scaled vertex colours)
  const std = (o: THREE.MeshStandardMaterialParameters) => lit(new THREE.MeshStandardMaterial(o));
  const asphalt = std({ map: P.tex('asphalt_col', true), normalMap: P.tex('asphalt_nrm'), roughnessMap: P.tex('asphalt_rgh'), color: 0x8a8c90, roughness: 0.92 });
  for (const t of [asphalt.map!, asphalt.normalMap!, asphalt.roughnessMap!]) t.repeat.set(1, 1);
  const paving = std({ map: pavingTex(), color: 0x8f8a82, roughness: 0.85 });
  const kerb = std({ map: kerbTex(), roughness: 0.7 });
  const marking = std({ color: 0xd8d8d0, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const yellowLine = std({ color: 0xd9a520, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const sandM = std({ map: P.tex('sand_col', true), color: 0x8a7656, roughness: 1 });
  const grass = std({ color: 0x1c2a17, roughness: 1 });
  const crenel = std({ map: crenelTex(), alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true, roughness: 0.9 });
  const steel = std({ color: 0x2b2620, metalness: 0.6, roughness: 0.45 });
  const domeM = std({ color: 0x6f8b86, metalness: 0.5, roughness: 0.35 });
  const glowM = glowing(new THREE.MeshBasicMaterial({ vertexColors: true }));
  const upM = glowing(new THREE.MeshBasicMaterial({ map: uplightTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 }));
  const atlas = signAtlas();
  const signM = glowing(new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true }));

  // ---------------- ground, roads, markings ----------------
  const W = x1 - x0, D = z1 - z0, cx0 = (x0 + x1) / 2, cz0 = (z0 + z1) / 2;
  const road = new THREE.PlaneGeometry(W + ROAD, D + ROAD); road.rotateX(-Math.PI / 2); road.translate(cx0, 0, cz0);
  { const uv = road.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (W + ROAD) / 9, uv.getY(i) * (D + ROAD) / 9); }
  F.add(asphalt, road);
  const sand = new THREE.PlaneGeometry(W + 3000, D + 3000); sand.rotateX(-Math.PI / 2); sand.translate(cx0, -0.06, cz0);
  { const uv = sand.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 300, uv.getY(i) * 300); }
  F.add(sandM, sand);
  const mainX = new Set<number>(), mainZ = new Set<number>();
  for (let z = z0, k = 0; z <= z1; z += GRID, k++) if (k % 4 === 2 && !P.cableX.has(z)) mainX.add(z);
  for (let x = x0, k = 0; x <= x1; x += GRID, k++) if (k % 4 === 1 && !P.cableZ.has(x)) mainZ.add(x);
  const flat = (w: number, d: number, x: number, y: number, z: number) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(x, y, z); return g; };
  const seg = GRID - ROAD;
  const palms: THREE.Matrix4[] = [];
  const lampAt: { x: number; z: number; ry: number; g: number; col: number; double?: boolean }[] = [];
  // street segments between junctions
  for (const axis of ['x', 'z'] as const) {
    const lines = axis === 'x' ? range(z0, z1) : range(x0, x1), along = axis === 'x' ? range(x0, x1 - GRID) : range(z0, z1 - GRID);
    for (const L of lines) for (const a of along) {
      const mid = a + GRID / 2; const main = axis === 'x' ? mainX.has(L) : mainZ.has(L);
      const px = axis === 'x' ? mid : L, pz = axis === 'x' ? L : mid;
      const put = (g: THREE.BufferGeometry, m: THREE.Material) => { if (axis === 'z') g.rotateY(Math.PI / 2).translate(0, 0, 0); g.translate(px, 0, pz); F.add(m, g); };
      if (main) {
        // raised median with painted kerb, palms and double-arm lamps
        const med = boxUV(seg - 4, 0.25, 2.0, 2); med.translate(0, 0.125, 0); if (axis === 'z') med.rotateY(Math.PI / 2); med.translate(px, 0, pz); B.add(kerb, med);
        const top = flat(seg - 4.3, 1.7, 0, 0.26, 0); put(top, grass);
        for (let t = -14; t <= 14; t += 7) palms.push(axis === 'x' ? M4(mid + t, 0.25, L) : M4(L, 0.25, mid + t));
        for (const t of [-9, 9]) lampAt.push({ x: axis === 'x' ? mid + t : L, z: axis === 'x' ? L : mid + t, ry: axis === 'x' ? Math.PI / 2 : 0, g: P.groupAt(px, pz), col: 0, double: true });
        for (const s of [-1.35, 1.35]) put(flat(seg - 2, 0.15, 0, 0.012, s), yellowLine);
        for (const s of [-1, 1]) for (let k = 0; k < 6; k++) put(flat(0.5, 2.6, (s * (seg / 2 - 1.5)), 0.012, -4.4 + k * 1.75 + (k > 2 ? 0.6 : 0)), marking); // zebra crossings
      } else {
        for (let t = -seg / 2 + 2; t < seg / 2 - 2; t += 6) put(flat(3, 0.14, t + 1.5, 0.012, 0), marking);
      }
      for (const s of [-1, 1]) put(flat(seg, 0.12, 0, 0.012, s * (ROAD / 2 - 0.5)), marking); // edge lines
      put(flat(0.4, ROAD / 2 - 0.5, -seg / 2 + 0.6, 0.012, ROAD / 4), marking); // stop line
    }
  }

  // ---------------- blocks: pavements, kerbs, plots ----------------
  const tanks: THREE.Matrix4[] = [], acs: THREE.Matrix4[] = [];
  const parked: WorldOut['parked'] = [];
  const carCols = [0xf2f2f2, 0xf2f2f2, 0xd9dcdf, 0x1d1f24, 0x7d838c, 0x8a1f1f, 0x203a6b, 0xb8a37c, 0x3b3f44];
  const tints = [0xeadfc8, 0xdcc9a6, 0xf1ebe0, 0xcfb894, 0xe5d3b0, 0xd9cdb9, 0xc9b08a];
  for (let bz = z0; bz < z1; bz += GRID) for (let bx = x0; bx < x1; bx += GRID) {
    const cx = bx + GRID / 2, cz = bz + GRID / 2;
    if (P.skip(cx, cz)) continue;
    const g = P.groupAt(cx, cz);
    const slab = boxUV(seg, 0.18, seg, 2); slab.translate(cx, 0.09, cz); F.add(paving, slab);
    for (const [kx, kz, kw, kd] of [[cx, cz - seg / 2 + 0.15, seg, 0.3], [cx, cz + seg / 2 - 0.15, seg, 0.3], [cx - seg / 2 + 0.15, cz, 0.3, seg], [cx + seg / 2 - 0.15, cz, 0.3, seg]] as [number, number, number, number][]) {
      const k = boxUV(kw, 0.22, kd, 2); k.translate(kx, 0.11, kz); F.add(kerb, k);
    }
    // lamps on the block's -z and -x street edges (one side of each street; the opposite block lights the other)
    for (const t of [-11, 11]) {
      lampAt.push({ x: cx + t, z: cz - seg / 2 + 0.7, ry: Math.PI / 2, g, col: rng.next() < 0.12 ? 1 : 0 });
      lampAt.push({ x: cx - seg / 2 + 0.7, z: cz + t, ry: Math.PI, g, col: rng.next() < 0.12 ? 1 : 0 });
    }
    // parked cars along the kerbs
    for (let k = 0; k < 6; k++) if (rng.next() < 0.45) {
      const along = -15 + k * 6 + rng.next(); const side = rng.int(0, 3);
      const off = seg / 2 + 1.3;
      const [px, pz, ry] = side === 0 ? [cx + along, cz - off, Math.PI / 2] : side === 1 ? [cx + along, cz + off, -Math.PI / 2] : side === 2 ? [cx - off, cz + along, 0] : [cx + off, cz + along, Math.PI];
      parked.push({ m: M4(px, 0, pz, ry + (rng.next() < 0.5 ? Math.PI : 0)), c: new THREE.Color(carCols[rng.int(0, carCols.length - 1)]!), suv: rng.next() < 0.45 });
    }
    const roll = rng.next();
    const res = P.reserved.get(`${cx},${cz}`);
    const H = seg / 2 - SIDEWALK; // half buildable
    if (!res && roll < 0.04) { mosque(cx, cz, g); continue; }
    if (!res && roll < 0.09) { F.add(grass, flat(2 * H, 2 * H, cx, 0.19, cz)); for (let k = 0; k < 12; k++) palms.push(M4(cx + (rng.next() - 0.5) * 28, 0.19, cz + (rng.next() - 0.5) * 28, rng.next() * 6)); lights.push({ x: cx, z: cz, r: 16, k: 0.35, col: 2, g }); continue; }
    if (!res && roll < 0.13) { F.add(sandM, flat(2 * H, 2 * H, cx, 0.19, cz)); continue; }
    type Plot = { x0: number; x1: number; z0: number; z1: number };
    const q = (sx: number, sz: number, fx = 1, fz = 1): Plot => ({ x0: sx < 0 ? cx - H : cx + H - (fx * H), x1: sx < 0 ? cx - H + fx * H : cx + H, z0: sz < 0 ? cz - H : cz + H - fz * H, z1: sz < 0 ? cz - H + fz * H : cz + H });
    const apt = roll < 0.36, pick = rng.next();
    let plots: { p: Plot; apt: boolean }[];
    if (apt) plots = pick < 0.5 ? [{ p: { x0: cx - H, x1: cx + H, z0: cz - H, z1: cz }, apt: true }, { p: { x0: cx - H, x1: cx + H, z0: cz, z1: cz + H }, apt: true }]
      : [{ p: { x0: cx - H, x1: cx + H, z0: cz - H, z1: cz }, apt: true }, { p: q(-1, 1), apt: false }, { p: q(1, 1), apt: false }];
    else if (pick < 0.3) plots = [{ p: { x0: cx - H, x1: cx - H / 3, z0: cz - H, z1: cz }, apt: false }, { p: { x0: cx - H / 3, x1: cx + H / 3, z0: cz - H, z1: cz }, apt: false }, { p: { x0: cx + H / 3, x1: cx + H, z0: cz - H, z1: cz }, apt: false }, { p: q(-1, 1), apt: false }, { p: q(1, 1), apt: false }];
    else plots = [{ p: q(-1, -1), apt: false }, { p: q(1, -1), apt: false }, { p: q(-1, 1), apt: false }, { p: q(1, 1), apt: false }];
    for (const { p, apt: isApt } of plots) {
      const pcx = (p.x0 + p.x1) / 2, pcz = (p.z0 + p.z1) / 2;
      if (res && Math.sign(pcx - cx) === res[0] && Math.sign(pcz - cz) === res[1]) { F.add(paving, flat(p.x1 - p.x0, p.z1 - p.z0, pcx, 0.185, pcz)); continue; }
      if (res && isApt && (pcz - cz) * res[1] >= 0 && Math.abs(pcx - cx) < 1) { F.add(paving, flat(p.x1 - p.x0, p.z1 - p.z0, pcx, 0.185, pcz)); continue; }
      const tint = new THREE.Color(tints[rng.int(0, tints.length - 1)]!);
      if (isApt) apartment(p, tint, g, Math.sign(pcz - cz) || 1); else villa(p, tint, g, Math.sign(pcz - cz) || 1);
    }
  }

  // ---------------- builders ----------------
  function parapet(x: number, z: number, w: number, d: number, y: number, tint: THREE.Color, h = 1.15) {
    for (const [px, pz, len, ry] of [[x, z - d / 2, w, 0], [x, z + d / 2, w, 0], [x - w / 2, z, d, Math.PI / 2], [x + w / 2, z, d, Math.PI / 2]] as [number, number, number, number][]) {
      const g = new THREE.PlaneGeometry(len, h); const uv = g.attributes.uv!; const n = Math.max(1, Math.round(len / 1.3));
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * n);
      g.rotateY(ry); g.translate(px, y + h / 2, pz); B.add(crenel, g, undefined, { color: tint });
    }
  }
  function vol(w: number, h: number, d: number, x: number, y0: number, z: number, tint: THREE.Color, g: number, bw: number, noWin = false) {
    B.add(P.facade, facadeBox(w, h, d, x, y0, z, bw, [rng.int(0, 7), rng.int(0, 7)], tint, g, { noWin }));
  }
  function rooftop(x: number, z: number, w: number, d: number, y: number, n: number) {
    for (let k = 0; k < n; k++) tanks.push(M4(x + (rng.next() - 0.5) * w * 0.6, y, z + (rng.next() - 0.5) * d * 0.6));
    for (let k = 0; k < n * 2; k++) acs.push(M4(x + (rng.next() - 0.5) * w * 0.8, y, z + (rng.next() - 0.5) * d * 0.8, rng.int(0, 3) * Math.PI / 2));
  }
  function villa(p: { x0: number; x1: number; z0: number; z1: number }, tint: THREE.Color, g: number, gz: number) {
    const w = p.x1 - p.x0, d = p.z1 - p.z0, x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2, y0 = 0.18;
    const wallT = tint.clone().multiplyScalar(0.92), wallH = 2.5 + rng.next() * 0.6;
    // gate on the street-facing side (z edges first; plots are either on a block's -z or +z half)
    const gateX = x + (rng.next() - 0.5) * (w - 7);
    for (const side of [-1, 1]) { // z walls (front with a gate gap)
      const wz = side < 0 ? p.z0 + 0.15 : p.z1 - 0.15;
      if (side === gz) {
        const a = p.x0, b1 = gateX - 2.3, c = gateX + 2.3, e = p.x1;
        if (b1 - a > 0.3) vol(b1 - a, wallH, 0.3, (a + b1) / 2, y0, wz, wallT, g, 4, true);
        if (e - c > 0.3) vol(e - c, wallH, 0.3, (c + e) / 2, y0, wz, wallT, g, 4, true);
        for (const px of [gateX - 2.45, gateX + 2.45]) {
          vol(0.6, wallH + 0.5, 0.6, px, y0, wz, tint.clone().multiplyScalar(0.85), g, 4, true);
          G.add(glowM, new THREE.BoxGeometry(0.34, 0.34, 0.34), M4(px, y0 + wallH + 0.68, wz), { color: 0xffd9a0, group: g });
          lights.push({ x: px, z: wz + side * 2, r: 5, k: 0.5, col: 2, g });
        }
        B.add(steel, new THREE.BoxGeometry(4.2, wallH - 0.2, 0.08), M4(gateX, y0 + (wallH - 0.2) / 2, wz));
      } else vol(w, wallH, 0.3, x, y0, wz, wallT, g, 4, true);
    }
    for (const side of [-1, 1]) vol(0.3, wallH, d - 0.6, side < 0 ? p.x0 + 0.15 : p.x1 - 0.15, y0, z, wallT, g, 4, true);
    // house: main volume set back from the walls; upper floor may step back; roof room (mulhaq) on top
    const s = 2.6 + rng.next() * 0.8;
    const hw = w - 2 * s, hd = d - 2 * s - 1; const hx = x, hz = z - gz * 0.5;
    if (hw < 4 || hd < 4) return;
    const fl = rng.next() < 0.25 ? 3 : 2, fh = 3.4;
    const l = rng.next();
    if (l < 0.35) { // L-shape: two-storey main block + single-storey wing
      const mw = hw * 0.62;
      vol(mw, fl * fh, hd, hx - (hw - mw) / 2, y0, hz, tint, g, 3.6); parapet(hx - (hw - mw) / 2, hz, mw, hd, y0 + fl * fh, tint);
      vol(hw - mw, fh + 0.4, hd * 0.7, hx + mw / 2, y0, hz + gz * hd * 0.15, tint.clone().multiplyScalar(0.95), g, 3.6); parapet(hx + mw / 2, hz + gz * hd * 0.15, hw - mw, hd * 0.7, y0 + fh + 0.4, tint);
      rooftop(hx - (hw - mw) / 2, hz, mw, hd, y0 + fl * fh, 1);
    } else {
      vol(hw, (fl - 1) * fh, hd, hx, y0, hz, tint, g, 3.6);
      const step = l < 0.7 ? 1.8 : 0; // upper floor steps back from the street: a terrace with a parapet
      vol(hw - step, fh, hd - step, hx - step / 2, y0 + (fl - 1) * fh, hz - gz * step / 2, tint, g, 3.6);
      if (step) parapet(hx, hz, hw, hd, y0 + (fl - 1) * fh, tint, 1.0);
      parapet(hx - step / 2, hz - gz * step / 2, hw - step, hd - step, y0 + fl * fh, tint);
      rooftop(hx, hz, hw - step, hd - step, y0 + fl * fh, 1);
    }
    const top = y0 + fl * fh;
    if (rng.next() < 0.7) { const rx = hx + (rng.next() - 0.5) * (hw - 4) * 0.6, rz = hz - gz * (hd / 2 - 2.4); vol(3.6, 2.9, 3.6, rx, top, rz, tint.clone().multiplyScalar(0.97), g, 3.6); parapet(rx, rz, 3.6, 3.6, top + 2.9, tint, 0.8); }
    // entrance portico and facade up-lights on the street side
    const fz = hz + gz * hd / 2;
    B.add(P.facade, norm(boxUV(3.6, 0.35, 1.7), { color: tint.clone().multiplyScalar(1.04), group: g }), M4(gateX * 0.3 + hx * 0.7, y0 + 3.4, fz + gz * 0.85));
    for (const dx of [-1.5, 1.5]) B.add(P.facade, norm(new THREE.CylinderGeometry(0.16, 0.18, 3.25, 10), { color: tint.clone().multiplyScalar(1.05), group: g }), M4(gateX * 0.3 + hx * 0.7 + dx, y0 + 1.62, fz + gz * 1.55));
    for (const dx of [-hw / 2 + 0.8, hw / 2 - 0.8, (rng.next() - 0.5) * hw * 0.4]) {
      const up = new THREE.PlaneGeometry(1.8, 5.5); if (gz < 0) up.rotateY(Math.PI); up.translate(hx + dx, y0 + 2.75, fz + gz * 0.03);
      G.add(upM, up, undefined, { color: new THREE.Color(0xffc98a).multiplyScalar(0.9), group: g });
      lights.push({ x: hx + dx, z: fz + gz * 1.2, r: 3.5, k: 0.5, col: 2, g });
    }
    if (rng.next() < 0.6) palms.push(M4(p.x0 + 1.6 + rng.next() * (w - 3.2), y0, z + gz * (d / 2 - 1.4), rng.next() * 6, 0.8 + rng.next() * 0.3));
  }
  function apartment(p: { x0: number; x1: number; z0: number; z1: number }, tint: THREE.Color, g: number, fz: number) {
    const w = p.x1 - p.x0 - 1.4, d = p.z1 - p.z0 - 2.4, x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2, y0 = 0.18;
    const floors = 3 + rng.int(0, 2), gh = 4.2, fh = 3.4, shops = rng.next() < 0.8;
    vol(w, gh, d, x, y0, z, tint.clone().multiplyScalar(0.8), g, 3.2, shops);
    vol(w, floors * fh, d, x, y0 + gh, z, tint, g, 3.2);
    const top = y0 + gh + floors * fh; parapet(x, z, w, d, top, tint, 1.3);
    rooftop(x, z, w, d, top, 4);
    // stair core
    vol(3.4, 3, 3.4, x + w / 2 - 2.6, top, z, tint, g, 3.2, true);
    // balconies on the street side: slab + glass/metal balustrade
    const balT = tint.clone().multiplyScalar(1.06);
    for (let f = 0; f < floors; f++) for (const bx of [-w * 0.3, w * 0.3]) {
      const by = y0 + gh + f * fh; const bz = z + fz * (d / 2 + 0.6);
      B.add(P.facade, norm(boxUV(3.0, 0.18, 1.2), { color: balT, group: g }), M4(x + bx, by, bz));
      B.add(steel, new THREE.BoxGeometry(3.0, 1.0, 0.05), M4(x + bx, by + 0.6, bz + fz * 0.58));
    }
    if (!shops) return;
    // shop band: lit shopfronts, Arabic signs, canopy, light on the pavement
    const n = Math.max(2, Math.floor(w / 6.5)), sw = w / n;
    for (let k = 0; k < n; k++) {
      const sx = x - w / 2 + sw * (k + 0.5), sz = z + fz * (d / 2 + 0.02);
      const glass = new THREE.PlaneGeometry(sw - 1.0, 2.7); if (fz < 0) glass.rotateY(Math.PI); glass.translate(sx, y0 + 1.5, sz);
      G.add(glowM, glass, undefined, { color: new THREE.Color(rng.next() < 0.5 ? 0xffe0b0 : 0xeaf2ff).multiplyScalar(0.55 + rng.next() * 0.3), group: g });
      const sg = new THREE.PlaneGeometry(sw - 0.8, 0.95); if (fz < 0) sg.rotateY(Math.PI); sg.translate(sx, y0 + 3.55, sz + fz * 0.03);
      const cell = rng.int(0, SHOPS.length - 1), uv = sg.attributes.uv!;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (cell + uv.getX(i)) / SHOPS.length, uv.getY(i));
      G.add(signM, sg, undefined, { color: new THREE.Color(1.6, 1.6, 1.6), group: g });
      B.add(steel, new THREE.BoxGeometry(sw - 0.4, 0.12, 1.4), M4(sx, y0 + 3.0, sz + fz * 0.7));
      lights.push({ x: sx, z: sz + fz * 2.2, r: 6.5, k: 0.6, col: 2, g });
    }
  }
  function mosque(x: number, z: number, g: number) {
    const tint = new THREE.Color(0xe6dcc6), y0 = 0.18;
    F.add(paving, flat(33, 33, x, 0.185, z));
    vol(24, 7.5, 20, x, y0, z + 2, tint, g, 3.0);
    parapet(x, z + 2, 24, 20, y0 + 7.5, tint, 1.2);
    B.add(domeM, new THREE.SphereGeometry(6, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), M4(x, y0 + 7.5, z + 2));
    B.add(P.facade, norm(new THREE.CylinderGeometry(6.1, 6.1, 1.2, 32), { color: tint, group: g }), M4(x, y0 + 7.9, z + 2));
    const mx = x + 13, mz = z - 9;
    B.add(P.facade, norm(new THREE.CylinderGeometry(1.5, 1.7, 24, 8), { color: tint, group: g }), M4(mx, y0 + 12, mz));
    B.add(P.facade, norm(new THREE.CylinderGeometry(2.3, 2.0, 0.8, 8), { color: tint, group: g }), M4(mx, y0 + 20, mz));
    G.add(glowM, new THREE.CylinderGeometry(1.75, 1.75, 1.8, 8, 1, true), M4(mx, y0 + 21.3, mz), { color: 0x9fffd0, group: g });
    B.add(P.facade, norm(new THREE.CylinderGeometry(1.2, 1.4, 3, 8), { color: tint, group: g }), M4(mx, y0 + 23.7, mz));
    B.add(domeM, new THREE.ConeGeometry(1.3, 3.6, 8), M4(mx, y0 + 27, mz));
    for (const [lx, lz] of [[-12, -9], [12, 13], [-12, 13]] as [number, number][]) lights.push({ x: x + lx, z: z + lz, r: 9, k: 0.55, col: 3, g });
    lights.push({ x: mx, z: mz, r: 14, k: 0.3, col: 2, g });
  }

  // ---------------- street lamps ----------------
  // pole + outreach arm + flat LED luminaire housing (merged); emitting lens instanced with group-scaled colour
  const poleGeo = mergeGeometries([
    norm(new THREE.CylinderGeometry(0.09, 0.15, 10, 8).translate(0, 5, 0)),
    norm(new THREE.CylinderGeometry(0.05, 0.06, 2.6, 6).rotateZ(Math.PI / 2 - 0.12).translate(1.25, 9.95, 0)),
    norm(new THREE.BoxGeometry(0.85, 0.16, 0.36).translate(2.55, 10.1, 0)),
    norm(new THREE.CylinderGeometry(0.22, 0.26, 0.6, 8).translate(0, 0.3, 0)),
  ]);
  const lensGeo = new THREE.BoxGeometry(0.62, 0.03, 0.26); lensGeo.translate(2.55, 10.01, 0);
  const poles: THREE.Matrix4[] = [], lens: { m: THREE.Matrix4; c: THREE.Color; g: number }[] = [];
  const hp: number[] = [], hc: number[] = [], hg: number[] = [];
  for (const L of lampAt) {
    const arms = L.double ? [L.ry, L.ry + Math.PI] : [L.ry];
    for (const ry of arms) {
      const m = M4(L.x, L.double ? 0.25 : 0.18, L.z, ry); poles.push(m);
      const c = new THREE.Color(LIGHT_COLS[L.col]!).multiplyScalar(L.col === 1 ? 2.2 : 2.6);
      lens.push({ m, c, g: L.g });
      const head = new THREE.Vector3(2.55, 9.9, 0).applyMatrix4(m);
      hp.push(head.x, head.y, head.z); hc.push(c.r * 0.45, c.g * 0.45, c.b * 0.45); hg.push(L.g);
      lights.push({ x: head.x, z: head.z, r: 17, k: L.col === 1 ? 0.5 : 0.68, col: L.col, g: L.g, ax: Math.abs(Math.cos(ry)) > 0.5 ? 'z' : 'x' });
    }
  }
  const poleMat = lit(new THREE.MeshStandardMaterial({ color: 0x6d7278, metalness: 0.6, roughness: 0.45 }));
  const poleIM = new THREE.InstancedMesh(poleGeo, poleMat, poles.length); poles.forEach((m, i) => poleIM.setMatrixAt(i, m)); poleIM.castShadow = true;
  const lensIM = new THREE.InstancedMesh(lensGeo, glowing(new THREE.MeshBasicMaterial({ vertexColors: false })), lens.length);
  const lg = new Float32Array(lens.length); lens.forEach((l, i) => { lensIM.setMatrixAt(i, l.m); lensIM.setColorAt(i, l.c); lg[i] = l.g; });
  lensGeo.setAttribute('aGroup', new THREE.InstancedBufferAttribute(lg, 1));
  // instance colour → vColor (USE_INSTANCING_COLOR); glowing() scales vColor by the group level
  const halo = new THREE.BufferGeometry();
  halo.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); halo.setAttribute('color', new THREE.Float32BufferAttribute(hc, 3)); halo.setAttribute('aGroup', new THREE.Float32BufferAttribute(hg, 1));
  const haloM = glowing(new THREE.PointsMaterial({ map: haloTex(), size: P.quality === 'low' ? 3 : 4.2, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(poleIM, lensIM, new THREE.Points(halo, haloM));
  // lamp haze cones (close range only, faded in by the view)
  let cones: THREE.InstancedMesh | null = null;
  if (P.quality !== 'low') {
    const cg = new THREE.ConeGeometry(4.6, 9.8, 18, 1, true); cg.translate(0, 4.9, 0);
    const n = lens.length; const cgA = new Float32Array(n);
    cones = new THREE.InstancedMesh(cg, glowing(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), n);
    lens.forEach((l, i) => { const p = new THREE.Vector3(2.55, 0, 0).applyMatrix4(l.m); cones!.setMatrixAt(i, M4(p.x, 0.18, p.z)); cones!.setColorAt(i, l.c.clone().multiplyScalar(0.4)); cgA[i] = l.g; });
    cg.setAttribute('aGroup', new THREE.InstancedBufferAttribute(cgA, 1));
    scene.add(cones);
  }

  // ---------------- flush ----------------
  B.flush(scene, { cast: true, receive: true });
  F.flush(scene, { cast: false, receive: true });
  G.flush(scene, { cast: false, receive: false });
  scene.add(...palmTrees(palms, rng), ...rooftops(tanks, acs));
  return { lights, cones, parked };
}

function range(a: number, b: number) { const out: number[] = []; for (let v = a; v <= b + 1e-6; v += GRID) out.push(v); return out; }

function palmTrees(ms: THREE.Matrix4[], rng: Rng): THREE.Object3D[] {
  if (!ms.length) return [];
  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.32, 7, 8, 6); trunkGeo.translate(0, 3.5, 0);
  const p = trunkGeo.attributes.position!; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + 0.01 * y * y); }
  const uv = trunkGeo.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 6);
  const fronds: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 14; k++) {
    const f = new THREE.PlaneGeometry(1.4, 4.4, 1, 5); f.translate(0, 2.2, 0);
    const q = f.attributes.position!; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setZ(i, -0.1 * y * y); }
    f.rotateX(-0.45 - (k % 3) * 0.3); f.rotateY((k / 14) * Math.PI * 2 + (k % 2) * 0.2); f.translate(0.49, 7, 0);
    fronds.push(f.toNonIndexed());
  }
  const trunk = new THREE.InstancedMesh(trunkGeo, lit(new THREE.MeshStandardMaterial({ map: trunkTex(), roughness: 1 })), ms.length);
  const crown = new THREE.InstancedMesh(mergeGeometries(fronds), lit(new THREE.MeshStandardMaterial({ map: leafTex(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 })), ms.length);
  ms.forEach((m, i) => { const s = 0.85 + rng.next() * 0.35; const mm = m.clone().multiply(new THREE.Matrix4().makeRotationY(rng.next() * 6.28)).multiply(new THREE.Matrix4().makeScale(s, s, s)); trunk.setMatrixAt(i, mm); crown.setMatrixAt(i, mm); });
  trunk.castShadow = crown.castShadow = true;
  return [trunk, crown];
}

function rooftops(tanks: THREE.Matrix4[], acs: THREE.Matrix4[]): THREE.Object3D[] {
  const tg = mergeGeometries([norm(new THREE.CylinderGeometry(0.75, 0.75, 1.4, 14).translate(0, 0.95, 0)), norm(new THREE.BoxGeometry(1.4, 0.25, 1.4).translate(0, 0.12, 0))]);
  const ag = mergeGeometries([norm(new THREE.BoxGeometry(0.9, 0.62, 0.38).translate(0, 0.31, 0)), norm(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 14).rotateX(Math.PI / 2).translate(-0.12, 0.33, 0.2), { color: 0x333333 })]);
  const t = new THREE.InstancedMesh(tg, lit(new THREE.MeshStandardMaterial({ color: 0xc8cccc, roughness: 0.45, vertexColors: true })), Math.max(1, tanks.length));
  const a = new THREE.InstancedMesh(ag, lit(new THREE.MeshStandardMaterial({ color: 0xb9bcbd, metalness: 0.3, roughness: 0.5, vertexColors: true })), Math.max(1, acs.length));
  tanks.forEach((m, i) => t.setMatrixAt(i, m)); acs.forEach((m, i) => a.setMatrixAt(i, m));
  t.count = tanks.length; a.count = acs.length;
  t.castShadow = a.castShadow = true;
  return [t, a];
}

/** Parked or moving cars: one instanced mesh per body shape. */
export function carsMesh(kind: 'saloon' | 'suv', n: number): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(carGeometry(kind), lit(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.28 })), Math.max(1, n));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Street-light map: all light sources drawn as soft pools into one canvas covering the district (CPU, cheap). */
export class LightMap {
  readonly tex: THREE.CanvasTexture;
  private c: CanvasRenderingContext2D;
  private sprites = LIGHT_COLS.map((c) => poolSprite(c));
  readonly bounds: THREE.Vector4;
  constructor(private lights: LightSrc[], x0: number, x1: number, z0: number, z1: number, private size = 1024) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    this.c = cv.getContext('2d')!;
    this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.NoColorSpace;
    this.tex.wrapS = this.tex.wrapT = THREE.ClampToEdgeWrapping; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    this.tex.flipY = false;
    this.bounds = new THREE.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0));
  }
  draw(levels: number[]) {
    const c = this.c, s = this.size, b = this.bounds;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, s, s);
    c.globalCompositeOperation = 'lighter';
    for (const L of this.lights) {
      const a = L.k * (levels[L.g] ?? 1); if (a < 0.01) continue;
      const px = (L.x - b.x) * b.z * s, py = (L.z - b.y) * b.w * s, rx = L.r * b.z * s * (L.ax === 'x' ? 1.25 : L.ax === 'z' ? 0.85 : 1), ry = L.r * b.w * s * (L.ax === 'z' ? 1.25 : L.ax === 'x' ? 0.85 : 1);
      c.globalAlpha = Math.min(1, a); c.drawImage(this.sprites[L.col]!, px - rx, py - ry, 2 * rx, 2 * ry);
    }
    this.tex.needsUpdate = true;
  }
}
