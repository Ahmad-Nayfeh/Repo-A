import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { t, store } from '../i18n/i18n';
import { LABS, type LabId, type LabProps, type StartMode } from './registry';

export function getMode(): StartMode | null {
  const m = store.get('gs.mode');
  return m === 'student' || m === 'newDist' || m === 'engineer' ? m : null;
}

/** #/lab/<id> — loads the lab's own chunk. Unknown ids go back to the catalogue. */
export function LabRoute({ id, go, q, whyCase, shiftCase, back }: { id: string; go: (h: string) => void; q: URLSearchParams; whyCase?: LabProps['whyCase']; shiftCase?: LabProps['shiftCase']; back?: string }) {
  const meta = LABS.find((l) => l.id === (id as LabId));
  const [C, setC] = useState<ComponentType<LabProps> | null>(null);
  useEffect(() => {
    let alive = true;
    setC(null);
    if (meta) void meta.load().then((m) => { if (alive) setC(() => m.default); });
    return () => { alive = false; };
  }, [id]);
  if (!meta) return <section class="card pad"><p>{t('lab_unknown')}</p><button onClick={() => go('#/lab')}>{t('back')}</button></section>;
  if (!C) return <p class="muted">{t('loading')}</p>;
  return <C go={go} screen={q.get('s') ?? undefined} payload={q.get('p') ?? undefined} ret={q.get('ret') ?? undefined} whyCase={whyCase} shiftCase={shiftCase} back={back} />;
}
