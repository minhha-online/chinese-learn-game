import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import PLAYERS from '../../data/stages/picnic_players.json';
import { wordsForGate } from '../../src/game/gate';
import { comeBack, newSave, readSave, right, taught } from '../../src/game/progress';
import { fitFor, noteTry, supportFor, type SkillRules } from '../../src/game/skill';
import { DAY, RULES, ids, saveWith } from './fixtures';

const R: SkillRules = { window: config.skill_window.value, few: config.skill_few.value, sure: config.skill_sure.value, weak: config.skill_weak.value, strong: config.skill_strong.value };

describe('what the tries of a skill say', () => {
  it('knows nothing from too few tries, however they went', () => {
    for (const t of ['', '0', '1'.repeat(R.few - 1), '0'.repeat(R.few - 1)]) expect(supportFor(t, R)).toBe('unknown');
  });
  it('gives more support to who often misses, and less only after enough tries', () => {
    expect(supportFor('0'.repeat(R.few), R)).toBe('more');
    expect(supportFor('1'.repeat(R.sure - 1), R)).toBe('usual');
    expect(supportFor('1'.repeat(R.sure), R)).toBe('less');
    expect(supportFor('1110111', R)).toBe('usual');
  });
  it('listening misses stay when reading goes well', () => {
    const s = newSave();
    for (let i = 0; i < R.few; i++) noteTry(s, 'listen', false, R);
    for (let i = 0; i < 20; i++) noteTry(s, 'read', true, R);
    expect(supportFor(s.skills.listen, R)).toBe('more');
    expect(supportFor(s.skills.read, R)).toBe('less');
  });
  it('forgets old tries, so nobody keeps an old label', () => {
    const s = newSave();
    for (let i = 0; i < R.window; i++) noteTry(s, 'write', false, R);
    for (let i = 0; i < R.window; i++) noteTry(s, 'write', true, R);
    expect(s.skills.write).toBe('1'.repeat(R.window));
  });
});

describe('the picnic each player gets', () => {
  const of = (k: keyof typeof PLAYERS) => fitFor(PLAYERS[k].skills, false, R);
  it('the four sample players', () => {
    expect(of('beginner')).toMatchObject({ first: 'short', early: false, bare: false, ink: 'half', extra: false });
    expect(of('reader')).toMatchObject({ first: 'short', early: true, bare: true, ink: 'half', extra: false });
    expect(of('nopen')).toMatchObject({ first: 'contrast', early: false, bare: true, ink: 'whole', extra: true });
    expect(of('strong')).toMatchObject({ first: 'contrast', early: false, bare: true, ink: 'once', extra: false });
    expect(fitFor(PLAYERS.strong.skills, true, R).ink).toBe('word');
  });
  it('a slip makes the next request one step easier, a clean one brings the contrast', () => {
    expect(['ok', 'slip', 'asked', ''].map(e => of('beginner').later(e as never))).toEqual(['contrast', 'short', 'short', 'short']);
    expect(['ok', 'slip', 'asked', ''].map(e => of('strong').later(e as never))).toEqual(['order', 'contrast', 'contrast', 'order']);
    expect(['ok', 'slip', 'asked', ''].map(e => of('reader').later(e as never))).toEqual(['short', 'short', 'short', 'short']);
  });
});

describe('the save', () => {
  it('an old save loads whole, with nothing known yet; new fields come back; broken ones are dropped', () => {
    const old = JSON.parse(JSON.stringify(saveWith(ids(3)))) as Record<string, unknown>; delete old.skills;
    const s = readSave(JSON.stringify(old));
    expect(Object.keys(s.words)).toEqual(ids(3));
    expect(s.skills).toEqual({ listen: '', read: '', write: '' });
    noteTry(s, 'listen', false, R); noteTry(s, 'read', true, R);
    expect(readSave(JSON.stringify(s)).skills).toEqual({ listen: '0', read: '1', write: '' });
    expect(readSave(JSON.stringify({ ...s, skills: { listen: 'x1', read: 7, write: '10' } })).skills).toEqual({ listen: '', read: '', write: '10' });
  });
  it('a word met today is due tomorrow, and after a right answer then the day after', () => {
    const s = newSave(), id = ids(1)[0];
    comeBack(s, id, DAY, RULES);
    expect(s.words[id].due).toBe(DAY + 1);
    right(s, id, 'T9', DAY, RULES);
    expect(s.words[id].due).toBe(DAY + 1);
    right(s, id, 'T5', DAY + 1, RULES);
    expect(s.words[id].due).toBe(DAY + 2);
  });
  // 4 words; the longest chapter there is; and as many as the gate has places.
  it.each([4, 8, 10])('the gate asks all of %i new words the next day, however long the queue of old ones is', n => {
    const all = ids(133 + n), fresh = all.slice(-n), s = saveWith(all.slice(0, 133), DAY - 30);
    for (const id of all.slice(0, 40)) s.words[id].due = DAY - 5;
    for (const id of fresh) { comeBack(s, id, DAY, RULES); right(s, id, 'T9', DAY, RULES); }
    expect(fresh.every(id => taught(s.words[id]))).toBe(true);
    const asked = wordsForGate(s, DAY + 1, () => true, config.gate_size.value, config.gate_new.value);
    expect(asked).toEqual(expect.arrayContaining(fresh));
    expect(asked).toHaveLength(config.gate_size.value);
    expect(new Set(asked).size).toBe(asked.length);
  });
});
