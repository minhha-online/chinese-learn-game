import { describe, expect, it } from 'vitest';
import { newSave, readSave } from '../../../../src/game/progress';
import { companionHidden, companionNow, hideCompanion, metBefore, remember, saidBefore } from '../../../../src/upgrades/integration/x03/memory';

describe('X03 companion and greetings memory', () => {
  it('earns forms and never takes one back', () => {
    const save = newSave();
    expect(companionNow(save, false, 0)).toEqual({ form: 'asleep', fresh: null, changed: false });
    expect(companionNow(save, true, 0)).toEqual({ form: 'seed', fresh: 'seed', changed: true });
    expect(companionNow(save, true, 100)).toMatchObject({ form: 'companion', fresh: 'companion', changed: true });
    expect(companionNow(save, true, 3)).toEqual({ form: 'companion', fresh: null, changed: false });
  });

  it('keeps what was met and said, twelve lines at most, through a save that is written and read', () => {
    const save = newSave();
    expect(metBefore(save, 'villager')).toBe(false);
    for (let i = 0; i < 15; i++) remember(save, { key: `villager.k${i}`, speaker: 'villager' });
    hideCompanion(save, true);
    const again = readSave(JSON.stringify(save))!;
    expect(metBefore(again, 'villager')).toBe(true);
    expect(saidBefore(again)).toHaveLength(12);
    expect(saidBefore(again)[0]).toBe('villager.k14');
    expect(companionHidden(again)).toBe(true);
    hideCompanion(again, false);
    expect(companionHidden(again)).toBe(false);
  });
});
