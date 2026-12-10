import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { t } from '../i18n/i18n';

/**
 * #/gallery/rmu, #/gallery/tx and #/gallery/cable («المعرض») and #/field/isolate | #/field/restore («الميدان») load their
 * own chunk; the 3D scene is a second lazy chunk loaded by the page, so the procedures work without WebGL too. Nothing
 * here imports three.
 */
type Page = ComponentType<{ path: string; go: (h: string) => void }>;
type Key = 'tx' | 'cable' | 'rmu';
export function RmuRoute({ path, go }: { path: string; go: (h: string) => void }) {
  const [C, setC] = useState<{ key: Key; Page: Page } | null>(null);
  // the transformer (#/gallery/tx) and the cable (#/gallery/cable) are their own chunks; the other routes share the RMU pages' chunk
  const key: Key = path === '/gallery/tx' ? 'tx' : path === '/gallery/cable' ? 'cable' : 'rmu';
  useEffect(() => {
    let alive = true;
    const p: Promise<Page> = key === 'tx' ? import('./TxPage').then((m) => m.TxPage)
      : key === 'cable' ? import('./CablePage').then((m) => m.CablePage)
      : import('./RmuPage').then((m) => m.RmuPage);
    void p.then((Page) => { if (alive) setC({ key, Page }); });
    return () => { alive = false; };
  }, [key]);
  return C && C.key === key ? <C.Page path={path} go={go} /> : <p class="muted">{t('loading')}</p>;
}
