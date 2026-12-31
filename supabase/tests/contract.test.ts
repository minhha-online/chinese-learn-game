// The game's transport against the real database, and against the stand-in the browser checks use: the same answers.
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { newSave } from '../../src/game/progress';
import { newSnapshot, type Snapshot } from '../../src/storage/types';
import { supabaseTransport } from '../../src/sync/supabase';
import type { Transport } from '../../src/sync/transport';
import { FakeServer } from '../../tests/support/fake_server';
import { anonymous, LOCAL, newPlayer } from './local';

const at = (step: string): Snapshot => newSnapshot({ ...newSave(), at: { picnic: step, here: 'picnic' }, favorites: ['hsk1_0193'] }, { goal: null, minutes: 10, timeZone: 'UTC' });
const id = (): string => crypto.randomUUID();
/** The same transport as the game's, its requests answered by the stand-in. */
function standIn(user: string | null): Transport {
  const server = new FakeServer();
  const fetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const name = new URL(String(input instanceof Request ? input.url : input)).pathname.split('/rpc/')[1];
    const got = server.rpc(user, name, JSON.parse(String(init?.body || '{}')) as Record<string, unknown>);
    return 'error' in got
      ? new Response(JSON.stringify({ message: got.error.message }), { status: got.error.status, headers: { 'content-type': 'application/json' } })
      : new Response(JSON.stringify(got.data), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return supabaseTransport(createClient(LOCAL.url, 'key', { auth: { persistSession: false }, global: { fetch } }));
}

/** The same IDs on both sides, so that the answers can be compared whole. */
const IDS = { op: id(), branch: id(), event: id() };

/** One player's life on the server, every answer noted, with the times taken out. */
async function story(t: Transport): Promise<unknown[]> {
  const said: unknown[] = [], note = async (p: Promise<unknown>): Promise<void> => {
    said.push(await p.then(v => JSON.parse(JSON.stringify(v ?? null, (k, x: unknown) => ['createdAt', 'updatedAt', 'serverTime'].includes(k) ? undefined : x)) as unknown, (e: Error) => `error ${e.message}`));
  };
  const { op, branch } = IDS, e = { eventId: IDS.event };
  await note(t.load());
  await note(t.commit({ operationId: op, expectedRevision: 0, snapshot: at('a'), events: [e] }));
  await note(t.load());
  await note(t.commit({ operationId: id(), expectedRevision: 0, snapshot: at('late'), events: [] }));
  await note(t.commit({ operationId: id(), expectedRevision: 1, snapshot: at('b'), events: [e], reason: 'conflict' }));
  await note(t.commit({ operationId: op, expectedRevision: 0, snapshot: at('a'), events: [e] }));
  await note(t.commit({ operationId: op, expectedRevision: 0, snapshot: at('other'), events: [] }));
  await note(t.commit({ operationId: id(), expectedRevision: 2, snapshot: { ...at('c'), schema: 9 } as unknown as Snapshot, events: [] }));
  await note(t.commit({ operationId: id(), expectedRevision: 2, snapshot: at('c'), events: [{ eventId: 'no' }] }));
  await note(t.preserveBranch({ branchId: branch, baseRevision: 1, snapshot: at('phone'), events: [e], reason: 'conflict' }));
  await note(t.recoveryPoint({ branchId: branch }));
  await note(t.resolveBranch(branch));
  await note(t.recoveryPoints());
  await note(t.restore({ operationId: id(), revision: 1, expectedRevision: 1 }));
  await note(t.restore({ operationId: id(), revision: 7, expectedRevision: 2 }));
  await note(t.restore({ operationId: id(), revision: 1, expectedRevision: 2 }));
  await note(t.recoveryPoint({ revision: 2 }));
  await note(t.recoveryPoint({ revision: 77 }));
  await note(t.load());
  await note(t.exportAccount().then(v => JSON.parse(JSON.stringify(v, (k, x: unknown) => k === 'exportedAt' ? undefined : x)) as unknown));
  return said;
}

describe('the transport', () => {
  it('is answered alike by the database and by the stand-in', async () => {
    const real = await story(supabaseTransport((await newPlayer()).db)), fake = await story(standIn('someone'));
    expect(fake).toEqual(real);
    expect(real).toHaveLength(20);
    expect(real[0]).toMatchObject({ state: 'absent' });
  });

  it('is refused alike once the account is deleted', async () => {
    const server = new FakeServer();
    server.signedIn.set('someone', Date.now() / 1000);
    for (const [t, call] of [[supabaseTransport((await newPlayer()).db), null], [null, (name: string) => server.rpc('someone', name, {})]] as const) {
      if (t) {
        await t.deleteAccount();
        await expect(t.load()).rejects.toMatchObject({ code: 'account_deleted' });
      } else {
        expect(call!('delete_account')).toEqual({ data: { state: 'deleted' } });
        expect(call!('load_progress')).toEqual({ error: { status: 403, message: 'account_deleted' } });
      }
    }
  });

  it('calls a missing sign-in by its name, and never an empty save', async () => {
    for (const t of [supabaseTransport(anonymous()), standIn(null)]) await expect(t.load()).rejects.toMatchObject({ kind: 'auth' });
  });

  it('calls a server that cannot be reached offline', async () => {
    const t = supabaseTransport(createClient('http://127.0.0.1:1', 'key', { auth: { persistSession: false } }));
    await expect(t.load()).rejects.toMatchObject({ kind: 'offline' });
  });
});
