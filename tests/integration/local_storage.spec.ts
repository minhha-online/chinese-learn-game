// The account's database on a device, in a real browser (docs/accounts-and-personal-paths.md, A1): a reload, a tab that
// dies in the middle of a write, and two tabs.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { build } from 'vite';
import type * as Entry from './storage_entry';

declare global { interface Window { Store: typeof Entry; c: ReturnType<typeof Entry.makeCoordinator> } }

let code = '';
test.beforeAll(async () => {
  const out = await build({ configFile: false, logLevel: 'silent', build: { write: false, minify: false, lib: { entry: 'tests/integration/storage_entry.ts', formats: ['iife'], name: 'Store' } } });
  code = `${(Array.isArray(out) ? out[0] : out as { output: { code: string }[] }).output[0].code}\nwindow.Store = Store;`;
});

/** https, as online: locks are only there on a safe page. */
async function tab(context: BrowserContext): Promise<Page> {
  const page = await context.newPage();
  await page.route('https://game.test/**', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>store</title>' }));
  await page.addInitScript({ content: code });
  await page.goto('https://game.test/');
  return page;
}
/** Opens the account's writer in a tab, as the game does. */
const open = (page: Page): Promise<string> => page.evaluate(async () => {
  const S = window.Store;
  window.c = S.makeCoordinator({ db: await S.openDb(), scope: 'account:a', deviceId: 'd', tabs: S.browserTabs('account:a'), patience: 500 });
  await window.c.open();
  return window.c.state();
});
const write = (page: Page, step: string, wait = true): Promise<string> => page.evaluate(async ([s, w]) => {
  const S = window.Store;
  window.c.change(S.newSnapshot({ ...S.newSave(), at: { picnic: s as string } }), [{ eventId: s as string }]);
  if (w) await window.c.flush();
  return window.c.state();
}, [step, wait] as const);
const stored = (page: Page): Promise<{ step: string; events: string[] } | null> => page.evaluate(async () => {
  const r = await (await window.Store.openDb()).read('account:a');
  return r && { step: r.snapshot.game.at.picnic, events: r.pending.flatMap(p => p.events.map(e => e.eventId)) };
});

test('what was confirmed is there after a reload', async ({ context }) => {
  const page = await tab(context);
  await open(page);
  expect(await write(page, 'one')).toBe('saved');
  await page.reload();
  await open(page);
  expect(await page.evaluate(() => window.c.record()!.snapshot.game.at.picnic)).toBe('one');
  expect(await stored(page)).toEqual({ step: 'one', events: ['one'] });
});

test('a tab that dies while writing leaves the old record or the new one, never a part', async ({ context }) => {
  for (let i = 0; i < 5; i++) {
    const page = await tab(context);
    await open(page);
    const before = `before${i}`, after = `after${i}`;
    await write(page, before);
    await write(page, after, false);
    await page.close();
    const next = await tab(context), now = (await stored(next))!;
    expect([before, after]).toContain(now.step);
    expect(now.events.at(-1)).toBe(now.step);
    await next.close();
  }
});

test('a transaction that is interrupted leaves the last good record, and keeps no half of it', async ({ context }) => {
  const page = await tab(context);
  await open(page);
  await write(page, 'good');
  const after = await page.evaluate(async () => {
    const db = await window.Store.openDb(), was = await db.read('account:a');
    const said = await db.update('account:a', () => { throw new Error('cut off'); }).then(() => 'stored', (e: Error) => e.message);
    return { said, same: JSON.stringify(await db.read('account:a')) === JSON.stringify(was), copies: (await db.copies('account:a')).length };
  });
  expect(after).toEqual({ said: 'cut off', same: true, copies: 0 });
});

test('copies are kept by scope, and forgetting one account leaves another alone', async ({ context }) => {
  const page = await tab(context);
  expect(await page.evaluate(async () => {
    const S = window.Store, db = await S.openDb(), snapshot = S.newSnapshot();
    for (const scope of ['account:a', 'account:ab'] as const) await db.update(scope, () => ({ record: { format: 1, scope, sequence: 1, snapshot, base: { revision: 0, snapshot: null }, pending: [], sent: null, imports: [] }, copies: [{ scope, id: 'c1', reason: 'test', at: '', baseRevision: 0, snapshot, events: [] }] }));
    await db.forget('account:a');
    return [await db.read('account:a') === null, (await db.copies('account:a')).length, (await db.read('account:ab'))!.sequence, (await db.copies('account:ab')).length];
  })).toEqual([true, 0, 1, 1]);
});

test('two tabs cannot overwrite each other: the second only reads until it takes over', async ({ context }) => {
  const first = await tab(context), second = await tab(context);
  expect(await open(first)).toBe('saved');
  await write(first, 'first');
  expect(await open(second)).toBe('reading');
  await write(second, 'too early');
  expect((await stored(second))!.step).toBe('first');
  // Taking over: the first tab writes what it has and lets go.
  await write(first, 'first again', false);
  await second.evaluate(async () => { await window.c.takeOver(); });
  expect(await second.evaluate(() => window.c.record()!.snapshot.game.at.picnic)).toBe('first again');
  await expect.poll(() => first.evaluate(() => window.c.state())).toBe('reading');
  expect(await write(second, 'second')).toBe('saved');
  await write(first, 'late');
  expect((await stored(first))!.step).toBe('second');
});

test('a tab without locks finds out at its next write that it is behind', async ({ context }) => {
  const first = await tab(context), second = await tab(context);
  for (const page of [first, second]) await page.evaluate(async () => {
    window.c = window.Store.makeCoordinator({ db: await window.Store.openDb(), scope: 'account:a', deviceId: 'd' });
    await window.c.open();
  });
  expect(await write(first, 'first')).toBe('saved');
  expect(await write(second, 'second')).toBe('stale');
  expect((await stored(second))!.step).toBe('first');
});
