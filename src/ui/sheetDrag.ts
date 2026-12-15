import { useMemo, useRef } from 'preact/hooks';

/**
 * Drag a bottom sheet down to close it (D-104, review mobile-d098-r1 M-8): a downward drag of more than 80 px that
 * starts on the handle or the sheet's header closes it; a shorter one springs back. Touch and pen only (a mouse uses
 * the close button or Escape). The close button inside the header is not a drag start.
 * The handlers live across renders (review d104-r1 m-1), and release is animated: the sheet springs back or slides out
 * in 0.18 s, and the backdrop lightens with the drag (m-2); with reduced motion both are cuts.
 */
const CLOSE_PX = 80;
const MS = 180;

export function useSheetDrag(onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  return useMemo(() => {
    let y0: number | null = null;
    let id = -1;
    const sheet = (e: PointerEvent) => (e.currentTarget as HTMLElement).closest('dialog') as HTMLElement | null;
    const still = () => document.documentElement.dataset.motion === 'reduce';
    const move = (d: HTMLElement, dy: number, ms: number) => {
      d.style.transition = ms ? `transform ${ms}ms ease-out` : 'none';
      d.style.transform = dy ? `translateY(${dy}px)` : '';
      d.style.setProperty('--drag', String(Math.min(1, dy / Math.max(1, d.offsetHeight))));
    };
    return {
      onPointerDown(e: PointerEvent) {
        if (e.pointerType === 'mouse' || (e.target as Element).closest('button, a')) return;
        y0 = e.clientY; id = e.pointerId;
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      },
      onPointerMove(e: PointerEvent) {
        if (y0 === null || e.pointerId !== id) return;
        const d = sheet(e); if (d) move(d, Math.max(0, e.clientY - y0), 0);
      },
      onPointerUp(e: PointerEvent) {
        if (y0 === null || e.pointerId !== id) return;
        const dy = e.clientY - y0; y0 = null;
        const d = sheet(e);
        if (dy <= CLOSE_PX) { if (d) move(d, 0, still() ? 0 : MS); return; }
        if (!d || still()) { close.current(); return; }
        move(d, d.offsetHeight, MS);
        setTimeout(() => close.current(), MS);
      },
      onPointerCancel(e: PointerEvent) { y0 = null; const d = sheet(e); if (d) move(d, 0, 0); },
    };
  }, []);
}
