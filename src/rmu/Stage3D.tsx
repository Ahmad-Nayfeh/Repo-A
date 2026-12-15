import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { lang, t } from '../i18n/i18n';
import { bidi } from '../lab/kit/teach';
import { Icon } from '../ui/icons';
import { useSheetDrag } from '../ui/sheetDrag';
import { Tap3D } from './Tap3D';
import { tourStep, TOUR_OFF, type Text, type Tour, type TourAction, type TourState, type TourStop } from './tour';

/**
 * The 3D stage of every exhibit and field page (D-096 B1/B3). Nothing here imports three.js.
 * - The stage is full width and square on phones, near the top of the page (src/mobile.css).
 * - One finger scrolls the page past the model until «تدوير» is on (no scroll trap); mouse and keyboard always work.
 * - Large buttons under the stage (≥ 44 px): rotate (phones), zoom in, zoom out, back to the first view, all parts, tour.
 * - The guided tour: a caption card with Back and Next under the stage; each stop moves the camera (a cut under
 *   reduced motion) and pins its part.
 * - On phones a part's card opens in a bottom sheet (the lab kit's modal sheet); on wider screens it stays in the column.
 */
const tx = (s: Text) => s[lang.value === 'ar' ? 'ar' : 'en'];
const T = (ar: string, en: string): Text => ({ ar, en });

export const STAGE_UI = {
  rotate: T('تدوير', 'Rotate'),
  rotateOn: T('التدوير مفعَّل: اسحب بإصبع لتدوير المجسّم، وبإصبعين للتقريب. اضغط «تدوير» مرة أخرى لتعود الصفحة إلى التمرير.', 'Rotation is on: drag with one finger to turn the model, two fingers to zoom. Tap "Rotate" again to scroll the page.'),
  rotateOff: T('التمرير مفعَّل: الإصبع على المجسّم يمرّر الصفحة.', 'Scrolling is on: a finger on the model scrolls the page.'),
  zoomIn: T('تقريب', 'Zoom in'),
  zoomOut: T('تبعيد', 'Zoom out'),
  reset: T('المنظر الأول', 'First view'),
  all: T('كل الأجزاء', 'All parts'),
  allOn: T('تظهر الآن أرقام كل الأجزاء على المجسّم.', 'Every part number now shows on the model.'),
  allOff: T('تظهر الآن الأجزاء الرئيسية فقط.', 'Only the main parts show now.'),
  tour: T('جولة إرشادية', 'Guided tour'),
  tourStop: T('المحطة {n} من {of}', 'Stop {n} of {of}'),
  prev: T('السابقة', 'Back'),
  next: T('التالية', 'Next'),
  finish: T('إنهاء الجولة', 'End the tour'),
  end: T('أغلق الجولة', 'Close the tour'),
  tools: T('أدوات المجسّم', 'Model controls'),
  close: T('أغلق', 'Close'),
  // exploded view (D-102)
  exHead: T('المنظر المفكوك', 'Exploded view'),
  exOn: T('فكّ الأجزاء', 'Take apart'),
  exOff: T('أعد التركيب', 'Put back together'),
  exSayOn: T('تتباعد الأجزاء الرئيسية الآن. الأرقام على المجسّم هي أرقام قائمة الأجزاء.', 'The main parts are moving apart. The numbers on the model are those of the parts list.'),
  exSayOff: T('تعود الأجزاء الآن إلى أماكنها.', 'The parts are going back into place.'),
  exList: T('الأجزاء بترتيبها حين تتباعد', 'The parts in their order when apart'),
  exNums: T('على المجسّم', 'on the model'),
  exGloss: T('تعريف الأجزاء الرئيسية في المسرد', 'The main parts are defined in the glossary'),
};
export const fmtN = (s: string, n: number, of: number) => s.replace('{n}', String(n)).replace('{of}', String(of));

/** What the page asks of any exhibit scene. */
export interface Exhibit3D {
  zoom(f: number): void;
  reset(): void;
  setTouchRotate(on: boolean): void;
  showAll(on: boolean): void;
  select(id: string | null): void;
  tourTo(s: TourStop | null): void;
  announce(msg: string): void;
}

/**
 * The page's view of a scene for the stage buttons; `onStop` lets the page follow a tour stop's state (its cutaway,
 * explode or doors control), so the page's own controls always show what the model shows.
 */
export function useExhibit(scene: Exhibit3D | null, onStop?: (s: TourStop | null) => void): Exhibit3D | null {
  const ref = useRef(onStop);
  ref.current = onStop;
  return useMemo(() => scene && {
    zoom: (f: number) => scene.zoom(f), reset: () => scene.reset(), setTouchRotate: (on: boolean) => scene.setTouchRotate(on),
    showAll: (on: boolean) => scene.showAll(on), select: (id: string | null) => scene.select(id), announce: (m: string) => scene.announce(m),
    tourTo: (s: TourStop | null) => { ref.current?.(s); scene.tourTo(s); },
  }, [scene]);
}

const svg = (d: string) => <svg class="ico" width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>;
const I = {
  plus: svg('M12 5v14M5 12h14'),
  minus: svg('M5 12h14'),
  reset: svg('M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4'),
  rotate: svg('M12 4c4.4 0 8 1.8 8 4s-3.6 4-8 4-8-1.8-8-4M4 8v1M16 15l4 1-1 4M20 16c-2 2-4.9 3-8 3-4.4 0-8-2-8-4.5'),
  pins: svg('M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10zM12 9v4M10 11h4'),
};

export function StageBox({ host, state, label, onStart, scene, tour, all, onAll, busy, after, children }: {
  host: { current: HTMLDivElement | null };
  state: string;
  label: string;
  onStart: () => void;
  scene: Exhibit3D | null;
  tour?: Tour;
  all?: boolean;
  onAll?: (on: boolean) => void;
  /** the page runs something else on the model (a switching sequence): the tour closes */
  busy?: boolean;
  /** messages inside the stage (loading, no WebGL) */
  children?: ComponentChildren;
  /** a panel that drives the model (the switching sequence): under the stage, which stays on screen on phones */
  after?: ComponentChildren;
}) {
  const [rotate, setRotate] = useState(false);
  const [ts, setTs] = useState<TourState>(TOUR_OFF);
  const n = tour?.stops.length ?? 0;
  // a new scene (language change, tee change) starts in scroll mode with the tour closed
  useEffect(() => { setRotate(false); setTs(TOUR_OFF); }, [scene]);
  useEffect(() => { if (busy && ts.on) { setTs(TOUR_OFF); scene?.tourTo(null); } }, [busy]);
  const act = (a: TourAction) => {
    const next = tourStep(ts, a, n);
    setTs(next);
    const stop = next.on ? tour!.stops[next.i]! : null;
    scene?.tourTo(stop);
    if (stop) scene?.announce(`${fmtN(tx(STAGE_UI.tourStop), next.i + 1, n)}. ${tx(stop.caption)}`);
  };
  // phones: the stage sticks at the top; bring the caption card right under it on every stop (review 3d-r1 I-4)
  const tourRef = useRef<HTMLElement>(null);
  useEffect(() => { if (ts.on) underStage(tourRef.current); }, [ts.on, ts.i]);
  const toggleRotate = () => { const on = !rotate; setRotate(on); scene?.setTouchRotate(on); scene?.announce(tx(on ? STAGE_UI.rotateOn : STAGE_UI.rotateOff)); };
  const stop = ts.on && tour ? tour.stops[ts.i] : null;
  return (
    // guided (a tour or a sequence running): on phones the stage sticks to the top while the caption scrolls under it
    <div class={`rmu-stagebox${ts.on || busy ? ' guided' : ''}`}>
      <div class={`rmu-stage${rotate ? ' rotating' : ''}`} dir="ltr">
        <div class="rmu-host" ref={host} role="group" aria-label={label} />
        {state === 'tap' && <Tap3D onStart={onStart} />}
        {children}
      </div>
      {scene && (
        <div class="rmu-stagebar" role="group" aria-label={tx(STAGE_UI.tools)} data-test="stagebar">
          <button type="button" class={`rmu-sb-rotate${rotate ? ' on' : ''}`} aria-pressed={rotate} onClick={toggleRotate} data-test="stage-rotate">{I.rotate}<span>{tx(STAGE_UI.rotate)}</span></button>
          <button type="button" class="rmu-sb-icon" onClick={() => scene.zoom(0.8)} aria-label={tx(STAGE_UI.zoomIn)} title={tx(STAGE_UI.zoomIn)} data-test="stage-zoomin">{I.plus}</button>
          <button type="button" class="rmu-sb-icon" onClick={() => scene.zoom(1.25)} aria-label={tx(STAGE_UI.zoomOut)} title={tx(STAGE_UI.zoomOut)} data-test="stage-zoomout">{I.minus}</button>
          <button type="button" class="rmu-sb-icon" onClick={() => { if (ts.on) act('end'); scene.reset(); }} aria-label={tx(STAGE_UI.reset)} title={tx(STAGE_UI.reset)} data-test="stage-reset">{I.reset}</button>
          {onAll && <button type="button" class={all ? 'on' : ''} aria-pressed={!!all} onClick={() => { onAll(!all); scene.announce(tx(!all ? STAGE_UI.allOn : STAGE_UI.allOff)); }} data-test="stage-all">{I.pins}<span>{tx(STAGE_UI.all)}</span></button>}
          {tour && !ts.on && <button type="button" onClick={() => act('start')} data-test="tour-start"><Icon name="play" size={16} /><span>{tx(STAGE_UI.tour)}</span></button>}
        </div>
      )}
      {stop && (
        <section class="rmu-tour" ref={tourRef} aria-label={tx(STAGE_UI.tour)} data-test="tour">
          <p class="eyebrow" data-test="tour-count">{fmtN(tx(STAGE_UI.tourStop), ts.i + 1, n)}</p>
          <p class="rmu-tour-cap" data-test="tour-caption">{bidi(tx(stop.caption))}</p>
          <div class="rmu-tour-btns">
            <button type="button" onClick={() => act('prev')} disabled={ts.i === 0} data-test="tour-prev"><Icon name="chev" size={16} class="flip-rtl back-chev" /> {tx(STAGE_UI.prev)}</button>
            <button type="button" class="primary" onClick={() => act('next')} data-test="tour-next">{tx(ts.i + 1 >= n ? STAGE_UI.finish : STAGE_UI.next)} <Icon name="chev" size={16} class="flip-rtl" /></button>
            <button type="button" class="ghost" onClick={() => act('end')} aria-label={tx(STAGE_UI.end)} title={tx(STAGE_UI.end)} data-test="tour-end"><Icon name="x" size={18} /></button>
          </div>
        </section>
      )}
      {after}
    </div>
  );
}

/** Phones, guided mode: scroll a panel so it starts right under the stuck stage (no-op on wider screens). */
export function underStage(el: HTMLElement | null) {
  if (!el || typeof matchMedia !== 'function' || !matchMedia('(max-width: 720px)').matches) return;
  const stage = el.closest('.rmu-stagebox')?.querySelector<HTMLElement>('.rmu-stage');
  if (!stage) return;
  const stuck = parseFloat(getComputedStyle(stage).top) || 0; // the status bar's inset in the Android app (D-098)
  const top = el.getBoundingClientRect().top + scrollY - stage.offsetHeight - stuck - 8;
  const reduce = document.documentElement.dataset.motion === 'reduce';
  scrollTo({ top: Math.max(0, top), behavior: reduce ? 'instant' : 'smooth' });
}

/**
 * Phones (≤ 600 px): the page intro moves under the stage (review 3d-r1 I-6), so the model and the first row of its
 * buttons are in the first screen. The head's copy is hidden there (display: none, so a screen reader meets one copy).
 */
export function PhoneIntro({ children }: { children: ComponentChildren }) {
  return <p class="ds-sub rmu-intro-phone" data-test="intro-phone">{children}</p>;
}

/** Phones (≤ 720 px): part cards open in a bottom sheet. */
export function usePhone(): boolean {
  const q = '(max-width: 720px)';
  const [m, setM] = useState(() => typeof matchMedia === 'function' && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia(q), on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

/** Bottom sheet on phones (the lab kit's modal sheet, its classes and behaviour; Escape and the button close it, and the
 * browser returns focus to the control that opened it). */
function Sheet({ title, onClose, back, children }: { title: string; onClose: () => void; back?: string; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useSheetDrag(() => close());
  // the control that opened the sheet (a pin or a parts-list button) gets the focus back when it closes (review 3d-r1 I-5)
  const opener = useRef<HTMLElement | null>(typeof document !== 'undefined' ? document.activeElement as HTMLElement | null : null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal?.(); }, []);
  const close = () => {
    const o = opener.current;
    onClose();
    requestAnimationFrame(() => {
      const shown = o && o.isConnected && o !== document.body && getComputedStyle(o).visibility !== 'hidden';
      const el = shown ? o : back ? document.querySelector<HTMLElement>(back) : null;
      el?.focus();
    });
  };
  return (
    <dialog ref={ref} class="sheet rmu-sheet" onClose={close} onCancel={(e) => { e.preventDefault(); close(); }} aria-label={title} data-test="part-sheet">
      <span class="sheet-grab" aria-hidden="true" {...drag} />
      <div class="sheet-head" {...drag}><h2>{title}</h2><button class="ghost" onClick={close} aria-label={t('close')} data-test="sheet-close"><Icon name="x" size={18} /></button></div>
      <div class="sheet-body">{children}</div>
    </dialog>
  );
}

/** A part's card: inline in the side column on wide screens, a bottom sheet on phones. */
export function PartCard({ phone, title, onClose, back, children, cls = '' }: { phone: boolean; title: string; onClose: () => void; back?: string; children: ComponentChildren; cls?: string }) {
  if (phone) return <Sheet title={title} onClose={onClose} back={back}><div class={`rmu-card rmu-card-sheet ${cls}`} data-test="part-card">{children}</div></Sheet>;
  return <div class={`rmu-card ${cls}`} data-test="part-card">{children}</div>;
}

/**
 * Bring the stage back on screen when a control below it changes the model (the exploded view, D-102): the stage draws
 * only while it is visible, so a learner who pressed the button far below it would otherwise miss the motion.
 */
export function showStage(host: HTMLElement | null) {
  const stage = host?.closest('.rmu-stage') as HTMLElement | null;
  if (!stage || typeof innerHeight !== 'number') return;
  const r = stage.getBoundingClientRect();
  if (r.top >= -r.height / 3 && r.bottom <= innerHeight + r.height / 3) return;
  const reduce = document.documentElement.dataset.motion === 'reduce';
  scrollTo({ top: Math.max(0, r.top + scrollY - 72), behavior: reduce ? 'instant' : 'smooth' });
}

/** One part group of an exploded view: its name, the numbers of the listed parts that move with it, its glossary term. */
export interface ExItem { id: string; name: Text; nums: number[] }

/**
 * The exploded view's control and its text equivalent (D-102): one button that takes the main parts apart along the
 * exhibit's axis and puts them back, and the ordered list of the groups as they stand when apart, each with the
 * numbers it carries on the model. The list is always in the page, so a keyboard or screen-reader user meets the same
 * parts in the same order; the glossary defines each name.
 */
export function ExplodePanel({ on, onToggle, axis, items, disabled }: { on: boolean; onToggle: () => void; axis: Text; items: ExItem[]; disabled?: boolean }) {
  return (
    <section class="rmu-ex" aria-labelledby="rmu-ex-h" data-test="explode-panel">
      <h3 id="rmu-ex-h">{bidi(tx(STAGE_UI.exHead))}</h3>
      <p class="small">{bidi(tx(axis))}</p>
      <button type="button" class={on ? 'on' : ''} aria-pressed={on} onClick={onToggle} disabled={disabled} data-test="explode">{bidi(tx(on ? STAGE_UI.exOff : STAGE_UI.exOn))}</button>
      <p class="small muted rmu-ex-cap">{bidi(tx(STAGE_UI.exList))}</p>
      <ol class="rmu-ex-list" data-test="ex-list">
        {items.map((it) => <li key={it.id} data-ex={it.id}>{bidi(tx(it.name))}{it.nums.length > 0 && <span class="muted"> ({bidi(`${tx(STAGE_UI.exNums)}: ${it.nums.join(', ')}`)})</span>}</li>)}
      </ol>
      <p class="small rmu-ex-gl"><a href="#/glossary" data-test="ex-gloss">{bidi(tx(STAGE_UI.exGloss))}</a></p>
    </section>
  );
}
