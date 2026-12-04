import type { Network } from '../../engine/model';
import { CABLE_3x300AL, SOURCE, SYSTEM, TRAFOS } from '../../data/params';

/**
 * «شبكتك» for the labs: the game's grid-station source (params.ts) and one 3×300 Al cable of `km` to an RMU, with a
 * Dyn11 transformer of `kva` behind it. `skMVA` and `earthing` vary only in the labs' explore controls.
 */
const KV = SYSTEM.mvKV.value;
export function radial(km: number, opts: { kva?: 500 | 1000 | 1500; skMVA?: number; earthing?: 'ner' | 'solid'; restC0?: boolean } = {}): Network {
  const nerOhm = (KV * 1000) / Math.sqrt(3) / SOURCE.nerCurrentA.value;
  const earthing = opts.earthing === 'solid' ? { kind: 'solid' as const } : { kind: 'resistance' as const, rOhm: nerOhm };
  const len = Math.max(km, 1e-6); // a 0 km fault sits at the busbar; keep the cable as a vanishing element
  return {
    buses: [{ id: 'GS', kind: 'source', vnKV: KV }, { id: 'RMU', kind: 'rmu', vnKV: KV }, { id: 'LV', kind: 'lv', vnKV: 0.4 }],
    sources: [{ id: 'S', bus: 'GS', vSetPu: 1, skMVA: opts.skMVA ?? SOURCE.skMVA.value, rx: SOURCE.rx.value, earthing, z0OverZ1: SOURCE.z0OverZ1.value, ...(opts.restC0 === false ? {} : { restC0nF: SOURCE.restC0nF.value }) }],
    cableTypes: [CABLE_3x300AL], cables: [{ id: 'C', from: 'GS', to: 'RMU', type: CABLE_3x300AL.id, lengthKm: len }],
    switches: [], transformerTypes: TRAFOS, transformers: [{ id: 'T', hv: 'RMU', lv: 'LV', type: `T${opts.kva ?? 1500}`, vector: 'Dyn11' }],
    loads: [], fpis: [], relays: [], fMainsHz: SYSTEM.fHz.value,
  } as Network;
}
