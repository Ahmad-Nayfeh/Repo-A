import { useEffect, useState } from 'preact/hooks';
import { t, lang, fmt, store } from '../i18n/i18n';
import { Icon } from '../ui/icons';
import { LABS, ORDER, labOpen, type LabId, type StartMode } from '../lab/registry';
import { getEvidence } from '../lab/kit/evidence';
import { profile, certsOf, CERTS } from '../career/store';
import { CODEX } from '../career/codex';
import { visiblePlaces, progress, PROFICIENT, type PlaceCtx, type PlaceId, type Place } from './places';
import { reviewable } from '../review/schedule';
import { nextStep, type Mode } from './next';
import { PLACE_TEXT, M } from './strings';
import { Scene, pinAt, frame, type Layout } from './Art';
import { isNativeApp, SITE_PAGE } from '../native';
import './map.css';

const MODES: StartMode[] = ['student', 'newDist', 'engineer'];
const tx = (s: { ar: string; en: string }, p: Record<string, string> = {}) => {
  let r = lang.value === 'ar' ? s.ar : s.en;
  for (const [k, v] of Object.entries(p)) r = r.split(`{${k}}`).join(v);
  return r;
};

function readMode(): Mode | null {
  const m = store.get('gs.mode');
  return m === 'student' || m === 'newDist' || m === 'engineer' ? m : null;
}

/** Context from this device's storage (evidence, career profile, developer flag). */
export function liveCtx(): PlaceCtx {
  const dev = store.get('gs.dev.labs') === '1';
  const p = profile.value;
  return {
    open: (l) => labOpen(l as LabId, dev),
    streak: (s) => getEvidence(s).streak,
    tries: (s) => getEvidence(s).n,
    certs: certsOf(p).length, certsTotal: CERTS.length,
    codex: p.codex.length, codexTotal: CODEX.length,
  };
}

function useWide(): boolean {
  const q = typeof matchMedia === 'function' ? matchMedia('(min-width: 900px)') : null;
  const [w, setW] = useState(!!q?.matches);
  useEffect(() => {
    if (!q) return;
    const on = () => setW(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return w;
}

function progressText(p: Place, ctx: PlaceCtx): string {
  const g = progress(p, ctx);
  const v = { d: fmt(g.done), t: fmt(g.total) };
  if (p.measure === 'certs') return tx(M.certs, v);
  if (p.measure === 'cards') return tx(M.cards, v);
  if (g.total === 0) return tx(M.skills0);
  return g.started ? tx(M.skills, v) : tx(M.notStarted);
}

/** #/ — home is the district map (redesign prototype; D-056): a header line, the illustration, one next-step card and
 * the places as a grid of cards (the accessible map). */
export function MapPage() {
  void lang.value;
  const [mode, setMode] = useState<Mode | null>(readMode());
  const [hl, setHl] = useState<PlaceId | null>(null);
  const wide = useWide();
  const layout: Layout = wide ? 'wide' : 'tall';
  const ctx = liveCtx();
  const places = visiblePlaces(ctx);
  const ids = places.map((p) => p.id);
  const tutorialDone = store.get('gs.tutorial') === '1' || profile.value.done.includes('lesson1');
  const nx = nextStep({ mode, order: ORDER[mode ?? 'newDist'], labs: LABS.map((l) => l.id as string), ctx, tutorialDone });
  const nxPlace: PlaceId = nx.kind === 'lab' ? nx.place : 'control';
  const shown = (id: PlaceId) => ids.includes(id);
  const pick = (m: Mode) => { store.set('gs.mode', m); setMode(m); };

  const goHref = nx.kind === 'lab' ? `#/lab/${nx.lab}` : nx.what === 'tutorial' ? '#/tutorial' : '#/daily';
  const goTitle = nx.kind === 'lab' ? t(`lab_${nx.lab}`) : tx(nx.what === 'tutorial' ? M.tutorial : M.daily);
  const nextCard = (
    <section class="ds-card mp-next" aria-labelledby="mp-next-h" data-test="map-next">
      <p class="ds-kicker" id="mp-next-h"><Icon name="flag" size={16} /> {tx(M.next)}</p>
      <h2>{goTitle}</h2>
      <p class="muted">{nx.kind === 'lab'
        ? `${shown(nx.place) ? `${tx(M.in, { p: tx(PLACE_TEXT[nx.place].name) })} · ` : ''}${tx(M[`why_${nx.why}`], { n: fmt(nx.left) })}`
        : tx(nx.what === 'tutorial' ? M.why_tutorial : M.why_daily)}</p>
      <a class="ds-btn primary mp-go" href={goHref} data-test="map-next-go">{tx(M.go)}<span class="sr-only">: {goTitle}</span> <Icon name="chev" size={18} class="flip-rtl" /></a>
      <div class="mp-mode" role="group" aria-label={tx(mode ? M.modeNow : M.modeQ)}>
        <span class="small muted">{tx(mode ? M.modeNow : M.modeQ)}</span>
        <div class="ds-seg">
          {MODES.map((m) => <button key={m} class={`chip-btn${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => pick(m)} data-test={`map-mode-${m}`}>{t(`mode_${m}`)}</button>)}
        </div>
      </div>
    </section>
  );

  return (
    <div class={`map-page ds-page screen ${layout}`}>
      <header class="home-head">
        <div>
          <h1>{t('title')}</h1>
          <p class="ds-sub">{t('home_promise')}</p>
        </div>
        <a class="ds-btn ghost" href={isNativeApp() ? `${SITE_PAGE}#video` : '../#video'} data-test="home-video"><Icon name="eye" size={18} /> {t('watchExplainer')}</a>
      </header>
      <div class="home-hero">
        <div class="mp-mapcol">
          <figure class="mp-stage" style={{ aspectRatio: `${frame(layout, ids.length).w} / ${frame(layout, ids.length).h}` }}>
            <Scene layout={layout} places={ids} hl={hl} next={nxPlace} />
            {places.map((p, i) => {
              const at = pinAt(layout, i, ids.length);
              const g = progress(p, ctx);
              const f = g.total ? g.done / g.total : 0;
              return (
                <a key={p.id} class={`mp-pin${hl === p.id ? ' hl' : ''}${nxPlace === p.id ? ' nx' : ''}`} href={p.href(ctx)} tabIndex={-1} aria-hidden="true"
                  style={{ left: `${at.x}%`, top: `${at.y}%` }} onMouseEnter={() => setHl(p.id)} onMouseLeave={() => setHl(null)}>
                  <svg class="mp-ring" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" /><circle class="fill" cx="10" cy="10" r="8" style={{ strokeDasharray: `${(f * 50.3).toFixed(1)} 60` }} /></svg>
                  <span>{tx(PLACE_TEXT[p.id].name)}</span>
                </a>
              );
            })}
            <figcaption class="sr-only">{tx(M.mapAlt)}</figcaption>
          </figure>
          <ul class="mp-legend" aria-label={tx(M.legend)}>
            <li><i class="lg-cable" aria-hidden="true" />{tx(M.lgCable)}</li>
            <li><i class="lg-ring" aria-hidden="true" />{tx(M.lgRing)}</li>
            <li><i class="lg-next" aria-hidden="true" />{tx(M.lgNext)}</li>
          </ul>
        </div>
        {nextCard}
      </div>
      <section class="ds-section" aria-labelledby="mp-list-h">
        <h2 class="ds-section-h" id="mp-list-h">{tx(M.places)}</h2>
        <ul class="mp-list ds-grid">
          {places.map((p) => {
            const g = progress(p, ctx);
            const chips = p.chips ? p.labs.filter((l) => ctx.open(l)) : [];
            // skip test (D-067): offered while a skill with seeded items in the place's open labs is below proficient
            const skip = p.measure === 'skills' && [...reviewable((l) => p.labs.includes(l) && ctx.open(l)).keys()].some((k) => ctx.streak(k) < PROFICIENT);
            const extra = [
              ...(chips.length > 1 ? chips.map((l) => ({ key: l, href: `#/lab/${l}`, test: `place-${p.id}-${l}`, label: t(`lab_${l}`), sr: '' })) : []),
              ...(p.links ?? []).map((x) => ({ key: x.id, href: x.href, test: `place-${p.id}-${x.id}`, label: lang.value === 'ar' ? x.ar : x.en, sr: '' })),
              ...(skip ? [{ key: 'skip', href: `#/recall?skip=${p.id}`, test: `skip-${p.id}`, label: tx(M.skip), sr: tx(PLACE_TEXT[p.id].name) }] : []),
            ];
            return (
              <li key={p.id} class={`ds-card mp-item${hl === p.id ? ' hl' : ''}`} onMouseEnter={() => setHl(p.id)} onMouseLeave={() => setHl(null)}>
                <a class="mp-link" href={p.href(ctx)} data-test={`place-${p.id}`} onFocus={() => setHl(p.id)} onBlur={() => setHl(null)}>
                  <span class={`mp-ico t-${p.id}`} aria-hidden="true"><Icon name={ICON[p.id] ?? 'house'} size={22} /></span>
                  <span class="mp-txt">
                    <b>{tx(PLACE_TEXT[p.id].name)}</b>
                    <small>{tx(PLACE_TEXT[p.id].purpose)}</small>
                    <span class="mp-prog">
                      <span class="mp-bar" aria-hidden="true"><i style={{ inlineSize: `${g.total ? (100 * g.done) / g.total : 0}%` }} /></span>
                      <small>{progressText(p, ctx)}</small>
                    </span>
                  </span>
                </a>
                {extra.length > 0 && (
                  <div class="mp-chips" role="group" aria-label={tx(PLACE_TEXT[p.id].name)}>
                    {extra.map((x) => <a key={x.key} href={x.href} class={`mp-chip${x.key === 'skip' ? ' mp-skip' : ''}`} data-test={x.test} onFocus={() => setHl(p.id)} onBlur={() => setHl(null)}>{x.label}{x.sr && <span class="sr-only">: {x.sr}</span>}</a>)}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

const ICON: Partial<Record<PlaceId, string>> = { control: 'house', lab: 'flask', yard: 'bolt', auto: 'antenna', codex: 'book', gallery: 'cube', design: 'permit', field: 'rmu' };
export default MapPage;
