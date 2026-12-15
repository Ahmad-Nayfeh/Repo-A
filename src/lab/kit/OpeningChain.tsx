import { ButSoChain, ButSoTable, useChain, type ButSoStep, type ButSoLabels } from './ButSoChain';
import { Icon } from '../../ui/icons';
import { RxS, tx, type Text } from './teach';
import { store } from '../../i18n/i18n';

/**
 * An opening "but… so…" chain screen for a released lab (D-087/D-088, docs/METHOD-but-so.md §5 option A). It gates
 * nothing and records no evidence, so the lab's reviewed items, keys and progress records stay as they are. A step whose
 * break is the key of a «جرّب» item names that screen in `needs`: it waits until the screen is open (its items are the
 * prediction), so the chain never states their answer first.
 */
const T = (ar: string, en: string): Text => ({ ar, en });
export const CHAIN_UI = {
  but: T('لكن…', 'But…'), so: T('فتضيف…', 'So you add…'), predict: T('توقّع:', 'Predict:'),
  next: T('ماذا ينكسر بعد ذلك؟', 'What breaks next?'), see: T('اكشف الكسر', 'Show the break'),
  right: T('صحيح', 'Right'), wrong: T('ليس هذا', 'Not this one'), progress: T('{n} من {of} خطوة', 'Step {n} of {of}'),
  goal: T('الهدف', 'Goal'), startK: T('أبسط بناء', 'The simplest build'), result: T('النتيجة', 'Result'),
  sumCap: T('الملخص: كل كسر وإصلاحه', 'Summary: every break and its fix'),
  cols: [T('لكن…', 'But…'), T('فتضيف…', 'So you add…'), T('الاسم', 'Name')] as [Text, Text, Text],
  wait: T('الكسر التالي تتوقّعه أنت في الشاشة {n}: أجب عن أسئلتها، ثم ارجع إلى السلسلة.', 'You predict the next break yourself on screen {n}: answer its questions, then come back to the chain.'),
  go: T('إلى الشاشة {n}', 'Go to screen {n}'),
  waitCheck: T('الكسر التالي يجيب عن سؤال في «تحقّق»: أجب عنه أولًا، ثم ارجع إلى السلسلة.', 'The next break answers a question in «تحقّق»: answer it first, then come back to the chain.'),
  goCheck: T('إلى «تحقّق»', 'Go to «تحقّق»'),
  chainLabel: T('الشاشة', 'Screen'), chainName: T('السلسلة', 'The chain'),
};

export interface ChainTexts { name: Text; intro: Text; goal: Text; start: Text; result: Text; done: Text }

/** evidence items attempted at least once (src/lab/kit/evidence.ts keeps their ids in gs.evItems) */
const attempted = (id: string) => { try { return (JSON.parse(store.get('gs.evItems') || '[]') as string[]).includes(id); } catch { return false; } };

export function OpeningChain({ storeKey, texts, steps, screenOpen, onGo, onCheck, extra }: {
  storeKey: string; texts: ChainTexts; steps: ButSoStep[]; screenOpen: (n: number) => boolean; onGo: (n: number) => void;
  /** opens the lab's «تحقّق» step (for steps with afterItems) */ onCheck?: () => void;
  /** shown under the chain (e.g. a lab's standing banner) */ extra?: preact.ComponentChildren;
}) {
  const chain = useChain(storeKey, steps.length);
  const lbl: ButSoLabels = { ...CHAIN_UI, chain: texts.name };
  const fill = (t: Text, n: number) => tx(t).replace('{n}', String(n));
  const wait = (s: ButSoStep) => {
    if (s.needs && !screenOpen(s.needs)) return (
      <div class="bs-wait" data-test="bs-wait">
        <p>{fill(CHAIN_UI.wait, s.needs)}</p>
        <button type="button" class="primary bs-go" onClick={() => onGo(s.needs!)}>{fill(CHAIN_UI.go, s.needs)} <Icon name="chev" size={16} class="flip-rtl" /></button>
      </div>
    );
    if (s.afterItems && !s.afterItems.every(attempted)) return (
      <div class="bs-wait" data-test="bs-wait">
        <p>{tx(CHAIN_UI.waitCheck)}</p>
        {onCheck && <button type="button" class="primary bs-go" onClick={onCheck}>{tx(CHAIN_UI.goCheck)} <Icon name="chev" size={16} class="flip-rtl" /></button>}
      </div>
    );
    return null;
  };
  return (
    <>
      <p><RxS t={texts.intro} /></p>
      <ButSoChain goal={texts.goal} start={texts.start} steps={steps} result={texts.result} labels={lbl} chain={chain} wait={wait}
        onSim={(n) => onGo(n)}
        after={<><p class="k-note" data-test="chain-done"><RxS t={texts.done} /></p><ButSoTable steps={steps} caption={CHAIN_UI.sumCap} cols={CHAIN_UI.cols} /></>} />
      {extra}
    </>
  );
}
