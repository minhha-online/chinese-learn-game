// Signing in, switching and syncing in the built game (docs/accounts-and-personal-paths.md, A3 and A4). Each device is a
// browser of its own; the project they talk to is a stand-in inside the check (tests/support/fake_supabase.ts).
import { expect, test } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { FakeSupabase } from '../support/fake_supabase';
import { closeDevices, HOME, andReload, box, chip, device, reload, signIn, type Device } from './accounts_player';
import { KEY } from './player';

const { save: saved, quest } = OLD['in the middle of Stage 31'];
const GUEST = JSON.stringify({ ...saved, lang: 'vi', day: 99999 });
const stored = (d: Device, key = KEY): Promise<string | null> => d.page.evaluate(k => localStorage.getItem(k), key);
const game = (server: FakeSupabase, email: string) => server.head(email)?.snapshot.game as { lang: string; words: Record<string, unknown>; at: Record<string, string>; favorites: string[] } | undefined;
const lang = (d: Device): Promise<string> => d.page.evaluate(() => document.documentElement.lang);
/** Writes something: the language is part of the save. */
const toggle = async (d: Device): Promise<void> => { if (await d.page.evaluate(() => window.game!.scene) === 'title') await d.p.key('Enter'); await d.page.locator('#bLang').click(); };
const state = async (d: Device): Promise<string> => { await chip(d).click(); const text = await box(d).locator('p.state').textContent(); await d.page.locator('#accountClose').click(); return text!; };
const synced = (d: Device) => expect(chip(d)).toHaveText('☁ ✓', { timeout: 20_000 });
/** Scopes the device's database holds. */
const scopes = (d: Device): Promise<string[]> => d.page.evaluate(() => new Promise<string[]>(ok => {
  const open = indexedDB.open('stolen-words-accounts');
  open.onsuccess = () => { const all = open.result.transaction('scopes').objectStore('scopes').getAllKeys(); all.onsuccess = () => { open.result.close(); ok(all.result.map(String)); }; };
}));
/** A new account on a device that carries a guest's adventure, which it takes. */
async function taken(browser: import('@playwright/test').Browser, server: FakeSupabase, email: string): Promise<Device> {
  const d = await device(browser, server, GUEST);
  await signIn(d, email);
  await andReload(d, () => d.page.locator('#account-take').click());
  await synced(d);
  return d;
}

test.describe.configure({ timeout: 180_000 });
test.afterEach(closeDevices);

test('a guest in a game with accounts is asked nothing, and nothing is sent', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await expect(chip(d)).toHaveText('👤');
  await chip(d).click();
  await expect(box(d).locator('p.state')).toHaveText('Chỉ lưu trên thiết bị này');
  await d.page.locator('#accountClose').click();
  await toggle(d);
  expect(JSON.parse((await stored(d))!).lang).toBe('en');
  expect(server.calls).toEqual([]);
  expect(d.p.errors).toEqual([]);
});

test('a new account is offered the adventure of the device, and only takes it when told to', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await signIn(d, 'mai@example.test');
  await expect(d.page.locator('#account-take')).toBeVisible();
  // Until the player answers, the account stays empty, and the window does not go away by itself.
  await d.page.keyboard.press('Escape'); await d.page.keyboard.press('Escape');
  await expect(box(d)).toBeVisible();
  expect(server.head('mai@example.test')).toBeNull();
  await andReload(d, () => d.page.locator('#account-take').click());
  await synced(d);
  expect(Object.keys(game(server, 'mai@example.test')!.words).sort()).toEqual(Object.keys(saved.words).sort());
  expect(game(server, 'mai@example.test')!.at).toMatchObject(saved.at);
  // The shared copy goes only after a fresh page has read the account back.
  expect(await stored(d)).toBeNull();
  expect(JSON.parse((await stored(d, 'stolen-words-claimed'))!)).toMatchObject([{ how: 'taken', moved: true }]);
  await d.p.key('Enter');
  expect((await d.p.state()).quest).toBe(quest);
  await reload(d);
  await expect(box(d)).toBeHidden(); await synced(d);
  expect(d.p.errors).toEqual([]);
});

test('an adventure that is not the player’s stays where it is, and is not offered twice', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await signIn(d, 'mai@example.test');
  await d.page.locator('#account-skip').click();
  await expect(box(d)).toBeHidden();
  await toggle(d);
  await synced(d);
  expect(Object.keys(game(server, 'mai@example.test')!.words)).toEqual([]);
  expect(await stored(d)).toBe(GUEST);
  await reload(d);
  await expect(box(d)).toBeHidden();
  expect(await stored(d)).toBe(GUEST);
  expect(d.p.errors).toEqual([]);
});

test('another device goes on where the first one was', async ({ browser }) => {
  const server = new FakeSupabase(), a = await taken(browser, server, 'mai@example.test');
  const b = await device(browser, server);
  await signIn(b, 'mai@example.test');
  await synced(b);
  await b.p.key('Enter');
  expect((await b.p.state()).quest).toBe(quest);
  expect(await stored(b)).toBeNull();
  expect(b.p.errors).toEqual([]);
  await a.context.close(); await b.context.close();
});

test('what is played without a connection waits on the device, and is sent when there is one', async ({ browser }) => {
  const server = new FakeSupabase(), d = await taken(browser, server, 'mai@example.test');
  server.cut.add(d.context);
  await toggle(d);
  await expect(chip(d)).toHaveText('☁ …');
  expect(await state(d)).toMatch(/Waiting to sync/);
  expect(game(server, 'mai@example.test')!.lang).toBe('vi');
  // It survives the page being closed, still without a connection.
  await reload(d);
  expect(await lang(d)).toBe('en');
  server.cut.delete(d.context);
  await chip(d).click();
  await d.page.locator('#account-sync').click();
  await expect(box(d).locator('p.state')).toHaveText('Saved to your account');
  expect(game(server, 'mai@example.test')!.lang).toBe('en');
  expect(d.p.errors.filter(e => !/ERR_INTERNET_DISCONNECTED/.test(e))).toEqual([]);
});

for (const choice of ['account', 'device'] as const) test(`two devices that went different ways: the ${choice}'s journey is chosen, and the other is kept`, async ({ browser }) => {
  const server = new FakeSupabase(), a = await taken(browser, server, 'mai@example.test'), b = await device(browser, server);
  await signIn(b, 'mai@example.test');
  await synced(b);
  server.cut.add(b.context);
  // b changes the language without a connection, a goes on with the story with one.
  await toggle(b);
  await a.p.key('Enter');
  for (let i = 0; i < 40 && (await a.p.state()).quest === quest; i++) await a.p.answer();
  const reached = (await a.p.state()).quest;
  expect(reached).not.toBe(quest);
  await synced(a);
  server.cut.delete(b.context);
  await chip(b).click();
  await b.page.locator('#account-sync').click();
  await expect(b.page.locator(`#account-${choice}`)).toBeVisible();
  // Nothing has been replaced before the player chose.
  expect(game(server, 'mai@example.test')!.lang).toBe('vi');
  if (choice === 'account') {
    await andReload(b, () => b.page.locator('#account-account').click());
    expect(await lang(b)).toBe('vi');
    await b.p.key('Enter');
    expect((await b.p.state()).quest).toBe(reached);
  } else {
    await b.page.locator('#account-device').click();
    await expect(box(b)).toBeHidden();
  }
  await synced(b);
  // A browser that has never seen either goes on with the one chosen, and asks nothing.
  const c = await device(browser, server);
  await signIn(c, 'mai@example.test');
  await synced(c);
  await expect(box(c)).toBeHidden();
  expect(await lang(c)).toBe(choice === 'device' ? 'en' : 'vi');
  await c.context.close();
  const account = server.data.account(server.id('mai@example.test'));
  expect(game(server, 'mai@example.test')!.lang).toBe(choice === 'device' ? 'en' : 'vi');
  // The journey that was not chosen is on the server still.
  const kept = choice === 'account' ? [...account.branches.values()].map(x => x.snapshot) : account.history.map(x => x.snapshot);
  expect(kept.some(k => (k.game as { lang: string }).lang === (choice === 'account' ? 'en' : 'vi') && (choice === 'account' || Object.values((k.game as { words: Record<string, unknown> }).words).length > 0))).toBe(true);
  await a.context.close(); await b.context.close();
});

test('an account with a journey of its own can keep a copy of the device’s, and go back to it', async ({ browser }) => {
  const server = new FakeSupabase(), first = await device(browser, server);
  await signIn(first, 'mai@example.test');
  await toggle(first);
  await synced(first);
  const d = await device(browser, server, GUEST);
  await signIn(d, 'mai@example.test');
  await d.page.locator('#account-take').click();
  await expect(box(d)).toBeHidden();
  expect(server.data.account(server.id('mai@example.test')).branches.size).toBe(1);
  expect(await stored(d)).toBe(GUEST);
  await chip(d).click();
  await d.page.locator('#account-recovery').click();
  await box(d).locator('li button').first().click();
  await andReload(d, () => d.page.locator('#account-yes').click());
  await synced(d);
  await d.p.key('Enter');
  expect((await d.p.state()).quest).toBe(quest);
  expect(game(server, 'mai@example.test')!.at).toMatchObject(saved.at);
  expect(d.p.errors).toEqual([]);
});

test('signing out leaves nothing of the account on a shared device, and the guest’s save as it was', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await signIn(d, 'mai@example.test');
  await d.page.locator('#account-skip').click();
  await toggle(d);
  await synced(d);
  expect(await scopes(d)).toEqual([`account:${server.id('mai@example.test')}`]);
  await chip(d).click();
  await andReload(d, () => d.page.locator('#account-signout').click());
  await expect(chip(d)).toHaveText('👤');
  expect(await scopes(d)).toEqual([]);
  expect(await stored(d)).toBe(GUEST);
  expect(await stored(d, 'stolen-words-auth')).toBeNull();
  expect(await stored(d, 'stolen-words-account')).toBeNull();
  // The next player on this device sees none of it.
  await signIn(d, 'lan@example.test');
  await d.page.locator('#account-skip').click();
  expect(await lang(d)).toBe('vi');
  await toggle(d);
  await synced(d);
  expect(Object.keys(game(server, 'lan@example.test')!.words)).toEqual([]);
  expect(d.p.errors).toEqual([]);
});

test('signing out with progress not yet sent asks first', async ({ browser }) => {
  const server = new FakeSupabase(), d = await taken(browser, server, 'mai@example.test');
  server.cut.add(d.context);
  await toggle(d);
  await chip(d).click();
  await d.page.locator('#account-signout').click();
  await expect(d.page.locator('#account-export')).toBeVisible();
  await d.page.locator('#account-cancel').click();
  expect(await scopes(d)).toHaveLength(1);
  await chip(d).click();
  await d.page.locator('#account-signout').click();
  const [file] = await Promise.all([d.page.waitForEvent('download'), andReload(d, () => d.page.locator('#account-export').click())]);
  expect(file.suggestedFilename()).toBe('stolen-words-unsent.json');
  await expect(chip(d)).toHaveText('👤');
  expect(await scopes(d)).toEqual([]);
});

test('a session the server no longer takes keeps the progress and asks for a new sign-in', async ({ browser }) => {
  const server = new FakeSupabase(), d = await taken(browser, server, 'mai@example.test');
  server.revoked.add('mai@example.test');
  await toggle(d);
  await expect(chip(d)).toHaveText('☁ !', { timeout: 20_000 });
  expect(await state(d)).toMatch(/Sign in again/);
  expect(await scopes(d)).toHaveLength(1);
  server.revoked.delete('mai@example.test');
  await chip(d).click();
  await d.page.locator('#account-signin').click();
  await box(d).locator('input[name=email]').fill('mai@example.test');
  await box(d).locator('form button').click();
  await box(d).locator('input[name=code]').fill('424242');
  await andReload(d, () => box(d).locator('form button').click());
  await synced(d);
  expect(game(server, 'mai@example.test')!.lang).toBe('en');
});

test('Google sign-in comes back to the game with a clean address', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server);
  server.google = 'gina@example.test';
  await chip(d).click();
  await d.page.locator('#account-signin').click();
  await andReload(d, () => box(d).getByRole('button', { name: /Google/ }).click());
  await synced(d);
  expect(new URL(d.page.url()).searchParams.has('code')).toBe(false);
  await chip(d).click();
  await expect(box(d)).toContainText('gina@example.test');
  expect(d.p.errors).toEqual([]);
});

test('turning back at Google leaves the player a guest, and says so', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await chip(d).click();
  await d.page.locator('#account-signin').click();
  await andReload(d, () => box(d).getByRole('button', { name: /Google/ }).click());
  await expect(box(d)).toContainText('Đã hủy đăng nhập');
  expect(new URL(d.page.url()).searchParams.has('error')).toBe(false);
  await d.page.locator('#account-ok').click();
  await expect(chip(d)).toHaveText('👤');
  expect(await stored(d)).toBe(GUEST);
});

test('a new device that cannot reach the account starts no journey in its name', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await chip(d).click();
  await d.page.locator('#account-signin').click();
  await box(d).locator('input[name=email]').fill('mai@example.test');
  await box(d).locator('form button').click();
  await box(d).locator('input[name=code]').fill('424242');
  // Sign-in answers, the database does not.
  await d.context.route('https://fake.supabase.test/rest/**', r => r.abort('internetdisconnected'));
  await d.page.evaluate(() => { (window as { old?: boolean }).old = true; });
  await box(d).locator('form button').click();
  await expect(d.page.locator('#account-guest')).toBeVisible({ timeout: 30_000 });
  await d.page.locator('#account-guest').click();
  await expect.poll(() => d.page.evaluate(() => typeof window.game?.step), { timeout: 30_000 }).toBe('function');
  await expect(chip(d)).toHaveText('👤');
  expect(server.head('mai@example.test')).toBeNull();
  expect(await stored(d)).toBe(GUEST);
});

test('a server that lost what it had confirmed is not believed over the device', async ({ browser }) => {
  const server = new FakeSupabase(), d = await taken(browser, server, 'mai@example.test');
  server.data.accounts.delete(server.id('mai@example.test'));
  await toggle(d);
  await expect(d.page.locator('#account-device')).toBeVisible({ timeout: 20_000 });
  await expect(box(d)).toContainText('older than');
  await d.page.locator('#account-device').click();
  await synced(d);
  expect(Object.keys(game(server, 'mai@example.test')!.words).sort()).toEqual(Object.keys(saved.words).sort());
});

test('signing out in one tab closes the account in the others', async ({ browser }) => {
  const server = new FakeSupabase(), d = await taken(browser, server, 'mai@example.test');
  const second = await d.context.newPage();
  await second.goto(`${HOME}?manual=1&seed=7&render=cheap`);
  // One tab writes at a time: the second says the first has it, and can take it over.
  await second.locator('#account-here').click();
  await expect(second.locator('#bAccount')).toHaveText('☁ ✓', { timeout: 30_000 });
  await expect(chip(d)).toHaveText('☁ !');
  await second.locator('#bAccount').click();
  await second.locator('#account-signout').click();
  await expect(second.locator('#bAccount')).toHaveText('👤', { timeout: 30_000 });
  await expect(chip(d)).toHaveText('👤', { timeout: 30_000 });
});

test('a player can take everything away and delete the account, after proving it is them', async ({ browser }) => {
  const server = new FakeSupabase(), d = await taken(browser, server, 'mai@example.test'), other = await device(browser, server);
  await signIn(other, 'mai@example.test');
  await synced(other);
  await chip(d).click();
  const [file] = await Promise.all([d.page.waitForEvent('download'), d.page.locator('#account-download').click()]);
  const taken_away = JSON.parse(await file.createReadStream().then(async s => { let t = ''; for await (const c of s) t += c; return t; })) as { server: { save: unknown; branches: unknown[] } };
  expect(taken_away.server.save).toBeTruthy();
  expect(taken_away.server.branches).toHaveLength(1);
  await d.page.locator('#account-delete').click();
  await d.page.locator('#account-delete').click();
  await d.page.locator('#account-code').click();
  await box(d).locator('input[name=code]').fill('424242');
  await box(d).locator('form button').click();
  await expect(box(d)).toContainText('Tài khoản đã được xóa');
  await andReload(d, () => d.page.locator('#account-ok').click());
  await expect(chip(d)).toHaveText('👤');
  expect(await scopes(d)).toEqual([]);
  expect(server.head('mai@example.test')).toBeNull();
  // The other device, not told, writes on: nothing comes back, and it can remove its copy.
  await toggle(other);
  await expect(other.page.locator('#account-remove')).toBeVisible({ timeout: 20_000 });
  expect(server.head('mai@example.test')).toBeNull();
  await andReload(other, () => other.page.locator('#account-remove').click());
  await expect(chip(other)).toHaveText('👤');
  expect(await scopes(other)).toEqual([]);
});

test('what is answered on an account reaches the server’s sums, once', async ({ browser }) => {
  const server = new FakeSupabase(), d = await taken(browser, server, 'mai@example.test');
  await d.p.key('Enter');
  const sums = () => server.data.rpc(server.id('mai@example.test'), 'load_learning', {}) as { data: { rows: { data: { attempts: number } }[] } };
  expect(sums().data.rows).toEqual([]);
  for (let i = 0; i < 40 && !sums().data.rows.length; i++) { await d.p.answer(); await d.page.waitForTimeout(100); }
  await synced(d);
  expect(sums().data.rows.length).toBeGreaterThan(0);
  expect(await stored(d, 'stolen-words-learning')).toBeNull();
  expect(d.p.errors).toEqual([]);
});

test('on a phone the account button and window cover nothing and fit', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await d.page.setViewportSize({ width: 390, height: 844 });
  await d.p.key('Enter');
  const apart = async (one: string, two: string): Promise<void> => {
    const [a, b] = [(await d.page.locator(one).boundingBox())!, (await d.page.locator(two).boundingBox())!];
    expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y, `${one} and ${two} overlap`).toBe(true);
  };
  await apart('#bAccount', '#top'); await apart('#bAccount', '#place');
  await d.p.shot('account-chip-phone');
  await signIn(d, 'mai@example.test');
  const window = (await box(d).boundingBox())!;
  expect(window.x).toBeGreaterThanOrEqual(0); expect(window.x + window.width).toBeLessThanOrEqual(390);
  await d.p.shot('account-offer-phone');
  await andReload(d, () => d.page.locator('#account-take').click());
  await synced(d);
  await chip(d).click();
  await d.p.shot('account-panel-phone');
});
