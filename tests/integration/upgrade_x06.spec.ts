// X06: the upgrades that are in the game, together with old saves and accounts (docs/upgrades/release.md).
// Needs dist/ and dist-accounts/ (npm run build, npm run build:accounts).
import { expect, test, type Page } from '@playwright/test';
import { FakeSupabase } from '../support/fake_supabase';
import { andReload, chip, closeDevices, device, signIn, type Device } from './accounts_player';
import OLD from './old_saves.json' with { type: 'json' };
import { KEY, Player } from './player';
import { putSave } from './saves';

const { save: saved } = OLD['in the middle of Stage 31'];
// At a story scene, where the book hides nothing.
const AT = { ...saved.at, picnic: 'l3s31b_intro' };
const today = Math.round(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86_400_000).toString(36);
const miss = (q: string): string => `${q},1_0116,r,0,${today},1_0115,1_0115+1_0116,gate.T4`;
const MIXED = `F${today};${miss('aa')};${miss('bb')}`;

const report = async (page: Page): Promise<void> => {
  await page.keyboard.press('KeyJ');
  await page.getByRole('button', { name: 'Hành trình' }).click();
  await page.getByRole('button', { name: 'Bảy ngày vừa qua' }).click();
  await expect(page.locator('#book .u09')).toBeVisible();
};

test.describe.configure({ timeout: 240_000 });
test.afterEach(closeDevices);

test('a returning player with an old save gets an empty report, with nothing made up and nothing changed', async ({ page }) => {
  await putSave(page, { ...saved, lang: 'vi', day: 99999, at: AT });
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(5);
  const before = await p.save();
  await report(page);
  const panel = page.locator('#book .u09');
  await expect(panel).toContainText('Chưa có dữ liệu.');
  await expect(panel.locator('.pair')).toHaveCount(0);
  const after = await p.save();
  expect(after.words).toEqual(before.words);
  expect(after.at.recent).toBeUndefined();
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toContain('l3s31b_intro');
  expect(p.errors).toEqual([]);
});

test('recent answers go with the account to another device, and stay with it on a shared one', async ({ browser }) => {
  const server = new FakeSupabase();
  const guest = JSON.stringify({ ...saved, lang: 'vi', day: 99999, at: { ...AT, recent: MIXED } });
  const a: Device = await device(browser, server, guest);
  await signIn(a, 'an@example.test');
  await andReload(a, () => a.page.locator('#account-take').click());
  await expect(chip(a)).toHaveText('☁ ✓', { timeout: 20_000 });

  const b = await device(browser, server);
  await signIn(b, 'an@example.test');
  await expect(chip(b)).toHaveText('☁ ✓', { timeout: 20_000 });
  await b.p.key('Enter');
  await report(b.page);
  await expect(b.page.locator('#book .u09 .pair')).toHaveAttribute('aria-label', '买 → 卖');
  await b.page.keyboard.press('Escape');

  // Signed out, and then somebody else signs in: nothing of the first account is in their report.
  await chip(b).click();
  await andReload(b, () => b.page.locator('#account-signout').click());
  await signIn(b, 'lin@example.test');
  await expect(chip(b)).toHaveText('☁ ✓', { timeout: 20_000 });
  // Still at the title. A new account has no words, so there is no journey, and nothing of the first account with it.
  await b.page.getByRole('button', { name: 'Sổ từ của tôi' }).click();
  await expect(b.page.locator('#book')).toBeVisible();
  await expect(b.page.locator('#book .toJourney')).toHaveCount(0);
  await expect(b.page.locator('#book')).not.toContainText('买');
  const snapshot = server.head('lin@example.test')?.snapshot.game as { at: Record<string, string> } | undefined;
  expect(snapshot?.at.recent).toBeUndefined();
  expect([...a.p.errors, ...b.p.errors]).toEqual([]);
});
