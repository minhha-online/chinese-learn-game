import { describe, expect, it } from 'vitest';
import { countLand } from '../../src/game/land';
import { newSave, right, type Rules } from '../../src/game/progress';

const RULES: Rules = { reviewDays: [1, 2, 4], helpEvery: 3, learnKinds: 3 };
const IDS = Array.from({ length: 198 }, (_, i) => `hsk2_${String(i + 1).padStart(4, '0')}`);
const learn = (save: ReturnType<typeof newSave>, id: string, day = 5): void => { for (const k of ['T5', 'T10', 'T12'] as const) right(save, id, k, day, RULES); };

describe('the words of a land', () => {
  it('count 198 of 198 only when every one is learned', () => {
    const save = newSave(); IDS.forEach(id => learn(save, id));
    expect(countLand(save, IDS, RULES)).toEqual({ total: 198, done: 198, missing: [] });
  });
  it('count 197 with one missing, and name it', () => {
    const save = newSave(); IDS.filter(id => id !== 'hsk2_0112').forEach(id => learn(save, id));
    expect(countLand(save, IDS, RULES)).toEqual({ total: 198, done: 197, missing: ['hsk2_0112'] });
    for (const k of ['T5', 'T9', 'T10'] as const) right(save, 'hsk2_0112', k, 5, RULES);
    expect(countLand(save, IDS, RULES).missing, 'nothing from memory yet').toEqual(['hsk2_0112']);
    right(save, 'hsk2_0112', 'T12', 5, RULES); expect(countLand(save, IDS, RULES).done).toBe(198);
  });
  it('ask for the longest unseen first, and for words never met last', () => {
    const save = newSave(); right(save, 'hsk2_0003', 'T5', 9, RULES); right(save, 'hsk2_0002', 'T5', 4, RULES);
    expect(countLand(save, IDS.slice(0, 4), RULES).missing).toEqual(['hsk2_0002', 'hsk2_0003', 'hsk2_0001', 'hsk2_0004']);
  });
});
