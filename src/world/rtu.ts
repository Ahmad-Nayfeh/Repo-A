import type { GameSession } from '../ui/session';

/**
 * RTU / SCADA view of one RMU (D-026). Points and IEC object addresses (IOA) follow SEC's published
 * standard data-base I/O list for a 2L1T smart RMU (32-SDMS-12 Rev.1 App. 2, research/16 §B3, [R16-01]).
 * Perspective (research/15 fact 27, [R15-03] §5.1.1): an RMU status is a DIGITAL INPUT to the RTU (sent up to SCADA);
 * a SCADA command is a DIGITAL OUTPUT of the RTU (sent down to the RMU's motor mechanism).
 * Values are derived from the live simulation (render/derivation only — the engine is not changed).
 * Mapping assumptions are marked [A] in `note`.
 */
export type PointKind = 'DO' | 'DI' | 'DP' | 'AI';
export interface RtuPoint {
  kind: PointKind;
  ioa: number | null;
  key: string;          // i18n key of the point name
  params?: Record<string, string | number>;
  value: string;        // i18n key or literal
  alarm: boolean;       // abnormal state (shown highlighted)
  note?: string;        // i18n key for a mapping assumption
}

export function rtuPoints(s: GameSession, site: string): RtuPoint[] {
  const sim = s.sim;
  const st = s.scenario.sites.find((x) => x.id === site)!;
  const sw = (id: string) => sim.net.switches.find((x) => x.id === id)!;
  const L = sw(`${site}-L`), T = sw(`${site}-T`), R = sw(`${site}-R`);
  const live = sim.isEnergised(`${site}B`);
  const crewHere = sim.crews.some((c) => c.site === site);
  const fpiLit = ['FL', 'FR'].some((k) => { const f = sim.fpi.get(`${site}-${k}`); return !!f && (f.phase || f.earth); });
  const polled = sim.readings.filter((r) => r.site === site);
  const lastPoll = polled.length ? polled[polled.length - 1]! : null;
  const circuits: [string, typeof L, number, number, number, number][] = [
    // label key, switch, DO IOA, DP IOA, lock IOA, earth IOA
    ['rtu_c1', L, 1, 11000, 1000, 1001],
    ['rtu_c2', T, 5, 11001, 1002, 1003],
    ['rtu_c3', R, 9, 11002, 1004, 1005],
  ];
  const pts: RtuPoint[] = [];
  for (const [k, , doIoa] of circuits) pts.push({ kind: 'DO', ioa: doIoa, key: 'rtu_cmd', params: { c: k }, value: st.remote ? 'rtu_cmdReady' : 'rtu_cmdNone', alarm: false });
  for (const [k, x, , dp, lk, ea] of circuits) {
    pts.push({ kind: 'DP', ioa: dp, key: 'rtu_pos', params: { c: k }, value: x.closed ? 'rtu_closed' : 'rtu_open', alarm: false });
    pts.push({ kind: 'DI', ioa: lk, key: 'rtu_lock', params: { c: k }, value: sim.secured.has(x.id) ? 'rtu_locked' : 'rtu_unlocked', alarm: sim.secured.has(x.id) });
    pts.push({ kind: 'DI', ioa: ea, key: 'rtu_earth', params: { c: k }, value: x.earthed ? 'rtu_on' : 'rtu_off', alarm: x.earthed });
  }
  pts.push({ kind: 'DI', ioa: 11004, key: 'rtu_lr', value: crewHere ? 'rtu_local' : 'rtu_remote', alarm: crewHere, note: 'rtu_noteLR' });
  pts.push({ kind: 'DI', ioa: 1008, key: 'rtu_batt', value: 'rtu_ok', alarm: false, note: 'rtu_noteBatt' });
  pts.push({ kind: 'DI', ioa: 1009, key: 'rtu_gas', value: 'rtu_ok', alarm: false });
  pts.push({ kind: 'DI', ioa: 1010, key: 'rtu_ac', value: live ? 'rtu_ok' : 'rtu_fail', alarm: !live, note: 'rtu_noteAC' });
  pts.push({ kind: 'DI', ioa: 1011, key: 'rtu_door', value: crewHere ? 'rtu_openDoor' : 'rtu_closedDoor', alarm: crewHere, note: 'rtu_noteDoor' });
  pts.push({ kind: 'DI', ioa: 1012, key: 'rtu_dc', value: 'rtu_ok', alarm: false });
  pts.push({ kind: 'DI', ioa: 1013, key: 'rtu_motor', value: 'rtu_ok', alarm: false });
  pts.push({ kind: 'DI', ioa: 1277, key: 'rtu_diag', value: st.commsOk ? 'rtu_ok' : 'rtu_fail', alarm: !st.commsOk, note: 'rtu_noteDiag' });
  pts.push({ kind: 'DI', ioa: 1278, key: 'rtu_efi', value: lastPoll ? (fpiLit ? 'rtu_on' : 'rtu_off') : 'rtu_unknown', alarm: !!lastPoll && fpiLit, note: 'rtu_noteEfi' });
  pts.push({ kind: 'DI', ioa: 1279, key: 'rtu_prot', value: 'rtu_ok', alarm: false });
  pts.push({ kind: 'DI', ioa: 1280, key: 'rtu_tripE', value: 'rtu_off', alarm: false });
  pts.push({ kind: 'DI', ioa: 1281, key: 'rtu_tripP', value: 'rtu_off', alarm: false });
  // analog inputs (R15-03 §5.1.2: phase voltages and currents; IOAs not published for these) [A]
  const vpu = sim.pf?.vPu.get(`${site}B`) ?? 0;
  pts.push({ kind: 'AI', ioa: null, key: 'rtu_v', value: live ? `${(vpu * 13.8).toFixed(2)} kV` : '0.00 kV', alarm: !live });
  for (const [k, cab] of [['rtu_c1', 'L'], ['rtu_c3', 'R']] as const) {
    const sw0 = cab === 'L' ? L : R;
    const ring = s.scenario.rings.find((r) => r.rmus.includes(site))!;
    const idx = ring.rmus.indexOf(site) + (cab === 'L' ? 0 : 1);
    const a = sw0.closed ? sim.pf?.cableA.get(ring.cables[idx]!) ?? 0 : 0;
    pts.push({ kind: 'AI', ioa: null, key: 'rtu_i', params: { c: k }, value: `${Math.round(a)} A`, alarm: false });
  }
  void T;
  return pts;
}

/** Standing alarms across the whole network (what the alarm banner shows), newest-relevant first. */
export function standingAlarms(s: GameSession): { site: string; key: string; params?: Record<string, string | number>; severity: 1 | 2 | 3 }[] {
  const sim = s.sim, out: { site: string; key: string; params?: Record<string, string | number>; severity: 1 | 2 | 3 }[] = [];
  for (const r of s.scenario.rings) {
    for (const cbId of [r.ringSwitches[0]!, r.ringSwitches[r.ringSwitches.length - 1]!]) {
      const cb = sim.net.switches.find((x) => x.id === cbId)!;
      if (!cb.closed && sim.relayRecords.some((q) => q.cb === cbId)) out.push({ site: cb.site, key: 'al_trip', params: { cb: cbId }, severity: 1 });
    }
  }
  for (const st of s.scenario.sites) {
    if (st.kind !== 'rmu' || !st.remote) continue;
    if (!st.commsOk) { out.push({ site: st.id, key: 'al_comms', severity: 2 }); continue; }
    if (!sim.isEnergised(`${st.id}B`)) out.push({ site: st.id, key: 'al_ac', severity: 2 });
    const polled = sim.readings.some((r) => r.site === st.id);
    const lit = ['FL', 'FR'].some((k) => { const f = sim.fpi.get(`${st.id}-${k}`); return !!f && (f.phase || f.earth); });
    if (polled && lit) out.push({ site: st.id, key: 'al_efi', severity: 2 });
    if (sim.crews.some((c) => c.site === st.id)) out.push({ site: st.id, key: 'al_door', severity: 3 });
    for (const side of ['L', 'R']) { const x = sim.net.switches.find((y) => y.id === `${st.id}-${side}`)!; if (x.earthed) out.push({ site: st.id, key: 'al_earth', params: { sw: x.id }, severity: 3 }); }
  }
  return out;
}
