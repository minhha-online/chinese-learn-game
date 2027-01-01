// E03A (docs/learning-efficiency.md, E03): see the Chinese, guess its Hán Việt reading, then see the Mandarin pinyin, the Hán
// Việt and the everyday Vietnamese side by side. Pure: it saves nothing and gives no credit for pronunciation or recall.
export interface Choice { id: string; text: string; right?: boolean }
export type Relation = 'same' | 'near' | 'misleading';
export interface Item {
  wordId: string;
  hanzi: string;
  pinyin: string;
  /** The Sino-Vietnamese reading. Authored: never made up from the characters. */
  hanViet: string;
  /** What the word means in Vietnamese and in English today. */
  meaning: { vi: string; en: string };
  relation: Relation;
  /** match: Hán Việt readings, one right. meaning: everyday Vietnamese meanings, one right. */
  choices: { match: Choice[]; meaning: Choice[] };
}
/** match: the guess before the reveal. reveal: the three readings side by side. check: what it means. done: finished or left. */
export type Step = 'match' | 'reveal' | 'check' | 'done';
export type Feedback = 'right' | 'not-yet' | 'skipped' | null;
export interface State { step: Step; selectedId: string | null; feedback: Feedback; assisted: boolean; locale: 'vi' | 'en' }

const one = (choices: readonly Choice[] | undefined): boolean => !!choices && choices.length > 1 && choices.filter(c => c.right).length === 1
  && new Set(choices.map(c => c.text.normalize('NFC'))).size === choices.length;

/**
 * Can this word be shown? Not with a reading missing, and not when its characters are read two ways and the caller has
 * nothing but the characters to tell them apart: then the ordinary review is the place for it.
 * readings: every pinyin the word lists give these characters.
 */
export function available(item: Partial<Item>, readings: readonly string[] = []): item is Item {
  return !!(item.wordId && item.hanzi && item.pinyin && item.hanViet?.trim() && item.meaning?.vi && item.meaning.en)
    && new Set([item.pinyin, ...readings]).size === 1
    && one(item.choices?.match) && one(item.choices?.meaning);
}

/** In English there is no Vietnamese test: the readings are shown straight away. */
export const start = (locale: 'vi' | 'en'): State => ({ step: locale === 'vi' ? 'match' : 'reveal', selectedId: null, feedback: null, assisted: false, locale });

/** Picks a reading before the reveal, or a meaning after it. Only a choice of the current step counts. */
export function choose(item: Item, s: State, id: string): State {
  if (s.step !== 'match' && s.step !== 'check') return s;
  const picked = (s.step === 'match' ? item.choices.match : item.choices.meaning).find(c => c.id === id);
  // A guess leads on to the reveal, right or not; a meaning can be tried again until it is right.
  if (!picked || (s.step === 'check' && s.feedback === 'right')) return s;
  const feedback: Feedback = picked.right ? 'right' : 'not-yet';
  if (s.step === 'match') return { ...s, step: 'reveal', selectedId: id, feedback };
  return { ...s, selectedId: id, feedback, assisted: s.assisted || !picked.right };
}

/** "I don't know": straight to the reveal, and what follows is helped. */
export const showMe = (s: State): State => s.step === 'match' ? { ...s, step: 'reveal', selectedId: null, feedback: null, assisted: true } : s;

/** On from the reveal, or from a right answer. */
export function next(s: State): State {
  if (s.step === 'reveal') return s.locale === 'en' ? { ...s, step: 'done' } : { ...s, step: 'check', selectedId: null, feedback: null };
  return s.step === 'check' && s.feedback === 'right' ? { ...s, step: 'done' } : s;
}

/** Leaves at any point. The word's ordinary review is untouched. */
export const skip = (s: State): State => s.step === 'done' ? s : { ...s, step: 'done', feedback: 'skipped' };
