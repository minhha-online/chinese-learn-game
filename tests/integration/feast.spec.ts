// Stage 9, chapters 2 and 3: The Feast (design/stage-9-plan.md), played in the single-file build. They open by the picnic's address only.
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { IDS, checkChapter, kept, pick, spoken, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'chapter 2', first: 'ft_intro', last: 'ft_end', words: ['饭', '米饭', '面包', '面条儿', '饺子', '菜', '做', '做饭'], steps: ['ft_teach1', 'ft_signs', 'ft_teach2', 'ft_guess', 'ft_cook', 'ft_serve', 'ft_ink', 'ft_lies'], serve: ['ft_serve'], lies: ['ft_lies'], tap: ['ft_signs', 'ft_guess', 'ft_cook', 'ft_serve', 'ft_lies'], order: '不要面', wrong: 14 },
  { n: 'chapter 3', first: 'fm_intro', last: 'fm_end', words: ['多', '少', '一点儿', '一些', '些', '坐', '都'], steps: ['fm_teach1', 'fm_signs', 'fm_teach2', 'fm_pot', 'fm_serve', 'fm_teach3', 'fm_all', 'fm_ink', 'fm_child', 'fm_seat', 'fm_home'], serve: ['fm_serve'], lies: ['fm_all'], tap: ['fm_signs', 'fm_pot', 'fm_serve', 'fm_all', 'fm_seat'], order: '不要面', wrong: 14 },
];
CHAPTERS.forEach(checkChapter);

test('the end of the picnic leads on to the feast, and the feast to the last chapter', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'pc_end' });
  await p.answer(); expect((await p.state()).quest).toBe('ft_intro');
  await p.until('fm_intro', 90);
  expect((await kept(page, 'picnic')).at.picnic).toBe('fm_intro');
});

for (const [who, strokes] of [['picnic-nopen', 12], ['picnic-beginner', 12], ['picnic-strong', 22]] as const) test(`${who} writes ${strokes} strokes of the menu: who struggles with writing finds part of 饭 and 饺 there`, async ({ page }) => {
  const p = await visit(page, who, { step: 'ft_ink' });
  let n = 0;
  for (; n < 60 && !(await p.state()).solved; n++) { const { pad } = await p.state(); await p.draw((JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${pad!.ch}.json`, 'utf8')) as { medians: [number, number][][] }).medians[pad!.next]); }
  expect(n).toBe(strokes);
});

test('the day after the feast, the gate asks for its words in ways it can', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'ft_intro' });
  await p.until('ft_end', 90);
  await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('gate');
  await p.until('gateEnd');
  const s = await kept(page, 'picnic');
  expect(['饭', '米饭', '面包', '面条儿', '饺子', '菜', '做', '做饭'].filter(w => s.words[IDS[w]].last === s.day).length).toBeGreaterThanOrEqual(4);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

test('good Chinese that is not what was asked gets its own answer: 请吃 is no invitation to sit', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'fm_seat' });
  await p.wait(40); await pick(p, '请'); await p.wait(20); await pick(p, '吃');
  await expect(page.locator('#msg')).toContainText('NGỒI');
  await p.wait(220); await p.until('fm_end');
  expect((await spoken(page)).slice(-1)).toEqual(['say 人都来了！']);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const step of ['fm_child', 'fm_seat', 'fm_home']) test(`the child is in plain sight at ${step} (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step, query: '' });
  await p.wait(140); await p.shot(`child-${name}-${step}`);
  const { child } = (await p.state()).place as unknown as { child: { x: number; y: number; clear: boolean } | null };
  expect(child).not.toBeNull();
  expect(child!.x > 20 && child!.x < viewport.width - 20, JSON.stringify(child)).toBe(true);
  expect(child!.clear, 'nobody stands in front').toBe(true);
});
