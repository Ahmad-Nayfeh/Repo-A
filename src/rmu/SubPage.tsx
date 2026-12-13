import { useEffect, useRef, useState } from 'preact/hooks';
import { lang, store } from '../i18n/i18n';
import { bidi, SourceChip } from '../lab/kit/teach';
import { Icon } from '../ui/icons';
import { PageHead } from '../ui/PageHead';
import { FLOW_STEPS, SUB_SPOTS, SUB_VIEWS, type SubPartId, type SubViewId } from '../three/sub/model';
import type { SubScene } from '../three/sub/subScene';
import { SUB } from '../data/substation';
import { FLOW_TEXT, SUB_PARTS, SUB_SOURCES, SUB_UI as UI, type Text } from './subStrings';
import { exhibitsShown, openLabLinks, RMU_PLACES } from './places';
import { afterPageShown, start3d } from './paint';
import { Tap3D } from './Tap3D';
import './rmu.css';

/**
 * «المعرض: محطة التوزيع المدمجة» (#/gallery/substation, D-080): the 3D package substation (lazy chunk
 * src/three/sub/subScene.ts) with doors that open, a power-flow highlight, its parts list, explanations and links to the
 * labs and the other exhibits. Everything the model shows is also in the parts list, the parts table and the flow
 * steps, so the page works by keyboard, by screen reader and without WebGL. Nothing here imports three.
 */
const L = () => (lang.value === 'ar' ? 'ar' : 'en');
const tx = (s: Text) => s[L()];
const B = (s: Text) => bidi(tx(s));

function glOk(): boolean {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

export function SubPage(_p: { path: string; go: (h: string) => void }) {
  void lang.value;
  const [doors, setDoors] = useState(false);
  const [flow, setFlow] = useState(false);
  const [part, setPart] = useState<SubPartId | null>(null);
  const [view, setView] = useState<SubViewId>('front');
  const [scene, setScene] = useState<SubScene | null>(null);
  const [start, setStart] = useState(() => start3d() !== 'tap'); // software renderer or weak GPU: starts on a tap (D-084)
  const [state, setState] = useState<'loading' | 'ok' | 'nogl' | 'tap'>('loading');
  const host = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLHeadingElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const st = useRef({ doors: false, flow: false });
  st.current = { doors, flow };

  const say = (msg: string) => { if (scene) scene.announce(msg); else if (liveRef.current) liveRef.current.textContent = msg; };
  const pick = (id: SubPartId, focusCard: boolean) => {
    const i = SUB_PARTS.findIndex((p) => p.id === id), p = SUB_PARTS[i]!;
    setPart(id);
    if (SUB_SPOTS[i]?.inside && !st.current.doors) setDoors(true); // an inside part: open the doors to show it
    say(`${i + 1}. ${tx(p.title)}: ${tx(p.size)}`);
    if (focusCard) setTimeout(() => cardRef.current?.focus(), 0);
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;

  useEffect(() => {
    if (!glOk()) { setState('nogl'); return; }
    if (!start) { setState('tap'); return; }
    setState('loading');
    let alive = true, s: SubScene | null = null;
    // the chunk loads at once, the scene is built once the page is on screen (its first frame can hold a slow GPU; D-084)
    void Promise.all([import('../three/sub/subScene'), afterPageShown()]).then(([m]) => {
      if (!alive || !host.current) return;
      try {
        s = new m.SubScene(host.current, {
          quality: store.get('gs.q3d'), keysLabel: tx(UI.keys), caption: tx(UI.caption),
          spots: SUB_PARTS.map((p, i) => ({ ...SUB_SPOTS[i]!, label: tx(p.title), text: String(i + 1) })),
          onSpot: (id) => pickRef.current(id, true),
          onView: setView,
        });
      } catch { setState('nogl'); return; }
      s.setDoors(st.current.doors); s.setFlow(st.current.flow);
      (window as unknown as { __sub?: SubScene }).__sub = s;
      setScene(s); setState('ok');
    });
    return () => {
      alive = false; s?.dispose(); setScene(null);
      const w = window as unknown as { __sub?: SubScene };
      if (s && w.__sub === s) delete w.__sub;
    };
  }, [lang.value, start]);

  const rows = SUB_PARTS.map((p, i) => [`${i + 1}. ${tx(p.title)}`, tx(p.size), tx(p.body)]);
  useEffect(() => { scene?.table(UI.head.map(tx), rows); }, [scene, lang.value]);
  useEffect(() => { scene?.setDoors(doors); }, [scene, doors]);
  useEffect(() => { scene?.setFlow(flow); }, [scene, flow]);

  const pv = (v: SubViewId) => {
    setView(v); scene?.view(v); say(`${tx(UI.viewSay)}: ${tx(UI.view[v])}`);
    if (v !== 'front' && !doors) setDoors(true); // a compartment view looks inside
  };
  const toggleDoors = () => { const d = !doors; setDoors(d); say(`${tx(UI.doorsSay)}: ${tx(d ? UI.open : UI.shut)}`); };
  const toggleFlow = () => { const f = !flow; setFlow(f); say(`${tx(UI.flowSay)}: ${tx(f ? UI.on : UI.off)}`); };
  const sel = SUB_PARTS.find((p) => p.id === part);
  const selN = SUB_PARTS.findIndex((p) => p.id === part) + 1;

  return (
    <section class="rmu-page ds-page screen cab-page sub-page" data-test="sub-gallery">
      <PageHead title={B(UI.title)} sub={B(UI.intro)} />
      <aside class="rmu-disclaimer" data-test="sub-safety">
        <Icon name="info" size={18} />
        <div>
          <p><b>{B(UI.safetyHead)}</b></p>
          <p>{B(UI.safety)}</p>
          <p><a class="ds-btn" href={RMU_PLACES.field.href} data-test="sub-field">{B(UI.toField)}</a></p>
          <p class="small" data-test="sub-generic">{B(UI.generic)}</p>
        </div>
      </aside>
      <nav class="rmu-procs" aria-label={tx(UI.exhibits)} data-test="exhibits">
        {exhibitsShown(store.get('gs.dev.labs') === '1').map((e) => <a href={e.href} aria-current={e.id === 'substation' ? 'page' : undefined} data-test={`exhibit-${e.id}`}>{L() === 'ar' ? e.ar : e.en}</a>)}
      </nav>
      <div class="rmu-grid">
        <div class="rmu-main">
          <div class="rmu-stage" dir="ltr">
            <div class="rmu-host" ref={host} role="group" aria-label={tx(UI.caption)} />
            {state === 'loading' && <p class="rmu-stage-msg" dir="auto">{tx(UI.loading3d)}</p>}
            {state === 'tap' && <Tap3D onStart={() => setStart(true)} />}
            {state === 'nogl' && <p class="rmu-stage-msg" dir="auto" data-test="sub-nogl">{tx(UI.noGl)}</p>}
          </div>
          <div class="rmu-tools">
            <div class="rmu-seg" role="group" aria-label={tx(UI.views)}>
              {SUB_VIEWS.map((v) => (
                <button type="button" aria-pressed={v === view} class={v === view ? 'on' : ''} onClick={() => pv(v)} data-test={`view-${v}`}>{B(UI.view[v])}</button>
              ))}
            </div>
            <div class="rmu-seg sub-toggles">
              <button type="button" aria-pressed={doors} class={doors ? 'on' : ''} onClick={toggleDoors} data-test="sub-doors">{B(UI.doors)}</button>
              <button type="button" aria-pressed={flow} class={flow ? 'on' : ''} onClick={toggleFlow} data-test="sub-flow">{B(UI.flow)}</button>
            </div>
          </div>
          <section class="ds-card sub-flow" aria-labelledby="sub-flow-h" data-test="sub-flow-steps">
            <h2 id="sub-flow-h">{B(UI.flowHead)}</h2>
            <ol>{FLOW_STEPS.map((s) => <li class={`sub-${s === 'lv' || s === 'feeders' ? 'lv' : 'mv'}`}>{B(FLOW_TEXT[s])}</li>)}</ol>
            <p class="small muted">{B(UI.flowHint)}</p>
          </section>
          <p class="small muted cab-dims" data-test="sub-dims">{B(UI.dims)} <SourceChip c={SUB.dps} /> <SourceChip c={SUB.drawn} /></p>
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
          <section class="ds-card rmu-parts" aria-labelledby="sub-parts-h">
            <h2 id="sub-parts-h">{B(UI.parts)}</h2>
            <p class="small muted">{B(UI.partsHint)}</p>
            <ol class="rmu-plist cab-plist">
              {SUB_PARTS.map((p, i) => (
                <li><button class={part === p.id ? 'on' : ''} aria-pressed={part === p.id} data-test={`part-${p.id}`} onClick={() => pick(p.id, false)}>
                  <span class="n" aria-hidden="true">{i + 1}</span> <span>{B(p.title)}</span>
                </button></li>
              ))}
            </ol>
            {sel && (
              <div class="rmu-card" data-test="part-card">
                <h3 tabIndex={-1} ref={cardRef}>{bidi(`${selN}. ${tx(sel.title)}`)}</h3>
                <p class="cab-size small">{B(sel.size)}</p>
                <p>{B(sel.body)}</p>
                <p class="cab-chips">{sel.chips.map((c) => <SourceChip c={c} />)}</p>
                <p class="small muted cab-labs-h">{B(UI.labs)}</p>
                <div class="cab-labs">{openLabLinks(sel.labs, store.get('gs.dev.labs') === '1').map((l) => <a class="ds-btn" href={l.href}>{B(l.label)}</a>)}</div>
              </div>
            )}
          </section>
          <details class="rmu-src">
            <summary>{B(UI.sources)}</summary>
            <ul>{SUB_SOURCES.map((s) => <li>{B(s)}</li>)}</ul>
          </details>
        </div>
      </div>
    </section>
  );
}
