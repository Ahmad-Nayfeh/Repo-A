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
export const navTab = (path: string): Tab | undefined => NAV_ROUTES[path] ?? (/^\/(lab|gallery|field|journey)(\/|$)/.test(path) ? 'path' : undefined);

/** The four tab roots: no back arrow in the phone app bar there. */
const ROOTS = new Set(['/', '/explore', '/map', '/codex', '/workshop', '/settings']);
const PHONE = '(max-width: 720px)';

/** True on phones (≤ 720 px), live: the app bar and the bottom navigation bar replace the one top bar there (D-098). */
export function usePhone(): boolean {
  const q = typeof matchMedia === 'function' ? matchMedia(PHONE) : null;
  const [phone, setPhone] = useState(!!q?.matches);
  useEffect(() => {
    if (!q) return undefined;
    const on = () => setPhone(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return phone;
}

/**
 * The page title for the phone app bar (D-098): the page's own h1, shown in the bar once the h1 is half under the bar
 * (an M3 top app bar that takes the title on scroll). Measured against the bar's real bottom, so the status-bar inset
 * of the Android app counts (review I-5). `raised` is true once the page has scrolled: the bar takes the raised tone.
 */
function useBarTitle(path: string) {
  const [title, setTitle] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [raised, setRaised] = useState(false);
  useEffect(() => {
    const main = document.querySelector('main');
    let raf = 0, sraf = 0;
    const h1 = () => document.querySelector<HTMLElement>('main .ds-head h1, main h1');
    const measure = () => {
      sraf = 0;
      setRaised(window.scrollY > 2);
      const h = h1(), bar = document.querySelector('.tabbar');
      if (!h || !bar) { setCollapsed(false); return; }
      const r = h.getBoundingClientRect();
      setCollapsed((r.top + r.bottom) / 2 < bar.getBoundingClientRect().bottom);
    };
    const pick = () => { raf = 0; setTitle(h1()?.textContent?.trim() ?? ''); measure(); };
    const later = () => { if (!raf) raf = requestAnimationFrame(pick); };
    const onScroll = () => { if (!sraf) sraf = requestAnimationFrame(measure); };
    pick();
    const mo = new MutationObserver(later);
    if (main) mo.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { mo.disconnect(); if (raf) cancelAnimationFrame(raf); if (sraf) cancelAnimationFrame(sraf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [path]);
  return { title, collapsed, raised };
}

function Tabs({ path }: { path: string }) {
  const cur = navTab(path);
  const items = [
    { id: 'path', href: '#/', icon: 'flag', label: t('nav_path') },
    { id: 'explore', href: '#/explore', icon: 'map', label: t('nav_explore') },
    { id: 'codex', href: '#/codex', icon: 'book', label: t('nav_codex') },
    { id: 'settings', href: '#/settings', icon: 'sliders', label: t('nav_settings') },
  ];
  return (
    <div class="tb-items">
      {items.map((it) => (
        <a key={it.id} href={it.href} class={`tb-item ${cur === it.id ? 'on' : ''}`} aria-current={cur === it.id ? 'page' : undefined}>
          <span class="tb-ico"><Icon name={it.icon} size={20} /></span>
          <span class="tb-label">{it.label}</span>
        </a>
      ))}
    </div>
  );
}

const Brand = () => <a class="tb-brand" href="#/" aria-label={t('title')}><span class="tb-mark" aria-hidden="true"><Icon name="bolt" size={18} /></span><b>{t('title')}</b></a>;

/**
 * The top of every page with navigation. Wide screens: one bar, the brand and the four tabs (D-078/D-095, unchanged).
 * Phones (D-098): an app bar (back arrow on sub-pages or the brand on a tab root, then the title on scroll); the tabs
 * are the navigation bar at the bottom, rendered after the page (`TabNav`) so focus reaches the page before them
 * (review I-4).
 */
export function NavBar({ path }: { path: string }) {
  void lang.value;
  const phone = usePhone();
  const sub = !ROOTS.has(path);
  const { title, collapsed, raised } = useBarTitle(path);
  if (!phone) {
    return (
      <nav class="tabbar ds-nav" aria-label={t('nav_main')}>
        <Brand />
        <Tabs path={path} />
      </nav>
    );
  }
  return (
    <header class={`tabbar ds-nav${sub ? ' tb-sub' : ''}${collapsed ? ' tb-collapsed' : ''}${raised ? ' tb-raised' : ''}`}>
      {sub ? <button type="button" class="tb-back" aria-label={t('nav_back')} onClick={goBack} data-test="app-back"><Icon name="arrow-back" size={24} class="flip-rtl" /></button> : <Brand />}
      <span class="tb-title" aria-hidden="true">{title}</span>
    </header>
  );
}

/** Phones: the navigation bar, after the page in the document (fixed at the bottom of the screen). */
export function TabNav({ path }: { path: string }) {
  void lang.value;
  return <nav class="tb-nav" aria-label={t('nav_main')}><Tabs path={path} /></nav>;
}
