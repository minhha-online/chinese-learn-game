// With every walk on, as players have it, their buttons fold into one, and unfolded the row stays inside the screen.
import { expect, test } from '@playwright/test';
import { Player } from './player';
import { putSave, record } from './saves';

const WORDS = ['hsk1_0193', 'hsk1_0017', 'hsk1_0008', 'hsk1_0097', 'hsk3_0151', 'hsk1_0024', 'hsk1_0232', 'hsk1_0174', 'hsk1_0225'];

for (const [name, width, height] of [['a phone', 360, 640], ['a phone on its side', 740, 360], ['a computer', 1280, 720]] as const)
  test(`the walks fold into one button and unfold inside the screen, on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await putSave(page, { v: 1, lang: 'vi', day: 99999, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: Object.fromEntries(WORDS.map(w => [w, record({ due: 99999 })])) });
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    await p.wait(60);
    const row = page.locator('#panel .aside button:visible'), more = row.filter({ hasText: 'Dạo làng' });
    const inside = async (): Promise<void> => {
      for (const b of await row.all()) {
        const r = (await b.boundingBox())!;
        expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(width); expect(r.y).toBeGreaterThanOrEqual(0);
      }
    };
    await expect(more).toHaveCount(1);
    await expect(row.filter({ hasText: 'Về nhà' })).toHaveCount(0);
    await inside();
    await more.click();
    for (const walk of ['Giúp pha trà', 'Vào quán trà', 'Đổi sang', 'Con mương', 'Cổng vườn', 'Phiến đá cầu', 'Giá đèn', 'Tấm biển cũ', 'Bán bánh bao', 'Về nhà', 'Bếp', 'Mảnh vườn'])
      await expect(row.filter({ hasText: walk })).toHaveCount(1);
    await inside();
    await p.wait(10); await p.look();
    await page.screenshot({ path: `test-results/shots/walks-all-${width}.png` });
    await row.filter({ hasText: 'Thu gọn' }).click();
    await expect(more).toHaveCount(1);
    await more.click();
    await row.filter({ hasText: 'Bếp' }).click();
    expect((await p.state()).quest).toBe('walk_cook');
    expect(p.errors).toEqual([]);
  });
