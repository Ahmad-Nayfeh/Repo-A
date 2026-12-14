import { useEffect, useState } from 'preact/hooks';
import { t, lang } from '../i18n/i18n';
import { Icon } from './icons';
import { goBack } from './history';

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

/** The four tab roots: no back arrow in the phone app bar there. */
const ROOTS = new Set(['/', '/explore', '/map', '/codex', '/workshop', '/settings']);

/**
 * The page title for the phone app bar (D-098): the page's own h1, shown in the bar once the h1 has scrolled under it
 * (an M3 medium top app bar that collapses on scroll). `raised` is true once the page has scrolled at all: the bar then
 * takes the raised tonal surface instead of the page background.
 */
function useBarTitle(path: string) {
  const [title, setTitle] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [raised, setRaised] = useState(false);
  useEffect(() => {
    const main = document.querySelector('main');
    let seen: Element | null = null, io: IntersectionObserver | null = null, raf = 0;
    const pick = () => {
      raf = 0;
      const h = document.querySelector<HTMLElement>('main .ds-head h1, main h1');
      setTitle(h?.textContent?.trim() ?? '');
      if (h === seen) return;
      io?.disconnect(); seen = h;
      if (!h || typeof IntersectionObserver !== 'function') { setCollapsed(false); return; }
      io = new IntersectionObserver(([e]) => setCollapsed(!!e && !e.isIntersecting && e.boundingClientRect.top < 64), { rootMargin: '-64px 0px 0px 0px' });
      io.observe(h);
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(pick); };
    pick();
    const mo = new MutationObserver(later);
    if (main) mo.observe(main, { childList: true, subtree: true });
    const onScroll = () => setRaised(window.scrollY > 2);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { mo.disconnect(); io?.disconnect(); if (raf) cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, [path]);
  return { title, collapsed, raised };
}

export function NavBar({ path }: { path: string }) {
  void lang.value;
  const cur = navTab(path);
  const sub = !ROOTS.has(path);
  const { title, collapsed, raised } = useBarTitle(path);
  const items = [
    { id: 'path', href: '#/', icon: 'flag', label: t('nav_path') },
    { id: 'explore', href: '#/explore', icon: 'map', label: t('nav_explore') },
    { id: 'codex', href: '#/codex', icon: 'book', label: t('nav_codex') },
    { id: 'settings', href: '#/settings', icon: 'sliders', label: t('nav_settings') },
  ];
  return (
    <nav class={`tabbar ds-nav${sub ? ' tb-sub' : ''}${collapsed ? ' tb-collapsed' : ''}${raised ? ' tb-raised' : ''}`} aria-label={t('nav_main')}>
      {sub && <button type="button" class="tb-back" aria-label={t('nav_back')} onClick={goBack} data-test="app-back"><Icon name="arrow-back" size={24} class="flip-rtl" /></button>}
      <a class="tb-brand" href="#/" aria-label={t('title')}><span class="tb-mark" aria-hidden="true"><Icon name="bolt" size={18} /></span><b>{t('title')}</b></a>
      <span class="tb-title" aria-hidden="true">{title}</span>
      <div class="tb-items">
        {items.map((it) => (
          <a key={it.id} href={it.href} class={`tb-item ${cur === it.id ? 'on' : ''}`} aria-current={cur === it.id ? 'page' : undefined}>
            <span class="tb-ico"><Icon name={it.icon} size={24} /></span>
            <span class="tb-label">{it.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
