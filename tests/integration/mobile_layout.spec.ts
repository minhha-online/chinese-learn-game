// The tutorial on a touch phone, upright and on its side (docs/mobile-app-and-offline.md, M08): the listening test and the
// writing sheet can be used with a finger, and stay usable when the phone is turned in the middle of a character.
import { expect, test, type Page } from '@playwright/test';
import { Player, strokes } from './player';

type Size = { width: number; height: number };
const SIZES: Size[] = [{ width: 320, height: 568 }, { width: 568, height: 320 }, { width: 390, height: 844 }, { width: 844, height: 390 }];

/** One stroke with a finger. */
async function swipe(page: Page, line: [number, number][]): Promise<void> {
  const box = (await page.locator('#sheet canvas').boundingBox())!, finger = await page.context().newCDPSession(page);
  const at = ([x, y]: [number, number]) => [{ x: box.x + x / 1024 * box.width, y: box.y + (900 - y) / 1024 * box.height }];
  await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(line[0]) });
  for (let i = 1; i < line.length; i++) for (const t of [.5, 1]) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    await finger.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at([ax + (bx - ax) * t, ay + (by - ay) * t]) });
  }
  await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await finger.detach();
}

/** What is on the screen in full and not under something else. */
async function reachable(page: Page, selector: string): Promise<void> {
  for (const one of await page.locator(selector).all()) {
    expect(await one.evaluate(e => {
      const r = e.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && (top === e || e.contains(top));
    }), `${selector} at ${JSON.stringify(page.viewportSize())}`).toBe(true);
  }
}

for (const size of SIZES) {
  test(`listening and writing by touch on a ${size.width}×${size.height} phone, turned halfway through`, async ({ browser }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true }), page = await context.newPage(), player = new Player(page);
    await player.open('scene=play&render=cheap');
    for (let i = 0; i < 40 && (await player.state()).kind !== 'listen'; i++) await player.answer();
    await reachable(page, '#btns button');
    const again = page.locator('#btns button').first();
    await again.tap();
    for (let i = 0; i < 60 && !(await player.state()).pad; i++) await player.answer();
    const usable = async (): Promise<void> => {
      // Wide enough for a finger: a smaller sheet cannot be written on.
      expect((await page.locator('#sheet canvas').boundingBox())!.width, JSON.stringify(page.viewportSize())).toBeGreaterThanOrEqual(180);
      await reachable(page, '#sheet canvas');
      await reachable(page, '#btns button');
    };
    await usable();
    const pad = (await player.state()).pad!;
    await swipe(page, strokes(pad.ch)[pad.next]);
    await player.wait(30);
    expect((await player.state()).strokes).toBe(1);
    await page.setViewportSize({ width: size.height, height: size.width });
    await player.wait(2);
    await usable();
    for (let k = 0; k < 40; k++) {
      const s = await player.state();
      if (!s.pad || s.solved) break;
      if (s.pad.mode === 'fade' && s.strokes === 0) await player.wait(400);
      await swipe(page, strokes(s.pad.ch)[s.pad.next]);
      await player.wait(30);
    }
    const end = await player.state();
    expect(end.solved || !end.pad).toBe(true);
    expect(player.errors).toEqual([]);
    await page.screenshot({ path: `${process.env.SHOTS ?? 'test-results/shots'}/written-${size.width}x${size.height}.png` });
    await context.close();
  });
}
