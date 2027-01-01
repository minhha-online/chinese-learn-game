// X01 in the built game: an account's answer to a choice among words says which word was chosen, and the server takes it.
// Needs dist-accounts/ (npm run build:accounts).
import { expect, test } from '@playwright/test';
import { FakeSupabase } from '../support/fake_supabase';
import { andReload, chip, closeDevices, device, signIn, type Device } from './accounts_player';
import OLD from './old_saves.json' with { type: 'json' };

const { save: saved } = OLD['in the middle of Stage 31'];
// At a story scene, where the book hides nothing.
const GUEST = JSON.stringify({ ...saved, lang: 'vi', day: 99999, at: { ...saved.at, picnic: 'l3s31b_intro' } });
type Event = { type: string; word: string; ok?: boolean; selected?: string; offered?: string[]; context?: string };

test.describe.configure({ timeout: 240_000 });
test.afterEach(closeDevices);

test('the word chosen in the book’s sentences reaches the server, and a miss names it', async ({ browser }) => {
  const server = new FakeSupabase(), d: Device = await device(browser, server, GUEST), page = d.page;
  await signIn(d, 'an@example.test');
  await andReload(d, () => page.locator('#account-take').click());
  await expect(chip(d)).toHaveText('☁ ✓', { timeout: 20_000 });

  await d.p.key('Enter');
  await page.keyboard.press('KeyJ');
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await page.locator('#book [data-drill="sentence"]').click();
  await page.locator('#book [data-choice]:not([data-answer])').first().click();
  await page.locator('#book button.on').click();
  await page.locator('#book [data-choice][data-answer]').click();

  const chosen = (): Event[] => ([...server.data.account(server.id('an@example.test')).events.values()] as Event[]).filter(e => e.context === 'book.sentence');
  await expect.poll(() => chosen().length, { timeout: 60_000 }).toBe(2);
  const miss = chosen().find(e => !e.ok)!, right = chosen().find(e => e.ok)!;
  expect(miss.offered).toContain(miss.word);
  expect(miss.offered).toContain(miss.selected);
  expect(miss.selected).not.toBe(miss.word);
  expect(right.selected).toBe(right.word);
  for (const id of [...miss.offered!, ...right.offered!]) expect(id).toMatch(/^hsk\d_\d{4}$/);
  expect(d.p.errors).toEqual([]);
});

test('a word caught at the gate is noted with the runners it was chosen among', async ({ browser }) => {
  const today = Math.floor(Date.now() / 86_400_000);
  // Every word of the save is due, so the gate has its ten, and some of them run about (T4).
  const words = Object.fromEntries(Object.entries(saved.words).map(([id, r]) => [id, { ...r, kinds: [], escaped: false, last: today - 1, due: today }]));
  const server = new FakeSupabase(), d = await device(browser, server, JSON.stringify({ ...saved, lang: 'vi', words, day: today - 1, at: { ...saved.at, picnic: 'l3s31b_intro' } }));
  await signIn(d, 'lin@example.test');
  await andReload(d, () => d.page.locator('#account-take').click());
  await expect(chip(d)).toHaveText('☁ ✓', { timeout: 20_000 });
  await d.p.key('Enter');
  expect((await d.p.state()).quest).toBe('gate');
  await d.p.until('gateEnd');

  const caught = (): Event[] => ([...server.data.account(server.id('lin@example.test')).events.values()] as Event[]).filter(e => e.context === 'gate.T4');
  await expect.poll(() => caught().length, { timeout: 60_000 }).toBeGreaterThan(0);
  for (const e of caught()) {
    expect(e.selected).toBe(e.word);
    expect(e.offered!.length).toBeGreaterThan(1);
    expect(e.offered).toContain(e.word);
  }
  expect(d.p.errors).toEqual([]);
});
