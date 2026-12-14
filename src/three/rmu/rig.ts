import * as THREE from 'three';
import type { FnId } from '../../engine/switchgear';
import { FRONT, FX, LAY, PANEL, type Mats, type RmuParts } from './parts';
import { approach, poseOf, GAUGE_ANGLE, type FnPose, type RmuView } from './pose';

/**
 * Motion of one ring main unit model (render layer only), shared by the RMU scene and the package substation (D-096 B2).
 * It eases the switch shafts, mimic bars, covers and test flaps toward the engine state (`apply`), and shows what an
 * operation does to the mechanism:
 * - the operating lever sits in the socket it needs (main or earthing) and turns with the shaft;
 * - a refused move (`blocked`): the lever is held off the yellow shutter that covers the socket (the interlock made
 *   visible), the shutter glows amber and the red ring shows, steadily, for 1.6 s; with motion allowed the lever nudges
 *   once toward the shutter and back (one movement of 0.45 s; nothing flashes). A refused cover nudges once and stops.
 * Under reduced motion every movement cuts to its end state and the nudges are skipped (the glow and ring stay).
 */
const FNS: FnId[] = ['r1', 't', 'r2'];
const SOCKET = (fn: FnId, s: 'main' | 'earth') => new THREE.Vector3(FX[fn] + LAY[s].u, PANEL.y0 + LAY[s].v, FRONT + 0.016);
const BUMP_MS = 450, GLOW_MS = 1600;

export class RmuRig {
  /** easing rate (higher = faster); the sequences slow it down so the movement can be followed */
  rate = 7;
  private anim = FNS.map(() => ({ shaft: Math.PI / 2, cover: 0, test: 0 }));
  private target: (FnPose | null)[] = [null, null, null];
  private gauge: { cur: number; to: number } = { cur: GAUGE_ANGLE.ok, to: GAUGE_ANGLE.ok };
  readonly lever = new THREE.Group();
  private leverAt: { j: number; base: number; held: boolean } | null = null;
  private bump: { t0: number; j: number; cover: boolean } | null = null;
  private glows: { m: THREE.Mesh; mat: THREE.Material | THREE.Material[]; until: number }[] = [];
  private alerts: { obj: THREE.Object3D; until: number }[] = [];

  constructor(readonly r: RmuParts, M: Mats, private glow: THREE.Material) {
    // operating lever: a stub that goes into the socket, a crank arm and a grip (procedural). Its own materials: the unit's
    // are clipped by the cutaway plane, which stands just in front of the panel even when the unit is closed
    const steel = new THREE.MeshStandardMaterial({ color: 0xd9dcdf, roughness: 0.2, metalness: 1 });
    const black = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5, metalness: 0.3 });
    const red = new THREE.MeshStandardMaterial({ color: 0xc0281e, roughness: 0.55, metalness: 0 });
    void M;
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 10).rotateX(Math.PI / 2).translate(0, 0, 0.03), steel);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.01).translate(0.08, 0, 0.062), black);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 12).rotateX(Math.PI / 2).translate(0.155, 0, 0.09), red);
    this.lever.add(stub, arm, grip);
    for (const m of [stub, arm, grip]) m.userData.noClip = true;
    this.lever.userData.noClip = true;
    this.lever.visible = false;
    this.lever.name = 'lever';
    r.root.add(this.lever);
  }

  /** Show an engine state; parts ease toward it in `tick`. */
  apply(rv: RmuView, M: Mats) {
    const r = this.r;
    this.gauge.to = rv.gasOk ? GAUGE_ANGLE.ok : GAUGE_ANGLE.low;
    FNS.forEach((fn, j) => {
      const f = rv.fns[fn], p = poseOf(f), P = r.fns[fn];
      this.target[j] = p;
      P.flags.forEach((m, c) => { m.visible = c === p.flag; });
      P.cbFlags.forEach((m, c) => { m.visible = c === p.cbFlag; });
      P.lamps.forEach((m, c) => { m.material = p.lamps[c] ? M.lampOn : M.lampOff; });
      P.shutMain.visible = p.shutMain; P.shutEarth.visible = p.shutEarth;
      P.lockMain.visible = f.lockMain; P.lockEarth.visible = f.lockEarth; P.tag.visible = f.tag;
      P.notice.visible = f.screen;
      if (P.fuseInd) P.fuseInd.material = p.fuseRed ? M.fuseRed : M.fuseOk;
      P.strikers.forEach((s, c) => { s.visible = !!p.blown[c]; });
    });
  }

  /** The cutaway hides the front panel, and with it the lever. */
  hideLever = false;
  /** Put the lever in a socket for the next operation (null removes it). */
  setLever(fn: FnId | null, shaft: 'main' | 'earth' = 'main') {
    if (!fn) { this.lever.visible = false; this.leverAt = null; return; }
    const j = FNS.indexOf(fn);
    this.lever.position.copy(SOCKET(fn, shaft));
    this.lever.rotation.set(0, 0, 0);
    this.lever.visible = true;
    this.leverAt = { j, base: this.anim[j]!.shaft, held: false };
  }

  /** A refused operation: the steady red ring (as before). */
  refuse(fn: FnId, shaft: 'main' | 'earth', now = performance.now()) {
    const P = this.r.fns[fn]; if (!P) return;
    const obj = shaft === 'earth' ? P.alertEarth : P.alertMain;
    obj.visible = true;
    this.alerts.push({ obj, until: now + GLOW_MS });
  }

  /** The interlock blocks a move: lever held off the shuttered socket, the shutter glows, one nudge (not under reduced motion). */
  blocked(fn: FnId, shaft: 'main' | 'earth', cover: boolean, reduced: boolean, lever = true, now = performance.now()) {
    const j = FNS.indexOf(fn), P = this.r.fns[fn]; if (!P) return;
    this.refuse(fn, cover ? 'earth' : shaft, now);
    const sh = (shaft === 'earth' ? P.shutEarth : P.shutMain) as THREE.Mesh;
    if (!cover && sh.visible) {
      // a second block within the glow keeps the first entry (and its own material) and only extends it (review 3d-r1 M-1)
      const g = this.glows.find((x) => x.m === sh);
      if (g) g.until = now + GLOW_MS; else { this.glows.push({ m: sh, mat: sh.material, until: now + GLOW_MS }); sh.material = this.glow; }
    }
    if (!lever) { this.setLever(null); this.bump = null; return; } // the breaker blocks it, not a shutter (review 3d-r1 M-2)
    if (!cover) {
      this.lever.position.copy(SOCKET(fn, shaft)).add(new THREE.Vector3(0, 0, 0.03)); // cannot go in
      this.lever.rotation.set(0, 0, 0); this.lever.visible = true;
      this.leverAt = { j, base: this.anim[j]!.shaft, held: true };
    }
    this.bump = reduced ? null : { t0: now, j, cover };
  }

  get moving() { return !!this.bump || this.glows.length > 0 || this.alerts.length > 0; }

  /** Ease toward the targets; true while anything still moves. */
  tick(dt: number, now: number, reduced: boolean): boolean {
    let busy = false;
    const r = this.r;
    FNS.forEach((fn, j) => {
      const t = this.target[j]; if (!t) return;
      const a = this.anim[j]!, P = r.fns[fn];
      const step = (cur: number, to: number) => (reduced ? to : approach(cur, to, dt, this.rate));
      a.shaft = step(a.shaft, t.shaft); a.cover = step(a.cover, t.cover); a.test = step(a.test, t.test);
      P.shaft.rotation.x = -a.shaft; // the shaft turns the blades from the front (+z) toward the top (+y)
      P.bar.rotation.z = a.shaft;
      P.cover.rotation.y = a.cover;
      P.test.rotation.x = a.test;
      if (a.shaft !== t.shaft || a.cover !== t.cover || a.test !== t.test) busy = true;
    });
    // the lever turns with its shaft (×1.5, so a 60° shaft step reads as a firm turn of the handle)
    const L = this.leverAt;
    this.lever.visible = !!L && !this.hideLever;
    if (L && !L.held) this.lever.rotation.z = -(this.anim[L.j]!.shaft - L.base) * 1.5;
    const g = this.gauge; g.cur = reduced ? g.to : approach(g.cur, g.to, dt, 4); r.needle.rotation.z = -g.cur; if (g.cur !== g.to) busy = true;
    const b = this.bump;
    if (b) {
      const k = Math.min(1, (now - b.t0) / BUMP_MS), s = Math.sin(Math.PI * k);
      if (b.cover) r.fns[FNS[b.j]!].cover.rotation.y = this.anim[b.j]!.cover - 0.07 * s;
      else { this.lever.position.z = (L ? SOCKET(FNS[L.j]!, 'main').z : this.lever.position.z) + 0.03 - 0.022 * s; this.lever.rotation.z = 0.14 * Math.sin(2 * Math.PI * k); }
      if (k >= 1) { this.bump = null; if (b.cover) r.fns[FNS[b.j]!].cover.rotation.y = this.anim[b.j]!.cover; }
      busy = true;
    }
    if (this.glows.length) {
      this.glows = this.glows.filter((x) => { if (now >= x.until) { x.m.material = x.mat; return false; } return true; });
      busy = true;
    }
    if (this.alerts.length) {
      this.alerts = this.alerts.filter((a) => { if (now >= a.until) { a.obj.visible = false; return false; } return true; });
      busy = true;
    }
    return busy;
  }

  /** Put every glowing shutter back to its own material (before dispose). */
  reset() { for (const x of this.glows) x.m.material = x.mat; this.glows = []; }
}
