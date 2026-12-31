// How a step's words are put together and broken over lines, for every stage.
import type { Both } from '../game/types';
import type { Step } from './play';

/** Two texts one after the other, in each language. */
export const both = (a: Both, b: Both): Both => ({ vi: `${a.vi} ${b.vi}`, en: `${a.en} ${b.en}` });
/** A long line breaks between its two halves, and never inside a word. */
export const halves = (s: Step): Step => Object.assign(s, { clauses: true });
