import { t, lang } from '../i18n/i18n';
import { Icon } from './icons';

type Tab = 'path' | 'explore' | 'codex' | 'settings';
/**
 * Routes that show the app navigation (one top bar; compact on phones). Never the game screens or grading.
 * D-078 ("the map is home"): three tabs. الرئيسية (the district map, `/`, and the places under it: the control room
 * `/control` with its review, inspection and recall pages, the lab catalogue `/lab`, the labs `/lab/<id>`, the gallery
 * and the field), الموسوعة, الإعدادات (with notes, glossary, about).
 */
export const NAV_ROUTES: Record<string, Tab> = {
  '/': 'path', '/explore': 'explore', '/map': 'explore', '/control': 'explore', '/lab': 'explore', '/review': 'path', '/inspect': 'path', '/recall': 'path', '/codex': 'codex', '/workshop': 'codex', '/settings': 'settings', '/notes': 'settings', '/glossary': 'settings', '/about': 'settings',
};
/** D-095: four tabs, «المسار · استكشف · الموسوعة · الإعدادات». Stations of the path (labs, exhibits, field) sit under «المسار». */
export const navTab = (path: string): Tab | undefined => NAV_ROUTES[path] ?? (/^\/(lab|gallery|field)(\/|$)/.test(path) ? 'path' : undefined);

export function NavBar({ path }: { path: string }) {
  void lang.value;
  const cur = navTab(path);
  const items = [
    { id: 'path', href: '#/', icon: 'flag', label: t('nav_path') },
    { id: 'explore', href: '#/explore', icon: 'map', label: t('nav_explore') },
    { id: 'codex', href: '#/codex', icon: 'book', label: t('nav_codex') },
    { id: 'settings', href: '#/settings', icon: 'sliders', label: t('nav_settings') },
  ];
  return (
    <nav class="tabbar ds-nav" aria-label={t('nav_main')}>
      <a class="tb-brand" href="#/" aria-label={t('title')}><span class="tb-mark" aria-hidden="true"><Icon name="bolt" size={18} /></span><b>{t('title')}</b></a>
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
