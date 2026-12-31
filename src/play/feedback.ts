// What comes of an answer, and a step's count of its own rounds. For every stage.
import { sfx } from '../audio';
import type { Both } from '../game/types';
import { burst } from '../world/scene';
import { V, g, type Step } from './play';

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];
/** Sparks and a bite for a right order, grey smoke and a thud for a wrong one. */
export const poof = (good: boolean, at = 0): void => { burst(at, 1.5, .2, 44, good ? GOLD : GREY, 6); if (good) sfx.bite(); else sfx.thud(); };
/** Begins the score of a chapter anew. */
export const fresh = (): void => { Object.assign(g, { won: [], clean: 0, asked: 0 }); };
/** What a wrong order says, word for word, and what comes of it: the first wrong word decides. */
export const told = (zh: string, vi: string, en: string, off: Both[], got: string[], want: string[]): Both => { const why = off[got.findIndex((x, i) => x !== want[i])]; return V(`${zh}: “${vi}” ${why.vi}`, `${zh}: “${en}” ${why.en}`); };
/** Starts a step's own count of rounds again whenever the step begins. */
export const counted = (reset: () => void, s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { reset(); enter?.(); } }); };
