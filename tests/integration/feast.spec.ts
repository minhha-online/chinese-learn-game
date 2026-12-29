// Stage 9, chapters 2 and 3: The Feast (design/stage-9-plan.md), played in the single-file build. They open by the picnic's address only.
import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { WHO, clear, kept, pick, spoken, visit } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const IDS = Object.fromEntries(readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk1_')).flatMap(f => JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]).map(w => [w.hanzi, w.id]));
const CHAPTERS = [
  { n: 2, first: 'ft_intro', last: 'ft_end', words: ['饭', '米饭', '面包', '面条儿', '饺子', '菜', '做', '做饭'], steps: ['ft_teach1', 'ft_signs', 'ft_teach2', 'ft_guess', 'ft_cook', 'ft_serve', 'ft_ink', 'ft_lies'] },
  { n: 3, first: 'fm_intro', last: 'fm_end', words: ['多', '少', '一点儿', '一些', '些', '坐', '都'], steps: ['fm_teach1', 'fm_signs', 'fm_teach2', 'fm_pot', 'fm_serve', 'fm_teach3', 'fm_all', 'fm_ink', 'fm_child', 'fm_seat', 'fm_home'] },
];

for (const c of CHAPTERS) {
  for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const who of ['picnic-beginner', 'picnic-strong']) {
    test(`${who} can finish chapter ${c.n} (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const p = await visit(page, who, { step: c.first, query: '' });
      let seen = '';
      for (let i = 0; i < 90; i++) {
        const s = await p.state(), n = `${who}-${name}-${s.quest}`;
        if (s.quest !== seen) { seen = s.quest; await p.wait(100); await p.shot(n); expect(await clear(page), s.quest).toBe(true); }
        if (s.quest === c.last) break;
        await p.answer({ done: async quest => { await p.wait(110); await p.shot(`${n}-done`); expect(await clear(page), `${quest}: the card hides the panel`).toBe(true); } });
      }
      expect((await p.state()).quest).toBe(c.last);
      expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
      expect(p.errors).toEqual([]);
    });
  }

  for (const who of WHO) test(`${who}: a clean chapter ${c.n} asks in many ways, and its words are due tomorrow`, async ({ page }) => {
    const p = await visit(page, who, { step: c.first });
    await p.until(c.last, 90);
    const s = await kept(page, who), kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1]), kinds.join()).toBe(true);
    expect(p.strays).toEqual([]);
    for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect((await spoken(page)).some(e => e.includes('不要面')), 'two wishes at once').toBe(who === 'picnic-strong');
    expect(p.errors).toEqual([]);
  });

  for (const who of ['picnic', 'picnic-strong', 'picnic-reader']) test(`${who}: every mistake in chapter ${c.n} is answered, and it can still be finished`, async ({ page }) => {
    const p = await visit(page, who, { step: c.first, query: '' }), tried = new Set<string>();
    for (let i = 0; i < 320; i++) {
      const s = await p.state();
      if (s.quest === c.last) break;
      expect(s.stray, s.quest).toEqual([]);
      // Pigsy's boards: what was put together so far, as every round has the same ones. Anything else: what was heard, so each round is tried.
      const heard = s.kind === 'T6' ? /(?:đang nói: )(\S+)/.exec(await page.locator('#say').innerText())?.[1] : (await spoken(page)).at(-1), key = (id: string): string => `${s.quest} ${heard} ${s.targets.map(t => t.id).sort()} ${id}`, wrong = s.solved ? -1 : s.targets.findIndex(t => !t.right && !tried.has(key(t.id)));
      if (wrong < 0) { await p.answer(); continue; }
      tried.add(key(s.targets[wrong].id));
      const id = s.targets[wrong].id;
      await p.walkTo(wrong);
      const now = await p.state();
      expect(now).toMatchObject({ quest: s.quest, solved: false });
      if (now.miss > s.miss) await expect(page.locator('#msg')).not.toBeEmpty();
      if (who === 'picnic' && now.miss > s.miss) { await p.wait(50); await p.shot(`wrong-${s.quest}-${tried.size}-${id}`); }
      await p.wait(200);
    }
    expect((await p.state()).quest).toBe(c.last);
    expect(tried.size).toBeGreaterThanOrEqual(14);
    const s = await kept(page, who);
    for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ met: true, due: s.day + 1 });
    expect(p.errors).toEqual([]);
  });

  for (const step of c.steps) test(`a reload at ${step} goes on from there`, async ({ page }) => {
    const p = await visit(page, 'picnic-nopen', { step });
    await p.until(c.last, 90);
    expect(p.errors).toEqual([]);
  });

  test(`English shows no Vietnamese in chapter ${c.n}`, async ({ page }) => {
    const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
    const p = await visit(page, 'picnic-nopen', { step: c.first, query: 'render=cheap&lang=en' });
    const look = async (): Promise<void> => { const text = await page.locator('body').innerText(); if (vi.test(text)) found.push(text); };
    for (let i = 0; i < 90 && (await p.state()).quest !== c.last; i++) { await look(); await p.answer({ done: async () => { await p.wait(110); await look(); } }); }
    await look();
    expect((await p.state()).quest).toBe(c.last);
    expect(found).toEqual([]);
  });

  test(`chapter ${c.n} can be played without sound`, async ({ page }) => {
    const p = await visit(page, 'picnic', { step: c.first });
    await p.key('KeyM', 5);
    for (let i = 0; i < 90 && (await p.state()).quest !== c.last; i++) {
      const s = await p.state();
      if (/_serve$/.test(s.quest) && !s.solved && !s.targets.length) await p.key('KeyG', 10);
      if (/_(lies|all)$/.test(s.quest) && !s.targets.length) await p.key('KeyM', 5);
      await p.answer();
    }
    expect((await p.state()).quest).toBe(c.last);
    expect((await kept(page, 'picnic')).skills.listen.length).toBeLessThanOrEqual(1);
  });

  test.describe('with taps only, on a phone', () => {
    test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    for (const step of c.steps.filter(s => /signs|guess|cook|serve|lies|pot|all|seat/.test(s))) test(`${step} can be answered`, async ({ page }) => {
      const p = await visit(page, 'picnic-strong', { step, at: { picnic_ear: 'ok' } });
      await p.wait(90);
      for (let i = 0; i < 120 && !(await p.state()).solved; i++) {
        const right = async (): Promise<{ x: number; y: number } | null | undefined> => (await p.state()).targets.find(o => o.right)?.at, there = (o: { x: number; y: number }): boolean => o.x > 5 && o.x < 385 && o.y > 60 && o.y < 620;
        let t = await right(); if (t && !there(t)) { await p.wait(90); t = await right(); } // the camera is still on its way to a wider row
        if (t) { expect(there(t), JSON.stringify(t)).toBe(true); await page.touchscreen.tap(t.x, t.y); }
        await p.wait(45);
      }
      expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
    });
  });
}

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
