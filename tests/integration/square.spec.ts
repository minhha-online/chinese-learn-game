// The village square, played from start to end in the single-file build.
import { expect, test } from '@playwright/test';
import { Player } from './player';

/** Pictures to look at; EVIDENCE=production/qa/evidence/<name> keeps them. */
const SHOTS = process.env.EVIDENCE ?? 'test-results/shots';
test.setTimeout(90_000);

test('the game opens on its title and starts @boot', async ({ page }) => {
  const p = new Player(page);
  await p.open('render=full'); // the one check that always draws with shadows, as players see it
  expect(await page.evaluate(() => window.game!.scene)).toBe('title');
  await page.screenshot({ path: `${SHOTS}/title.jpg` });
  await p.key('Enter');
  expect((await p.state()).quest).toBe('intro');
  expect(p.errors).toEqual([]);
});

test('the whole story: five kinds of test, progress saved by word id', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play');
  let seen = '';
  for (let i = 0; i < 50; i++) {
    const s = await p.state();
    const name = s.quest + (s.pad ? `-${s.pad.mode}` : '');
    if (name !== seen) { seen = name; await p.wait(70); await page.screenshot({ path: `${SHOTS}/square-${name}.jpg` }); }
    if (s.quest === 'free') break;
    await p.answer();
  }
  expect((await p.state()).quest).toBe('free');
  expect(new Set(p.kinds.map(k => k.split(':')[1]))).toEqual(new Set(['T5', 'T8', 'T9', 'T12', 'T13']));
  const save = await p.save(), water = save.words.hsk1_0193;
  expect(Object.keys(save.words).every(id => /^hsk1_\d{4}$/.test(id))).toBe(true);
  expect(water).toMatchObject({ met: true, misses: 0, remembered: 0 });
  expect(water.used).toBeGreaterThan(0);
  const said = await page.evaluate(() => window.game!.events as string[]);
  expect(said).toContain('say 水');
  expect(said.filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

test('a reload goes on from the same step', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play');
  await p.until('fetch');
  await p.open('scene=play');
  expect((await p.state()).quest).toBe('fetch');
});

test('two open tabs: the older one keeps what the newer one learned', async ({ page, context }) => {
  const older = new Player(page), newer = new Player(await context.newPage());
  await older.open('scene=play');
  await newer.open('scene=play');
  await newer.until('fetch');
  const before = await newer.save();
  expect(Object.keys(before.words).length).toBeGreaterThan(0);
  await older.wait(1);
  await older.key('KeyL'); // any save from the older tab
  expect(await older.save()).toEqual({ ...before, lang: 'en' });
  expect([...older.errors, ...newer.errors]).toEqual([]);
});

test('the same seed plays the same', async ({ page, context }) => {
  const run = async (p: Player): Promise<string> => { await p.open('scene=play'); await p.until('ink'); return JSON.stringify(await p.state()); };
  const first = await run(new Player(page));
  await page.evaluate(() => localStorage.clear());
  expect(await run(new Player(await context.newPage()))).toBe(first);
});

test('a wrong sign is not marked right, and the player tries again', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play');
  await p.until('signs');
  await p.walkTo((await p.state()).targets.findIndex(t => !t.right));
  const s = await p.state();
  expect(s).toMatchObject({ quest: 'signs', solved: false });
  expect(s.miss).toBeGreaterThan(0);
  await p.answer();
  await p.until('fetch');
});

test('writing from memory shows no trace of the answer', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play');
  await p.until('bowl');
  await p.wait(30);
  expect((await p.state()).pad).toMatchObject({ ch: '水', mode: 'blank' });
  await expect(page.locator('body')).not.toContainText('水');
  const dark = await page.locator('#sheet canvas').evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] < 150 && d[i + 3] > 100) n++;
    return n;
  });
  expect(dark).toBe(0);
});

test('English shows no Vietnamese in the story', async ({ page }) => {
  const p = new Player(page);
  await p.open('lang=en');
  const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  await p.key('Enter');
  for (let i = 0; i < 50; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 'free') break;
    await p.answer();
  }
  expect(found).toEqual([]);
});
