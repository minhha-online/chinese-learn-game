// Records of learning in the built game (accounts L1): a guest's answers are noted beside the save, and only real tries.
import { expect, test } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { KEY, Player } from './player';

const { save, quest } = OLD['in the middle of Stage 31'];
type Learnt = { summaries: Record<string, { attempts: number; unaided: number }>; events: { type: string; word: string; ok?: boolean; skill: string; question: string; source: string }[] };

test('playing a chapter notes each first try beside the save', async ({ page }) => {
  await page.addInitScript(([k, v]) => { if (!localStorage.getItem('put')) { localStorage.setItem(k, v); localStorage.setItem('put', '1'); } }, [KEY, JSON.stringify({ ...save, day: 99999 })]);
  const p = new Player(page);
  await p.open('render=cheap');
  await p.wait(5);
  const learnt = (): Promise<Learnt | null> => page.evaluate(() => JSON.parse(localStorage.getItem('stolen-words-learning') ?? 'null') as Learnt | null);
  expect(await learnt()).toBeNull();
  await p.key('Enter');
  expect((await p.state()).quest).toBe(quest);
  for (let i = 0; i < 40 && !(await learnt())?.events.some(e => e.type === 'first'); i++) await p.answer();
  const got = (await learnt())!;
  const firsts = got.events.filter(e => e.type === 'first');
  expect(firsts.length).toBeGreaterThan(0);
  expect(firsts.every(e => e.ok === true && e.source === 'story' && /^hsk\d_\d{4}$/.test(e.word))).toBe(true);
  // One graded outcome for a question and a word.
  expect(new Set(firsts.map(e => `${e.question} ${e.word}`)).size).toBe(firsts.length);
  expect(Object.values(got.summaries).reduce((n, s) => n + s.attempts, 0)).toBe(firsts.length);
  expect(p.errors).toEqual([]);
});
