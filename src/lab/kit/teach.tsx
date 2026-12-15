import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { lang, t } from '../../i18n/i18n';
import type { Canon } from '../../data/constants';
import { parseNum, num } from './format';
import { recordEvidence } from './evidence';
import { DOC, TPL, type Doc } from './templateText';

/**
 * Teaching parts of the lab kit (PLAN §3.3–3.5, D-037): source chips, quiz with a wrong-answer map, numeric
 * challenge, worked example with backward fading. All text is passed in by the lab; nothing is hard-coded here.
 */
export type Text = { ar: string; en: string };
export const tx = (s: Text) => (lang.value === 'ar' ? s.ar : s.en);

import { RUN, bidi } from './bidi';
export { RUN as BIDI_RUN, bidi };
/**
 * Arabic text for an SVG <text> inside an LTR figure (axis titles, marker labels; review PV-I1). An SVG text has no
 * `dir`, so the label is wrapped in an RTL isolate (RLI … PDI) and every Latin/number run in an LTR isolate (LRI … PDI),
 * the same runs bidi() isolates in prose. A leading unit group written for the old LTR layout, «(V) جهد الخط», moves to
 * the end, «جهد الخط (V)», so every Arabic axis reads title first, unit last. English and Latin-only labels are unchanged.
 */
export function svgText(text: string): string {
  if (lang.value !== 'ar' || !/[\u0600-\u06FF]/.test(text)) return text;
  const m = /^\(([^()\u0600-\u06FF]*)\)\s+(.+)$/.exec(text);
  const s = m ? `${m[2]} (${m[1]})` : text;
  return `\u2067${s.replace(RUN, (r) => `\u2066${r}\u2069`)}\u2069`;
}
/** Render a bilingual text with bidi isolation of Latin runs. */
export function Rx({ t: s }: { t: Text }) { return <>{bidi(tx(s))}</>; }

/**
 * Symbols printed like the formulas (teaching rules 1 and 6, review r2): «I_tf» is an italic I with the subscript tf,
 * «S″_k» an italic S″ with k, «M^α» M with α raised; a name of several letters (ALF, TMS, max) stays upright. Never an
 * underscore on screen. `symSay` is the same symbol for a screen reader's live region («I tf»).
 */
const TOK = /([A-Za-zα-ωΑ-Ωℓ]+)([″′'\u0332]*)(?:_(\{[^}]*\}|[A-Za-z0-9α-ω]+)|(?<=[″′'])([a-z0-9]+))?(?:\^(\{[^}]*\}|[A-Za-z0-9α-ω]+|²))?/g;
const unbrace = (x: string) => x.replace(/^\{|\}$/g, '');
function symTokens(s: string, all: boolean): ComponentChildren[] {
  const out: ComponentChildren[] = [];
  let at = 0, k = 0;
  for (const m of s.matchAll(TOK)) {
    const [w, name, pr0, sub0, sub1, sup] = m as unknown as [string, string, string, string | undefined, string | undefined, string | undefined];
    const pr = pr0.replace(/'/g, '′'), sub = sub0 ?? sub1;
    const i = m.index!;
    const one = [...name].length === 1;
    // in prose only clear symbols change (a subscript, a prime on one letter): words, units and single letters stay as
    // written; an apostrophe after a word («maker's», «doesn't») is not a prime (review r3)
    if (!all && !one && pr !== '' && sub0 === undefined && sup === undefined) continue;
    // an ASCII apostrophe followed by letters is a possessive or a contraction («F's time», «o'clock»), never a prime
    // with a subscript; ′ and ″ stay primes (review r3 I-2)
    if (pr0.includes("'") && sub1 !== undefined) continue;
    const sym = sub0 !== undefined || (one && (pr !== '' || sub1 !== undefined)) || sup !== undefined;
    if (!all && !sym) continue;
    // a unit or word right after a digit («2.5 VA», «13.8 kV») is not a symbol
    if (all && /[0-9.]$/.test(s.slice(0, i)) && sub === undefined) continue;
    if (i > at) out.push(s.slice(at, i));
    out.push(<span class="k-mi" key={k++}>
      {one ? <var>{name}{pr}</var> : <span class="k-up">{name}{pr}</span>}
      {sub !== undefined && <sub>{unbrace(sub)}</sub>}
      {sup !== undefined && sup !== '²' && <sup>{unbrace(sup)}</sup>}{sup === '²' && '²'}
    </span>);
    at = i + w.length;
  }
  if (at < s.length) out.push(s.slice(at));
  return out;
}
/** exported for tests: the nodes of a prose string (strings stay strings; symbols become elements) */
export const _symTokens = (s: string) => symTokens(s, false);
/** A symbol or a symbolic step («I_n = S_r/(√3·U_r)»), always an LTR island. */
export function SymText({ s, class: c }: { s: string; class?: string }) {
  return <bdi dir="ltr" class={`k-symt${c ? ` ${c}` : ''}`}>{symTokens(s, true)}</bdi>;
}
/** The same symbol as plain words for a screen reader («I_tf» → «I tf», «S″_k» → «S″ k»). */
export const symSay = (s: string) => s.replace(/[{}\u0332]/g, '').replace(/_/g, ' ').replace(/\^/g, ' ');
/** Prose with its symbols printed like the formulas (step captions, template notes). */
export function RxS({ t: s }: { t: Text }) { return <>{bidi(tx(s), (r) => symTokens(r, false))}</>; }
/** A plain LTR string (a worked solution line) with its symbols printed like the formulas: «I_n = …» → I with n below. */
export function SymProse({ s }: { s: string }) { return <>{symTokens(s, false)}</>; }

/** Source chip next to a value; status S/A values are always marked as unconfirmed or assumed. */
export function SourceChip({ c }: { c: Canon<unknown> }) {
  const text = lang.value === 'ar' ? c.chip.ar : c.chip.en;
  // an A chip whose own text already says "assumed" does not repeat it (reviews CABLE m-6, LOAD m-6)
  const says = /افتراض|assum/i.test(text);
  const flag = c.status === 'S' ? t('src_unverified') : c.status === 'A' && !says ? t('src_assumed') : '';
  return (
    <span class={`k-chip st-${c.status}`} title={c.src}>
      {bidi(text)}{flag && <b> · {flag}</b>}
    </span>
  );
}

/** Term with its English name shown once (D-034: Arabic term first, English in brackets). */
export function Term({ ar, en }: { ar: string; en: string }) {
  return lang.value === 'ar' ? <span class="k-term">{ar} <span dir="ltr" class="k-en">({en})</span></span> : <span class="k-term">{en}</span>;
}

export interface QuizItem {
  id: string; stem: Text; enStem?: string; options: { id: string; text: Text }[]; answer: string;
  /** feedback for each wrong option: names the misconception (research: wrong-answer map) */
  wrong: Record<string, Text>; solution: Text;
}

/** FNV-1a 32-bit of a string (option order only; no game state depends on it). */
function h32(s: string): number { let h = 0x811c9dc5; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; } return h; }
/**
 * Fixed per-item option order: sorted by a hash of item id + option id, so the key is not always in the same place
 * (review TX-I4: 12 of 13 keys were option b) and the order is stable between visits and in tests.
 */
export function optionOrder(q: QuizItem): QuizItem['options'] {
  const key = q.options.find((o) => o.id === q.answer);
  const rest = q.options.filter((o) => o !== key);
  if (!key) return q.options;
  const at = h32(`pos:${q.id}`) % q.options.length; // the key's slot comes from the item id alone
  return [...rest.slice(0, at), key, ...rest.slice(at)];
}

/** Multiple choice; after any answer the worked solution is shown (PLAN §3.4). */
export function Quiz({ items, onDone, onAnswer }: { items: QuizItem[]; onDone?: (score: number) => void; onAnswer?: (id: string, ok: boolean) => void }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const q = items[i];
  if (!q) return <p class="k-result" role="status">{t('quiz_score', { n: score, of: items.length })}</p>;
  const ok = pick === q.answer;
  const choose = (id: string) => { if (pick) return; setPick(id); if (id === q.answer) setScore((s) => s + 1); onAnswer?.(q.id, id === q.answer); };
  const next = () => { const last = i + 1 >= items.length; setPick(null); setI(i + 1); if (last) onDone?.(score); };
  return (
    <section class="k-quiz" aria-labelledby={`q-${q.id}`}>
      <p class="k-prog">{t('quiz_n', { n: i + 1, of: items.length })}</p>
      {/* the stem labels the section; a paragraph, not an h3, so the Try step (no h2) keeps its heading order (review LOAD m-11) */}
      <p class="k-qstem" id={`q-${q.id}`}><RxS t={q.stem} /></p>
      {q.enStem && lang.value === 'ar' && <p class="k-en-stem" dir="ltr" lang="en"><SymProse s={q.enStem} /></p>}
      <div class="k-opts" role="group">
        {optionOrder(q).map((o) => (
          <button key={o.id} data-opt={o.id} class={`k-opt ${pick && o.id === q.answer ? 'right' : ''} ${pick === o.id && !ok ? 'wrong' : ''}`}
            aria-pressed={pick === o.id} disabled={!!pick && pick !== o.id && o.id !== q.answer} onClick={() => choose(o.id)}><span><RxS t={o.text} /></span></button>
        ))}
      </div>
      {pick && (
        <div class={`k-fb ${ok ? 'ok' : 'no'}`} role="status">
          <b>{ok ? t('quiz_right') : t('quiz_wrong')}</b>
          {!ok && q.wrong[pick] && <p><RxS t={q.wrong[pick]!} /></p>}
          <p><RxS t={q.solution} /></p>
          <button class="primary" onClick={next}>{t('lab_next')}</button>
        </div>
      )}
    </section>
  );
}

/** Numeric challenge: the learner types a value; checked against the engine's answer with a relative tolerance. */
export interface WrongEntry { value: number; why: Text; tol?: number; absTol?: number; /** a safe-but-not-optimal method: accepted with this note */ accept?: boolean }
export function Challenge({ prompt, enStem, answer, unit, tol = 0.02, absTol, hint, solution, onSolved, onTry, wrongMap = [], skill, item, test }: {
  prompt: ComponentChildren; enStem?: string; answer: number; unit: string; tol?: number; absTol?: number; hint?: Text; solution: ComponentChildren; onSolved?: () => void;
  /** called on every valid attempt (predict-first gates, review T-I3) */ onTry?: () => void;
  /** known wrong methods: if the entry is within the entry's (or the key's) tolerance of `value`, show `why` (docs/labs wrong-answer maps) */
  wrongMap?: WrongEntry[]; skill?: string; /** evidence item id (recorded once per item; D-037) */ item?: string; test?: string;
}) {
  const [v, setV] = useState('');
  const [state, setState] = useState<'idle' | 'ok' | 'note' | 'no' | 'bad'>('idle');
  const [tries, setTries] = useState(0);
  const [why, setWhy] = useState<Text | null>(null);
  const check = () => {
    const x = parseNum(v);
    if (x === null) { setState('bad'); return; }
    const near = (a: number, rt = tol, at = absTol) => Math.abs(x - a) <= (at ?? rt * Math.abs(a));
    const exact = near(answer);
    const w = exact ? undefined : wrongMap.find((e) => near(e.value, e.tol ?? tol, e.absTol ?? (e.tol !== undefined ? undefined : absTol)));
    const good = exact || !!w?.accept;
    setState(exact ? 'ok' : w?.accept ? 'note' : 'no'); setTries((n) => n + 1);
    setWhy(exact ? null : w?.why ?? null);
    if (skill && tries === 0) recordEvidence(skill, good, item);
    onTry?.();
    if (good) onSolved?.();
  };
  return (
    <section class="k-chal">
      <div class="k-chal-q">{prompt}{enStem && lang.value === 'ar' && <p class="k-en-stem" dir="ltr" lang="en"><SymProse s={enStem} /></p>}</div>
      <div class="k-num-row">
        <input class="k-input" inputMode="decimal" dir="ltr" value={v} data-test={test} aria-label={t('chal_answer')} onInput={(e) => { setV((e.target as HTMLInputElement).value); setState('idle'); }}
          onKeyDown={(e) => { if (e.key === 'Enter') check(); }} />
        <span class="k-unit">{unit}</span>
        <button class="primary" onClick={check}>{t('chal_check')}</button>
      </div>
      <div role="status" class={`k-fb ${state === 'ok' || state === 'note' ? 'ok' : state === 'idle' ? '' : 'no'}`}>
        {state === 'bad' && <p>{t('chal_bad')}</p>}
        {state === 'no' && <p>{why ? <RxS t={why} /> : t('chal_no')}{hint && tries >= 1 && !why ? ` ${tx(hint)}` : ''}</p>}
        {state === 'ok' && <p><b>{t('quiz_right')}</b> <bdi dir="ltr">{num(answer, 3)} {unit}</bdi></p>}
        {state === 'note' && why && <p><b>{t('quiz_right')}</b> <RxS t={why} /> <bdi dir="ltr">{num(answer, 3)} {unit}</bdi></p>}
      </div>
      {tries >= 1 && <details class="k-sol" open={state === 'ok' || state === 'note' || tries >= 2}><summary>{t('chal_solution')}</summary>{solution}</details>}
    </section>
  );
}

/**
 * Worked example with backward fading: step k of n is hidden for the learner to complete after `fade` examples.
 * Steps before `fadeFrom` are shown in full; from there on each step opens on request.
 */
export function WorkedExample({ title, steps, fadeFrom = Infinity }: { title: Text; steps: { label: Text; body: ComponentChildren }[]; fadeFrom?: number }) {
  const [open, setOpen] = useState<number>(-1);
  return (
    <section class="k-worked">
      <h3><Rx t={title} /></h3>
      <ol>
        {steps.map((s, k) => (
          <li key={k}>
            <b><Rx t={s.label} /></b>
            {k < fadeFrom || open >= k ? <div>{s.body}</div> : <button class="ghost" onClick={() => setOpen(k)}>{t('worked_try')}</button>}
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * Worked example with numeric fading (docs/labs/idmt.md §3): each step has a value; steps listed in `blank` are typed by
 * the learner (checked with tolerance); two wrong entries reveal the step and move on (no dead end).
 */
export interface NStep {
  label: Text; formula: string; value: number; unit: string; frac?: number; note?: Text; tol?: number; absTol?: number;
  /** the step in symbols, shown before the numbers (teaching rule 3/4, D-097), e.g. 'In = Sr/(√3·Ur)' */
  sym?: string;
  /** a limit built from a base and a margin (rule 3): marked «حدّ مبني» */
  limit?: boolean;
}
/** One input of a worked example (rule 4/5): «symbol = value unit · usual source». */
export interface WInput { sym: string; value: string; unit: string; src: Doc; note?: Text; /** the value's canonical source and status (rule 5) */ chip?: Canon<unknown> }
export function FadedSteps({ title, steps, blank, tol = 0.02, onDone, inputs, intro }: { title: Text; steps: NStep[]; blank: number[]; tol?: number; onDone?: (firstTry: boolean) => void; inputs?: WInput[]; intro?: Text }) {
  const [shown, setShown] = useState<number>(blank.length ? Math.min(...blank) : 1);
  const full = blank.length === 0;
  const [miss, setMiss] = useState<Record<number, number>>({});
  const [v, setV] = useState('');
  const [msg, setMsg] = useState('');
  const k = shown;
  const cur = steps[k];
  const submit = () => {
    if (!cur) return;
    const x = parseNum(v);
    const ok = x !== null && Math.abs(x - cur.value) <= (cur.absTol ?? (cur.tol ?? tol) * Math.max(Math.abs(cur.value), 1e-9));
    if (ok || (miss[k] ?? 0) >= 1) {
      setMsg(ok ? '' : t('fade_revealed'));
      setV('');
      const next = blank.filter((b) => b > k);
      const nk = next.length ? Math.min(...next) : steps.length;
      setShown(nk);
      if (nk >= steps.length) onDone?.(Object.keys(miss).length === 0 && ok);
    } else { setMiss({ ...miss, [k]: (miss[k] ?? 0) + 1 }); setMsg(x === null ? t('chal_bad') : t('chal_no')); }
  };
  return (
    <section class={`k-worked${inputs ? ' k-tpl' : ''}`}>
      <h3><RxS t={title} /></h3>
      {intro && <p><RxS t={intro} /></p>}
      {/* rule 4: every input first, in one format, with its usual source (D-097) */}
      {inputs && <div class="k-inputs" data-test="inputs">
        <p class="k-inputs-h"><b><Rx t={TPL.inputs} /></b> <span class="k-note"><Rx t={TPL.inputsNote} /></span></p>
        <ul>{inputs.map((x, i) => <li key={i}><bdi dir="ltr" class="k-in-v"><SymText s={x.sym} /> = {x.value}{x.unit ? `\u202F${x.unit}` : ''}</bdi><span class="k-in-src"> · {tx(DOC[x.src])}</span>{x.note && <span class="k-in-note"> <RxS t={x.note} /></span>}{x.chip && <> <SourceChip c={x.chip} /></>}</li>)}</ul>
      </div>}
      {inputs && <p class="k-inputs-h"><b><Rx t={TPL.steps} /></b></p>}
      <ol>
        {steps.map((s, i) => (
          <li key={i} class={i === k ? 'k-cur' : undefined} aria-current={i === k ? 'step' : undefined}>
            <b><RxS t={s.label} /></b>{s.limit && <span class="k-limit"><Rx t={TPL.limit} /></span>}
            {s.sym && (i <= k) && <div><SymText s={s.sym} class="k-symline k-long" /></div>}
            {i < k ? <div><span class="k-ltr"><SymProse s={s.formula} /> = {num(s.value, s.frac ?? 3)}{s.unit ? ` ${s.unit}` : ''}</span>{s.note && <small class="k-note"> <RxS t={s.note} /></small>}</div>
              : i === k && full ? <button class="ghost" onClick={() => setShown(k + 1)}>{t('fade_next')}</button>
              : i === k ? (
                <div class="k-num-row">
                  <span class="k-ltr"><SymProse s={s.formula} /> =</span>
                  <input class="k-input" inputMode="decimal" dir="ltr" value={v} aria-label={tx(s.label)} onInput={(e) => setV((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') submit(); }} />
                  {s.unit && <span class="k-unit">{s.unit}</span>}
                  <button class="primary" onClick={submit}>{t('chal_check')}</button>
                </div>
              ) : <div class="k-skel" aria-hidden="true"><i /><i /></div>}
          </li>
        ))}
      </ol>
      {msg && <p role="status" class="k-fb no">{msg}</p>}
    </section>
  );
}
