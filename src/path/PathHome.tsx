import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { lang, fmt } from '../i18n/i18n';
import { Icon, LAB_ICON } from '../ui/icons';
import { bidi } from '../lab/kit/bidi';
import { isNativeApp, SITE_PAGE } from '../native';
import { reviewCount } from '../review/live';
import { has3d, isFresh, pathState, stationHref, skipHref, type Station, type Unit } from './path';
import { journeyOpened } from '../journey/progress';
import { livePathCtx } from './live';
import { stationTitle, px, nextLabel } from './titles';
import { markSeen } from './live';
import { useState } from 'preact/hooks';
import { P } from './strings';
import './path.css';

const KIND_ICON: Record<Station['kind'], string> = { journey: 'cube', lesson: 'play', lab: 'flask', gallery: 'cube', field: 'rmu', check: 'check', review: 'permit', inspect: 'eye' };
const icon = (s: Station) => (s.kind === 'lab' ? LAB_ICON[s.ref] ?? 'flask' : KIND_ICON[s.kind]);

/**
 * Home «المسار» (D-095): one hero card with one button (the next station), the progress of the whole path, then the
 * units as lists of stations. The current unit is open; the others fold (a tap opens them; nothing is locked).
 * Free roam (the district map, places, catalogue) is one tab away, «استكشف».
 */
export function PathHome() {
  void lang.value;
  const [tick, setTick] = useState(0); // re-read storage after «تخطَّها»
  void tick;
  const st = pathState(livePathCtx());
  const fresh = isFresh(st);
  // D-106: the first launch goes straight into Unit 0's 3D journey, with no question first. Only until the journey has
  // been opened once, so the home is never a trap; the address is replaced, so Back does not bounce.
  const toJourney = fresh && !journeyOpened('u0');
  useLayoutEffect(() => {
    if (!toJourney) return;
    history.replaceState(history.state, '', '#/journey/u0');
    dispatchEvent(new HashChangeEvent('hashchange'));
  }, [toJourney]);
  const due = reviewCount();
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { document.title = `${px(P.title)} · ${lang.value === 'ar' ? 'تيّار' : 'Tayyar'}`; }, [lang.value]);
  const next = st.next;
  const skip = next ? skipHref(next) : null;
  const unitName = (u: Unit) => px(P.units[u.id] ?? { ar: u.id, en: u.id });

  const row = (s: Station) => {
    const done = st.done.has(s.id), now = next?.id === s.id;
    return (
      <li key={s.id} class={`pt-st${done ? ' done' : ''}${now ? ' now' : ''}`}>
        <a href={stationHref(s)} data-test={`station-${s.id}`} aria-current={now ? 'step' : undefined}>
          <span class={`pt-dot k-${s.kind}`} aria-hidden="true"><Icon name={done ? 'check' : icon(s)} size={18} /></span>
          <span class="pt-txt"><b>{bidi(stationTitle(s))}</b><small>{px(P.kinds[s.kind])}{s.optional ? ` · ${px(P.optional)}` : ''}</small></span>
          {now ? <span class="pt-tag now">{px(P.now)}</span> : done ? <span class="pt-tag ok">{px(P.done)}</span> : <Icon name="chev" size={18} class="flip-rtl pt-chev" />}
        </a>
      </li>
    );
  };

  if (toJourney) return null;
  return (
    <div class="path-page ds-page screen">
      <header class="ds-head pt-head">
        <h1 tabIndex={-1} ref={h}>{px(P.title)}</h1>
        <p class="ds-sub">{px(P.lead)}</p>
      </header>
      <section class="pt-hero ds-card" aria-labelledby="pt-hero-h" data-test="path-hero">
        <p class="ds-kicker"><span class="pt-led" aria-hidden="true" />{px(next ? (fresh ? P.startK : P.nextK) : P.doneK)}</p>
        <h2 id="pt-hero-h">{next ? bidi(stationTitle(next)) : px(P.doneK)}</h2>
        <p class="pt-lead">{bidi(next ? (fresh ? px(P.lead1) : `${px(P.kinds[next.kind])}${next.optional ? ` · ${px(P.optional)}` : ''} · ${px(P.unitN, { n: fmt(st.unit), t: fmt(st.units.length) })}`) : px(P.doneLead))}</p>
        <a class={`ds-btn primary pt-go k-${next?.kind ?? 'lesson'}`} href={next ? stationHref(next) : '#/daily'} data-test="path-go">
          <span>{next ? nextLabel(next, fresh) : px(P.daily)}{next && !fresh && <span class="sr-only">: {stationTitle(next)}</span>}</span>
          <Icon name="chev" size={20} class="flip-rtl" />
        </a>
        {fresh && <a class="pt-sub-link" href={isNativeApp() ? `${SITE_PAGE}#video` : '../#video'} data-test="home-video"><Icon name="play-c" size={20} /> {px(P.video)}</a>}
        {skip && <a class="pt-sub-link" href={skip} data-test="path-skip">{px(P.skip)}</a>}
        {next?.optional && <button type="button" class="link pt-sub-link" data-test="path-skip-optional" onClick={() => { markSeen(next.id); setTick(tick + 1); }}>{px(P.skipOptional)}</button>}
      </section>

      <div class="pt-prog" aria-hidden="true">
        <span>{px(P.unitN, { n: fmt(st.unit), t: fmt(st.units.length) })}</span>
        <span>{px(P.stations, { d: fmt(st.count.done), t: fmt(st.count.total) })}</span>
      </div>
      <div class="pt-bar" role="img" aria-label={`${px(P.unitN, { n: fmt(st.unit), t: fmt(st.units.length) })} · ${px(P.stations, { d: fmt(st.count.done), t: fmt(st.count.total) })}`}>
        {st.units.map((u) => {
          const req = u.stations.filter((s) => !s.optional), d = req.filter((s) => st.done.has(s.id)).length;
          return <i key={u.n} style={{ '--f': req.length ? d / req.length : 0 }} />;
        })}
      </div>
      {due > 0 && <a class="pt-due" href="#/recall"><Icon name="book" size={18} /> {px(P.due, { n: fmt(due) })}</a>}

      <ol class="pt-units">
        {st.units.map((u) => {
          const req = u.stations.filter((s) => !s.optional);
          const d = req.filter((s) => st.done.has(s.id)).length;
          const cur = u.n === st.unit && !!next;
          const head = (
            <span class="pt-uh">
              <span class="pt-un">{px(P.unitShort, { n: fmt(u.n) })} · {unitName(u)}</span>
              <small>{d === req.length ? px(P.done) : d === 0 && u.n > st.unit ? px(P.notStarted, { n: fmt(req.length) }) : px(P.unitDone, { d: fmt(d), t: fmt(req.length) })}</small>
              {!has3d(u) && <small class="pt-soon" data-test={`soon3d-${u.n}`}><Icon name="cube" size={14} /> {px(P.soon3d)}</small>}
            </span>
          );
          return (
            <li key={u.n} class={`pt-unit ds-card${cur ? ' cur' : ''}${u.n > st.unit ? ' later' : ''}`} data-test={`unit-${u.n}`}>
              {cur ? (
                <><h2 class="pt-uh-h">{head}</h2><ol class="pt-sts">{u.stations.map(row)}</ol></>
              ) : (
                <details><summary>{head}<Icon name="chev" size={18} class="disc" /></summary><ol class="pt-sts">{u.stations.map(row)}</ol></details>
              )}
            </li>
          );
        })}
      </ol>

      <a class="pt-explore" href="#/explore" data-test="path-explore">
        <span class="mp-ico t-lab" aria-hidden="true"><Icon name="map" size={20} /></span>
        <span class="pt-txt"><b>{px(P.explore)}</b><small>{px(P.exploreD)}</small></span>
        <Icon name="chev" size={18} class="flip-rtl pt-chev" />
      </a>
    </div>
  );
}
export default PathHome;
