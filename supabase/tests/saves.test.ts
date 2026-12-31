// The saves in the database (docs/accounts-and-personal-paths.md, A2): each player reaches only their own, a change is
// applied once and only onto the save it was made from, and a bad request changes nothing.
import { beforeAll, describe, expect, it } from 'vitest';
import { newSave } from '../../src/game/progress';
import { newSnapshot, type Snapshot } from '../../src/storage/types';
import { admin, anonymous, newPlayer, sql, type Player } from './local';

const at = (step: string): Snapshot => newSnapshot({ ...newSave(), at: { picnic: step, here: 'picnic' }, words: {} }, { goal: null, minutes: 10, timeZone: 'UTC' });
const id = (): string => crypto.randomUUID();
const event = (eventId = id()): object => ({ eventId, type: 'first' });
const commit = async (p: Player, expected: number, snapshot: unknown, o: { op?: string; events?: unknown[]; reason?: string } = {}) =>
  p.db.rpc('commit_progress', { operation_id: o.op ?? id(), expected_revision: expected, snapshot, events: o.events ?? [], ...o.reason ? { reason: o.reason } : {} });
const load = async (p: Player) => (await p.db.rpc('load_progress')).data as { state: string; revision: number; snapshot?: Snapshot };
const points = async (p: Player) => (await p.db.rpc('list_recovery_points')).data as { history: { revision: number; reason: string; summary: { step: string } }[]; branches: { branchId: string; resolved: boolean }[] };
const count = (table: string, p: Player): number => Number(sql(`select count(*) from game.${table} where user_id = '${p.id}'`));

describe('who may do what', () => {
  let a: Player, b: Player;
  beforeAll(async () => { a = await newPlayer(); b = await newPlayer(); expect((await commit(a, 0, at('a-1'), { events: [event()] })).data.state).toBe('applied'); });

  it.each([
    ['load_progress', {}], ['list_recovery_points', {}], ['get_recovery_point', { revision: 1 }], ['resolve_branch', { branch_id: id() }],
    ['commit_progress', { operation_id: id(), expected_revision: 0, snapshot: at('x') }], ['preserve_branch', { branch_id: id(), base_revision: 0, snapshot: at('x') }],
    ['restore_progress', { operation_id: id(), revision: 1, expected_revision: 1 }],
  ])('refuses %s to someone who is not signed in', async (name, args) => {
    const got = await anonymous().rpc(name, args);
    expect(got.error).not.toBeNull();
    expect(got.data).toBeNull();
  });

  it('serves no table, to a player or to anyone', async () => {
    for (const table of ['saves', 'save_history', 'sync_receipts', 'save_branches', 'learning_events']) {
      expect((await a.db.from(table).select('*')).error, table).not.toBeNull();
      expect((await a.db.schema('game' as 'public').from(table).select('*')).error, table).not.toBeNull();
    }
  });

  it.each(['select * from game.saves', "update game.saves set revision = 99", "insert into game.learning_events (user_id, event_id, body) values (gen_random_uuid(), gen_random_uuid(), '{}')", 'delete from game.save_history', "select game.take_events(gen_random_uuid(), '[]')"])('gives a signed-in session no way past the functions: %s', statement => {
    expect(() => sql(`set role authenticated; set request.jwt.claims = '{"sub":"${b.id}","role":"authenticated"}'; ${statement}`)).toThrow(/permission denied/);
  });

  it('shows a player nothing of another', async () => {
    expect((await load(b)).state).toBe('absent');
    expect(await points(b)).toEqual({ history: [], branches: [] });
    expect((await commit(a, 1, at('a-2'))).data.revision).toBe(2);
    expect((await b.db.rpc('get_recovery_point', { revision: 1 })).data).toEqual({ state: 'absent' });
    expect((await b.db.rpc('restore_progress', { operation_id: id(), revision: 1, expected_revision: 0 })).data).toEqual({ state: 'absent' });
    expect((await commit(b, 2, at('b-over-a'))).data).toEqual({ state: 'conflict', revision: 0 });
    expect((await load(a)).snapshot!.game.at.picnic).toBe('a-2');
  });

  it('keeps branch IDs apart between players', async () => {
    const branch = id();
    await a.db.rpc('preserve_branch', { branch_id: branch, base_revision: 1, snapshot: at('a-branch') });
    await b.db.rpc('preserve_branch', { branch_id: branch, base_revision: 0, snapshot: at('b-branch') });
    await b.db.rpc('resolve_branch', { branch_id: branch });
    expect((await a.db.rpc('get_recovery_point', { branch_id: branch })).data.snapshot.game.at.picnic).toBe('a-branch');
    expect((await points(a)).branches).toMatchObject([{ branchId: branch, resolved: false }]);
  });
});

describe('a commit', () => {
  it('says there is surely nothing, then creates the first revision', async () => {
    const p = await newPlayer();
    expect(await load(p)).toMatchObject({ state: 'absent', revision: 0 });
    expect((await commit(p, 0, at('one'))).data).toMatchObject({ state: 'applied', revision: 1 });
    expect(await load(p)).toMatchObject({ state: 'present', revision: 1 });
    expect((await load(p)).snapshot).toEqual(at('one'));
  });

  it('lets one of two first writes through', async () => {
    const p = await newPlayer(), got = await Promise.all([commit(p, 0, at('phone')), commit(p, 0, at('laptop'))]);
    expect(got.map(g => g.data.state).sort()).toEqual(['applied', 'conflict']);
    expect((await load(p)).revision).toBe(1);
    expect(count('save_history', p)).toBe(0);
  });

  it('lets one of two devices on the same base through, and changes nothing for the other', async () => {
    const p = await newPlayer();
    await commit(p, 0, at('base'));
    const got = await Promise.all([commit(p, 1, at('phone'), { events: [event()] }), commit(p, 1, at('laptop'), { events: [event()] })]);
    expect(got.map(g => g.data.state).sort()).toEqual(['applied', 'conflict']);
    expect(got.find(g => g.data.state === 'conflict')!.data.revision).toBe(2);
    expect([count('learning_events', p), count('sync_receipts', p), count('save_history', p)]).toEqual([1, 2, 1]);
  });

  it('applies a repeated request once, also after newer work', async () => {
    const p = await newPlayer(), op = id(), e = event();
    const first = await commit(p, 0, at('one'), { op, events: [e] });
    await commit(p, 1, at('two'));
    // The answer to the first was lost on the way: the same request comes again.
    const again = await commit(p, 0, at('one'), { op, events: [e] });
    expect(again.data).toEqual({ state: 'duplicate', revision: first.data.revision, head: 2 });
    expect((await load(p)).snapshot!.game.at.picnic).toBe('two');
    expect(count('learning_events', p)).toBe(1);
  });

  it('refuses an operation ID that comes with other contents', async () => {
    const p = await newPlayer(), op = id();
    await commit(p, 0, at('one'), { op });
    const got = await commit(p, 0, at('other'), { op });
    expect(got.error!.message).toBe('id_reused');
    expect((await load(p)).snapshot!.game.at.picnic).toBe('one');
  });

  it('keeps an event once, however many operations carry it', async () => {
    const p = await newPlayer(), e = event();
    await commit(p, 0, at('one'), { events: [e, e] });
    await commit(p, 1, at('two'), { events: [e] });
    expect(count('learning_events', p)).toBe(1);
  });

  it.each([
    ['an event without an ID', at('two'), [event(), { type: 'first' }], 'invalid_events'],
    ['an event that is too large', at('two'), [{ eventId: id(), text: 'x'.repeat(5000) }], 'invalid_events'],
    ['too many events', at('two'), Array.from({ length: 2001 }, () => event()), 'invalid_events'],
    ['a save of another version', { ...at('two'), schema: 2 }, [], 'invalid_snapshot'],
    ['a game of another version', { ...at('two'), game: { ...newSave(), v: 2 } }, [], 'invalid_snapshot'],
    ['words that are no list of words', { ...at('two'), game: { ...newSave(), words: { '<script>': {} } } }, [], 'invalid_snapshot'],
    ['a save that is too large', { ...at('two'), route: 'x'.repeat(1_600_000) }, [], 'invalid_snapshot'],
    ['no save at all', { note: 'secret-content' }, [], 'invalid_snapshot'],
  ])('changes nothing when there is %s', async (_, snapshot, events, error) => {
    const p = await newPlayer();
    await commit(p, 0, at('one'));
    const before = [await load(p), count('save_history', p), count('sync_receipts', p), count('learning_events', p)];
    const got = await commit(p, 1, snapshot, { events });
    expect(got.error!.message).toBe(error);
    expect(JSON.stringify(got.error)).not.toContain('secret-content');
    expect([await load(p), count('save_history', p), count('sync_receipts', p), count('learning_events', p)].slice(1)).toEqual(before.slice(1));
    expect((await load(p)).revision).toBe(1);
  });

  it('slows down a runaway client', async () => {
    const p = await newPlayer();
    for (let r = 0; r < 60; r++) expect((await commit(p, r, at(`s${r}`))).data.state).toBe('applied');
    expect((await commit(p, 60, at('more'))).error!.message).toBe('rate_limited');
    expect((await load(p)).revision).toBe(60);
  });
});

describe('history and recovery', () => {
  it('keeps the last ten checkpoints of a day, and named points beside them', async () => {
    const p = await newPlayer();
    await commit(p, 0, at('s0'));
    await commit(p, 1, at('s1'), { reason: 'import' });
    for (let r = 2; r < 16; r++) await commit(p, r, at(`s${r}`));
    const { history } = await points(p);
    expect(history.filter(h => h.reason === 'replaced').map(h => h.revision)).toEqual([15, 14, 13, 12, 11, 10, 9, 8, 7, 6]);
    expect(history.filter(h => h.reason !== 'replaced')).toMatchObject([{ revision: 1, reason: 'import', summary: { step: 's0' } }]);
  });

  it('keeps one checkpoint a day for thirty days', async () => {
    const p = await newPlayer();
    for (let r = 0; r < 11; r++) await commit(p, r, at(`s${r}`));
    // As if the first checkpoints were written on earlier days, before anything was pruned.
    sql(`update game.save_history set created_at = now() - interval '2 days' where user_id = '${p.id}' and revision in (1, 2); update game.save_history set created_at = now() - interval '40 days' where user_id = '${p.id}' and revision = 3`);
    for (let r = 11; r < 15; r++) await commit(p, r, at(`s${r}`));
    expect((await points(p)).history.map(h => h.revision)).toEqual([14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 2]);
  });

  it('restores as a new revision, keeps what it replaced and leaves the events', async () => {
    const p = await newPlayer(), op = id();
    await commit(p, 0, at('old'), { events: [event()] });
    await commit(p, 1, at('new'), { events: [event()] });
    const got = await p.db.rpc('restore_progress', { operation_id: op, revision: 1, expected_revision: 2 });
    expect(got.data).toMatchObject({ state: 'applied', revision: 3 });
    expect((await load(p)).snapshot!.game.at.picnic).toBe('old');
    expect((await points(p)).history[0]).toMatchObject({ revision: 2, reason: 'before-restore', summary: { step: 'new' } });
    expect((await p.db.rpc('restore_progress', { operation_id: op, revision: 1, expected_revision: 2 })).data).toEqual({ state: 'duplicate', revision: 3, head: 3 });
    expect((await p.db.rpc('restore_progress', { operation_id: id(), revision: 1, expected_revision: 2 })).data).toEqual({ state: 'conflict', revision: 3 });
    expect(count('learning_events', p)).toBe(2);
  });

  it('keeps a branch once, whole, until it is resolved', async () => {
    const p = await newPlayer(), branch = id(), events = [event()];
    await p.db.rpc('preserve_branch', { branch_id: branch, base_revision: 12, snapshot: at('phone'), events });
    await p.db.rpc('preserve_branch', { branch_id: branch, base_revision: 12, snapshot: at('changed'), events: [] });
    expect((await p.db.rpc('get_recovery_point', { branch_id: branch })).data).toEqual({ state: 'present', snapshot: at('phone'), events });
    expect((await p.db.rpc('resolve_branch', { branch_id: branch })).data).toEqual({ state: 'resolved' });
    expect((await points(p)).branches).toMatchObject([{ branchId: branch, resolved: true }]);
  });

  it('holds no more than twenty open branches', async () => {
    const p = await newPlayer();
    for (let i = 0; i < 20; i++) expect((await p.db.rpc('preserve_branch', { branch_id: id(), base_revision: 0, snapshot: at('b') })).error).toBeNull();
    expect((await p.db.rpc('preserve_branch', { branch_id: id(), base_revision: 0, snapshot: at('b') })).error!.message).toBe('too_many_branches');
  });

  it('removes everything with the account', async () => {
    const p = await newPlayer();
    await commit(p, 0, at('one'), { events: [event()] });
    await commit(p, 1, at('two'));
    await p.db.rpc('preserve_branch', { branch_id: id(), base_revision: 0, snapshot: at('b') });
    expect((await admin().auth.admin.deleteUser(p.id)).error).toBeNull();
    for (const table of ['saves', 'save_history', 'sync_receipts', 'save_branches', 'learning_events']) expect(count(table, p), table).toBe(0);
  });
});

describe('export and deletion', () => {
  it('hands a player everything about them, and nothing about anyone else', async () => {
    const p = await newPlayer(), other = await newPlayer();
    const first = event();
    await commit(p, 0, at('one'), { events: [first] });
    await commit(p, 1, at('two'));
    await p.db.rpc('preserve_branch', { branch_id: id(), base_revision: 1, snapshot: at('side') });
    await commit(other, 0, at('not-yours'));
    const got = (await p.db.rpc('export_account')).data;
    expect(got.save).toMatchObject({ revision: 2, snapshot: at('two') });
    expect(got.history).toMatchObject([{ revision: 1, snapshot: at('one') }]);
    expect(got.branches).toHaveLength(1);
    expect(got.events).toEqual([first]);
    expect(JSON.stringify(got)).not.toContain('not-yours');
    expect((await anonymous().rpc('export_account')).error).not.toBeNull();
    expect((await anonymous().rpc('delete_account')).error).not.toBeNull();
  });

  it('deletes every row about the player, and then refuses the token they still hold', async () => {
    const p = await newPlayer(), other = await newPlayer();
    await commit(p, 0, at('one'), { events: [event()] });
    await commit(p, 1, at('two'));
    await p.db.rpc('preserve_branch', { branch_id: id(), base_revision: 1, snapshot: at('side') });
    await commit(other, 0, at('stays'));
    expect((await p.db.rpc('delete_account')).data).toEqual({ state: 'deleted' });
    for (const table of ['saves', 'save_history', 'sync_receipts', 'save_branches', 'learning_events']) expect(count(table, p), table).toBe(0);
    expect(sql(`select count(*) from auth.users where id = '${p.id}'`)).toBe('0');
    expect(count('deletions', p)).toBe(1);
    // A device that was not told goes on sending with the same token: nothing comes back into being.
    for (const got of [await commit(p, 0, at('again')), await p.db.rpc('load_progress'), await p.db.rpc('preserve_branch', { branch_id: id(), base_revision: 0, snapshot: at('x') })]) {
      expect(got.error?.message).toBe('account_deleted');
      expect(got.status).toBe(403);
    }
    expect(count('saves', p)).toBe(0);
    expect((await load(other)).snapshot!.game.at.picnic).toBe('stays');
  });

  it('asks for a fresh sign-in before deleting', () => {
    const who = id();
    sql(`insert into auth.users (id, instance_id, aud, role, email) values ('${who}', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'old-${who}@example.test')`);
    const call = (amr: unknown): string => sql(`set role authenticated; set request.jwt.claims = '${JSON.stringify({ sub: who, role: 'authenticated', ...amr ? { amr } : {} })}'; select public.delete_account()`);
    const long = Math.floor(Date.now() / 1000) - 3600;
    for (const amr of [undefined, [], [{ method: 'otp', timestamp: long }], [{ method: 'otp', timestamp: long }, { method: 'token_refresh', timestamp: long + 3600 }]]) expect(() => call(amr)).toThrow(/reauth_required/);
    expect(call([{ method: 'otp', timestamp: long + 3500 }])).toContain('deleted');
  });
});
