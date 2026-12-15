import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import {
  operate, NORMAL, txLive, cableLive, KEY_PLACES, arrival, minDelay, feederFault, busClear, PATH_MS, DEFAULT_BLOCK,
  type Lineup, type Fit, type Op, type KeyId, type Result, type PathKind,
} from '../../engine/interlock';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { ButSoChain, ButSoTable, useChain, type ButSoStep } from '../kit/ButSoChain';
import { Challenge, Quiz, SourceChip, tx, type Text, type NStep, type WInput, type QuizItem, Rx, RxS, bidi, svgText } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, TPL } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { Icon } from '../../ui/icons';
import { store } from '../../i18n/i18n';
import { IL } from '../../data/constants';
import { S, CHAIN, QA, type KindId } from './strings';
import { q1, q2, q3, type Made } from './items';
import F from './ilock.texmap';
import { SYMS, FORMULAS, TOPICS, PROSE, NOTES, HOWTO, OVERVIEW, WORKED } from './teach';
import './ilock.css';

/**
 * Interlocking, built up as a "but… so…" chain (docs/labs/ilock.md, docs/METHOD-but-so.md; D-094). Screen 1 is the
 * chain; screen 2 a line-up (RMU tee-off, transformer door, LV breaker, an LV backfeed source) where the learner tries
 * operations with the interlock layers of their choice and sees which layer refuses what, or what gets through; screen 3
 * the trapped-key transfer as a task; screen 4 the timing of a reverse-blocking busbar scheme; screen 5 which layer for
 * which hazard. Logic and times from src/engine/interlock.ts, cross-checked in validation/check_ilock.py.
 */
const LAB = 'ilock';
const openKey = (n: number) => `gs.lab${LAB}.open.${n}`;
const CHAIN_KEY = `gs.lab${LAB}.chain`;
/** screen 1 opens when the whole chain is open; screens 2–5 when their items had one attempt each */
export const screenOpen = (n: number) => (n === 1 ? Number(store.get(CHAIN_KEY)) >= CHAIN.length : store.get(openKey(n)) === '1');

function useGate(screen: number, ids: string[]) {
  const [open, setOpen] = useState(() => screenOpen(screen));
  const dKey = `gs.lab${LAB}.done.${screen}`;
  const [done, setDone] = useState<string[]>(() => { try { return JSON.parse(store.get(dKey) || '[]') as string[]; } catch { return []; } });
  const mark = (id: string) => setDone((d) => {
    const n = d.includes(id) ? d : [...d, id];
    store.set(dKey, JSON.stringify(n));
    if (ids.every((x) => n.includes(x))) { store.set(openKey(screen), '1'); setOpen(true); }
    return n;
  });
  return { open, mark, done: (id: string) => open || done.includes(id) };
}
function Predict({ children }: { children: ComponentChildren }) { return <div class="k-predict"><p class="k-note"><Rx t={S.predict} /></p>{children}</div>; }
function Locked() { return <p class="k-note k-locked" data-test="locked"><Rx t={S.locked} /></p>; }
function Field({ label, children, cls }: { label: Text; children: ComponentChildren; cls?: string }) { return <div class={`k-field${cls ? ` ${cls}` : ''}`}><span class="k-lbl"><Rx t={label} /></span>{children}</div>; }
function Readout({ rows, test }: { rows: [Text, string][]; test?: string }) {
  return <dl class={`k-readout tp-n${rows.length}`} data-test={test}>{rows.map(([l, v], i) => <div key={i}><dt><Rx t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Lamps({ rows, test }: { rows: [Text, boolean][]; test: string }) {
  return (
    <ul class="k-lamps tp" data-test={test}>
      {rows.map(([l, ok], i) => <li key={i} class={ok ? 'on' : ''} data-ok={ok ? '1' : '0'}><i aria-hidden="true" /><span><Rx t={l} /></span> <span class="sr-only">{ok ? '✓' : '✗'}</span></li>)}
    </ul>
  );
}
const mcq = (id: string, stem: Text, opts: Record<string, Text>, answer: string, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem: stem.en, options: Object.entries(opts).map(([k, t]) => ({ id: k, text: t })), answer, wrong, solution });
const ans = (skill: string, mark: (id: string) => void) => (id: string, ok: boolean) => { recordEvidence(skill, ok, `${LAB}.${id}`); mark(id); };
const ms = (v: number) => `${Math.round(v)} ms`;

// ── screen 1: the chain ─────────────────────────────────────────────────────────────────────────────────────────
function Screen1({ goScr, onChain }: { goScr: (n: number) => void; onChain: () => void }) {
  const chain = useChain(CHAIN_KEY, CHAIN.length);
  const onAnswer = (id: string, ok: boolean) => recordEvidence('ilock.chain', ok, `${LAB}.chain.${id}`);
  const c = { ...chain, open: (k: number) => { chain.open(k); if (k >= CHAIN.length) onChain(); } };
  const fill = (t: Text, n: number) => tx(t).replace('{n}', String(n));
  // a step whose break is the key of a screen's items waits for that screen (METHOD §5.1)
  const wait = (s: ButSoStep) => (s.needs && !screenOpen(s.needs) ? (
    <div class="bs-wait" data-test="bs-wait">
      <p>{fill(S.wait, s.needs)}</p>
      <button type="button" class="primary bs-go" onClick={() => goScr(s.needs!)}>{fill(S.go, s.needs)} <Icon name="chev" size={16} class="flip-rtl" /></button>
    </div>
  ) : null);
  return (
    <>
      <p><Rx t={S.chainIntro} /></p>
      <ButSoChain goal={S.goal} start={S.start} steps={CHAIN} result={S.result} labels={S.lbl} chain={c} onSim={goScr} onAnswer={onAnswer} wait={wait}
        after={<>
          <p class="k-note" data-test="chain-done"><Rx t={S.chainDone} /></p>
          <ButSoTable steps={CHAIN} caption={S.sumCap} cols={S.sumCols} />
        </>} />
      <p class="k-note"><SourceChip c={IL.mandatory} /> <SourceChip c={IL.keyNote} /> <SourceChip c={IL.aux} /> <SourceChip c={IL.blocking} /> <SourceChip c={IL.intertrip} /> <SourceChip c={IL.reclose} /> <SourceChip c={IL.sync} /> <SourceChip c={IL.deadBus} /></p>
    </>
  );
}

// ── the line-up (screens 2 and 3) ────────────────────────────────────────────────────────────────────────────────
/** `proc`: refused by the procedure (screen 3: prove dead first), not by an interlock */
interface LogRow { op: Op; r: Result; proc?: Text }
function opLabel(o: Op): string {
  switch (o.op) {
    case 'cb': return tx(o.to === 'closed' ? S.ops.cbClose : S.ops.cbOpen);
    case 'ds': return tx(o.to === 'closed' ? S.ops.dsClosed : o.to === 'open' ? S.ops.dsOpen : S.ops.dsEarth);
    case 'cover': return tx(o.to === 'open' ? S.ops.coverOpen : S.ops.coverClose);
    case 'door': return tx(o.to === 'open' ? S.ops.doorOpen : S.ops.doorClose);
    case 'lv': return tx(o.to === 'closed' ? S.ops.lvClose : S.ops.lvOpen);
    case 'gen': return tx(o.on ? S.ops.genOn : S.ops.genOff);
    case 'key': return `${tx(S.keyName[o.key]).split(' ')[0]} ${o.key}: ${tx(S.keyTo[o.to])}`;
  }
}
/** the result as one sentence, for the line-up's single live region */
function say(row: LogRow): string {
  const { r } = row;
  if (row.proc) return `${tx(S.proc)}. ${opLabel(row.op)}: ${tx(row.proc)}`;
  if (r.ok) return `${tx(r.hazard ? S.fb.hazard : S.fb.done)}. ${opLabel(row.op)}${r.hazard ? `: ${tx(S.haz[r.hazard])}` : ''}`;
  const f = r.refused[0]!;
  return `${tx(f.layer === 'state' ? S.fb.same : S.fb.by[f.layer])}. ${opLabel(row.op)}: ${tx(S.why[f.why])}`;
}
/** shown inside the card that was operated (not a live region: the line-up has one that is always mounted) */
function Feedback({ row }: { row: LogRow | null }) {
  if (!row) return null;
  const { r } = row;
  if (row.proc) return (
    <div class="il-fb no" data-test="il-fb" data-kind="proc">
      <b><Icon name="info" size={16} /> {bidi(tx(S.proc))}</b>
      <p>{bidi(opLabel(row.op))}: {bidi(tx(row.proc))}</p>
    </div>
  );
  if (r.ok) return (
    <div class={`il-fb ${r.hazard ? 'haz' : 'ok'}`} data-test="il-fb" data-kind={r.hazard ? 'hazard' : 'ok'}>
      <b><Icon name={r.hazard ? 'x' : 'check'} size={16} /> {bidi(tx(r.hazard ? S.fb.hazard : S.fb.done))}</b>
      <p>{bidi(opLabel(row.op))}{r.hazard ? <>: {bidi(tx(S.haz[r.hazard]))}</> : null}</p>
    </div>
  );
  const first = r.refused[0]!;
  const head = first.layer === 'state' ? S.fb.same : S.fb.by[first.layer];
  const rest = r.refused.slice(1);
  return (
    <div class="il-fb no" data-test="il-fb" data-kind={first.layer}>
      <b><Icon name="lock" size={16} /> {bidi(tx(head))}</b>
      <p>{bidi(opLabel(row.op))}: {bidi(tx(S.why[first.why]))}</p>
      {rest.length > 0 && <p class="small">{bidi(tx(S.fb.also))} {rest.map((x) => (x.layer === 'state' ? '' : `${tx(S.fb.by[x.layer])}: ${tx(S.why[x.why])}`)).map((t, i) => <span key={i}>{bidi(t)} </span>)}</p>}
    </div>
  );
}

/** which card an operation belongs to: its feedback is shown inside that card, next to the button that was pressed */
const cardOf = (o: Op) => (o.op === 'key' ? 'keys' : o.op);
function LineView({ net, fit, act, showKeys, test, last }: { net: Lineup; fit: Fit; act: (o: Op) => void; showKeys: boolean; test: string; last: LogRow | null }) {
  // a short verb on the button (the card names the device); the accessible name is the full operation and contains the verb
  const B = (o: Op, t: Text, pressed?: boolean) => <button type="button" class="il-op" aria-pressed={pressed} aria-label={opLabel(o)} onClick={() => act(o)} data-op={`${o.op}:${'to' in o ? o.to : 'on' in o ? String(o.on) : ''}`}>{bidi(tx(t))}</button>;
  const fb = (card: string) => (last && cardOf(last.op) === card ? <Feedback row={last} /> : null);
  const st = (v: string) => tx(S.st[v as keyof typeof S.st]);
  const tl = txLive(net), cl = cableLive(net);
  return (
    <section class="il-line-wrap" aria-labelledby={`${test}-h`} data-test={test}>
      <h3 class="k-h" id={`${test}-h`}><Rx t={S.lineH} /></h3>
      <p class="sr-only" role="status" aria-live="polite" data-test="il-live-msg">{last ? say(last) : ''}</p>
      <p class="il-live" data-test="il-live">
        <span class={`il-chip ${tl ? 'live' : ''}`} data-live={tl ? '1' : '0'}>{bidi(`${tx(S.txLive)}: ${tx(tl ? S.live : S.dead)}`)}</span>
        <span class={`il-chip ${cl ? 'live' : net.ds === 'earthed' ? 'earth' : ''}`} data-live={cl ? '1' : '0'}>{bidi(`${tx(S.cableLive)}: ${tx(cl ? S.live : net.ds === 'earthed' ? S.st.earthed : S.dead)}`)}</span>
      </p>
      <ol class="il-line">
        <li class="il-dev"><span class="il-name"><Rx t={S.dev.cb} /></span><span class="il-st" data-test="st-cb">{bidi(st(net.cb))}</span>
          <div class="il-ops">{B({ op: 'cb', to: 'open' }, S.verb.open, net.cb === 'open')}{B({ op: 'cb', to: 'closed' }, S.verb.close, net.cb === 'closed')}</div>{fb('cb')}</li>
        <li class="il-dev"><span class="il-name"><Rx t={S.dev.ds} /></span><span class="il-st" data-test="st-ds">{bidi(st(net.ds))}</span>
          <div class="il-ops">{B({ op: 'ds', to: 'closed' }, S.verb.close, net.ds === 'closed')}{B({ op: 'ds', to: 'open' }, S.verb.open, net.ds === 'open')}{B({ op: 'ds', to: 'earthed' }, S.verb.earth, net.ds === 'earthed')}</div>{fb('ds')}</li>
        <li class="il-dev"><span class="il-name"><Rx t={S.dev.cover} /></span><span class="il-st" data-test="st-cover">{bidi(st(net.cover))}</span>
          <div class="il-ops">{B({ op: 'cover', to: 'open' }, S.verb.open, net.cover === 'open')}{B({ op: 'cover', to: 'closed' }, S.verb.refit, net.cover === 'closed')}</div>{fb('cover')}</li>
        <li class="il-dev"><span class="il-name"><Rx t={S.dev.door} /></span><span class="il-st" data-test="st-door">{bidi(st(net.door))}</span>
          <div class="il-ops">{B({ op: 'door', to: 'open' }, S.verb.open, net.door === 'open')}{B({ op: 'door', to: 'closed' }, S.verb.close, net.door === 'closed')}</div>{fb('door')}</li>
        <li class="il-dev"><span class="il-name"><Rx t={S.dev.lv} /></span><span class="il-st" data-test="st-lv">{bidi(st(net.lv))}</span>
          <div class="il-ops">{B({ op: 'lv', to: 'open' }, S.verb.open, net.lv === 'open')}{B({ op: 'lv', to: 'closed' }, S.verb.close, net.lv === 'closed')}</div>{fb('lv')}</li>
        <li class="il-dev"><span class="il-name"><Rx t={S.dev.gen} /></span><span class="il-st" data-test="st-gen">{bidi(st(net.gen ? 'running' : 'stopped'))}</span>
          <div class="il-ops">{B({ op: 'gen', on: true }, S.verb.start, net.gen)}{B({ op: 'gen', on: false }, S.verb.stop, !net.gen)}</div>{fb('gen')}</li>
      </ol>
      {showKeys && fit.key && (
        <div class="il-keys" data-test="il-keys">
          <h3 class="k-h"><Rx t={S.keysH} /></h3>
          {(['L', 'S'] as KeyId[]).map((k) => (
            <div class="il-key" key={k} data-test={`key-${k}`} data-at={net.keys[k]}>
              <span class="il-name"><Icon name="lock" size={16} /> {bidi(tx(S.keyName[k]))}</span>
              <span class="il-st">{bidi(tx(S.keyAt[net.keys[k]]))}</span>
              <div class="il-ops">{KEY_PLACES[k].filter((p) => p !== net.keys[k]).map((p) => (
                <button type="button" class="il-op" key={p} onClick={() => act({ op: 'key', key: k, to: p })} data-op={`key:${k}:${p}`}>{bidi(tx(S.keyTo[p]))}</button>
              ))}</div>
            </div>
          ))}
          {fb('keys')}
        </div>
      )}
    </section>
  );
}

function Log({ log }: { log: LogRow[] }) {
  return (
    <details class="il-log">
      <summary>{bidi(tx(S.logH))} <span dir="ltr">({log.length})</span></summary>
      {log.length ? <ol data-test="il-log">{log.slice(-12).map((x, i) => <li key={i} class={x.r.ok ? (x.r.hazard ? 'haz' : 'ok') : 'no'}>{bidi(opLabel(x.op))} - {bidi(tx(x.proc ? S.proc : x.r.ok ? (x.r.hazard ? S.haz[x.r.hazard] : S.fb.done) : x.r.refused[0]!.layer === 'state' ? S.fb.same : S.fb.by[x.r.refused[0]!.layer as 'mech'])) }</li>)}</ol>
        : <p class="k-note">{bidi(tx(S.logEmpty))}</p>}
    </details>
  );
}

// ── screen 2: which layer refuses what ───────────────────────────────────────────────────────────────────────────
const C12: QuizItem[] = [
  mcq('c1', S.c1, S.c1o, 'b', S.c1w, S.c1s),
  mcq('c2', S.c2, S.c2o, 'b', S.c2w, S.c2s),
];
type SeeId = keyof typeof S.see;
function Screen2() {
  const g = useGate(2, ['c1', 'c2']);
  const [fit, setFit] = useState<Fit>({ mech: true, key: false, elec: false, aux: 'ok', design: 'permit', bypass: false, spare: false });
  const [net, setNet] = useState<Lineup>(NORMAL);
  const [log, setLog] = useState<LogRow[]>([]);
  const [seen, setSeen] = useState<SeeId[]>([]);
  const act = (o: Op) => {
    const r = operate(net, o, fit);
    if (r.ok) setNet(r.net);
    setLog([...log, { op: o, r }]);
    const add: SeeId[] = [];
    if (!r.ok && r.refused.some((x) => x.layer === 'mech' && x.why === 'cb-closed')) add.push('mechDs');
    if (r.hazard === 'earth-live' && net.lv === 'closed' && net.gen && fit.mech && !fit.key && !fit.elec) add.push('backfeed');
    if (!r.ok && r.refused.some((x) => x.layer === 'key' && x.why === 'earth-needs-L')) add.push('keyEarth');
    if (r.hazard && fit.elec && fit.aux === 'lost' && fit.design === 'block') add.push('lostBlock');
    if (!r.ok && r.refused.some((x) => x.why === 'e-no-aux')) add.push('lostPermit');
    if (add.some((a) => !seen.includes(a))) setSeen([...seen, ...add.filter((a) => !seen.includes(a))]);
  };
  const set = (p: Partial<Fit>) => setFit({ ...fit, ...p });
  const onoff = (v: boolean) => (v ? 'yes' : 'no'); // not 'on': a radio's default value is "on", so Preact would leave the attribute unset
  const oo = [{ id: 'yes', label: tx(S.on) }, { id: 'no', label: tx(S.off) }];
  const last = log[log.length - 1] ?? null;
  const keysOk = screenOpen(3);
  const shown = (Object.keys(S.see) as SeeId[]).filter((k) => keysOk || k !== 'keyEarth');
  const all = shown.every((k) => seen.includes(k));
  return (
    <>
      <p><Rx t={S.intro2} /></p>
      <Predict><Quiz items={C12} onAnswer={ans('ilock.seq', g.mark)} /></Predict>
      {!g.open ? <Locked /> : <div class="il-sim" data-test="s2-open">
        <fieldset class="il-fit"><legend><Rx t={S.fitL} /></legend>
          <Field label={S.layer.mech}><Choices name="fit-mech" value={onoff(fit.mech)} options={oo} onChange={(v) => set({ mech: v === 'yes' })} /></Field>
          {/* the keys arrive after screen 3's predictions: their locks' refusals would answer C3 and C4 (review ilock-r1 I-2) */}
          {keysOk && <Field label={S.layer.key}><Choices name="fit-key" value={onoff(fit.key)} options={oo} onChange={(v) => set({ key: v === 'yes' })} /></Field>}
          <Field label={S.layer.elec}><Choices name="fit-elec" value={onoff(fit.elec)} options={oo} onChange={(v) => set({ elec: v === 'yes' })} /></Field>
          {fit.elec && <>
            <Field label={S.auxL}><Choices name="aux" value={fit.aux} options={[{ id: 'ok', label: tx(S.auxOk) }, { id: 'lost', label: tx(S.auxLost) }]} onChange={(v) => set({ aux: v as Fit['aux'] })} /></Field>
            <Field label={S.designL}><Choices name="design" value={fit.design} options={[{ id: 'permit', label: tx(S.designPermit) }, { id: 'block', label: tx(S.designBlock) }]} onChange={(v) => set({ design: v as Fit['design'] })} /></Field>
            <Field label={S.bypassL}><Choices name="bypass" value={fit.bypass ? 'yes' : 'no'} options={[{ id: 'no', label: tx(S.bypassOff) }, { id: 'yes', label: tx(S.bypassOn) }]} onChange={(v) => set({ bypass: v === 'yes' })} /></Field>
          </>}
        </fieldset>
        <LineView net={net} fit={fit} act={act} showKeys test="line2" last={last} />
        <button type="button" class="ghost" onClick={() => { setNet(NORMAL); setLog([]); }} data-test="il-reset"><Icon name="stepb" size={16} /> {bidi(tx(S.reset))}</button>
        <h3 class="k-h"><Rx t={S.seeH} /></h3>
        <Lamps test="see2" rows={shown.map((k) => [S.see[k], seen.includes(k)])} />
        {all && <p class="k-fb ok" role="status" data-test="seen-all"><Rx t={S.seenAll} /></p>}
        <Log log={log} />
        <p class="k-note"><SourceChip c={IL.mandatory} /> <SourceChip c={IL.sec} /> <SourceChip c={IL.keyNote} /> <SourceChip c={IL.keyLocks} /> <SourceChip c={IL.aux} /> <SourceChip c={IL.override} /></p>
      </div>}
    </>
  );
}

// ── screen 3: the key transfer as a task ─────────────────────────────────────────────────────────────────────────
const C34: QuizItem[] = [
  mcq('c3', S.c3, S.c3o, 'b', S.c3w, S.c3s),
  mcq('c4', S.c4, S.c4o, 'a', S.c4w, S.c4s),
];
const START3: Lineup = { ...NORMAL, gen: true };
const PUZZLE_ITEM = `${LAB}.puzzle`;
/** the electrical state a voltage test belongs to: a test stays valid while nothing that can energise the point changes */
const elecKey = (n: Lineup) => `${n.cb}|${n.ds}|${n.lv}|${n.gen ? 1 : 0}`;
type At = 'cable' | 'tx';
function Screen3() {
  const g = useGate(3, ['c3', 'c4']);
  const [spare, setSpare] = useState(false);
  const fit: Fit = { mech: true, key: true, elec: false, aux: 'ok', design: 'permit', bypass: false, spare };
  const [net, setNet] = useState<Lineup>(START3);
  const [log, setLog] = useState<LogRow[]>([]);
  const [reached, setReached] = useState(false);
  const [restored, setRestored] = useState(false);
  // proving dead is the operator's job, not the keys' (review ilock-r1 C-1): a dead reading, valid while the state holds
  const [proved, setProved] = useState<Record<At, string | null>>({ cable: null, tx: null });
  const [reading, setReading] = useState<{ at: At; live: boolean } | null>(null);
  const [earthProved, setEarthProved] = useState(false);
  const [hazAfter, setHazAfter] = useState(0);
  const refused = log.filter((x) => x.proc || (!x.r.ok && x.r.refused[0]!.layer !== 'state')).length;
  const hazards = log.filter((x) => x.r.hazard).length;
  const prove = (at: At) => {
    const live = at === 'cable' ? cableLive(net) : txLive(net);
    setReading({ at, live });
    setProved({ ...proved, [at]: live ? null : elecKey(net) });
  };
  const act = (o: Op) => {
    let r = operate(net, o, fit);
    let proc: Text | undefined;
    // the procedure on top of the keys: prove dead at the cable before earthing, at the transformer before the door
    if (r.ok && o.op === 'ds' && o.to === 'earthed' && proved.cable !== elecKey(net)) proc = S.proveNeed.earth;
    if (r.ok && o.op === 'door' && o.to === 'open' && proved.tx !== elecKey(net)) proc = S.proveNeed.door;
    if (proc) r = { ok: false, net, refused: [], hazard: null };
    const nl = [...log, { op: o, r, proc }];
    setLog(nl);
    if (!r.ok) return;
    setNet(r.net);
    if (o.op === 'ds' && o.to === 'earthed') setEarthProved(true);
    if (r.hazard && reached) setHazAfter((h) => h + 1);
    if (o.op === 'door' && o.to === 'open' && !r.hazard && !reached) {
      setReached(true);
      recordEvidence('ilock.key', nl.filter((x) => x.proc || (!x.r.ok && x.r.refused[0]!.layer !== 'state')).length <= 2 && !nl.some((x) => x.r.hazard), PUZZLE_ITEM);
    }
    const n = r.net;
    if (reached && !r.hazard && hazAfter === 0 && n.cb === 'closed' && n.ds === 'closed' && n.lv === 'closed' && n.door === 'closed' && n.cover === 'closed' && n.keys.L === 'lv' && n.keys.S === 'earth') setRestored(true);
  };
  const reset = () => { setNet(START3); setLog([]); setRestored(false); setReached(false); setProved({ cable: null, tx: null }); setReading(null); setEarthProved(false); setHazAfter(0); };
  return (
    <>
      <p><Rx t={S.intro3} /></p>
      <Predict><Quiz items={C34} onAnswer={ans('ilock.key', g.mark)} /></Predict>
      {!g.open ? <Locked /> : <div class="il-sim" data-test="s3-open">
        <h3 class="k-h"><Rx t={S.goalsH} /></h3>
        <Lamps test="goals3" rows={[[S.goals[0]!, earthProved || reached], [S.goals[1]!, reached], [S.goals[2]!, restored]]} />
        <div class="il-key" data-test="il-prove">
          <span class="il-name"><Rx t={S.proveL} /></span>
          <div class="il-ops">{(['cable', 'tx'] as At[]).map((at) => <button key={at} type="button" class="il-op" onClick={() => prove(at)} data-op={`prove:${at}`}>{bidi(tx(S.proveAt[at]))}</button>)}</div>
          <p class="il-st" role="status" data-test="prove-read">{reading ? bidi(`${tx(S.proveAt[reading.at])}: ${tx(reading.live ? S.proveRead.live : S.proveRead.dead)}`) : ''}</p>
        </div>
        <LineView net={net} fit={fit} act={act} showKeys test="line3" last={log[log.length - 1] ?? null} />
        <Readout test="read3" rows={[[S.readMoves, String(log.length)], [S.readRefused, String(refused)], [S.readHaz, String(hazards)]]} />
        {restored && <p class="k-fb ok" role="status" data-test="puzzle-done"><Rx t={S.puzzleDone} /></p>}
        {hazAfter > 0 && !restored && <p class="k-note" data-test="haz-restore"><Rx t={S.hazRestore} /></p>}
        <Field label={S.spareL}><Choices name="spare" value={spare ? 'yes' : 'no'} options={[{ id: 'no', label: tx(S.spareNo) }, { id: 'yes', label: tx(S.spareYes) }]} onChange={(v) => setSpare(v === 'yes')} /></Field>
        {spare && <p class="k-note" data-test="spare-note"><Rx t={S.spareNote} /></p>}
        <button type="button" class="ghost" onClick={reset} data-test="il-reset3"><Icon name="stepb" size={16} /> {bidi(tx(S.reset))}</button>
        <Log log={log} />
        <p class="k-note"><SourceChip c={IL.keyNote} /> <SourceChip c={IL.keyLocks} /> <SourceChip c={IL.prove} /></p>
      </div>}
    </>
  );
}

// ── screen 4: the timing of reverse blocking ─────────────────────────────────────────────────────────────────────
const C6: QuizItem[] = [mcq('c6', S.c6, S.c6o, 'a', S.c6w, S.c6s)];
function Screen4() {
  const g = useGate(4, ['c5', 'c6']);
  const D = DEFAULT_BLOCK;
  const [start, setStart] = useState<number>(D.start);
  const [out, setOut] = useState<number>(D.out);
  const [path, setPath] = useState<PathKind>('aux');
  const [input, setInput] = useState<number>(D.input);
  const [margin, setMargin] = useState<number>(D.margin);
  const [td, setTd] = useState<number>(D.td);
  const [fail, setFail] = useState<'none' | 'wire' | 'cb'>('none');
  const b = { start, out, path: PATH_MS[path], input };
  const a = arrival(b), mn = minDelay(b, margin);
  const oc = feederFault(b, td, margin, fail !== 'wire', fail !== 'cb');
  const healthy = feederFault(b, td, margin, true, true);
  const scale = Math.max(td, mn) * 1.15;
  const pct = (v: number) => `${(100 * v) / scale}%`;
  const segs: [string, number, Text][] = [['s', start, S.bStartL], ['o', out, S.bOutL], ['p', PATH_MS[path], S.pathL], ['i', input, S.bInL]];
  return (
    <>
      <p><Rx t={S.intro4} /></p>
      <Predict>
        <Challenge prompt={<p><Rx t={S.c5} /></p>} enStem={S.c5.en} answer={minDelay({ start: 30, out: 5, path: 0, input: 10 }, 20)} tol={0.005} unit="ms" skill="ilock.block" item={`${LAB}.c5`} test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: 45, why: S.c5w.noMargin }, { value: 35, why: S.c5w.noStart }]} solution={<p><Rx t={S.c5s} /></p>} />
        {g.done('c5') && <Quiz items={C6} onAnswer={ans('ilock.block', g.mark)} />}
      </Predict>
      {!g.open ? <Locked /> : <div class="il-sim" data-test="s4-open">
        <Slider label={svgText(tx(S.bStartL))} value={start} min={10} max={60} step={5} unit="ms" frac={0} onChange={setStart} test="b-start" />
        <Slider label={svgText(tx(S.bOutL))} value={out} min={2} max={20} step={1} unit="ms" frac={0} onChange={setOut} test="b-out" />
        <Field label={S.pathL} cls="il-c3"><Choices name="path" value={path} options={(['wire', 'aux', 'lan'] as PathKind[]).map((k) => ({ id: k, label: `${tx(S.path[k])} · ${PATH_MS[k]} ms` }))} onChange={(v) => setPath(v as PathKind)} /></Field>
        <Slider label={svgText(tx(S.bInL))} value={input} min={2} max={20} step={1} unit="ms" frac={0} onChange={setInput} test="b-in" />
        <Slider label={svgText(tx(S.bMarginL))} value={margin} min={10} max={50} step={5} unit="ms" frac={0} onChange={setMargin} test="b-margin" />
        <Slider label={svgText(tx(S.bTdL))} value={td} min={20} max={300} step={5} unit="ms" frac={0} onChange={setTd} test="b-td" />
        <div class="il-bar-wrap" data-test="il-bar">
          <p class="k-lbl"><Rx t={S.barH} /></p>
          <div class="il-bar" dir="ltr" aria-hidden="true">
            {segs.map(([k, v]) => <i key={k} class={`seg ${k}`} style={{ inlineSize: pct(v) }} />)}
            <i class="seg m" style={{ inlineSize: pct(margin) }} />
            <b class="td" style={{ insetInlineStart: pct(td) }} />
          </div>
          <ul class="il-legend">{[...segs, ['m', margin, S.bMarginL] as [string, number, Text]].map(([k, v, l]) => <li key={k}><i class={`seg ${k}`} aria-hidden="true" />{bidi(`${tx(l)}: ${v} ms`)}</li>)}
            <li><i class="seg tdk" aria-hidden="true" />{bidi(`${tx(S.bTdL)}: ${td} ms`)}</li></ul>
          <p class="k-note" data-test="bar-desc">{bidi(tx(S.barDesc).replace('{a}', String(a)).replace('{t}', String(td)))}</p>
        </div>
        <Readout test="read4" rows={[[S.readArr, ms(a)], [S.readMin, ms(mn)], [S.readBus, ms(busClear(td, D.cb))], [S.readGraded, ms(busClear(D.graded, D.cb))]]} />
        <Lamps test="lamps4" rows={[[S.lamp4.sel, healthy === 'selective' || healthy === 'no-margin'], [S.lamp4.margin, healthy === 'selective']]} />
        <Field label={S.failL} cls="il-c3"><Choices name="fail" value={fail} options={(['none', 'wire', 'cb'] as const).map((k) => ({ id: k, label: tx(S.fail[k]) }))} onChange={(v) => setFail(v as 'none' | 'wire' | 'cb')} /></Field>
        <p class={`il-fb ${oc === 'selective' ? 'ok' : oc === 'overtrip' ? 'haz' : 'no'}`} data-test="outcome" data-outcome={oc}>{bidi(tx(S.outcome[oc]))}</p>
        <p class="k-note"><Rx t={S.timesNote} /> <SourceChip c={IL.times} /> <SourceChip c={IL.race} /> <SourceChip c={IL.blocking} /> <SourceChip c={IL.lossOfBlock} /> {path === 'lan' && <SourceChip c={IL.lan} />}</p>
      </div>}
    </>
  );
}

// ── screen 5: which layer for which hazard ───────────────────────────────────────────────────────────────────────
const KINDS: KindId[] = ['mech', 'key', 'elec', 'prot', 'proc'];
function Screen5({ onDone }: { onDone: () => void }) {
  const [pick, setPick] = useState<Record<string, KindId | ''>>({});
  const [checked, setChecked] = useState(() => screenOpen(5));
  const ok = (h: (typeof S.hz)[number]) => pick[h.id] === h.a || (h.also as string[]).includes(pick[h.id] ?? '');
  const score = S.hz.filter(ok).length;
  const check = () => {
    for (const h of S.hz) recordEvidence('ilock.pick', ok(h), `${LAB}.pick.${h.id}`);
    store.set(openKey(5), '1'); setChecked(true); onDone();
  };
  const full = S.hz.every((h) => pick[h.id]);
  return (
    <>
      <p><Rx t={S.intro5} /></p>
      <ol class="il-pick" data-test="pick">
        {S.hz.map((h) => (
          <li key={h.id} class={checked && pick[h.id] ? (ok(h) ? 'ok' : 'no') : ''} data-test={`pick-${h.id}`}>
            <label for={`il-${h.id}`}><Rx t={h.t} /></label>
            <select id={`il-${h.id}`} value={pick[h.id] ?? ''} onChange={(e) => setPick({ ...pick, [h.id]: (e.target as HTMLSelectElement).value as KindId })}>
              <option value="" disabled>-</option>
              {KINDS.map((k) => <option key={k} value={k}>{tx(S.kinds[k])}</option>)}
            </select>
            {checked && pick[h.id] && <p class="small" data-test="pick-why"><b>{bidi(tx(S.kinds[h.a]))}</b>{h.also.length ? <> · {bidi(`${tx(S.pickAlso)} ${h.also.map((k) => tx(S.kinds[k])).join('، ')}`)}</> : null}. {bidi(tx(h.w))}</p>}
          </li>
        ))}
      </ol>
      <button type="button" class="primary" disabled={!full} onClick={check} data-test="pick-check">{bidi(tx(S.pickCheck))}</button>
      {checked && full && <p class="k-fb ok" role="status" data-test="pick-score">{bidi(tx(S.pickScore).replace('{n}', String(score)).replace('{of}', String(S.hz.length)))}</p>}
    </>
  );
}

// ── «افهم» worked example (values from the engine; teaching rule 4, D-101: inputs first, steps in symbols) ─────────────
export const E1 = { start: 40, out: 5, path: PATH_MS.aux, input: 10, margin: 20, td: 100, cb: 60, graded: 500 };
export const IN_E1: WInput[] = [
  { sym: 't_start', value: String(E1.start), unit: 'ms', src: 'manual' }, { sym: 't_out', value: String(E1.out), unit: 'ms', src: 'manual' },
  { sym: 't_path', value: String(E1.path), unit: 'ms', src: 'manual', note: { ar: '(مرحّل مساعد)', en: '(an auxiliary relay)' } }, { sym: 't_in', value: String(E1.input), unit: 'ms', src: 'manual' },
  { sym: 'm', value: String(E1.margin), unit: 'ms', src: 'settings' }, { sym: 'T', value: String(E1.td), unit: 'ms', src: 'settings' },
  { sym: 't_CB', value: String(E1.cb), unit: 'ms', src: 'datasheet' }, { sym: 'T_g', value: String(E1.graded), unit: 'ms', src: 'settings' },
];
export function e1Steps(): NStep[] {
  const b = { start: E1.start, out: E1.out, path: E1.path, input: E1.input }, a = arrival(b), mn = minDelay(b, E1.margin);
  return [
    { label: S.e1[0]!, sym: 't_arr = t_start + t_out + t_path + t_in', formula: `t_arr = ${E1.start} + ${E1.out} + ${E1.path} + ${E1.input}`, value: a, unit: 'ms', frac: 0 },
    { label: S.e1[1]!, sym: 'T_min = t_arr + m', formula: `T_min = ${a} + ${E1.margin}`, value: mn, unit: 'ms', frac: 0 },
    { label: S.e1[2]!, sym: 't_bus = T + t_CB', formula: `t_bus = ${E1.td} + ${E1.cb}`, value: busClear(E1.td, E1.cb), unit: 'ms', frac: 0 },
    { label: S.e1[3]!, sym: 'Δt = (T_g + t_CB) − (T + t_CB) = T_g − T', formula: `Δt = (${E1.graded} + ${E1.cb}) − (${E1.td} + ${E1.cb})`, value: busClear(E1.graded, E1.cb) - busClear(E1.td, E1.cb), unit: 'ms', frac: 0 },
  ];
}

function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const gen = splitmix32(seed);
  const q = make(() => gen() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p>{bidi(tx(q.prompt))}</p>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={q.tol} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.03 * Math.abs(q.answer))} solution={<p class="k-ltr">{q.solution}</p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><Rx t={S.newQ} /></button>
    </div>
  );
}

export { q1, q2, q3 } from './items';

export default function IlockLab({ go, screen, ret }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  const [scr, setScr] = useState(() => (screen && /^[1-5]$/.test(screen) ? Number(screen) - 1 : 0));
  const [, bump] = useState(0);
  const op = [1, 2, 3, 4, 5].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater(), lc = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); };
  const tryStep = (
    <>
      <p class="k-note il-safety" role="note" data-test="il-safety"><Icon name="info" size={16} /> <span><Rx t={S.safety} /></span></p>
      <Field label={S.scrL} cls="il-scr"><Choices name="screen" value={String(scr)} options={S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === 0 && <Screen1 goScr={goScr} onChain={() => bump((x) => x + 1)} />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
      {scr === 3 && <Screen4 />}
      {scr === 4 && <Screen5 onDone={() => bump((x) => x + 1)} />}
      <p class="k-note" role="note"><Rx t={S.model} /></p>
    </>
  );
  // teaching template (rule 10, D-101): topics, one section each, then how to use. Titles, transition lines and case cards
  // are open; a topic's prose, formulas, notes and worked example wait for its screen. Topic 1 also waits for screens 2-4
  // (the chain itself cannot finish before them; its table states their keys); topic 3 for screen 2 (it states C2's key:
  // earthing frees S, the door lock holds it); topic 5 for screens 2-4 (its layers table states C2's reach, the keys' and
  // the blocking margin and supervision) besides screen 5, whose picks it answers.
  const need = (ns: number[]) => { const m = ns.find((n) => !op[n - 1]); return m === undefined ? null : m; };
  const n1 = need([1, 2, 3, 4]), n3 = need([2, 3]), n5 = need([2, 3, 4, 5]);
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  const understand = (
    <>
      <TopicList topics={(['chain', 'lineup', 'task', 'block', 'pick'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="chain" n={1} title={TOPICS.chain.title}>
        <CaseCard {...TOPICS.chain.case} test="case-chain" />
        {n1 === null ? <div data-test="u-table">
          <p><RxS t={PROSE.chain} /></p>
          <ButSoTable steps={CHAIN} caption={S.sumCap} cols={S.sumCols} />
          <p class="k-note"><SourceChip c={IL.mandatory} /> <SourceChip c={IL.aux} /> <SourceChip c={IL.keyNote} /></p>
        </div> : lu(n1)}
      </Topic>
      <Topic id="lineup" n={2} title={TOPICS.lineup.title} bridge={TOPICS.lineup.bridge}>
        <CaseCard {...TOPICS.lineup.case} test="case-lineup" />
        {op[1] ? <div data-test="u-lineup">
          <p><RxS t={PROSE.lineup} /> <SourceChip c={IL.mandatory} /> <SourceChip c={IL.aux} /></p>
          <Note kind="assume"><p><RxS t={NOTES.model} /></p></Note>
        </div> : lu(2)}
      </Topic>
      <Topic id="task" n={3} title={TOPICS.task.title} bridge={TOPICS.task.bridge}>
        <CaseCard {...TOPICS.task.case} test="case-task" />
        {n3 === null ? <div data-test="u-task">
          <p><RxS t={PROSE.task} /> <SourceChip c={IL.keyNote} /> <SourceChip c={IL.prove} /></p>
          <Note kind="assume"><p><RxS t={NOTES.keys} /> <SourceChip c={IL.keyLocks} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.spare} /></p></Note>
        </div> : lu(n3)}
      </Topic>
      <Topic id="block" n={4} title={TOPICS.block.title} bridge={TOPICS.block.bridge}>
        <CaseCard {...TOPICS.block.case} test="case-block" />
        {op[3] ? <div data-test="u-block">
          <p><RxS t={PROSE.block} /> <SourceChip c={IL.blocking} /></p>
          {sf('arr')}{sf('tmin')}{sf('sel')}{sf('bus')}{sf('save')}
          <Note kind="assume"><p><RxS t={NOTES.times} /> <SourceChip c={IL.times} /> <SourceChip c={IL.race} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.superv} /> <SourceChip c={IL.lossOfBlock} /></p></Note>
          <WorkedExample title={S.E1} intro={WORKED.e1} inputs={IN_E1} steps={e1Steps()} blank={[1, 3]} tol={0.005} onDone={(ok) => recordEvidence('ilock.block', ok, `${LAB}.e1`)} />
        </div> : lu(4)}
      </Topic>
      <Topic id="pick" n={5} title={TOPICS.pick.title} bridge={TOPICS.pick.bridge}>
        <CaseCard {...TOPICS.pick.case} test="case-pick" />
        {n5 === null ? <div data-test="u-layers">
          <p><RxS t={PROSE.pick} /></p>
          <table class="bs-sum il-layers">
            <caption><Rx t={S.layersCap} /></caption>
            <thead><tr>{S.layersCols.map((c, i) => <th key={i} scope="col"><Rx t={c} /></th>)}</tr></thead>
            <tbody>{S.layers.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row"><Rx t={c} /></th> : <td key={j} data-l={tx(S.layersCols[j]!)}><Rx t={c} /></td>))}</tr>)}</tbody>
          </table>
          <Note kind="note"><p><RxS t={NOTES.proc} /> <SourceChip c={IL.prove} /></p></Note>
        </div> : lu(n5)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  const check = (
    <>
      {/* QA waits for the chain and for screen 2 (its options name the metal keys, C2's key; review r5) */}
      {op[0] && op[1] ? <Quiz items={[QA]} onAnswer={(id, ok) => recordEvidence('ilock.chain', ok, `${LAB}.${id}`)} /> : lc(op[0] ? 2 : 1)}
      {op[3] ? <><SeededQ id="ilock.q1" make={q1} /><SeededQ id="ilock.q2" make={q2} /><SeededQ id="ilock.q3" make={q3} /></> : lc(4)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  // «للمتقدمين» and «في الشبكة» wait for the screens they cue (D-100 decision 6, D-101): the standard's mandatory interlocks
  // answer chain checks (screen 1); the bypass and the smart RMU's gas locks belong to screen 2; the scheme choices answer
  // C6 (screen 4, review ilock-r1 I-3); the game notes name the procedure for the far end (the chain's result)
  const o = (n: number) => screenOpen(n);
  const advanced = (
    <>
      {o(1) && <>
        <p><Rx t={S.adv.std} /> <SourceChip c={IL.mandatory} /></p>
        <p><Rx t={S.adv.proc} /> <SourceChip c={IL.mandatory} /></p>
        <p><Rx t={S.adv.cbEarth} /> <SourceChip c={IL.mandatory} /></p>
      </>}
      {o(2) && <>
        <p><Rx t={S.adv.bypass} /> <SourceChip c={IL.aux} /> <SourceChip c={IL.override} /></p>
        <p><Rx t={S.adv.sf6} /> <SourceChip c={IL.smart} /></p>
      </>}
      {o(4) && <>
        <p><Rx t={S.adv.perm} /> <SourceChip c={IL.race} /></p>
        <p><Rx t={S.adv.lan} /> <SourceChip c={IL.lossOfBlock} /></p>
        <p><Rx t={S.adv.backup} /> <SourceChip c={IL.blocking} /></p>
      </>}
      {!(o(1) && o(2) && o(4)) && <p class="k-note" data-test="adv-later"><Rx t={TPL.advLater} /></p>}
      <p class="k-note"><Rx t={S.adv.notModel} /></p>
    </>
  );
  const inGrid = (
    <>
      {o(1) ? <><p><Rx t={S.grid.g1} /></p><p><Rx t={S.grid.g2} /></p></> : <p class="k-note" data-test="grid-later"><Rx t={TPL.advLater} /></p>}
      <a class="btn ghost" href="#/field/isolate"><Rx t={S.grid.field} /></a>
      <a class="btn ghost" href="#/gallery/rmu"><Rx t={S.grid.rmu} /></a>
      <a class="btn ghost" href="#/gallery/substation"><Rx t={S.grid.sub} /></a>
      <a class="btn ghost" href="#/lab/tprot"><Rx t={S.grid.tprot} /></a>
      <a class="btn ghost" href="#/lab/idmt"><Rx t={S.grid.idmt} /></a>
      <a class="btn ghost" href="#/control"><Rx t={S.grid.control} /></a>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={false} step={step} onStep={setStep} go={go} ret={ret} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}

/** exported for tests */
export const _test = { CHAIN_KEY, openKey };
