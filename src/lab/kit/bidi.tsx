import type { ComponentChildren } from 'preact';
import { lang } from '../../i18n/i18n';

/** Latin/number runs inside Arabic prose, isolated LTR so "SI 400 A, TMS 0.1" keeps its order (D-034). */
export const RUN = /((?:[−+±-](?=[0-9]))?[A-Za-z0-9ΔαΣκτ§√|Ωφθω∠ρπℓβη](?:(?:[A-Za-z0-9 \u202F\u0332.,·=≈≠±÷≥≤<>+\-−–→\/′'°%×_″₀²µΔαΣκτ§:√|Ωφθω∠ρπℓβη]|\((?:[^()؀-ۿ]|\([^()؀-ۿ]*\))*\))*(?:[A-Za-z0-9°%″₀²>′|Ωφθωρπℓβη]|\((?:[^()؀-ۿ]|\([^()؀-ۿ]*\))*\)))?)/g; // brackets only as balanced Latin groups; µ, ω and ² inside runs («100 µF», «I²R», power lab); a sign (−, +, ±) right before a digit belongs to the run (review N5-I1); ≈ ≠ ± ÷ stay inside a run like = (review CABLE-I2: «ΔU ≈ √3·…» was split at ≈); τ and § belong to runs («τo = 180 min», «§5.2.9», review LOAD-I3); ρ and π, and one level of nested Latin brackets, for the earth lab («R = ρ/(2πL)·(ln(4L/a) − 1)»)
/** Units that follow a number: «13.8 kV», «0.4 s», «400 A». A narrow no-break space (U+202F) keeps the pair on one line. */
const UNIT = /(\d)[ \u00A0](?=(?:MVA|kVA|VA|MW|kW|W|Mvar|kvar|var|kWh|MWh|kV|V|kA|mA|A|km|mm²|mm|m|ms|min|s|h|Hz|°C|K|Ω|%|pu)(?![A-Za-z0-9²]))/g;
/** Joins every number to its unit with U+202F (review I14: «1000 / kVA» broke over two lines). Both languages. */
export const nb = (text: string) => text.replace(UNIT, '$1\u202F');
/** A list of values joined by « · » is several values, not one: each gets its own isolate (review C3: «13.8/0.4 kV · 500»
 *  read as one LTR run put 500 first for an Arabic reader). Equations keep their «·» as a product («z = uk · S»). */
const split = (run: string) => (/[=≈]/.test(run) ? [run] : run.split(/( · )/));

/** `map` turns a Latin run into nodes (the lab template prints symbols such as «I_tf» as I with a subscript, D-097). */
export function bidi(text: string, map?: (run: string) => ComponentChildren) {
  const m = map ?? ((r: string) => r);
  if (lang.value !== 'ar') return map ? <>{m(nb(text))}</> : nb(text);
  const parts = text.split(RUN);
  // short runs never break ("400 V"); a long equation may wrap at its spaces so a 360 px screen does not scroll (review N-I1)
  if (parts.length === 1) return text;
  // one inline wrapper: inside a flex button or link the runs stay one text, not separate flex items with gaps between
  return <span class="bd">{parts.flatMap((x, i) => (i % 2
    ? split(x).map((y, j) => (j % 2 ? y : <bdi key={`${i}.${j}`} dir="ltr" class={y.length > 22 ? 'k-long' : undefined}>{m(nb(y))}</bdi>))
    : [x]))}</span>;
}
