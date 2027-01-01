// X02: when the approved activities are offered, and which part of a word-pair practice comes (docs/upgrades/release.md).
// It reads the save it is given and the words in the book. The catalogue (src/missions/catalogue.ts) holds the entries and
// their switches, and activity.ts shows them.
import { book } from '../../../content/content';
import type { Save } from '../../../game/progress';
import type { PairId } from '../../../missions/catalogue';
import { briefs, wordsOf, type Brief } from '../../mistakes/briefs';
import { mixUps } from '../x04/digest';
import { readRecent, type Kept } from '../x04/recent';

export const ERRANDS: Record<PairId, Brief> = {
  'village.market.buysell': briefs['buy-sell'],
  'village.pair.drink': briefs['drink-thirsty'],
  'village.pair.again': briefs['at-again'],
  'village.pair.person': briefs['person-enter'],
  'village.pair.please': briefs['please-clear'],
};
export const isPair = (id: string): id is PairId => id in ERRANDS;

/** For each pair the player keeps mixing up (the mistake finder's rule), the word that is missed. A pair whose sentences
 *  hold a word the book has not loaded is left out: its practice could not be shown. */
export function missedPairs(save: Pick<Save, 'at'>, today: number): Map<PairId, string> {
  const found = mixUps(readRecent(save, today).events, today), out = new Map<PairId, string>();
  for (const [id, brief] of Object.entries(ERRANDS) as [PairId, Brief][]) {
    const pair = new Set<string>(brief.pair), mine = found.find(c => c.words.every(w => pair.has(w)));
    if (mine && wordsOf(brief).every(w => book.byId.has(w))) out.set(id, mine.words[0]);
  }
  return out;
}

/** The practice; on a later day than it, one question somewhere else, where there is one that asks for the missed word:
 *  four of the pairs have a single sentence each way, so for one of their two words there is none. */
export function partFor(brief: Brief, events: readonly Pick<Kept, 'context' | 'day'>[], today: number, missed: string): 'practice' | 'transfer' {
  const last = (scenes: readonly { id: string }[]): number => Math.max(-1, ...events.filter(e => scenes.some(s => s.id === e.context)).map(e => e.day));
  const practised = last(brief.first);
  return practised >= 0 && practised < today && last(brief.second) < practised && brief.second.some(s => s.expected === missed) ? 'transfer' : 'practice';
}

/** What was already explained today: asked again the same day, a right answer shows nothing about knowing it alone. */
const FLAG = 'x02_seen';
const read = (save: Pick<Save, 'at'>, day: number): string[] => { const [d, list = ''] = (save.at[FLAG] ?? '').split(';'); return Number(d) === day ? list.split(',').filter(Boolean) : []; };
export const wasSeen = (save: Pick<Save, 'at'>, day: number, key: string): boolean => read(save, day).includes(key);
export function see(save: Pick<Save, 'at'>, day: number, key: string): void { save.at[FLAG] = `${day};${[...new Set([...read(save, day), key])].join(',')}`; }
