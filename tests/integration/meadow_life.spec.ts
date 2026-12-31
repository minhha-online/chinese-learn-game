// How the meadow that the stages share behaves, written down before it is taken out of Stage 9 (docs/stage-migration-plan.md, 3.1).
// Covered elsewhere: from the boss to the first picnic (boss.spec.ts), rest and return, another day and the last end (story.spec.ts, old_saves.spec.ts).
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(150_000);
const WON = { square: 'free', boss_open: '1', boss_done: '1', boss: 'bo_end' }, REST = 'Nghỉ, về làng', AGAIN = /^Chơi lại/;
type Stored = { at: Record<string, string>; skills: Record<string, string>; words: Record<string, object> };
async function play(page: Page, picnic: string, o: { skills?: Record<string, string>; hash?: string } = {}): Promise<Player> {
  const s = saveOf({ day: 99999 }) as { at: object; skills?: object }; s.at = { ...WON, here: 'picnic', picnic }; if (o.skills) s.skills = o.skills;
  await putSave(page, s); const p = new Player(page); await p.open(`scene=play&render=cheap${o.hash ?? ''}`); await p.wait(5); return p;
}
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const load = async (p: Player, picnic: string): Promise<void> => {
  await p.page.evaluate(x => { const s = JSON.parse(localStorage.getItem('stolen-words')!); s.at.picnic = x; s.at.here = 'picnic'; localStorage.setItem('stolen-words', JSON.stringify(s)); }, picnic);
  await p.page.reload(); await expect.poll(() => p.page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(5);
};
/** Who and what is on the meadow, and what can be walked to. Places on the screen are left out, as the camera may still be on its way. */
async function scene(p: Player): Promise<object> {
  await p.wait(200); const s = await p.state();
  return { there: Object.fromEntries(Object.entries(s.place as unknown as Record<string, unknown>).filter(([k]) => k !== 'fit' && k !== 'ear').map(([k, v]) => [k, typeof v === 'object' ? !!v : v])), targets: s.targets.map(t => [t.id, t.x, t.z]), pad: s.pad };
}
const rest = async (p: Player): Promise<void> => { await p.page.getByRole('button', { name: REST }).click(); await p.wait(5); };
async function back(p: Player): Promise<void> {
  const i = (await p.state()).targets.findIndex(t => t.id === 'story'); await p.walkTo(i); for (let k = 0; k < 20 && await quest(p) === 'free'; k++) await p.wait(40);
}

for (const [end, next] of [['pc_end', 'ft_intro'], ['na_end', 'nb_intro'], ['l3s31a_end', 'l3s31b_intro']]) test(`nothing of ${end} is left over in ${next}`, async ({ page }) => {
  const p = await play(page, next), fresh = await scene(p);
  await load(p, end); await p.answer(); expect(await quest(p)).toBe(next); expect(await scene(p)).toEqual(fresh); expect(p.errors).toEqual([]);
});

for (const id of ['ft_intro', 'l3s31b_intro']) test(`going home and back again and again leaves one of everything (${id})`, async ({ page }) => {
  const p = await play(page, id), first = await scene(p);
  for (let i = 0; i < 3; i++) { await rest(p); expect(await quest(p)).toBe('free'); expect((await p.save()).at).toMatchObject({ here: 'square', picnic: id }); await back(p); expect(await quest(p)).toBe(id); }
  expect(await scene(p)).toEqual(first); expect(p.errors).toEqual([]);
});

test('the support is fitted when a chapter begins, and kept until the next one does', async ({ page }) => {
  const p = await play(page, 'na_intro', { skills: { listen: '1111', read: '1111', write: '1111' } }), from = async (): Promise<string> => (await p.save()).at.picnic_from;
  expect(await from()).toBe('1111,1111,1111,0');
  await p.answer(); const on = await quest(p); expect(on).not.toBe('na_intro');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('stolen-words')!) as Stored; s.skills = { listen: '0000', read: '0000', write: '0000' }; localStorage.setItem('stolen-words', JSON.stringify(s)); });
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(5);
  expect(await quest(p)).toBe(on); expect(await from(), 'kept in the middle of a chapter').toBe('1111,1111,1111,0');
  await load(p, 'nb_intro'); expect(await from(), 'fitted anew').toBe('0000,0000,0000,0'); expect(p.errors).toEqual([]);
});

for (const [end, intro] of [['pc_end', 'pc_intro'], ['l3s31c_end', 'l3s31a_intro']]) test(`${end} can be played again, with nothing learned lost`, async ({ page }) => {
  const p = await play(page, end), words = Object.keys((await p.save()).words);
  await page.getByRole('button', { name: AGAIN }).click(); await p.wait(10); expect(await quest(p)).toBe(intro);
  expect((await p.save()).at.picnic).toBe(intro); expect(Object.keys((await p.save()).words)).toEqual(expect.arrayContaining(words));
  await p.answer(); expect(await quest(p)).not.toBe(intro); expect(p.errors).toEqual([]);
});

test('a trial begins as a copy, has no way home, and never reaches the real save', async ({ page }) => {
  const p = await play(page, 'ft_intro', { hash: '#picnic' }), real = await p.save(); expect(await quest(p)).toBe('ft_intro');
  await expect(page.getByRole('button', { name: REST })).toHaveCount(0); await p.answer(); expect(await quest(p)).not.toBe('ft_intro');
  expect(await p.save()).toEqual(real); expect(p.errors).toEqual([]);
});
