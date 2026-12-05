import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { t } from '../i18n/i18n';

/** #/recall loads its own chunk (D-067); each item then loads its lab's chunk for the generator. */
type Page = ComponentType<{ q: URLSearchParams; go: (h: string) => void }>;
export function ReviewRoute({ q, go }: { q: URLSearchParams; go: (h: string) => void }) {
  const [C, setC] = useState<Page | null>(null);
  useEffect(() => { let alive = true; void import('./ReviewPage').then((m) => { if (alive) setC(() => m.ReviewPage); }); return () => { alive = false; }; }, []);
  return C ? <C q={q} go={go} /> : <p class="muted">{t('loading')}</p>;
}
