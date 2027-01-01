// I01, second pair (E05): which new sentence, if any, the book's gap exercise asks for a word.
import type { Question } from '../../game/drills';
import type { Word } from '../../game/words';
import { pickContext } from '../e05a/pick';

/** A sentence of E05B (tools/efficiency/e05b/contexts.json). */
export interface Context {
  id: string; wordId: string; scene: string; pattern: string;
  prompt: string; meaning: { vi: string; en: string };
  accepted: string[]; wrong: string[]; requires: string[];
}
export interface Fresh { id: string; sentence: string; meaning: Context['meaning']; question: Question }

export interface Asked {
  contexts: readonly Context[];
  knownIds: readonly string[];
  /** This visit's contexts, oldest first. */
  recent: readonly string[];
  sound: boolean;
  seed: number;
}

/** null: nothing fits, and the word's own example is asked as always. */
export function freshQuestion(w: Pick<Word, 'id' | 'hanzi' | 'pinyin'>, asked: Asked, random: () => number = Math.random): Fresh | null {
  // The lists know one reading for each id, so the context of an id is a context of its reading.
  const variants = asked.contexts.map(c => ({ variantId: c.id, contextId: c.id, wordId: c.wordId, pinyin: w.pinyin, skill: 'read' as const, scene: c.scene, pattern: c.pattern, requires: c.requires }));
  const picked = pickContext({ wordId: w.id, pinyin: w.pinyin, skill: 'read', variants, knownIds: asked.knownIds, recentContextIds: [...asked.recent], capabilities: { sound: asked.sound, writing: false }, seed: asked.seed });
  const c = picked.variantId === null ? undefined : asked.contexts.find(x => x.id === picked.variantId);
  if (!c || !c.accepted.includes(w.hanzi) || !c.wrong.length) return null;
  const options = [w.hanzi, ...c.wrong.slice(0, 3)];
  for (let i = options.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [options[i], options[j]] = [options[j], options[i]]; }
  return { id: c.id, sentence: c.prompt.replace('＿', '＿＿'), meaning: c.meaning, question: { options, right: options.indexOf(w.hanzi) } };
}
