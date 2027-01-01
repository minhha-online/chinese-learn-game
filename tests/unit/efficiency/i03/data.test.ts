// I03 (docs/efficiency/i03/handoff.md): the authored talks, clue chains and rematch rosters against the modules that run
// them, and the three switches.
import { describe, expect, it } from 'vitest';
import { choose, faults, start } from '../../../../src/efficiency/e04a/talk';
import { paths, type Talk } from '../../../../src/efficiency/e04b/check';
import { act, idle } from '../../../../src/efficiency/e07a/quest';
import { rematch, type Input } from '../../../../src/efficiency/e09a/rematch';
import { CLUE_WORDS, KIND, chains, exerciseOf, questOf, rematchWords, talks } from '../../../../src/efficiency/i03/data';
import { switchedOn } from '../../../../src/efficiency/i03/flag';
import settings from '../../../../src/efficiency/i03/settings.json';
import { KINDS } from '../../../../src/game/kinds';
import type { WordRecord } from '../../../../src/game/progress';
import ROSTERS from '../../../../tools/efficiency/e09b/rosters.json';

const LISTS = import.meta.glob<{ id: string; hanzi: string }[]>('../../../../assets/data/chinese/words_hsk[1-4]_*.json', { eager: true, import: 'default' });
const byId = new Map(Object.values(LISTS).flat().map(w => [w.id, w.hanzi]));

describe('the switches', () => {
  it('are on, and the address can turn one off', () => {
    expect(settings).toEqual({ talk: true, quest: true, rematch: true });
    expect([switchedOn('talk', undefined, ''), switchedOn('talk', undefined, '?talk=off'), switchedOn('quest', undefined, '?talk=off')]).toEqual([true, false, true]);
  });
  it('are turned on one at a time by the address', () => {
    for (const name of ['talk', 'quest', 'rematch'] as const) expect([switchedOn(name, false, ''), switchedOn(name, false, `?${name}=on`)]).toEqual([false, true]);
  });
});

describe('the talks of E04B on E04A', () => {
  it.each(talks)('$id has no fault, and every path of it can be said', graph => {
    expect(faults(graph)).toEqual([]);
    for (const path of paths(graph as unknown as Talk)) {
      let s = start(graph);
      for (const id of path.ids) s = choose(graph, s, id, s.turn);
      expect(s, path.ids.join(' ')).toMatchObject({ outcome: path.end, coins: path.coins, feedback: null });
    }
  });
});

describe('the chains of E07B on E07A', () => {
  const at = { mountain: 'done', house: 'done', market: 'done' }, all = Object.keys(CLUE_WORDS);
  it('knows the words the clues ask for', () => {
    for (const [hanzi, id] of Object.entries(CLUE_WORDS)) expect(byId.get(id)).toBe(hanzi);
    for (const c of chains) for (const clue of c.clues) for (const w of clue.needsWords) expect(all).toContain(w);
  });
  it.each(chains)('$id can be walked to its end', chain => {
    const world = questOf(chain, at, all)!;
    let s = act(world, idle(), 'discover');
    for (const clue of chain.clues) {
      s = act(world, s, 'go', clue.landmark);
      if (clue.next) s = act(world, s, 'next');
    }
    expect(s).toMatchObject({ step: 'ended', outcome: 'finished' });
  });
  it('offers nothing to a beginner', () => { for (const c of chains) expect(questOf(c, {}, [])).toBeNull(); });
});

describe('the rematch', () => {
  it('asks in kinds the book can ask, each of the right skill', () => {
    for (const [exercise, kind] of Object.entries(KIND)) expect([exerciseOf(kind), KINDS[kind].skill]).toEqual([exercise, exercise === 'tone' ? 'listen' : exercise === 'write' ? 'write' : 'read']);
  });
  it.each(ROSTERS)('E09B’s $caseId gives the rounds it says', r => {
    const out = rematch({ ...r.input, seed: r.seed } as unknown as Input);
    expect(out.rounds?.length ?? 0).toBe(r.expected.rounds);
  });
  it('takes only a miss the game noted as evidence', () => {
    const record = (change: Partial<WordRecord>): WordRecord => ({ met: true, heard: 1, read: 0, used: 0, remembered: 0, kinds: [], streak: 0, misses: 0, missed_in: null, escaped: false, last: 1, due: null, step: 0, ...change });
    const out = rematchWords([{ id: 'a', record: record({ misses: 2, missed_in: 'T2' }), weakness: 1, can: ['tone'] }, { id: 'b', record: record({ misses: 3 }), weakness: 2, can: ['write'] }]);
    expect(out.skillEvidence).toEqual([{ wordId: 'a', skill: 'listen', misses: 2 }]);
    expect(out.candidates.map(c => c.kinds)).toEqual([['T2'], ['T13']]);
  });
});
