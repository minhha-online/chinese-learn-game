// Saves as the game wrote them before the stages were moved into folders of their own (docs/stage-migration-plan.md, 0.2). They are made up; no player's save is here.
// Whatever moves, each must open where it was left with nothing learned lost. Never change a save in old_saves.json to make this pass.
import { expect, test, type Page } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { KEY, Player } from './player';
import { putSave } from './saves';

type Stored = { at: Record<string, string>; words: object; skills: object; gates: object; lang: string; day: number };
/** The day in a save that is not older than today, so the Morning Gate is shut. */
const today = (save: Stored): Stored => ({ ...save, day: 99999 });
const read = (page: Page, key = KEY): Promise<Stored> => page.evaluate(k => JSON.parse(localStorage.getItem(k)!) as never, key);
/** What may never change by opening the game. An ending adds words of its own, and the day becomes today. */
const learned = ({ words, skills, gates, lang }: Stored): object => ({ words, skills, gates, lang });
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const again = async (p: Player): Promise<void> => { await p.page.reload(); await expect.poll(() => p.page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(5); };
async function play(page: Page, save: object): Promise<Player> { await putSave(page, today(save)); const p = new Player(page); await p.open('scene=play&render=cheap'); await p.wait(5); return p; }
/** Walks to the old villager by the well. */
async function toStory(p: Player): Promise<void> {
  const i = (await p.state()).targets.findIndex(t => t.id === 'story'); expect(i, 'the old villager waits').toBeGreaterThanOrEqual(0);
  await p.walkTo(i); for (let k = 0; k < 20 && await quest(p) === 'free'; k++) await p.wait(40);
}

for (const [name, old] of Object.entries(OLD) as [string, { quest: string | null; story?: string; save: Stored }][]) test(`an old save opens where it was left: ${name}`, async ({ page }) => {
  const p = await play(page, old.save), at = await quest(p); if (old.quest) expect(at).toBe(old.quest); else expect(at).not.toBe('free');
  for (let i = 0; i < 2; i++) { const s = await read(page); expect(s).toMatchObject(learned(old.save)); const { boss: _, ...place } = old.save.at; expect(s.at).toMatchObject(place); // the cinema opens in its lobby
    await again(p); expect(await quest(p)).toBe(at); }
  if (old.story) { await toStory(p); expect(await quest(p)).toBe(old.story); }
  expect(p.errors).toEqual([]);
});

test('a chapter that was left goes on from the same step to its end', async ({ page }) => {
  const { save } = OLD['in the middle of Stage 31'], p = await play(page, save); await p.until('l3s31b_end', 90);
  const s = await read(page); expect(s.at.picnic).toBe('l3s31b_end'); expect(Object.keys(s.words)).toEqual(expect.arrayContaining(Object.keys(save.words))); expect(p.errors).toEqual([]);
});

test('the end that was the last one leads home and back, never to the first picnic', async ({ page }) => {
  const p = await play(page, OLD['at the end that was the last on 2026-12-31'].save); await page.getByRole('button', { name: 'Nghỉ, về làng' }).click(); await p.wait(5); expect(await quest(p)).toBe('free');
  const { picnic } = (await read(page)).at; expect(picnic).not.toBe('pc_intro'); await toStory(p); expect(await quest(p)).toBe(picnic); expect(p.errors).toEqual([]);
});

test('a trial keeps a save of its own and leaves the real one alone', async ({ page }) => {
  const { save } = OLD['in the middle of Stage 31'], trial = { ...save, at: { ...save.at, picnic: 'l3s31c_intro' } };
  await page.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [`${KEY}-picnic`, JSON.stringify(today(trial))]);
  await putSave(page, today(save)); const p = new Player(page); await p.open('scene=play&render=cheap#picnic'); await p.wait(5);
  expect(await quest(p)).toBe('l3s31c_intro'); await p.answer(); expect(await quest(p)).not.toBe('l3s31c_intro');
  expect(await read(page)).toEqual(today(save)); expect((await read(page, `${KEY}-picnic`)).at.picnic).toBe(await quest(p)); expect(p.errors).toEqual([]);
});
