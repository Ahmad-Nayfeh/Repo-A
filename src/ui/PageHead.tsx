import type { ComponentChildren, Ref } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { Icon } from './icons';
import { bidi } from '../lab/kit/bidi';
import { navTab } from './NavBar';

/** Strings get the kit's bidi: Latin and number runs («13.8 kV», «R1-1 RMU») sit in LTR isolates inside Arabic. */
const B = (x: ComponentChildren) => (typeof x === 'string' ? bidi(x) : x);

/**
 * One page header for every page (D-078): an optional breadcrumb back to the place (a back arrow, then the path),
 * an optional kicker, the title, one line under it, then optional actions under the text, start-aligned.
 * Pages that are tabs (الموسوعة, الإعدادات) pass `crumbs={null}`: no breadcrumb.
 * The block has one fixed rhythm (styles.css «page header»), whatever it contains.
 */
export function PageHead({ crumbs = [], kicker, title, sub, actions, children, titleRef }: {
  crumbs?: { href: string; label: string }[] | null; kicker?: ComponentChildren; title: ComponentChildren; sub?: ComponentChildren;
  actions?: ComponentChildren; children?: ComponentChildren; titleRef?: Ref<HTMLHeadingElement>;
}) {
  // the root step follows the active tab (D-095, review I-3): «استكشف» for the control room and the catalogue,
  // «المسار» for the path's stations, which then show no intermediate place (a lab or an exhibit is a station)
  const tab = navTab((location.hash.replace(/^#/, '') || '/').split('?')[0]!);
  const root = tab === 'explore' ? { href: '#/explore', label: t('nav_explore') } : { href: '#/', label: t('nav_path') };
  const [more, setMore] = useState(false);
  const [cut, setCut] = useState(false);
  const subRef = useRef<HTMLParagraphElement>(null);
  // D-098: on a phone a long intro shows two lines and a «اعرض المزيد» toggle (all of it stays in the page and for
  // screen readers). CSS clamps text intros under 600 px only; the toggle shows when the clamp actually cuts (review M-10).
  const clampable = typeof sub === 'string';
  useEffect(() => {
    const el = subRef.current;
    if (!el || !clampable) return undefined;
    const check = () => { if (!el.classList.contains('open')) setCut(el.scrollHeight > el.clientHeight + 1); };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [sub]);
  const long = clampable && (cut || more);
  const all = crumbs ? [root, ...(tab === 'path' ? crumbs.filter((c) => c.href !== '#/lab' && c.href !== '#/control') : crumbs)] : [];
  return (
    <header class="ds-head">
      {all.length > 0 && (
        <nav class="ds-crumbs" aria-label={t('nav_crumbs')}>
          <ol>
            {all.map((c, i) => (
              <li key={c.href}>
                {i > 0 && <Icon name="chev" size={14} class="flip-rtl ds-sep" />}
                <a href={c.href}>{i === 0 && <Icon name="chev" size={16} class="flip-rtl back-chev" />}{c.label}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div class="ds-head-row">
        <div class="ds-head-txt">
          {kicker && <p class="ds-kicker">{B(kicker)}</p>}
          <h1 tabIndex={-1} ref={titleRef}>{B(title)}</h1>
          {sub && <p ref={subRef} class={`ds-sub${clampable ? ' ds-clamp' : ''}${more ? ' open' : ''}`} id={clampable ? 'ds-sub' : undefined}>{B(sub)}</p>}
          {long && <button type="button" class="link ds-more" aria-expanded={more} aria-controls="ds-sub" onClick={() => setMore(!more)}>{t(more ? 'ds_less' : 'ds_more')}</button>}
          {children}
        </div>
        {actions && <div class="ds-head-act">{actions}</div>}
      </div>
    </header>
  );
}
