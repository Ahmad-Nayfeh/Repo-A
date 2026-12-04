import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { t } from '../i18n/i18n';

/**
 * #/gallery/rmu («المعرض») and #/field/isolate | #/field/restore («الميدان») load their own chunk; the 3D scene is a
 * second lazy chunk loaded by the page, so the procedures work without WebGL too. Nothing here imports three.
 */
type Page = ComponentType<{ path: string; go: (h: string) => void }>;
export function RmuRoute({ path, go }: { path: string; go: (h: string) => void }) {
  const [C, setC] = useState<Page | null>(null);
  useEffect(() => { let alive = true; void import('./RmuPage').then((m) => { if (alive) setC(() => m.RmuPage); }); return () => { alive = false; }; }, []);
  return C ? <C path={path} go={go} /> : <p class="muted">{t('loading')}</p>;
}
