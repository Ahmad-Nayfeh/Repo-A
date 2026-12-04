/**
 * Time-based effects of the city that must stay safe for photosensitive players (WCAG 2.3.1: no more than three
 * flashes in any one second) and switch off under reduced motion. Pure functions of animation time, unit-tested.
 */
/** Blackout flicker rate. It was 6.4 Hz (sin(t·40)); now 2.5 Hz, so at most 3 flashes in any second. */
export const FLICKER_HZ = 2.5;

/**
 * Displayed light level of a feeder group fading from `level` towards `target`. On the way down, lights dip unevenly
 * (a real blackout is not a smooth fade): ±25% at FLICKER_HZ. Reduced motion: no flicker (the caller also cuts the fade).
 */
export function blackoutLevel(level: number, target: number, t: number, reduced: boolean): number {
  if (reduced || target >= level || level <= 0.15) return level;
  return level * (0.75 + 0.25 * Math.sin(t * 2 * Math.PI * FLICKER_HZ));
}

/** Faulted-cable pulse (≈1 Hz) and crew-truck beacon (≈1.4 Hz): below the flash limit; steady under reduced motion. */
export function faultPulse(t: number, reduced: boolean): number {
  return reduced ? 2.4 : 1.2 + 1.4 * (0.5 + 0.5 * Math.sin(t * 6));
}
export function beacon(t: number, reduced: boolean): number {
  return reduced || Math.sin(t * 9) > 0 ? 6 : 0.2;
}

/** Times of the flashes (a rise followed by a fall: the peak) in a sampled series. */
export function flashPeaks(samples: { t: number; v: number }[]): number[] {
  const peaks: number[] = [];
  let dir = 0;
  for (let i = 1; i < samples.length; i++) {
    const d = samples[i]!.v - samples[i - 1]!.v;
    if (Math.abs(d) < 1e-6) continue;
    const s = Math.sign(d);
    if (dir > 0 && s < 0) peaks.push(samples[i - 1]!.t);
    dir = s;
  }
  return peaks;
}

/**
 * Flash frequency (Hz) from the mean interval between successive peaks; 0 with fewer than two peaks. A blackout lasts
 * only about half a second, so a count per one-second window cannot exceed about 3 even at 6.4 Hz: the frequency is
 * the check that sees it. Used by unit and e2e tests.
 */
export function flashHz(samples: { t: number; v: number }[]): number {
  const p = flashPeaks(samples);
  return p.length < 2 ? 0 : (p.length - 1) / (p[p.length - 1]! - p[0]!);
}

/** Most flashes (a rise followed by a fall) in any one-second window of a sampled series: used by unit and e2e tests. */
export function maxFlashesPerSecond(samples: { t: number; v: number }[]): number {
  const peaks: number[] = [];
  let dir = 0;
  for (let i = 1; i < samples.length; i++) {
    const d = samples[i]!.v - samples[i - 1]!.v;
    if (Math.abs(d) < 1e-6) continue;
    const s = Math.sign(d);
    if (dir > 0 && s < 0) peaks.push(samples[i - 1]!.t);
    dir = s;
  }
  let best = 0;
  for (let i = 0; i < peaks.length; i++) {
    let n = 0;
    for (let j = i; j < peaks.length && peaks[j]! < peaks[i]! + 1; j++) n++;
    best = Math.max(best, n);
  }
  return best;
}
