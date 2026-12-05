import type { ComponentChildren, Ref } from 'preact';
import { t } from '../i18n/i18n';
import { Icon } from './icons';

/**
 * One page header for every inner page (redesign prototype): a breadcrumb back to the place, the title, one line
 * under it, optional actions. The first crumb is always «الرئيسية» (the district map).
 */
export function PageHead({ crumbs = [], title, sub, actions, titleRef }: {
  crumbs?: { href: string; label: string }[]; title: ComponentChildren; sub?: ComponentChildren; actions?: ComponentChildren;
  titleRef?: Ref<HTMLHeadingElement>;
}) {
  const all = [{ href: '#/', label: t('nav_start') }, ...crumbs];
  return (
    <header class="ds-head">
      <nav class="ds-crumbs" aria-label={t('nav_crumbs')}>
        <ol>
          {all.map((c, i) => (
            <li key={c.href}>
              {i > 0 && <Icon name="chev" size={14} class="flip-rtl ds-sep" />}
              <a href={c.href}>{c.label}</a>
            </li>
          ))}
        </ol>
      </nav>
      <div class="ds-head-row">
        <div class="ds-head-txt">
          <h1 tabIndex={-1} ref={titleRef}>{title}</h1>
          {sub && <p class="ds-sub">{sub}</p>}
        </div>
        {actions && <div class="ds-head-act">{actions}</div>}
      </div>
    </header>
  );
}
