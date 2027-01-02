// Finding one's way in the village (docs/word-review-plan.md, P3), on a phone a beginner holds upright.
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';
import { putSave, record } from './saves';

const PHONE = { width: 360, height: 640 };
test.use({ viewport: PHONE, hasTouch: true });

/** Where the panel begins: what is to be seen has to be above it. */
const panelTop = (page: Page): Promise<number> => page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);

// P3.1: the first obstacle found. The listening test asked for one of three things, and showed none of them.
test('P3.1: the first listening test shows all three things it asks about, and a tap on the right one answers', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.until('listen');
  await p.wait(150);
  await p.shot('p31-listen');
  const s = await p.state(), low = await panelTop(page);
  expect(s.targets.map(t => t.id).sort()).toEqual(['bucket', 'buns', 'tea']);
  for (const t of s.targets) {
    expect(t.at, t.id).not.toBeNull();
    expect(t.at!.x, t.id).toBeGreaterThan(20);
    expect(t.at!.x, t.id).toBeLessThan(PHONE.width - 20);
    expect(t.at!.y, t.id).toBeGreaterThan(60);
    expect(t.at!.y, t.id).toBeLessThan(low);
  }
  await expect(page.locator('.arrow:visible')).toHaveCount(0);
  const water = s.targets.find(t => t.id === 'bucket')!.at!;
  await page.touchscreen.tap(water.x, water.y);
  for (let i = 0; i < 20 && !(await p.state()).solved; i++) await p.wait(30);
  expect(await p.state()).toMatchObject({ quest: 'listen', solved: true, miss: 0 });
  expect(p.errors).toEqual([]);
});

// An arrow under the buttons at the top cannot be tapped, and one on the panel hides what is written there.
test('P3.1: no edge arrow is under the buttons at the top, or on the panel', async ({ page }) => {
  await putSave(page, { v: 1, lang: 'vi', day: 99999, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: { hsk1_0193: record({ due: 99999 }) } });
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  let stacked = 0;
  // Turning the view on the spot moves the places out of sight, to one side or the other.
  for (let turn = 0; turn < 10; turn++) {
    const over = await page.evaluate(() => {
      const bars = ['place', 'bLang', 'bMute', 'bBook'].map(id => document.getElementById(id)).filter(e => !!e).map(e => e!.getBoundingClientRect());
      const arrows = [...document.querySelectorAll<HTMLElement>('.arrow')].filter(a => !a.hidden).map(a => a.getBoundingClientRect());
      const low = [document.getElementById('panel')!, ...document.querySelectorAll('#panel .aside button')].map(e => e.getBoundingClientRect()).filter(r => r.height);
      const hits = (list: DOMRect[]): number => arrows.filter(a => list.some(b => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)).length;
      return { n: arrows.length, under: hits(bars), onPanel: hits(low) };
    });
    expect(over, `turn ${turn}, ${over.n} arrows`).toMatchObject({ under: 0, onPanel: 0 });
    stacked = Math.max(stacked, over.n);
    await page.mouse.move(60, 250); await page.mouse.down(); await page.mouse.move(160, 250, { steps: 4 }); await page.mouse.up();
    await p.wait(3);
  }
  expect(stacked, 'several arrows were out at once').toBeGreaterThan(2);
  expect(p.errors).toEqual([]);
});
