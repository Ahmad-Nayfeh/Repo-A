import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { lang, store } from '../i18n/i18n';
import { bidi } from '../lab/kit/bidi';
import { Icon } from '../ui/icons';
import { reducedMotion } from '../ui/motion';
import { PageHead } from '../ui/PageHead';
import { Tap3D } from '../rmu/Tap3D';
import { afterPageShown, start3d } from '../rmu/paint';
import { pathState, stationHref } from '../path/path';
import { livePathCtx } from '../path/live';
import { stationTitle } from '../path/titles';
import { LESSONS } from './lessons';
import { stepSeconds, type Step, type Text } from './lesson';
import { readJourney, saveJourney } from './progress';
import { J, LABELS } from './strings';
import type { LabelId } from './layout';
import type { JourneyScene } from './journeyScene';
import { MAX_FALLBACK, fallbackLevel, setFallbackLevel, writeDiag } from '../three/diag';
import './journey.css';

/**
 * The 3D lesson player (D-106), `#/journey/<id>[?s=<step>]`. A lesson is data (src/journey/lesson.ts); this page plays
 * it like a video on the scene of src/journey/journeyScene.ts (its own lazy chunk: three.js never reaches the entry or this
 * chunk). Controls: play and pause, back and next, a step counter and a progress bar per step; autoplay moves on once
 * the caption has had time to be read, and stops at a question. Reduced motion: the scene cuts instead of flying and the
 * dots stand still. Screen readers: the caption is a polite live region, and the whole lesson is a text list of steps
 * under the stage. Without WebGL the lesson still runs as text, with the checks' answers as buttons.
 * Phones (D-096, D-098): the stage is full width under the title, a finger on it scrolls the page (no scroll trap),
 * every control is at least 48 px.
 */
const L = () => (lang.value === 'ar' ? 'ar' : 'en');
const tx = (s: Text) => s[L()];
const fill = (s: string, p: Record<string, string | number>) => Object.entries(p).reduce((r, [k, v]) => r.split(`{${k}}`).join(String(v)), s);

/** WebGL 2 available? The probe context is released at once (browsers cap live contexts; review r1 m-11). */
function glOk(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

export function JourneyPage({ id, s }: { id: string; s: string | null; go: (h: string) => void }) {
  void lang.value;
  const lesson = LESSONS[id];
  const n = lesson?.steps.length ?? 0;
  const deep = s !== null && Number.isFinite(Number(s)) ? Math.min(n - 1, Math.max(0, Math.floor(Number(s)) - 1)) : null;
  const [i, setI] = useState(() => { const p = readJourney(id); return deep ?? (p && !p.done ? Math.min(n - 1, p.step) : 0); });
  // a deep link (from the encyclopedia) opens paused on its step; otherwise the lesson plays like a video
  const [playing, setPlaying] = useState(deep === null);
  const [ended, setEnded] = useState(false);
  const [marks, setMarks] = useState<Record<string, Record<string, 'ok' | 'no'>>>({});
  const [said, setSaid] = useState<Record<string, string>>({});
  const [scene, setScene] = useState<JourneyScene | null>(null);
  const [start, setStart] = useState(() => start3d() !== 'tap');
  const [state, setState] = useState<'loading' | 'ok' | 'nogl' | 'tap'>('loading');
  // the device's 3D fallback level (src/three/diag.ts): the scene checks itself and steps down when it draws nothing
  const [fb, setFb] = useState(fallbackLevel);
  const host = useRef<HTMLDivElement>(null);
  const shown = useRef<JourneyScene | null>(null);
  const endH = useRef<HTMLHeadingElement>(null);

  const step: Step | undefined = lesson?.steps[i];
  const lg = L();
  useEffect(() => { if (lesson) document.title = `${tx(lesson.title)} · ${lg === 'ar' ? 'تيّار' : 'Tayyar'}`; }, [lg]);
  // progress: the step shown (the home sends a new learner here only until this key exists)
  // a deep link (a look-up from the encyclopedia) records nothing until the learner moves on: it must not move the
  // resume point or raise the furthest step (review r1 m-12); a normal open records the step at once
  const moved = useRef(deep === null);
  useEffect(() => { if (lesson && moved.current) saveJourney(id, i); moved.current = true; }, [i]);

  // the scene: its chunk loads at once, it is built once the page is on screen (D-084)
  useEffect(() => {
    if (!lesson) return undefined;
    if (!glOk() || fb >= MAX_FALLBACK) { setState('nogl'); return undefined; }
    if (!start) { setState('tap'); return undefined; }
    setState('loading');
    let alive = true, sc: JourneyScene | null = null;
    void Promise.all([import('./journeyScene'), afterPageShown()]).then(([m]) => {
      if (!alive || !host.current) return;
      const labels = Object.fromEntries(Object.entries(LABELS).map(([k, v]) => [k, tx(v)])) as Record<LabelId, string>;
      const failBelow = Number(store.get('gs.dev.q3dFail') ?? NaN);
      const onHealth = (ok: boolean, d: Parameters<typeof writeDiag>[0]) => {
        writeDiag(ok ? d : { ...d, note: [d.note, `stepped down to fallback level ${fb + 1}`].filter(Boolean).join('; ') });
        if (ok || !alive) return;
        setFallbackLevel(fb + 1); setFb(fb + 1);
      };
      try { sc = new m.JourneyScene(host.current, { quality: store.get('gs.q3d'), labels, lang: L(), name: tx(lesson.title), onChoice: (c) => chooseRef.current(c), fallback: fb, onHealth, failBelow: Number.isFinite(failBelow) ? failBelow : undefined }); }
      catch { setState('nogl'); return; }
      (window as unknown as { __journey?: JourneyScene }).__journey = sc;
      setScene(sc); setState('ok');
    });
    return () => {
      alive = false; sc?.dispose(); setScene(null); shown.current = null;
      const w = window as unknown as { __journey?: JourneyScene };
      if (sc && w.__journey === sc) delete w.__journey;
    };
  }, [lg, start, fb]);

  // the scene follows the step (the first step on a new scene is a cut)
  useEffect(() => {
    if (!scene || !step) return;
    scene.show(step, shown.current !== scene);
    shown.current = scene;
  }, [scene, i]);
  useEffect(() => { scene?.setPlaying(playing && !ended); }, [scene, playing, ended]);
  useEffect(() => {
    if (!scene || !step) return;
    scene.ask(step.ask && !ended ? step.ask.choices.map((c) => ({ id: c.id, at: c.at, label: tx(c.label), dy: c.dy })) : null, marks[step.id] ?? {});
  }, [scene, i, marks, lg, ended]);

  // autoplay: the remaining time of the step survives a pause; a question stops it
  const dur = step ? stepSeconds(step, lg) : 6;
  const live = state === 'ok' || state === 'nogl';
  const rem = useRef(dur * 1000), t0 = useRef(0);
  useEffect(() => { rem.current = dur * 1000; }, [i, lg]);
  useEffect(() => { if (step?.ask && playing) setPlaying(false); }, [i]);
  useEffect(() => {
    // autoplay waits for the scene (or its text-only fallback): never behind «اعرض المجسّم» or a loading stage (r1 I-2)
    if (!playing || !live || ended || !step || step.ask) return undefined;
    t0.current = performance.now();
    const h = setTimeout(() => next(), rem.current);
    return () => { clearTimeout(h); rem.current = Math.max(0, rem.current - (performance.now() - t0.current)); };
  }, [playing, live, i, lg, ended]);

  useEffect(() => { if (ended) endH.current?.focus(); }, [ended]);
  // a step change reads like a cut in a video: the caption fades in (D-107); the live region stays the same element
  const cap = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    cap.current?.animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }, [i]);
  const go = (k: number) => { setEnded(false); setI(Math.min(n - 1, Math.max(0, k))); };
  const next = () => { if (i + 1 < n) go(i + 1); else finish(); };
  const finish = () => { saveJourney(id, i, true); setPlaying(false); setEnded(true); };
  const choose = (cid: string) => {
    if (!step?.ask) return;
    const c = step.ask.choices.find((x) => x.id === cid);
    if (!c) return;
    setMarks({ ...marks, [step.id]: { ...(marks[step.id] ?? {}), [cid]: c.ok ? 'ok' : 'no' } });
    setSaid({ ...said, [step.id]: `${tx(c.why)}${c.ok ? '' : ` ${tx(J.again)}`}` });
  };
  const chooseRef = useRef(choose);
  chooseRef.current = choose;

  // the text box (caption, and on a check its answer line) is as tall as the tallest one of the lesson: the longest
  // teaching caption, or a check's question with its longest answer reason (measured once per lesson and language, and
  // again when the width or the font changes); so on a phone the stage takes what is left, the sticky controls never
  // cover a caption or an answer (review r2 I-2), and the stage does not resize from step to step
  const probe = useRef<HTMLDivElement>(null);
  const [capH, setCapH] = useState(0);
  const teachMax = lesson ? lesson.steps.filter((x) => !x.ask).reduce((a, x) => (tx(x.caption).length > tx(a.caption).length ? x : a), lesson.steps[0]!) : null;
  const askMax = lesson?.steps.filter((x) => x.ask).flatMap((x) => x.ask!.choices.map((c) => ({ q: tx(x.caption), a: `${tx(c.why)} ${tx(J.again)}` })))
    .reduce<{ q: string; a: string } | null>((m, x) => (!m || x.q.length + x.a.length > m.q.length + m.a.length ? x : m), null) ?? null;
  useLayoutEffect(() => {
    const el = probe.current;
    if (!el) return undefined;
    const read = () => setCapH(Math.ceil(Math.max(...[...el.children].map((c) => c.getBoundingClientRect().height))));
    read();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(read) : null;
    for (const c of el.children) ro?.observe(c);
    return () => ro?.disconnect();
  }, [id, lg, ended]);

  if (!lesson || !step) return <section class="ds-page screen"><PageHead title={tx(J.missing)} /></section>;
  const solved = !!step.ask && Object.values(marks[step.id] ?? {}).includes('ok');
  const nextSt = ended ? pathState(livePathCtx()).next : null;
  const ask = step.ask;

  return (
    <section class="jr-page ds-page screen" data-test="journey" style={capH ? { '--jr-cap-h': `${capH}px` } : undefined}>
      <PageHead title={bidi(tx(lesson.title))} sub={bidi(tx(lesson.sub))} />
      <div class="jr-stage" dir="ltr" data-test="jr-stage">
        <div class="jr-host" ref={host} />
        {state === 'tap' && <Tap3D hint={J.tapHint} onStart={() => { setStart(true); if (deep === null) setPlaying(true); }} />}
        {state === 'loading' && <p class="jr-msg">{tx(J.loading)}</p>}
        {state === 'nogl' && <p class="jr-msg" data-test="jr-nogl">{tx(J.nogl)}</p>}
      </div>

      {ended ? (
        <section class="jr-panel jr-end" aria-labelledby="jr-end-h" data-test="jr-end">
          <h2 id="jr-end-h" tabIndex={-1} ref={endH}>{bidi(fill(tx(J.doneH), { t: tx(lesson.title) }))}</h2>
          <p>{bidi(tx(lesson.done ?? J.doneP))}</p>
          {nextSt && <a class="ds-btn primary jr-next" href={stationHref(nextSt)} data-test="jr-next-station">{bidi(fill(tx(J.nextSt), { t: stationTitle(nextSt) }))} <Icon name="chev" size={18} class="flip-rtl" /></a>}
          <div class="jr-end-row">
            <a class="ds-btn" href="#/" data-test="jr-to-path">{tx(J.toPath)}</a>
            <button type="button" class="ds-btn" onClick={() => { go(0); setPlaying(true); }} data-test="jr-replay">{tx(J.replay)}</button>
          </div>
        </section>
      ) : (
        <section class="jr-panel" aria-label={tx(J.controls)} data-test="jr-panel">
          <div class="jr-segs" aria-hidden="true">
            {lesson.steps.map((x, k) => <i key={`${x.id}-${k === i ? `${i}-${lg}` : ''}`} class={k < i ? 'done' : k === i ? 'now' : ''} style={k === i ? { '--dur': `${dur}s`, '--ps': playing && live && !ask ? 'running' : 'paused' } : undefined} />)}
          </div>
          <p class="jr-count" data-test="jr-count">{fill(tx(J.step), { n: i + 1, t: n })}</p>
          <div class="jr-text">
          <p class="jr-cap" ref={cap} aria-live="polite" data-test="jr-caption">{bidi(tx(step.caption))}</p>
          {ask && (state !== 'ok') && (
            <div class="jr-answers" role="group" aria-label={tx(J.answer)} data-test="jr-answers">
              {ask.choices.map((c) => { const m = marks[step.id]?.[c.id]; return <button key={c.id} type="button" class={m ?? ''} aria-pressed={!!m} onClick={() => choose(c.id)} data-test={`answer-${c.id}`}>{bidi(tx(c.label))}</button>; })}
            </div>
          )}
          {ask && <p class={`jr-said${solved ? ' ok' : ''}`} aria-live="polite" data-test="jr-said">{said[step.id] ? bidi(said[step.id]!) : ''}</p>}
          </div>
          <div class="jr-probe" ref={probe} aria-hidden="true">
            {teachMax && <div class="jr-text"><p class="jr-cap">{bidi(tx(teachMax.caption))}</p></div>}
            {askMax && <div class="jr-text"><p class="jr-cap">{bidi(askMax.q)}</p><p class="jr-said">{bidi(askMax.a)}</p></div>}
          </div>
          <div class="jr-ctl">
            <button type="button" class="ds-btn" onClick={() => { if (i > 0) go(i - 1); }} aria-disabled={i === 0} data-test="jr-prev"><Icon name="chev" size={18} class="flip-rtl back-chev" /> {tx(J.prev)}</button>
            <button type="button" class="jr-play" onClick={() => { if (!ask) setPlaying(!playing); }} data-playing={playing ? '1' : '0'} aria-label={tx(playing && !ask ? J.pause : J.play)} title={tx(playing && !ask ? J.pause : J.play)} aria-disabled={!!ask} data-test="jr-play"><Icon name={playing && !ask ? 'pause' : 'play'} size={24} /></button>
            <button type="button" class={`ds-btn${ask && !solved ? '' : ' primary'}`} onClick={next} data-test="jr-next">{tx(i + 1 >= n ? J.finish : J.next)} <Icon name="chev" size={18} class="flip-rtl" /></button>
          </div>
        </section>
      )}

      <details class="jr-list" data-test="jr-list">
        <summary>{tx(J.list)}<Icon name="chev" size={16} class="disc" /></summary>
        <ol>
          {lesson.steps.map((x, k) => (
            <li key={x.id} class={k === i && !ended ? 'now' : ''}>
              <p>{bidi(tx(x.caption))}{x.src && <small class="jr-src"> ({tx(J.src)}: <bdi dir="ltr">{x.src}</bdi>{x.snippet ? `${lg === 'ar' ? '، ' : ', '}${tx(J.snippet)}` : ''})</small>}</p>
              <button type="button" class="link" onClick={() => { setPlaying(false); go(k); host.current?.scrollIntoView({ block: 'nearest' }); }} data-test={`jr-goto-${k + 1}`}>{tx(J.listShow)} <span class="sr-only">{fill(tx(J.step), { n: k + 1, t: n })}</span></button>
            </li>
          ))}
        </ol>
        {lesson.notes.map((nt, k) => (
          <aside key={k} class={`jr-note ${nt.kind}`} data-test={`jr-note-${nt.kind}`}><b>{tx(nt.kind === 'assume' ? J.assume : J.note)}</b> {bidi(tx(nt.text))}</aside>
        ))}
      </details>
    </section>
  );
}
export default JourneyPage;
