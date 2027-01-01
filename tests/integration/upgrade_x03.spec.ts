// X03 in the built game: the village shows flowers by the well and an awning over the stall once they are earned.
import { expect, test, type Page } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { Player } from './player';
import { putSave } from './saves';

test.setTimeout(240_000);
const remembered = async (p: Player): Promise<number> => ((await p.state()).place as { remembered: number }).remembered;
const { save } = OLD['resting in the village before the next chapter'];

async function play(page: Page, kept: object, query = 'scene=play&render=cheap'): Promise<Player> {
  await putSave(page, { ...kept, day: 99999 });
  const p = new Player(page);
  await p.open(query);
  await p.wait(30);
  return p;
}

test('a new player sees them only after the well’s story', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  for (let i = 0; i < 50 && (await p.state()).quest !== 'free'; i++) { expect(await remembered(p)).toBe(0); await p.answer(); }
  await p.wait(5);
  expect((await p.state()).quest).toBe('free');
  expect(await remembered(p)).toBe(1);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`a player who has finished the market comes back to both (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await play(page, { ...save, at: { ...save.at, market: 'done' } }, 'scene=play');
    expect((await p.state()).quest).toBe('free');
    expect(await remembered(p)).toBe(2);
    await p.shot(`x03-village-${name}`);
    // Playing the village's story again shows it as it was, and touches nothing of the market.
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('intro');
    expect(await remembered(p)).toBe(0);
    expect((await p.save()).at.market).toBe('done');
    expect(p.errors).toEqual([]);
  });
}
