import { describe, it, expect } from 'vitest';
import { mergeKeys, mergeValue } from '../../src/career/merge';

describe('progress merge on import (D-039)', () => {
  it('best CML and grading score: lower wins', () => {
    expect(mergeValue('gs.best.hard', '1200', '900')).toBe('900');
    expect(mergeValue('gs.best.hard', '900', '1200')).toBe('900');
    expect(mergeValue('gs.grading.77', '0.82', '1.1')).toBe('0.82');
  });
  it('lesson stars: higher wins (never lowered)', () => {
    expect(mergeValue('gs.training.1', '3', '2')).toBe('3');
    expect(mergeValue('gs.training.1', '1', '3')).toBe('3');
  });
  it('daily: the local finished result is kept', () => {
    expect(mergeValue('gs.daily.2026-12-04', '{"cml":5}', '{"cml":3}')).toBe('{"cml":5}');
  });
  it('tutorial done stays done', () => {
    expect(mergeValue('gs.tutorial', '1', undefined)).toBe('1');
    expect(mergeValue('gs.tutorial', '1', '0')).toBe('1');
  });
  it('career: union of jobs and cards, max XP, closed incidents not reopened', () => {
    const a = JSON.stringify({ xp: 50, codex: ['loop'], done: ['lesson1', 'sld:c1'], incidents: ['x'] });
    const b = JSON.stringify({ xp: 30, codex: ['vpis'], done: ['lesson1', 'grading'], incidents: ['sld:c1', 'y'] });
    const m = JSON.parse(mergeValue('gs.career', a, b)!);
    expect(m.xp).toBe(50);
    expect(m.codex.sort()).toEqual(['loop', 'vpis']);
    expect(m.done.sort()).toEqual(['grading', 'lesson1', 'sld:c1']);
    expect(m.incidents).toEqual(['y']);
  });
  it('lab and skill records: newest updatedAt wins', () => {
    const old = JSON.stringify({ updatedAt: 100, step: 3 }), nu = JSON.stringify({ updatedAt: 200, step: 1 });
    expect(mergeValue('gs.lab.idmt', old, nu)).toBe(nu);
    expect(mergeValue('gs.lab.idmt', nu, old)).toBe(nu);
    expect(mergeValue('gs.skills.idmt.read', nu, old)).toBe(nu);
  });
  it('settings: imported value; keys only on this device are kept', () => {
    const m = mergeKeys({ 'gs.lang': 'ar', 'gs.lab.sc': '{"updatedAt":5}' }, { 'gs.lang': 'en' });
    expect(m).toEqual({ 'gs.lang': 'en', 'gs.lab.sc': '{"updatedAt":5}' });
  });
  it('a TY1 import onto a profile with lab progress keeps the lab progress', () => {
    const local = { 'gs.career': JSON.stringify({ xp: 80, codex: [], done: ['lab:idmt'], incidents: [] }), 'gs.lab.idmt': '{"updatedAt":9}' };
    const old = { 'gs.career': JSON.stringify({ xp: 40, codex: ['loop'], done: ['lesson1'], incidents: [] }), 'gs.training.0': '3' };
    const m = mergeKeys(local, old);
    expect(m['gs.lab.idmt']).toBe('{"updatedAt":9}');
    expect(JSON.parse(m['gs.career']!).done.sort()).toEqual(['lab:idmt', 'lesson1']);
    expect(m['gs.training.0']).toBe('3');
  });
  it('idempotent: merging the same code twice changes nothing', () => {
    const a = { 'gs.best.easy': '500', 'gs.training.0': '2', 'gs.career': JSON.stringify({ xp: 10, codex: ['a'], done: ['x'], incidents: [] }) };
    const b = { 'gs.best.easy': '400', 'gs.training.0': '3', 'gs.career': JSON.stringify({ xp: 20, codex: ['b'], done: ['y'], incidents: [] }), 'gs.lang': 'en' };
    const once = mergeKeys(a, b);
    expect(mergeKeys(once, b)).toEqual(once);
  });
  it('corrupt career JSON on one side keeps the other', () => {
    expect(mergeValue('gs.career', '{bad', '{"xp":1}')).toBe('{"xp":1}');
    expect(mergeValue('gs.career', '{"xp":1}', '{bad')).toBe('{"xp":1}');
  });
});
