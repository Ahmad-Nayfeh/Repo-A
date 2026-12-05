import { t, lang } from '../i18n/i18n';
import { Icon } from './icons';

type Tab = 'home' | 'codex' | 'settings';
/**
 * Routes that show the app navigation (a compact top bar on every width). Never the game screens.
 * Redesign prototype ("the map is home"): three tabs. الرئيسية (the district map, `/`; the places under it: the
 * control room `/control`, the lab catalogue `/lab` and the labs `/lab/<id>`), الموسوعة, الإعدادات.
 */
export const NAV_ROUTES: Record<string, Tab> = {
  '/': 'home', '/map': 'home', '/control': 'home', '/lab': 'home', '/codex': 'codex', '/workshop': 'codex', '/settings': 'settings', '/notes': 'settings', '/glossary': 'settings', '/about': 'settings',
};
export const navTab = (path: string): Tab | undefined => NAV_ROUTES[path] ?? (path.startsWith('/lab/') ? 'home' : undefined);

export function NavBar({ path }: { path: string }) {
  void lang.value;
  const cur = navTab(path);
  const items = [
    { id: 'home', href: '#/', icon: 'map', label: t('nav_start') },
    { id: 'codex', href: '#/codex', icon: 'book', label: t('nav_codex') },
    { id: 'settings', href: '#/settings', icon: 'sliders', label: t('nav_settings') },
  ];
  return (
    <nav class="tabbar ds-nav" aria-label={t('nav_main')}>
      <a class="tb-brand" href="#/"><span class="tb-mark" aria-hidden="true"><Icon name="bolt" size={18} /></span><b>{t('title')}</b></a>
      <div class="tb-items">
        {items.map((it) => (
          <a key={it.id} href={it.href} class={`tb-item ${cur === it.id ? 'on' : ''}`} aria-current={cur === it.id ? 'page' : undefined}>
            <span class="tb-ico"><Icon name={it.icon} size={20} /></span>
            <span class="tb-label">{it.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
