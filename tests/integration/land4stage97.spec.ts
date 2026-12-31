// Stage 97, If the line is quiet (design/stage-97-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['通', '也许', '恐怕', '要是', '既然', '尽管', '即使'], B = ['不管', '不论', '无论', '任何', '无', '无法', '只好'], C = ['不必', '不过', '却', '然而', '是否', '再说'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 97', first: 'rv_s97a_intro', last: 'rv_s97a_end', words: A,
    steps: ['rv_s97a_teach1', 'rv_s97a_signs', 'rv_s97a_hear1', 'rv_s97a_ink1', 'rv_s97a_teach2', 'rv_s97a_read', 'rv_s97a_hear2', 'rv_s97a_say', 'rv_s97a_ink2', 'rv_s97a_gaps', 'rv_s97a_dial', 'rv_s97a_pig', 'rv_s97a_fix'],
    serve: [], lies: ['rv_s97a_hear1', 'rv_s97a_hear2', 'rv_s97a_pig'], tap: ['rv_s97a_signs', 'rv_s97a_hear1', 'rv_s97a_read', 'rv_s97a_hear2', 'rv_s97a_say', 'rv_s97a_gaps', 'rv_s97a_dial', 'rv_s97a_pig', 'rv_s97a_fix'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 97', first: 'rv_s97b_intro', last: 'rv_s97b_end', words: B,
    steps: ['rv_s97b_teach1', 'rv_s97b_signs', 'rv_s97b_hear1', 'rv_s97b_ink1', 'rv_s97b_teach2', 'rv_s97b_read', 'rv_s97b_hear2', 'rv_s97b_say', 'rv_s97b_ink2', 'rv_s97b_gaps', 'rv_s97b_rule', 'rv_s97b_pig'],
    serve: [], lies: ['rv_s97b_hear1', 'rv_s97b_hear2', 'rv_s97b_pig'], tap: ['rv_s97b_signs', 'rv_s97b_hear1', 'rv_s97b_read', 'rv_s97b_hear2', 'rv_s97b_say', 'rv_s97b_gaps', 'rv_s97b_rule', 'rv_s97b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 97', first: 'rv_s97c_intro', last: 'rv_s97c_end', words: C,
    steps: ['rv_s97c_teach1', 'rv_s97c_signs', 'rv_s97c_hear1', 'rv_s97c_ink1', 'rv_s97c_teach2', 'rv_s97c_read', 'rv_s97c_hear2', 'rv_s97c_say', 'rv_s97c_ink2', 'rv_s97c_gaps', 'rv_s97c_marks', 'rv_s97c_tape', 'rv_s97c_pig', 'rv_s97c_film'],
    serve: [], lies: ['rv_s97c_hear1', 'rv_s97c_hear2', 'rv_s97c_marks', 'rv_s97c_pig'], tap: ['rv_s97c_signs', 'rv_s97c_hear1', 'rv_s97c_read', 'rv_s97c_hear2', 'rv_s97c_say', 'rv_s97c_gaps', 'rv_s97c_marks', 'rv_s97c_tape', 'rv_s97c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 96 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s97a_intro', 'rv_s97a_intro', 'rv_s97a_end', ['hsk4_0734', 'hsk4_0860', 'hsk4_0437', 'hsk4_0855', 'hsk4_0400', 'hsk4_0390', 'hsk4_0402']],
  ['rv_s97a_end', 'rv_s97b_intro', 'rv_s97b_end', ['hsk4_0051', 'hsk4_0055', 'hsk4_0782', 'hsk4_0611', 'hsk4_0777', 'hsk4_0779', 'hsk4_0942']],
  ['rv_s97b_end', 'rv_s97c_intro', 'rv_s97c_end', ['hsk4_0045', 'hsk4_0053', 'hsk4_0600', 'hsk4_0606', 'hsk4_0653', 'hsk4_0911']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s97c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s97c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s97a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s97a_end', ['reporter', 'graduate']], ['rv_s97b_end', ['reporter', 'graduate']], ['rv_s97c_end', ['reporter', 'graduate']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each village is heard of once, and gets one of four marks. The echo is never asked for: it is only the machine's own voice. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s97c_gaps', 'rv_s97c_marks', [['山上的人是否听到，我们还不知道', 'unknown'], ['东边的人收到信了，不过回答晚了', 'yes'], ['河边的人说，不必再送信了', 'no']], 'echo'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one mark of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Four steps that ask for no word: in each round one of three things is true, a wrong one says why and changes nothing, and nothing is counted. The true one is another thing in every round. */
const TRUE: [string, string, [string, string, string[], string][], string][] = [
  ['rv_s97a_gaps', 'rv_s97a_dial', [['电话打不通，也许他不在家', 'dead', ['away', 'dead', 'angry'], '对，我们只知道电话不通'], ['现在电话通了，没有人说话', 'open', ['open', 'asleep', 'dead'], '对，电话通了。别的，还不知道']], 'rv_s97a_pig'],
  ['rv_s97a_pig', 'rv_s97a_fix', [['既然机器坏了，我们现在就修', 'broken', ['maybe', 'fine', 'broken'], '对，机器真的坏了'], ['要是机器坏了，我们就修', 'maybe', ['broken', 'maybe', 'fine'], '对，机器坏没坏，还不知道']], 'rv_s97a_end'],
  ['rv_s97b_gaps', 'rv_s97b_rule', [['机器开着，可是没有声音', 'keep', ['refused', 'keep', 'bin'], '不管有没有回答，信都留着'], ['过了三天，回信才到', 'answer', ['answer', 'echo', 'refused'], '晚到的回答，也是回答'], ['电话不通，信无法送到', 'mend', ['sent', 'refused', 'mend'], '先修好，再送一次']], 'rv_s97b_pig'],
  ['rv_s97c_marks', 'rv_s97c_tape', [['广播很成功，却没有人回答', 'quiet', ['clap', 'answer', 'quiet'], '对，后面没有声音'], ['机器很旧，然而声音还很清楚', 'clear', ['clear', 'smoke', 'quiet'], '对，雨声很清楚']], 'rv_s97c_pig'],
];
for (const [from, step, rounds, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  const before = await kept(page, 'picnic');
  expect(new Set(rounds.map(r => r[1])).size).toBe(rounds.length);
  for (const [n, [zh, right, ids, found]] of rounds.entries()) {
    await p.wait(60); const s = await p.state(), told = new Set<string>();
    expect(s.kind).toBeFalsy(); expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
    const left = [...ids]; for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); told.add(await page.locator('#msg').innerText()); await p.wait(240); left.splice(left.indexOf(id), 1); expect((await p.state()).targets.map(t => t.id)).toEqual(left); }
    expect(told.size).toBe(2); for (const t of told) expect(t.length).toBeGreaterThan(30);
    await pick(p, right); await p.wait(40); expect((await p.state()).solved).toBe(n === rounds.length - 1); expect((await spoken(page)).at(-1)).toContain(found); if (n < rounds.length - 1) await p.wait(240);
  }
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right and what is not. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s97a_gaps', [['通', [], ['也许', '既然']], ['尽管', [], ['要是', '通']], ['恐怕', [], ['既然', '通']], ['既然', [], ['尽管', '通']]]],
  ['rv_s97b_gaps', [['无法', [], ['任何', '不管']], ['只好', [], ['无', '不论']], ['任何', [], ['只好', '不论']], ['不论', [], ['无法', '任何']]]],
  ['rv_s97c_gaps', [['不必', [], ['再说', '任何']], ['却', [], ['不必', '再说']], ['是否', [], ['然而', '再说']], ['再说', [], ['然而', '是否']]]],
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
const READ: [string, string[]][] = [['rv_s97a_read', ['since', 'though', 'evenif']], ['rv_s97b_read', ['hush', 'home', 'cannot']], ['rv_s97c_read', ['tried', 'later', 'meeting']]];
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
    ['rv_s97a_say', [['要是电话', '要是西瓜'], ['不通，我们', '不通，月亮'], ['就去看看', '就唱首歌']], ['要是电话', '不通，我们', '就去看看']],
    ['rv_s97a_say', [['既然下雨', '既然下蛋'], ['了，我们就', '了，椅子就'], ['在这里等', '在天上飞']], ['既然下雨', '了，我们就', '在这里等']],
    ['rv_s97a_say', [['也许他', '也许门'], ['明天', '去年'], ['会回答', '会做饭']], ['也许他', '明天', '会回答']],
  ],
  [
    ['rv_s97b_say', [['不管有没有', '小狗有没有'], ['回答，我们', '回答，大象'], ['都留着信', '都洗着信']], ['不管有没有', '回答，我们', '都留着信']],
    ['rv_s97b_say', [['任何人', '任何鱼'], ['都可以晚', '都不敢晚'], ['一点儿回答', '一点儿洗澡']], ['任何人', '都可以晚', '一点儿回答']],
    ['rv_s97b_say', [['机器坏了，', '裤子破了，'], ['我们只好', '奶奶只好'], ['先修', '先跳舞']], ['机器坏了，', '我们只好', '先修']],
  ],
  [
    ['rv_s97c_say', [['你', '你的鞋'], ['不必', '忘了'], ['现在回答', '现在起床']], ['你', '不必', '现在回答']],
    ['rv_s97c_say', [['电话响了，', '肚子响了，'], ['却没有人', '却没有猫'], ['说话', '唱歌']], ['电话响了，', '却没有人', '说话']],
    ['rv_s97c_say', [['请告诉我', '请告诉鸡'], ['你是否', '椅子是否'], ['听到了', '感冒了']], ['请告诉我', '你是否', '听到了']],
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
  ['rv_s97a_signs', 'rv_s97a_hear1', [['也许他路上堵车了，再等等吧', 'perhaps'], ['现在已经九点了，恐怕来不及了', 'afraid'], ['他的电话一直打不通', 'tong'], ['要是明天不下雨，我们就去爬山', 'ifsun']]],
  ['rv_s97a_read', 'rv_s97a_hear2', [['即使明天会下雨，我也要去', 'evenif'], ['既然你不想去，那我们就不去了', 'since'], ['尽管下着雨，他还是准时来了', 'though']]],
  ['rv_s97b_signs', 'rv_s97b_hear1', [['不论结果怎样，我们都要试试', 'result'], ['不管多忙，他每天都会看书', 'busy'], ['如果你有任何问题，随时可以问我', 'question'], ['无论多忙，他每天都运动', 'sport']]],
  ['rv_s97b_read', 'rv_s97b_hear2', [['外面下大雨，我们只好待在家里', 'home'], ['因为下雨，我们无法出去玩', 'cannot'], ['教室里安静得无人说话', 'hush']]],
  ['rv_s97c_signs', 'rv_s97c_hear1', [['你不必担心，我会准时到的', 'worry'], ['这件衣服很好看，不过有点儿贵', 'clothes'], ['他很想去，却没有时间', 'want']]],
  ['rv_s97c_read', 'rv_s97c_hear2', [['请告诉我你明天是否参加会议', 'meeting'], ['他很努力，然而结果并不理想', 'tried'], ['这件事等明天再说吧', 'later']]],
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

for (const [from, step] of [['rv_s97a_signs', 'rv_s97a_hear1'], ['rv_s97a_read', 'rv_s97a_hear2'], ['rv_s97a_gaps', 'rv_s97a_dial'], ['rv_s97a_gaps', 'rv_s97a_pig'], ['rv_s97a_gaps', 'rv_s97a_fix'], ['rv_s97b_signs', 'rv_s97b_hear1'], ['rv_s97b_read', 'rv_s97b_hear2'], ['rv_s97b_gaps', 'rv_s97b_rule'], ['rv_s97b_gaps', 'rv_s97b_pig'], ['rv_s97c_signs', 'rv_s97c_hear1'], ['rv_s97c_read', 'rv_s97c_hear2'], ['rv_s97c_gaps', 'rv_s97c_marks'], ['rv_s97c_gaps', 'rv_s97c_tape'], ['rv_s97c_gaps', 'rv_s97c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** A receiver is silent, late or cut off, and none of that is a refusal (design/stage-97-plan.md). */
test('the letter to a silent, a late or a cut-off receiver is never marked as refused', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s97b_gaps' }); await p.until('rv_s97b_rule');
  for (const right of ['keep', 'answer', 'mend']) {
    await p.wait(60); const refused = (await p.state()).targets.find(t => t.id === 'refused')!; expect(refused.right).toBe(false);
    await pick(p, 'refused'); await p.wait(240); expect((await p.state()).solved).toBe(false); await pick(p, right); await p.wait(240);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

checkSight([
  ['rv_s97a_intro', ['reporter', 'graduate']], ['rv_s97a_end', ['reporter', 'graduate']],
  ['rv_s97b_intro', ['reporter', 'graduate']], ['rv_s97b_end', ['reporter', 'graduate']],
  ['rv_s97c_intro', ['reporter', 'graduate']], ['rv_s97c_film', ['reporter', 'graduate']], ['rv_s97c_end', ['reporter', 'graduate']],
]);
