// The catalogue of optional activities (accounts L2): every id, word, recording and stroke it names is there, and nothing
// is offered before the story and the player's words allow it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newSave } from '../../src/game/progress';
import { CATALOGUE, CHECK, missionOf, problems, type Known, type Mission, type Player } from '../../src/missions/catalogue';
import { chosenIn, doneOn, markDone, writeChosen } from '../../src/missions/prefs';

interface Word { id: string; hanzi: string }
const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const words = new Map<string, string>();
for (const f of readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk')).sort()) for (const w of read<Word[]>(`assets/data/chinese/${f}`)) if (!words.has(w.hanzi)) words.set(w.hanzi, w.id);
const lines = new Set(readdirSync('data/stages').filter(f => f.endsWith('_lines.json')).flatMap(f => Object.keys(read<object>(`data/stages/${f}`))));
const known: Known = {
  word: w => words.has(w),
  voice: name => { const file = lines.has(name) ? name : words.get(name); return !!file && existsSync(`assets/audio/voice/${file}.mp3`); },
  strokes: c => existsSync(`node_modules/hanzi-writer-data/${c}.json`),
};
const player = (change: Partial<Player> = {}): Player => ({ met: new Set(['水', '茶', '包子']), story: { tutorial: true, picnic: 'closed' }, can: { audio: true, writing: true }, ...change });
const offered = (p: Player): string[] => CATALOGUE.filter(m => m.eligible(p)).map(m => m.id);

describe('the catalogue', () => {
  it('names only things the game holds, and returns safely', () => expect(problems(CATALOGUE, known)).toEqual([]));

  it('finds what is wrong with a bad entry', () => {
    const bad: Mission = { ...CATALOGUE[0], words: ['龘'], voices: ['nothing'], strokes: ['x'], after: ['village.water.listen'], fallback: null, title: { vi: '', en: 'x' } };
    expect(problems([bad], known)).toEqual(expect.arrayContaining([
      'village.water.listen: a title is missing', 'village.water.listen: no word 龘', 'village.water.listen: no recording of nothing',
      'village.water.listen: no stroke data for x', 'village.water.listen: its prerequisites or fallbacks go round in a circle',
    ]));
  });

  it('keeps the short check to two prompts a skill, on words the village teaches', () => {
    for (const skill of ['listen', 'read', 'write'] as const) expect(CHECK.filter(c => c.skill === skill)).toHaveLength(2);
    for (const c of CHECK) expect(words.has(c.word)).toBe(true);
    for (const c of CHECK.filter(c => c.skill === 'listen')) expect(known.voice(c.word)).toBe(true);
    for (const c of CHECK.filter(c => c.skill === 'write')) for (const ch of c.word) expect(known.strokes(ch)).toBe(true);
  });

  it('offers only what the player’s words, story and device allow, and never the picnic early', () => {
    expect(offered(player())).toEqual(['village.water.listen', 'village.water.write', 'village.signs.read', 'village.listen.recall', 'village.read.recall']);
    expect(offered(player({ met: new Set() }))).toEqual([]);
    expect(offered(player({ met: new Set(['水']) }))).toEqual(['village.water.listen', 'village.water.write', 'village.listen.recall']);
    expect(offered(player({ can: { audio: false, writing: true } }))).not.toContain('village.water.listen');
    expect(offered(player({ can: { audio: true, writing: false } }))).not.toContain('village.water.write');
    expect(offered(player({ story: { tutorial: false, picnic: 'closed' } }))).toEqual([]);
    expect(offered(player({ story: { tutorial: true, picnic: 'open' } }))).toContain('picnic.adaptive');
    expect(offered(player({ story: { tutorial: true, picnic: 'done' } }))).not.toContain('picnic.adaptive');
    expect(missionOf('nothing')).toBeUndefined();
  });
});

describe('what the player chose', () => {
  it('is nothing until chosen, then kept among the save’s flags', () => {
    const save = newSave();
    expect(chosenIn(save)).toBeNull();
    writeChosen(save, { goal: 'travel', minutes: 5 });
    expect(chosenIn(save)).toEqual({ goal: 'travel', minutes: 5 });
    writeChosen(save, { goal: null, minutes: 45 });
    expect(chosenIn(save)).toEqual({ goal: null, minutes: 45 });
    save.at.path_minutes = 'many';
    expect(chosenIn(save)!.minutes).toBe(10);
  });

  it('remembers what was finished today only', () => {
    const save = newSave();
    markDone(save, 100, 'village.water.write'); markDone(save, 100, 'village.water.write'); markDone(save, 100, 'village.signs.read');
    expect(doneOn(save, 100)).toEqual(['village.water.write', 'village.signs.read']);
    expect(doneOn(save, 101)).toEqual([]);
  });
});
