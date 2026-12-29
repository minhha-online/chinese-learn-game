// Stage 7, Who Ate the Egg?, played from start to end in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { SLOTS, judge, type Round } from '../../src/game/egg';
import { Player } from './player';
import { putSave, record, saveOf } from './saves';

test.setTimeout(180_000);
/** The stage's twenty-five words. */
const IDS = { 猫: '0119', 狗: '0064', 桌子: '0295', 椅子: '0262', 在: '0271', 里: '0110', 外边: '0213', 杯子: '0009', 有: '0263', 没有: '0123', 东西: '0040', 这: '0279', 那: '0131', 谁: '0181', 什么: '0183', 哪儿: '0141', 吗: '0114', 了: '0108', 不: '0013', 看见: '0101', 知道: '0288', 问: '0219', 说: '0196', 对: '0043', 哪个: '0135' };
const at = (step: string, more: object = {}): object => ({ ...saveOf({ day: 99999 }), at: { square: 'free', here: 'egg', egg: step, ...more } });
/** Does the card leave the panel and its buttons free, and show all its words? Asked in our font and in a wide one, which phones without ours may use. */
const clear = async (page: Page): Promise<boolean> => {
  const fits = (): Promise<boolean> => page.evaluate(() => {
    const bottom = (q: string): number => document.querySelector(q)!.getBoundingClientRect().bottom;
    return bottom('#sheet') <= document.getElementById('panel')!.getBoundingClientRect().top && bottom('#sheet .grid') <= bottom('#sheet');
  });
  const own = await fits(), wide = await page.addStyleTag({ content: '* { font-family: "DejaVu Sans" !important; }' }), both = own && await fits();
  await wide.evaluate(e => (e as Element).remove());
  return both;
};
/** Walks to the target of this name. */
const pick = async (p: Player, id: string): Promise<void> => { const i = (await p.state()).targets.findIndex(t => t.id === id); expect(i, `${id} in ${(await p.state()).targets.map(t => t.id)}`).toBeGreaterThanOrEqual(0); await p.walkTo(i); };
/** Builds a question from the boards, ending in 吗 or with the bell. */
const build = async (p: Player, words: string[], ma: boolean): Promise<void> => { for (const w of words) await pick(p, w); await pick(p, ma ? '吗' : 'bell'); };

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [part, first, last, tests] of [['1a', 'eg_intro', 'eg_teach3', 3], ['1b', 'eg_teach3', 'ea_intro', 5], ['2a', 'ea_intro', 'ea_teach3', 3], ['2b', 'ea_teach3', 'ea_rush', 4], ['2c', 'ea_rush', 'free', 4]] as const) {
  test(`part ${part} of Who Ate the Egg can be finished (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await putSave(page, at(first));
    const p = new Player(page);
    await p.open('scene=play');
    let seen = '', n = 0;
    for (let i = 0; i < 90; i++) {
      const s = await p.state();
      if (s.quest === last) break;
      if (s.quest !== seen) { seen = s.quest; n = 0; await p.wait(100); await p.shot(`egg-${name}-${s.quest}`); if (['eg_rest', 'ea_end'].includes(s.quest)) expect(await clear(page), s.quest).toBe(true); }
      else if (['T6', 'T9', 'T10', 'T5'].includes(s.kind) && !s.solved) { if (!s.targets.length) { await p.wait(30); await p.shot(`egg-${name}-${s.quest}-${++n}`); await p.wait(150); continue; } await p.wait(50); await p.shot(`egg-${name}-${s.quest}-${++n}`); }
      await p.answer({ done: async q => { await p.wait(80); await p.shot(`egg-${name}-${q}-done`); if (q.includes('teach')) { await p.wait(60); await p.shot(`egg-${name}-${q}-card`); expect(await clear(page), `${q}: the card hides the panel`).toBe(true); } } });
    }
    expect((await p.state()).quest).toBe(last);
    const kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
    expect(kinds).toHaveLength(tests);
    expect(await page.evaluate(() => (window.game!.events as string[]).filter(e => e.startsWith('novoice')))).toEqual([]);
    expect(p.errors).toEqual([]);
    expect(p.strays).toEqual([]); // every word a slip can name is a word of its step
  });
}

test('a clean run teaches every word in three kinds of test, one from memory, then goes home', async ({ page }) => {
  await putSave(page, at('eg_intro'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.until('ea_end', 260);
  const save = await p.save(), kinds = p.kinds.map(k => k.split(':')[1]);
  expect(kinds).toHaveLength(19);
  expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
  for (const [w, id] of Object.entries(IDS)) {
    const r = save.words['hsk1_' + id] as { kinds: string[]; escaped: boolean; due: number | null };
    expect(new Set(r.kinds).size, `${w} in ${r.kinds}`).toBeGreaterThanOrEqual(3);
    expect(r.kinds.some(k => k === 'T8' || k === 'T12' || k === 'T13'), `${w} from memory`).toBe(true);
    expect(r.escaped).toBe(false);
    expect(r.due).not.toBeNull();
  }
  expect((await p.state()).clean).toBe((await p.state()).asked);
  await p.key('Enter');
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).at).toMatchObject({ here: 'square', egg: 'done' });
  await expect(page.locator('#notes')).toBeHidden();
});

test("door 七 in the village leads to the house, and a rest comes back to the same step", async ({ page }) => {
  await putSave(page, { ...saveOf({ day: 99999 }), at: { square: 'free', egg: 'eg_rest' } });
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  const door = async (): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door七'));
  await door();
  expect((await p.state()).quest).toBe('eg_rest');
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('free');
  await door();
  expect((await p.state()).quest).toBe('eg_rest');
  await p.page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('eg_rest');
});

// ---- Building your own questions -------------------------------------------------------------------------------------------
for (const [round, step, ma] of [['first', 'ea_ask1', false], ['second', 'ea_ask2', false], ['second', 'ea_ask2', true], ['first', 'ea_ask1', true]] as [Round, string, boolean][]) test(`every sentence of the ${round} questioning ${ma ? 'with 吗' : 'without 吗'} is answered, and only a misused word is a slip`, async ({ page }) => {
  test.setTimeout(400_000);
  await putSave(page, at(step));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  let last = 0;
  // Pigsy alone is asked, and in the first round the cat is left out, so the step never ends.
  for (const a of SLOTS[round][0]) for (const b of SLOTS[round][1]) for (const c of SLOTS[round][2]) {
    const v = judge([a, b, c], ma), zh = a + b + c;
    if ((await p.state()).targets.some(t => t.id === 'new')) await pick(p, 'new');
    await build(p, [a, b, c], ma);
    const s = await p.state();
    expect(s.quest, zh).toBe(step);
    if (v.kind === 'ask') {
      expect(s.targets.map(t => t.id), zh).toEqual(expect.arrayContaining(['pigsy', 'cat', 'dog', 'dad', 'new']));
      expect(s.miss, `${zh}: a question is never a slip`).toBe(last);
      await pick(p, 'pigsy');
      await expect(page.locator('#who')).toContainText('Bát Giới');
      await expect(page.locator('#say .line')).not.toBeEmpty();
      await p.wait(170);
      expect((await p.state()).miss, `${zh}: nor is a useless one`).toBe(last);
    } else {
      expect(s.miss, `${zh}: ${v.kind}`).toBe('about' in v ? last + 1 : last); last = s.miss;
      await expect(page.locator('#msg')).not.toBeEmpty();
      await p.wait(210);
      expect((await p.state()).targets.length, `${zh}: the boards come back`).toBe(SLOTS[round][0].length);
    }
  }
  const words = (await p.save()).words, wrong = Object.entries(IDS).filter(([, id]) => words['hsk1_' + id]?.escaped).map(([w]) => w).sort();
  const blamed = [...new Set(SLOTS[round][0].flatMap(a => SLOTS[round][1].flatMap(b => SLOTS[round][2].flatMap(c => { const v = judge([a, b, c], ma); return 'about' in v ? [v.about] : []; }))))].sort();
  expect(wrong).toEqual(blamed);
  expect(p.errors).toEqual([]);
});

test('sensible questions in any order end with no miss, and any suspect can be asked the same one', async ({ page }) => {
  await putSave(page, at('ea_ask1'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  const ask = async (words: string[], ma: boolean, who: string[]): Promise<void> => { if ((await p.state()).targets.some(t => t.id === 'new')) await pick(p, 'new'); await build(p, words, ma); for (const w of who) { await pick(p, w); await p.wait(170); } };
  await ask(['你', '在', '哪儿'], false, ['dog', 'cat']); await ask(['谁', '有', '鸡蛋'], false, ['dad', 'dog', 'pigsy']);
  await expect(page.locator('#notes')).toContainText('Bát Giới');
  await ask(['你', '在', '哪儿'], false, ['pigsy']); // the same question again
  await ask(['你', '有', '什么'], false, ['dog', 'dad']); await ask(['鸡蛋', '在', '哪儿'], false, ['dog', 'cat']);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0, quest: 'ea_ask1' });
  await p.key('Enter');
  expect((await p.state()).quest).toBe('ea_mend1');
  await expect(page.locator('#notes')).toBeHidden(); // it would give the answers away
  const words = (await p.save()).words;
  for (const w of ['在', '有', '哪儿', '什么', '谁'] as const) expect((words['hsk1_' + IDS[w]] as { kinds: string[] }).kinds, w).toEqual(['T6']);
  expect(words['hsk1_' + IDS.吗]).toBeUndefined(); // never used, so never counted
});

test('accusing without proof is answered and costs nothing, whoever it is', async ({ page }) => {
  await putSave(page, at('ea_ask2'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await build(p, ['谁', '吃了', '鸡蛋'], false); await pick(p, 'dad'); await p.wait(170);
  for (const who of ['八戒', '猫', '狗', '爸爸']) {
    await pick(p, 'gong'); await p.wait(60); if (who === '八戒') await p.shot('egg-gong-names');
    await pick(p, who); await p.wait(40); await p.shot(`egg-gong-${{ 八戒: 'pigsy', 猫: 'cat', 狗: 'dog', 爸爸: 'dad' }[who]}`);
    await expect(page.locator('#msg')).not.toBeEmpty();
    expect(await p.state()).toMatchObject({ miss: 0, solved: false, targets: [] });
    await p.wait(270);
  }
  for (let i = 0; i < 60 && !(await p.state()).solved; i++) { await p.answer(); await p.wait(170); if ((await p.state()).quest !== 'ea_ask2') break; }
  expect((await p.save()).at.egg).not.toBe('ea_ask2');
});

test('the questioning can be left in the middle: the notebook is kept, and it can still be finished', async ({ page }) => {
  await putSave(page, at('ea_ask2'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  await build(p, ['你', '看见了', '谁'], false); await pick(p, 'cat'); await p.wait(170);
  await expect(page.locator('#notes')).toContainText('Con mèo');
  const rows = await page.locator('#notes button').count();
  await pick(p, 'new'); await pick(p, '你'); // half a question on the boards
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(40);
  expect(await p.state()).toMatchObject({ quest: 'ea_ask2', solved: false, miss: 0 });
  expect((await p.state()).targets.map(t => t.id).sort()).toEqual([...SLOTS.second[0]].sort());
  await expect(page.locator('#notes button')).toHaveCount(rows);
  await build(p, ['你', '看见了', '谁'], false); await pick(p, 'dog'); await p.wait(170); await pick(p, 'new');
  await build(p, ['你', '吃了', '什么'], false); await pick(p, 'pigsy'); await p.wait(170); await pick(p, 'new');
  await build(p, ['杯子里', '有', '什么'], false); await pick(p, 'dad'); await p.wait(170);
  // Left once more, with everything found: only the gong is missing.
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(40);
  await pick(p, 'gong');
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  expect(p.errors).toEqual([]);
});

test('two sentences that do not work bring a hint, and Start over takes back a board', async ({ page }) => {
  await putSave(page, at('ea_ask1'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  await pick(p, '谁'); await p.key('KeyR');
  expect((await p.state()).targets.map(t => t.id).sort()).toEqual([...SLOTS.first[0]].sort());
  for (let i = 0; i < 2; i++) { await build(p, ['你', '在', '什么'], false); await p.wait(210); }
  await pick(p, '你');
  await expect(page.locator('#msg')).toContainText('Đường Tăng');
  expect((await p.state()).miss).toBe(2);
});

test('a line of the notebook is read out under its own name, and only while it is open', async ({ page }) => {
  await putSave(page, at('ea_ask2'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  await page.locator('#notes button').nth(1).click(); await p.wait(5);
  await expect(page.locator('#who')).toContainText('Bố');
  await pick(p, '你'); await p.wait(30);
  await expect(page.locator('#who')).toContainText('Ngộ Không');
});

test('after some questions that lead nowhere, a hint comes', async ({ page }) => {
  await putSave(page, at('ea_ask2'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  await build(p, ['你', '吃了', '谁'], false);
  for (const who of ['pigsy', 'cat', 'dog', 'dad']) { await pick(p, who); await p.wait(170); }
  await expect(page.locator('#panel')).toContainText('Đường Tăng');
  await pick(p, 'new'); await expect(page.locator('#msg')).toContainText('Đường Tăng'); // it stays while the next question is built
  await pick(p, '你'); await expect(page.locator('#msg')).toContainText('Đường Tăng');
  expect((await p.state()).miss).toBe(0);
});

// ---- Orders about places, and naming the thief --------------------------------------------------------------------------------
test('在 and 有: the house does what was said, both right ways are right, and only the misused word gets away', async ({ page }) => {
  await putSave(page, at('eg_scene'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  for (const [i, words] of [['桌子下', '在', '猫'], ['猫', '有', '桌子下'], ['猫', '在', '椅子上'], ['椅子上', '有', '桌子下'], ['猫', '在', '猫']].entries()) {
    const before = (await p.state()).miss; for (const w of words) await pick(p, w);
    expect((await p.state()).miss, words.join('')).toBe(before + 1); await p.wait(50); await p.shot(`egg-scene-${i}`); await expect(page.locator('#msg')).not.toBeEmpty(); await p.wait(220);
  }
  for (const [i, words] of [['桌子下', '有', '猫'], ['狗', '在', '外边'], ['杯子里', '有', '东西']].entries()) { for (const w of words) await pick(p, w); await p.wait(50); await p.shot(`egg-scene-right-${i}`); await p.wait(220); }
  expect((await p.state()).solved).toBe(true);
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.在].escaped).toBe(true); expect(words['hsk1_' + IDS.有].escaped).toBe(true); expect(words['hsk1_' + IDS.椅子].escaped).toBe(true); for (const w of ['狗', '桌子', '里', '外边'] as const) expect(words['hsk1_' + IDS[w]], w).toMatchObject({ escaped: false, kinds: ['T6'] });
});

test('naming the thief: every wrong word gets its own answer, and naming the wrong one is no slip', async ({ page }) => {
  await putSave(page, at('ea_accuse'));
  const p = new Player(page), texts = new Set<string>();
  await p.open('scene=play');
  await p.wait(60);
  await expect(page.locator('#notes button')).toHaveCount(6);
  const wrong: [string[], number][] = [[['我知道', '八戒', '吃了', '鸡蛋'], 0], [['我知道', '猫', '吃了', '鸡蛋'], 0], [['我知道', '狗', '吃了', '鸡蛋'], 0], [['我知道', '爸爸', '吃了', '包子'], 0], [['我看见了', '爸爸', '吃了', '鸡蛋'], 0], [['我知道', '猫', '没有吃', '鸡蛋'], 0], [['我知道', '八戒', '吃了', '包子'], 0], [['我看见了', '爸爸', '没有吃', '包子'], 0], [['我不知道', '爸爸', '吃了', '鸡蛋'], 1], [['我知道', '爸爸', '没有吃', '鸡蛋'], 1], [['我知道', '爸爸', '不吃', '鸡蛋'], 1]];
  for (const [i, [words, slip]] of wrong.entries()) { const before = (await p.state()).miss; for (const w of words) await pick(p, w); expect((await p.state()).miss, words.join('')).toBe(before + slip); texts.add(await page.locator('#msg').innerText()); await p.wait(50); await p.shot(`egg-accuse-${i}`); await p.wait(220); }
  expect(texts.size).toBe(wrong.length);
  for (const w of ['我知道', '爸爸', '吃了', '鸡蛋']) await pick(p, w);
  await p.wait(60); await p.shot('egg-accuse-right'); await p.wait(410);
  for (const words of [['杯子里', '有', '茶'], ['桌子上', '没有', '茶'], ['杯子里', '有', '东西'], ['杯子里', '没有', '鸡蛋']]) { for (const w of words) await pick(p, w); texts.add(await page.locator('#msg').innerText()); await p.wait(250); }
  expect(texts.size).toBe(wrong.length + 4);
  for (const w of ['杯子里', '没有', '茶']) await pick(p, w);
  expect((await p.state()).solved).toBe(true);
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.里]).toMatchObject({ escaped: false, kinds: ['T6'] }); expect(words['hsk1_' + IDS.知道].escaped).toBe(true);
});

for (const step of ['eg_signs', 'eg_dark', 'eg_lie', 'eg_hunt', 'ea_signs', 'ea_fix', 'ea_rush', 'ea_lie']) {
  test(`${step}: every wrong choice of the first round is answered, and the test can still be finished`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    for (let miss = 1; miss < 5; miss++) {
      const i = (await p.state()).targets.findIndex(t => !t.right);
      if (i < 0) break;
      await p.walkTo(i);
      expect(await p.state()).toMatchObject({ quest: step, solved: false, miss });
      await expect(page.locator('#msg')).not.toBeEmpty();
      await p.wait(90);
    }
    for (let i = 0; i < 40 && (await p.state()).quest === step; i++) { await p.answer(); await p.wait(60); }
    expect((await p.save()).at.egg).not.toBe(step);
    expect(p.errors).toEqual([]);
  });
}

test('a wrong pair at the forge bounces or makes another character, and can be tried again', async ({ page }) => {
  await putSave(page, at('ea_forge'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  const part = async (ch: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id.startsWith(ch)));
  await part('门'); await part('女');
  expect(await p.state()).toMatchObject({ miss: 1, solved: false });
  await expect(page.locator('#msg')).not.toBeEmpty();
  for (let i = 0; i < 40 && (await p.state()).quest === 'ea_forge'; i++) { await p.wait(150); await p.answer(); }
  expect((await p.save()).at.egg).not.toBe('ea_forge');
});

test('the buttons of the last lie detector do not say what 对 and 不对 mean', async ({ page }) => {
  await putSave(page, at('ea_lie'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(60);
  await page.evaluate(() => { window.game!.press('Digit1'); window.game!.step(20); });
  await expect(page.locator('#btns')).not.toContainText(/nói thật|nói dối/);
});

test('writing from memory shows no trace of the answer', async ({ page }) => {
  for (const [step, ch] of [['eg_name', '猫'], ['eg_mend', '有'], ['ea_mend1', '谁'], ['ea_mend2', '知']] as const) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step, { egg_clues: 'night:eg_a_sawdad' }))]);
    const p = new Player(page);
    await p.open('render=cheap&scene=play');
    await p.wait(40);
    expect((await p.state()).pad!.mode).toBe('blank');
    await expect(page.locator('#notes')).toBeHidden();
    await expect(page.locator('body')).not.toContainText(ch);
    await expect(page.locator(`svg[aria-label="${ch}"]`)).toHaveCount(0);
  }
});

for (const lang of ['vi', 'en']) test(`the cards of the new words fit on a phone, first as pictures, then as characters (${lang})`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  for (const step of ['eg_teach1', 'eg_teach2', 'eg_teach3', 'eg_teach4', 'ea_teach1', 'ea_teach2', 'ea_teach3']) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page); let n = 0;
    await p.open(`render=cheap&scene=play&lang=${lang}`);
    await p.answer({ done: async () => { for (const t of [80, 70, 200, 300]) { await p.wait(t); n++; if (await page.locator('#sheet .grid').count()) expect(await clear(page), `${step} after ${n}`).toBe(true); } await page.evaluate(() => document.getAnimations().forEach(x => { x.pause(); x.currentTime = 3500; })); await p.shot(`egg-card-${lang}-${step}`); } });
    expect(n).toBe(4);
  }
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const lang of ['vi', 'en']) test(`the cards of the words won fit when every word is learned (${name}, ${lang})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const word = record({ kinds: ['T5', 'T6', 'T12'], due: 99999, streak: 3, remembered: 1 });
  for (const step of ['eg_rest', 'ea_end']) {
    const s = at(step) as { words?: object };
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify({ ...s, words: { ...s.words, ...Object.fromEntries(Object.values(IDS).map(id => ['hsk1_' + id, word])) } })]);
    const p = new Player(page);
    await p.open(`render=cheap&scene=play&lang=${lang}`);
    await p.wait(60);
    await p.shot(`egg-won-${name}-${lang}-${step}`);
    expect(await clear(page), step).toBe(true);
  }
});

test('English shows no Vietnamese in the house', async ({ page }) => {
  test.setTimeout(400_000);
  await putSave(page, at('eg_intro'));
  const p = new Player(page), vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  await p.open('render=cheap&scene=play&lang=en');
  for (let i = 0; i < 420; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 'ea_end') break;
    await p.answer({ done: async () => { await p.wait(110); const t = await page.locator('body').innerText(); if (vi.test(t)) found.push(t); } });
  }
  expect((await p.state()).quest).toBe('ea_end');
  expect(found).toEqual([]);
});

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  for (const step of ['eg_signs', 'eg_dark', 'eg_lie', 'eg_scene', 'eg_hunt', 'ea_ask1', 'ea_forge', 'ea_ask2', 'ea_rush', 'ea_lie', 'ea_accuse']) test(`${step} can be answered`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    await p.wait(90);
    for (let i = 0; i < 160 && !(await p.state()).solved; i++) {
      const right = async () => (await p.state()).targets.find(o => o.right)?.at;
      let t = await right();
      for (let k = 0; k < 3 && t && !(t.x > 5 && t.x < 385); k++) { await p.wait(30); t = await right(); } // the camera is still on its way back
      if (t) { expect(t.x > 5 && t.x < 385 && t.y > 60 && t.y < 620, JSON.stringify(t)).toBe(true); await page.touchscreen.tap(t.x, t.y); }
      await p.wait(45);
    }
    expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  });
});
