// Stage 84, The nurse's weather board (design/stage-84-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['鼻子', '胳膊', '皮肤', '全身', '肚子', '血', '心'], B = ['体温', '体检', '大夫', '护士', '打针', '咳', '咳嗽'], C = ['头痛', '痛', '难受', '受伤', '严重', '受不了'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 84', first: 'rv_s84a_intro', last: 'rv_s84a_end', words: A,
    steps: ['rv_s84a_teach1', 'rv_s84a_signs', 'rv_s84a_hear1', 'rv_s84a_ink1', 'rv_s84a_teach2', 'rv_s84a_read', 'rv_s84a_hear2', 'rv_s84a_say', 'rv_s84a_ink2', 'rv_s84a_marks', 'rv_s84a_pig'],
    serve: [], lies: ['rv_s84a_hear1', 'rv_s84a_hear2', 'rv_s84a_marks', 'rv_s84a_pig'], tap: ['rv_s84a_signs', 'rv_s84a_hear1', 'rv_s84a_read', 'rv_s84a_hear2', 'rv_s84a_say', 'rv_s84a_marks', 'rv_s84a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 84', first: 'rv_s84b_intro', last: 'rv_s84b_end', words: B,
    steps: ['rv_s84b_teach1', 'rv_s84b_signs', 'rv_s84b_hear1', 'rv_s84b_ink1', 'rv_s84b_teach2', 'rv_s84b_read', 'rv_s84b_hear2', 'rv_s84b_say', 'rv_s84b_ink2', 'rv_s84b_count', 'rv_s84b_chart', 'rv_s84b_pig'],
    serve: [], lies: ['rv_s84b_hear1', 'rv_s84b_hear2', 'rv_s84b_count', 'rv_s84b_pig'], tap: ['rv_s84b_signs', 'rv_s84b_hear1', 'rv_s84b_read', 'rv_s84b_hear2', 'rv_s84b_say', 'rv_s84b_count', 'rv_s84b_chart', 'rv_s84b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 84', first: 'rv_s84c_intro', last: 'rv_s84c_end', words: C,
    steps: ['rv_s84c_teach1', 'rv_s84c_signs', 'rv_s84c_hear1', 'rv_s84c_ink1', 'rv_s84c_teach2', 'rv_s84c_read', 'rv_s84c_hear2', 'rv_s84c_say', 'rv_s84c_ink2', 'rv_s84c_quote', 'rv_s84c_tone', 'rv_s84c_pig', 'rv_s84c_film'],
    serve: [], lies: ['rv_s84c_hear1', 'rv_s84c_hear2', 'rv_s84c_quote', 'rv_s84c_pig'], tap: ['rv_s84c_signs', 'rv_s84c_hear1', 'rv_s84c_read', 'rv_s84c_hear2', 'rv_s84c_say', 'rv_s84c_quote', 'rv_s84c_tone', 'rv_s84c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 83 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s84a_intro', 'rv_s84a_intro', 'rv_s84a_end', ['hsk4_0040', 'hsk4_0241', 'hsk4_0550', 'hsk4_0597', 'hsk4_0181', 'hsk4_0812', 'hsk4_0814']],
  ['rv_s84a_end', 'rv_s84b_intro', 'rv_s84b_end', ['hsk4_0729', 'hsk4_0739', 'hsk4_0121', 'hsk4_0316', 'hsk4_0143', 'hsk4_0423', 'hsk4_0430']],
  ['rv_s84b_end', 'rv_s84c_intro', 'rv_s84c_end', ['hsk4_0748', 'hsk4_0732', 'hsk4_0523', 'hsk4_0680', 'hsk4_0853', 'hsk4_0675']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s84c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s84c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s84a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s84a_end', ['nurse']], ['rv_s84b_end', ['nurse']], ['rv_s84c_end', ['nurse']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: which part of the puppet, and which report says what the patient said. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s84a_ink2', 'rv_s84a_marks', [['我的鼻子有点儿不舒服', 'nose'], ['我的肚子现在很饿', 'belly'], ['我的右胳膊有点儿疼', 'arm'], ['我的皮肤太干了', 'skin']], 'skin'],
  ['rv_s84c_ink2', 'rv_s84c_quote', [['我现在有点儿头痛', 'little'], ['我肚子痛得很', 'belly'], ['我的头很痛，我真受不了', 'much'], ['我的右胳膊受伤了', 'arm']], 'arm'],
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

/** A step that asks for no word: only one pair of charts is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s84b_count', 'rv_s84b_chart', 'right', ['same', 'right', 'swap'], '两个表分开了', 'rv_s84b_pig'],
];
for (const [from, step, right, ids, heard, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: a number of a body or of the day, and what each patient said. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s84b_count', [['体温', [], ['气温', '护士']], ['气温', [], ['体温', '体检']], ['体检', [], ['气温', '护士']]]],
  ['rv_s84c_tone', [['痛', [], ['皮肤', '体检']], ['严重', [], ['受伤', '体温']], ['受不了', [], ['受伤', '体检']], ['受伤', [], ['严重', '受不了']]]],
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
const READ: [string, string[]][] = [['rv_s84a_read', ['belly', 'blood', 'heart']], ['rv_s84b_read', ['cough', 'shot', 'night']], ['rv_s84c_read', ['hurt', 'serious', 'unbear']]];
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
    ['rv_s84a_say', [['请指一指', '请吃一吃'], ['你的', '小猫的'], ['鼻子', '杯子']], ['请指一指', '你的', '鼻子']],
    ['rv_s84a_say', [['请把右', '请把左'], ['胳膊', '帽子'], ['放下来', '吃下去']], ['请把右', '胳膊', '放下来']],
    ['rv_s84a_say', [['请把纸', '请把鱼'], ['放在', '扔在'], ['肚子上', '桌子下']], ['请把纸', '放在', '肚子上']],
  ],
  [
    ['rv_s84b_say', [['我们去', '我们搬'], ['医院', '剧院'], ['体检', '吃饭']], ['我们去', '医院', '体检']],
    ['rv_s84b_say', [['请护士', '请小狗'], ['帮他', '帮猫'], ['测体温', '喝热汤']], ['请护士', '帮他', '测体温']],
    ['rv_s84b_say', [['请记下', '请吃下'], ['他的', '小猫的'], ['咳嗽', '面条']], ['请记下', '他的', '咳嗽']],
  ],
  [
    ['rv_s84c_say', [['她说', '她唱'], ['现在', '明年'], ['有点儿头痛', '很高兴']], ['她说', '现在', '有点儿头痛']],
    ['rv_s84c_say', [['他说', '他写'], ['肚子', '帽子'], ['突然很痛', '有点儿饿']], ['他说', '肚子', '突然很痛']],
    ['rv_s84c_say', [['他说', '他猜'], ['踢足球时', '看电视时'], ['受伤了', '笑起来了']], ['他说', '踢足球时', '受伤了']],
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
  ['rv_s84a_signs', 'rv_s84a_hear1', [['我感冒了，鼻子不舒服', 'nose'], ['跑步以后我全身都是汗', 'body'], ['我昨天打球时伤了右胳膊', 'arm'], ['冬天要多喝水，保护皮肤', 'skin']]],
  ['rv_s84a_read', 'rv_s84a_hear2', [['妈妈的心终于放下了', 'heart'], ['现在肚子有点儿饿', 'belly'], ['他的手受伤了，一直在流血', 'blood']]],
  ['rv_s84b_signs', 'rv_s84b_hear1', [['医生先帮他测了体温', 'temp'], ['那位护士对我们非常耐心', 'nurse'], ['我父母每年都会去体检', 'check'], ['大夫说他只需要多休息几天', 'doctor']]],
  ['rv_s84b_read', 'rv_s84b_hear2', [['我弟弟晚上一直咳嗽', 'night'], ['医生说需要打针', 'shot'], ['刚刚又咳了两声', 'cough']]],
  ['rv_s84c_signs', 'rv_s84c_hear1', [['我的肚子突然很痛', 'pain'], ['我感冒了，头有点儿难受', 'unwell'], ['昨晚没睡好，现在有点儿头痛', 'head']]],
  ['rv_s84c_read', 'rv_s84c_hear2', [['空气污染的问题越来越严重了', 'serious'], ['不小心受伤了', 'hurt'], ['夏天太热了，我真受不了', 'unbear']]],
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

for (const [from, step] of [['rv_s84a_signs', 'rv_s84a_hear1'], ['rv_s84a_read', 'rv_s84a_hear2'], ['rv_s84a_ink2', 'rv_s84a_marks'], ['rv_s84a_ink2', 'rv_s84a_pig'], ['rv_s84b_signs', 'rv_s84b_hear1'], ['rv_s84b_read', 'rv_s84b_hear2'], ['rv_s84b_chart', 'rv_s84b_pig'], ['rv_s84c_signs', 'rv_s84c_hear1'], ['rv_s84c_read', 'rv_s84c_hear2'], ['rv_s84c_ink2', 'rv_s84c_quote'], ['rv_s84c_tone', 'rv_s84c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s84a_intro', ['nurse']], ['rv_s84a_end', ['nurse']],
  ['rv_s84b_intro', ['nurse']], ['rv_s84b_end', ['nurse']],
  ['rv_s84c_intro', ['nurse']], ['rv_s84c_film', ['nurse']], ['rv_s84c_end', ['nurse']],
]);
