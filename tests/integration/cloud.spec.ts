// Stage 2, Cloud Road, played from start to end in the single-file build.
import { expect, test } from '@playwright/test';
import { Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(150_000);
/** The stage's fourteen words. */
const IDS = { 水: '0193', 睡: '0192', 喝: '0078', 我: '0221', 你: '0146', 要: '0252', 不要: '0015', 雨: '0267', 雪: '0248', 学: '0247', 四: '0198', 十: '0184', 冷: '0109', 热: '0169' };
const at = (step: string): object => ({ ...saveOf({ day: 99999 }), at: { square: 'free', here: 'cloud', cloud: step } });
const LISTENING = ['T2', 'T7', 'T9', 'T10'];

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [part, first, last, tests] of [['1a', 'c_intro', 'c_rush', 3], ['1b', 'c_rush', 'w_intro', 4], ['2a', 'w_intro', 'w_dark', 3], ['2b', 'w_dark', 'free', 5]] as const) {
  test(`part ${part} of the Cloud Road can be finished (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await putSave(page, at(first));
    const p = new Player(page);
    await p.open('scene=play');
    let seen = '';
    for (let i = 0; i < 60; i++) {
      const s = await p.state();
      if (s.quest === last) break;
      if (s.quest !== seen) { seen = s.quest; await p.wait(s.quest === 'c_pigsy' ? 260 : 80); await p.shot(`cloud-${name}-${s.quest}`); }
      await p.answer({ done: async q => { await p.wait(q.includes('fly') ? 190 : 50); await p.shot(`cloud-${name}-${q}-done`); if (q.includes('teach')) { await p.wait(60); await p.shot(`cloud-${name}-${q}-card`); } } });
    }
    expect((await p.state()).quest).toBe(last);
    const kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
    expect(kinds).toHaveLength(tests);
    expect(await page.evaluate(() => (window.game!.events as string[]).filter(e => e.startsWith('novoice')))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}

test('a clean run teaches every word in three kinds of test, one from memory, then goes home', async ({ page }) => {
  await putSave(page, at('c_intro'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.until('w_end', 140);
  const save = await p.save(), kinds = p.kinds.map(k => k.split(':')[1]);
  expect(kinds).toHaveLength(15);
  expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
  for (const [w, id] of Object.entries(IDS)) {
    const r = save.words['hsk1_' + id] as { kinds: string[]; escaped: boolean; due: number | null };
    expect(new Set(r.kinds).size, `${w} in ${r.kinds}`).toBeGreaterThanOrEqual(3);
    expect(r.kinds, `${w} from memory`).toContain('T12');
    expect(r.escaped).toBe(false);
    expect(r.due).not.toBeNull();
  }
  expect((await p.state()).clean).toBe((await p.state()).asked);
  await p.key('Enter');
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).at).toMatchObject({ here: 'square', cloud: 'done' });
});

test('door 二 in the village leads to the Cloud Road, and a rest comes back to the same step', async ({ page }) => {
  await putSave(page, saveOf({ day: 99999 }));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  const door = async (): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door二'));
  await door();
  expect((await p.state()).quest).toBe('c_intro');
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('free');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('stolen-words')!); s.at.cloud = 'c_rest'; localStorage.setItem('stolen-words', JSON.stringify(s)); });
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await door();
  expect((await p.state()).quest).toBe('c_rest');
});

for (const [step, word, wrong, others] of [['c_fly1', '水', '4', ['睡', '喝']], ['w_fly1', '雨', '2', ['雪', '学']]] as const) {
  test(`${step}: a wrong tone brings its own wish, and only its word gets away`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play');
    await p.walkTo((await p.state()).targets.findIndex(t => t.id === wrong));
    expect(await p.state()).toMatchObject({ quest: step, solved: false, miss: 1, targets: [] });
    await p.wait(60); await p.shot(`cloud-wrong-${step}-ride`);
    await expect(page.locator('#msg')).not.toBeEmpty();
    await p.wait(100); await p.shot(`cloud-wrong-${step}`);
    await p.wait(120);
    expect((await p.state()).targets.map(t => t.id)).not.toContain(wrong);
    for (let i = 0; i < 40 && !(await p.state()).solved && (await p.state()).quest === step; i++) await p.answer();
    const words = (await p.save()).words;
    expect(words['hsk1_' + IDS[word]].escaped).toBe(true);
    for (const w of others) expect(words['hsk1_' + IDS[w]]).toMatchObject({ escaped: false });
  });
}

for (const step of ['c_lie', 'c_fly2', 'c_rush', 'c_dark', 'w_lie', 'w_fly2', 'w_dark', 'w_rush', 'w_fly3']) {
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
      await p.wait(300);
    }
    for (let i = 0; i < 60 && !(await p.state()).solved; i++) { await p.answer(); if ((await p.state()).quest !== step) break; }
    expect((await p.save()).at.cloud).not.toBe(step);
    expect(p.errors).toEqual([]);
  });
}

test('a customer who waits too long calls again, and nothing is lost', async ({ page }) => {
  await putSave(page, at('c_rush'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(60 * 16);
  const said = await page.evaluate(() => (window.game!.events as string[]).filter(e => e === 'say 我要水。').length);
  expect(said).toBeGreaterThanOrEqual(2);
  expect(await p.state()).toMatchObject({ quest: 'c_rush', miss: 0, solved: false });
});

test('with the sound off a listening test shows no pinyin and waits for the sound', async ({ page }) => {
  await putSave(page, at('c_fly1'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(60);
  expect((await p.state()).targets.length).toBe(2);
  await p.key('KeyM');
  expect((await p.state()).targets).toEqual([]);
  await expect(page.locator('#panel')).not.toContainText('shuǐ');
  await page.locator('#btns .hot').click(); await p.wait(5);
  expect((await p.state()).targets.length).toBe(2);
});

test('no listening test shows its answer, and every one is heard', async ({ page }) => {
  await putSave(page, at('c_intro'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  for (let i = 0; i < 140; i++) {
    const s = await p.state();
    if (s.quest === 'w_end') break;
    if (LISTENING.includes(s.kind) && !s.solved) {
      await p.wait(60);
      const said = await page.evaluate(() => (window.game!.events as string[]).filter(e => e.startsWith('say ')).at(-1)!.slice(4));
      expect(await page.locator('#say').innerText(), s.quest).not.toMatch(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]\b.*[。]/);
      await expect(page.locator('#say .line'), `${s.quest}: ${said}`).toHaveCount(0);
    }
    await p.answer();
  }
  expect((await p.state()).quest).toBe('w_end');
});

test('mending a sign from memory shows no trace of a whole character', async ({ page }) => {
  for (const [step, ch] of [['c_signs', '水'], ['w_signs', '雨'], ['w_count', '四']] as const) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page);
    await p.open('render=cheap&scene=play');
    await p.wait(40);
    expect((await p.state()).pad).toMatchObject({ ch, mode: 'blank' });
    await expect(page.locator('body')).not.toContainText(ch);
    await expect(page.locator(`svg[aria-label="${ch}"]`)).toHaveCount(0);
  }
});

test('English shows no Vietnamese on the Cloud Road', async ({ page }) => {
  await putSave(page, at('c_intro'));
  const p = new Player(page), vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  await p.open('render=cheap&scene=play&lang=en');
  for (let i = 0; i < 140; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 'w_end') break;
    await p.answer({ done: async () => { await p.wait(100); const t = await page.locator('body').innerText(); if (vi.test(t)) found.push(t); } });
  }
  expect((await p.state()).quest).toBe('w_end');
  expect(found).toEqual([]);
});

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  for (const step of ['c_fly1', 'c_lie', 'c_rush', 'c_dark', 'w_fly3', 'w_dark', 'w_rush']) test(`${step} can be answered, wrong first and then right`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    await p.wait(90);
    const tapTo = async (right: boolean): Promise<void> => {
      const before = await p.state();
      for (let i = 0; i < 30; i++) {
        const s = await p.state();
        if (s.solved || s.miss !== before.miss || (right && before.targets.length && !s.targets.length)) return;
        const t = s.targets.find(o => o.right === right)?.at;
        if (t && t.x > 5 && t.x < 385 && t.y > 60 && t.y < 560) await p.page.touchscreen.tap(t.x, t.y);
        else if (s.targets.length) { const arrow = p.page.locator('.arrow:visible').first(); if (await arrow.count()) await arrow.tap(); }
        await p.wait(20);
      }
    };
    await tapTo(false);
    expect(await p.state()).toMatchObject({ solved: false, miss: 1 });
    for (let i = 0; i < 12 && !(await p.state()).solved; i++) { await p.wait(260); await tapTo(true); }
    expect((await p.state()).solved).toBe(true);
  });
});
