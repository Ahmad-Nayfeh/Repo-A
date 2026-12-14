import { describe, it, expect } from 'vitest';
import { parseColour, luminance, prefersDarkIcons, rgbString, ICON_CROSSOVER } from '../../src/ui/colour';

// D-098 review r1 C-1: color-mix() surfaces compute to color(srgb …); the status bar icons must still read them right.
describe('status bar colour (D-098)', () => {
  it('reads rgb(), rgba() and color(srgb …)', () => {
    expect(parseColour('rgb(255, 246, 234)')).toEqual([255, 246, 234]);
    expect(parseColour('rgba(14, 13, 26, 0.9)')).toEqual([14, 13, 26]);
    expect(parseColour('color(srgb 0.929098 0.940863 0.966118)')).toEqual([237, 240, 246]);
    expect(parseColour('color(srgb 0.929 0.94 0.966 / 0.5)')).toEqual([237, 240, 246]);
  });
  it('a near-white raised bar gets dark icons, a night bar light icons', () => {
    expect(luminance(parseColour('color(srgb 0.929098 0.940863 0.966118)')!)).toBeGreaterThan(0.8);
    expect(prefersDarkIcons(parseColour('color(srgb 0.929098 0.940863 0.966118)')!)).toBe(true);
    expect(prefersDarkIcons(parseColour('rgb(255, 246, 234)')!)).toBe(true);
    expect(prefersDarkIcons(parseColour('rgb(14, 13, 26)')!)).toBe(false);
    expect(prefersDarkIcons(parseColour('rgb(10, 34, 70)')!)).toBe(false); // the labs' blueprint night
  });
  it('switches at the contrast crossover, and writes rgb() for theme-color', () => {
    expect(ICON_CROSSOVER).toBeCloseTo(0.179, 3);
    expect(prefersDarkIcons([128, 128, 128])).toBe(true); // luminance 0.216
    expect(prefersDarkIcons([100, 100, 100])).toBe(false); // 0.127
    expect(rgbString([237.2, 240, 246])).toBe('rgb(237, 240, 246)');
  });
});
