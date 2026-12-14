import { useEffect, useRef, useState } from 'preact/hooks';
import { lang, store, t } from '../i18n/i18n';
import { bidi, SourceChip } from '../lab/kit/teach';
import { Icon } from '../ui/icons';
import { PageHead } from '../ui/PageHead';
import { CABLE_SPOTS, CABLE_VIEWS, type CablePartId, type CableViewId } from '../three/cable/model';
import type { CableScene } from '../three/cable/cableScene';
import { CB3D } from '../data/cables';
import { CABLE_PARTS, CABLE_SOURCES, CABLE_UI as UI, type Text } from './cableStrings';
import { exhibitsShown, openLabLinks, RMU_PLACES } from './places';
import { afterPageShown, start3d } from './paint';
import { PhoneIntro, PartCard, StageBox, useExhibit, usePhone } from './Stage3D';
import { CABLE_MAIN, CABLE_TOUR } from './tours';
import './rmu.css';

/**
 * «المعرض: كابل الجهد المتوسط» (#/gallery/cable, D-079): the 3D cable cut-back (lazy chunk
 * src/three/cable/cableScene.ts) with its layer list, explanations and lab links. Everything the model shows is also in
 * the layer list and the layers table, so the page works by keyboard, by screen reader and without WebGL. Nothing
 * here imports three.
 */
const L = () => (lang.value === 'ar' ? 'ar' : 'en');
const tx = (s: Text) => s[L()];
const B = (s: Text) => bidi(tx(s));

function glOk(): boolean {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

export function CablePage(_p: { path: string; go: (h: string) => void }) {
  void lang.value;
  const [k, setK] = useState(0);
  const [part, setPart] = useState<CablePartId | null>(null);
  const [view, setView] = useState<CableViewId>('front');
  const [scene, setScene] = useState<CableScene | null>(null);
  const [start, setStart] = useState(() => start3d() !== 'tap'); // software renderer or weak GPU: starts on a tap (D-084)
  const [state, setState] = useState<'loading' | 'ok' | 'nogl' | 'tap'>('loading');
  const [all, setAll] = useState(false);
  const phone = usePhone();
  const host = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLHeadingElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const kRef = useRef(0);
  kRef.current = k;

  const say = (msg: string) => { if (scene) scene.announce(msg); else if (liveRef.current) liveRef.current.textContent = msg; };
  const pick = (id: CablePartId, focusCard: boolean) => {
    const i = CABLE_PARTS.findIndex((p) => p.id === id), p = CABLE_PARTS[i]!;
    setPart(id);
    say(`${i + 1}. ${tx(p.title)}: ${tx(p.size)}`);
    if (focusCard) setTimeout(() => cardRef.current?.focus(), 0);
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;

  useEffect(() => {
    if (!glOk()) { setState('nogl'); return; }
    if (!start) { setState('tap'); return; }
    setState('loading');
    let alive = true, s: CableScene | null = null;
    // the chunk loads at once, the scene is built once the page is on screen (its first frame can hold a slow GPU; D-084)
    void Promise.all([import('../three/cable/cableScene'), afterPageShown()]).then(([m]) => {
      if (!alive || !host.current) return;
      try {
        s = new m.CableScene(host.current, {
          quality: store.get('gs.q3d'), keysLabel: tx(UI.keys), caption: tx(UI.caption),
          spots: CABLE_PARTS.map((p, i) => ({ id: CABLE_SPOTS[i]!.id, label: tx(p.title), text: String(i + 1) })),
          onSpot: (id) => pickRef.current(id, true),
          onView: setView, main: CABLE_MAIN,
        });
      } catch { setState('nogl'); return; }
      s.setExplode(kRef.current);
      (window as unknown as { __cable?: CableScene }).__cable = s;
      setScene(s); setState('ok');
    });
    return () => {
      alive = false; s?.dispose(); setScene(null);
      const w = window as unknown as { __cable?: CableScene };
      if (s && w.__cable === s) delete w.__cable;
    };
  }, [lang.value, start]);

  const rows = CABLE_PARTS.map((p, i) => [`${i + 1}. ${tx(p.title)}`, tx(p.size), tx(p.body)]);
  useEffect(() => { scene?.table(UI.head.map(tx), rows); }, [scene, lang.value]);
  useEffect(() => { scene?.setExplode(k); }, [scene, k]);
  useEffect(() => { scene?.showAll(all); }, [scene, all]);
  const ex = useExhibit(scene, (s) => { if (s?.explode !== undefined) setK(s.explode); });
  useEffect(() => { scene?.select(part); }, [scene, part]);

  const pv = (v: CableViewId) => { setView(v); scene?.view(v); say(`${tx(UI.viewSay)}: ${tx(UI.view[v])}`); };
  const sel = CABLE_PARTS.find((p) => p.id === part);
  const selN = CABLE_PARTS.findIndex((p) => p.id === part) + 1;

  return (
    <section class="rmu-page ds-page screen cab-page" data-test="cable-gallery">
      <PageHead crumbs={[{ href: '#/lab', label: t('nav_lab') }]} title={B(UI.title)} sub={B(UI.intro)} />
      <aside class="rmu-disclaimer" data-test="cable-safety">
        <Icon name="info" size={18} />
        <div>
          <p><b>{B(UI.safetyHead)}</b></p>
          <p>{B(UI.safety)}</p>
          <p><a class="ds-btn" href={RMU_PLACES.field.href} data-test="cable-field">{B(UI.toField)}</a></p>
          <p class="small" data-test="cable-generic">{B(UI.generic)}</p>
        </div>
      </aside>
      <nav class="rmu-procs" aria-label={tx(UI.exhibits)} data-test="exhibits">
        {exhibitsShown(store.get('gs.dev.labs') === '1').map((e) => <a href={e.href} aria-current={e.id === 'cable' ? 'page' : undefined} data-test={`exhibit-${e.id}`}>{L() === 'ar' ? e.ar : e.en}</a>)}
      </nav>
      <div class="rmu-grid">
        <div class="rmu-main">
          <StageBox host={host} state={state} label={tx(UI.caption)} onStart={() => setStart(true)} scene={state === 'ok' ? ex : null} tour={CABLE_TOUR} all={all} onAll={setAll}>
            {state === 'loading' && <p class="rmu-stage-msg" dir="auto">{tx(UI.loading3d)}</p>}
            {state === 'nogl' && <p class="rmu-stage-msg" dir="auto" data-test="cable-nogl">{tx(UI.noGl)}</p>}
          </StageBox>
          <PhoneIntro>{B(UI.intro)}</PhoneIntro>
          <div class="rmu-tools">
            <div class="rmu-seg" role="group" aria-label={tx(UI.views)}>
              {CABLE_VIEWS.map((v) => (
                <button type="button" aria-pressed={v === view} class={v === view ? 'on' : ''} onClick={() => pv(v)} data-test={`view-${v}`}>{B(UI.view[v])}</button>
              ))}
            </div>
            <label class="rmu-cut">
              <span>{B(UI.explode)}</span>
              <input type="range" min={0} max={100} step={5} value={Math.round(k * 100)} data-test="cable-explode"
                onInput={(e) => setK(Number((e.target as HTMLInputElement).value) / 100)}
                onChange={(e) => say(`${tx(UI.explodeSay)}: ${(e.target as HTMLInputElement).value} %`)} />
            </label>
          </div>
          <p class="small muted cab-dims" data-test="cable-dims">{B(UI.dims)} <SourceChip c={CB3D.dims} /> <SourceChip c={CB3D.approx} /></p>
          <p class="rmu-live" ref={liveRef} role="status" aria-live="polite" hidden={state === 'ok'} />
          <details class="rmu-table">
            <summary>{B(UI.table)}</summary>
            <div class="rmu-table-wrap" tabIndex={0} role="region" aria-label={tx(UI.table)}>
              <table>
                <thead><tr>{UI.head.map((h) => <th scope="col">{B(h)}</th>)}</tr></thead>
                <tbody>{rows.map((r) => <tr><th scope="row">{bidi(r[0]!)}</th><td class="cab-size">{bidi(r[1]!)}</td><td>{bidi(r[2]!)}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        </div>
        <div class="rmu-side">
          <section class="ds-card rmu-parts" aria-labelledby="cable-parts-h">
            <h2 id="cable-parts-h">{B(UI.parts)}</h2>
            <p class="small muted">{B(UI.partsHint)}</p>
            <ol class="rmu-plist cab-plist">
              {CABLE_PARTS.map((p, i) => (
                <li><button class={part === p.id ? 'on' : ''} aria-pressed={part === p.id} data-test={`part-${p.id}`} onClick={() => pick(p.id, false)}>
                  <span class="n" aria-hidden="true">{i + 1}</span> <span>{B(p.title)}</span>
                </button></li>
              ))}
            </ol>
            {sel && (
              <PartCard phone={phone} title={`${selN}. ${tx(sel.title)}`} onClose={() => setPart(null)} back={`[data-test=part-${part}]`}>
                {!phone && <h3 tabIndex={-1} ref={cardRef}>{bidi(`${selN}. ${tx(sel.title)}`)}</h3>}
                <p class="cab-size small">{B(sel.size)}</p>
                <p>{B(sel.body)}</p>
                {sel.chips && <p class="cab-chips">{sel.chips.map((c) => <SourceChip c={c} />)}</p>}
                <p class="small muted cab-labs-h">{B(UI.labs)}</p>
                <div class="cab-labs">{openLabLinks(sel.labs, store.get('gs.dev.labs') === '1').map((l) => <a class="ds-btn" href={l.href}>{B(l.label)}</a>)}</div>
              </PartCard>
            )}
          </section>
          <details class="rmu-src">
            <summary>{B(UI.sources)}</summary>
            <ul>{CABLE_SOURCES.map((s) => <li>{B(s)}</li>)}</ul>
          </details>
        </div>
      </div>
    </section>
  );
}
