import { ButSoChain, ButSoTable, useChain, type ButSoStep, type ButSoLabels } from './ButSoChain';
import { Icon } from '../../ui/icons';
import { Rx, tx, type Text } from './teach';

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
  chainLabel: T('الشاشة', 'Screen'), chainName: T('السلسلة', 'The chain'),
};

export interface ChainTexts { name: Text; intro: Text; goal: Text; start: Text; result: Text; done: Text }

export function OpeningChain({ storeKey, texts, steps, screenOpen, onGo }: {
  storeKey: string; texts: ChainTexts; steps: ButSoStep[]; screenOpen: (n: number) => boolean; onGo: (n: number, understand?: boolean) => void;
}) {
  const chain = useChain(storeKey, steps.length);
  const lbl: ButSoLabels = { ...CHAIN_UI, chain: texts.name };
  const fill = (t: Text, n: number) => tx(t).replace('{n}', String(n));
  const wait = (s: ButSoStep) => (s.needs && !screenOpen(s.needs) ? (
    <div class="bs-wait" data-test="bs-wait">
      <p>{fill(CHAIN_UI.wait, s.needs)}</p>
      <button type="button" class="primary bs-go" onClick={() => onGo(s.needs!)}>{fill(CHAIN_UI.go, s.needs)} <Icon name="chev" size={16} class="flip-rtl" /></button>
    </div>
  ) : null);
  return (
    <>
      <p><Rx t={texts.intro} /></p>
      <ButSoChain goal={texts.goal} start={texts.start} steps={steps} result={texts.result} labels={lbl} chain={chain} wait={wait}
        onSim={(n) => onGo(n)}
        after={<><p class="k-note" data-test="chain-done"><Rx t={texts.done} /></p><ButSoTable steps={steps} caption={CHAIN_UI.sumCap} cols={CHAIN_UI.cols} /></>} />
    </>
  );
}
