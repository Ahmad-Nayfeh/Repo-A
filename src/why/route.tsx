import { useEffect, useState } from 'preact/hooks';
import { LabRoute } from '../lab/Catalogue';
import { decodeWhy, shiftHref, isTripPayload, type WhyTripCase, type WhyShiftCase } from './payload';
import { ENGINE_VERSION } from '../engine/version';
import { t } from '../i18n/i18n';

type Built = { trip: WhyTripCase | null; shift: WhyShiftCase | null; back?: string };

/**
 * Lab route with a «لماذا؟» payload (`?p=`): the case is rebuilt here, outside src/lab, by replaying the game in a
 * ghost session (src/why/replay.ts, lazy chunk), and handed to the lab as plain data, with the address back to the
 * same shift (D-081). Without `p` it is the plain lab.
 */
export function WhyLabRoute({ id, go, q }: { id: string; go: (h: string) => void; q: URLSearchParams }) {
  const p = q.get('p');
  const [c, setC] = useState<Built | undefined>(p ? undefined : { trip: null, shift: null });
  useEffect(() => {
    if (!p) { setC({ trip: null, shift: null }); return; }
    const pl = decodeWhy(p, ENGINE_VERSION);
    if (!pl || pl.kind === 'gradingCheck') { setC({ trip: null, shift: null }); return; }
    const back = shiftHref(p);
    const tripP = isTripPayload(pl) ? pl : null;
    const shiftP = isTripPayload(pl) ? null : pl;
    let alive = true;
    void import('./replay').then((m) => {
      if (!alive) return;
      const r: Built = { trip: null, shift: null, back };
      try {
        if (tripP) r.trip = m.buildTripCase(tripP);
        if (shiftP) r.shift = m.buildShiftCase(shiftP);
      } catch { r.trip = null; r.shift = null; }
      setC(r);
    });
    return () => { alive = false; };
  }, [p]);
  if (c === undefined) return <p class="muted">{t('loading')}</p>;
  return <LabRoute id={id} go={go} q={q} whyCase={c.trip} shiftCase={c.shift} back={c.back} />;
}
