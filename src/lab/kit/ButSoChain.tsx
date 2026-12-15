import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { lang, store } from '../../i18n/i18n';
import { Icon } from '../../ui/icons';
import { RxS, tx, type Text } from './teach';
import './butso.css';

/**
 * The "but… so…" chain (docs/METHOD-but-so.md): a goal, the simplest build, then one break («لكن…») and exactly one fix
 * («فتضيف…») per step, until the result. A part is named only in the fix that needs it.
 *
 * Predict first, no key before its attempt (D-037): a step with a `check` shows its question before its break; the
 * break and the fix are not in the DOM until the learner has answered (right or wrong). A step without a check opens on
 * «ماذا ينكسر بعد ذلك؟». `sim` links the break to the simulator screen that shows it. Progress persists under
 * `storeKey` (the number of steps opened), so the chain is a gate like any «جرّب» screen.
 *
 * Layout: an ordered list; each step is a two-box row (break, then fix; in reading order, so the break is at the right
 * in Arabic) with an arrow between them, stacked with a down arrow under 600 px. Colours: the break uses the danger
 * tint, the fix the card; both carry a text kicker, so colour is never the only cue.
 */
export interface ButSoStep {
  id: string;
  but: Text;
  so: Text;
  /** the part's name, shown in the fix box once the need is seen */
  name?: Text;
  /** a simulator screen that shows this break */
  sim?: { n: number; label: Text };
  /**
   * the «جرّب» screen whose predict items ask for this break's key: the step waits until that screen is open, so the
   * screen's items are the prediction and the chain never states their answer first (D-088)
   */
  needs?: number;
  /** «تحقّق» items (evidence ids) whose key this step states: the step also waits for their first attempt */
  afterItems?: string[];
  /** predict the break before it is shown */
  check?: { q: Text; options: Text[]; answer: number; why?: Text; /** one note per wrong option (its misconception), by index */ notes?: (Text | null)[] };
}
export interface ButSoLabels { chain: Text; goal: Text; result: Text; but: Text; so: Text; predict: Text; next: Text; right: Text; wrong: Text; progress: Text; see: Text; startK: Text }

export function useChain(storeKey: string, total: number) {
  const read = () => { const n = Number(store.get(storeKey)); return Number.isFinite(n) ? Math.min(Math.max(0, n), total) : 0; };
  const [n, setN] = useState(read);
  const open = (k: number) => { const v = Math.max(n, Math.min(k, total)); store.set(storeKey, String(v)); setN(v); };
  return { n, open, done: n >= total };
}

export function ButSoChain({ goal, start, steps, result, labels, chain, onSim, onAnswer, after, wait }: {
  goal: Text; start: Text; steps: ButSoStep[]; result: Text; labels: ButSoLabels; chain: ReturnType<typeof useChain>;
  /** shown instead of the next step while it waits for its screen (`needs`); null when the step may open */
  wait?: (s: ButSoStep) => ComponentChildren | null;
  onSim?: (n: number) => void; onAnswer?: (id: string, ok: boolean) => void;
  /** shown under the result once the whole chain is open (the summary table) */ after?: ComponentChildren;
}) {
  void lang.value;
  const { n, open } = chain;
  // the answer belongs to its step (review tprot-r1 C-1): a pick made on step n never marks step n + 1's options,
  // not even for the one render before an effect would run
  const [picked, setPicked] = useState<{ n: number; k: number } | null>(null);
  const pick = picked && picked.n === n ? picked.k : null;
  const root = useRef<HTMLElement>(null);
  const focusTo = useRef<string | null>(null);
  const cur = steps[n];
  const answered = pick !== null;
  // focus follows the reveal (review I-7): the newly opened step takes focus, so the next Tab reaches its question
  useEffect(() => {
    const id = focusTo.current; focusTo.current = null;
    if (id) root.current?.querySelector<HTMLElement>(`[data-bs="${id}"]`)?.focus();
  }, [n]);
  const reveal = () => {
    const s = steps[n]!;
    setPicked(null); focusTo.current = s.id; open(n + 1);
    // focus moves to the new step, whose own content (break, fix, name, link) is read; no second announcement (review r2 n-8)
  };
  const choose = (k: number) => { if (answered || !cur?.check) return; setPicked({ n, k }); onAnswer?.(cur.id, k === cur.check.answer); };
  const prog = tx(labels.progress).replace('{n}', String(n + 1)).replace('{of}', String(steps.length));
  const note = cur?.check && pick !== null && pick !== cur.check.answer ? cur.check.notes?.[pick] : null;
  return (
    <section class="bs" aria-label={tx(labels.chain)} data-test="chain" ref={root}>
      <div class="bs-end bs-goal"><b class="bs-k">{tx(labels.goal)}</b><p><RxS t={goal} /></p></div>
      <div class="bs-start"><b class="bs-k">{tx(labels.startK)}</b><p><RxS t={start} /></p></div>
      <ol class="bs-steps">
        {steps.slice(0, n).map((s, i) => (
          <li key={s.id} class="bs-step" data-test={`bs-${s.id}`} data-bs={s.id} tabIndex={-1}>
            <span class="bs-n" aria-hidden="true">{i + 1}</span>
            <div class="bs-but"><b class="bs-k">{tx(labels.but)}</b><p><RxS t={s.but} /></p>
              {s.sim && onSim && <button type="button" class="bs-sim" onClick={() => onSim(s.sim!.n)}><Icon name="eye" size={16} /> <RxS t={s.sim.label} /></button>}
            </div>
            <span class="bs-arrow" aria-hidden="true"><Icon name="chev" size={18} class="flip-rtl" /></span>
            <div class="bs-so"><b class="bs-k">{tx(labels.so)}</b><p><RxS t={s.so} /></p>
              {s.name && <span class="bs-name"><RxS t={s.name} /></span>}
            </div>
          </li>
        ))}
      </ol>
      {cur && (
        <div class="bs-next" data-test="bs-next">
          <p class="bs-prog">{prog}</p>
          {wait?.(cur) ?? (cur.check ? (
            <div class="bs-q" role="group" aria-labelledby={`bsq-${cur.id}`}>
              <p class="bs-qh" id={`bsq-${cur.id}`}><b>{tx(labels.predict)}</b> <RxS t={cur.check.q} /></p>
              <div class="k-opts">
                {cur.check.options.map((o, k) => (
                  <button key={k} type="button" data-opt={k} class={`k-opt ${answered && k === cur.check!.answer ? 'right' : ''} ${pick === k && k !== cur.check!.answer ? 'wrong' : ''}`}
                    aria-pressed={pick === k} disabled={answered && pick !== k && k !== cur.check!.answer} onClick={() => choose(k)}><span><RxS t={o} /></span></button>
                ))}
              </div>
              {answered && (
                <div class={`k-fb ${pick === cur.check.answer ? 'ok' : 'no'}`} role="status">
                  <b>{tx(pick === cur.check.answer ? labels.right : labels.wrong)}</b>
                  {note && <p data-test="bs-note"><RxS t={note} /></p>}
                  {cur.check.why && <p><RxS t={cur.check.why} /></p>}
                  <button type="button" class="primary" onClick={reveal} data-test="bs-reveal">{tx(labels.see)}</button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" class="primary bs-go" onClick={reveal} data-test="bs-reveal">{tx(labels.next)} <Icon name="chev" size={16} class="flip-rtl" /></button>
          ))}
        </div>
      )}
      {!cur && <>
        <div class="bs-end bs-result" data-test="bs-result"><b class="bs-k">{tx(labels.result)}</b><p><RxS t={result} /></p></div>
        {after}
      </>}
    </section>
  );
}

/** The chain's reference table (the guide's closing summary): one row per step. Stacks into cards under 600 px. */
export function ButSoTable({ steps, caption, cols }: { steps: ButSoStep[]; caption: Text; cols: [Text, Text, Text] }) {
  return (
    <table class="bs-sum" data-test="bs-table">
      <caption><RxS t={caption} /></caption>
      <thead><tr><th scope="col">#</th><th scope="col"><RxS t={cols[0]} /></th><th scope="col"><RxS t={cols[1]} /></th><th scope="col"><RxS t={cols[2]} /></th></tr></thead>
      <tbody>
        {steps.map((s, i) => (
          <tr key={s.id}>
            <td class="bs-sum-n">{i + 1}</td>
            <td data-l={tx(cols[0])}><RxS t={s.but} /></td>
            <td data-l={tx(cols[1])}><RxS t={s.so} /></td>
            <td data-l={tx(cols[2])}>{s.name ? <RxS t={s.name} /> : '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
