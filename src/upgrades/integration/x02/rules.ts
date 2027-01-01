// X02: when the two approved activities are offered, and which part comes (docs/upgrades/release.md). Pure: it reads the
// save it is given. The catalogue (src/missions/catalogue.ts) holds their entries and their switch, and activity.ts shows them.
import type { Save } from '../../../game/progress';
import { briefs } from '../../mistakes/briefs';
import { mixUps } from '../x04/digest';
import { readRecent, type Kept } from '../x04/recent';

export const ERRAND = briefs['buy-sell'];

/** The word of the pair the player keeps taking for the other one, by the mistake finder's rule; null: no such mix-up. */
export function missedOfPair(save: Pick<Save, 'at'>, today: number): string | null {
  const pair = new Set<string>(ERRAND.pair);
  return mixUps(readRecent(save, today).events, today).find(c => c.words.every(w => pair.has(w)))?.words[0] ?? null;
}

/** The practice; on a later day than it, one question somewhere else. */
export function partFor(events: readonly Pick<Kept, 'context' | 'day'>[], today: number): 'practice' | 'transfer' {
  const last = (scenes: readonly { id: string }[]): number => Math.max(-1, ...events.filter(e => scenes.some(s => s.id === e.context)).map(e => e.day));
  const practised = last(ERRAND.first);
  return practised >= 0 && practised < today && last(ERRAND.second) < practised ? 'transfer' : 'practice';
}

/** What was already explained today: asked again the same day, a right answer shows nothing about knowing it alone. */
const FLAG = 'x02_seen';
const read = (save: Pick<Save, 'at'>, day: number): string[] => { const [d, list = ''] = (save.at[FLAG] ?? '').split(';'); return Number(d) === day ? list.split(',').filter(Boolean) : []; };
export const wasSeen = (save: Pick<Save, 'at'>, day: number, key: string): boolean => read(save, day).includes(key);
export function see(save: Pick<Save, 'at'>, day: number, key: string): void { save.at[FLAG] = `${day};${[...new Set([...read(save, day), key])].join(',')}`; }
