// Records of learning in the built game (accounts L1): a guest's answers are summed inside the save, and only real tries.
import { expect, test } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { KEY, Player } from './player';

const { save, quest } = OLD['in the middle of Stage 31'];
test('playing a chapter sums each first try inside the save, and writes nothing else', async ({ page }) => {
  await page.addInitScript(([k, v]) => { if (!localStorage.getItem('put')) { localStorage.setItem(k, v); localStorage.setItem('put', '1'); } }, [KEY, JSON.stringify({ ...save, day: 99999 })]);
  const p = new Player(page);
  await p.open('render=cheap');
  await p.wait(5);
  const learnt = (): Promise<string> => page.evaluate(k => (JSON.parse(localStorage.getItem(k) ?? '{}') as { at?: Record<string, string> }).at?.learn ?? '', KEY);
  expect(await learnt()).toBe('');
  await p.key('Enter');
  expect((await p.state()).quest).toBe(quest);
  for (let i = 0; i < 40 && !(await learnt()); i++) await p.answer();
  // Right at once and alone: one attempt, one unaided, for a word the save knows.
  expect(await learnt()).toMatch(/^hsk\d_\d{4} (listen|read|write):1,1,0,/);
  expect((await page.evaluate(() => Object.keys(localStorage))).filter(k => k !== 'put')).toEqual(['stolen-words']);
  expect(p.errors).toEqual([]);
});
