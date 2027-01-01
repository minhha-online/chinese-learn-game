// I01: what the book hands the picker: this player's sums, the sound and the day.
import { account } from '../../account/active';
import { canHear } from '../../audio';
import { book } from '../../content/content';
import type { Word } from '../../game/words';
import { readSums } from '../../learning/local';
import { V, save, today } from '../../play/play';
import { pickExercise, type BookExercise } from './pick';

/** The mixed round's name. A draft: the Vietnamese is not reviewed. */
export const FIT_NAME = V('Trộn bài hợp với từng từ', 'Mixed, to suit each word');

/** One round's memory: each word keeps its turn, so a missed word comes back in the same skill. */
export function fitRound(can: (id: string) => BookExercise[]): (w: Word) => BookExercise {
  const turns = new Map<string, number>();
  let previous: BookExercise | null = null, asked = 0;
  return w => {
    if (!turns.has(w.id)) turns.set(w.id, turns.size);
    const sums = account ? { ...readSums(save), ...account.learning() } : readSums(save), ways = can(w.id);
    const picked = pickExercise({ wordId: w.id, index: turns.get(w.id)!, can: ways, sums, sound: canHear(book.key(w)), previous, seed: today() * 97 + Number(w.id.slice(-4)) + asked++, day: today() });
    // Only the tones fit and the sound is off: the book asks them to be read.
    previous = picked?.exercise ?? ways[0];
    return previous;
  };
}
