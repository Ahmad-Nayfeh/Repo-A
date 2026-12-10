/**
 * Which lab, and which of its screens, explains each «لماذا؟» kind (D-081). Its own module, read only by the results
 * screen's lazy chunk and the tests, so the entry chunk stays inside its budget.
 */
import { encodeWhy, type WhyGameKind, type WhyShiftKind, type WhyReplayPayload } from './payload';

export const WHY_TARGET: Record<WhyGameKind | WhyShiftKind, { lab: 'idmt' | 'cable' | 'sc' | 'rel'; screen?: number }> = {
  trip: { lab: 'idmt' }, tripAgain: { lab: 'idmt' },
  overload: { lab: 'cable', screen: 1 },
  'earth-fault': { lab: 'sc', screen: 2 },
  restoration: { lab: 'rel', screen: 1 },
};

/** The lab address for a payload: `#/lab/<id>?s=<screen>&p=<payload>`. */
export function whyHref(p: WhyReplayPayload): string {
  const to = WHY_TARGET[p.kind];
  return `#/lab/${to.lab}?${to.screen ? `s=${to.screen}&` : ''}p=${encodeWhy(p)}`;
}
