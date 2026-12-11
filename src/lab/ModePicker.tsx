import { t } from '../i18n/i18n';
import type { StartMode } from './registry';

const MODES: StartMode[] = ['student', 'newDist', 'engineer'];

/**
 * «من أين تبدأ؟» as a question (review design-r1 I5): three option cards of the same anatomy (a short name and one
 * line), side by side from 720 px, stacked rows on phones. Nothing locks: the choice only orders the suggestions.
 */
export function ModePicker({ mode, onPick, test }: { mode: StartMode | null; onPick: (m: StartMode) => void; test: (m: StartMode) => string }) {
  return (
    <fieldset class="mode-pick">
      <legend class="ds-section-h">{t('mode_q')}</legend>
      <div class="mode-opts">
        {MODES.map((m) => (
          <button key={m} type="button" class={`mode-opt${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => onPick(m)} data-test={test(m)}>
            <span class="mo-dot" aria-hidden="true" />
            <span class="mo-txt"><b>{t(`mode_${m}`)}</b><small>{t(`mode_${m}_d`)}</small></span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
