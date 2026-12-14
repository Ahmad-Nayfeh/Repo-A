import { describe, it, expect } from 'vitest';
import { leverFor, runSeq, RMU_SEQ, SUB_SEQ, type Sequence } from '../../src/rmu/sequence';
import { getFn, singleNet, REFUSAL_KIND } from '../../src/engine/switchgear';
import { UI, REFUSAL } from '../../src/rmu/strings';
import { SUB_UI } from '../../src/rmu/subStrings';

/**
 * D-096 B2: the animated switching sequences. The engine decides every step: the shipped data must get exactly the
 * answer each step expects, the wrong steps must be refused by an interlock, and the safety wording must match the
 * field procedures and the interlocking lab (proving dead is a procedure, never replaced by an interlock).
 */
const ALL: Sequence[] = [RMU_SEQ, SUB_SEQ];

describe('switching sequences', () => {
  for (const seq of ALL) {
    it(`${seq.id}: every step answers as written, from a fresh unit`, () => {
      for (let i = 0; i < seq.steps.length; i++) {
        const r = runSeq(seq, i);
        expect(r.asExpected, `${seq.id} step ${i} ${seq.steps[i]!.id}`).toBe(true);
        expect(r.i).toBe(i);
        const s = seq.steps[i]!;
        if (!s.op) expect(r.last).toBeNull();
        else if (s.expect === 'ok') expect(r.last).toEqual({ ok: true });
        else { expect(r.last?.ok).toBe(false); if (r.last && !r.last.ok) { expect(r.last.code).toBe(s.expect); expect(r.last.kind).toBe('interlock'); } }
      }
    });
    it(`${seq.id}: close → open → earth in order, at least two wrong steps refused by the interlock, cover opens only once earthed`, () => {
      const sw = seq.steps.map((_, i) => getFn(runSeq(seq, i).net, seq.port)!.sw);
      expect(sw[0]).toBe('closed');
      const firstOpen = sw.indexOf('open'), firstEarth = sw.indexOf('earthed');
      expect(firstOpen).toBeGreaterThan(0);
      expect(firstEarth).toBeGreaterThan(firstOpen);
      expect(sw[sw.length - 1]).toBe('earthed');
      const wrong = seq.steps.filter((s) => s.op && s.expect !== 'ok');
      expect(wrong.length).toBeGreaterThanOrEqual(2);
      for (const s of wrong) expect(REFUSAL_KIND[s.expect as keyof typeof REFUSAL_KIND]).toBe('interlock');
      // the cover is refused before the earth and opens after it
      const coverWrong = seq.steps.findIndex((s) => s.op?.op === 'cover' && s.expect === 'cover-needs-earth');
      const coverOk = seq.steps.findIndex((s) => s.op?.op === 'cover' && s.expect === 'ok');
      expect(coverWrong).toBeGreaterThan(-1);
      expect(coverWrong).toBeLessThan(firstEarth);
      expect(coverOk).toBeGreaterThan(firstEarth);
      expect(getFn(runSeq(seq, coverOk).net, seq.port)!.cover).toBe('open');
    });
    it(`${seq.id}: a proving-dead step before the earth says it is a procedure no interlock replaces, with a tested detector`, () => {
      const prove = seq.steps.findIndex((s) => s.id === 'prove'), earth = seq.steps.findIndex((s) => s.id === 'earth');
      expect(prove).toBeGreaterThan(-1);
      expect(prove).toBeLessThan(earth);
      const c = seq.steps[prove]!.caption;
      expect(c.ar).toContain('إجراء'); expect(c.ar).toContain('مُختبَر'); expect(c.ar).toContain('لا يرى');
      expect(c.en).toMatch(/procedure, and no interlock replaces it/); expect(c.en).toMatch(/tested .*detector/);
    });
    it(`${seq.id}: rule 2 as in the field procedure: the opened switch is padlocked before proving dead and earthing, and the earth after earthing (review 3d-r1 I-3)`, () => {
      const at = (id: string) => seq.steps.findIndex((s) => s.id === id);
      expect(at('lock')).toBeGreaterThan(at('open'));
      expect(at('lock')).toBeLessThan(at('prove'));
      expect(at('lock-earth')).toBeGreaterThan(at('earth'));
      const f = getFn(runSeq(seq, at('prove')).net, seq.port)!;
      expect(f.lock.main).toBe(true);
      expect(getFn(runSeq(seq, seq.steps.length - 1).net, seq.port)!.lock.earth).toBe(true);
      expect(seq.steps[at('lock')]!.caption.ar).toContain('القاعدة 2');
    });
    it(`${seq.id}: both languages, and refused steps reuse the gallery's refusal wording`, () => {
      for (const s of seq.steps) { expect(s.caption.ar, s.id).toMatch(/[؀-ۿ]/); expect(s.caption.en.length, s.id).toBeGreaterThan(20); }
      expect(UI.refusedInterlock.ar).toBe('القفل الميكانيكي يمنع ذلك');
      for (const s of seq.steps) if (s.op && s.expect !== 'ok') expect(REFUSAL[s.expect as keyof typeof REFUSAL].ar.length).toBeGreaterThan(20);
    });
    it(`${seq.id}: Back recomputes the same states (the sequence has no hidden memory)`, () => {
      for (let i = 0; i < seq.steps.length; i++) expect(runSeq(seq, i)).toEqual(runSeq(seq, i));
      expect(runSeq(seq, -3).i).toBe(0);
      expect(runSeq(seq, 99).i).toBe(seq.steps.length - 1);
    });
  }
  it('the RMU ring sequence works with either tee-off chosen in the gallery', () => {
    for (let i = 0; i < RMU_SEQ.steps.length; i++) expect(runSeq(RMU_SEQ, i, 'cb').asExpected).toBe(true);
  });
  it('the lever goes into the socket the move needs: main for closed ↔ open, earthing for open ↔ earthed', () => {
    const net = singleNet('fuse');
    expect(leverFor(net, { op: 'set', port: 'A.r2', to: 'open' })).toEqual({ port: 'A.r2', shaft: 'main' });
    const open = runSeq(RMU_SEQ, RMU_SEQ.steps.findIndex((s) => s.id === 'open')).net;
    expect(leverFor(open, { op: 'set', port: 'A.r2', to: 'earthed' })).toEqual({ port: 'A.r2', shaft: 'earth' });
    expect(leverFor(net, { op: 'cover', port: 'A.r2', to: 'open' })).toBeNull();
    expect(leverFor(net, null)).toBeNull();
  });
  it('a refused earth is shown at the shuttered earthing socket, a refused close at the shuttered main socket', () => {
    const we = runSeq(RMU_SEQ, RMU_SEQ.steps.findIndex((s) => s.id === 'wrong-earth')).last!;
    expect(we.ok).toBe(false); if (!we.ok) expect(we.shaft).toBe('earth');
    const wc = runSeq(RMU_SEQ, RMU_SEQ.steps.findIndex((s) => s.id === 'wrong-close')).last!;
    expect(wc.ok).toBe(false); if (!wc.ok) expect(wc.shaft).toBe('main');
  });
  it('the substation doors open as a teaching view, worded as the page\'s safety note', () => {
    const d = SUB_SEQ.steps.find((s) => s.doors)!;
    expect(d.caption.ar).toContain('منظرًا تعليميًا');
    expect(SUB_UI.safety.ar).toContain('منظر تعليمي');
    expect(d.caption.ar).toContain('شخص مخوَّل');
    expect(runSeq(SUB_SEQ, 0).doors).toBe(false);
    expect(runSeq(SUB_SEQ, SUB_SEQ.steps.indexOf(d)).doors).toBe(true);
  });
});
