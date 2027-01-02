// A player for the checks: opens the website build (dist/) at a web address, walks by the hook and writes with a real pointer.
import { expect, type Page } from '@playwright/test';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

/** What the boss reports: the shake and the held breath, and the movements that are going on. */
export interface Feeling { shake: number; still: number; reel: number; shrink: number | null; out: number | null }
export interface State {
  quest: string; solved: boolean; failed: boolean; miss: number; x: number; z: number; strokes: number; kind: string;
  targets: { id: string; x: number; z: number; right: boolean; at: { x: number; y: number } | null }[]; clean: number; asked: number; words: number; won: string; stray: string[];
  pad: { ch: string; mode: string; next: number } | null;
  /** What the place itself reports (Here.probe): the stuck day's sun, for one. */
  place?: { h: number; rolling: number; want: number | null; hand: string | null; notices: string; links: number; rise: number } & Partial<Feeling>;
}
export const KEY = 'stolen-words';
/** The address the checks open; route() answers it with the build. From disk (file://) Chrome can hand a page an old
 *  copy of its own localStorage when it is read as the page opens, which players online never meet. */
const HOME = 'http://game.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain' };
const newest = (path: string): number => { const s = statSync(path); return s.isDirectory() ? Math.max(0, ...readdirSync(path).map(f => newest(join(path, f)))) : s.mtimeMs; };
/** The checks play dist/, the build players get online: a page of a few MB, where the single file is close to 50. An old build would check an old game. */
const fresh = (() => {
  let known: boolean | undefined;
  return (): boolean => known ??= existsSync('dist/index.html') && statSync('dist/index.html').mtimeMs >= Math.max(...['src', 'data', 'index.html', 'assets/data', 'assets/fonts'].map(newest));
})();
/** The time in the game for as long as the checks run: noon of the day they began. A check that plays past midnight would meet the Morning Gate of the next day. */
const NOON = new Date().setHours(12, 0, 0, 0);
/** PACKS=shell,village,land1 answers only what those offline packs hold, as with the server gone (docs/mobile/packs.md).
 *  Make the list first: node tools/upgrades/offline/make.mjs. */
const packed = (() => {
  if (!process.env.PACKS) return null;
  const { packs } = JSON.parse(readFileSync('test-results/offline/inventory.json', 'utf8')) as { packs: { id: string; files: { path: string }[] }[] };
  const ids = process.env.PACKS.split(',');
  return new Set(packs.filter(p => ids.includes(p.id)).flatMap(p => p.files.map(f => f.path)));
})();
/** Answers the address of the checks with the build. */
export async function serve(page: Page): Promise<void> {
  expect(fresh(), 'dist/ is missing or older than the game: npm run build').toBe(true);
  await page.addInitScript(noon => {
    const Real = Date;
    window.Date = class extends Real { constructor(...at: unknown[]) { super(...(at.length ? at : [noon]) as [number]); } static now(): number { return noon; } } as DateConstructor;
  }, NOON);
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1)), file = join('dist', path);
    return existsSync(file) && (!packed || packed.has(path)) ? r.fulfill({ contentType: TYPES[extname(file)], body: readFileSync(file) }) : (packed && console.log('NOT PACKED', path), r.fulfill({ status: 404 }));
  });
}
export const strokes = (ch: string): [number, number][][] => JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${ch}.json`, 'utf8')).medians;

export class Player {
  readonly errors: string[] = [];
  readonly kinds: string[] = [];
  /** What a slip could have named that is no word of its step: it would have cost the step's other words too. */
  readonly strays: string[] = [];
  constructor(readonly page: Page) {
    page.on('pageerror', e => this.errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') this.errors.push(m.text()); });
  }
  /** without: files that never arrive. */
  async open(query: string, o: { without?: string } = {}): Promise<void> {
    await serve(this.page);
    if (o.without) await this.page.route(o.without, r => r.abort());
    await this.page.goto(`${HOME}?manual=1&seed=7&${query}`);
    await expect.poll(() => this.page.evaluate(() => typeof window.game?.step), { timeout: 15_000 }).toBe('function');
  }
  state(): Promise<State> { return this.page.evaluate(() => window.game!.state as never); }
  /** Everything is in its place afterwards, but the 3D picture is only painted by look(), as painting it takes most of the time of a check. */
  async wait(steps: number): Promise<void> { await this.page.evaluate(n => window.game!.step(n, true, false), steps); }
  /** Paints the picture as it is now. Needed before a screenshot; shot() does it. */
  async look(): Promise<void> { await this.page.evaluate(() => window.game!.step(0)); }
  async key(code: string, steps = 40): Promise<void> { await this.page.evaluate(([c, n]) => { window.game!.press(c as string); window.game!.step(n as number, true, false); }, [code, steps]); }
  /** Walks to a target by its place in the list and stays until something happens. */
  async walkTo(i: number): Promise<void> {
    const from = JSON.stringify(await this.state());
    await this.page.evaluate(n => { window.game!.press('Digit' + (n + 1)); window.game!.step(2, false); }, i);
    const before = JSON.parse(from) as State;
    for (let k = 0; k < 40; k++) {
      await this.page.evaluate(() => window.game!.step(30, false));
      const s = await this.state();
      if (s.quest !== before.quest || s.solved !== before.solved || s.miss !== before.miss || s.targets.length !== before.targets.length || ((s.kind === 'T6' || s.kind === 'T10') && s.targets.map(t => t.id).join() !== before.targets.map(t => t.id).join())) break;
    }
    await this.wait(1);
  }
  /** Draws one stroke on the sheet with the pointer. */
  async draw(line: [number, number][]): Promise<void> {
    const box = (await this.page.locator('#sheet canvas').boundingBox())!, at = ([x, y]: [number, number]): [number, number] => [box.x + x / 1024 * box.width, box.y + (900 - y) / 1024 * box.height];
    await this.page.mouse.move(...at(line[0])); await this.page.mouse.down();
    for (const p of line.slice(1)) await this.page.mouse.move(...at(p), { steps: 2 });
    await this.page.mouse.up(); await this.wait(30);
  }
  /** Writes everything the sheet asks for. */
  async write(): Promise<void> {
    for (let k = 0; k < 60; k++) {
      const s = await this.state();
      if (!s.pad || s.solved) return;
      if (s.pad.mode === 'fade' && s.strokes === 0) await this.wait(400);
      await this.draw(strokes(s.pad.ch)[s.pad.next]);
    }
  }
  /** Answers the running step right, whatever it is, and goes on. */
  async answer(o: { done?: (quest: string) => Promise<void> } = {}): Promise<void> {
    let s = await this.state();
    if (s.kind && this.kinds.at(-1) !== `${s.quest}:${s.kind}`) this.kinds.push(`${s.quest}:${s.kind}`);
    this.strays.push(...s.stray.map(x => `${s.quest}: ${x}`));
    if (s.pad) { await this.write(); s = await this.state(); expect(s.solved || !s.pad, `${s.quest} written`).toBe(true); if (!s.solved) return; }
    else if (s.place?.rolling) { for (let k = 0; k < 900 && s.place!.rolling && s.place!.h !== s.place!.want; k++) { await this.wait(6); s = await this.state(); } await this.key('Enter', 20); return; }
    else if (s.targets.length && !s.solved) { const was = s.quest; await this.walkTo(s.targets.findIndex(t => t.right)); s = await this.state(); if (s.quest !== was) return; }
    if (s.solved) await o.done?.(s.quest);
    if (s.solved || !s.targets.length) await this.key('Enter');
  }
  /** Plays until a step is reached. */
  async until(quest: string, max = 60): Promise<void> {
    for (let i = 0; i < max; i++) { if ((await this.state()).quest === quest) return; await this.answer(); }
    throw new Error(`never reached ${quest}: ${JSON.stringify(await this.state())}`);
  }
  /** Saves a picture; dir is EVIDENCE=production/qa/evidence/<name> when it should be kept. */
  async shot(name: string): Promise<void> { await this.look(); await this.page.screenshot({ path: `${process.env.EVIDENCE ?? 'test-results/shots'}/${name}.jpg` }); }
  save(): Promise<{ words: Record<string, Record<string, unknown>>; at: Record<string, string>; day: number; gates: { asked: number; right: number }[] }> { return this.page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY); }
}
