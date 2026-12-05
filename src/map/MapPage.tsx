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

/** #/map — the district map (D-056): illustration, next-step card and the list of places (the accessible map). */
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

  const nextCard = (
    <section class="card mp-next" aria-labelledby="mp-next-h" data-test="map-next">
      <p class="mp-k" id="mp-next-h"><Icon name="flag" size={16} /> {tx(M.next)}</p>
      {nx.kind === 'lab' ? (
        <>
          <h2>{t(`lab_${nx.lab}`)}</h2>
          <p class="muted">{shown(nx.place) ? `${tx(M.in, { p: tx(PLACE_TEXT[nx.place].name) })} · ` : ''}{tx(M[`why_${nx.why}`], { n: fmt(nx.left) })}</p>
          <a class="mp-go" href={`#/lab/${nx.lab}`} data-test="map-next-go">{tx(M.go)}<span class="sr-only">: {t(`lab_${nx.lab}`)}</span> <Icon name="chev" size={18} class="flip-rtl" /></a>
        </>
      ) : (
        <>
          <h2>{tx(nx.what === 'tutorial' ? M.tutorial : M.daily)}</h2>
          <p class="muted">{tx(nx.what === 'tutorial' ? M.why_tutorial : M.why_daily)}</p>
          <a class="mp-go" href={nx.what === 'tutorial' ? '#/tutorial' : '#/daily'} data-test="map-next-go">{tx(M.go)}<span class="sr-only">: {tx(nx.what === 'tutorial' ? M.tutorial : M.daily)}</span> <Icon name="chev" size={18} class="flip-rtl" /></a>
        </>
      )}
      <div class="mp-mode" role="group" aria-label={tx(mode ? M.modeNow : M.modeQ)}>
        <span class="small muted">{tx(mode ? M.modeNow : M.modeQ)}</span>
        {MODES.map((m) => <button key={m} class={`chip-btn${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => pick(m)} data-test={`map-mode-${m}`}>{t(`mode_${m}`)}</button>)}
      </div>
      <p class="small muted mp-note">{tx(M.nextNote)}</p>
    </section>
  );

  return (
    <div class={`map-page screen ${layout}`}>
      <header class="mp-head">
        <h1>{t('nav_map')}</h1>
        <p class="muted">{tx(M.lead)}</p>
      </header>
      <div class="mp-grid">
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
        <div class="mp-side">
          {nextCard}
          <h2 class="mp-list-h" id="mp-list-h">{tx(M.places)}</h2>
          <ul class="mp-list" aria-labelledby="mp-list-h">
            {places.map((p) => {
              const g = progress(p, ctx);
              const chips = p.chips ? p.labs.filter((l) => ctx.open(l)) : [];
              // skip test (D-067): offered while a skill with seeded items in the place's open labs is below proficient
              const skip = p.measure === 'skills' && [...reviewable((l) => p.labs.includes(l) && ctx.open(l)).keys()].some((k) => ctx.streak(k) < PROFICIENT);
              return (
                <li key={p.id} class={`mp-item${hl === p.id ? ' hl' : ''}`} onMouseEnter={() => setHl(p.id)} onMouseLeave={() => setHl(null)}>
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
                    <Icon name="chev" size={18} class="flip-rtl" />
                  </a>
                  {chips.length > 1 && (
                    <div class="mp-chips" role="group" aria-label={`${tx(M.alsoLabs)}: ${tx(PLACE_TEXT[p.id].name)}`}>
                      {chips.map((l) => <a key={l} href={`#/lab/${l}`} class="mp-chip" data-test={`place-${p.id}-${l}`} onFocus={() => setHl(p.id)} onBlur={() => setHl(null)}><Icon name="flask" size={16} /> {t(`lab_${l}`)}</a>)}
                    </div>
                  )}
                  {p.links && p.links.length > 0 && (
                    <div class="mp-chips" role="group" aria-label={tx(PLACE_TEXT[p.id].name)}>
                      {p.links.map((x) => <a key={x.id} href={x.href} class="mp-chip" data-test={`place-${p.id}-${x.id}`} onFocus={() => setHl(p.id)} onBlur={() => setHl(null)}><Icon name="cube" size={16} /> {lang.value === 'ar' ? x.ar : x.en}</a>)}
                    </div>
                  )}
                  {skip && (
                    <div class="mp-chips">
                      <a href={`#/recall?skip=${p.id}`} class="mp-chip mp-skip" data-test={`skip-${p.id}`} onFocus={() => setHl(p.id)} onBlur={() => setHl(null)}><Icon name="check" size={16} /> {tx(M.skip)}<span class="sr-only">: {tx(PLACE_TEXT[p.id].name)}</span></a>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

const ICON: Partial<Record<PlaceId, string>> = { control: 'house', lab: 'flask', yard: 'bolt', auto: 'antenna', codex: 'book', gallery: 'cube' };
export default MapPage;
