import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

/**
 * One type scale (D-078, review design-r1 I12): page text uses the five tokens --fs-1…5. A raw rem size in the shared
 * stylesheets is a regression. Allowed: display sizes above 1.5rem (results stars), em sizes relative to their parent
 * (code, formulas) and px sizes, which only appear in SVG and 3D label rules where px are the drawing's units.
 */
const FILES = ['src/styles.css', 'src/map/map.css', 'src/review/review.css'];

describe('type scale', () => {
  for (const f of FILES) {
    it(`${f}: no raw rem font size below the display sizes`, () => {
      const css = readFileSync(f, 'utf8');
      const bad = [...css.matchAll(/font(?:-size)?:\s*(?:\d{3}\s+)?(\d*\.?\d+)rem/g)].filter((m) => Number(m[1]) <= 1.5).map((m) => m[0]);
      expect(bad).toEqual([]);
    });
  }
});
