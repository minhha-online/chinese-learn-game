// I04: which of E06's line types a line of the running step is.
import type { LineType } from '../e06a/help';

export function lineType(s: {
  done: boolean; teach?: boolean; kind?: string; words?: readonly string[];
  /** The line on screen is a word being shown by a thing tapped. */
  note: boolean; talk?: boolean;
}): LineType {
  // An answer, a word's first showing and a step that only teaches keep the game's own help.
  if (s.done || s.teach || s.note || (!s.kind && !!s.words?.length)) return 'teach';
  return s.talk ? 'talk' : 'question';
}
