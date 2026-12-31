// The database's sums of learning are the game's (docs/accounts-and-personal-paths.md, L1): whatever order the events
// arrive in, however often they are sent, and only for the player who made them.
import { describe, expect, it } from 'vitest';
import { newSave } from '../../src/game/progress';
import type { Attempt } from '../../src/learning/events';
import { reduce } from '../../src/learning/mastery';
import { newSnapshot } from '../../src/storage/types';
import { supabaseTransport } from '../../src/sync/supabase';
import { newPlayer, type Player } from './local';

const TODAY = Math.floor(Date.now() / 86_400_000);
let n = 0;
const attempt = (o: Partial<Attempt>): Attempt => ({ eventId: crypto.randomUUID(), question: crypto.randomUUID(), type: 'first', word: 'hsk1_0193', skill: 'listen', kind: 'T2', ok: true, day: TODAY - 40, at: 1_000_000 + n++, source: 'story', content: '1', ...o });
/** A history with everything in it: more outcomes than the window, help, hints, memory days, two words, two skills. */
const history = (): Attempt[] => [
  ...Array.from({ length: 16 }, (_, i) => attempt({ ok: i % 5 !== 0, day: TODAY - 40 + i })),
  ...Array.from({ length: 6 }, (_, i) => attempt({ skill: 'write', kind: 'T13', memory: true, ok: i < 2, day: TODAY - 9 + (i % 3) })),
  ...Array.from({ length: 34 }, (_, i) => attempt({ word: 'hsk1_0017', skill: 'write', kind: 'T12', memory: true, day: TODAY - 34 + i })),
  attempt({ assisted: true }), attempt({ type: 'hint', ok: undefined, day: TODAY }), attempt({ type: 'exposure', ok: undefined }),
  attempt({ type: 'rating', rating: 3, skill: null }), attempt({ type: 'resolved' }), attempt({ day: TODAY + 400 }),
];
const send = async (p: Player, revision: number, events: unknown[]) => {
  const got = await p.db.rpc('commit_progress', { operation_id: crypto.randomUUID(), expected_revision: revision, snapshot: newSnapshot(newSave()), events });
  expect(got.error).toBeNull();
};

describe('the sums of learning', () => {
  it('are the same in the database as in the game, whatever order the events arrive in', async () => {
    const all = history(), scrambled = [...all].sort((a, b) => a.eventId < b.eventId ? -1 : 1), p = await newPlayer();
    await send(p, 0, scrambled.slice(0, 20));
    await send(p, 1, scrambled.slice(10));
    await send(p, 2, scrambled.slice(0, 30));
    const server = await supabaseTransport(p.db).loadLearning();
    const game = reduce(all, {}, TODAY);
    expect(Object.keys(server).sort()).toEqual(Object.keys(game).sort());
    for (const k of Object.keys(game)) {
      // An event dated far ahead is taken as today by both.
      expect(server[k], k).toEqual(game[k]);
    }
    expect(server['hsk1_0193 listen'].recent).toHaveLength(12);
    expect(server['hsk1_0017 write'].days).toHaveLength(30);
  });

  it('keeps one player’s from another, and survives events it cannot read', async () => {
    const a = await newPlayer(), b = await newPlayer();
    await send(a, 0, [attempt({}), { eventId: crypto.randomUUID(), type: 'first' }, { eventId: crypto.randomUUID(), type: 'first', word: 'hsk1_0193', skill: 'listen', day: 'x', at: 1 }]);
    expect(Object.keys(await supabaseTransport(a.db).loadLearning())).toEqual(['hsk1_0193 listen']);
    expect(await supabaseTransport(b.db).loadLearning()).toEqual({});
  });
});
