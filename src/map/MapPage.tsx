import { useEffect, useState } from 'preact/hooks';
import { t, lang, fmt, store, noun } from '../i18n/i18n';
import { Icon, LAB_ICON } from '../ui/icons';
import { bidi } from '../lab/kit/bidi';
import { labOpen, type LabId } from '../lab/registry';
import { reviewCount } from '../review/live';
import { getEvidence } from '../lab/kit/evidence';
import { profile, certsOf, CERTS } from '../career/store';
import { CODEX } from '../career/codex';
import { visiblePlaces, progress, placeSkills, PROFICIENT, type PlaceCtx, type PlaceId, type Place } from './places';
import { reviewable } from '../review/schedule';
import { pathState, stationHref } from '../path/path';
import { livePathCtx } from '../path/live';
import { stationTitle, placeOfStation, nextLabel } from '../path/titles';
import { P } from '../path/strings';
import { PLACE_TEXT, M } from './strings';
import { Scene, pinAt, frame, type Layout } from './Art';
import './map.css';

const tx = (s: { ar: string; en: string }, p: Record<string, string> = {}) => {
  let r = lang.value === 'ar' ? s.ar : s.en;
  for (const [k, v] of Object.entries(p)) r = r.split(`{${k}}`).join(v);
  return r;
};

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

function useMin(px: number): boolean {
  const q = typeof matchMedia === 'function' ? matchMedia(`(min-width: ${px}px)`) : null;
  const [w, setW] = useState(!!q?.matches);
  useEffect(() => {
    if (!q) return;
    const on = () => setW(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return w;
}

/** Proficient and attempted skills of a place (review design-r1 M12: effort shows before proficiency does). */
function tried(p: Place, ctx: PlaceCtx): number {
  return p.measure === 'skills' ? placeSkills(p, ctx).filter((k) => ctx.tries(k) > 0).length : 0;
}

function progressText(p: Place, ctx: PlaceCtx): string {
  const g = progress(p, ctx);
  const v = { d: fmt(g.done), t: fmt(g.total) };
  if (p.measure === 'certs') return tx(M.certs, { ...v, u: noun(g.total, 'cert') });
  if (p.measure === 'cards') return tx(M.cards, { ...v, u: noun(g.total, 'card') });
  if (g.total === 0) return tx(M.skills0);
  return g.started ? tx(M.skills, { ...v, u: noun(g.total, 'skill') }) : tx(M.notStarted);
}

/** A two-tone bar: proficient (solid) over attempted (soft). */
function Bar({ done, tried: n, total }: { done: number; tried: number; total: number }) {
  const pc = (x: number) => `${total ? (100 * x) / total : 0}%`;
  return <span class="mp-bar two" aria-hidden="true"><i class="tried" style={{ inlineSize: pc(Math.max(n, done)) }} /><i style={{ inlineSize: pc(done) }} /></span>;
}

/** Half the width of a text pin in px (estimate), for the safe area that keeps every pin inside the frame (C5). */
const pinHalf = (label: string, text: boolean) => (text ? Math.ceil(label.length * 3.9 + 30) : 23);

/**
 * #/ — home is the district map (D-056, D-078; review design-r1 C4, C5, I9, I10, I16). Phones: a short header, the
 * map as a portrait hero with the next-step card docked under it, then a compact place list. From 600 px: a landscape
 * map; the card sits beside it from 900 px (stretched, with a progress block) and above it in between.
 */
export function MapPage() {
  void lang.value;
  const [hl, setHl] = useState<PlaceId | null>(null);
  const wide = useMin(600), desk = useMin(900);
  const layout: Layout = wide ? 'wide' : 'tall';
  const ctx = liveCtx();
  const places = visiblePlaces(ctx);
  const ids = places.map((p) => p.id);
  // the next step is the path's (D-095): one next step in the whole app
  const ps = pathState(livePathCtx());
  const nx = ps.next;
  const nxPlace: PlaceId = nx ? placeOfStation(nx) : 'control';
  const F = frame(layout, ids.length);

  // skip test (D-067): offered while a skill with seeded items in the place's open labs is below proficient
  const skips = places.filter((p) => p.measure === 'skills' && [...reviewable((l) => p.labs.includes(l) && ctx.open(l)).keys()].some((k) => ctx.streak(k) < PROFICIENT));
  const goHref = nx ? stationHref(nx) : '#/daily';
  const goTitle = nx ? stationTitle(nx) : tx(M.daily);
  // the whole district's skills, for the progress block beside the map (premium 9: effort counts)
  const lab = places.find((p) => p.id === 'lab');
  const all = lab ? { done: progress(lab, ctx).done, tried: tried(lab, ctx), total: progress(lab, ctx).total } : null;
  const due = reviewCount();
  // after the next step: the following labs on the path that are not yet done
  const then = ps.flat.filter((s) => s.kind === 'lab' && s.id !== nx?.id && !ps.done.has(s.id)).map((s) => s.ref).slice(0, 3);
  const nextCard = (
    <section class="ds-card mp-next" aria-labelledby="mp-next-h" data-test="map-next">
      <div class="mp-next-txt">
        <p class="ds-kicker" id="mp-next-h"><Icon name="flag" size={16} /> {tx(M.next)}</p>
        <h2>{bidi(goTitle)}</h2>
        <p class="muted">{bidi(nx ? `${tx(P.kinds[nx.kind])} · ${tx(P.unitN, { n: fmt(ps.unit), t: fmt(ps.units.length) })}` : tx(M.why_daily, { len: t('lesson1_len') }))}</p>
      </div>
      <a class="ds-btn primary mp-go" href={goHref} data-test="map-next-go"><span>{nx ? nextLabel(nx, nx.id === 'lesson1' && ps.done.size === 0) : tx(M.go)}<span class="sr-only">: {goTitle}</span></span><Icon name="chev" size={18} class="flip-rtl" /></a>
      {desk && all && (
        <div class="mp-today" data-test="map-today">
          <p class="ds-kicker muted-k">{t('home_today')}</p>
          <div class="mp-prog"><Bar {...all} /><small>{t('home_skills', { d: fmt(all.done), t: fmt(all.total), u: noun(all.total, 'skill') })}{all.tried > 0 ? ` · ${t('home_tried', { n: fmt(all.tried) })}` : ''}</small></div>
          {then.length > 0 && (
            <div class="mp-then">
              <p class="ds-kicker muted-k">{t('home_then')}</p>
              <ul>{then.map((l) => <li key={l}><a href={`#/lab/${l}`}><span class="lab-ico" aria-hidden="true"><Icon name={LAB_ICON[l] ?? 'flask'} size={16} /></span><span>{bidi(t(`lab_${l}`))}</span></a></li>)}</ul>
            </div>
          )}
          {due > 0 && <a class="mp-due" href="#/recall"><Icon name="book" size={16} /> {t('home_due', { n: fmt(due), u: noun(due, 'question') })}</a>}
        </div>
      )}
    </section>
  );

  return (
    <div class={`map-page ds-page screen ${layout}${desk ? ' desk' : ''}`}>
      <header class="ds-head home-head">
        <h1>{t('nav_explore')}</h1>
        <p class="ds-sub">{bidi(t('home_promise'))}</p>
      </header>
      <div class="home-hero">
        <figure class="mp-stage" style={{ aspectRatio: `${F.w} / ${F.h}` }}>
          <Scene layout={layout} places={ids} hl={hl} next={nxPlace} />
          {places.map((p, i) => {
            const at = pinAt(layout, i, ids.length);
            const g = progress(p, ctx);
            const f = g.total ? g.done / g.total : 0;
            const name = tx(PLACE_TEXT[p.id].name);
            const text = layout === 'wide' || nxPlace === p.id;
            const hw = pinHalf(name, text);
            return (
              <a key={p.id} class={`mp-pin${text ? ' txt' : ''}${hl === p.id ? ' hl' : ''}${nxPlace === p.id ? ' nx' : ''}`} href={p.href(ctx)} tabIndex={-1} aria-hidden="true"
                style={{ left: `clamp(${hw + 6}px, ${at.x.toFixed(2)}%, calc(100% - ${hw + 6}px))`, top: `max(${layout === 'wide' ? 66 : 54}px, ${at.y.toFixed(2)}%)` }}
                onMouseEnter={() => setHl(p.id)} onMouseLeave={() => setHl(null)}>
                <span class="mp-pin-ico">
                  <svg class="mp-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" /><circle class="fill" cx="18" cy="18" r="16" style={{ strokeDasharray: `${(f * 100.5).toFixed(1)} 120` }} /></svg>
                  <Icon name={ICON[p.id] ?? 'house'} size={16} />
                </span>
                {text && <span class="mp-pin-name">{name}</span>}
              </a>
            );
          })}
          <figcaption class="sr-only">{tx(M.mapAlt)}</figcaption>
        </figure>
        {nextCard}
      </div>
      <ul class="mp-legend" aria-label={tx(M.legend)}>
        <li><i class="lg-cable" aria-hidden="true" />{tx(M.lgCable)}</li>
        <li><i class="lg-ring" aria-hidden="true" />{tx(M.lgRing)}</li>
        <li><i class="lg-next" aria-hidden="true" />{tx(M.lgNext)}</li>
      </ul>
      <section class="ds-section" aria-labelledby="mp-list-h">
        <h2 class="ds-section-h" id="mp-list-h">{tx(M.places)}</h2>
        <ul class="mp-list">
          {places.map((p) => {
            const g = progress(p, ctx);
            return (
              <li key={p.id} class={`ds-card mp-item${hl === p.id ? ' hl' : ''}${nxPlace === p.id ? ' nx' : ''}`} onMouseEnter={() => setHl(p.id)} onMouseLeave={() => setHl(null)}>
                <a class="mp-link" href={p.href(ctx)} data-test={`place-${p.id}`} onFocus={() => setHl(p.id)} onBlur={() => setHl(null)}>
                  <span class={`mp-ico t-${p.id}`} aria-hidden="true"><Icon name={ICON[p.id] ?? 'house'} size={20} /></span>
                  <span class="mp-item-txt">
                    <b>{tx(PLACE_TEXT[p.id].name)}</b>
                    <span class="mp-purpose">{bidi(tx(PLACE_TEXT[p.id].purpose))}</span>
                    <span class="mp-prog"><Bar done={g.done} tried={tried(p, ctx)} total={g.total} /><small>{progressText(p, ctx)}</small></span>
                  </span>
                  <Icon name="chev" size={18} class="flip-rtl mp-chev" />
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      {skips.length > 0 && (
        <section class="ds-section mp-skips" aria-labelledby="mp-skip-h">
          <div class="ds-head-txt">
            <h2 class="ds-section-h" id="mp-skip-h">{tx(M.skipH)}</h2>
            <p class="ds-sub">{tx(M.skipLead)}</p>
          </div>
          <div class={`mp-chips n${skips.length}`}>
            {skips.map((p) => <a key={p.id} href={`#/recall?skip=${p.id}`} class="mp-chip" data-test={`skip-${p.id}`} onFocus={() => setHl(p.id)} onBlur={() => setHl(null)}><span class="sr-only">{tx(M.skip)}: </span>{tx(PLACE_TEXT[p.id].name)}</a>)}
          </div>
        </section>
      )}
    </div>
  );
}

const ICON: Partial<Record<PlaceId, string>> = { control: 'house', lab: 'flask', yard: 'bolt', auto: 'antenna', codex: 'book', gallery: 'cube', design: 'permit', field: 'rmu' };
export default MapPage;
