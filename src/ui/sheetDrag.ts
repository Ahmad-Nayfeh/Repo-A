/**
 * Drag a bottom sheet down to close it (D-104, review mobile-d098-r1 M-8): a downward drag of more than 80 px that
 * starts on the handle or the sheet's header closes it; a shorter one springs back. Touch and pen only (a mouse uses
 * the close button or Escape). The close button inside the header is not a drag start.
 */
const CLOSE_PX = 80;

export function sheetDrag(onClose: () => void) {
  let y0: number | null = null;
  let id = -1;
  const sheet = (e: PointerEvent) => (e.currentTarget as HTMLElement).closest('dialog') as HTMLElement | null;
  return {
    onPointerDown(e: PointerEvent) {
      if (e.pointerType === 'mouse' || (e.target as Element).closest('button, a')) return;
      y0 = e.clientY; id = e.pointerId;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    onPointerMove(e: PointerEvent) {
      if (y0 === null || e.pointerId !== id) return;
      const d = sheet(e); if (d) d.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`;
    },
    onPointerUp(e: PointerEvent) {
      if (y0 === null || e.pointerId !== id) return;
      const dy = e.clientY - y0; y0 = null;
      const d = sheet(e); if (d) d.style.transform = '';
      if (dy > CLOSE_PX) onClose();
    },
    onPointerCancel(e: PointerEvent) { y0 = null; const d = sheet(e); if (d) d.style.transform = ''; },
  };
}
