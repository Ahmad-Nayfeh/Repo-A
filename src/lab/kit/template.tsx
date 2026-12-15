import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { lang } from '../../i18n/i18n';
import { Formula } from './Formula';
import { FadedSteps, Rx, RxS, SymText, symSay, tx, type NStep, type Text, type WInput } from './teach';
import { DOC, HOW, TPL, type Doc, type How } from './templateText';
import './template.css';

/**
 * The lab template (teaching rules 1-12, docs/TEACHING-RULES.md, D-097): one layout, one set of labels and one wording
 * for every lab. Overview first (with the lab's symbol table), one section per topic (a transition line, a case card,
 * step-by-step formulas with their own symbols, a worked example with its inputs first), then «كيف تستخدم هذا».
 * Labels come from ./templateText.ts only.
 */
export type { Doc, How };
export { DOC, HOW, TPL };

/** One symbol (rule 1): what it means, its unit, how it is obtained and its usual source document (rule 5). */
export interface Sym {
  id: string;
  /** the TeX the lab's formulas write for it (tests check every formula symbol has an entry) */
  tex: string;
  /** how it is printed in tables and step captions (plain text, always an LTR island) */
  show: string;
  m: Text;
  /** '' = no unit */
  unit: string;
  how: How;
  src: Doc[];
  /** where exactly: the formula that gives it, the standard clause, the nameplate field */
  from?: Text;
  /** the screen whose items its meaning would answer: until that screen is open, the overview prints «explained after
   *  screen n» in place of the meaning (predict first beats rule 1 there; review r3 C-2); a list when the meaning answers
   *  items of several screens (D-101): it waits for all of them, and the note names the first one still closed */
  wait?: number | number[];
}
/** A formula as data (rule 3: symbols only). `id` is its key in the lab's texmap; each step adds one symbol. */
export interface FormulaDef { id: string; name: Text; syms: string[]; steps: { sym: string; say: Text }[] }

const fill = (s: Text, v: Record<string, string | number>) => tx(s).replace(/\{(\w+)\}/g, (_m, k: string) => String(v[k] ?? ''));
/** the screens a symbol's meaning waits for, and the first of them still closed (none: the meaning is open) */
export const waits = (s: Pick<Sym, 'wait'>) => (s.wait === undefined ? [] : Array.isArray(s.wait) ? s.wait : [s.wait]);
const firstClosed = (s: Sym, open?: (n: number) => boolean) => (open ? waits(s).find((n) => !open(n)) : undefined);
const docs = (src: Doc[]) => src.map((d) => tx(DOC[d])).join(lang.value === 'ar' ? '، ' : ', ');

/**
 * Symbol · meaning · unit · how obtained · usual source. A table on wide screens; on phones a two-line card per symbol
 * (symbol and meaning, then unit · how · source; review r2). The roles are explicit so a screen reader keeps the table
 * when the phone layout changes its display.
 */
export function SymbolTable({ syms, ids, hl, caption = TPL.symCap, test, open }: { syms: Sym[]; ids?: string[]; hl?: string; caption?: Text; test?: string; open?: (n: number) => boolean }) {
  const rows = ids ? ids.map((i) => syms.find((s) => s.id === i)).filter((s): s is Sym => !!s) : syms;
  const c = TPL.symCols;
  return (
    <table class="k-syms" role="table" data-test={test}>
      <caption><Rx t={caption} /></caption>
      <thead role="rowgroup"><tr role="row">{c.map((h, i) => <th key={i} scope="col" role="columnheader"><Rx t={h} /></th>)}</tr></thead>
      <tbody role="rowgroup">
        {rows.map((s) => { const w = firstClosed(s, open), hide = w !== undefined; return (
          <tr key={s.id} role="row" class={s.id === hl ? 'k-hl-row' : undefined} aria-current={s.id === hl ? 'true' : undefined} data-sym={s.id} data-wait={hide ? w : undefined}>
            <th scope="row" role="rowheader"><SymText s={s.show} class="k-sym" /></th>
            <td role="cell" class="k-c-m">{hide ? <span class="k-note">{fill(TPL.symWait, { n: w! })}</span> : <RxS t={s.m} />}</td>
            <td role="cell" class="k-c-u">{s.unit ? <bdi dir="ltr">{s.unit}</bdi> : <Rx t={TPL.noUnit} />}</td>
            <td role="cell" class="k-c-h"><Rx t={HOW[s.how]} />{s.from && !hide && <span class="k-sym-from"><RxS t={s.from} /></span>}</td>
            <td role="cell" class="k-c-s">{docs(s.src)}</td>
          </tr>
        ); })}
      </tbody>
    </table>
  );
}

/**
 * A formula with a step-by-step mode: «ابنِ المعادلة خطوة بخطوة» shows it built one term at a time (the texmap's
 * "id.1" … "id.N", built from \st{n}{…}), the new term highlighted in the formula and its row in the formula's own symbol
 * table. Buttons keep their place and focus (aria-disabled, never removed under the pointer); the caption of each step
 * is a polite live region, so a screen reader hears what was added. No animation: works the same under reduced motion.
 */
/** `open` is the lab's screenOpen: a symbol whose meaning waits stays hidden in the formula's own table too (review r4 M-3) */
export function StepFormula({ f, math, syms, open }: { f: FormulaDef; math: Record<string, string>; syms: Sym[]; open?: (n: number) => boolean }) {
  const [k, setK] = useState(0);
  const n = f.steps.length;
  const go = useRef<HTMLButtonElement>(null);
  const nextB = useRef<HTMLButtonElement>(null);
  const was = useRef(0);
  useEffect(() => {
    if (was.current === 0 && k === 1) nextB.current?.focus();
    if (was.current > 0 && k === 0) go.current?.focus();
    was.current = k;
  }, [k]);
  const st = k > 0 ? f.steps[k - 1] : undefined;
  const sym = st ? syms.find((s) => s.id === st.sym) : undefined;
  return (
    <figure class={`k-sf${k > 0 ? ' k-sf-on' : ''}`} data-test={`sf-${f.id}`}>
      <figcaption class="k-sf-h"><Rx t={f.name} /></figcaption>
      <Formula mathml={(k > 0 ? math[`${f.id}.${k}`] : math[f.id]) ?? ''} label={tx(f.name)} />
      {/* one live region, always mounted, so the first step is announced too; the visible caption is not live */}
      <span class="sr-only" aria-live="polite">{k > 0 && st ? `${fill(TPL.stepOf, { n: k, of: n })}. ${tx(TPL.adds)} ${symSay(sym?.show ?? '')}: ${symSay(tx(st.say))}` : ''}</span>
      {k > 0 && st && (
        <p class="k-sf-say" data-test="sf-say">
          <b>{fill(TPL.stepOf, { n: k, of: n })}</b>{' · '}{tx(TPL.adds)} {sym && <SymText s={sym.show} class="k-sym" />}: <RxS t={st.say} />
        </p>
      )}
      <div class="k-sf-ctl">
        {k === 0
          ? <button type="button" ref={go} class="ghost" onClick={() => setK(1)} data-test="sf-start"><Rx t={TPL.stepMode} /></button>
          : <>
            <button type="button" class="ghost" aria-disabled={k <= 1 ? 'true' : undefined} onClick={() => k > 1 && setK(k - 1)}><Rx t={TPL.prev} /></button>
            <button type="button" ref={nextB} class="primary" aria-disabled={k >= n ? 'true' : undefined} onClick={() => k < n && setK(k + 1)} data-test="sf-next"><Rx t={TPL.next} /></button>
            <button type="button" class="ghost" onClick={() => setK(0)} data-test="sf-full"><Rx t={TPL.fullMode} /></button>
          </>}
      </div>
      {/* the formula's own symbols: open while it is built (the new symbol's row is highlighted), one tap away otherwise */}
      {k > 0
        ? <SymbolTable syms={syms} ids={f.syms} hl={st?.sym} caption={TPL.symCapF} test={`sf-syms-${f.id}`} open={open} />
        : <details class="k-sf-syms"><summary><Rx t={TPL.symCapF} /> <bdi dir="ltr">({f.syms.length})</bdi></summary><SymbolTable syms={syms} ids={f.syms} caption={TPL.symCapF} test={`sf-syms-${f.id}`} open={open} /></details>}
    </figure>
  );
}

/**
 * Worked example (rule 4): the inputs first, one fixed format (symbol = value unit · usual source), then the numbered
 * calculation; each step shows its symbolic form before the numbers, a limit is marked as built (base × margin = limit),
 * and the current step is highlighted. Fading, checking and evidence are FadedSteps' own (unchanged behaviour).
 */
export function WorkedExample(p: { title: Text; inputs: WInput[]; steps: NStep[]; blank: number[]; tol?: number; onDone?: (firstTry: boolean) => void; intro?: Text }) {
  return <FadedSteps {...p} />;
}

/** Case card (rule 8): the scenario, what is involved, and what it decides. */
export function CaseCard({ title, scenario, involved, decides, test }: { title: Text; scenario: Text; involved: Text; decides: Text; test?: string }) {
  return (
    <section class="k-case" data-test={test} aria-label={tx(title)}>
      <p class="k-case-h"><b><Rx t={title} /></b></p>
      <dl>
        <div><dt><Rx t={TPL.scenario} /></dt><dd><RxS t={scenario} /></dd></div>
        <div><dt><Rx t={TPL.involved} /></dt><dd><RxS t={involved} /></dd></div>
        <div><dt><Rx t={TPL.decides} /></dt><dd><RxS t={decides} /></dd></div>
      </dl>
    </section>
  );
}

/** Rule 11: an assumption is labelled «افتراض»; a stricter or optional check is a plain «ملاحظة». Distinct by border and label, not colour alone. */
export function Note({ kind, children, test }: { kind: 'assume' | 'note'; children: ComponentChildren; test?: string }) {
  return (
    <aside class={`k-callout ${kind === 'assume' ? 'k-assume' : 'k-remark'}`} data-test={test ?? `note-${kind}`}>
      <b class="k-callout-k"><Rx t={kind === 'assume' ? TPL.assume : TPL.note} /></b>
      <div class="k-callout-b">{children}</div>
    </aside>
  );
}

/** Rule 10, part 1: what the lab is about, its topics, and every symbol with its source (closed until asked for). */
export function LabOverview({ what, syms, open }: { what: Text; syms: Sym[]; open?: (n: number) => boolean }) {
  return (
    <section class="k-overview" data-test="overview" aria-label={tx(TPL.overview)}>
      <p class="k-ov-k"><Rx t={TPL.overview} /></p>
      <p><RxS t={what} /></p>
      <details class="k-ov-syms" data-test="overview-syms">
        <summary><Rx t={TPL.symOpen} /> <bdi dir="ltr">({syms.length})</bdi></summary>
        <SymbolTable syms={syms} test="lab-syms" open={open} />
      </details>
    </section>
  );
}

/** Rule 10, the «افهم» page: the list of topics, one section each, then the how-to-use summary. */
export function TopicList({ topics }: { topics: { id: string; title: Text }[] }) {
  const jump = (id: string) => { const el = typeof document !== 'undefined' ? document.getElementById(`tp-${id}`) : null; el?.scrollIntoView?.({ block: 'start' }); (el?.querySelector('h3') as HTMLElement | null)?.focus(); };
  return (
    <nav class="k-topics" aria-label={tx(TPL.topics)} data-test="topics">
      <p class="k-ov-k"><Rx t={TPL.topics} /></p>
      <ol>{topics.map((t, i) => <li key={t.id}><button type="button" class="ghost" onClick={() => jump(t.id)}><span class="k-tn">{i + 1}</span> <Rx t={t.title} /></button></li>)}</ol>
    </nav>
  );
}
export function Topic({ id, n, title, bridge, children }: { id: string; n: number; title: Text; bridge?: Text; children: ComponentChildren }) {
  return (
    <section class="k-topic" id={`tp-${id}`} aria-labelledby={`tph-${id}`} data-test={`topic-${id}`}>
      <p class="k-ov-k">{fill(TPL.topicN, { n })}</p>
      <h3 id={`tph-${id}`} tabIndex={-1}><Rx t={title} /></h3>
      {bridge && <p class="k-bridge" data-test="bridge"><RxS t={bridge} /></p>}
      {children}
    </section>
  );
}
/**
 * Rule 2: related cases as one general formula, each case a variant (the IEC curves SI, VI and EI share one formula and
 * differ in k and α). One row per variant, one column per symbol that changes.
 */
export function VariantTable({ caption, head, rows, test }: { caption: Text; head: string[]; rows: { name: Text; v: string[] }[]; test?: string }) {
  return (
    <table class="k-var" data-test={test}>
      <caption><RxS t={caption} /></caption>
      <thead><tr><th scope="col"><Rx t={TPL.variant} /></th>{head.map((h) => <th key={h} scope="col"><SymText s={h} /></th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}><th scope="row"><RxS t={r.name} /></th>{r.v.map((x, j) => <td key={j}><SymText s={x} /></td>)}</tr>)}</tbody>
    </table>
  );
}
export function HowTo({ items }: { items: Text[] }) {
  return (
    <section class="k-howto" data-test="howto" aria-labelledby="k-howto-h">
      <h3 id="k-howto-h"><Rx t={TPL.howTo} /></h3>
      <ol>{items.map((s, i) => <li key={i}><RxS t={s} /></li>)}</ol>
    </section>
  );
}
