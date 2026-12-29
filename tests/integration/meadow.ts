// What the checks of Stage 9 share: opening the meadow as one of its players, and looking at what was kept and said.
import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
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
  if (o.step) { await p.wait(5); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe(o.step); }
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
