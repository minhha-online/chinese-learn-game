// One story (AGENTS.md): every stage leads on to the next, on the player's normal save and without a special address.
import { expect, test, type Page } from '@playwright/test';
import { clear } from './meadow';
import { Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(170_000);
/** The chapters after the boss, in the order they are told: the first step and the last one. Add each new one at the end. */
const CHAPTERS = [['pc_intro', 'pc_end'], ['ft_intro', 'ft_end'], ['fm_intro', 'fm_end'], ['na_intro', 'na_end'], ['nb_intro', 'nb_end'], ['nc_intro', 'nc_end'], ['la_intro', 'la_end'], ['lb_intro', 'lb_end'], ['lc_intro', 'lc_end'], ['sa_intro', 'sa_end'], ['sb_intro', 'sb_end'], ['sc_intro', 'sc_end'], ['ta_intro', 'ta_end'], ['tb_intro', 'tb_end'], ['tc_intro', 'tc_end'], ['ua_intro', 'ua_end'], ['ub_intro', 'ub_end'], ['uc_intro', 'uc_end'], ['da_intro', 'da_end'], ['db_intro', 'db_end'], ['dc_intro', 'dc_end'], ['ka_intro', 'ka_end'], ['kb_intro', 'kb_end'], ['kc_intro', 'kc_end'], ['ha_intro', 'ha_end'], ['hb_intro', 'hb_end'], ['hc_intro', 'hc_end'], ['va_intro', 'va_end'], ['vb_intro', 'vb_end'], ['vc_intro', 'vc_end'], ['ra_intro', 'ra_end'], ['rb_intro', 'rb_end'], ['rc_intro', 'rc_end'], ['oa_intro', 'oa_end'], ['ob_intro', 'ob_end'], ['oc_intro', 'oc_end'], ['ia_intro', 'ia_end'], ['ib_intro', 'ib_end'], ['ic_intro', 'ic_end'], ['ya_intro', 'ya_end'], ['yb_intro', 'yb_end'], ['yc_intro', 'yc_end'], ['xa_intro', 'xa_end'], ['xb_intro', 'xb_end'], ['xc_intro', 'xc_end'], ['qa_intro', 'qa_end'], ['qb_intro', 'qb_end'], ['qc_intro', 'qc_end'], ['ma_intro', 'ma_end'], ['mb_intro', 'mb_end'], ['mc_intro', 'mc_end'], ['ga_intro', 'ga_end'], ['gb_intro', 'gb_end'], ['gc_intro', 'gc_end'], ['ja_intro', 'ja_end'], ['jb_intro', 'jb_end'], ['jc_intro', 'jc_end'], ['za_intro', 'za_end'], ['zb_intro', 'zb_end'], ['zc_intro', 'zc_end'], ['l3s29a_intro', 'l3s29a_end'], ['l3s29b_intro', 'l3s29b_end'], ['l3s29c_intro', 'l3s29c_end'], ['l3s30a_intro', 'l3s30a_end'], ['l3s30b_intro', 'l3s30b_end'], ['l3s30c_intro', 'l3s30c_end'], ['l3s31a_intro', 'l3s31a_end'], ['l3s31b_intro', 'l3s31b_end'], ['l3s31c_intro', 'l3s31c_end'], ['l3s32a_intro', 'l3s32a_end'], ['l3s32b_intro', 'l3s32b_end'], ['l3s32c_intro', 'l3s32c_end'], ['l3s33a_intro', 'l3s33a_end'], ['l3s33b_intro', 'l3s33b_end'], ['l3s33c_intro', 'l3s33c_end'], ['l3s34a_intro', 'l3s34a_end'], ['l3s34b_intro', 'l3s34b_end'], ['l3s34c_intro', 'l3s34c_end'], ['l3s35a_intro', 'l3s35a_end'], ['l3s35b_intro', 'l3s35b_end'], ['l3s35c_intro', 'l3s35c_end'], ['l3s36a_intro', 'l3s36a_end'], ['l3s36b_intro', 'l3s36b_end'], ['l3s36c_intro', 'l3s36c_end'], ['l3s37a_intro', 'l3s37a_end'], ['l3s37b_intro', 'l3s37b_end'], ['l3s37c_intro', 'l3s37c_end'], ['l3s38a_intro', 'l3s38a_end'], ['l3s38b_intro', 'l3s38b_end'], ['l3s38c_intro', 'l3s38c_end'], ['l3s39a_intro', 'l3s39a_end'], ['l3s39b_intro', 'l3s39b_end'], ['l3s39c_intro', 'l3s39c_end'], ['l3s40a_intro', 'l3s40a_end'], ['l3s40b_intro', 'l3s40b_end'], ['l3s40c_intro', 'l3s40c_end'], ['l3s41a_intro', 'l3s41a_end'], ['l3s41b_intro', 'l3s41b_end'], ['l3s41c_intro', 'l3s41c_end'], ['l3s42a_intro', 'l3s42a_end'], ['l3s42b_intro', 'l3s42b_end'], ['l3s42c_intro', 'l3s42c_end'], ['l3s43a_intro', 'l3s43a_end'], ['l3s43b_intro', 'l3s43b_end'], ['l3s43c_intro', 'l3s43c_end'], ['l3s44a_intro', 'l3s44a_end'], ['l3s44b_intro', 'l3s44b_end'], ['l3s44c_intro', 'l3s44c_end'], ['l3s45a_intro', 'l3s45a_end'], ['l3s45b_intro', 'l3s45b_end'], ['l3s45c_intro', 'l3s45c_end'], ['l3s46a_intro', 'l3s46a_end'], ['l3s46b_intro', 'l3s46b_end'], ['l3s46c_intro', 'l3s46c_end'], ['l3s47a_intro', 'l3s47a_end'], ['l3s47b_intro', 'l3s47b_end'], ['l3s47c_intro', 'l3s47c_end'], ['l3s48a_intro', 'l3s48a_end'], ['l3s48b_intro', 'l3s48b_end'], ['l3s48c_intro', 'l3s48c_end'], ['l3s49a_intro', 'l3s49a_end'], ['l3s49b_intro', 'l3s49b_end'], ['l3s49c_intro', 'l3s49c_end'], ['l3s50a_intro', 'l3s50a_end'], ['l3s50b_intro', 'l3s50b_end'], ['l3s50c_intro', 'l3s50c_end'], ['l3s51a_intro', 'l3s51a_end'], ['l3s51b_intro', 'l3s51b_end'], ['l3s51c_intro', 'l3s51c_end'], ['l3s52a_intro', 'l3s52a_end'], ['l3s52b_intro', 'l3s52b_end'], ['l3s52c_intro', 'l3s52c_end'], ['l3s53a_intro', 'l3s53a_end'], ['l3s53b_intro', 'l3s53b_end'], ['l3s53c_intro', 'l3s53c_end'], ['rv_s54a_intro', 'rv_s54a_end'], ['rv_s54b_intro', 'rv_s54b_end'], ['rv_s54c_intro', 'rv_s54c_end'], ['rv_s55a_intro', 'rv_s55a_end'], ['rv_s55b_intro', 'rv_s55b_end'], ['rv_s55c_intro', 'rv_s55c_end'], ['rv_s56a_intro', 'rv_s56a_end'], ['rv_s56b_intro', 'rv_s56b_end'], ['rv_s56c_intro', 'rv_s56c_end'], ['rv_s57a_intro', 'rv_s57a_end'], ['rv_s57b_intro', 'rv_s57b_end'], ['rv_s57c_intro', 'rv_s57c_end'], ['rv_s58a_intro', 'rv_s58a_end'], ['rv_s58b_intro', 'rv_s58b_end'], ['rv_s58c_intro', 'rv_s58c_end'], ['rv_s59a_intro', 'rv_s59a_end'], ['rv_s59b_intro', 'rv_s59b_end'], ['rv_s59c_intro', 'rv_s59c_end'], ['rv_s60a_intro', 'rv_s60a_end'], ['rv_s60b_intro', 'rv_s60b_end'], ['rv_s60c_intro', 'rv_s60c_end'], ['rv_s61a_intro', 'rv_s61a_end'], ['rv_s61b_intro', 'rv_s61b_end'], ['rv_s61c_intro', 'rv_s61c_end'], ['rv_s62a_intro', 'rv_s62a_end'], ['rv_s62b_intro', 'rv_s62b_end'], ['rv_s62c_intro', 'rv_s62c_end'], ['rv_s63a_intro', 'rv_s63a_end'], ['rv_s63b_intro', 'rv_s63b_end'], ['rv_s63c_intro', 'rv_s63c_end'], ['rv_s64a_intro', 'rv_s64a_end'], ['rv_s64b_intro', 'rv_s64b_end'], ['rv_s64c_intro', 'rv_s64c_end'], ['rv_s65a_intro', 'rv_s65a_end'], ['rv_s65b_intro', 'rv_s65b_end'], ['rv_s65c_intro', 'rv_s65c_end'], ['rv_s66a_intro', 'rv_s66a_end'], ['rv_s66b_intro', 'rv_s66b_end'], ['rv_s66c_intro', 'rv_s66c_end'], ['rv_s67a_intro', 'rv_s67a_end'], ['rv_s67b_intro', 'rv_s67b_end'], ['rv_s67c_intro', 'rv_s67c_end'], ['rv_s68a_intro', 'rv_s68a_end'], ['rv_s68b_intro', 'rv_s68b_end'], ['rv_s68c_intro', 'rv_s68c_end'], ['rv_s69a_intro', 'rv_s69a_end'], ['rv_s69b_intro', 'rv_s69b_end'], ['rv_s69c_intro', 'rv_s69c_end'], ['rv_s70a_intro', 'rv_s70a_end'], ['rv_s70b_intro', 'rv_s70b_end'], ['rv_s70c_intro', 'rv_s70c_end'], ['rv_s71a_intro', 'rv_s71a_end'], ['rv_s71b_intro', 'rv_s71b_end'], ['rv_s71c_intro', 'rv_s71c_end'], ['rv_s72a_intro', 'rv_s72a_end'], ['rv_s72b_intro', 'rv_s72b_end'], ['rv_s72c_intro', 'rv_s72c_end'], ['rv_s73a_intro', 'rv_s73a_end'], ['rv_s73b_intro', 'rv_s73b_end'], ['rv_s73c_intro', 'rv_s73c_end'], ['rv_s74a_intro', 'rv_s74a_end'], ['rv_s74b_intro', 'rv_s74b_end'], ['rv_s74c_intro', 'rv_s74c_end'], ['rv_s75a_intro', 'rv_s75a_end'], ['rv_s75b_intro', 'rv_s75b_end'], ['rv_s75c_intro', 'rv_s75c_end'], ['rv_s76a_intro', 'rv_s76a_end'], ['rv_s76b_intro', 'rv_s76b_end'], ['rv_s76c_intro', 'rv_s76c_end'], ['rv_s77a_intro', 'rv_s77a_end'], ['rv_s77b_intro', 'rv_s77b_end'], ['rv_s77c_intro', 'rv_s77c_end'], ['rv_s78a_intro', 'rv_s78a_end'], ['rv_s78b_intro', 'rv_s78b_end'], ['rv_s78c_intro', 'rv_s78c_end'], ['rv_s79a_intro', 'rv_s79a_end'], ['rv_s79b_intro', 'rv_s79b_end'], ['rv_s79c_intro', 'rv_s79c_end'], ['rv_s80a_intro', 'rv_s80a_end'], ['rv_s80b_intro', 'rv_s80b_end'], ['rv_s80c_intro', 'rv_s80c_end'], ['rv_s81a_intro', 'rv_s81a_end'], ['rv_s81b_intro', 'rv_s81b_end'], ['rv_s81c_intro', 'rv_s81c_end'], ['rv_s82a_intro', 'rv_s82a_end'], ['rv_s82b_intro', 'rv_s82b_end'], ['rv_s82c_intro', 'rv_s82c_end'], ['rv_s83a_intro', 'rv_s83a_end'], ['rv_s83b_intro', 'rv_s83b_end'], ['rv_s83c_intro', 'rv_s83c_end'], ['rv_s84a_intro', 'rv_s84a_end'], ['rv_s84b_intro', 'rv_s84b_end'], ['rv_s84c_intro', 'rv_s84c_end'], ['rv_s85a_intro', 'rv_s85a_end'], ['rv_s85b_intro', 'rv_s85b_end'], ['rv_s85c_intro', 'rv_s85c_end'], ['rv_s86a_intro', 'rv_s86a_end'], ['rv_s86b_intro', 'rv_s86b_end'], ['rv_s86c_intro', 'rv_s86c_end'], ['rv_s87a_intro', 'rv_s87a_end'], ['rv_s87b_intro', 'rv_s87b_end'], ['rv_s87c_intro', 'rv_s87c_end'], ['rv_s88a_intro', 'rv_s88a_end'], ['rv_s88b_intro', 'rv_s88b_end'], ['rv_s88c_intro', 'rv_s88c_end'], ['rv_s89a_intro', 'rv_s89a_end'], ['rv_s89b_intro', 'rv_s89b_end'], ['rv_s89c_intro', 'rv_s89c_end'], ['rv_s90a_intro', 'rv_s90a_end'], ['rv_s90b_intro', 'rv_s90b_end'], ['rv_s90c_intro', 'rv_s90c_end'], ['rv_s91a_intro', 'rv_s91a_end'], ['rv_s91b_intro', 'rv_s91b_end'], ['rv_s91c_intro', 'rv_s91c_end'], ['rv_s92a_intro', 'rv_s92a_end'], ['rv_s92b_intro', 'rv_s92b_end'], ['rv_s92c_intro', 'rv_s92c_end'], ['rv_s93a_intro', 'rv_s93a_end'], ['rv_s93b_intro', 'rv_s93b_end'], ['rv_s93c_intro', 'rv_s93c_end'], ['rv_s94a_intro', 'rv_s94a_end'], ['rv_s94b_intro', 'rv_s94b_end'], ['rv_s94c_intro', 'rv_s94c_end'], ['rv_s95a_intro', 'rv_s95a_end'], ['rv_s95b_intro', 'rv_s95b_end'], ['rv_s95c_intro', 'rv_s95c_end'], ['rv_s96a_intro', 'rv_s96a_end'], ['rv_s96b_intro', 'rv_s96b_end'], ['rv_s96c_intro', 'rv_s96c_end'], ['rv_s97a_intro', 'rv_s97a_end'], ['rv_s97b_intro', 'rv_s97b_end'], ['rv_s97c_intro', 'rv_s97c_end'], ['rv_s98a_intro', 'rv_s98a_end'], ['rv_s98b_intro', 'rv_s98b_end'], ['rv_s98c_intro', 'rv_s98c_end'], ['rv_s99a_intro', 'rv_s99a_end'], ['rv_s99b_intro', 'rv_s99b_end'], ['rv_s99c_intro', 'rv_s99c_end'], ['rv_s100a_intro', 'rv_s100a_end'], ['rv_s100b_intro', 'rv_s100b_end'], ['rv_s100c_intro', 'rv_s100c_end'], ['rv_s101a_intro', 'rv_s101a_end'], ['rv_s101b_intro', 'rv_s101b_end'], ['rv_s101c_intro', 'rv_s101c_end'], ['rv_s102a_intro', 'rv_s102a_end'], ['rv_s102b_intro', 'rv_s102b_end'], ['rv_s102c_intro', 'rv_s102c_end'], ['rv_s103a_intro', 'rv_s103a_end'], ['rv_s103b_intro', 'rv_s103b_end'], ['rv_s103c_intro', 'rv_s103c_end']];
/** Three chapters at a time, so that no test grows with the story. */
const PARTS = Array.from({ length: Math.ceil(CHAPTERS.length / 3) }, (_, i) => [i * 3, Math.min(i * 3 + 3, CHAPTERS.length)]);
const OPEN = { square: 'free', boss_open: '1' }, WON = { ...OPEN, boss_done: '1', boss: 'bo_end' };
const REST = 'Nghỉ, về làng';
/** Opens the game itself, with a save that has this story behind it. */
async function play(page: Page, at: Record<string, string>, o: { day?: number; query?: string } = {}): Promise<Player> {
  const s = saveOf({ day: o.day ?? 99999 }) as { at: object }; s.at = at;
  await putSave(page, s); const p = new Player(page); await p.open(`scene=play&${o.query ?? 'render=cheap'}`); return p;
}
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const rest = async (p: Player): Promise<void> => { await p.page.getByRole('button', { name: REST }).click(); await p.wait(5); };
/** Walks to the old villager by the well. */
async function toStory(p: Player): Promise<void> {
  const i = (await p.state()).targets.findIndex(t => t.id === 'story'); expect(i, 'the old villager waits').toBeGreaterThanOrEqual(0);
  await p.walkTo(i); for (let k = 0; k < 20 && await quest(p) === 'free'; k++) await p.wait(40);
}

for (const [a, b] of PARTS) test(`chapters ${a + 1} to ${b} are told one after the other on the normal save`, async ({ page }) => {
  const p = await play(page, { ...WON, here: 'picnic', picnic: CHAPTERS[a][0] });
  for (let i = a; i < b; i++) {
    await p.until(CHAPTERS[i][0], 5); await p.until(CHAPTERS[i][1], 90);
    expect((await p.save()).at).toMatchObject({ picnic: CHAPTERS[i][1], here: 'picnic' });
    if (CHAPTERS[i + 1]) await p.key('Enter');
  }
  if (CHAPTERS[b]) expect(await quest(p)).toBe(CHAPTERS[b][0]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['stolen-words']);
  expect(p.errors).toEqual([]);
});

test('the old villager waits only once the Word-Eater is small', async ({ page }) => {
  const p = await play(page, OPEN), ids = (await p.state()).targets.map(t => t.id);
  expect(ids).toContain('mouth'); expect(ids).not.toContain('story');
});

test('rest in the village after a chapter, and go on from the next one, also on another day', async ({ page }) => {
  const p = await play(page, WON, { query: '' });
  await p.wait(60); await p.shot('village-waits'); await toStory(p); expect(await quest(p)).toBe('pc_intro');
  expect(await page.getByRole('button', { name: 'Tới chặng 10' }).count()).toBe(0);
  await p.until('pc_end'); await rest(p); expect(await quest(p)).toBe('free'); await p.wait(60); await p.shot('village-again');
  // The old villager is by the well again, not where the picnic left them, and the cow has stayed on the meadow.
  expect((await p.state()).place).toMatchObject({ left: [] });
  const t = (await p.state()).targets.find(x => x.id === 'story')!; expect([t.x, t.z]).toEqual([2.6, 1.9]);
  expect((await p.save()).at).toMatchObject({ picnic: 'ft_intro', here: 'square' });
  await toStory(p); expect(await quest(p)).toBe('ft_intro'); await p.answer();
  const on = await quest(p); expect(on).not.toBe('ft_intro');
  // The next day the gate asks first, and then the story goes on where it was left.
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('stolen-words')!); s.day = 20000; localStorage.setItem('stolen-words', JSON.stringify(s)); });
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect(await quest(p)).toBe('gate'); await p.key('KeyG'); expect(await quest(p)).toBe(on);
  expect(p.errors).toEqual([]);
});

test('a check that runs past midnight stays on the day it began', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 30, 23, 59));
  const p = await play(page, { ...WON, here: 'picnic', picnic: 'pc_intro' }); expect(await quest(p)).toBe('pc_intro');
  await page.clock.setFixedTime(new Date(2026, 11, 31, 0, 1));
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect(await quest(p), 'not the Morning Gate of the next day').toBe('pc_intro'); expect(p.errors).toEqual([]);
});

test('at the end of the last stage there is a way home, and nothing is lost by it', async ({ page }) => {
  const last = CHAPTERS.at(-1)![1], p = await play(page, { ...WON, here: 'picnic', picnic: last });
  expect(await quest(p)).toBe(last); await rest(p); expect(await quest(p)).toBe('free');
  expect((await p.save()).at.picnic).toBe(last); await toStory(p); expect(await quest(p)).toBe(last); expect(p.errors).toEqual([]);
});

for (const [lang, name] of [['vi', REST], ['en', 'Rest, back to the village']]) for (const [a, b] of PARTS) test(`chapters ${a + 1} to ${b} begin and end with a way home, and fit a phone (${lang})`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  const p = await play(page, { ...WON, here: 'picnic', picnic: 'pc_intro' }, { query: `lang=${lang}&render=cheap` });
  for (const id of CHAPTERS.slice(a, b).flat()) {
    await page.evaluate(x => { const s = JSON.parse(localStorage.getItem('stolen-words')!); s.at.picnic = x; s.at.here = 'picnic'; localStorage.setItem('stolen-words', JSON.stringify(s)); }, id);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(60);
    expect(await quest(p)).toBe(id); await expect(page.getByRole('button', { name }), id).toBeInViewport({ ratio: 1 }); expect(await clear(page), id).toBe(true);
    if (/^(pc|sc|ta|tb|tc|da|db|dc|ka|kb|kc|ha|hb|hc|va|vb|vc|ra|rb|rc|oa|ob|oc|ia|ib|ic|qa|qb|qc|ma|mb|mc|ga|gb|gc|za|zb|zc|l3s29[abc]|l3s30[abc]|l3s31[abc]|l3s32[abc]|l3s33[abc]|l3s34[abc]|l3s35[abc]|l3s36[abc]|l3s37[abc]|l3s38[abc]|l3s39[abc]|l3s40[abc]|l3s41[abc]|l3s42[abc]|l3s43[abc]|l3s44[abc]|l3s45[abc]|l3s46[abc]|l3s47[abc]|l3s48[abc]|l3s49[abc]|l3s50[abc]|l3s51[abc]|l3s52[abc]|l3s53[abc]|rv_s54[abc]|rv_s55[abc]|rv_s56[abc]|rv_s57[abc]|rv_s58[abc]|rv_s59[abc]|rv_s60[abc]|rv_s61[abc]|rv_s62[abc]|rv_s63[abc]|rv_s64[abc]|rv_s65[abc]|rv_s66[abc]|rv_s67[abc]|rv_s68[abc]|rv_s69[abc]|rv_s70[abc]|rv_s71[abc]|rv_s72[abc]|rv_s73[abc]|rv_s74[abc]|rv_s75[abc]|rv_s76[abc]|rv_s77[abc]|rv_s78[abc]|rv_s79[abc]|rv_s80[abc]|rv_s81[abc]|rv_s82[abc]|rv_s83[abc]|rv_s84[abc]|rv_s85[abc]|rv_s86[abc]|rv_s87[abc]|rv_s88[abc]|rv_s89[abc]|rv_s90[abc]|rv_s91[abc]|rv_s92[abc]|rv_s93[abc]|rv_s94[abc]|rv_s95[abc]|rv_s96[abc]|rv_s97[abc]|rv_s98[abc]|rv_s99[abc]|rv_s100[abc]|rv_s101[abc]|rv_s102[abc]|rv_s103[abc])_/.test(id)) await p.shot(`phone-${lang}-${id}`);
  }
  expect(p.errors).toEqual([]);
});
