import { useId, useState } from 'preact/hooks';
import { num, parseNum } from './format';
import { bidi } from './teach';

/**
 * Lab controls (research/22 §2, PRD-24/25): native range input, aria-valuetext with the unit, ≥ 44 px targets,
 * ± step buttons. LTR when the control drives an unmirrored axis.
 */
export function Slider({ label, value, min, max, step, unit, frac = 2, onChange, log = false, ltr = true, test }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; frac?: number;
  onChange: (v: number) => void; log?: boolean; ltr?: boolean; test?: string;
}) {
  const id = useId();
  // log sliders move in log10 space; the reported value stays physical
  const toPos = (v: number) => (log ? Math.log10(v) : v);
  const fromPos = (p: number) => (log ? Math.pow(10, p) : p);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const snap = (v: number) => (log ? Number(v.toPrecision(3)) : Math.round(v / step) * step);
  const set = (v: number) => onChange(clamp(snap(v)));
  const pStep = log ? (Math.log10(max) - Math.log10(min)) / 200 : step;
  const nudge = (d: number) => set(log ? fromPos(toPos(value) + d * pStep * 4) : value + d * step);
  const vt = `${num(value, frac)} ${unit}`;
  return (
    <div class="k-slider">
      <label for={id}><span>{label}</span><output for={id} dir="ltr">{vt}</output></label>
      <div class="k-slider-row" dir={ltr ? 'ltr' : undefined}>
        <button type="button" class="k-step" aria-label={`${label} −`} onClick={() => nudge(-1)}>−</button>
        <input id={id} type="range" min={toPos(min)} max={toPos(max)} step={pStep} value={toPos(value)} aria-valuetext={vt} data-test={test}
          onInput={(e) => set(fromPos(Number((e.target as HTMLInputElement).value)))} />
        <button type="button" class="k-step" aria-label={`${label} +`} onClick={() => nudge(1)}>+</button>
      </div>
    </div>
  );
}

/** Numeric entry for committed answers (predict-then-set, set-by-entry). Accepts any digit set (parseNum). */
export function NumberField({ label, unit, onSubmit, submitLabel, test, disabled }: {
  label: string; unit: string; onSubmit: (v: number) => void; submitLabel: string; test?: string; disabled?: boolean;
}) {
  const id = useId();
  const [s, setS] = useState('');
  const [bad, setBad] = useState(false);
  const go = () => { const v = parseNum(s); if (v === null) { setBad(true); return; } setBad(false); onSubmit(v); };
  return (
    <form class="k-num" onSubmit={(e) => { e.preventDefault(); go(); }}>
      <label for={id}>{label}</label>
      <div class="k-num-row" dir="ltr">
        <input id={id} inputMode="decimal" autocomplete="off" value={s} aria-invalid={bad || undefined} data-test={test} disabled={disabled}
          onInput={(e) => setS((e.target as HTMLInputElement).value)} />
        <span class="k-unit">{unit}</span>
        <button type="submit" class="primary" disabled={disabled}>{submitLabel}</button>
      </div>
    </form>
  );
}

/** A choice set for predict items and MCQs (radio semantics, large targets). */
export function Choices({ name, options, value, onChange, disabled }: {
  name: string; options: { id: string; label: string }[]; value: string | null; onChange: (id: string) => void; disabled?: boolean;
}) {
  return (
    <div class="k-choices" role="radiogroup">
      {options.map((o) => (
        <label key={o.id} class={`k-choice ${value === o.id ? 'on' : ''}`}>
          <input type="radio" name={name} value={o.id} checked={value === o.id} disabled={disabled} onChange={() => onChange(o.id)} />
          <span>{bidi(o.label)}</span>
        </label>
      ))}
    </div>
  );
}
