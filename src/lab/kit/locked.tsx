import { t } from '../../i18n/i18n';
import { Icon } from '../../ui/icons';
import type { Text } from './teach';

/**
 * Parts of «افهم» and «تحقّق» that wait for a «جرّب» screen (D-037: no key before its attempt). Review design-r1 I8:
 * one locked card per step — a checklist of the screens with a tick or an empty circle and a button to the first one
 * still open — instead of the same sentence repeated for every waiting part.
 *
 * Usage in a lab: `const lu = later()` once per step; `lu(n)` where a part waits for screen n (renders nothing and
 * remembers n); `<Locked need={lu} ... />` last in the step.
 */
export type Later = ((n: number) => null) & { need: Set<number> };
export function later(): Later {
  const need = new Set<number>();
  return Object.assign((n: number) => { need.add(n); return null; }, { need });
}

export function Locked({ need, screens, done, onGo }: { need: Later; screens: readonly Text[]; done: (n: number) => boolean; onGo: (n: number) => void }) {
  if (need.need.size === 0) return null;
  const first = Math.min(...need.need);
  return (
    <section class="k-lock" data-test="locked-card">
      <p class="k-lock-h"><span class="k-lock-ico" aria-hidden="true"><Icon name="lock" size={18} /></span><b>{t('lab_lockH')}</b></p>
      <ul class="k-lock-list">
        {screens.map((_s, i) => {
          const n = i + 1, wait = need.need.has(n), ok = done(n);
          return (
            <li key={n} class={ok ? 'ok' : wait ? 'wait' : ''} data-test={wait ? `later-${n}` : undefined}>
              <Icon name={ok ? 'check' : 'circle'} size={16} />
              <span>{t('lab_scr', { n })}</span>
            </li>
          );
        })}
      </ul>
      <button type="button" class="k-lock-go" onClick={() => onGo(first)}>{t('lab_lockGo', { n: first })} <Icon name="chev" size={16} class="flip-rtl" /></button>
    </section>
  );
}
