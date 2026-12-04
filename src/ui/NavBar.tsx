import { t, lang } from '../i18n/i18n';
import { Icon } from './icons';

/**
 * Routes that show the app navigation (phones: bottom tab bar; wide screens: top bar). Never the game screens.
 * Tabs (D-056): المناوبة (the shift, `/`), الخريطة (the district map; the lab catalogue sits under it), الموسوعة, الإعدادات.
 */
export const NAV_ROUTES: Record<string, 'home' | 'map' | 'codex' | 'settings'> = {
  '/': 'home', '/map': 'map', '/lab': 'map', '/codex': 'codex', '/workshop': 'codex', '/settings': 'settings', '/notes': 'settings', '/glossary': 'settings', '/about': 'settings',
};

export function NavBar({ path }: { path: string }) {
  void lang.value;
  const cur = NAV_ROUTES[path];
  const items = [
    { id: 'home', href: '#/', icon: 'house', label: t('nav_shift') },
    { id: 'map', href: '#/map', icon: 'map', label: t('nav_map') },
    { id: 'codex', href: '#/codex', icon: 'book', label: t('nav_codex') },
    { id: 'settings', href: '#/settings', icon: 'sliders', label: t('nav_settings') },
  ];
  return (
    <nav class="tabbar" aria-label={t('nav_main')}>
      <a class="tb-brand" href="#/"><span class="tb-mark" aria-hidden="true"><Icon name="bolt" size={18} /></span><b>{t('title')}</b><small>{t('brandTag')}</small></a>
      <div class="tb-items">
        {items.map((it) => (
          <a key={it.id} href={it.href} class={`tb-item ${cur === it.id ? 'on' : ''}`} aria-current={cur === it.id ? 'page' : undefined}>
            <span class="tb-ico"><Icon name={it.icon} size={22} /></span>
            <span class="tb-label">{it.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
