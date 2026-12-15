import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { lang, store, t } from '../i18n/i18n';
import { bidi, SourceChip } from '../lab/kit/teach';
import { CaseCard } from '../lab/kit/template';
import { recordEvidence } from '../lab/kit/evidence';
import { Icon } from '../ui/icons';
import { PageHead } from '../ui/PageHead';
import {
  apply, getFn, shaftFor, singleNet, FN_IDS, REFUSAL_KIND,
  type FnId, type Net, type Op, type Refusal,
} from '../engine/switchgear';
import { act, fieldKey, pending, rulesDone, PROCS, type FieldOp, type FieldState, type ProcCode, type ProcId, type Rule } from '../engine/switching';
import { viewOf, type SceneView } from '../three/rmu/pose';
import type { RmuScene, SpotDef, ViewId } from '../three/rmu/scene';
import { FN_NAME, FIELD_CASE, OPS, POS, PROC_REFUSAL, REFUSAL, RULES, SOURCES, STEP_GOAL, UI, exNames, fmt, opText, parts, portName, type Text } from './strings';
import { RMU_EX_ORDER, RMU_PART_EX } from '../three/rmu/explode';
import { exhibitsShown, openLabLinks, RMU_PLACES } from './places';
import { afterPageShown, start3d } from './paint';
import { labOpen } from '../lab/registry';
import { ExplodePanel, showStage, PhoneIntro, PartCard, StageBox, STAGE_UI, useExhibit, usePhone, type Exhibit3D, type ExItem } from './Stage3D';
import { SeqPanel } from './SeqPanel';
import { leverFor, runSeq, RMU_SEQ, type SeqRun } from './sequence';
import { RMU_MAIN, RMU_TOUR } from './tours';
import './rmu.css';

/**
 * «المعرض» (explorer) and «الميدان» (field procedures) pages. The switchgear engine owns every state change; the 3D
 * scene (lazy chunk) only shows it. Every control is a real button, so the whole page works by keyboard and screen
 * reader, and without WebGL (state table + live region).
 */
const L = () => (lang.value === 'ar' ? 'ar' : 'en');
const splitFn = (port: string) => port.split('.')[1] as FnId;
const tx = (s: Text) => s[L()];
const B = (s: Text) => bidi(tx(s));

export function RmuPage({ path, go }: { path: string; go: (h: string) => void }) {
  void lang.value;
  if (path.startsWith('/field')) {
    const id: ProcId = path === '/field/restore' ? 'restore' : 'isolate';
    return <Field key={id} proc={id} go={go} />;
  }
  return <Gallery go={go} />;
}

// --------------------------------------------------------------------------------------------- 3D host

function glOk(): boolean {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

type SceneOpts = Omit<ConstructorParameters<typeof RmuScene>[1], 'keysLabel' | 'caption' | 'quality'>;
/** Mounts the lazy 3D scene; returns it once built (null while loading or without WebGL). */
function useScene(host: { current: HTMLDivElement | null }, make: () => SceneOpts, key: string) {
  const [scene, setScene] = useState<RmuScene | null>(null);
  const [start, setStart] = useState(() => start3d() !== 'tap'); // software renderer or weak GPU: starts on a tap (D-084)
  const [state, setState] = useState<'loading' | 'ok' | 'nogl' | 'tap'>('loading');
  useEffect(() => {
    if (!glOk()) { setState('nogl'); return; }
    if (!start) { setState('tap'); return; }
    setState('loading');
    let alive = true, s: RmuScene | null = null;
    // the chunk loads at once, the scene is built once the page is on screen (its first frame can hold a slow GPU; D-084)
    void Promise.all([import('../three/rmu/scene'), afterPageShown()]).then(([m]) => {
      if (!alive || !host.current) return;
      try {
        s = new m.RmuScene(host.current, { ...make(), keysLabel: tx(UI.keys), caption: tx(UI.caption), quality: store.get('gs.q3d') });
      } catch { setState('nogl'); return; }
      (window as unknown as { __rmu?: RmuScene }).__rmu = s;
      setScene(s); setState('ok');
    });
    return () => {
      alive = false; s?.dispose(); setScene(null);
      // never leave a disposed scene as the test handle (review RMU-I4)
      const w = window as unknown as { __rmu?: RmuScene };
      if (s && w.__rmu === s) delete w.__rmu;
    };
  }, [key, start]);
  return { scene, state, start: () => setStart(true) };
}

/** The stage with its buttons (D-096): loading and no-WebGL messages inside it. */
function Stage3D({ host, state, label, onStart, scene, tour, all, onAll, busy, after }: { host: { current: HTMLDivElement | null }; state: string; label: string; onStart: () => void; scene: Exhibit3D | null; tour?: typeof RMU_TOUR; all?: boolean; onAll?: (on: boolean) => void; busy?: boolean; after?: ComponentChildren }) {
  return (
    <StageBox host={host} state={state} label={label} onStart={onStart} scene={state === 'ok' ? scene : null} tour={tour} all={all} onAll={onAll} busy={busy} after={after}>
      {state === 'loading' && <p class="rmu-stage-msg" dir="auto">{tx(UI.loading3d)}</p>}
      {state === 'nogl' && <p class="rmu-stage-msg" dir="auto">{tx(UI.noGl)}</p>}
    </StageBox>
  );
}

// --------------------------------------------------------------------------------------------- shared bits

/** `lab`: the refusal is an interlock (or a danger an interlock cannot see), so the box links to the interlocking lab (D-094) */
type Feedback = { kind: 'ok' | 'interlock' | 'safety' | 'state' | 'procedure'; text: string; lab?: boolean } | null;

function FeedbackBox({ fb }: { fb: Feedback }) {
  if (!fb) return null;
  const head = fb.kind === 'interlock' ? UI.refusedInterlock : fb.kind === 'safety' ? UI.refusedSafety : fb.kind === 'procedure' ? UI.refusedProc : fb.kind === 'state' ? UI.refusedState : UI.done;
  return (
    <div class={`rmu-fb rmu-fb-${fb.kind}`} data-test="rmu-feedback">
      <b><Icon name={fb.kind === 'ok' ? 'check' : 'x'} size={16} /> {B(head)}</b>
      <p>{bidi(fb.text)}</p>
      {fb.lab && labOpen('ilock', store.get('gs.dev.labs') === '1') && <a class="ds-btn rmu-link" href="#/lab/ilock?s=2" data-test="rmu-ilock"><Icon name="flask" size={16} /> {B(UI.whyInterlock)}</a>}
    </div>
  );
}

/** An operate label with its position symbol (I, O, earth) drawn as a small badge like the equipment's indicator,
 * in the line-icon style, instead of a loose glyph in the text (review design-r1 M7). */
function Op(s: Text) {
  const m = /^(.*\S)\s+([IO⏚])$/.exec(tx(s));
  if (!m) return B(s);
  return <><span>{bidi(m[1]!)}</span><span class="pos-sym" title={m[2]}>{m[2] === '⏚' ? <Icon name="earth" size={14} title="⏚" /> : m[2]}</span></>;
}

/** Shown on both pages (review RMU-I2): generic training, never live work, not the employer's rules; generic model. */
function Disclaimer() {
  return (
    <aside class="rmu-disclaimer" data-test="rmu-disclaimer">
      <Icon name="info" size={18} />
      <div>
        {lang.value === 'ar' ? <p lang="ar" dir="rtl">{bidi(UI.disclaimerAr)}</p> : <p lang="en" dir="ltr">{UI.disclaimerEn}</p>}
        <details class="rmu-other-lang">
          <summary>{lang.value === 'ar' ? 'English' : 'العربية'}</summary>
          {lang.value === 'ar' ? <p lang="en" dir="ltr">{UI.disclaimerEn}</p> : <p lang="ar" dir="rtl">{bidi(UI.disclaimerAr)}</p>}
        </details>
        <p class="small" data-test="rmu-generic">{B(UI.generic)}</p>
      </div>
    </aside>
  );
}

function stateRows(net: Net, two: boolean): string[][] {
  const lg = L();
  const v = viewOf(net);
  return v.rmus.flatMap((r) => FN_IDS.map((fn) => {
    const f = r.fns[fn];
    const pos = [tx(POS[f.sw]!)];
    if (f.cb) pos.push(tx(f.cb === 'closed' ? POS.cbClosed! : POS.cbOpen!));
    if (f.fuses?.some(Boolean)) pos.push(tx(POS.fuseBlown!));
    if (!r.gasOk) pos.push(tx(POS.gasLow!));
    const locks = [f.lockMain ? tx(POS.lockMain!) : '', f.lockEarth ? tx(POS.lockEarth!) : ''].filter(Boolean).join('، ') || tx(POS.none!);
    return [portName(`${r.id}.${fn}`, lg, two), pos.join(' · '), tx(f.vpis[0] ? POS.lampsOn! : POS.lampsOff!), tx(f.cover === 'open' ? POS.coverOpen! : POS.coverClosed!), locks];
  }));
}

function StateTable({ net, two }: { net: Net; two: boolean }) {
  const rows = stateRows(net, two);
  return (
    <details class="rmu-table">
      <summary>{tx(UI.stateTable)}</summary>
      {/* a focusable, labelled region: keyboard users can scroll it if it ever overflows (review RMU-I3) */}
      <div class="rmu-table-wrap" tabIndex={0} role="region" aria-label={tx(UI.stateTable)}>
        <table>
          <thead><tr>{UI.head.map((h) => <th scope="col">{B(h)}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr>{r.map((c, i) => (i === 0 ? <th scope="row">{bidi(c)}</th> : <td>{bidi(c)}</td>))}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}

function Sources() {
  return (
    <details class="rmu-src">
      <summary>{tx(UI.sources)}</summary>
      <ul>{SOURCES.map((s) => <li>{B(s)}</li>)}</ul>
    </details>
  );
}

/** Text and shaft of a refusal for the feedback box, the live region and the red ring on the model. */
function refusalText(r: Refusal | { code: ProcCode; kind: 'procedure' }): Feedback {
  if (r.kind === 'procedure') return { kind: 'procedure', text: tx(PROC_REFUSAL[r.code as ProcCode]) };
  const c = r.code as keyof typeof REFUSAL;
  return { kind: REFUSAL_KIND[c], text: tx(REFUSAL[c]), lab: REFUSAL_KIND[c] === 'interlock' || c === 'earth-live' || c === 'close-on-earth' };
}
function shaftOf(net: Net, o: FieldOp): 'main' | 'earth' {
  if (o.op === 'set') { const f = getFn(net, o.port); return f ? shaftFor(f.sw, o.to) : 'main'; }
  if (o.op === 'lock') return o.shaft;
  return 'main';
}

function Seg<T extends string>({ label, value, items, onPick, test }: { label: string; value: T; items: { id: T; text: string }[]; onPick: (id: T) => void; test: string }) {
  return (
    <div class="rmu-seg" role="group" aria-label={label}>
      {items.map((it) => (
        <button type="button" aria-pressed={it.id === value} class={it.id === value ? 'on' : ''} onClick={() => onPick(it.id)} data-test={`${test}-${it.id}`}>{bidi(it.text)}</button>
      ))}
    </div>
  );
}

// --------------------------------------------------------------------------------------------- «المعرض»

const GALLERY_SPOTS: Record<string, readonly [number, number, number]> = {
  tank: [-0.5, 1.22, -0.05], busbar: [-0.2, 1.17, -0.12], switch: [0.4, 1.0, -0.06], earthC: [0.52, 0.83, -0.24],
  gauge: [0.06, 1.31, 0.42], mimic: [-0.515, 1.12, 0.41], shafts: [0.545, 1.015, 0.42], vpis: [0.4, 0.75, 0.42],
  padlock: [-0.255, 0.85, 0.42], cable: [-0.4, 0.33, 0.43], bushing: [0.4, 0.4, 0.2], fuse: [0, 0.6, 0.27], earthBar: [-0.5, 0.11, 0.36], test: [-0.33, 0.6, 0.43],
};

function Gallery(_p: { go: (h: string) => void }) {
  const [tee, setTee] = useState<'fuse' | 'cb'>('fuse');
  const [net, setNet] = useState<Net>(() => singleNet('fuse'));
  const [fn, setFn] = useState<FnId>('r2');
  const [cut, setCut] = useState(0);
  const [part, setPart] = useState<string | null>(null);
  const [fb, setFb] = useState<Feedback>(null);
  const [view, setView] = useState<ViewId>('front');
  const [all, setAll] = useState(false);
  const [seq, setSeq] = useState<SeqRun | null>(null);
  const [exOn, setExOn] = useState(false);
  const phone = usePhone();
  const host = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLHeadingElement>(null);
  const plist = useMemo(() => parts(tee), [tee, lang.value]);
  const { scene, state, start } = useScene(host, () => ({
    layout: 'one', tees: [tee], ids: ['A'], main: RMU_MAIN,
    spots: plist.map((p, i) => ({ id: p.id, at: GALLERY_SPOTS[p.id]!, label: `${i + 1}. ${tx(p.title)}`, text: String(i + 1), inside: p.inside, kind: 'part' }) satisfies SpotDef),
    onSpot: (id) => { setPart(id); setTimeout(() => cardRef.current?.focus(), 0); },
    onPick: (p) => setFn(p.split('.')[1] as FnId),
    onView: setView,
  }), `${tee}|${lang.value}`);

  useEffect(() => { if (!scene) return; scene.apply(viewOf(net)); scene.setCut(cut); scene.table(UI.head.map(tx), stateRows(net, false)); }, [scene, net]);
  useEffect(() => { scene?.setCut(cut); }, [scene, cut]);
  useEffect(() => { scene?.showAll(all); }, [scene, all]);
  useEffect(() => { scene?.select(part); }, [scene, part]);
  // a rebuilt scene (tee, language) starts the sequence over
  useEffect(() => { setSeq(null); setExOn(false); }, [scene]);
  useEffect(() => { scene?.setExplode(exOn ? 1 : 0); }, [scene, exOn]);
  useEffect(() => { scene?.showPins(!seq); }, [scene, !!seq]);
  const ex = useExhibit(scene, (s) => { if (s?.cut !== undefined) setCut(s.cut); if (s) { setSeq(null); setExOn(false); scene?.lever(null); } });

  const port = `A.${fn}`;
  const f = getFn(net, port)!;
  const say = (msg: string) => { if (scene) scene.announce(msg); else if (liveRef.current) liveRef.current.textContent = msg; };
  const liveRef = useRef<HTMLParagraphElement>(null);
  const operate = (o: Op) => {
    // a manual operation ends a running sequence (review 3d-r1 M-4)
    if (seq) { setSeq(null); scene?.lever(null); scene?.slow(false); }
    if (exOn) setExOn(false); // the unit operates assembled
    if (o.op === 'cb' && o.to === 'closed' && f.tripped) {
      // a relay trip is not reset by reclosing (review m-3): find the cause first, on control's instruction
      const t: Feedback = { kind: 'safety', text: tx(UI.reclose) };
      setFb(t); say(`${tx(UI.refusedSafety)}: ${t.text}`); scene?.refuse(o.port, 'main');
      return;
    }
    const r = apply(net, o);
    if (!r.ok) {
      const t = refusalText(r.refusal)!;
      setFb(t); say(`${tx(t.kind === 'safety' ? UI.refusedSafety : t.kind === 'interlock' ? UI.refusedInterlock : UI.refusedState)}: ${t.text}`);
      if (o.op !== 'gas') scene?.refuse(o.port, shaftOf(net, o));
      return;
    }
    setNet(r.net);
    const fv = viewOf(r.net).rmus[0]!.fns[fn];
    const pos = `${tx(FN_NAME[fn]!)}: ${tx(POS[fv.sw]!)}${fv.cb ? ` · ${tx(fv.cb === 'closed' ? POS.cbClosed! : POS.cbOpen!)}` : ''} · VPIS ${tx(fv.vpis[0] ? POS.lampsOn! : POS.lampsOff!)}`;
    const extra = (r.events.some((e) => e.endsWith('fuse-blown')) ? ` · ${tx(POS.fuseBlown!)}` : '') + (r.events.some((e) => e.endsWith('cb-trip')) ? `. ${tx(UI.tripNote)}` : '')
      // a successful earth in the gallery reminds of rule 3 (review RMU m-C)
      + (o.op === 'set' && o.to === 'earthed' ? `. ${tx(UI.earthField)}` : '');
    setFb({ kind: 'ok', text: pos + extra }); say(pos + extra);
  };
  const reset = (k: 'fuse' | 'cb') => { setTee(k); setNet(singleNet(k)); setFb(null); setPart(null); setSeq(null); scene?.lever(null); scene?.slow(false); };
  /** «التشغيل خطوةً خطوة» (D-096 B2): every step goes through the engine; the scene shows the lever, the motion and the block. */
  const seqAct = (a: 'start' | 'next' | 'prev' | 'end') => {
    // «إنهاء» returns the unit to service on both exhibits (review 3d-r1 M-5)
    if (a === 'end') { setSeq(null); scene?.lever(null); scene?.slow(false); setNet(singleNet(tee)); setFb(null); setCut(0); return; }
    setExOn(false);
    const i = a === 'start' ? 0 : a === 'next' ? (seq?.i ?? -1) + 1 : Math.max(0, (seq?.i ?? 0) - 1);
    const before = i > 0 ? runSeq(RMU_SEQ, i - 1, tee).net : singleNet(tee);
    const run = runSeq(RMU_SEQ, i, tee), step = RMU_SEQ.steps[run.i]!;
    setFn(splitFn(RMU_SEQ.port)); setPart(null); setFb(null);
    scene?.slow(true);
    const lv = a === 'prev' ? null : leverFor(before, step.op);
    scene?.lever(lv?.port ?? null, lv?.shaft);
    setSeq(run); setNet(run.net);
    setCut(step.cut ?? 0);
    if (step.cam) scene?.tourTo({ id: `seq-${step.id}`, cam: step.cam, caption: step.caption });
    else if (step.view) pv(step.view as ViewId);
    const last = run.last;
    // Back onto a refused step shows the block again, so the model matches the panel (review 3d-r1 M-3)
    if (last && !last.ok) scene?.blocked(RMU_SEQ.port, last.shaft, last.cover, last.code !== 'cb-closed');
    say(`${tx(step.caption)}${last && !last.ok ? ` ${tx(UI.refusedInterlock)}: ${tx(REFUSAL[last.code])}` : ''}`);
  };
  const pv = (v: ViewId) => { setView(v); scene?.view(v); };
  /** «المنظر المفكوك» (D-102): a running sequence ends, the cutaway closes, the parts move apart */
  const toggleEx = () => {
    const on = !exOn;
    if (on) { if (seq) { setSeq(null); scene?.slow(false); setNet(singleNet(tee)); } scene?.lever(null); setCut(0); }
    setExOn(on); showStage(host.current); say(tx(on ? STAGE_UI.exSayOn : STAGE_UI.exSayOff));
  };
  const exN = exNames(tee);
  const exItems: ExItem[] = [...RMU_EX_ORDER].reverse().map((g) => ({ id: g, name: exN[g], nums: plist.map((p, i) => (RMU_PART_EX[p.id] === g ? i + 1 : 0)).filter(Boolean) }));
  const sel = plist.find((p) => p.id === part);
  const two = false;
  const selLinks = sel ? openLabLinks(sel.labs, store.get('gs.dev.labs') === '1') : [];
  const cardBody = sel && <>
    {!phone && <h3 tabIndex={-1} ref={cardRef}>{B(sel.title)}</h3>}
    <p>{B(sel.body)}{sel.chips?.map((c) => <> <SourceChip c={c} /></>)}</p>
    {selLinks.length > 0 && <div class="rmu-labs"><span class="small muted">{B(UI.labs)}</span>{selLinks.map((l) => <a class="ds-btn" href={l.href}><Icon name="flask" size={16} /> {B(l.label)}</a>)}</div>}
  </>;

  return (
    <section class="rmu-page ds-page screen" data-test="rmu-gallery">
      <PageHead crumbs={[{ href: '#/lab', label: t('nav_lab') }]} title={B(UI.galleryTitle)} sub={B(UI.galleryIntro)} />
      <Disclaimer />
      <nav class="rmu-procs" aria-label={lang.value === 'ar' ? 'المعروضات' : 'Exhibits'} data-test="exhibits">
        {exhibitsShown(store.get('gs.dev.labs') === '1').map((e) => <a href={e.href} aria-current={e.id === 'rmu' ? 'page' : undefined} data-test={`exhibit-${e.id}`}>{lang.value === 'ar' ? e.ar : e.en}</a>)}
      </nav>
      <div class="rmu-grid">
        <div class="rmu-main">
          <Stage3D host={host} state={state} label={tx(UI.caption)} onStart={start} scene={ex} tour={RMU_TOUR} all={all} onAll={setAll} busy={!!seq}
            after={<SeqPanel seq={RMU_SEQ} run={seq} onAct={seqAct} />} />
          <PhoneIntro>{B(UI.galleryIntro)}</PhoneIntro>
          <div class="rmu-tools">
            <Seg label={tx(UI.views)} value={view} test="view" items={(['front', 'cut', 'panel', 'cable'] as ViewId[]).map((v) => ({ id: v, text: tx(UI.view[v as 'front']) }))} onPick={(v) => { if (exOn) setExOn(false); pv(v); if (v === 'cut' && cut < 0.5) setCut(0.75); }} />
            <label class="rmu-cut">
              <span>{B(UI.cut)}</span>
              <input type="range" min={0} max={100} step={5} value={Math.round(cut * 100)} onInput={(e) => { const v = Number((e.target as HTMLInputElement).value) / 100; if (v > 0 && exOn) setExOn(false); setCut(v); }} data-test="rmu-cut" />
            </label>
          </div>
          <ExplodePanel on={exOn} onToggle={toggleEx} axis={UI.exAxis} items={exItems} disabled={state !== 'ok'} />
          <p class="rmu-live" ref={liveRef} role="status" aria-live="polite" hidden={state === 'ok'} />
          <FeedbackBox fb={fb} />
          <StateTable net={net} two={two} />
        </div>
        <div class="rmu-side">
          <section class="card rmu-ops" aria-labelledby="rmu-ops-h">
            <h2 id="rmu-ops-h">{B(UI.operate)}</h2>
            <Seg label={tx(UI.unit)} value={fn} test="fn" items={FN_IDS.map((id) => ({ id, text: tx(FN_NAME[id]!) }))} onPick={setFn} />
            <div class="rmu-btns">
              <button onClick={() => operate({ op: 'set', port, to: 'closed' })} aria-pressed={f.sw === 'closed'} data-test="op-close">{Op(OPS.close)}</button>
              <button onClick={() => operate({ op: 'set', port, to: 'open' })} aria-pressed={f.sw === 'open'} data-test="op-open">{Op(OPS.open)}</button>
              <button onClick={() => operate({ op: 'set', port, to: 'earthed' })} aria-pressed={f.sw === 'earthed'} data-test="op-earth">{Op(OPS.earth)}</button>
            </div>
            <div class="rmu-btns">
              <button onClick={() => operate({ op: 'cover', port, to: f.cover === 'open' ? 'closed' : 'open' })} data-test="op-cover">{B(f.cover === 'open' ? OPS.coverClose : OPS.coverOpen)}</button>
              <button onClick={() => operate({ op: 'test', port, to: f.test === 'open' ? 'closed' : 'open' })} data-test="op-test">{B(f.test === 'open' ? OPS.testClose : OPS.testOpen)}</button>
              <button onClick={() => operate({ op: 'lock', port, shaft: 'main', on: !f.lock.main })} data-test="op-lockmain">{B(f.lock.main ? OPS.unlockMain : OPS.lockMain)}</button>
              <button onClick={() => operate({ op: 'lock', port, shaft: 'earth', on: !f.lock.earth })} data-test="op-lockearth">{B(f.lock.earth ? OPS.unlockEarth : OPS.lockEarth)}</button>
              {f.kind === 'cb' && <button onClick={() => operate({ op: 'cb', port, to: f.cb === 'closed' ? 'open' : 'closed' })} data-test="op-cb">{B(f.cb === 'closed' ? OPS.cbOpen : OPS.cbClose)}</button>}
              {f.kind === 'fuse' && <button onClick={() => operate({ op: 'replaceFuses', port })} data-test="op-replace">{B(OPS.replace)}</button>}
            </div>
            <h3>{B(UI.simulate)}</h3>
            <div class="rmu-btns">
              <button onClick={() => operate({ op: 'gas', rmu: 'A', ok: !net.rmus[0]!.gasOk })} data-test="op-gas">{B(net.rmus[0]!.gasOk ? UI.gasLow : UI.gasOk)}</button>
              <button onClick={() => operate({ op: 'fault', port: 'A.t' })} data-test="op-fault">{B(UI.fault)}</button>
            </div>
            <Seg label={tx(UI.tee)} value={tee} test="tee" items={[{ id: 'fuse', text: tx(UI.teeFuse) }, { id: 'cb', text: tx(UI.teeCb) }]} onPick={reset} />
            <button class="ghost rmu-reset" onClick={() => reset(tee)}><Icon name="stepb" size={16} /> {B(UI.reset)}</button>
          </section>
          <section class="card rmu-parts" aria-labelledby="rmu-parts-h">
            <h2 id="rmu-parts-h">{B(UI.parts)}</h2>
            <p class="small muted">{B(UI.partsHint)}</p>
            <ol class="rmu-plist">
              {plist.map((p, i) => (
                <li><button class={part === p.id ? 'on' : ''} aria-pressed={part === p.id} data-test={`part-${p.id}`}
                  onClick={() => { setPart(p.id); if (p.inside && cut < 0.3 && !exOn) { setCut(0.75); pv('cut'); } }}>
                  <span class="n" aria-hidden="true">{i + 1}</span> {B(p.title)}
                </button></li>
              ))}
            </ol>
            {sel && <PartCard phone={phone} title={`${plist.indexOf(sel) + 1}. ${tx(sel.title)}`} onClose={() => setPart(null)} back={`[data-test=part-${part}]`}>{cardBody}</PartCard>}
          </section>
          <p><a class="ds-btn rmu-link" href={RMU_PLACES.field.href}>{B(UI.open3d)} <Icon name="chev" size={16} class="flip-rtl" /></a></p>
          <Sources />
        </div>
      </div>
    </section>
  );
}

// --------------------------------------------------------------------------------------------- «الميدان»

const FIELD_SPOTS = (): SpotDef[] => {
  const out: SpotDef[] = [];
  for (const r of ['A', 'B']) {
    out.push({ id: `tag-${r}`, rmu: r, at: [0, 1.52, 0], label: r, text: r, kind: 'tag' });
    FN_IDS.forEach((fn, i) => out.push({ id: `${r}.${fn}`, rmu: r, at: [(i - 1) * 0.4, 0.66, 0.42], label: portName(`${r}.${fn}`, L(), true), text: `${r}${i + 1}`, kind: 'unit' }));
  }
  return out;
};

function Field({ proc }: { proc: ProcId; go: (h: string) => void }) {
  const P = PROCS[proc];
  const [fs, setFs] = useState<FieldState>(() => P.start());
  const [rmuSel, setRmuSel] = useState<'A' | 'B'>('A');
  const [fn, setFn] = useState<FnId>('r2');
  const [fb, setFb] = useState<Feedback>(null);
  const [log, setLog] = useState<string[]>([]);
  const [hinted, setHinted] = useState<Record<string, boolean>>({});
  const [judged, setJudged] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [view, setView] = useState<ViewId>('both');
  const host = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const goalRef = useRef<HTMLHeadingElement>(null);
  const two = true;
  const skill = `field.${proc}`;
  const { scene, state, start } = useScene(host, () => ({
    layout: 'two', tees: ['fuse', 'cb'], ids: ['A', 'B'], spots: FIELD_SPOTS(),
    onSpot: (id) => { const [r, f] = id.split('.'); if (r && f) { setRmuSel(r as 'A' | 'B'); setFn(f as FnId); } },
    onPick: (p) => { const [r, f] = p.split('.'); setRmuSel(r as 'A' | 'B'); setFn(f as FnId); },
    onView: setView,
  }), `${proc}|${lang.value}`);

  const fex = useExhibit(scene);
  const sv: SceneView = useMemo(() => viewOf(fs.net, fs.screens, ['A.r2', 'B.r1']), [fs]);
  useEffect(() => { if (!scene) return; scene.apply(sv); scene.table(UI.head.map(tx), stateRows(fs.net, two)); }, [scene, sv]);

  const say = (msg: string) => { if (scene) scene.announce(msg); else if (liveRef.current) liveRef.current.textContent = msg; };
  const step = P.steps[fs.step];
  const port = `${rmuSel}.${fn}`;
  const f = getFn(fs.net, port)!;

  const doAct = (o: FieldOp) => {
    const r = act(P, fs, o);
    const sid = step?.id ?? 'done';
    const item = `${skill}.${sid}`;
    if (!r.ok) {
      const t = refusalText(r.refusal)!;
      setFb(t);
      const head = t.kind === 'safety' ? UI.refusedSafety : t.kind === 'interlock' ? UI.refusedInterlock : t.kind === 'procedure' ? UI.refusedProc : UI.refusedState;
      say(`${tx(head)}: ${t.text}`);
      if ('port' in o) scene?.refuse(o.port, shaftOf(fs.net, o));
      if (step && judged[sid] === undefined && r.refusal.code !== 'same') { setJudged({ ...judged, [sid]: false }); recordEvidence(skill, false, item); }
      return;
    }
    const k = fieldKey(o);
    setLog([...log, k]);
    setFs(r.state);
    let msg = opText(k, L(), two);
    if (r.reading) msg += ` - ${tx(r.reading.live ? UI.reading.live : UI.reading.dead)}`;
    if (r.stepDone) {
      if (judged[sid] === undefined) { const ok = !hinted[sid]; setJudged({ ...judged, [sid]: ok }); recordEvidence(skill, ok, item); }
      setShowHint(false);
      const nx = P.steps[r.state.step];
      if (nx) msg += `. ${fmt(tx(UI.stepN), { n: r.state.step + 1, of: P.steps.length })}: ${tx(STEP_GOAL[proc][nx.id]!)}`;
      else msg += `. ${tx(UI.complete)}`;
    }
    setFb({ kind: 'ok', text: msg }); say(msg);
  };
  const reset = () => { setFs(P.start()); setLog([]); setFb(null); setJudged({}); setHinted({}); setShowHint(false); };
  const done = rulesDone(P, fs);
  const pickRmu = (r: 'A' | 'B') => { setRmuSel(r); setView(r); scene?.focusRmu(r); };
  const pickView = (v: ViewId) => { setView(v); scene?.view(v); };
  const okCount = Object.values(judged).filter(Boolean).length;

  return (
    <section class="rmu-page ds-page screen" data-test="rmu-field">
      <PageHead crumbs={[{ href: '#/lab', label: t('nav_lab') }]} title={B(UI.fieldTitle)} sub={B(UI.fieldIntro)} />
      <Disclaimer />
      <nav class="rmu-procs" aria-label={tx(UI.fieldTitle)}>
        <a href="#/field/isolate" aria-current={proc === 'isolate' ? 'page' : undefined} data-test="proc-isolate">{B(UI.procIsolate)}</a>
        <a href="#/field/restore" aria-current={proc === 'restore' ? 'page' : undefined} data-test="proc-restore">{B(UI.procRestore)}</a>
      </nav>
      <div class="rmu-grid">
        <div class="rmu-main">
          {/* the stage first: on a phone the model is near the top, the step card right under it (D-096) */}
          <Stage3D host={host} state={state} label={tx(UI.caption)} onStart={start} scene={fex} />
          <PhoneIntro>{B(UI.fieldIntro)}</PhoneIntro>
          <section class="card rmu-step" aria-labelledby="rmu-goal">
            {step ? (
              <>
                <p class="eyebrow">{fmt(tx(UI.stepN), { n: fs.step + 1, of: P.steps.length })}</p>
                <h2 id="rmu-goal" tabIndex={-1} ref={goalRef} data-test="step-goal">{B(STEP_GOAL[proc][step.id]!)}</h2>
                <button class="ghost rmu-hint" onClick={() => { setShowHint(true); if (judged[step.id] === undefined) setHinted({ ...hinted, [step.id]: true }); }} data-test="hint"><Icon name="bulb" size={16} /> {B(UI.hint)}</button>
                {showHint && <p class="small" data-test="hint-text"><b>{B(UI.hintNext)}</b> {bidi(pending(P, fs).map((k) => opText(k, L(), two)).join(' · '))}</p>}
              </>
            ) : (
              <div data-test="proc-complete">
                <h2 id="rmu-goal">{B(UI.complete)}</h2>
                <p>{B(proc === 'isolate' ? UI.completeIsolate : UI.completeRestore)}</p>
                <p class="small">{fmt(tx(UI.firstTry), { n: okCount, of: P.steps.length })}</p>
                {proc === 'isolate' && <a href="#/field/restore" class="ds-btn primary rmu-link">{B(UI.next)} <Icon name="chev" size={16} class="flip-rtl" /></a>}
              </div>
            )}
          </section>
          {/* the learner's role: under the step card, so on a phone the stage and the step come first (D-096) */}
          <p class="rmu-role" data-test="rmu-role">{B(UI.role)}</p>
          {/* teaching rule 8 (D-101): one case card per procedure, in the kit's wording */}
          <CaseCard {...FIELD_CASE[proc]} test={`case-${proc}`} />
          <div class="rmu-tools">
            <Seg label={tx(UI.views)} value={view} test="view" items={(['both', 'A', 'B'] as ViewId[]).map((v) => ({ id: v, text: tx(UI.view[v as 'both']) }))} onPick={pickView} />
          </div>
          <p class="rmu-live" ref={liveRef} role="status" aria-live="polite" hidden={state === 'ok'} />
          <FeedbackBox fb={fb} />
        </div>
        <div class="rmu-side">
          <section class="card rmu-ops" aria-labelledby="rmu-fops-h">
            <h2 id="rmu-fops-h">{B(UI.operate)}</h2>
            <Seg label={tx(UI.rmu)} value={rmuSel} test="rmu" items={[{ id: 'A', text: `${tx(UI.rmu)} A` }, { id: 'B', text: `${tx(UI.rmu)} B` }]} onPick={pickRmu} />
            <Seg label={tx(UI.unit)} value={fn} test="fn" items={FN_IDS.map((id) => ({ id, text: tx(FN_NAME[id]!) }))} onPick={setFn} />
            <p class="small muted rmu-sel">{bidi(portName(port, L(), two))}: {bidi(tx(POS[f.sw]!))}</p>
            <div class="rmu-btns">
              <button onClick={() => doAct({ op: 'set', port, to: 'closed' })} aria-pressed={f.sw === 'closed'} data-test="op-close">{Op(OPS.close)}</button>
              <button onClick={() => doAct({ op: 'set', port, to: 'open' })} aria-pressed={f.sw === 'open'} data-test="op-open">{Op(OPS.open)}</button>
              <button onClick={() => doAct({ op: 'set', port, to: 'earthed' })} aria-pressed={f.sw === 'earthed'} data-test="op-earth">{Op(OPS.earth)}</button>
            </div>
            <div class="rmu-btns">
              <button onClick={() => doAct({ op: 'lock', port, shaft: 'main', on: !f.lock.main })} data-test="op-lockmain">{B(f.lock.main ? OPS.unlockMain : OPS.lockMain)}</button>
              <button onClick={() => doAct({ op: 'lock', port, shaft: 'earth', on: !f.lock.earth })} data-test="op-lockearth">{B(f.lock.earth ? OPS.unlockEarth : OPS.lockEarth)}</button>
              <button onClick={() => doAct({ op: 'vpis', port })} data-test="op-vpis">{B(OPS.vpis)}</button>
              <button onClick={() => doAct({ op: 'detect', port })} data-test="op-detect">{B(OPS.detect)}</button>
              <button onClick={() => doAct({ op: 'phase', port })} data-test="op-phase">{B(OPS.phase)}</button>
              <button onClick={() => doAct({ op: 'cover', port, to: f.cover === 'open' ? 'closed' : 'open' })} data-test="op-cover">{B(f.cover === 'open' ? OPS.coverClose : OPS.coverOpen)}</button>
              {f.kind === 'cb' && <button onClick={() => doAct({ op: 'cb', port, to: f.cb === 'closed' ? 'open' : 'closed' })} data-test="op-cb">{B(f.cb === 'closed' ? OPS.cbOpen : OPS.cbClose)}</button>}
            </div>
            <div class="rmu-btns">
              <button onClick={() => doAct({ op: 'screen', rmu: rmuSel, on: !fs.screens.includes(rmuSel) })} data-test="op-screen">{bidi(`${tx(fs.screens.includes(rmuSel) ? OPS.unscreen : OPS.screen)} - ${tx(UI.rmu)} ${rmuSel}`)}</button>
            </div>
            <h3>{B(UI.global)}</h3>
            <div class="rmu-btns">
              <button onClick={() => doAct({ op: 'prove' })} data-test="op-prove">{B(OPS.prove)}</button>
              <button onClick={() => doAct({ op: 'permit' })} data-test="op-permit">{B(OPS.permit)}</button>
              <button onClick={() => doAct({ op: 'clear' })} data-test="op-clear">{B(OPS.clear)}</button>
            </div>
            <button class="ghost rmu-reset" onClick={reset} data-test="reset"><Icon name="stepb" size={16} /> {B(UI.reset)}</button>
          </section>
          <section class="card rmu-rules" aria-labelledby="rmu-rules-h">
            <h2 id="rmu-rules-h">{B(UI.rules)}</h2>
            <ol>
              {([1, 2, 3, 4, 5] as Rule[]).map((r) => (
                <li class={done.includes(r) ? 'done' : ''} data-test={`rule-${r}`} data-done={done.includes(r) ? '1' : '0'}>
                  <span class="tick" aria-hidden="true">{done.includes(r) ? <Icon name="check" size={14} /> : r}</span>
                  <span>{B(RULES[r])}{done.includes(r) && <span class="rmu-sr">{` (${tx(UI.done)})`}</span>}</span>
                </li>
              ))}
            </ol>
            <p class="small muted">{B(UI.rulesSrc)}{proc === 'restore' ? ` ${tx(UI.rulesLifted)}` : ''}</p>
          </section>
          <section class="card rmu-log" aria-labelledby="rmu-log-h">
            <h2 id="rmu-log-h">{B(UI.log)}</h2>
            {log.length ? <ol data-test="log">{log.map((k) => <li>{bidi(opText(k, L(), two))}</li>)}</ol> : <p class="small muted">{B(UI.logEmpty)}</p>}
          </section>
          <StateTable net={fs.net} two={two} />
          <p><a class="ds-btn rmu-link" href={RMU_PLACES.gallery.href}>{B(UI.toGallery)} <Icon name="chev" size={16} class="flip-rtl" /></a></p>
          <Sources />
        </div>
      </div>
    </section>
  );
}
