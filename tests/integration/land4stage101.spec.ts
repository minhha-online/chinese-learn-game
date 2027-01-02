// Stage 101, The echo in the wire (design/stage-101-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['原因', '由于', '因此', '引起', '将', '使', '产生'], B = ['由', '与', '同时', '叫作', '加快', '将要', '快速'], C = ['随着', '推出', '直接', '乱', '正常', '改变'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 101', first: 'rv_s101a_intro', last: 'rv_s101a_end', words: A,
    steps: ['rv_s101a_teach1', 'rv_s101a_signs', 'rv_s101a_hear1', 'rv_s101a_ink1', 'rv_s101a_teach2', 'rv_s101a_read', 'rv_s101a_hear2', 'rv_s101a_say', 'rv_s101a_ink2', 'rv_s101a_gaps', 'rv_s101a_circuit', 'rv_s101a_pig'],
    serve: [], lies: ['rv_s101a_hear1', 'rv_s101a_hear2', 'rv_s101a_pig'], tap: ['rv_s101a_signs', 'rv_s101a_hear1', 'rv_s101a_read', 'rv_s101a_hear2', 'rv_s101a_say', 'rv_s101a_gaps', 'rv_s101a_circuit', 'rv_s101a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 101', first: 'rv_s101b_intro', last: 'rv_s101b_end', words: B,
    steps: ['rv_s101b_teach1', 'rv_s101b_signs', 'rv_s101b_hear1', 'rv_s101b_ink1', 'rv_s101b_teach2', 'rv_s101b_read', 'rv_s101b_hear2', 'rv_s101b_say', 'rv_s101b_ink2', 'rv_s101b_gaps', 'rv_s101b_voices', 'rv_s101b_pig'],
    serve: [], lies: ['rv_s101b_hear1', 'rv_s101b_hear2', 'rv_s101b_pig'], tap: ['rv_s101b_signs', 'rv_s101b_hear1', 'rv_s101b_read', 'rv_s101b_hear2', 'rv_s101b_say', 'rv_s101b_gaps', 'rv_s101b_voices', 'rv_s101b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 101', first: 'rv_s101c_intro', last: 'rv_s101c_end', words: C,
    steps: ['rv_s101c_teach1', 'rv_s101c_signs', 'rv_s101c_hear1', 'rv_s101c_ink1', 'rv_s101c_teach2', 'rv_s101c_read', 'rv_s101c_hear2', 'rv_s101c_say', 'rv_s101c_ink2', 'rv_s101c_gaps', 'rv_s101c_receipt', 'rv_s101c_pig', 'rv_s101c_film'],
    serve: [], lies: ['rv_s101c_hear1', 'rv_s101c_hear2', 'rv_s101c_pig'], tap: ['rv_s101c_signs', 'rv_s101c_hear1', 'rv_s101c_read', 'rv_s101c_hear2', 'rv_s101c_say', 'rv_s101c_gaps', 'rv_s101c_receipt', 'rv_s101c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 100 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s101a_intro', 'rv_s101a_intro', 'rv_s101a_end', ['hsk4_0896', 'hsk4_0890', 'hsk4_0864', 'hsk4_0869', 'hsk4_0329', 'hsk4_0649', 'hsk4_0070']],
  ['rv_s101a_end', 'rv_s101b_intro', 'rv_s101b_end', ['hsk4_0878', 'hsk4_0892', 'hsk4_0737', 'hsk4_0354', 'hsk4_0324', 'hsk4_0337', 'hsk4_0443']],
  ['rv_s101b_end', 'rv_s101c_intro', 'rv_s101c_end', ['hsk4_0706', 'hsk4_0753', 'hsk4_0945', 'hsk4_0485', 'hsk4_0926', 'hsk4_0218']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s101c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s101c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s101a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s101a_end', ['operator', 'eater']], ['rv_s101b_end', ['operator', 'eater']], ['rv_s101c_end', ['operator', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Three steps that ask for no word: in each round one of three things is true, a wrong one says why and changes nothing, and nothing is counted. The true one is another thing in every round. */
const TRUE: [string, string, [string, string, string[], string][], string][] = [
  ['rv_s101a_gaps', 'rv_s101a_circuit', [['先有信，然后才有回答', 'cforward', ['creverse', 'cforward', 'cloop'], '对，信在前面，回答在后面'], ['由于这条线，机器听到了自己', 'cutline', ['cutpower', 'cuthorn', 'cutline'], '机器听到的是自己的声音']], 'rv_s101a_pig'],
  ['rv_s101b_gaps', 'rv_s101b_voices', [['这个声音是由机器放出来的', 'vmachine', ['vperson', 'vmachine', 'vboth'], '对，是机器在说话'], ['机器与人同时在说话', 'vboth', ['vmachine', 'vboth', 'vturns'], '对，两个声音混在一起了'], ['现在只由一个人回答', 'vperson', ['vboth', 'vmachine', 'vperson'], '对，这才是回答']], 'rv_s101b_pig'],
  ['rv_s101c_gaps', 'rv_s101c_receipt', [['只有机器自己的声音，没有人回答', 'rwait', ['rdone', 'rwait', 'rbin'], '对，这封信还要等'], ['现在，一个人直接回答了', 'ronce', ['rwait', 'ronce', 'rtwo'], '对，灯亮了，只亮一次'], ['后来，机器的声音又回来了', 'rkeep', ['rtwo', 'rkeep', 'rdark'], '对，灯没有改变']], 'rv_s101c_pig'],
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
  ['rv_s101a_gaps', [['原因', [], ['引起', '因此']], ['由于', [], ['原因', '产生']], ['因此', [], ['原因', '产生']], ['引起', [], ['因此', '原因']]]],
  ['rv_s101b_gaps', [['由', [], ['叫作', '将要']], ['与', [], ['叫作', '由']], ['同时', [], ['叫作', '与']], ['叫作', [], ['由', '与']]]],
  ['rv_s101c_gaps', [['直接', [], ['改变', '随着']], ['随着', [], ['推出', '直接']], ['改变', [], ['正常', '直接']], ['正常', [], ['随着', '改变']]]],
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
const READ: [string, string[]][] = [['rv_s101a_read', ['make', 'will', 'arise']], ['rv_s101b_read', ['speed', 'soon', 'rapid']], ['rv_s101c_read', ['messy', 'normal', 'change']]];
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
    ['rv_s101a_say', [['由于接错了，', '由于下雨了，'], ['机器听到了', '冰箱听到了'], ['自己的声音', '自己的肚子']], ['由于接错了，', '机器听到了', '自己的声音']],
    ['rv_s101a_say', [['因此它', '但是西瓜'], ['以为有人', '以为有鱼'], ['回答', '唱歌']], ['因此它', '以为有人', '回答']],
    ['rv_s101a_say', [['这个声音', '这个包子'], ['使机器', '使桌子'], ['很高兴', '很饿']], ['这个声音', '使机器', '很高兴']],
  ],
  [
    ['rv_s101b_say', [['请你与我', '请鱼与我'], ['同时', '明年'], ['说话', '睡觉']], ['请你与我', '同时', '说话']],
    ['rv_s101b_say', [['这种声音', '这只小猫'], ['叫作', '不叫作'], ['广播', '面包']], ['这种声音', '叫作', '广播']],
    ['rv_s101b_say', [['回答要', '早饭要'], ['由人', '由桌子'], ['来说', '来吃']], ['回答要', '由人', '来说']],
  ],
  [
    ['rv_s101c_say', [['我们推出', '我们吃掉'], ['一个新的', '一个旧的'], ['办法', '帽子']], ['我们推出', '一个新的', '办法']],
    ['rv_s101c_say', [['让机器', '让西瓜'], ['正常', '随便'], ['工作', '唱歌']], ['让机器', '正常', '工作']],
    ['rv_s101c_say', [['请你', '请椅子'], ['直接', '慢慢'], ['回答我', '抱抱我']], ['请你', '直接', '回答我']],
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
  ['rv_s101a_signs', 'rv_s101a_hear1', [['由于下大雨，航班推迟了两个小时', 'due'], ['这篇文章引起了很多人的注意', 'cause'], ['我到现在还不知道他迟到的原因', 'reason'], ['他每天努力练习，因此进步很快', 'therefore']]],
  ['rv_s101a_read', 'rv_s101a_hear2', [['比赛将于明天上午九点开始', 'will'], ['她对中国文化产生了兴趣', 'arise'], ['老师的鼓励使他重新有了信心', 'make']]],
  ['rv_s101b_signs', 'rv_s101b_hear1', [['两人几乎同时到了教室', 'same'], ['这次活动由王老师负责组织', 'by'], ['中国有一种动物叫作大熊猫', 'named'], ['我们愿意与你们长期合作', 'with']]],
  ['rv_s101b_read', 'rv_s101b_hear2', [['快迟到了，我们加快速度吧', 'speed'], ['新年将要到来，大家都很高兴', 'soon'], ['这几年城市发展得非常快速', 'rapid']]],
  ['rv_s101c_signs', 'rv_s101c_hear1', [['公司最近推出了新产品', 'launch'], ['随着天气变冷，要多穿衣服', 'along'], ['你有什么问题可以直接问我', 'direct']]],
  ['rv_s101c_read', 'rv_s101c_hear2', [['下雨改变了我们的计划', 'change'], ['你的房间太乱了，快收拾一下吧', 'messy'], ['手机今天可以正常使用', 'normal']]],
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

for (const [from, step] of [['rv_s101a_signs', 'rv_s101a_hear1'], ['rv_s101a_read', 'rv_s101a_hear2'], ['rv_s101a_gaps', 'rv_s101a_circuit'], ['rv_s101a_gaps', 'rv_s101a_pig'], ['rv_s101b_signs', 'rv_s101b_hear1'], ['rv_s101b_read', 'rv_s101b_hear2'], ['rv_s101b_gaps', 'rv_s101b_voices'], ['rv_s101b_gaps', 'rv_s101b_pig'], ['rv_s101c_signs', 'rv_s101c_hear1'], ['rv_s101c_read', 'rv_s101c_hear2'], ['rv_s101c_gaps', 'rv_s101c_receipt'], ['rv_s101c_gaps', 'rv_s101c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** The echo alone leaves the letter waiting. A person's answer, which comes later, resolves it once, and the echo after that changes nothing (design/stage-101-plan.md). */
test('an echo alone leaves the delivery pending, and a later human answer resolves it exactly once', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s101c_gaps' }); await p.until('rv_s101c_receipt');
  const right = async (): Promise<string> => (await p.state()).targets.find(t => t.right)!.id!;
  await p.wait(60); expect(await right()).toBe('rwait'); await pick(p, 'rdone'); await p.wait(240); expect((await p.state()).solved).toBe(false); expect(await right()).toBe('rwait'); await pick(p, 'rwait'); await p.wait(240);
  await p.wait(60); expect(await right()).toBe('ronce'); await pick(p, 'rtwo'); await p.wait(240); expect(await right()).toBe('ronce'); await pick(p, 'ronce'); await p.wait(240);
  await p.wait(60); expect(await right()).toBe('rkeep'); await pick(p, 'rkeep'); await p.wait(40); expect((await p.state()).solved).toBe(true);
  await p.until('rv_s101c_pig'); expect(p.errors).toEqual([]);
});

test('the Word-Eater keeps the name the player gave it', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s101a_intro', at: { picnic_name: '小猫' } });
  await p.wait(40); expect(await panel(page)).toContain('Mèo Con');
  expect(p.errors).toEqual([]);
});

checkSight([
  ['rv_s101a_intro', ['operator', 'eater']], ['rv_s101a_end', ['operator', 'eater']],
  ['rv_s101b_intro', ['operator', 'eater']], ['rv_s101b_end', ['operator', 'eater']],
  ['rv_s101c_intro', ['operator', 'eater']], ['rv_s101c_film', ['operator', 'eater']], ['rv_s101c_end', ['operator', 'eater']],
]);
