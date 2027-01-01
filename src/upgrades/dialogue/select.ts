// Which greeting, if any (U06). Pure: everything it knows is handed in, so one learner's memory cannot reach another's.
import { CARDS, NEUTRAL, type Card, type Fact, type Line, type Place, type Speaker } from './cards';

export interface Known {
  facts: readonly string[];
  /** Whether this speaker has been met before. null: not known. */
  met: boolean | null;
  /** Whole days since the learner last played. null: not known. */
  daysAway: number | null;
  /** IDs of the words the learner has met. */
  words: ReadonlySet<string>;
  /** Only if the game already has one. */
  name?: string;
  /** Keys shown before, newest first. */
  recent: readonly string[];
}
export interface Moment {
  speaker: Speaker;
  scene: Place;
  /** Who can be seen now. */
  visible: readonly string[];
  /** A puzzle, a timed question or another panel has the player's attention. */
  busy: boolean;
}
export interface Greeting {
  key: string;
  speaker: Speaker;
  zh: string;
  text: { vi: string; en: string };
  /** True when it has a word not met yet: the translation teaches it. */
  teach: boolean;
  audio: null;
}

export const NAME_LIMIT = 20;
/** A nickname fit to show: letters, digits, spaces and - . ' only, and short. Anything else is left out whole. */
export function safeName(name: string | undefined): string | undefined {
  const n = name?.normalize('NFC').trim();
  return n && [...n].length <= NAME_LIMIT && /^[\p{L}\p{M}\p{N} .'-]+$/u.test(n) && /\p{L}/u.test(n) ? n : undefined;
}
/** Days between the last day played and today. A clock that went backwards says nothing. */
export const daysAway = (lastDay: number | null | undefined, today: number): number | null =>
  typeof lastDay === 'number' && lastDay >= 0 && Number.isInteger(lastDay) && today >= lastDay ? today - lastDay : null;

const RANK = { first: 0, away: 1, event: 2, talk: 3 } as const;
const fits = (c: Card, k: Known, m: Moment): boolean => c.speaker === m.speaker && c.scenes.includes(m.scene)
  && c.requires.every((f: Fact) => k.facts.includes(f)) && !c.forbids.some(f => k.facts.includes(f))
  && (c.kind !== 'first' || k.met === false)
  && (c.kind !== 'away' || (k.met === true && k.daysAway !== null && k.daysAway >= (c.awayDays ?? Infinity)));

const known = (l: Line, words: ReadonlySet<string>): boolean => l.words.every(id => words.has(id));
const fill = (s: string, name: string | undefined): string => {
  if (name) return s.replace('{name}', () => name);
  const rest = s.replace(/^\{name\}(，|, )/u, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};
const greet = (key: string, speaker: Speaker, l: Line, k: Known): Greeting => {
  const name = safeName(k.name);
  return { key, speaker, zh: fill(l.zh, name), text: { vi: fill(l.vi, name), en: fill(l.en, name) }, teach: !known(l, k.words), audio: null };
};

/** The greeting for this moment, or null to stay quiet. Nothing waits for it. */
export function select(k: Known, m: Moment, cards: readonly Card[] = CARDS): Greeting | null {
  if (m.busy || !m.visible.includes(m.speaker)) return null;
  // Not seen lately first; among the rest the one seen longest ago. Then the kind of memory, then the key, so a tie is always broken alike.
  const seen = (c: Card): number => { const i = k.recent.indexOf(c.key); return i < 0 ? -1 : k.recent.length - i; };
  const best = cards.filter(c => fits(c, k, m)).sort((a, b) => seen(a) - seen(b) || RANK[a.kind] - RANK[b.kind] || (a.key < b.key ? -1 : 1))[0];
  // The line just said is not said twice running.
  if (!best || k.recent[0] === best.key) return greet(`${m.speaker}.neutral`, m.speaker, NEUTRAL, k);
  // A line with words not met yet gives way to its short form, then to hello. A first meeting keeps its line and teaches it.
  if (known(best, k.words) || best.kind === 'first') return greet(best.key, m.speaker, best, k);
  if (best.short && known(best.short, k.words)) return greet(best.key, m.speaker, best.short, k);
  return greet(`${m.speaker}.neutral`, m.speaker, NEUTRAL, k);
}
