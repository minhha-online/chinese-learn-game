// The record an account keeps on a device, and its one writer (docs/accounts-and-personal-paths.md, A1).
import { describe, expect, it } from 'vitest';
import { newSave } from '../../src/game/progress';
import { makeCoordinator } from '../../src/storage/coordinator';
import { memoryDb } from '../../src/storage/db';
import { acknowledge, adoptRemote, Behind, commit, freeze, setAside, Unsent, type Change } from '../../src/storage/queue';
import { deviceId, newId, sandboxOf } from '../../src/storage/scope';
import { newSnapshot, parseSnapshot, type LearningEvent, type ScopeRecord, type Snapshot } from '../../src/storage/types';

const ME = 'account:a' as const, DEVICE = 'device-1';
const at = (step: string): Snapshot => newSnapshot({ ...newSave(), at: { picnic: step } }, { goal: null, minutes: 10, timeZone: 'UTC' });
let ids = 0;
const change = (step: string, ...events: string[]): Change => ({ snapshot: at(step), events: events.map(eventId => ({ eventId })), deviceId: DEVICE, newId: () => `op-${++ids}` });
const then = (record: ScopeRecord | null, step: string, ...events: string[]): ScopeRecord => commit(ME, record, change(step, ...events));
const events = (list: LearningEvent[]): string => list.map(e => e.eventId).join();

describe('a snapshot', () => {
  it('gets defaults for what is absent', () => {
    const parsed = parseSnapshot({ schema: 1, game: newSave() });
    expect(parsed.state === 'ok' && parsed.snapshot.preferences.minutes).toBe(10);
    expect(parsed.state === 'ok' && parsed.snapshot.route).toBeNull();
  });

  it.each([
    ['future', { schema: 2, game: newSave() }],
    ['future', { schema: 1, game: { ...newSave(), v: 2 } }],
    ['damaged', { schema: 1, game: { v: 1 } }],
    ['damaged', { schema: 1, game: { ...newSave(), pets: 1 } }],
    ['damaged', null],
  ])('is %s and never read as a save', (state, raw) => { expect(parseSnapshot(raw).state).toBe(state); });
});

describe('the queue', () => {
  it('gathers unsent changes into one, on the first base, and loses no event', () => {
    const r = then(then(null, 'a', 'e1'), 'b', 'e2', 'e1');
    expect(r.pending).toHaveLength(1);
    expect(r.pending[0].baseRevision).toBe(0);
    expect(r.pending[0].snapshot.game.at.picnic).toBe('b');
    expect(events(r.pending[0].events)).toBe('e1,e2');
    expect(r.sequence).toBe(2);
  });

  it('does not count a repeated store of the same state', () => {
    const r = then(null, 'a');
    expect(then(r, 'a')).toBe(r);
  });

  it('never changes what is being sent, and puts newer work behind it', () => {
    const sent = freeze(then(null, 'a', 'e1')), r = then(sent.record, 'b', 'e2');
    expect(r.pending).toHaveLength(2);
    expect(r.pending[0]).toEqual(sent.op);
    expect(freeze(r).op).toEqual(sent.op);
  });

  it('removes only what was confirmed and moves the next change onto it', () => {
    const sent = freeze(then(null, 'a')), r = then(sent.record, 'b');
    const done = acknowledge(r, sent.op!.operationId, 5);
    expect(done.base).toEqual({ revision: 5, snapshot: at('a') });
    expect(done.snapshot.game.at.picnic).toBe('b');
    expect(done.pending.map(p => p.baseRevision)).toEqual([5]);
    expect(acknowledge(done, sent.op!.operationId, 5)).toBe(done);
  });

  it('takes the server’s copy only when nothing waits and the server is not behind', () => {
    expect(() => adoptRemote(ME, then(null, 'a'), 3, at('s'))).toThrow(Unsent);
    const clean = adoptRemote(ME, null, 3, at('s'));
    expect(clean.snapshot.game.at.picnic).toBe('s');
    expect(() => adoptRemote(ME, clean, 2, at('t'))).toThrow(Behind);
    expect(adoptRemote(ME, clean, 3, at('s'))).toBe(clean);
  });

  it('sets the waiting work aside whole', () => {
    const r = then(freeze(then(null, 'a', 'e1')).record, 'b', 'e2');
    const { record, aside } = setAside(r, 9, at('theirs'));
    expect(record.pending).toEqual([]);
    expect(record.snapshot.game.at.picnic).toBe('theirs');
    expect(aside.snapshot.game.at.picnic).toBe('b');
    expect(events(aside.events)).toBe('e1,e2');
  });
});

describe('the writer', () => {
  const open = async (db = memoryDb()) => { const c = makeCoordinator({ db, scope: ME, deviceId: DEVICE }); await c.open(); return { db, c }; };

  it('writes one record for all the stores of one action, with the state of that moment', async () => {
    const { db, c } = await open(), snapshot = at('a');
    c.change(snapshot, [{ eventId: 'e1' }]); snapshot.game.at.picnic = 'b'; c.change(snapshot, [{ eventId: 'e2' }]);
    snapshot.game.at.picnic = 'changed after the call';
    await c.flush();
    const r = (await db.read(ME))!;
    expect(r.sequence).toBe(1);
    expect(r.snapshot.game.at.picnic).toBe('b');
    expect(events(r.pending[0].events)).toBe('e1,e2');
    expect(c.state()).toBe('saved');
  });

  it('keeps the last good record when a write fails, and writes all of it later', async () => {
    const { db, c } = await open();
    c.change(at('a'), [{ eventId: 'e1' }]); await c.flush();
    db.fail = new Error('quota');
    c.change(at('b'), [{ eventId: 'e2' }]); await c.flush();
    expect(c.state()).toBe('failed');
    expect((await db.read(ME))!.snapshot.game.at.picnic).toBe('a');
    db.fail = null;
    c.change(at('c'), [{ eventId: 'e3' }]); await c.flush();
    expect(c.state()).toBe('saved');
    expect((await db.read(ME))!.snapshot.game.at.picnic).toBe('c');
    expect(events((await db.read(ME))!.pending[0].events)).toBe('e1,e2,e3');
  });

  it('cannot write over another writer', async () => {
    const { db, c: first } = await open(), { c: second } = await open(db);
    first.change(at('a')); await first.flush();
    second.change(at('b')); await second.flush();
    expect(second.state()).toBe('stale');
    expect((await db.read(ME))!.snapshot.game.at.picnic).toBe('a');
    await second.takeOver();
    second.change(at('c')); await second.flush();
    expect(await first.check()).toBe('stale');
    expect((await db.read(ME))!.snapshot.game.at.picnic).toBe('c');
  });

  it('leaves a record it cannot read in full alone', async () => {
    const db = memoryDb();
    await db.update(ME, () => ({ record: { ...then(null, 'a'), snapshot: { schema: 2 } as unknown as Snapshot } }));
    const { c } = await open(db);
    expect(c.state()).toBe('blocked');
    c.change(at('b')); await c.flush();
    expect((await db.read(ME))!.snapshot).toEqual({ schema: 2 });
  });

  it('writes nothing after it is closed', async () => {
    const { db, c } = await open();
    c.change(at('a')); await c.close();
    c.change(at('b')); await c.flush();
    expect((await db.read(ME))!.snapshot.game.at.picnic).toBe('a');
  });
});

describe('sandboxes', () => {
  const place = (o: Partial<Parameters<typeof sandboxOf>[0]> = {}) => sandboxOf({ search: '', hash: '', protocol: 'https:', mode: 'production', ...o });

  it.each([
    ['day', { search: '?day=1' }], ['day', { hash: '#day-2' }], ['trial', { hash: '#picnic' }], ['trial', { hash: '#picnic-reader' }], ['trial', { mode: 'trial' }],
    ['test', { search: '?manual=1' }], ['test', { search: '?scene=play' }], ['file', { protocol: 'file:' }], ['file', { mode: 'single' }],
  ])('sees a %s', (kind, o) => { expect(place(o)).toBe(kind); });

  it('sees the player’s own game, a language in the address or not', () => {
    expect(place()).toBeNull();
    expect(place({ search: '?lang=en' })).toBeNull();
  });

  it('makes one random name for an installation', () => {
    const items = new Map<string, string>(), box = { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => { items.set(k, v); } };
    expect(deviceId(box)).toBe(deviceId(box));
    expect(newId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(deviceId(null)).not.toBe(deviceId(null));
  });
});
