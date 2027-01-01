// I04: the moment between a written word and the card about it, as speed mode may shorten it (E10's "transition").
import { pace } from '../e10a/pace';

export interface Card {
  mode: 'normal' | 'fast';
  /** A card has come up before while this page was open. */
  seen: boolean;
  /** The word is still being said. */
  voice: boolean;
  /** Seconds since the word was written, and how long the game waits for the card. */
  t: number;
  wait: number;
}
/** The seconds the step should now be at: its own, or the whole wait once only the short one need be served. */
export function cardTime(c: Card): number {
  const out = pace({ mode: c.mode, actionType: 'transition', alreadySeen: c.seen, required: false, audioActive: c.voice, pendingInput: false, safeDestination: null, baseMs: c.wait * 1000 });
  return out.action === 'shorten' && c.t * 1000 >= out.delayMs! && c.t < c.wait ? c.wait : c.t;
}
