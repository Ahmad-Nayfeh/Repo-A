import * as THREE from 'three';
import { canvasTex } from './kit';
import type { Rng } from '../engine/rng';

/**
 * Procedural textures (drawn in code, no files). Window atlas: 8×8 bays of 64 px; layer A = frames, sills, stone
 * surrounds and mashrabiya screens (alpha = coverage); layer B = what is behind the glass (lit rooms, curtains,
 * blinds; alpha = opening mask). The facade shader samples B with a parallax offset, so windows read as recessed.
 */
export function windowAtlas(rng: Rng): { a: THREE.CanvasTexture; b: THREE.CanvasTexture } {
  type W = { x: number; y: number; w: number; h: number; kind: number; frame: string; surround: boolean; on: boolean; col: string; curtain: number; blind: boolean };
  const lay: W[][] = [];
  const frames = ['#d9d6cd', '#d9d6cd', '#3b322a', '#5a5f63', '#e8e2d2'];
  const lights = ['#ffd08a', '#ffc070', '#ffe2b0', '#fff0d8', '#dfeaff', '#ffd9a0'];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const r = rng.next(), cell: W[] = [];
    const base = { frame: frames[Math.floor(rng.next() * frames.length)]!, surround: rng.next() < 0.3, on: rng.next() < 0.62, col: lights[Math.floor(rng.next() * lights.length)]!, curtain: rng.next(), blind: rng.next() < 0.25 };
    const X = i * 64, Y = j * 64; // canvas y is flipped vs. texture v: draw floors top-down
    if (r < 0.12) { lay.push(cell); continue; }                                       // blank wall
    if (r < 0.42) cell.push({ ...base, kind: 0, x: X + 14, y: Y + 14, w: 36, h: 30 });          // wide window
    else if (r < 0.62) { cell.push({ ...base, kind: 0, x: X + 12, y: Y + 12, w: 15, h: 34 }); cell.push({ ...base, kind: 0, x: X + 37, y: Y + 12, w: 15, h: 34 }); } // pair of tall windows
    else if (r < 0.75) cell.push({ ...base, kind: 0, x: X + 25, y: Y + 10, w: 14, h: 38 });     // Najdi slit
    else if (r < 0.88) cell.push({ ...base, kind: 1, x: X + 12, y: Y + 10, w: 40, h: 38 });     // mashrabiya screen
    else cell.push({ ...base, kind: 2, x: X + 16, y: Y + 6, w: 32, h: 50 });                   // balcony door
    lay.push(cell);
  }
  const a = canvasTex(512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    for (const cell of lay) for (const L of cell) {
      if (L.surround) { c.fillStyle = '#cdb68e'; c.fillRect(L.x - 6, L.y - 6, L.w + 12, L.h + 14); }
      // frame (with a darker inner reveal edge) and a projecting sill with its shadow
      c.fillStyle = L.frame; c.fillRect(L.x - 2, L.y - 2, L.w + 4, L.h + 4);
      c.clearRect(L.x + 1, L.y + 1, L.w - 2, L.h - 2);
      c.fillStyle = '#e6e1d6'; c.fillRect(L.x - 4, L.y + L.h + 2, L.w + 8, 3);
      c.fillStyle = 'rgba(30,24,18,0.55)'; c.fillRect(L.x - 3, L.y + L.h + 5, L.w + 6, 2);
      c.fillStyle = L.frame;
      if (L.kind === 0 && L.w > 20) c.fillRect(L.x + L.w / 2 - 1, L.y, 2, L.h);            // mullion
      if (L.kind === 0) c.fillRect(L.x, L.y + L.h * 0.28, L.w, 1.5);                        // transom
      if (L.kind === 1) {                                                                     // mashrabiya lattice (dark wood)
        c.fillStyle = 'rgba(70,46,28,0.95)';
        for (let y = L.y + 1; y < L.y + L.h - 1; y += 4) c.fillRect(L.x + 1, y, L.w - 2, 1.6);
        for (let x = L.x + 1; x < L.x + L.w - 1; x += 4) c.fillRect(x, L.y + 1, 1.6, L.h - 2);
        c.fillRect(L.x + 1, L.y + L.h * 0.55, L.w - 2, 2);
      }
      if (L.kind === 2) { c.fillRect(L.x + L.w / 2 - 1, L.y, 2, L.h); c.fillStyle = 'rgba(200,200,200,0.9)'; c.fillRect(L.x - 2, L.y + L.h * 0.62, L.w + 4, 1.5); }
    }
  });
  const b = canvasTex(512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    for (const cell of lay) for (const L of cell) {
      const p = 8; // interior drawn a little larger than the opening (parallax shift)
      if (L.on) {
        const g = c.createLinearGradient(0, L.y - p, 0, L.y + L.h + p); g.addColorStop(0, L.col); g.addColorStop(0.55, L.col); g.addColorStop(1, '#5a3a18');
        c.fillStyle = g; c.fillRect(L.x - p, L.y - p, L.w + 2 * p, L.h + 2 * p);
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(L.x - p, L.y - p, L.w + 2 * p, 3); // ceiling light strip
        if (L.blind) { c.fillStyle = 'rgba(20,14,8,0.55)'; for (let y = L.y - p; y < L.y + L.h * 0.55; y += 3) c.fillRect(L.x - p, y, L.w + 2 * p, 1.4); }
        else if (L.curtain < 0.7) {
          const cw = (L.w / 2) * (0.35 + L.curtain * 0.7);
          c.fillStyle = L.curtain < 0.35 ? 'rgba(235,215,180,0.88)' : 'rgba(150,40,40,0.8)';
          c.fillRect(L.x - p, L.y - p, cw + p, L.h + 2 * p); c.fillRect(L.x + L.w - cw, L.y - p, cw + p, L.h + 2 * p);
          c.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = L.x - p; x < L.x + cw; x += 3) c.fillRect(x, L.y - p, 1, L.h + 2 * p);
        }
        c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(L.x + L.w * 0.2, L.y + L.h * 0.7, L.w * 0.35, L.h * 0.3 + p); // furniture
      } else {
        c.fillStyle = '#05070a'; c.fillRect(L.x - p, L.y - p, L.w + 2 * p, L.h + 2 * p);
      }
    }
    // alpha = opening mask (exactly the glass area)
    const img = c.getImageData(0, 0, 512, 512), m = new Uint8Array(512 * 512);
    for (const cell of lay) for (const L of cell) for (let y = Math.floor(L.y + 1); y < L.y + L.h - 1; y++) for (let x = Math.floor(L.x + 1); x < L.x + L.w - 1; x++) m[y * 512 + x] = 255;
    for (let k = 0; k < m.length; k++) img.data[k * 4 + 3] = m[k]!;
    c.putImageData(img, 0, 0);
  });
  // canvas y down = texture v down with flipY: keep default flipY so atlas row 0 is the top floor of a cell
  a.generateMipmaps = b.generateMipmaps = true;
  return { a, b };
}

/** Interlock paving (grey with a terracotta border course), 2 m per repeat. */
export function pavingTex(): THREE.CanvasTexture {
  return canvasTex(256, 256, (c) => {
    c.fillStyle = '#5d5a55'; c.fillRect(0, 0, 256, 256);
    const col = ['#a39d93', '#9a948a', '#aba59b', '#948e84'];
    for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 256; x += 64) {
      c.fillStyle = col[((x + y * 3) / 32 & 3)]!; c.fillRect(x + 1.5, y + 1.5, 61, 29);
    }
    c.fillStyle = 'rgba(120,64,40,0.55)'; for (let x = 0; x < 256; x += 32) c.fillRect(x + 1.5, 1.5, 29, 29);
  });
}
/** Kerb paint: black / white 1 m stripes, common on Saudi streets. */
export function kerbTex(): THREE.CanvasTexture {
  return canvasTex(64, 8, (c) => { c.fillStyle = '#e8e6e0'; c.fillRect(0, 0, 64, 8); c.fillStyle = '#1b1b1b'; c.fillRect(32, 0, 32, 8); });
}
/** Najdi stepped crenellation for parapets (alpha cut-out), one tooth per repeat. */
export function crenelTex(): THREE.CanvasTexture {
  const t = canvasTex(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64);
    c.fillStyle = '#fff'; c.fillRect(0, 40, 64, 24);
    c.beginPath(); c.moveTo(8, 40); c.lineTo(8, 28); c.lineTo(16, 28); c.lineTo(16, 16); c.lineTo(24, 16); c.lineTo(24, 4); c.lineTo(40, 4); c.lineTo(40, 16); c.lineTo(48, 16); c.lineTo(48, 28); c.lineTo(56, 28); c.lineTo(56, 40); c.fill();
    c.clearRect(29, 22, 6, 10); // small triangular-vent style opening
  });
  return t;
}
/** Wall-washer up-light: bright at the foot, fading upwards and to the sides. */
export function uplightTex(): THREE.CanvasTexture {
  return canvasTex(64, 128, (c) => {
    const img = c.createImageData(64, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) {
      const v = 1 - y / 128, u = (x - 32) / 32, spread = 0.25 + 0.75 * (1 - v);
      const a = Math.max(0, 1 - (u * u) / (spread * spread)) * Math.pow(1 - (1 - v), 0.2) * Math.pow(v, 0.1) * (1 - Math.pow(1 - v, 3) * 0) * Math.exp(-(1 - v) * 2.2);
      const k = (y * 64 + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = Math.round(255 * Math.min(1, a));
    }
    c.putImageData(img, 0, 0);
  });
}
export function haloTex(): THREE.CanvasTexture {
  return canvasTex(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,255,255,0.6)'); g.addColorStop(0.4, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
}
/** Light-pool sprite for the street-light map (soft, roughly inverse-square). */
export function poolSprite(col: string): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const c = cv.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  const rgb = new THREE.Color(col); const s = (a: number) => `rgba(${Math.round(rgb.r * 255)},${Math.round(rgb.g * 255)},${Math.round(rgb.b * 255)},${a})`;
  g.addColorStop(0, s(1)); g.addColorStop(0.18, s(0.8)); g.addColorStop(0.45, s(0.32)); g.addColorStop(0.75, s(0.08)); g.addColorStop(1, s(0));
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  return cv;
}

export const SHOPS = ['بقالة', 'صيدلية', 'مطعم', 'مخبز', 'حلاق', 'قهوة', 'خياط', 'مغسلة'];
export function signAtlas(): THREE.CanvasTexture {
  const cols = ['#0f6e3a', '#b3121f', '#123f8a', '#7a4a12', '#0d5c63', '#5b1f7a', '#8a6d0f', '#1d3557'];
  return canvasTex(256 * SHOPS.length, 96, (c) => {
    SHOPS.forEach((name, i) => {
      const x = i * 256;
      c.fillStyle = cols[i]!; c.fillRect(x, 0, 256, 96);
      c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x + 6, 6, 244, 84);
      c.fillStyle = '#fff'; c.font = 'bold 54px "Noto Sans Arabic", "Tayyar Arabic", "IBM Plex Sans Arabic", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.direction = 'rtl'; c.fillText(name, x + 128, 52);
    });
  });
}
export function dangerPlate(): THREE.CanvasTexture {
  return canvasTex(128, 160, (c) => {
    c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, 128, 160);
    c.fillStyle = '#c8102e'; c.fillRect(0, 0, 128, 40); c.fillRect(0, 122, 128, 38);
    c.fillStyle = '#fff'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.fillText('خطر', 64, 30); c.font = 'bold 22px sans-serif'; c.fillText('DANGER', 64, 150);
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(74, 46); c.lineTo(46, 84); c.lineTo(62, 84); c.lineTo(52, 116); c.lineTo(84, 74); c.lineTo(67, 74); c.closePath(); c.fill();
    c.strokeStyle = '#c8102e'; c.lineWidth = 3; c.strokeRect(2, 2, 124, 156);
  });
}
export function bollardTex(): THREE.CanvasTexture {
  // 1 m tall: stripes of 183 mm, top stripe yellow (SDCS-02 drawing)
  return canvasTex(16, 256, (c) => {
    const band = 256 * 0.183;
    for (let k = 0; k * band < 256; k++) { c.fillStyle = k % 2 === 0 ? '#f2c230' : '#151515'; c.fillRect(0, k * band, 16, band); }
  });
}
/** RMU functional-unit front: mimic diagram line, operating holes, a small label. */
export function rmuPanelTex(kind: 'L' | 'T'): THREE.CanvasTexture {
  return canvasTex(128, 256, (c) => {
    c.fillStyle = '#c9ccc4'; c.fillRect(0, 0, 128, 256);
    c.fillStyle = '#b4b8b0'; c.fillRect(6, 6, 116, 244);
    c.fillStyle = '#c9ccc4'; c.fillRect(9, 9, 110, 238);
    c.strokeStyle = '#1b1b1b'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 30); c.lineTo(64, 70); c.lineTo(84, 88); c.moveTo(64, 96); c.lineTo(64, 140); c.stroke();
    if (kind === 'T') { c.beginPath(); c.rect(56, 140, 16, 28); c.stroke(); }
    c.fillStyle = '#222'; c.beginPath(); c.arc(40, 120, 7, 0, 7); c.fill(); c.beginPath(); c.arc(88, 120, 7, 0, 7); c.fill();
    c.fillStyle = '#f2f2ee'; c.fillRect(30, 196, 68, 18); c.fillStyle = '#222'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.fillText(kind === 'T' ? 'TX' : 'RING', 64, 209);
    c.fillStyle = '#111'; c.fillRect(30, 40, 22, 22); // indicator window frame (flag sits in it)
  });
}
export function leafTex(): THREE.CanvasTexture {
  return canvasTex(64, 256, (c) => {
    c.clearRect(0, 0, 64, 256);
    for (let y = 8; y < 250; y += 5) { const w = 30 * Math.sin((y / 256) * Math.PI) + 4; c.strokeStyle = y % 10 ? '#3d6a2c' : '#5a8238'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(32, y); c.lineTo(32 - w, y - 12); c.moveTo(32, y); c.lineTo(32 + w, y - 12); c.stroke(); }
    c.strokeStyle = '#7a8a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 0); c.lineTo(32, 256); c.stroke();
  });
}
export function trunkTex(): THREE.CanvasTexture {
  return canvasTex(32, 64, (c) => {
    c.fillStyle = '#5a4430'; c.fillRect(0, 0, 32, 64);
    for (let y = 0; y < 64; y += 8) { c.fillStyle = '#3f2f20'; c.beginPath(); c.moveTo(0, y); c.lineTo(16, y + 6); c.lineTo(32, y); c.lineTo(32, y + 2); c.lineTo(16, y + 8); c.lineTo(0, y + 2); c.fill(); }
  });
}
export function flowTex(): THREE.CanvasTexture {
  return canvasTex(256, 16, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#2a6f99'); g.addColorStop(0.45, '#bdefff'); g.addColorStop(0.55, '#ffffff'); g.addColorStop(1, '#2a6f99');
    c.fillStyle = g; c.fillRect(0, 0, 256, 16);
  });
}
