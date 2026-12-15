/**
 * Hotspot declutter rule (D-096, review redesign-r1 M-1). Pure: no three.js, no DOM; unit-tested in Node.
 *
 * Numbered pins on a 3D stage are 48 px tap targets (44 px until D-104). On a 360 px phone their anchors can project a few pixels apart
 * (RMU spots 10 and 13, 9 and 14, 5 and 6), so their targets overlapped and a tap could open the wrong part.
 * The rule, applied every drawn frame to the pins that are shown:
 * 1. pins are placed one by one in priority order (the selected part, then the main parts, then the list order);
 * 2. a pin stays on its anchor when that point keeps `gap` px from every pin placed before it, stays `edge` px inside
 *    the stage and outside every reserved rectangle (on-stage controls);
 * 3. otherwise it moves to the first free point on rings of `gap`, 2 × `gap` and 3 × `gap` px around its anchor
 *    (8 directions per ring, starting straight up, then clockwise), and the scene draws a leader line back to the anchor;
 * 4. a pin with no free point is not shown (it stays in the parts list, which lists every part).
 * So no two shown targets are ever closer than `gap` (≥ 48 px plus a margin), and an uncrowded pin never moves.
 */
export interface Pin { id: string; x: number; y: number; pri: number }
export interface Rect { x0: number; y0: number; x1: number; y1: number }
export interface Placed { id: string; x: number; y: number; ax: number; ay: number; moved: boolean }
export interface DeclutterOpts { w: number; h: number; gap?: number; edge?: number; reserved?: Rect[] }

export const PIN_GAP = 50; // a 48 px target plus a margin (D-104; 46 for 44 px pins before)
/** ring directions: up, up-right, right, down-right, down, down-left, left, up-left (screen y grows downward) */
const DIRS: readonly (readonly [number, number])[] = [[0, -1], [0.7071, -0.7071], [1, 0], [0.7071, 0.7071], [0, 1], [-0.7071, 0.7071], [-1, 0], [-0.7071, -0.7071]];

export function declutter(pins: readonly Pin[], o: DeclutterOpts): { placed: Placed[]; hidden: string[] } {
  const gap = o.gap ?? PIN_GAP, edge = o.edge ?? 24, res = o.reserved ?? [];
  const order = pins.map((p, i) => ({ p, i })).sort((a, b) => a.p.pri - b.p.pri || a.i - b.i);
  const placed: Placed[] = [], hidden: string[] = [];
  const free = (x: number, y: number) => {
    if (x < edge || x > o.w - edge || y < edge || y > o.h - edge) return false;
    // a pin's 48 px disc must not touch a reserved rectangle
    for (const r of res) if (x > r.x0 - gap / 2 && x < r.x1 + gap / 2 && y > r.y0 - gap / 2 && y < r.y1 + gap / 2) return false;
    for (const q of placed) if ((q.x - x) ** 2 + (q.y - y) ** 2 < gap * gap - 1e-6) return false;
    return true;
  };
  for (const { p } of order) {
    let at: [number, number] | null = free(p.x, p.y) ? [p.x, p.y] : null;
    for (let ring = 1; !at && ring <= 3; ring++) {
      for (const [dx, dy] of DIRS) {
        const x = p.x + dx * gap * ring, y = p.y + dy * gap * ring;
        if (free(x, y)) { at = [x, y]; break; }
      }
    }
    if (!at) { hidden.push(p.id); continue; }
    placed.push({ id: p.id, x: at[0], y: at[1], ax: p.x, ay: p.y, moved: at[0] !== p.x || at[1] !== p.y });
  }
  return { placed, hidden };
}
