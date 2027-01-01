// X05 in the built game: the title offers lighter graphics, the choice stays on the device, and the game plays the same.
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';

test.setTimeout(120_000);
const look = (page: Page): Promise<{ width: number; smooth: boolean; kept: string | null }> => page.evaluate(() => {
  const c = document.getElementById('game') as HTMLCanvasElement, gl = c.getContext('webgl2')!;
  return { width: c.width, smooth: gl.getContextAttributes()!.antialias!, kept: localStorage.getItem('stolen-words-graphics') };
});
const ready = (page: Page): Promise<void> => expect.poll(() => page.evaluate(() => typeof window.game?.step).catch(() => ''), { timeout: 30_000 }).toBe('function');

test.use({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3 });

test('lighter graphics are chosen on the title, kept, and undone', async ({ page }) => {
  const p = new Player(page);
  await p.open('');
  await p.wait(5);
  const button = page.locator('#bGraphics');
  await expect(button).toHaveText('Đồ họa nhẹ: tắt');
  expect(await look(page)).toEqual({ width: 585, smooth: true, kept: null });
  await p.shot('x05-title');

  await button.click();
  await expect(button).toHaveText('Đồ họa nhẹ: bật', { timeout: 30_000 });
  await ready(page);
  expect(await look(page)).toEqual({ width: 390, smooth: false, kept: 'lite' });
  // The game starts and plays as it did.
  await p.key('Enter');
  expect((await p.state()).quest).toBe('intro');
  await p.answer();
  await p.shot('x05-lite-play');

  await page.reload(); await ready(page); await p.wait(5);
  await button.click();
  await expect(button).toHaveText('Đồ họa nhẹ: tắt', { timeout: 30_000 });
  await ready(page);
  expect(await look(page)).toMatchObject({ width: 585, smooth: true, kept: 'standard' });
  expect(p.errors).toEqual([]);
});
