// Saves to start a check from: a player who has met eight words of the square.
import type { Page } from '@playwright/test';
import { KEY } from './player';

/** The eight words, by hanzi. */
export const IDS = { 水: 'hsk1_0193', 我: 'hsk1_0221', 想: 'hsk1_0229', 喝: 'hsk1_0078' };
const ALL = ['0193', '0017', '0008', '0221', '0229', '0078', '0165', '0240'].map(n => 'hsk1_' + n);

/** One word's record, met on day 20000. */
export const record = (change: object = {}): object => ({ met: true, heard: 1, read: 0, used: 0, remembered: 0, kinds: ['T9'], streak: 1, misses: 0, missed_in: null, escaped: false, last: 20000, due: null, step: 0, ...change });

/** A save from a day long ago, so the Morning Gate is due; day: 99999 means it is not. */
export const saveOf = (change: { day?: number; words?: Record<string, object> } = {}): object => ({ v: 1, lang: 'vi', day: change.day ?? 20000, at: { square: 'free' }, gates: [], words: { ...Object.fromEntries(ALL.map(id => [id, record()])), ...change.words } });

/** Puts a save in place before the game opens, unless there is one. */
export async function putSave(page: Page, save: object): Promise<void> {
  await page.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify(save)]);
}
