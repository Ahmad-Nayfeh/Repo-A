/**
 * The seeded «تحقّق» generators the review and the skip tests draw from (D-067): one line per generator, with the lab
 * and the skill it gives evidence for. Static data only (no lab code), so the inbox can count due items without loading
 * a lab. The generators themselves are loaded on demand by src/review/items.ts; tests/unit/review.test.ts checks that
 * every generator really reports this skill. A lab adds its lines when it gains a seeded item.
 */
export interface Gen { id: string; lab: string; skill: string }

export const GENS: readonly Gen[] = [
  { id: 'idmt.q1', lab: 'idmt', skill: 'idmt.time' },
  { id: 'idmt.q2', lab: 'idmt', skill: 'idmt.cti' },
  { id: 'sc.q1', lab: 'sc', skill: 'sc.ik3' },
  { id: 'sc.q3', lab: 'sc', skill: 'sc.lv' },
  { id: '3ph.q1', lab: '3ph', skill: '3ph.neutral' },
  { id: '3ph.q3', lab: '3ph', skill: '3ph.yd' },
  { id: 'power.q1', lab: 'power', skill: 'power.pfc' },
  { id: 'power.q3', lab: 'power', skill: 'power.ac' },
  { id: 'tx.q1', lab: 'tx', skill: 'tx.ratio' },
  { id: 'tx.q2', lab: 'tx', skill: 'tx.reg' },
  { id: 'tx.q3', lab: 'tx', skill: 'tx.eff' },
  { id: 'rel.q1', lab: 'rel', skill: 'rel.idx' },
  { id: 'rel.q3', lab: 'rel', skill: 'rel.idx' },
  { id: 'load.q1', lab: 'load', skill: 'load.hs' },
  { id: 'load.q2', lab: 'load', skill: 'load.age' },
  { id: 'load.q3', lab: 'load', skill: 'load.age' },
  { id: 'load.q4', lab: 'load', skill: 'load.ev' },
  { id: 'cable.q1', lab: 'cable', skill: 'cable.amp' },
  { id: 'cable.q2', lab: 'cable', skill: 'cable.vd' },
  { id: 'cable.q3', lab: 'cable', skill: 'cable.sc' },
  { id: 'pv.q1', lab: 'pv', skill: 'pv.rise' },
  { id: 'pv.q2', lab: 'pv', skill: 'pv.host' },
  { id: 'pv.q4', lab: 'pv', skill: 'pv.q' },
  { id: 'earth.q1', lab: 'earth', skill: 'earth.epr' },
  { id: 'earth.q2', lab: 'earth', skill: 'earth.profile' },
  { id: 'earth.q3', lab: 'earth', skill: 'earth.rod' },
  { id: 'tprot.q1', lab: 'tprot', skill: 'tprot.fuse' },
  { id: 'tprot.q2', lab: 'tprot', skill: 'tprot.relay' },
  { id: 'tprot.q3', lab: 'tprot', skill: 'tprot.ct' },
  { id: 'ilock.q1', lab: 'ilock', skill: 'ilock.block' },
  { id: 'ilock.q2', lab: 'ilock', skill: 'ilock.block' },
  { id: 'ilock.q3', lab: 'ilock', skill: 'ilock.block' },
];
