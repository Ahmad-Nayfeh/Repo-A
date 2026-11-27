import { useState } from 'preact/hooks';
import type { GameSession } from './session';
import type { Selection } from './NetworkView';
import { rtuPoints, standingAlarms } from '../world/rtu';
import { t } from '../i18n/i18n';

/**
 * SCADA screen (D-026): standing alarm list for the whole network, then the RTU point list of the selected RMU
 * (SEC 2L1T smart-RMU data base, 32-SDMS-12 App. 2). A switch flips the column header between the RMU/RTU view
 * ("digital input") and the SCADA view ("monitored status"), which is the perspective inversion engineers meet
 * in schematics versus master-station lists.
 */
export function ScadaPanel({ s, sel, onSelect }: { s: GameSession; sel: Selection; onSelect: (x: Selection) => void }) {
  void s.tick.value;
  const [side, setSide] = useState<'rtu' | 'scada'>('rtu');
  const [ioa, setIoa] = useState(false);
  const alarms = standingAlarms(s);
  const site = sel?.kind === 'site' && sel.id.startsWith('R') ? sel.id : null;
  const st = site ? s.scenario.sites.find((x) => x.id === site) : null;
  const pts = site ? rtuPoints(s, site) : [];
  const kindLabel = (k: string) => side === 'rtu' ? t(`rtu_k_${k}`) : t(`rtu_s_${k}`);
  return (
    <div class="scada">
      <h4>{t('sc_alarms')} <span class="chip">{alarms.length}</span></h4>
      {alarms.length === 0 ? <p class="muted small">{t('sc_noAlarms')}</p> : (
        <ul class="alarms">
          {alarms.map((a, i) => (
            <li key={i} class={`sev${a.severity}`}><button class="link" onClick={() => onSelect({ kind: 'site', id: a.site })}><bdi>{a.site}</bdi></button> {t(a.key, a.params ?? {})}</li>
          ))}
        </ul>
      )}
      <h4>{t('sc_points')}{st ? <> · <bdi>{st.id}</bdi></> : null}</h4>
      {!st && <p class="muted small">{t('sc_pick')}</p>}
      {st && !st.remote && <p class="muted small">{t('sc_noRtu')}</p>}
      {st && st.remote && (
        <>
          <div class="sc-toggle" role="group" aria-label={t('sc_view')}>
            <button class={side === 'rtu' ? 'on' : ''} onClick={() => setSide('rtu')}>{t('sc_viewRtu')}</button>
            <button class={side === 'scada' ? 'on' : ''} onClick={() => setSide('scada')}>{t('sc_viewScada')}</button>
            <label class="eng"><input type="checkbox" checked={ioa} onChange={(e) => setIoa((e.target as HTMLInputElement).checked)} /> IOA</label>
          </div>
          <p class="term small">{t(side === 'rtu' ? 'sc_explainRtu' : 'sc_explainScada')}</p>
          <table class="points">
            <thead><tr><th>{t('sc_type')}</th>{ioa && <th>IOA</th>}<th>{t('sc_point')}</th><th>{t('sc_value')}</th></tr></thead>
            <tbody>
              {pts.map((p, i) => (
                <tr key={i} class={p.alarm ? 'al' : ''} title={p.note ? t(p.note) : undefined}>
                  <td><span class={`pk ${p.kind}`}>{kindLabel(p.kind)}</span></td>
                  {ioa && <td class="mono">{p.ioa ?? '—'}</td>}
                  <td>{t(p.key, { ...(p.params ?? {}), c: p.params?.c ? t(String(p.params.c)) : '' })}{p.note ? ' *' : ''}</td>
                  <td>{p.value.startsWith('rtu_') ? t(p.value) : <bdi>{p.value}</bdi>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p class="muted small">{t('sc_source')}</p>
        </>
      )}
    </div>
  );
}
