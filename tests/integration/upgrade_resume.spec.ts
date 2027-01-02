// M07 of docs/mobile-app-and-offline.md: the game is left and comes back, as with another app, the lock button or a call,
// or is closed and opened again. In Chromium only: the leaving is imitated.
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player, strokes } from './player';

test.describe.configure({ timeout: 180_000 });

/** Keeps the game's sound context where a check can see it, and lets a check hide the page. */
async function watch(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { AudioContext: typeof AudioContext; ac?: AudioContext; hidden_?: boolean };
    const Real = w.AudioContext;
    w.AudioContext = class extends Real { constructor() { super(); w.ac = this; } };
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => w.hidden_ ? 'hidden' : 'visible' });
  });
}
const leave = (page: Page, hidden: boolean) => page.evaluate(h => { (window as unknown as { hidden_: boolean }).hidden_ = h; document.dispatchEvent(new Event('visibilitychange')); }, hidden);
const sound = (page: Page) => page.evaluate(() => (window as unknown as { ac?: AudioContext }).ac?.state);
const stored = (page: Page) => page.evaluate(k => localStorage.getItem(k) ?? '', KEY);

async function begin(page: Page): Promise<Player> {
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(5);
  return p;
}
/** Closes the page, as when the system ends the app, and opens the game again on the same device. */
async function reopen(p: Player): Promise<Player> {
  const context = p.page.context();
  await p.page.close();
  return begin(await context.newPage());
}
/** Plays on until the sheet asks for writing. */
async function toWriting(p: Player): Promise<void> {
  for (let i = 0; i < 60 && !(await p.state()).pad; i++) await p.answer();
  expect((await p.state()).pad).not.toBeNull();
}

test('leaving the game stops the sound, and it comes back with the game', async ({ page }) => {
  await watch(page);
  const p = await begin(page);
  await page.mouse.click(5, 300);
  await expect.poll(() => sound(page)).toBe('running');
  await leave(page, true);
  await expect.poll(() => sound(page)).toBe('suspended');
  await leave(page, false);
  await expect.poll(() => sound(page)).toBe('running');
  expect(p.errors).toEqual([]);
});

test('a key that was down when the game was left does not go on walking', async ({ page }) => {
  await watch(page);
  const p = await begin(page);
  for (let i = 0; i < 60 && (await p.state()).quest !== 'free'; i++) await p.answer();
  await page.evaluate(() => { window.game!.hold('KeyS', true); window.game!.step(10, false); });
  await leave(page, true);
  await leave(page, false);
  const before = await p.state();
  await p.wait(60);
  const after = await p.state();
  expect([after.x, after.z]).toEqual([before.x, before.z]);
});

test('a stroke that was broken off costs nothing, and the writing is taken up again', async ({ page }) => {
  const p = await begin(page);
  await toWriting(p);
  const before = await p.state(), saved = await stored(page);
  const line = strokes(before.pad!.ch)[before.pad!.next];
  const box = (await page.locator('#sheet canvas').boundingBox())!;
  const at = ([x, y]: [number, number]): [number, number] => [box.x + x / 1024 * box.width, box.y + (900 - y) / 1024 * box.height];
  // The system takes the finger away in the middle of the stroke.
  await page.mouse.move(...at(line[0]));
  await page.mouse.down();
  await page.mouse.move(...at(line[1]), { steps: 3 });
  await page.locator('#sheet canvas').dispatchEvent('pointercancel');
  await page.mouse.up();
  await p.wait(30);
  expect(await p.state()).toMatchObject({ quest: before.quest, strokes: before.strokes, miss: before.miss, failed: before.failed });
  // And the app is closed in the middle of the next one.
  await page.mouse.move(...at(line[0]));
  await page.mouse.down();
  await page.mouse.move(...at(line[1]), { steps: 3 });
  const again = await reopen(p);
  // The game goes on from the step it saved, which in the opening is the one before the writing (SAFE, src/stages/square.ts).
  expect((await again.state()).quest).toBe((JSON.parse(saved) as { at: { square: string } }).at.square);
  expect(await stored(again.page)).toBe(saved);
  await toWriting(again);
  expect((await again.state()).quest).toBe(before.quest);
  await again.write();
  expect(again.errors).toEqual([]);
});

test('an answer that was accepted is kept once, however often the game is closed after it', async ({ page }) => {
  let p = await begin(page);
  for (let i = 0; i < 4; i++) await p.answer();
  // Answer the step that stands, and close before going on.
  for (let i = 0; i < 40; i++) {
    const s = await p.state();
    if (s.solved) break;
    if (s.pad) await p.write();
    else if (s.targets.length) await p.walkTo(s.targets.findIndex(t => t.right));
    else await p.key('Enter');
  }
  expect((await p.state()).solved).toBeTruthy();
  const kept = JSON.parse(await stored(p.page)) as { words: object; at: object };
  for (let i = 0; i < 2; i++) {
    p = await reopen(p);
    const now = JSON.parse(await stored(p.page)) as { words: object; at: object };
    expect(now.words).toEqual(kept.words);
    expect(now.at).toEqual(kept.at);
  }
  // The game can be played on from there.
  const back = (await p.state()).quest;
  for (let i = 0; i < 20 && (await p.state()).quest === back; i++) await p.answer();
  expect((await p.state()).quest).not.toBe(back);
  expect(p.errors).toEqual([]);
});
