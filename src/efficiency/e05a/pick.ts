// E05A (docs/learning-efficiency.md, E05): a due word met again somewhere new. It picks the sentence only: never the word,
// never the day, and it writes nothing. With nothing fit to show, the caller keeps its own question.
import settings from './settings.json';

export interface Variant {
  variantId: string;
  contextId: string;
  wordId: string;
  pinyin: string;
  skill: 'read' | 'listen' | 'write';
  /** Where it happens and how the sentence is built: a new one of either is worth more than new nouns. */
  scene: string;
  pattern: string;
  /** Word ids the player must know to read the sentence. */
  requires: readonly string[];
  needs?: { sound?: boolean; writing?: boolean };
}
export interface Input {
  wordId: string;
  /** The exact reading that is due. */
  pinyin: string;
  skill: Variant['skill'];
  variants: readonly Variant[];
  knownIds: readonly string[];
  /** This session's contexts, oldest first. */
  recentContextIds: readonly string[];
  capabilities: { sound: boolean; writing: boolean };
  seed: number;
}
export type Reason = 'default' | 'only-one' | 'new-setting' | 'new-pattern' | 'longest-ago';
export type Output = { variantId: string; contextId: string; reason: Exclude<Reason, 'default'> } | { variantId: null; contextId: null; reason: 'default' };

const DEFAULT: Output = { variantId: null, contextId: null, reason: 'default' };

/** A number from 0 to 1 that depends only on the seed and the name, so ties do not depend on the order of the list. */
function draw(seed: number, name: string): number {
  let h = 2166136261 ^ seed;
  for (const c of name) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

export function pickContext(input: Input): Output {
  const known = new Set([...input.knownIds, input.wordId]);
  const fit = input.variants.filter(v => v.wordId === input.wordId && v.pinyin === input.pinyin && v.skill === input.skill
    && v.requires.every(id => known.has(id))
    && (!v.needs?.sound || input.capabilities.sound) && (!v.needs?.writing || input.capabilities.writing));
  if (!fit.length) return DEFAULT;
  const recent = input.recentContextIds.slice(-settings.recent);
  const seen = recent.map(id => input.variants.find(v => v.contextId === id)).filter(v => !!v);
  const scenes = new Set(seen.map(v => v.scene)), patterns = new Set(seen.map(v => v.pattern));
  // Higher is better: not just seen, then a new setting, then a new pattern, then seen longest ago.
  const rank = (v: Variant): number[] => {
    const at = recent.lastIndexOf(v.contextId);
    return [at < 0 ? 1 : 0, scenes.has(v.scene) ? 0 : 1, patterns.has(v.pattern) ? 0 : 1, at < 0 ? 0 : -at, draw(input.seed, v.variantId)];
  };
  const better = (a: number[], b: number[]): number => { const i = a.findIndex((x, k) => x !== b[k]); return i < 0 ? 0 : b[i] - a[i]; };
  const best = [...fit].sort((a, b) => better(rank(a), rank(b)))[0];
  const reason = fit.length === 1 ? 'only-one' : !scenes.has(best.scene) ? 'new-setting' : !patterns.has(best.pattern) ? 'new-pattern' : 'longest-ago';
  return { variantId: best.variantId, contextId: best.contextId, reason };
}
