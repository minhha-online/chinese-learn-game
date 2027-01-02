// P5.1 (docs/word-review-plan.md): look at a thing in the village at rest and see its word. The things and their words are
// listed in objects.json. Looking grades nothing and writes nothing to the save: a word not met yet stays out of My Words.
import { say, sfx } from '../audio';
import { openBook } from '../book/book';
import { book } from '../content/content';
import type { Both } from '../game/types';
import { addButtons, onLook, paintPanel } from '../play/panel';
import { V, paint, q, save, type Target } from '../play/play';
import { addOffer } from '../stages/square';
import { switchedOn } from './flag';
import objects from './objects.json';

export interface VillageObject {
  id: string;
  /** The stable id of its word: hanzi, reading and meaning are read from the word lists, as My Words reads them. */
  word: string;
  x: number; z: number; reach: number; y: number;
  name: Both;
}
export const OBJECTS: readonly VillageObject[] = objects;

/** The card in front of the player, while it is the panel's note. */
let card: { note: NonNullable<typeof q.note>; word: string } | null = null;
const open = (): boolean => q.id === 'free' && !!card && q.note === card.note;

function look(o: VillageObject): void {
  const word = book.byId.get(o.word);
  if (!word) return;
  const text = book.key(word), note = { text: o.name, word: text, x: o.x, z: o.z, reach: o.reach };
  card = { note, word: o.word };
  // Nothing is being asked, so the reading and the meaning are shown at once.
  q.note = note; q.peek = true;
  say(text); sfx.good(); paint();
}

const targets = (): Target[] => OBJECTS.filter(o => book.byId.has(o.word)).map(o => ({
  id: `look-${o.id}`, x: o.x, z: o.z, reach: o.reach, y: o.y, plain: true, quiet: true,
  button: V(`Xem: ${o.name.vi}`, `Look: ${o.name.en}`), act: () => look(o),
}));

if (switchedOn('look')) {
  addOffer({ looks: targets });
  addButtons(() => {
    if (!open()) return [];
    const id = card!.word;
    return [
      ...save.words[id] ? [{ text: V('Xem trong sổ từ', 'See in My Words'), press: () => openBook([id]) }] : [],
      { text: V('Đóng', 'Close'), press: () => { q.note = null; paintPanel(); } },
    ];
  });
  // Once the card is gone, help fades again as usual.
  onLook(() => { if (card && q.note !== card.note) { card = null; q.peek = false; paintPanel(); } });
}
