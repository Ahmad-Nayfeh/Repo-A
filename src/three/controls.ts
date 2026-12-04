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
 */
export class CameraRig {
  private tween: { from: THREE.Vector3; to: THREE.Vector3; camFrom: THREE.Vector3; camTo: THREE.Vector3; t0: number; ms: number } | null = null;
  private sph = new THREE.Spherical();
  private off = new THREE.Vector3();

  constructor(
    readonly camera: THREE.PerspectiveCamera,
    readonly controls: OrbitControls,
    private stage: Stage,
    private opts: { home: () => void; label?: string },
  ) {
    controls.addEventListener('change', stage.invalidate);
    controls.addEventListener('start', stage.wake);
    const cv = stage.canvas;
    cv.tabIndex = 0;
    if (opts.label) { cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', opts.label); } // it takes its own keys
    cv.addEventListener('keydown', this.onKey);
    stage.onFrame((f) => {
      const moving = this.step(f.now);
      return this.controls.update() || moving; // update() is true while damping still moves the camera
    });
  }

  get flying() { return !!this.tween; }

  /** Fly the camera to `camTo` looking at `target` (cut under reduced motion). */
  flyTo(camTo: THREE.Vector3, target: THREE.Vector3, ms = 900) {
    if (this.stage.reduced || ms <= 0) {
      this.tween = null; this.controls.target.copy(target); this.camera.position.copy(camTo); this.controls.update();
    } else this.tween = { from: this.controls.target.clone(), to: target.clone(), camFrom: this.camera.position.clone(), camTo: camTo.clone(), t0: performance.now(), ms };
    this.stage.wake();
  }
  /** Place the camera at once (cancels a flight). */
  jump(camTo: THREE.Vector3, target: THREE.Vector3) { this.tween = null; this.controls.target.copy(target); this.camera.position.copy(camTo); this.controls.update(); this.stage.wake(); }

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
  private settle() { this.tween = null; this.controls.update(); this.stage.wake(); }

  private onKey = (e: KeyboardEvent) => {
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
    this.stage.canvas.removeEventListener('keydown', this.onKey);
    this.controls.dispose();
  }
}
