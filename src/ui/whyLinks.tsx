import type { GameSession } from './session';
import { t, store, lang } from '../i18n/i18n';
import { labOpen } from '../lab/registry';
import { encodeWhy, type WhyShiftKind, type WhyShiftPayload } from '../why/payload';
import { whyHref, WHY_TARGET } from '../why/target';
import { park, whyReplay } from '../why/park';

export { whyReplay };

/** Strings live here, in this lazy chunk (the entry stays inside its budget); Arabic first. */
const W = {
  h: ['لماذا حدث هذا؟ افتحه في مختبر', 'Why did this happen? Open it in a lab'],
  overload: ['حملت كابلات تيارًا فوق سعتها.', 'Cables ran above their rating.'],
  'earth-fault': ['كان العطل عطلًا أرضيًا.', 'The fault was an earth fault.'],
  restoration: ['انقطع التيار عن مشتركين حتى أعدته إليهم.', 'Customers were off supply until you restored them.'],
} as const;
const w = (k: keyof typeof W) => W[k][lang.value === 'ar' ? 0 : 1];

/**
 * The shift events a finished shift can explain in a lab (D-081), read from what the game already computed; nothing
 * here changes the game. Cables above rating → cable lab; an earth fault → short-circuit lab (earth-fault current);
 * the outage itself → reliability lab (customer minutes).
 */
export function shiftWhyKinds(s: GameSession): WhyShiftKind[] {
  const sim = s.sim;
  if (!sim.complete) return [];
  const m = sim.metrics();
  const out: WhyShiftKind[] = [];
  if (m.overloadMin > 0) out.push('overload');
  const f = s.scenario.fault.type;
  if ((f === 'SLG' || f === 'DLG') && sim.relayRecords.length > 0) out.push('earth-fault');
  if (m.ci > 0) out.push('restoration');
  return out;
}

/** «لماذا؟» links on the results screen; each parks the shift so the lab's button (or Back) returns to it. */
export function ShiftWhy({ s }: { s: GameSession }) {
  if (s.ghost) return null;
  const dev = store.get('gs.dev.labs') === '1';
  const kinds = shiftWhyKinds(s).filter((k) => labOpen(WHY_TARGET[k].lab, dev));
  if (!kinds.length) return null;
  const base = whyReplay(s);
  return (
    <section class="why-shift" aria-labelledby="why-shift-h">
      <h3 id="why-shift-h">{w('h')}</h3>
      <ul>
        {kinds.map((k) => {
          const pl: WhyShiftPayload = { ...base, kind: k };
          const p = encodeWhy(pl);
          return <li key={k}><span>{w(k)}</span> <a class="why-link" href={whyHref(pl)} data-test={`why-${k}`} onClick={() => park(p, s)}>{t('why')}</a></li>;
        })}
      </ul>
    </section>
  );
}
