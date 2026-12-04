import { useEffect, useState } from 'preact/hooks';
import { LabRoute } from '../lab/Catalogue';
import { decodeWhy, type WhyTripCase } from './payload';
import { ENGINE_VERSION } from '../engine/version';
import { t } from '../i18n/i18n';

/**
 * Lab route with a «لماذا؟» payload (`?p=`): the case is rebuilt here, outside src/lab, by replaying the game in a
 * ghost session (src/why/replay.ts, lazy chunk), and handed to the lab as plain data. Without `p` it is the plain lab.
 */
export function WhyLabRoute({ id, go, q }: { id: string; go: (h: string) => void; q: URLSearchParams }) {
  const p = q.get('p');
  const [c, setC] = useState<WhyTripCase | null | undefined>(p ? undefined : null);
  useEffect(() => {
    if (!p) { setC(null); return; }
    const pl = decodeWhy(p, ENGINE_VERSION);
    if (!pl || pl.kind === 'gradingCheck') { setC(null); return; }
    let alive = true;
    void import('./replay').then((m) => { if (alive) { let r: WhyTripCase | null = null; try { r = m.buildTripCase(pl); } catch { r = null; } setC(r); } });
    return () => { alive = false; };
  }, [p]);
  if (c === undefined) return <p class="muted">{t('loading')}</p>;
  return <LabRoute id={id} go={go} q={q} whyCase={c} />;
}
