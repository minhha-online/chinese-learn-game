import { describe, expect, it } from 'vitest';
import { CATALOGUE, missionOf } from '../../../../src/missions/catalogue';
import { dayLines, noteFor } from '../../../../src/upgrades/integration/x04/story';
import type { Item, Route } from '../../../../src/learning/recommend';

const item = (mission: Item['mission'], status: Item['status']): Item => ({ mission, variant: 'base', reason: { code: 'due' }, minutes: 2, status });
const route = (items: Item[]): Route => ({ v: 1, day: 1, algorithm: 'a', catalogue: '1', basis: '', items });
const title = (id: string) => missionOf(id)?.title;

describe('X04a story notes', () => {
  it('has a note for every optional mission, in both languages, with no Chinese to give an answer away', () => {
    for (const m of CATALOGUE.filter(m => m.tag !== 'story')) {
      const n = noteFor(m.id)!;
      expect(n.vi && n.en, m.id).toBeTruthy();
      expect(n.vi + n.en).not.toMatch(/\p{Script=Han}/u);
    }
    expect(noteFor('picnic.adaptive')).toBeNull();
  });
  it('tells back what was done and left, and nothing else', () => {
    const r = route([item('village.signs.read', 'done'), item('village.water.write', 'skipped'), item('village.water.listen', 'todo')]);
    expect(dayLines(r, title, 'en')).toEqual(['Practised: Read the village signs', 'Left for later: Write “water” into the well']);
    expect(dayLines(route([item('village.water.listen', 'todo')]), title, 'vi')).toEqual([]);
    expect(dayLines(route([]), title, 'vi')).toEqual([]);
    expect(r.items).toHaveLength(3);
  });
});
