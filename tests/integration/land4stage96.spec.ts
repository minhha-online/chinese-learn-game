// Stage 96, A jar of rain (design/stage-96-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['院长', '抱', '爱心', '感动', '感人', '感受', '感觉'], B = ['幸福', '人生', '一生', '放弃', '失去', '羡慕', '信心'], C = ['自信', '笨', '面对', '困难', '好好', '可惜'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 96', first: 'rv_s96a_intro', last: 'rv_s96a_end', words: A,
    steps: ['rv_s96a_teach1', 'rv_s96a_signs', 'rv_s96a_hear1', 'rv_s96a_ink1', 'rv_s96a_teach2', 'rv_s96a_read', 'rv_s96a_hear2', 'rv_s96a_say', 'rv_s96a_ink2', 'rv_s96a_apart', 'rv_s96a_jars', 'rv_s96a_gift', 'rv_s96a_greet', 'rv_s96a_pig'],
    serve: [], lies: ['rv_s96a_hear1', 'rv_s96a_hear2', 'rv_s96a_jars', 'rv_s96a_pig'], tap: ['rv_s96a_signs', 'rv_s96a_hear1', 'rv_s96a_read', 'rv_s96a_hear2', 'rv_s96a_say', 'rv_s96a_apart', 'rv_s96a_jars', 'rv_s96a_gift', 'rv_s96a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 96', first: 'rv_s96b_intro', last: 'rv_s96b_end', words: B,
    steps: ['rv_s96b_teach1', 'rv_s96b_signs', 'rv_s96b_hear1', 'rv_s96b_ink1', 'rv_s96b_teach2', 'rv_s96b_read', 'rv_s96b_hear2', 'rv_s96b_say', 'rv_s96b_ink2', 'rv_s96b_backs', 'rv_s96b_life', 'rv_s96b_order', 'rv_s96b_one', 'rv_s96b_pig'],
    serve: [], lies: ['rv_s96b_hear1', 'rv_s96b_hear2', 'rv_s96b_life', 'rv_s96b_pig'], tap: ['rv_s96b_signs', 'rv_s96b_hear1', 'rv_s96b_read', 'rv_s96b_hear2', 'rv_s96b_say', 'rv_s96b_backs', 'rv_s96b_life', 'rv_s96b_order', 'rv_s96b_one', 'rv_s96b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 96', first: 'rv_s96c_intro', last: 'rv_s96c_end', words: C,
    steps: ['rv_s96c_teach1', 'rv_s96c_signs', 'rv_s96c_hear1', 'rv_s96c_ink1', 'rv_s96c_teach2', 'rv_s96c_read', 'rv_s96c_hear2', 'rv_s96c_say', 'rv_s96c_ink2', 'rv_s96c_reply', 'rv_s96c_places', 'rv_s96c_draft', 'rv_s96c_label', 'rv_s96c_pig', 'rv_s96c_film'],
    serve: [], lies: ['rv_s96c_hear1', 'rv_s96c_hear2', 'rv_s96c_places', 'rv_s96c_pig'], tap: ['rv_s96c_signs', 'rv_s96c_hear1', 'rv_s96c_read', 'rv_s96c_hear2', 'rv_s96c_say', 'rv_s96c_reply', 'rv_s96c_places', 'rv_s96c_draft', 'rv_s96c_label', 'rv_s96c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 95 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s96a_intro', 'rv_s96a_intro', 'rv_s96a_end', ['hsk4_0897', 'hsk4_0014', 'hsk4_0003', 'hsk4_0224', 'hsk4_0231', 'hsk4_0233', 'hsk4_0228']],
  ['rv_s96a_end', 'rv_s96b_intro', 'rv_s96b_end', ['hsk4_0819', 'hsk4_0612', 'hsk4_0872', 'hsk4_0191', 'hsk4_0664', 'hsk4_0800', 'hsk4_0826']],
  ['rv_s96b_end', 'rv_s96c_intro', 'rv_s96c_end', ['hsk4_0980', 'hsk4_0024', 'hsk4_0505', 'hsk4_0445', 'hsk4_0290', 'hsk4_0433']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s96c_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 130);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${id} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${id} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${id} used`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'rv_s96c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s96a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s96a_end', ['matron']], ['rv_s96b_end', ['matron']], ['rv_s96c_end', ['matron']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).toBeTruthy();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: a jar on the shelf, a photograph, and a place to go. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s96a_apart', 'rv_s96a_jars', [['院长坐火车去看孩子们', 'train'], ['那个孩子抱着瓶子笑了', 'laugh'], ['听见家乡的雨', 'rain'], ['听着大海的声音', 'sea']], 'rain'],
  ['rv_s96b_backs', 'rv_s96b_life', [['住在河边', 'home'], ['他们失去了房子', 'flood'], ['羡慕会唱歌的鸟', 'bird'], ['开始录音', 'tape']], 'tape'],
  ['rv_s96c_reply', 'rv_s96c_places', [['在窗边等等吧', 'window'], ['去找朋友帮忙', 'friend'], ['今天好好睡觉吧', 'bed'], ['来广播吧', 'mic']], 'mic'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one board of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** What is said once the true one is chosen. */
const HEARD = { inside: '你听，有个孩子在笑', ordered: '现在故事从头开始了', kept: '雨声一直在这个瓶子里', again: '第二天，孩子又来了', labelled: '说出困难，才能解决问题' };
/** A step that asks for no word: only one board is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string, string][] = [
  ['rv_s96a_jars', 'rv_s96a_gift', 'rain', ['sweets', 'rain', 'silent'], HEARD.inside, 'rv_s96a_greet', '瓶子是空的'],
  ['rv_s96b_life', 'rv_s96b_order', 'right', ['back', 'mixed', 'right'], HEARD.ordered, 'rv_s96b_one', '最后才是瓶子'],
  ['rv_s96b_order', 'rv_s96b_one', 'one', ['one', 'all', 'none'], HEARD.kept, 'rv_s96b_pig', '只有一个孩子'],
  ['rv_s96c_ink2', 'rv_s96c_reply', 'again', ['throw', 'again', 'other'], HEARD.again, 'rv_s96c_places', '明天再试一次'],
  ['rv_s96c_draft', 'rv_s96c_label', 'low', ['low', 'stupid', 'heavy'], HEARD.labelled, 'rv_s96c_pig', '机器不笨'],
];
for (const [from, step, right, ids, heard, next, asked] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  // The question is heard, and can be heard again: without it nobody could know which one is meant.
  expect((await spoken(page)).at(-1)).toContain(asked); expect(await page.locator('body').innerText()).toContain('Nghe lại');
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** A wave and a hug are both a good answer: the director thanks for the one that was chosen, and neither counts for a word. */
for (const [id, thanks] of [['wave', '很高兴认识你'], ['hug', '谢谢你，我很感动']] as const) test(`rv_s96a_greet: a ${id} is a good answer, and it is not scored`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s96a_gift' }); await p.until('rv_s96a_greet'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => t.id)).toEqual(['wave', 'hug']);
  await pick(p, id); await p.wait(40);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain(thanks);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s96a_pig'); expect(p.errors).toEqual([]);
});

/** The story can be heard again and again: it leads back to the end of the chapter, and nobody learns a word faster by it. */
test('hearing the story again adds nothing to the words, and leads back', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s96a_end' }); await p.wait(60);
  const before = await kept(page, 'picnic');
  for (let i = 0; i < 2; i++) {
    await p.key('KeyG'); expect((await p.state()).quest).toBe('rv_s96a_again');
    await p.until('rv_s96a_end', 5); await p.wait(60);
  }
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s96b_intro', 3); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene. A film is 感人, somebody who listens is 感动: each is wrong in the other's place. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s96a_apart', [['感人', [], ['感动', '抱']], ['感动', [], ['感受', '感人']], ['感受', [], ['感动', '感人']]]],
  ['rv_s96b_backs', [['人生', [], ['羡慕', '放弃']], ['一生', [], ['信心', '失去']], ['失去', [], ['幸福', '羡慕']]]],
  ['rv_s96c_draft', [['自信', [], ['困难', '可惜']], ['面对', [], ['好好', '自信']], ['可惜', [], ['面对', '好好']]]],
];
for (const [step, rounds] of CHOSEN) test(`${step}: every wrong choice is answered in its own way, and only a right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [n, [want, also, wrong]] of rounds.entries()) {
    await p.wait(60); const s = await p.state(), said = new Set<string>();
    expect(s.targets.filter(t => t.right).map(t => t.id).sort()).toEqual([want, ...also].sort()); expect(s.targets.length).toBe(1 + also.length + wrong.length);
    for (const id of wrong) { await pick(p, id); await p.wait(20); said.add(await page.locator('#msg').innerText()); await p.wait(240); expect((await p.state()).solved).toBe(false); expect((await p.state()).targets.find(t => t.id === want)!.right).toBe(true); }
    expect(said.size, `round ${n + 1}`).toBe(wrong.length); for (const t of said) expect(t.length).toBeGreaterThan(30);
    await pick(p, also[0] ?? want); await p.wait(250);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s96a_read', ['better', 'film', 'feel']], ['rv_s96b_read', ['match', 'exam', 'envy']], ['rv_s96c_read', ['stuck', 'missed', 'rest']]];
for (const [step, want] of READ) test(`${step}: each notice fits one of the four places, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); const s = await p.state(); expect(s.targets.length).toBe(id === want[0] ? s.targets.length : 4); expect(s.targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['rv_s96a_say', [['院长', '西瓜'], ['很有', '没有'], ['爱心', '帽子']], ['院长', '很有', '爱心']],
    ['rv_s96a_say', [['这个故事', '这条裙子'], ['让我', '让鱼'], ['很感动', '很生气']], ['这个故事', '让我', '很感动']],
    ['rv_s96a_say', [['请说说', '请忘记'], ['你的', '月亮的'], ['感受', '椅子']], ['请说说', '你的', '感受']],
  ],
  [
    ['rv_s96b_say', [['我们', '小猫'], ['不要', '快点儿'], ['放弃', '洗澡']], ['我们', '不要', '放弃']],
    ['rv_s96b_say', [['我', '西瓜'], ['很羡慕', '很害怕'], ['你的声音', '你的面条儿']], ['我', '很羡慕', '你的声音']],
    ['rv_s96b_say', [['大家', '椅子'], ['都有', '都丢了'], ['信心', '裙子']], ['大家', '都有', '信心']],
  ],
  [
    ['rv_s96c_say', [['别说', '快说'], ['机器', '月亮'], ['笨', '饿']], ['别说', '机器', '笨']],
    ['rv_s96c_say', [['我们', '小鱼'], ['一起', '不要'], ['面对困难', '面对面条儿']], ['我们', '一起', '面对困难']],
    ['rv_s96c_say', [['你', '雪人'], ['要', '不要'], ['好好休息', '好好跳舞']], ['你', '要', '好好休息']],
  ],
];
for (const rounds of BUILT) test(`${rounds[0][0]}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: rounds[0][0] });
  for (const [r, [, rows, want]] of rounds.entries()) {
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

/** Listening match tests: what is heard corresponds to the exact matching picture out of four. */
const MEANT: [string, string, [string, string][]][] = [
  ['rv_s96a_signs', 'rv_s96a_hear1', [['抱了一下朋友', 'hug'], ['让我非常感动', 'moved'], ['院长在会议室', 'dean'], ['很有爱心的人', 'kind']]],
  ['rv_s96a_read', 'rv_s96a_hear2', [['说说你的感受', 'feel'], ['感觉舒服多了', 'better'], ['电影非常感人', 'film']]],
  ['rv_s96b_signs', 'rv_s96b_hear1', [['人生目标', 'goal'], ['幸福的生活', 'happy'], ['一生难忘的旅行', 'trip'], ['千万不要放弃', 'dont']]],
  ['rv_s96b_read', 'rv_s96b_hear2', [['我很羡慕他', 'envy'], ['没有失去信心', 'match'], ['有信心通过考试', 'exam']]],
  ['rv_s96c_signs', 'rv_s96c_hear1', [['面对这个问题', 'face'], ['在台上说话非常自信', 'stage'], ['他不笨', 'slow']]],
  ['rv_s96c_read', 'rv_s96c_hear2', [['好好休息一下', 'rest'], ['真可惜', 'missed'], ['遇到困难的时候', 'stuck']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard matches one of four props`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['rv_s96a_signs', 'rv_s96a_hear1'], ['rv_s96a_read', 'rv_s96a_hear2'], ['rv_s96a_apart', 'rv_s96a_jars'], ['rv_s96a_greet', 'rv_s96a_pig'], ['rv_s96b_signs', 'rv_s96b_hear1'], ['rv_s96b_read', 'rv_s96b_hear2'], ['rv_s96b_backs', 'rv_s96b_life'], ['rv_s96b_one', 'rv_s96b_pig'], ['rv_s96c_signs', 'rv_s96c_hear1'], ['rv_s96c_read', 'rv_s96c_hear2'], ['rv_s96c_reply', 'rv_s96c_places'], ['rv_s96c_label', 'rv_s96c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  await p.until(last, 130);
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

const SCREENS = [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const;
for (const [name, viewport] of SCREENS) for (const { first, last } of CHAPTERS) test(`no row of text from ${first} on starts with a mark, and no short word is torn (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: first }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...[...await torn(page), ...await split(page)].map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 80 && (await p.state()).quest !== last; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

checkSight([
  ['rv_s96a_intro', ['matron']], ['rv_s96a_end', ['matron']],
  ['rv_s96b_intro', ['matron']], ['rv_s96b_end', ['matron']],
  ['rv_s96c_intro', ['matron']], ['rv_s96c_film', ['matron']], ['rv_s96c_end', ['matron']],
]);
