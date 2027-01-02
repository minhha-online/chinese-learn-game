// M02 of docs/mobile-app-and-offline.md: the right learner goes on where they were, and nobody else sees it.
// Test accounts on a stand-in server and made-up saves. Needs npm run build:accounts.
import { expect, test } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { FakeSupabase } from '../support/fake_supabase';
import { andReload, box, chip, closeDevices, device, ready, reload, signIn, type Device } from './accounts_player';

const GUEST = JSON.stringify({ ...OLD['in the middle of Stage 31'].save, lang: 'vi', day: 99999 });

test.describe.configure({ timeout: 180_000 });
test.afterEach(closeDevices);

const synced = (d: Device) => expect(chip(d)).toHaveText('☁ ✓', { timeout: 30_000 });
const quest = (d: Device) => d.p.state().then(s => s.quest);
const game = (server: FakeSupabase, email: string) => server.head(email)!.snapshot.game as { lang: string };
const lang = (d: Device): Promise<string> => d.page.evaluate(() => document.documentElement.lang);
/** Writes something: the language is part of the save. */
const toggle = async (d: Device): Promise<void> => { if (await d.page.evaluate(() => window.game!.scene) === 'title') await d.p.key('Enter'); await d.page.locator('#bLang').click(); };

/** A signed-in player who has taken the device's adventure and gone one step on. */
async function player(d: Device, email: string): Promise<string> {
  await signIn(d, email);
  await andReload(d, () => d.page.locator('#account-take').click());
  await synced(d);
  await d.p.key('Enter');
  const before = await quest(d);
  for (let i = 0; i < 40 && (await quest(d)) === before; i++) await d.p.answer();
  expect(await quest(d)).not.toBe(before);
  await synced(d);
  return quest(d);
}

test('a signed-in player who starts without the server goes on at the same step', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  const reached = await player(d, 'mai@example.test');
  server.cut.add(d.context);
  await reload(d);
  await d.p.key('Enter');
  expect(await quest(d)).toBe(reached);
  await expect(chip(d)).not.toHaveText('👤');
});

test('an ended sign-in shows nothing of the first learner to a second, and loses nothing of theirs', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  const reached = await player(d, 'mai@example.test');
  // Played without a connection: this change is on the device only.
  server.cut.add(d.context);
  await toggle(d);
  expect(game(server, 'mai@example.test').lang).toBe('vi');
  // The sign-in is gone from this browser when the game is next opened, without anybody having signed out.
  await d.page.evaluate(() => localStorage.removeItem('stolen-words-auth'));
  server.cut.delete(d.context);
  await d.page.reload();
  await expect(d.page.locator('#account-guest')).toBeVisible({ timeout: 60_000 });
  await d.page.locator('#account-guest').click();
  await ready(d);
  await expect(chip(d)).toHaveText('👤');
  expect(await lang(d)).toBe('vi');

  // A second learner on the same device starts from nothing.
  await signIn(d, 'lan@example.test');
  await synced(d);
  expect(await lang(d)).toBe('vi');
  await d.p.key('Enter');
  expect(await quest(d)).not.toBe(reached);
  await chip(d).click();
  await andReload(d, () => d.page.locator('#account-signout').click());

  // The first comes back: their step, and the change that had not been sent.
  await signIn(d, 'mai@example.test');
  await synced(d);
  expect(await lang(d)).toBe('en');
  await d.p.key('Enter');
  expect(await quest(d)).toBe(reached);
  expect(game(server, 'mai@example.test').lang).toBe('en');
});

test('a signed-in player is told when the account cannot be opened, and is not shown a guest game as theirs', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  const reached = await player(d, 'mai@example.test');
  // The account's code does not arrive, as on a poor connection.
  await d.context.route('**/assets/boot-*.js', r => r.abort('internetdisconnected'));
  await d.page.reload();
  await expect(d.page.locator('#accountLost')).toBeVisible({ timeout: 60_000 });
  await expect(d.page.locator('#accountLost')).toContainText('mai@example.test');
  expect(await d.page.evaluate(() => typeof window.game?.step)).not.toBe('function');
  // Tried again with the connection back: their own step.
  await d.context.unroute('**/assets/boot-*.js');
  await andReload(d, () => d.page.locator('#accountRetry').click());
  await d.p.key('Enter');
  expect(await quest(d)).toBe(reached);
});

test('a guest is not stopped by account code that does not arrive, and a learner may choose to play as one', async ({ browser }) => {
  const server = new FakeSupabase(), d = await device(browser, server, GUEST);
  await d.context.route('**/assets/boot-*.js', r => r.abort('internetdisconnected'));
  await reload(d);
  await expect(d.page.locator('#accountLost')).toHaveCount(0);
  await d.context.unroute('**/assets/boot-*.js');
  await reload(d);
  await player(d, 'mai@example.test');
  await d.context.route('**/assets/boot-*.js', r => r.abort('internetdisconnected'));
  await d.page.reload();
  await d.page.locator('#accountAsGuest').click();
  await ready(d);
  await expect(d.page.locator('#accountLost')).toHaveCount(0);
});
