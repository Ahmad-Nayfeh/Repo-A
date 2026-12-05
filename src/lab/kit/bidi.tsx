import { lang } from '../../i18n/i18n';

/** Latin/number runs inside Arabic prose, isolated LTR so "SI 400 A, TMS 0.1" keeps its order (D-034). */
export const RUN = /((?:[−+±-](?=[0-9]))?[A-Za-z0-9ΔαΣκτ§√|Ωφθω∠ρπ](?:(?:[A-Za-z0-9 .,·=≈≠±÷≥≤<>+\-−–→\/′°%×_″₀²µΔαΣκτ§:√|Ωφθω∠ρπ]|\((?:[^()؀-ۿ]|\([^()؀-ۿ]*\))*\))*(?:[A-Za-z0-9°%″₀²>′|Ωφθωρπ]|\((?:[^()؀-ۿ]|\([^()؀-ۿ]*\))*\)))?)/g; // brackets only as balanced Latin groups; µ, ω and ² inside runs («100 µF», «I²R», power lab); a sign (−, +, ±) right before a digit belongs to the run (review N5-I1); ≈ ≠ ± ÷ stay inside a run like = (review CABLE-I2: «ΔU ≈ √3·…» was split at ≈); τ and § belong to runs («τo = 180 min», «§5.2.9», review LOAD-I3); ρ and π, and one level of nested Latin brackets, for the earth lab («R = ρ/(2πL)·(ln(4L/a) − 1)»)
export function bidi(text: string) {
  if (lang.value !== 'ar') return text;
  const parts = text.split(RUN);
  // short runs never break ("400 V"); a long equation may wrap at its spaces so a 360 px screen does not scroll (review N-I1)
  return parts.map((x, i) => (i % 2 ? <bdi key={i} dir="ltr" class={x.length > 22 ? 'k-long' : undefined}>{x}</bdi> : x));
}
