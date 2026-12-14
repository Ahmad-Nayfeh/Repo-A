import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Stage } from './stage';

/**
 * Camera rig of the 3D kit (D-052): wraps three's OrbitControls or MapControls (touch: one finger rotates or pans,
 * two fingers zoom; mouse: drag and wheel) and adds what the library leaves to the app:
 * - keyboard on the canvas (it gets tabIndex 0): arrows orbit, Shift+arrows move, + / − (and PageUp / PageDown)
 *   zoom, Home calls `home()`. Steps are instant (no tween), so they suit reduced motion as they are. Left and right
 *   are physical, not mirrored in RTL (research/X2 §3.4).
 * - `flyTo()`: a 0.9 s eased camera flight driven by the stage's on-demand loop; under reduced motion it cuts.
 * - control damping keeps the stage loop alive until it settles (`update()` returns true while moving).
 * - phones (D-096): one finger on the stage scrolls the page (`touch-action: pan-y`, the controls ignore touch) until
 *   the learner turns rotation on (`setTouchRotate(true)`, the stage's «تدوير» button); mouse, pen and keyboard always
 *   work. No scroll trap: a finger that lands on the model never holds the page.
 * - `idleSpin()`: a short, slow turntable after load (±6° over 8 s), medium and high tiers only, never under reduced
 *   motion; any input stops it.
 */
export class CameraRig {
  private tween: { from: THREE.Vector3; to: THREE.Vector3; camFrom: THREE.Vector3; camTo: THREE.Vector3; t0: number; ms: number } | null = null;
  private sph = new THREE.Spherical();
  private off = new THREE.Vector3();
  private spin: { t0: number; ms: number; amp: number; theta: number } | null = null;
  /** touch rotates the model (true) or scrolls the page (false, the default) */
  touchRotate = false;

  constructor(
    readonly camera: THREE.PerspectiveCamera,
    readonly controls: OrbitControls,
    private stage: Stage,
    private opts: { home: () => void; label?: string; /** exhibits (D-096): touch scrolls the page until rotation is on */ touchGate?: boolean },
  ) {
    controls.addEventListener('change', stage.invalidate);
    controls.addEventListener('start', stage.wake);
    controls.addEventListener('start', this.stopSpin);
    const cv = stage.canvas;
    // runs before the controls' own listener (capture on the host): a touch while rotation is off goes to the page
    stage.host.addEventListener('pointerdown', this.onPointer, true);
    if (opts.touchGate) this.setTouchRotate(false); else this.touchRotate = true; // the city keeps its touch controls
    cv.tabIndex = 0;
    if (opts.label) { cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', opts.label); } // it takes its own keys
    cv.addEventListener('keydown', this.onKey);
    stage.onFrame((f) => {
      const moving = this.step(f.now) || this.stepSpin(f.now);
      return this.controls.update() || moving; // update() is true while damping still moves the camera
    });
  }

  get flying() { return !!this.tween; }
  get spinning() { return !!this.spin; }

  /** Phones: let one finger rotate the model (true) or scroll the page past it (false). */
  setTouchRotate(on: boolean) {
    this.touchRotate = on;
    // OrbitControls sets touch-action: none on connect; pan-y hands vertical drags back to the page
    this.stage.canvas.style.touchAction = on ? 'none' : 'pan-y pinch-zoom'; // the page can still be zoomed (review 3d-r1 M-10)
    this.stage.host.dataset.rotate = on ? '1' : '0';
  }
  private onPointer = (e: PointerEvent) => {
    this.stopSpin();
    this.controls.enabled = e.pointerType !== 'touch' || this.touchRotate;
  };

  /** A slow turntable after load: the camera swings ±`deg` about the target over `ms` and ends where it began. */
  idleSpin(ms = 8000, deg = 6) {
    if (this.stage.reduced || this.stage.tier === 'low') return;
    this.off.copy(this.camera.position).sub(this.controls.target);
    this.sph.setFromVector3(this.off);
    this.spin = { t0: performance.now(), ms, amp: THREE.MathUtils.degToRad(deg), theta: this.sph.theta };
    this.stage.wake();
  }
  stopSpin = () => { this.spin = null; };
  private stepSpin(now: number): boolean {
    const s = this.spin; if (!s) return false;
    if (this.stage.reduced || this.tween) { this.spin = null; return false; }
    const k = Math.min(1, (now - s.t0) / s.ms);
    this.off.copy(this.camera.position).sub(this.controls.target);
    this.sph.setFromVector3(this.off);
    this.sph.theta = s.theta + s.amp * Math.sin(2 * Math.PI * k);
    this.camera.position.copy(this.controls.target).add(this.off.setFromSpherical(this.sph));
    if (k >= 1) this.spin = null;
    return k < 1;
  }

  /** Fly to a camera given as a direction from the target, a distance and the target (tour stops, D-096). */
  aim(dir: readonly [number, number, number], dist: number, at: readonly [number, number, number], cut = false) {
    const tgt = new THREE.Vector3(...at), pos = tgt.clone().addScaledVector(new THREE.Vector3(...dir).normalize(), dist);
    if (cut) this.jump(pos, tgt); else this.flyTo(pos, tgt);
  }

  /** Fly the camera to `camTo` looking at `target` (cut under reduced motion). */
  flyTo(camTo: THREE.Vector3, target: THREE.Vector3, ms = 900) {
    this.spin = null;
    if (this.stage.reduced || ms <= 0) {
      this.tween = null; this.controls.target.copy(target); this.camera.position.copy(camTo); this.controls.update();
    } else this.tween = { from: this.controls.target.clone(), to: target.clone(), camFrom: this.camera.position.clone(), camTo: camTo.clone(), t0: performance.now(), ms };
    this.stage.wake();
  }
  /** Place the camera at once (cancels a flight). */
  jump(camTo: THREE.Vector3, target: THREE.Vector3) { this.tween = null; this.controls.target.copy(target); this.camera.position.copy(camTo); this.controls.update(); this.stage.wake(); } // a resize re-frames without stopping the turntable

  private step(now: number): boolean {
    const tw = this.tween; if (!tw) return false;
    const k = Math.min(1, (now - tw.t0) / tw.ms), e = k * k * (3 - 2 * k);
    this.controls.target.lerpVectors(tw.from, tw.to, e); this.camera.position.lerpVectors(tw.camFrom, tw.camTo, e);
    if (k >= 1) this.tween = null;
    return k < 1;
  }

  /** Orbit by angles (radians), within the controls' polar and distance limits. */
  orbit(dTheta: number, dPhi: number) {
    const c = this.controls;
    this.off.copy(this.camera.position).sub(c.target);
    this.sph.setFromVector3(this.off);
    this.sph.theta += dTheta;
    this.sph.phi = THREE.MathUtils.clamp(this.sph.phi + dPhi, Math.max(0.01, c.minPolarAngle), Math.min(Math.PI - 0.01, c.maxPolarAngle));
    this.camera.position.copy(c.target).add(this.off.setFromSpherical(this.sph));
    this.settle();
  }
  /** Move target and camera across the ground, in screen directions (right, forward), by a fraction of the distance. */
  pan(right: number, forward: number) {
    const c = this.controls, d = this.camera.position.distanceTo(c.target);
    const r = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0).setY(0).normalize();
    const fwd = new THREE.Vector3().subVectors(c.target, this.camera.position).setY(0).normalize();
    const m = r.multiplyScalar(right * d).add(fwd.multiplyScalar(forward * d));
    c.target.add(m); this.camera.position.add(m);
    this.settle();
  }
  /** Zoom: factor < 1 moves closer. */
  dolly(factor: number) {
    const c = this.controls;
    this.off.copy(this.camera.position).sub(c.target);
    const len = THREE.MathUtils.clamp(this.off.length() * factor, c.minDistance, c.maxDistance);
    this.camera.position.copy(c.target).add(this.off.setLength(len));
    this.settle();
  }
  private settle() { this.tween = null; this.spin = null; this.controls.update(); this.stage.wake(); }

  private onKey = (e: KeyboardEvent) => {
    this.stopSpin();
    const a = Math.PI / 18; // 10° per press
    const k = e.key;
    let used = true;
    const sh = e.shiftKey;
    if (k === 'ArrowLeft') { if (sh) this.pan(-0.1, 0); else this.orbit(a, 0); }
    else if (k === 'ArrowRight') { if (sh) this.pan(0.1, 0); else this.orbit(-a, 0); }
    else if (k === 'ArrowUp') { if (sh) this.pan(0, 0.1); else this.orbit(0, -a); }
    else if (k === 'ArrowDown') { if (sh) this.pan(0, -0.1); else this.orbit(0, a); }
    else if (k === '+' || k === '=' || k === 'PageUp') this.dolly(0.8);
    else if (k === '-' || k === '_' || k === 'PageDown') this.dolly(1.25);
    else if (k === 'Home') this.opts.home();
    else used = false;
    if (used) e.preventDefault();
  };

  dispose() {
    this.controls.removeEventListener('change', this.stage.invalidate);
    this.controls.removeEventListener('start', this.stage.wake);
    this.controls.removeEventListener('start', this.stopSpin);
    this.stage.host.removeEventListener('pointerdown', this.onPointer, true);
    this.stage.canvas.removeEventListener('keydown', this.onKey);
    this.controls.dispose();
  }
}
