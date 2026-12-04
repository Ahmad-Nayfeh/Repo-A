import { describe, it, expect } from 'vitest';
import m from '../../src/lab/kit/sample.texmap';

describe('build-time MathML (D-034)', () => {
  it('TeX is converted to MathML by the Vite plugin; slots become classes', () => {
    expect(m.idmt).toMatch(/^<math display="block"/);
    expect(m.idmt).toContain('<mfrac>');
    expect(m.ik).toContain('class="slot-ik"');
    expect(m.ik).not.toContain('\\class');
  });
});
