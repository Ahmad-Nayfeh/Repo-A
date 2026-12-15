import { lang } from '../i18n/i18n';
import { Icon } from '../ui/icons';

/** The stage on a software renderer or weak GPU (D-084): the model starts on request; everything else on the page works without it. */
export function Tap3D({ onStart, hint }: { onStart: () => void; /** what works without the model (default: the parts list) */ hint?: { ar: string; en: string } }) {
  const ar = lang.value === 'ar';
  return (
    <div class="rmu-tap3d" dir="auto">
      <button type="button" class="ds-btn primary" data-test="start-3d" onClick={onStart}>
        <Icon name="cube" size={18} /> {ar ? 'اعرض المجسّم ثلاثي الأبعاد' : 'Show the 3D model'}
      </button>
      <p class="rmu-stage-msg-inline">{hint ? (ar ? hint.ar : hint.en) : ar ? 'قد يبطئ هذا الجهاز عند فتحه. قائمة الأجزاء أدناه تعمل دونه.' : 'This device may be slow to open it. The parts list below works without it.'}</p>
    </div>
  );
}
