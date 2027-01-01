// What a choice among words looked like, so a miss can say which word was taken for which (docs/upgrades/release.md, X01).
// Content ids only: no text, no position, nothing the player typed. The game imports this file and nothing else of X01.

export interface Choice {
  /** The word that was chosen. */
  selected: string;
  /** Every word that stood to be chosen, the right one included. */
  offered: readonly string[];
  /** Which situation it was, such as `gate.T4`: a later success somewhere else shows more. */
  context: string;
}

/** false: no choice is noted any more. Events already noted stay as they are. */
export const CAPTURE = true;

/** The choice to note, or nothing: when the chosen option is no single word, or there was nothing else to choose. */
export function choiceOf(selected: string | undefined, offered: readonly (string | undefined)[], context: string, on = CAPTURE): Choice | undefined {
  const words = [...new Set(offered.filter((id): id is string => !!id))].sort();
  return on && selected && words.length > 1 && words.includes(selected) ? { selected, offered: words, context } : undefined;
}

/**
 * The choice as it belongs to one answer about `words`: only where one word was asked, and where the choice agrees with how it
 * was graded. A sentence with several words, or an option that is another reading of the same word, says nothing.
 */
export function fitting(choice: Choice | undefined, words: readonly string[], ok: boolean): Partial<Choice> {
  const [word] = words;
  if (!choice || words.length !== 1 || !choice.offered.includes(word!) || (choice.selected === word) !== ok) return {};
  return { selected: choice.selected, offered: choice.offered, context: choice.context };
}
