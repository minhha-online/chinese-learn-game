// The Morning Gate and the words that got away.
import { expect, test } from '@playwright/test';
import { Player } from './player';
import { IDS, putSave, record, saveOf } from './saves';

/** Pictures to look at; EVIDENCE=production/qa/evidence/<name> keeps them. */
const SHOTS = process.env.EVIDENCE ?? 'test-results/shots';
test.setTimeout(90_000);

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`on a later day the gate asks once for each word (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await putSave(page, saveOf());
    const p = new Player(page), kinds: string[] = [];
    await p.open('scene=play');
    expect((await p.state()).quest).toBe('gate');
    await p.key('Enter', 90);
    for (let i = 0; i < 12; i++) {
      const s = await p.state();
      if (s.quest === 'gateEnd') break;
      kinds.push(s.kind);
      await p.look(); await page.screenshot({ path: `${SHOTS}/gate-${name}-${i + 1}-${s.kind}.jpg` });
      if (i === 0) {
        // One wrong answer: the gate goes on all the same.
        await p.walkTo(s.targets.findIndex(t => !t.right));
        expect(await p.state()).toMatchObject({ solved: true, failed: true });
        await p.key('Enter');
      } else await p.answer();
      await p.wait(60);
    }
    await p.look(); await page.screenshot({ path: `${SHOTS}/gate-${name}-end.jpg` });
    expect(kinds).toHaveLength(8);
    expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
    const save = await p.save(), all = Object.values(save.words);
    expect(save.gates).toMatchObject([{ asked: 8, right: 7 }]);
    expect(all.filter(w => (w.remembered as number) > 0)).toHaveLength(7);
    expect(all.filter(w => w.escaped)).toHaveLength(1);
    await p.key('Enter', 90);
    expect((await p.state()).quest).toBe('free');
    expect(p.errors).toEqual([]);
  });
}

test('the gate asks only once a day, and can be passed by', async ({ page }) => {
  await putSave(page, saveOf());
  const p = new Player(page);
  await p.open('scene=play');
  await p.key('KeyG', 60);
  expect((await p.state()).quest).toBe('free');
  await p.open('scene=play');
  expect((await p.state()).quest).toBe('free');
});

test('a word that got away comes back in another kind of test and can be won back', async ({ page }) => {
  await putSave(page, saveOf({ day: 99999, words: { [IDS.想]: record({ escaped: true, misses: 2, missed_in: 'T9' }) } }));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await p.walkTo(0);
  await p.wait(90);
  const s = await p.state();
  expect(s.quest).not.toBe('free');
  expect(s.kind).not.toBe('T9');
  await p.look(); await page.screenshot({ path: `${SHOTS}/chase.jpg` });
  await p.answer();
  await p.until('free', 5);
  expect((await p.save()).words[IDS.想].escaped).toBe(false);
});

test('a trial of tomorrow asks at the gate and leaves the real progress alone', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play');
  await p.until('fetch');
  const before = await p.save();
  await page.evaluate(() => { location.hash = 'day-1'; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('gate');
  await p.key('KeyG', 60);
  expect(await p.save()).toEqual(before);
});

test('a broken save does not stop the game', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('stolen-words', '{"v":1,"words":{"hsk1_0193":7'));
  const p = new Player(page);
  await p.open('scene=play');
  expect((await p.state()).quest).toBe('intro');
  expect(p.errors).toEqual([]);
});
