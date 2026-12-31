// The Morning Gate and the words that are written the same, such as 得 de, dé and děi: an answer counts for the word that was asked about, and for no other.
import { expect, test } from '@playwright/test';
import { IDS, kept, visit } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
/** Every later entry of one character, as in 得:hsk3_0083, and the first entry of the same character. */
const TWINS = Object.entries(IDS).filter(([k]) => /^.:/.test(k)).map(([k, id]) => ({ id, first: IDS[k[0]] }));

test('an answer at the gate is noted for the entry that was asked about, and never for its twin', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s29a_intro' }), due = TWINS.slice(0, 10); // the gate asks for ten at most
  expect(due.length).toBeGreaterThan(5);
  await page.evaluate(({ k, ids }) => {
    const v = JSON.parse(localStorage.getItem(k)!), day = v.day;
    v.words = Object.fromEntries(ids.map(id => [id, { met: true, heard: 1, read: 1, used: 1, remembered: 0, kinds: [], streak: 0, misses: 0, missed_in: null, escaped: false, last: day - 1, due: day, step: 0 }])); v.day = day - 1;
    localStorage.setItem(k, JSON.stringify(v));
  }, { k: `${KEY}-picnic`, ids: due.map(d => d.id) });
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('gate');
  await p.until('gateEnd');
  const s = await kept(page, 'picnic');
  expect(due.filter(d => s.words[d.id].last < s.day).map(d => d.id), 'asked, but not noted').toEqual([]);
  expect(due.filter(d => !due.some(x => x.id === d.first) && s.words[d.first]).map(d => d.first), 'noted, but never asked').toEqual([]);
  expect(p.errors).toEqual([]);
});
