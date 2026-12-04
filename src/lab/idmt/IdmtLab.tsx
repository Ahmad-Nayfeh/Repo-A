import type { LabProps } from '../registry';
import { t } from '../../i18n/i18n';

/** Placeholder until the lab is built from docs/labs/idmt.md. */
export default function Lab({ go }: LabProps) {
  return <section class="card pad"><h1>{t('lab_idmt')}</h1><p class="muted">{t('lab_building')}</p><button onClick={() => go('#/lab')}>{t('back')}</button></section>;
}
