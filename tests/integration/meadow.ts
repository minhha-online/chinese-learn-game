// What the checks of Stage 9 share: opening the meadow as one of its players, and looking at what was kept and said.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { KEY, Player, type State } from './player';

/** The player's own words, and every made-up player. */
export const WHO = ['picnic', ...Object.keys(JSON.parse(readFileSync('data/stages/picnic_players.json', 'utf8')) as object).map(k => `picnic-${k}`)];
export interface Kept { words: Record<string, Record<string, unknown>>; at: Record<string, string>; skills: Record<'listen' | 'read' | 'write', string>; gates: { asked: number }[]; day: number }
export const kept = (page: Page, who: string): Promise<Kept> => page.evaluate(k => JSON.parse(localStorage.getItem(k)!), `${KEY}-${who}`);
export const fit = (s: State): Record<string, unknown> => (s.place as unknown as { fit: Record<string, unknown> }).fit;
/** Opens the picnic of one player, at a step when one is given. */
export async function visit(page: Page, who: string, o: { step?: string; at?: Record<string, string>; query?: string } = {}): Promise<Player> {
  const p = new Player(page);
  if (o.step) await page.addInitScript(([k, at]) => { const s = JSON.parse(localStorage.getItem(k)!); if (s && !s.at.jumped) { Object.assign(s.at, JSON.parse(at), { jumped: '1' }); localStorage.setItem(k, JSON.stringify(s)); } }, [`${KEY}-${who}`, JSON.stringify({ picnic: o.step, ...o.at })]);
  await p.open(`scene=play&${o.query ?? 'render=cheap'}#${who}`);
  if (o.step) { await p.wait(5); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step), { timeout: 15_000 }).toBe('function'); expect((await p.state()).quest).toBe(o.step); }
  return p;
}
export const spoken = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));
export const pick = async (p: Player, id: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === id));
/** Does the card leave the panel and its buttons free, and show all its words? */
export const clear = (page: Page): Promise<boolean> => page.evaluate(() => {
  const s = document.querySelector('#sheet'), grid = document.querySelector('#sheet .grid'); if (!s || !grid) return true;
  const b = (e: Element): number => e.getBoundingClientRect().bottom;
  return b(s) <= document.getElementById('panel')!.getBoundingClientRect().top && b(grid) <= b(s);
});

/** Reads the panel as text: characters are drawn, so their names stand in for them. */
export const panel = (page: Page): Promise<string> => page.locator('#say').evaluate(e => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('svg').forEach(s => s.replaceWith(s.getAttribute('aria-label') ?? '')); return c.textContent ?? ''; });

/** Chinese words of the panel that are torn: a mark that stands alone in the next row, or a name of two characters in two rows. Also a row that runs out of the panel. */
export const torn = (page: Page): Promise<string[]> => page.evaluate(() => {
  const out: string[] = [], row = (r: DOMRect): number => r.top + r.height / 2;
  const box = document.getElementById('panel')!; if (box.scrollWidth > box.clientWidth + 1) out.push(`wider than the panel: ${box.scrollWidth} > ${box.clientWidth}`);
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

/** The id of every HSK 1, 2 and 3 word (a later entry of the same characters has its id behind them, as in Book.key). */
export const IDS: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const prefix of ['words_hsk1_', 'words_hsk2_', 'words_hsk3_', 'words_hsk4_', 'words_hsk5_']) {
    for (const f of readdirSync('assets/data/chinese').filter(n => n.startsWith(prefix)).sort()) {
      for (const w of JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]) {
        map[w.hanzi in map ? `${w.hanzi}:${w.id}` : w.hanzi] = w.id;
      }
    }
  }
  return map;
})();
/** A chapter on the meadow. serve: steps where guests ask for things by ear. lies: the other steps for the ear. tap: what is tried with taps on a phone.
 *  order: a part of the line with two wishes, which only the strong player hears. wrong: the fewest mistakes there are to make. */
export interface Chapter { n: string; first: string; last: string; words: string[]; steps: string[]; serve: string[]; lies: string[]; tap: string[]; order?: string; wrong: number }

/** Who has to be in plain sight at which step: one name or several. */
export type Sight = readonly (readonly [step: string, who: string | readonly string[]])[];
type Seen = Record<string, { x: number; y: number; clear: boolean } | null>;
const top = (page: Page): Promise<number> => page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);

/** Nobody of the scene is off the screen, behind the panel or behind somebody else. Each step is opened once, for everybody in it.
 *  A beginner reads the pinyin and the meaning too, so on a phone their panel is at its tallest: it has to leave everybody 12 pixels. */
export function checkSight(sight: Sight): void {
  const steps = new Map<string, string[]>();
  for (const [step, who] of sight) steps.set(step, [...steps.get(step) ?? [], ...typeof who === 'string' ? [who] : who]);
  for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [step, all] of steps) test(`${all.join(', ')}: in plain sight at ${step} (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await visit(page, 'picnic', { step, query: '' });
    await p.wait(140); await p.shot(`sight-${name}-${step}`);
    const seen = (await p.state()).place as unknown as Seen, low = await top(page);
    for (const who of all) {
      const at = seen[who], said = `${who} ${JSON.stringify(at)}, panel at ${low}`;
      expect.soft(at, who).not.toBeNull(); if (!at) continue;
      expect.soft(at.x > 20 && at.x < viewport.width - 20, `${said}: beside the screen`).toBe(true);
      expect.soft(at.y > 40 && at.y < low, `${said}: not above the panel`).toBe(true);
      expect.soft(at.clear, `${said}: somebody stands in front`).toBe(true);
    }
  });
  for (const [step, all] of steps) test(`a beginner's longer text leaves ${all.join(', ')} in plain sight at ${step} on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 780 });
    const p = await visit(page, 'picnic-beginner', { step });
    await p.wait(140);
    const seen = (await p.state()).place as unknown as Seen, low = await top(page);
    for (const who of all) expect.soft(seen[who]!.y, `${who}, panel at ${low}`).toBeLessThan(low - 12);
  });
}

/** The checks every chapter must pass, for every kind of player. */
export function checkChapter(c: Chapter): void {
  for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const who of ['picnic-beginner', 'picnic-strong']) {
    test(`${who} can finish ${c.n} (${name})`, async ({ page }) => {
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

  for (const who of WHO) test(`${who}: ${c.n}, without a slip, asks in many ways, and its words are due tomorrow`, async ({ page }) => {
    const p = await visit(page, who, { step: c.first });
    await p.until(c.last, 90);
    const s = await kept(page, who), kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1]), kinds.join()).toBe(true);
    expect(p.strays).toEqual([]);
    for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    if (c.order) expect((await spoken(page)).some(e => e.includes(c.order!)), 'two wishes at once').toBe(who === 'picnic-strong');
    expect(p.errors).toEqual([]);
  });

  for (const who of ['picnic', 'picnic-strong', 'picnic-reader']) test(`${who}: every mistake in ${c.n} is answered, and it can still be finished`, async ({ page }) => {
    const p = await visit(page, who, { step: c.first, query: who === 'picnic' ? '' : 'render=cheap' }), tried = new Set<string>();
    for (let i = 0; i < 320; i++) {
      const s = await p.state();
      if (s.quest === c.last) break;
      expect(s.stray, s.quest).toEqual([]);
      // Pigsy's boards: what was put together so far, as every round has the same ones. Anything else: what was heard, so each round is tried.
      const heard = s.kind === 'T6' ? await panel(page) : (await spoken(page)).at(-1), key = (id: string): string => `${s.quest} ${heard} ${s.targets.map(t => t.id).sort()} ${id}`, wrong = s.solved ? -1 : s.targets.findIndex(t => !t.right && !tried.has(key(t.id)));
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
    expect(tried.size).toBeGreaterThanOrEqual(c.wrong);
    const s = await kept(page, who);
    for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ met: true, due: s.day + 1 });
    expect(p.errors).toEqual([]);
  });

  for (const step of c.steps) test(`a reload at ${step} goes on from there`, async ({ page }) => {
    const p = await visit(page, 'picnic-nopen', { step });
    await p.until(c.last, 90);
    expect(p.errors).toEqual([]);
  });

  test(`English shows no Vietnamese in ${c.n}`, async ({ page }) => {
    const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
    const p = await visit(page, 'picnic-nopen', { step: c.first, query: 'render=cheap&lang=en' });
    const look = async (): Promise<void> => { const text = await page.locator('body').innerText(); if (vi.test(text)) found.push(text); };
    for (let i = 0; i < 90 && (await p.state()).quest !== c.last; i++) { await look(); await p.answer({ done: async () => { await p.wait(110); await look(); } }); }
    await look();
    expect((await p.state()).quest).toBe(c.last);
    expect(found).toEqual([]);
  });

  test(`${c.n} can be played without sound`, async ({ page }) => {
    const p = await visit(page, 'picnic', { step: c.first });
    await p.key('KeyM', 5);
    for (let i = 0; i < 90 && (await p.state()).quest !== c.last; i++) {
      const s = await p.state();
      if (c.serve.includes(s.quest) && !s.solved && !s.targets.length) await p.key('KeyG', 10);
      // Between two rounds there is nothing to choose for a moment: only a step that stays empty needs the sound.
      if (c.lies.includes(s.quest) && !s.targets.length) { await p.wait(230); if (!(await p.state()).targets.length) await p.key('KeyM', 5); }
      await p.answer();
    }
    expect((await p.state()).quest).toBe(c.last);
    expect((await kept(page, 'picnic')).skills.listen.length).toBeLessThanOrEqual(1);
  });

  test.describe('with taps only, on a phone', () => {
    test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    for (const step of c.tap) test(`${step} can be answered`, async ({ page }) => {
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
