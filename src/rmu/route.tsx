import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { t } from '../i18n/i18n';

/**
 * #/gallery/rmu and #/gallery/tx («المعرض») and #/field/isolate | #/field/restore («الميدان») load their own chunk; the 3D scene is a
 * second lazy chunk loaded by the page, so the procedures work without WebGL too. Nothing here imports three.
 */
type Page = ComponentType<{ path: string; go: (h: string) => void }>;
export function RmuRoute({ path, go }: { path: string; go: (h: string) => void }) {
  const [C, setC] = useState<{ tx: boolean; Page: Page } | null>(null);
  // #/gallery/tx (the transformer cutaway) is its own chunk; the other routes share the RMU pages' chunk
  const tx = path === '/gallery/tx';
  useEffect(() => {
    let alive = true;
    const p: Promise<Page> = tx ? import('./TxPage').then((m) => m.TxPage) : import('./RmuPage').then((m) => m.RmuPage);
    void p.then((Page) => { if (alive) setC({ tx, Page }); });
    return () => { alive = false; };
  }, [tx]);
  return C && C.tx === tx ? <C.Page path={path} go={go} /> : <p class="muted">{t('loading')}</p>;
}
