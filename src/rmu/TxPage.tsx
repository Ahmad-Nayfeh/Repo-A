import { useEffect, useRef, useState } from 'preact/hooks';
import { lang, store, t } from '../i18n/i18n';
import { bidi, SourceChip } from '../lab/kit/teach';
import { Icon } from '../ui/icons';
import { PageHead } from '../ui/PageHead';
import { INSIDE_K, SHOW_K, TX_EX_ORDER, TX_PART_EX, TX_SPOTS, TX_VIEWS, type TxPartId, type TxViewId } from '../three/tx/model';
import type { TxScene } from '../three/tx/txScene';
import { TX_EX_NAMES, TX_PARTS, TX_SOURCES, TX_UI as UI, type Text } from './txStrings';
import { exhibitsShown, openLabLinks, RMU_PLACES } from './places';
import { afterPageShown, start3d } from './paint';
import { ExplodePanel, showStage, PhoneIntro, PartCard, StageBox, STAGE_UI, useExhibit, usePhone, type ExItem } from './Stage3D';
import { TX_MAIN, TX_TOUR } from './tours';
import './rmu.css';

/**
 * «المعرض: محوّل التوزيع» (#/gallery/tx): the 3D transformer cutaway (lazy chunk src/three/tx/txScene.ts) with its
 * parts list, explanations and lab links. Everything the model shows is also in the parts list and the parts table,
 * so the page works by keyboard, by screen reader and without WebGL. Nothing here imports three.
 */
const L = () => (lang.value === 'ar' ? 'ar' : 'en');
const tx = (s: Text) => s[L()];
const B = (s: Text) => bidi(tx(s));

function glOk(): boolean {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

export function TxPage(_p: { path: string; go: (h: string) => void }) {
  void lang.value;
  const [cut, setCut] = useState(0);
  const [part, setPart] = useState<TxPartId | null>(null);
  const [view, setView] = useState<TxViewId>('front');
  const [scene, setScene] = useState<TxScene | null>(null);
  const [start, setStart] = useState(() => start3d() !== 'tap'); // software renderer or weak GPU: starts on a tap (D-084)
  const [state, setState] = useState<'loading' | 'ok' | 'nogl' | 'tap'>('loading');
  const [all, setAll] = useState(false);
  const [ex, setEx] = useState(false);
  const exRef = useRef(false);
  exRef.current = ex;
  const phone = usePhone();
  const host = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLHeadingElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const cutRef = useRef(0);
  cutRef.current = cut;

  const say = (msg: string) => { if (scene) scene.announce(msg); else if (liveRef.current) liveRef.current.textContent = msg; };
  const pick = (id: TxPartId, focusCard: boolean) => {
    const i = TX_PARTS.findIndex((p) => p.id === id), p = TX_PARTS[i]!;
    setPart(id);
    // an inside part shows through the cutaway; in the exploded view the core and the windings are already out (D-102)
    if (TX_SPOTS[i]?.inside && cutRef.current < INSIDE_K && !(exRef.current && TX_PART_EX[id] !== 'tank')) { setEx(false); setCut(SHOW_K); }
    say(`${i + 1}. ${tx(p.title)}`);
    if (focusCard) setTimeout(() => cardRef.current?.focus(), 0);
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;

  useEffect(() => {
    if (!glOk()) { setState('nogl'); return; }
    if (!start) { setState('tap'); return; }
    setState('loading');
    let alive = true, s: TxScene | null = null;
    // the chunk loads at once, the scene is built once the page is on screen (its first frame can hold a slow GPU; D-084)
    void Promise.all([import('../three/tx/txScene'), afterPageShown()]).then(([m]) => {
      if (!alive || !host.current) return;
      try {
        s = new m.TxScene(host.current, {
          quality: store.get('gs.q3d'), keysLabel: tx(UI.keys), caption: tx(UI.caption),
          spots: TX_PARTS.map((p, i) => ({ ...TX_SPOTS[i]!, label: tx(p.title), text: String(i + 1) })),
          onSpot: (id) => pickRef.current(id, true),
          onView: setView, main: TX_MAIN,
        });
      } catch { setState('nogl'); return; }
      s.setCut(cutRef.current);
      (window as unknown as { __tx?: TxScene }).__tx = s;
      setScene(s); setState('ok');
    });
    return () => {
      alive = false; s?.dispose(); setScene(null);
      const w = window as unknown as { __tx?: TxScene };
      if (s && w.__tx === s) delete w.__tx;
    };
  }, [lang.value, start]);

  const rows = TX_PARTS.map((p, i) => [`${i + 1}. ${tx(p.title)}`, tx(p.body)]);
  useEffect(() => { scene?.table(UI.head.map(tx), rows); }, [scene, lang.value]);
  useEffect(() => { scene?.setCut(cut); }, [scene, cut]);
  useEffect(() => { scene?.setExplode(ex ? 1 : 0); }, [scene, ex]);
  useEffect(() => { scene?.showAll(all); }, [scene, all]);
  // a tour stop shows the assembled unit (its cutaway and camera)
  const exh = useExhibit(scene, (s) => { if (s) setEx(false); if (s?.cut !== undefined) setCut(s.cut); });
  const toggleEx = () => { const on = !ex; setEx(on); if (on) setCut(0); showStage(host.current); say(tx(on ? STAGE_UI.exSayOn : STAGE_UI.exSayOff)); };
  // the groups top to bottom when apart, each with the numbers of the listed parts that move with it
  const exItems: ExItem[] = [...TX_EX_ORDER].reverse().map((g) => ({ id: g, name: TX_EX_NAMES[g], nums: TX_PARTS.map((p, i) => (TX_PART_EX[p.id] === g ? i + 1 : 0)).filter(Boolean) }));
  useEffect(() => { scene?.select(part); }, [scene, part]);

  const pv = (v: TxViewId) => { setView(v); scene?.view(v); say(`${tx(UI.viewSay)}: ${tx(UI.view[v])}`); };
  const sel = TX_PARTS.find((p) => p.id === part);
  const selN = TX_PARTS.findIndex((p) => p.id === part) + 1;

  return (
    <section class="rmu-page ds-page screen" data-test="tx-gallery">
      <PageHead crumbs={[{ href: '#/lab', label: t('nav_lab') }]} title={B(UI.title)} sub={B(UI.intro)} />
      <aside class="rmu-disclaimer" data-test="tx-safety">
        <Icon name="info" size={18} />
        <div>
          <p><b>{B(UI.safetyHead)}</b></p>
          <p>{B(UI.safety)}</p>
          <p><a class="ds-btn" href={RMU_PLACES.field.href} data-test="tx-field">{B(UI.toField)} <Icon name="chev" size={16} class="flip-rtl" /></a></p>
          <p class="small" data-test="tx-generic">{B(UI.generic)}</p>
        </div>
      </aside>
      <nav class="rmu-procs" aria-label={tx(UI.exhibits)} data-test="exhibits">
        {exhibitsShown(store.get('gs.dev.labs') === '1').map((e) => <a href={e.href} aria-current={e.id === 'tx' ? 'page' : undefined} data-test={`exhibit-${e.id}`}>{L() === 'ar' ? e.ar : e.en}</a>)}
      </nav>
      <div class="rmu-grid">
        <div class="rmu-main">
          <StageBox host={host} state={state} label={tx(UI.caption)} onStart={() => setStart(true)} scene={state === 'ok' ? exh : null} tour={TX_TOUR} all={all} onAll={setAll}>
            {state === 'loading' && <p class="rmu-stage-msg" dir="auto">{tx(UI.loading3d)}</p>}
            {state === 'nogl' && <p class="rmu-stage-msg" dir="auto" data-test="tx-nogl">{tx(UI.noGl)}</p>}
          </StageBox>
          <PhoneIntro>{B(UI.intro)}</PhoneIntro>
          <div class="rmu-tools">
            <div class="rmu-seg" role="group" aria-label={tx(UI.views)}>
              {TX_VIEWS.map((v) => (
                <button type="button" aria-pressed={v === view} class={v === view ? 'on' : ''} onClick={() => { if (ex) setEx(false); pv(v); if (v === 'cut' && cut < INSIDE_K) setCut(SHOW_K); }} data-test={`view-${v}`}>{B(UI.view[v])}</button>
              ))}
            </div>
            <label class="rmu-cut">
              <span>{B(UI.cut)}</span>
              <input type="range" min={0} max={100} step={5} value={Math.round(cut * 100)} data-test="tx-cut"
                onInput={(e) => { const v = Number((e.target as HTMLInputElement).value) / 100; if (v > 0 && ex) setEx(false); setCut(v); }}
                onChange={(e) => say(`${tx(UI.cutSay)}: ${(e.target as HTMLInputElement).value} %`)} />
            </label>
          </div>
          <ExplodePanel on={ex} onToggle={toggleEx} axis={UI.exAxis} items={exItems} disabled={state !== 'ok'} />
          <p class="rmu-live" ref={liveRef} role="status" aria-live="polite" hidden={state === 'ok'} />
          <details class="rmu-table">
            <summary>{B(UI.table)}</summary>
            <div class="rmu-table-wrap" tabIndex={0} role="region" aria-label={tx(UI.table)}>
              <table>
                <thead><tr>{UI.head.map((h) => <th scope="col">{B(h)}</th>)}</tr></thead>
                <tbody>{rows.map((r) => <tr><th scope="row">{bidi(r[0]!)}</th><td>{bidi(r[1]!)}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        </div>
        <div class="rmu-side">
          <section class="card rmu-parts" aria-labelledby="tx-parts-h">
            <h2 id="tx-parts-h">{B(UI.parts)}</h2>
            <p class="small muted">{B(UI.partsHint)}</p>
            <ol class="rmu-plist">
              {TX_PARTS.map((p, i) => (
                <li><button class={part === p.id ? 'on' : ''} aria-pressed={part === p.id} data-test={`part-${p.id}`} onClick={() => pick(p.id, false)}>
                  <span class="n" aria-hidden="true">{i + 1}</span> <span>{B(p.title)}</span>
                </button></li>
              ))}
            </ol>
            {sel && (
              <PartCard phone={phone} title={`${selN}. ${tx(sel.title)}`} onClose={() => setPart(null)} back={`[data-test=part-${part}]`}>
                {!phone && <h3 tabIndex={-1} ref={cardRef}>{bidi(`${selN}. ${tx(sel.title)}`)}</h3>}
                <p>{B(sel.body)}{sel.chips?.map((c) => <> <SourceChip c={c} /></>)}</p>
                <div class="rmu-labs"><span class="small muted">{B(UI.labs)}</span>{openLabLinks(sel.labs, store.get('gs.dev.labs') === '1').map((l) => <a class="ds-btn" href={l.href}><Icon name="flask" size={16} /> {B(l.label)}</a>)}</div>
              </PartCard>
            )}
          </section>
          <details class="rmu-src">
            <summary>{B(UI.sources)}</summary>
            <ul>{TX_SOURCES.map((s) => <li>{B(s)}</li>)}</ul>
          </details>
        </div>
      </div>
    </section>
  );
}
