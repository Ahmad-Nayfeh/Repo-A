import * as THREE from 'three';
import { declutter, PIN_GAP } from './declutter';

/**
 * The numbered part pins of a gallery exhibit (D-096 B1, M-1), shared by the four exhibit scenes:
 * - main parts only by default (about five, `main`), every part with «كل الأجزاء» (`all`); the selected part and the
 *   tour's part always show;
 * - the scene decides first whether a pin can show at all (on stage, not cut away, not behind the model);
 * - the declutter rule (src/three/declutter.ts) keeps every shown target ≥ 50 px (48 px pins, D-104) from every other: a crowded pin moves to
 *   a free point with a leader line back to its anchor, or hides (the parts list still lists it).
 * A hidden pin is `visibility: hidden` and blurred, so Tab never lands on a pin that is not drawn.
 */
export interface Pinned { id: string; el: HTMLElement; world: THREE.Vector3 }

export class SpotLayer {
  all = false;
  selected: string | null = null;
  tour: string | null = null;
  /** false while a switching sequence runs: no pin covers the socket, padlock or lamps the step is about (review 3d-r2 M-2) */
  pins = true;
  private ndc = new THREE.Vector3();

  constructor(private camera: THREE.Camera, private canvas: HTMLCanvasElement, private main: ReadonlySet<string> | null) {}
  /** The pinned set changes with the exhibit's state (the exploded view pins one part per moved group, D-102). */
  setMain(main: ReadonlySet<string> | null) { this.main = main; }

  /** Place the pins for this frame; `can` says whether the scene would draw a pin at all. */
  place<P extends Pinned>(items: readonly P[], can: (p: P) => boolean) {
    const W = this.canvas.clientWidth, H = this.canvas.clientHeight;
    const cand = items.map((p, i) => ({ p, i, ok: this.pins && can(p) && (this.all || !this.main || this.main.has(p.id) || p.id === this.selected || p.id === this.tour) }));
    const pins = cand.filter((c) => c.ok).map((c) => {
      const q = this.ndc.copy(c.p.world).project(this.camera);
      const pri = c.p.id === this.selected || c.p.id === this.tour ? 0 : this.main?.has(c.p.id) ? 1 : 2;
      return { id: c.p.id, x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H, pri };
    });
    const { placed } = W && H ? declutter(pins, { w: W, h: H, gap: PIN_GAP }) : { placed: [] };
    const at = new Map(placed.map((p) => [p.id, p]));
    for (const p of items) {
      const q = at.get(p.id);
      setShown(p.el, !!q);
      const el = p.el;
      let lead = el.querySelector<HTMLElement>('.lead');
      if (!q || !q.moved) {
        if (el.style.marginLeft) { el.style.marginLeft = ''; el.style.marginTop = ''; }
        el.classList.remove('rmu-callout'); lead?.remove();
        continue;
      }
      const dx = q.x - q.ax, dy = q.y - q.ay;
      el.style.marginLeft = `${dx}px`; el.style.marginTop = `${dy}px`;
      el.classList.add('rmu-callout');
      if (!lead) { lead = document.createElement('i'); lead.className = 'lead'; lead.setAttribute('aria-hidden', 'true'); el.prepend(lead); }
      lead.style.width = `${Math.hypot(dx, dy)}px`;
      lead.style.transform = `rotate(${Math.atan2(-dy, -dx)}rad)`;
    }
  }
}

/** Show or hide a pin; a hidden pin loses focus and leaves the tab order (visibility: hidden). */
export function setShown(el: HTMLElement, show: boolean) {
  const hidden = el.dataset.hidden === '1';
  if (show !== hidden) return;
  el.dataset.hidden = show ? '' : '1';
  el.style.visibility = show ? '' : 'hidden';
  if (!show && document.activeElement === el) el.blur();
}
