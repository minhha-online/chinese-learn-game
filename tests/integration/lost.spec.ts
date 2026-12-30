// Stage 11, Lost at the Festival (design/stage-11-plan.md), played in the single-file build. It goes on from the end of Stage 10, on the same place.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 11', first: 'la_intro', last: 'la_end', words: ['请问', '找', '哪里', '对不起', '没关系', '不客气'], steps: ['la_teach1', 'la_polite', 'la_teach2', 'la_lost', 'la_ask', 'la_dunno', 'la_ink', 'la_rude', 'la_mama', 'la_name'], serve: ['la_lost'], lies: ['la_rude'], tap: ['la_polite', 'la_lost', 'la_ask', 'la_rude'], order: '狗和猫', wrong: 14 },
  { n: 'the second chapter of Stage 11', first: 'lb_intro', last: 'lb_end', words: ['这儿', '那儿', '这里', '那里', '这边', '那边', '边'], steps: ['lb_teach', 'lb_signs', 'lb_hunt', 'lb_voice', 'lb_ink', 'lb_sit', 'lb_found', 'lb_home'], serve: [], lies: ['lb_voice'], tap: ['lb_signs', 'lb_voice', 'lb_sit'], wrong: 14 },
  { n: 'the third chapter of Stage 11', first: 'lc_intro', last: 'lc_end', words: ['前', '后', '外', '到'], steps: ['lc_teach', 'lc_signs', 'lc_house', 'lc_ink', 'lc_there', 'lc_out', 'lc_say', 'lc_hug', 'lc_sorry', 'lc_fine', 'lc_thanks'], serve: [], lies: ['lc_house', 'lc_there'], tap: ['lc_signs', 'lc_house', 'lc_there', 'lc_say'], wrong: 12 },
];
CHAPTERS.forEach(checkChapter);

test('Stage 10 leads on to Stage 11, and one chapter to the next, to the end', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'nc_end' });
  await p.until('la_intro', 3); await p.until('lb_intro', 60); await p.until('lc_intro', 60); await p.until('lc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'lc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  expect(p.errors).toEqual([]);
});

test('whoever has played the stages before elsewhere can go straight to Stage 11', async ({ page }) => {
  const p = await visit(page, 'picnic');
  await p.key('KeyG');
  expect((await p.state()).quest).toBe('la_intro');
});

/** The steps in which a sentence is put together, and the one order that is right in the first round. */
const BUILT = [['la_ask', [['请问', '再见'], ['小明的家', '小明的菜'], ['在哪里', '是谁']], '请问小明的家在哪里'], ['lb_sit', [['你', '我'], ['坐', '去'], ['那儿', '这儿']], '你坐那儿'], ['lc_say', [['我', '你'], ['到家了', '在找家', '到饭店了']], '我到家了']] as const;
for (const [step, rows, want] of BUILT) test(`${step}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }), told = new Set<string>();
  const all = (rows as readonly (readonly string[])[]).reduce<string[][]>((l, r) => l.flatMap(x => r.map(y => [...x, y])), [[]]);
  for (const picks of all.reverse()) {
    await p.wait(20); for (const id of picks) await pick(p, id);
    const s = await p.state();
    if (picks.join('') === want) { expect(s.solved || (await spoken(page)).at(-1)!.replace(/，/g, '').includes(want)).toBe(true); break; }
    expect(s.solved, picks.join('')).toBe(false);
    told.add(await page.locator('#msg').innerHTML()); expect([...told].at(-1)!.length).toBeGreaterThan(20);
    await p.wait(200);
  }
  expect(told.size).toBeGreaterThanOrEqual(4);
  expect(p.errors).toEqual([]);
});

test('the same words send the player to opposite sides, depending on who says them', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'lb_hunt' }), went: string[] = [];
  await p.until('lb_voice');
  for (let i = 0; i < 4; i++) {
    await p.wait(60); expect((await spoken(page)).filter(e => e.startsWith('say 他')).length).toBeGreaterThan(i);
    const s = await p.state();
    went.push(`${(await spoken(page)).at(-1)} ${s.targets.find(t => t.right)!.id}`);
    await pick(p, s.targets.find(t => t.right)!.id); await p.wait(220);
  }
  expect(went).toEqual(['say 他在那儿！ right', 'say 他在那儿！ left', 'say 他在这里！ left', 'say 他在这边！ right']);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['la_ink', 'la_rude'], ['lb_hunt', 'lb_voice'], ['lc_signs', 'lc_house'], ['lc_ink', 'lc_there']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step); await p.wait(20);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
  expect(await panel(page)).toContain('Đọc nhé');
  let after: typeof before | null = null;
  for (let i = 0; i < 8 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
  expect(after).toEqual(before);
});

test('哪里 and 那里 differ only in the tone, so no listening test asks for either', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'la_intro' }), heard: string[] = [];
  for (let i = 0; i < 90 && (await p.state()).quest !== 'lc_end'; i++) {
    const before = (await spoken(page)).length, listening = ['T2', 'T7', 'T9', 'T10'].includes((await p.state()).kind);
    await p.answer(); if (listening) heard.push(...(await spoken(page)).slice(before));
  }
  expect((await p.state()).quest).toBe('lc_end');
  expect(heard.length).toBeGreaterThan(5);
  expect(heard.filter(e => /[哪那]里/.test(e))).toEqual([]);
});

test('the two days after, the gate asks for every new word of a chapter, in ways it can', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'lb_intro' });
  await p.until('lb_end', 60);
  for (let day = 0; day < 2; day++) {
    await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    expect((await p.state()).quest).toBe('gate');
    await p.until('gateEnd');
  }
  const s = await kept(page, 'picnic');
  expect(CHAPTERS[1].words.filter(w => s.words[IDS[w]].last >= s.day - 1).length).toBeGreaterThanOrEqual(7);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

/** Chinese words of the panel that are torn: a mark that stands alone in the next row, or a name of two characters in two rows. */
const torn = (page: Page): Promise<string[]> => page.evaluate(() => {
  const out: string[] = [], row = (r: DOMRect): number => r.top + r.height / 2;
  for (const id of ['say', 'msg']) {
    const all = [...document.querySelectorAll<SVGElement>(`#${id} svg.hz`)], walk = document.createTreeWalker(document.getElementById(id)!, NodeFilter.SHOW_TEXT);
    for (const a of all) { const b = a.nextSibling as Element | null; if (b?.nodeName === 'svg' && a.previousSibling?.nodeName !== 'svg' && b.nextSibling?.nodeName !== 'svg' && Math.abs(row(a.getBoundingClientRect()) - row(b.getBoundingClientRect())) > 12) out.push(`${a.getAttribute('aria-label')}|${b.getAttribute('aria-label')}`); }
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/^[.,!?:;”…)]/.test(n.textContent!)) {
      const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 1);
      const last = all.filter(a => a.compareDocumentPosition(n!) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1);
      if (last && Math.abs(row(r.getBoundingClientRect()) - row(last.getBoundingClientRect())) > 12) out.push(`${last.getAttribute('aria-label')}|${n.textContent!.slice(0, 6)}`);
    }
  }
  return out;
});
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [from, to] of [['la_intro', 'la_end'], ['lb_intro', 'lb_end'], ['lc_intro', 'lc_end']]) test(`no row of text from ${from} on starts with a mark, and no short word is torn (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: from }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...(await torn(page)).map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 60 && (await p.state()).quest !== to; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

const SIGHT = [['la_intro', 'child'], ['la_intro', 'eater'], ['la_dunno', 'child'], ['la_mama', 'mother'], ['la_name', 'mother'], ['lb_sit', 'child'], ['lb_found', 'child'], ['lb_home', 'child'], ['lc_intro', 'child'], ['lc_out', 'child'], ['lc_out', 'mother'], ['lc_say', 'mother'], ['lc_say', 'child'], ['lc_hug', 'child'], ['lc_hug', 'mother'], ['lc_sorry', 'eater'], ['lc_fine', 'eater'], ['lc_fine', 'mother'], ['lc_thanks', 'mother'], ['lc_end', 'eater']] as const;
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [step, who] of SIGHT) test(`the ${who} is in plain sight at ${step} (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step, query: '' });
  await p.wait(140); await p.shot(`sight-${name}-${step}`);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number; clear: boolean } | null>)[who];
  expect(at).not.toBeNull();
  expect(at!.x > 20 && at!.x < viewport.width - 20, JSON.stringify(at)).toBe(true);
  expect(at!.y > 40 && at!.y < await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top), `above the panel: ${JSON.stringify(at)}`).toBe(true);
  expect(at!.clear, 'nobody stands in front').toBe(true);
});
