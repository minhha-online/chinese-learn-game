// E10A (docs/learning-efficiency.md, E10): what speed mode does to one wait. Pure: it answers for the one thing it is asked
// about and never touches a clock. Only what is named here as skippable is ever changed.
import settings from './settings.json';

/** direction: a how-to line. transition: a cosmetic move or fade. return: a walk back to a stop. Everything else is study,
 *  play or saving, and is left alone whatever it is called. */
export type ActionType = 'direction' | 'transition' | 'return' | 'teaching' | 'question' | 'feedback' | 'writing' | 'timed' | 'audio' | 'save';
export interface Input {
  mode: 'normal' | 'fast';
  actionType: ActionType;
  /** This very thing has been shown or walked before. */
  alreadySeen: boolean;
  /** The game says it may not be passed over. */
  required: boolean;
  audioActive: boolean;
  /** A tap or a key is waiting, or an answer is being given. */
  pendingInput: boolean;
  /** For return: a stop that has been visited and is safe to stand at, or none. */
  safeDestination: string | null;
  /** How long the game waits today; null when it waits for the player. */
  baseMs: number | null;
}
export interface Output {
  action: 'keep' | 'dismiss' | 'shorten' | 'travel';
  /** null: still waits for the player. */
  delayMs: number | null;
  reason: 'normal' | 'required' | 'sound' | 'input' | 'first-time' | 'manual' | 'not-eligible' | 'seen' | 'no-safe-stop';
}

export function pace(i: Input): Output {
  const keep = (reason: Output['reason']): Output => ({ action: 'keep', delayMs: i.baseMs, reason });
  if (i.mode === 'normal') return keep('normal');
  if (i.actionType !== 'direction' && i.actionType !== 'transition' && i.actionType !== 'return') return keep('not-eligible');
  if (i.required) return keep('required');
  if (i.audioActive) return keep('sound');
  if (i.pendingInput) return keep('input');
  if (!i.alreadySeen) return keep('first-time');
  // Where the game waits for the player, the player still moves it on.
  if (i.baseMs === null) return keep('manual');
  if (i.actionType === 'direction') return { action: 'dismiss', delayMs: 0, reason: 'seen' };
  if (i.actionType === 'transition') return { action: 'shorten', delayMs: Math.min(i.baseMs, settings.transition_ms), reason: 'seen' };
  if (!i.safeDestination) return keep('no-safe-stop');
  return { action: 'travel', delayMs: Math.min(i.baseMs, settings.travel_ms), reason: 'seen' };
}
