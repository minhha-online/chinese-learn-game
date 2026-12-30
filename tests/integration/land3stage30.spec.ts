// Stage 30, Yesterday's train (design/stage-30-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { WHO, checkSight, clear, kept, panel, pick, spoken, torn, visit } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);

/** Exact HSK 3 IDs for all 20 Stage 30 words (得 is explicitly hsk3_0087 děi, never hsk2_0032 de or hsk3_0083 dé). */
const S30_IDS: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const f of readdirSync('assets/data/chinese').filter(n => n.startsWith('words_hsk3_')).sort()) {
    for (const w of JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]) {
      if (w.hanzi === '得' && w.id !== 'hsk3_0087') continue;
      map[w.hanzi] = w.id;
    }
  }
  return map;
})();

const steps = (p: string, more: string[] = []): string[] => [...['teach1', 'signs1', 'hear1', 'ink1', 'teach2', 'signs2', 'hear2', 'say', 'ink2'].map(s => `${p}_${s}`), ...more];
const CHAPTERS = [
  { n: 'Chapter 30A', prev: 'l3s30a_intro', first: 'l3s30a_intro', last: 'l3s30a_end', words: ['出发', '高铁', '晚点', '起飞', '检票', '护照', '检查'], steps: steps('l3s30a', ['l3s30a_pass', 'l3s30a_pig']), lies: ['l3s30a_hear1', 'l3s30a_hear2', 'l3s30a_pass', 'l3s30a_pig'], tap: ['l3s30a_signs1', 'l3s30a_hear1', 'l3s30a_signs2', 'l3s30a_hear2', 'l3s30a_say', 'l3s30a_pass', 'l3s30a_pig'], wrong: 18 },
  { n: 'Chapter 30B', prev: 'l3s30a_end', first: 'l3s30b_intro', last: 'l3s30b_end', words: ['必须', '得', '迟到', '刻', '差', '才', '急'], steps: steps('l3s30b', ['l3s30b_clock', 'l3s30b_pig']), lies: ['l3s30b_hear1', 'l3s30b_hear2', 'l3s30b_clock', 'l3s30b_pig'], tap: ['l3s30b_signs1', 'l3s30b_hear1', 'l3s30b_signs2', 'l3s30b_hear2', 'l3s30b_say', 'l3s30b_clock', 'l3s30b_pig'], wrong: 18 },
  { n: 'Chapter 30C', prev: 'l3s30b_end', first: 'l3s30c_intro', last: 'l3s30c_end', words: ['着急', '马上', '半天', '相机', '照片', '拍照'], steps: steps('l3s30c', ['l3s30c_wait', 'l3s30c_pig', 'l3s30c_snap']), lies: ['l3s30c_hear1', 'l3s30c_hear2', 'l3s30c_wait', 'l3s30c_pig'], tap: ['l3s30c_signs1', 'l3s30c_hear1', 'l3s30c_signs2', 'l3s30c_hear2', 'l3s30c_say', 'l3s30c_wait', 'l3s30c_pig'], wrong: 18 },
];

for (const c of CHAPTERS) {
  test(`${c.prev} leads on to ${c.first} -> ${c.last}, every word gets read, heard, and written${c.last === 'l3s30c_end' ? ', and replays' : ''}`, async ({ page }) => {
    const p = await visit(page, 'picnic', { step: c.prev });
    if (c.prev !== c.first) await p.until(c.first, 3);
    await p.until(c.last, 100);
    const s = await kept(page, 'picnic');
    expect(s.at).toMatchObject({ picnic: c.last });
    for (const w of c.words) {
      const id = S30_IDS[w], r = s.words[id] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
      expect(r, `${w} (${id})`).toMatchObject({ met: true, due: s.day + 1, escaped: false });
      expect(r.read, `${id} read`).toBeGreaterThanOrEqual(1);
      expect(r.heard, `${id} heard`).toBeGreaterThanOrEqual(1);
      expect(r.used, `${id} used`).toBeGreaterThanOrEqual(1);
    }
    if (c.last === 'l3s30c_end') {
      await p.key('KeyN');
      expect((await p.state()).quest).toBe('l3s30a_intro');
    }
    expect(p.errors).toEqual([]);
  });

  for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
    for (const who of ['picnic-beginner', 'picnic-strong']) {
      test(`${who} can finish ${c.n} (${name})`, async ({ page }) => {
        await page.setViewportSize(viewport);
        const p = await visit(page, who, { step: c.first, query: '' });
        let seen = '';
        for (let i = 0; i < 100; i++) {
          const s = await p.state();
          if (s.quest !== seen) { seen = s.quest; await p.wait(80); expect(await clear(page), s.quest).toBe(true); }
          if (s.quest === c.last) break;
          await p.answer({ done: async quest => { await p.wait(90); expect(await clear(page), `${quest}: card hides panel`).toBe(true); } });
        }
        expect((await p.state()).quest).toBe(c.last);
        expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
        expect(p.errors).toEqual([]);
      });
    }
  }

  for (const who of WHO) test(`${who}: ${c.n}, without a slip, varies test kinds and marks all IDs due tomorrow`, async ({ page }) => {
    const p = await visit(page, who, { step: c.first });
    await p.until(c.last, 100);
    const s = await kept(page, who), kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1]), kinds.join()).toBe(true);
    expect(p.strays).toEqual([]);
    for (const w of c.words) expect(s.words[S30_IDS[w]], `${w} (${S30_IDS[w]})`).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(p.errors).toEqual([]);
  });

  test(`picnic: every mistake in ${c.n} is answered, and it can still be finished`, async ({ page }) => {
    const p = await visit(page, 'picnic', { step: c.first, query: 'render=cheap' }), tried = new Set<string>();
    for (let i = 0; i < 340; i++) {
      const s = await p.state();
      if (s.quest === c.last) break;
      expect(s.stray, s.quest).toEqual([]);
      const heard = s.kind === 'T6' ? await panel(page) : (await spoken(page)).at(-1), key = (id: string): string => `${s.quest} ${heard} ${s.targets.map(t => t.id).sort()} ${id}`, wrong = s.solved ? -1 : s.targets.findIndex(t => !t.right && !tried.has(key(t.id)));
      if (wrong < 0) { await p.answer(); continue; }
      tried.add(key(s.targets[wrong].id));
      await p.walkTo(wrong);
      const now = await p.state();
      expect(now).toMatchObject({ quest: s.quest, solved: false });
      if (now.miss > s.miss) await expect(page.locator('#msg')).not.toBeEmpty();
      await p.wait(200);
    }
    expect((await p.state()).quest).toBe(c.last);
    expect(tried.size).toBeGreaterThanOrEqual(c.wrong);
    const s = await kept(page, 'picnic');
    for (const w of c.words) expect(s.words[S30_IDS[w]], w).toMatchObject({ met: true, due: s.day + 1 });
    expect(p.errors).toEqual([]);
  });

  for (const step of c.steps) test(`a reload at ${step} resumes cleanly`, async ({ page }) => {
    const p = await visit(page, 'picnic-nopen', { step });
    await p.until(c.last, 100);
    expect(p.errors).toEqual([]);
  });

  test(`English shows no Vietnamese in ${c.n}`, async ({ page }) => {
    const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
    const p = await visit(page, 'picnic-nopen', { step: c.first, query: 'render=cheap&lang=en' });
    const look = async (): Promise<void> => { const text = await page.locator('body').innerText(); if (vi.test(text)) found.push(text); };
    for (let i = 0; i < 100 && (await p.state()).quest !== c.last; i++) { await look(); await p.answer({ done: async () => { await p.wait(90); await look(); } }); }
    await look();
    expect((await p.state()).quest).toBe(c.last);
    expect(found).toEqual([]);
  });

  test(`${c.n} can be played without sound`, async ({ page }) => {
    const p = await visit(page, 'picnic', { step: c.first });
    await p.key('KeyM', 5);
    for (let i = 0; i < 100 && (await p.state()).quest !== c.last; i++) {
      const s = await p.state();
      if (c.lies.includes(s.quest) && !s.targets.length) { await p.wait(230); if (!(await p.state()).targets.length) await p.key('KeyM', 5); }
      await p.answer();
    }
    expect((await p.state()).quest).toBe(c.last);
    expect((await kept(page, 'picnic')).skills.listen.length).toBeLessThanOrEqual(1);
  });

  test.describe('with taps only, on a phone', () => {
    test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    for (const step of c.tap) test(`${step} can be answered by tap`, async ({ page }) => {
      const p = await visit(page, 'picnic-strong', { step, at: { picnic_ear: 'ok' } });
      await p.wait(90);
      for (let i = 0; i < 120 && !(await p.state()).solved; i++) {
        const right = async (): Promise<{ x: number; y: number } | null | undefined> => (await p.state()).targets.find(o => o.right)?.at, there = (o: { x: number; y: number }): boolean => o.x > 5 && o.x < 385 && o.y > 60 && o.y < 620;
        let t = await right(); if (t && !there(t)) { await p.wait(90); t = await right(); }
        if (t) { expect(there(t), JSON.stringify(t)).toBe(true); await page.touchscreen.tap(t.x, t.y); }
        await p.wait(45);
      }
      expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
    });
  });

  test(`two days after ${c.last}, Morning Gate asks for every new word of ${c.n}`, async ({ page }) => {
    const p = await visit(page, 'picnic', { step: c.first });
    await p.until(c.last, 100);
    for (let day = 0; day < 2; day++) {
      await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
      await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
      expect((await p.state()).quest).toBe('gate');
      await p.until('gateEnd');
    }
    const s = await kept(page, 'picnic');
    expect(c.words.filter(w => (s.words[S30_IDS[w]].last as number) >= s.day - 1)).toEqual(c.words);
    expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}

test('Stage 30B records hsk3_0087 (děi) and leaves hsk2_0032 (de) and hsk3_0083 (dé) untouched', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s30b_intro' });
  const sentinelDe = { met: true, heard: 7, read: 5, used: 3, remembered: 2, kinds: ['T5', 'T9'], streak: 4, misses: 0, missed_in: null, escaped: false, last: 100, due: 120, step: 2 };
  const sentinelDe2 = { met: true, heard: 2, read: 4, used: 1, remembered: 1, kinds: ['T5'], streak: 1, misses: 1, missed_in: 'T9', escaped: false, last: 101, due: 105, step: 0 };
  await page.evaluate(([k, a, b]) => {
    const v = JSON.parse(localStorage.getItem(k as string)!);
    v.words.hsk2_0032 = a; v.words.hsk3_0083 = b;
    localStorage.setItem(k as string, JSON.stringify(v));
  }, [`${KEY}-picnic`, sentinelDe, sentinelDe2]);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.until('l3s30b_end', 100);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  const s = await kept(page, 'picnic');
  expect(s.words.hsk3_0087).toMatchObject({ met: true, due: s.day + 1, escaped: false });
  expect((s.words.hsk3_0087.read as number) >= 1 && (s.words.hsk3_0087.heard as number) >= 1 && (s.words.hsk3_0087.used as number) >= 1).toBe(true);
  expect(s.words.hsk2_0032).toEqual(sentinelDe);
  expect(s.words.hsk3_0083).toEqual(sentinelDe2);
  expect(p.errors).toEqual([]);
});

test('30A passport opens the tiny plane window while leaving the rail barrier closed until ticket check', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s30a_pass' });
  await p.wait(70);
  expect((await p.state()).place).toMatchObject({ station: { plane: false, barrier: false } });
  await pick(p, 'pass');
  await p.wait(220);
  expect((await p.state()).place).toMatchObject({ station: { plane: true, barrier: false } });
  await pick(p, 'gate');
  await p.wait(60);
  expect(await p.state()).toMatchObject({ solved: true });
  expect((await p.state()).place).toMatchObject({ station: { plane: true, barrier: true } });
  expect(p.errors).toEqual([]);
});

test('30B clock: 9:05 rewinds, 8:15 stays closed, and 8:55 opens the gate once', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s30b_clock' });
  await p.wait(70);
  expect((await p.state()).place).toMatchObject({ station: { clock: '8:15', barrier: false, rewind: false } });
  await pick(p, 'c905');
  await p.wait(30);
  expect((await p.state()).place).toMatchObject({ station: { clock: '9:05', barrier: false, rewind: true } });
  await p.wait(200);
  await pick(p, 'c815');
  await p.wait(30);
  expect((await p.state()).place).toMatchObject({ station: { clock: '8:15', barrier: false, rewind: false } });
  await p.wait(200);
  await pick(p, 'c855');
  await p.wait(30);
  expect(await p.state()).toMatchObject({ solved: true });
  expect((await p.state()).place).toMatchObject({ station: { clock: '8:55', barrier: true, rewind: false } });
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('l3s30b_clock');
  expect(p.errors).toEqual([]);
});

for (const [from, step] of [['l3s30a_signs1', 'l3s30a_hear1'], ['l3s30a_signs2', 'l3s30a_hear2'], ['l3s30a_ink2', 'l3s30a_pass'], ['l3s30b_signs1', 'l3s30b_hear1'], ['l3s30b_signs2', 'l3s30b_hear2'], ['l3s30b_ink2', 'l3s30b_clock'], ['l3s30c_signs1', 'l3s30c_hear1'], ['l3s30c_signs2', 'l3s30c_hear2'], ['l3s30c_ink2', 'l3s30c_wait'], ['l3s30a_ink2', 'l3s30a_pig'], ['l3s30b_ink2', 'l3s30b_pig'], ['l3s30c_ink2', 'l3s30c_pig']]) {
  test(`${step}: muted mode shows text to read and counts for no word`, async ({ page }) => {
    const p = await visit(page, 'picnic', { step: from });
    await p.key('KeyM', 5); await p.until(step); await p.wait(20);
    const s = await p.state(), before = (await kept(page, 'picnic')).words;
    expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
    expect(await panel(page)).toContain('Đọc nhé');
    let after: typeof before | null = null;
    for (let i = 0; i < 24 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
    expect(after).toEqual(before);
  });
}

const BUILT: [string, string[][], string[]][][] = [
  [['l3s30a_say', [['我们', '他们'], ['坐高铁', '坐飞机'], ['出发', '晚点']], ['我们', '坐高铁', '出发']], ['l3s30a_say', [['请', '不要'], ['检查', '晚点'], ['我的护照', '我的书包']], ['请', '检查', '我的护照']]],
  [['l3s30b_say', [['别迟到', '别急'], ['我得', '我才'], ['走了', '来了']], ['别迟到', '我得', '走了']], ['l3s30b_say', [['差五分九点', '九点五分'], ['开始', '不'], ['检票', '迟到']], ['差五分九点', '开始', '检票']]],
  [['l3s30c_say', [['请拿好', '不要看'], ['相机', '护照']], ['请拿好', '相机']], ['l3s30c_say', [['我们', '他们'], ['拍照', '晚点'], ['吧', '吗']], ['我们', '拍照', '吧']]],
];
for (const rounds of BUILT) test(`${rounds[0][0]}: every wrong order has its own answer`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: rounds[0][0] });
  for (const [r, [, rows, want]] of rounds.entries()) {
    const told = new Set<string>(), all = rows.reduce<string[][]>((l, row) => l.flatMap(x => row.map(y => [...x, y])), [[]]).filter(x => x.join() !== want.join());
    await p.wait(220);
    for (const picks of [...all, want]) {
      await p.wait(20); for (const id of picks) await pick(p, id);
      const s = await p.state();
      if (picks === want) { expect(s.solved).toBe(r === rounds.length - 1); break; }
      expect(s.solved, picks.join('')).toBe(false);
      told.add(await page.locator('#msg').innerHTML()); expect([...told].at(-1)!.length).toBeGreaterThan(15);
      await p.wait(200);
    }
    expect(told.size, `round ${r + 1}`).toBe(all.length);
  }
  expect(p.errors).toEqual([]);
});

const split = (page: Page): Promise<string[]> => page.evaluate(words => [...document.querySelectorAll('#say .line, #msg .line')].flatMap(line => {
  const all = [...line.querySelectorAll('svg.hz')].map(a => { const r = a.getBoundingClientRect(); return { ch: a.getAttribute('aria-label')!, y: r.top + r.height / 2 }; });
  return all.flatMap((a, i) => words.filter(w => all.slice(i, i + w.length).map(x => x.ch).join('') === w && Math.abs(all[i + w.length - 1].y - a.y) > 12));
}), Object.keys(S30_IDS).filter(w => w.length > 1));

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  for (const c of CHAPTERS) test(`no row of text in ${c.n} starts with a mark or splits a word (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await visit(page, 'picnic', { step: c.first }), bad: string[] = [];
    const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...[...await torn(page), ...await split(page)].map(t => `${quest} ${t}`)); };
    for (let i = 0; i < 90 && (await p.state()).quest !== c.last; i++) { await look(); await p.answer({ done: look }); }
    await look();
    expect(bad).toEqual([]);
  });
}

const SIGHT = [
  ['l3s30a_intro', ['an', 'attendant']], ['l3s30a_end', ['an', 'attendant']],
  ['l3s30b_intro', ['an', 'attendant']], ['l3s30b_end', ['an', 'attendant']],
  ['l3s30c_intro', ['an', 'attendant']], ['l3s30c_snap', ['an', 'attendant']], ['l3s30c_end', ['an', 'attendant']],
] as const;
checkSight(SIGHT);
