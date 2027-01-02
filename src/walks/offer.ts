// P3.2: who is asked to help with the tea, and in which order. Pure: it reads the save and changes nothing.
import { CLUE_WORDS, chains, metClueWords, questOf } from '../efficiency/i03/data';
import { queues } from '../game/review';
import type { Save } from '../game/progress';

export interface TeaErrand {
  /** What is fetched first, then second. */
  order: readonly ['水', '茶'] | readonly ['茶', '水'];
  /** The ids of the two words that the review says are due today. */
  due: string[];
}

/**
 * The errand for this player, or null. It needs the well story told, 水 and 茶 both met, and the well's own secret (E07) still
 * locked. When one of the two is due for review, they are asked in the other order.
 */
export function teaErrand(save: Save, today: number): TeaErrand | null {
  const met = metClueWords(save.words);
  if (save.at.square !== 'free' || !met.includes('水') || !met.includes('茶')) return null;
  if (questOf(chains.find(c => c.id === 'water-and-tea')!, save.at, met)) return null;
  const due = queues(save, [CLUE_WORDS['水'], CLUE_WORDS['茶']], today).due;
  return { order: due.length ? ['茶', '水'] : ['水', '茶'], due };
}
