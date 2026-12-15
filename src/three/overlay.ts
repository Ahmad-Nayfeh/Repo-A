import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

/**
 * HTML overlay of the 3D kit (D-052, research/X2 §2.6–2.7, §3.5). Labels are real DOM, so the browser shapes Arabic,
 * applies bidi, the app's fonts and font scaling, and screen readers and the keyboard reach them.
 * - `Overlay.hotspot()`: a focusable button-like label anchored to a 3D point; Enter or Space activates it.
 * - `TextAlt`: the text alternative every 3D scene must have: a visually hidden state table, and a polite live
 *   region that announces state changes.
 * Keep ≤ 30 visible labels per view (DOM layout cost per frame).
 */
export interface Hotspot {
  id: string;
  /** anchor in world units */
  at: THREE.Vector3;
  className?: string;
  /** accessible name; the visible content is set by the scene (innerHTML or text) */
  label?: string;
  onActivate: (id: string) => void;
  onFocus?: (id: string) => void;
}

export class Overlay {
  readonly el: HTMLElement;
  readonly group = new THREE.Group();
  private css = new CSS2DRenderer();
  private spots = new Map<string, { el: HTMLElement; obj: CSS2DObject }>();

  constructor(host: HTMLElement, w: number, h: number) {
    this.css.setSize(w, h);
    this.el = this.css.domElement;
    Object.assign(this.el.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
    this.el.dir = 'ltr'; // CSS2D positions from the top-left corner; RTL pages would anchor labels to the right
    host.appendChild(this.el);
  }

  hotspot(h: Hotspot): HTMLElement {
    const el = document.createElement('div');
    if (h.className) el.className = h.className;
    el.dataset.id = h.id; el.setAttribute('role', 'button'); el.tabIndex = 0;
    if (h.label) el.setAttribute('aria-label', h.label);
    el.addEventListener('click', (e) => { e.stopPropagation(); h.onActivate(h.id); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h.onActivate(h.id); } });
    if (h.onFocus) el.addEventListener('focus', () => h.onFocus!(h.id));
    const obj = new CSS2DObject(el); obj.position.copy(h.at);
    this.group.add(obj);
    this.spots.set(h.id, { el, obj });
    return el;
  }
  get(id: string): HTMLElement | undefined { return this.spots.get(id)?.el; }
  /** Move a hotspot's anchor (a part that moves, such as an exploded view's groups, D-102). */
  move(id: string, at: THREE.Vector3) { this.spots.get(id)?.obj.position.copy(at); }

  render(scene: THREE.Scene, camera: THREE.Camera) { this.css.render(scene, camera); }
  setSize(w: number, h: number) { this.css.setSize(w, h); }
  dispose() { this.group.clear(); this.spots.clear(); this.el.remove(); }
}

const HIDDEN: Partial<CSSStyleDeclaration> = {
  position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', clipPath: 'inset(50%)', whiteSpace: 'nowrap', margin: '-1px', padding: '0', border: '0',
};

export class TextAlt {
  readonly table: HTMLTableElement;
  readonly live: HTMLElement;
  private lastRows = '';

  constructor(host: HTMLElement, caption: string) {
    this.table = document.createElement('table');
    this.table.className = 'c3-alt';
    Object.assign(this.table.style, HIDDEN);
    this.table.createCaption().textContent = caption;
    this.live = document.createElement('p');
    this.live.className = 'c3-live';
    this.live.setAttribute('aria-live', 'polite'); this.live.setAttribute('role', 'status');
    Object.assign(this.live.style, HIDDEN);
    host.append(this.table, this.live);
  }

  /** Replace the state table (head row + one row per part). No DOM work when nothing changed. */
  rows(head: string[], rows: string[][]) {
    const key = JSON.stringify([head, rows]);
    if (key === this.lastRows) return;
    this.lastRows = key;
    const cap = this.table.caption!;
    this.table.replaceChildren(cap);
    const th = this.table.createTHead().insertRow();
    for (const h of head) { const c = document.createElement('th'); c.scope = 'col'; c.textContent = h; th.appendChild(c); }
    const tb = this.table.createTBody();
    for (const r of rows) {
      const tr = tb.insertRow();
      r.forEach((v, i) => { const c = document.createElement(i === 0 ? 'th' : 'td'); if (i === 0) (c as HTMLTableCellElement).scope = 'row'; c.textContent = v; tr.appendChild(c); });
    }
  }

  /** Announce a change politely (screen readers read it after the current speech). */
  announce(msg: string) { if (msg) this.live.textContent = msg; }

  dispose() { this.table.remove(); this.live.remove(); }
}
