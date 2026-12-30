// Stage 44, A laugh behind the lens (design/stage-44-plan.md), played in the website build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['照相', '面前', '画家', '表演', '节目', '音乐', '耳机'], B = ['耳朵', '声音', '声', '难听', '难过', '哭', '生气'], C = ['感到', '心里', '身边', '好像', '突然', '发现'];
const steps = (c: string, own: string, more: string[] = []): string[] => ['teach1', 'read', 'hear1', 'ink1', 'teach2', 'signs', own, 'say', 'ink2', ...more].map(s => `l3s44${c}_${s}`);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 44', first: 'l3s44a_intro', last: 'l3s44a_end', words: A, steps: steps('a', 'show', ['pig']), serve: [], lies: ['l3s44a_hear1', 'l3s44a_show', 'l3s44a_pig'], tap: ['read', 'hear1', 'signs', 'show', 'say', 'pig'].map(s => `l3s44a_${s}`), wrong: 18 },
  { n: 'the second chapter of Stage 44', first: 'l3s44b_intro', last: 'l3s44b_end', words: B, steps: steps('b', 'click', ['pig']), serve: [], lies: ['l3s44b_hear1', 'l3s44b_click', 'l3s44b_pig'], tap: ['read', 'hear1', 'signs', 'click', 'say', 'pig'].map(s => `l3s44b_${s}`), wrong: 18 },
  { n: 'the third chapter of Stage 44', first: 'l3s44c_intro', last: 'l3s44c_end', words: C, steps: steps('c', 'seem', ['strip', 'pig', 'film']), serve: [], lies: ['l3s44c_hear1', 'l3s44c_seem', 'l3s44c_strip', 'l3s44c_pig'], tap: ['read', 'hear1', 'signs', 'seem', 'say', 'strip', 'pig'].map(s => `l3s44c_${s}`), wrong: 18 },
];
CHAPTERS.forEach(checkChapter);

/** Stage 43 is not there yet: the first chapter opens by itself until it is linked. */
const WAYS = [
  ['l3s44a_intro', 'l3s44a_intro', 'l3s44a_end', ['hsk3_0470', 'hsk3_0268', 'hsk3_0173', 'hsk3_0024', 'hsk3_0208', 'hsk3_0431', 'hsk3_0112']],
  ['l3s44a_end', 'l3s44b_intro', 'l3s44b_end', ['hsk3_0111', 'hsk3_0329', 'hsk3_0325', 'hsk3_0280', 'hsk3_0275', 'hsk3_0238', 'hsk3_0328']],
  ['l3s44b_end', 'l3s44c_intro', 'l3s44c_end', ['hsk3_0138', 'hsk3_0402', 'hsk3_0324', 'hsk3_0165', 'hsk3_0361', 'hsk3_0126']],
] as const;
for (const [prev, start, end, ids] of WAYS) test(`${prev} leads on to ${start} -> ${end}, and every word is read, heard and written`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 90);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    for (const k of ['read', 'heard', 'used'] as const) expect(r[k], `${id} ${k}`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'l3s44c_end') { await p.key('KeyN'); expect((await p.state()).quest).toBe('l3s44a_intro'); }
  expect(p.errors).toEqual([]);
});

for (const step of ['l3s44a_end', 'l3s44b_end', 'l3s44c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['painter', 'eater']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** What is on the message line, with the drawn characters as text. */
const read = (page: Page): Promise<string> => page.locator('#msg').evaluate(e => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('svg').forEach(s => s.replaceWith(s.getAttribute('aria-label') ?? '')); return c.textContent ?? ''; });

/** Steps where each line that is heard has one place, although the pictures move: the line, and the place of the right one. */
const HEARD: [string, string, [string, string][]][] = [
  ['l3s44a_signs', 'l3s44a_show', [['第一个节目是音乐', 'y'], ['第二个节目是跳舞', 'w'], ['第三个节目是照相', 'x']]],
  ['l3s44b_signs', 'l3s44b_click', [['照相前，我很难过', 'before'], ['照相的时候，大家都不说话', 'click'], ['照相后，我们都笑了', 'after'], ['照相前，我哭了', 'before'], ['照相后，我不生气了', 'after'], ['照相的时候，没有人哭', 'click']]],
  ['l3s44c_signs', 'l3s44c_seem', [['好像在哭，但是心里很高兴', 'y'], ['好像在笑，但是心里很难过', 'w'], ['好像在笑，心里也很高兴', 'z'], ['好像在哭，心里也很难过', 'x']]],
  ['l3s44c_ink2', 'l3s44c_strip', [['照相前，大家都很难过', 'x'], ['照相的时候，没有人笑', 'z'], ['突然，我发现身边有一只手', 'w'], ['然后，我听见她在笑', 'y']]],
];
for (const [from, step, lines] of HEARD) test(`${step}: by ear and by reading the same line has the same place, in the same order, and a wrong place says why`, async ({ page }) => {
  for (const sound of [true, false]) {
    await page.goto('about:blank'); await page.evaluate(() => 0);
    const p = await visit(page, 'picnic', { step: from }); if (!sound) await p.key('KeyM', 5);
    if ((await p.state()).quest === from) await p.until(step);
    const texts = new Set<string>();
    for (const [zh, id] of lines) {
      await p.wait(60); const shown = sound ? (await spoken(page)).at(-1)! : await panel(page); expect(shown.replace(/, ?/g, '，') /* the panel draws its comma narrow */).toContain(zh);
      const { targets, miss } = await p.state(); expect(targets.find(t => t.right)!.id).toBe(id); expect(targets.filter(t => t.right).length).toBe(1);
      const other = targets.find(t => !t.right)!.id; await pick(p, other); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: miss + 1 }); const why = await read(page); expect(why.length, `${zh}: why`).toBeGreaterThan(20); texts.add(why); await p.wait(230);
      await pick(p, id); await p.wait(230);
    }
    expect(texts.size, 'the reason belongs to the picture that was picked, or to the line').toBeGreaterThanOrEqual(3); if (step === 'l3s44b_click') expect(texts.size).toBe(lines.length); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
    await page.evaluate(() => localStorage.clear());
  }
});

test('the faces: the same crying face, or the same laughing one, is right only with the heart that is told', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s44c_signs' }); await p.until('l3s44c_seem'); await p.wait(60);
  // The first line is about tears of joy: the crying face with a sad heart is wrong.
  await pick(p, 'w'); await p.wait(20); expect((await p.state()).miss).toBe(1); expect(await read(page)).toContain('心里'); expect(p.errors).toEqual([]);
});

/** Reading steps: a note in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s44a_read', ['painter', 'front', 'photo', 'show']], ['l3s44b_read', ['ugly', 'ache', 'voice', 'loud']], ['l3s44c_read', ['glad', 'side', 'heart', 'hot']]];
for (const [step, want] of READ) test(`${step}: each note fits one of the four places, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await read(page)).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Orders that are built from boards: every wrong one has an answer of its own. */
const BUILT: [string, [string[][], string[]][]][] = [
  ['l3s44a_say', [[[['别', '请'], ['站在', '睡在'], ['桌子上', '我面前']], ['请', '站在', '我面前']], [[['你', '猫'], ['想吃', '喜欢'], ['哪个节目', '哪个包子']], ['你', '喜欢', '哪个节目']], [[['狗', '我'], ['在听', '在吃'], ['面条儿', '音乐']], ['我', '在听', '音乐']]]],
  ['l3s44b_say', [[[['请', '别'], ['小声', '大声'], ['说', '哭']], ['请', '大声', '说']], [[['猫', '我'], ['听见了', '吃了'], ['你的包子', '你的声音']], ['我', '听见了', '你的声音']], [[['你', '我'], ['要', '别'], ['睡觉了', '生气了']], ['你', '别', '生气了']]]],
  ['l3s44c_say', [[[['我', '猫'], ['不在', '在'], ['你身边', '椅子下']], ['我', '在', '你身边']], [[['桌子', '他'], ['突然', '没有'], ['站起来了', '生病了']], ['他', '突然', '站起来了']], [[['狗', '你'], ['发现了', '吃了'], ['苹果', '什么']], ['你', '发现了', '什么']]]],
];
for (const [step, rounds] of BUILT) test(`${step}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [r, [rows, want]] of rounds.entries()) {
    const told = new Set<string>(), all = rows.reduce<string[][]>((l, row) => l.flatMap(x => row.map(y => [...x, y])), [[]]).filter(x => x.join() !== want.join());
    await p.wait(230);
    for (const picks of [...all, want]) {
      await p.wait(20); for (const id of picks) await pick(p, id);
      const s = await p.state();
      if (picks === want) { expect(s.solved).toBe(r === rounds.length - 1); break; }
      expect(s.solved, picks.join('')).toBe(false);
      told.add(await page.locator('#msg').innerHTML()); expect([...told].at(-1)!.length).toBeGreaterThan(20);
      await p.wait(200);
    }
    expect(told.size, `round ${r + 1}`).toBe(all.length);
  }
  expect(p.errors).toEqual([]);
});

/** Listening steps: what is heard is one of the four things. */
const MEANT: [string, string, [string, string][]][] = [
  ['l3s44a_read', 'l3s44a_hear1', [['站在我面前', 'front'], ['表演开始了', 'show'], ['我们照相吧', 'photo'], ['她是画家', 'painter']]],
  ['l3s44b_read', 'l3s44b_hear1', [['你的声音', 'voice'], ['请大声说', 'loud'], ['很难听', 'ugly'], ['我的耳朵疼', 'ache']]],
  ['l3s44c_read', 'l3s44c_hear1', [['我感到很热', 'hot'], ['我在你身边', 'side'], ['我感到很高兴', 'glad'], ['我心里很难过', 'heart']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard fits one of the four things`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['l3s44a_read', 'l3s44a_hear1'], ['l3s44a_signs', 'l3s44a_show'], ['l3s44a_ink2', 'l3s44a_pig'], ['l3s44b_read', 'l3s44b_hear1'], ['l3s44b_signs', 'l3s44b_click'], ['l3s44b_ink2', 'l3s44b_pig'], ['l3s44c_read', 'l3s44c_hear1'], ['l3s44c_signs', 'l3s44c_seem'], ['l3s44c_ink2', 'l3s44c_strip'], ['l3s44c_ink2', 'l3s44c_pig'] /* not from the strip: a listening step that is muted halfway asks for the sound */]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step); await p.wait(20);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
  expect(await panel(page)).toContain('Đọc nhé');
  let after: typeof before | null = null;
  for (let i = 0; i < 24 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
  expect(after).toEqual(before);
});

for (const { first, last, words } of CHAPTERS) test(`the two days after ${last}, the gate asks for every new word of the chapter`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: first });
  await p.until(last, 90);
  for (let day = 0; day < 2; day++) {
    await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    expect((await p.state()).quest).toBe('gate');
    await p.until('gateEnd');
  }
  const s = await kept(page, 'picnic');
  expect(words.filter(w => s.words[IDS[w]].last >= s.day - 1)).toEqual(words);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

const split = (page: Page): Promise<string[]> => page.evaluate(words => [...document.querySelectorAll('#say .line, #msg .line')].flatMap(line => {
  const all = [...line.querySelectorAll('svg.hz')].map(a => { const r = a.getBoundingClientRect(); return { ch: a.getAttribute('aria-label')!, y: r.top + r.height / 2 }; });
  return all.flatMap((a, i) => words.filter(w => all.slice(i, i + w.length).map(x => x.ch).join('') === w && Math.abs(all[i + w.length - 1].y - a.y) > 12));
}), Object.keys(IDS).filter(w => w.length > 1));
/** What sticks out of the panel, and a card whose last line is cut off. */
const cut = (page: Page): Promise<string[]> => page.evaluate(() => {
  const box = document.querySelector('#panel')!.getBoundingClientRect(), card = document.querySelector<HTMLElement>('#sheet')!;
  const out = [...document.querySelectorAll('#panel button, #panel .line, #panel .line svg')].filter(e => e.getBoundingClientRect().width && e.getBoundingClientRect().right > box.right).map(e => `sticks out: ${e.textContent || e.getAttribute('aria-label')}`);
  return [...out, ...!card.hidden && card.classList.contains('cards') && card.scrollHeight > card.clientHeight + 1 ? ['the card is cut off'] : []];
});
const SCREENS = [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const;
for (const [name, viewport] of SCREENS) for (const { first, last } of CHAPTERS) test(`no row of text from ${first} on starts with a mark, no short word is torn, and nothing is cut off (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: first }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...[...await torn(page), ...await split(page), ...await cut(page)].map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 80 && (await p.state()).quest !== last; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

checkSight(['l3s44a_intro', 'l3s44a_end', 'l3s44b_intro', 'l3s44b_end', 'l3s44c_intro', 'l3s44c_film', 'l3s44c_end'].map(s => [s, ['painter', 'eater']] as const));
