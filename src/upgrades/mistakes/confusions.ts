// Which word a learner keeps taking for another, from answers that were really given (docs/upgrades/learning.md, U01).
// Pure: no save, no clock, no page. One learner's events in, a list for that learner out, the same in whatever order they came.
// It only proposes. What to offer, and when, is decided elsewhere (src/learning/recommend.ts).

export type Modality = 'listen' | 'read' | 'write';
/** What a prompt tests: which word, which tone of one word, or which order of the same words. */
export type Tested = 'word' | 'tone' | 'order';

/** One thing that happened in a question. The required fields are named as in src/learning/events.ts, so its events fit as they are. */
export interface Evidence {
  eventId: string;
  /** The same for every event about one question, its retries included. */
  question: string;
  /** Only `first` is graded. `hint` before it spoils it; anything else is ignored. */
  type: string;
  /** The content ID that was asked for. */
  word: string;
  skill: Modality | null;
  ok?: boolean;
  assisted?: boolean;
  /** The learner's local day, in days since 1970. */
  day: number;
  /** In ms since 1970. */
  at: number;
  /** The content ID that was chosen. Without it a miss names no other word. */
  selected?: string;
  /** The content IDs of every option shown, the right one included. */
  offered?: readonly string[];
  /** Which situation it was, such as a scene's ID. Without it a success cannot show that the word is known elsewhere. */
  context?: string;
  /** What the prompt tests; a word unless it says otherwise. */
  tests?: Tested;
  /** false: a guess or a scene that grades nothing. */
  scored?: boolean;
  /** A listening prompt with no sound. */
  muted?: boolean;
  timedOut?: boolean;
  /** More than one option could be right. */
  ambiguous?: boolean;
}

/** A word, or one option of a tone or word-order prompt. */
export interface Item {
  id: string;
  hanzi: string;
  reading: string;
  /** What kind of option it is; a word unless it says otherwise. */
  tests?: Tested;
}
export interface Content {
  items: readonly Item[];
  /** Pairs that have an explanation of their own, in either direction. */
  explained?: readonly { pair: readonly [string, string]; key: string }[];
}

/** First guesses, to be tried out: every one of them may be set by the caller. */
export interface Limits {
  /** How many of the newest eligible prompts count. */
  prompts: number;
  /** How many days back they may be, today included. */
  days: number;
  /** Misses among them that make a candidate. */
  misses: number;
  /** Different later days with an unaided success that retire it. */
  successes: number;
}
export const LIMITS: Limits = { prompts: 8, days: 30, misses: 2, successes: 2 };

/** candidate: worth offering. watching: too little to say anything. retired: it was a candidate, and has been answered right since. */
export type Review = 'candidate' | 'watching' | 'retired';
export interface Confusion {
  expected: string;
  selected: string;
  /** Only where the same characters have another reading too. */
  expectedReading?: string;
  selectedReading?: string;
  modality: Modality;
  tests: Tested;
  /** Of the newest prompts that count: how many there were, and how many went to `selected`. */
  opportunities: number;
  misses: number;
  lastMissDay: number;
  /** Unaided outcomes after the newest of these misses. days: different later days on which it was right in a new situation. */
  later: { right: number; wrong: number; days: number };
  review: Review;
  /** Names the explanation to show: a brief's own, or a general one. */
  explain: string;
}
/** A word that was missed with no telling what it was taken for: ordinary practice, and nothing more. */
export interface Generic { expected: string; modality: Modality; misses: number; lastMissDay: number }
export type Skipped = 'help' | 'unscored' | 'muted' | 'timeout' | 'ambiguous' | 'unknown_content' | 'invalid' | 'future' | 'several_slots';
export interface ConfusionReport {
  confusions: Confusion[];
  generic: Generic[];
  /** How many questions were left out, and why. */
  skipped: Partial<Record<Skipped, number>>;
}

const byTime = (a: Evidence, b: Evidence): number => a.day - b.day || a.at - b.at || byText(a.eventId, b.eventId);
const byText = (a: string, b: string): number => a < b ? -1 : a > b ? 1 : 0;
const joined = (...parts: string[]): string => JSON.stringify(parts);

/** Why a graded first answer cannot be used at all. */
function unusable(e: Evidence, item: Item | undefined, hinted: boolean, today: number): Skipped | null {
  if (e.scored === false || !e.skill || typeof e.ok !== 'boolean') return 'unscored';
  if (!Number.isFinite(e.day) || !Number.isFinite(e.at)) return 'invalid';
  if (e.day > today) return 'future';
  if (e.muted && e.skill === 'listen') return 'muted';
  if (e.timedOut) return 'timeout';
  if (e.assisted || hinted) return 'help';
  if (e.ambiguous) return 'ambiguous';
  if (!item) return 'unknown_content';
  return (item.tests ?? 'word') === 'word' || item.tests === e.tests ? null : 'invalid';
}

/** Can the prompt tell the two options apart? Two words said alike cannot be told by ear, nor one character's two readings by eye. */
function distinct(a: Item, b: Item, e: Evidence): boolean {
  if ((e.tests ?? 'word') !== 'word') return true;
  return e.skill === 'listen' ? a.reading.normalize('NFC') !== b.reading.normalize('NFC') : a.hanzi !== b.hanzi;
}

interface Edge { expected: Item; selected: Item; modality: Modality; tests: Tested; prompts: Evidence[] }

/** Goes through one pair's prompts in order: two misses close together make it a candidate, enough later successes retire it. */
function judge(edge: Edge, today: number, limits: Limits): Omit<Confusion, 'expected' | 'selected' | 'modality' | 'tests' | 'explain'> | null {
  const { prompts } = edge, wrong = (e: Evidence): boolean => e.selected === edge.selected.id;
  const recent = (list: readonly Evidence[], day: number): Evidence[] => list.slice(-limits.prompts).filter(e => e.day > day - limits.days);
  let since: Evidence[] = [], candidate = false, retired = false, closed = false, missed = new Set<string | undefined>(), days = new Set<number>(), lastMiss = -Infinity;
  // A new situation: one that is known, and none of those it was missed in.
  const fresh = (e: Evidence): boolean => e.context !== undefined && !missed.has(undefined) && !missed.has(e.context);
  for (const e of prompts) {
    since.push(e);
    if (wrong(e)) {
      if (closed) { missed = new Set(); closed = false; }
      missed.add(e.context); days.clear(); lastMiss = e.day;
      if (recent(since, e.day).filter(wrong).length >= limits.misses) candidate = true;
    } else if (e.ok && candidate && e.day > lastMiss && fresh(e)) {
      days.add(e.day);
      // Answered for: from here on only new misses count.
      if (days.size >= limits.successes) { since = []; candidate = false; retired = closed = true; days = new Set(); }
    }
  }
  const now = recent(prompts, today), misses = now.filter(wrong).length, last = prompts.findLastIndex(wrong), after = prompts.slice(last + 1);
  const review: Review = candidate && recent(since, today).filter(wrong).length >= limits.misses ? 'candidate' : retired && !candidate ? 'retired' : 'watching';
  if (!misses && review !== 'retired') return null;
  const right = after.filter(e => e.ok);
  return {
    opportunities: now.length, misses, lastMissDay: prompts[last].day, review,
    later: { right: right.length, wrong: after.length - right.length, days: new Set(right.filter(e => e.day > lastMiss && fresh(e)).map(e => e.day)).size },
  };
}

/**
 * What one learner takes for what. Direction matters: 买 answered with 卖 says nothing of 卖 answered with 买.
 * A question counts once for a word and skill, by its earliest graded answer; a retry, a second delivery or an answer after
 * help changes nothing. today: the learner's local day.
 */
export function summarizeConfusions(evidence: readonly Evidence[], content: Content, today: number, some: Partial<Limits> = {}): ConfusionReport {
  const limits = { ...LIMITS, ...some };
  for (const [name, n] of Object.entries(limits)) if (!Number.isInteger(n) || n < 1) throw new RangeError(`${name} must be a whole number of at least 1`);
  const items = new Map(content.items.map(x => [x.id, x]));
  const firsts = new Map<string, Evidence>(), hints = new Map<string, Evidence>();
  const earliest = (into: Map<string, Evidence>, key: string, e: Evidence): void => { const old = into.get(key); if (!old || byTime(e, old) < 0) into.set(key, e); };
  for (const e of evidence) {
    if (e.type !== 'first' && e.type !== 'hint') continue;
    earliest(e.type === 'first' ? firsts : hints, joined(e.question, e.word, e.skill ?? ''), e);
  }

  const skipped: ConfusionReport['skipped'] = {}, skip = (why: Skipped): void => { skipped[why] = (skipped[why] ?? 0) + 1; };
  const usable: Evidence[] = [], slots = new Map<string, number>();
  for (const [key, e] of firsts) {
    const hint = hints.get(key), why = unusable(e, items.get(e.word), !!hint && (hint.day - e.day || hint.at - e.at) <= 0, today);
    if (why) { skip(why); continue; }
    usable.push(e);
    if (!e.ok) slots.set(e.question, (slots.get(e.question) ?? 0) + 1);
  }

  const edges = new Map<string, Edge>(), generic = new Map<string, Generic>(), chances: [string, Evidence][] = [];
  const edgeKey = (e: Evidence, other: string): string => joined(e.word, other, e.skill!, e.tests ?? 'word');
  for (const e of usable) {
    const expected = items.get(e.word)!, tests = e.tests ?? 'word', offered = new Set(e.offered);
    const vague = (): void => {
      if (e.day <= today - limits.days) return;
      const key = joined(e.word, e.skill!), g = generic.get(key) ?? { expected: e.word, modality: e.skill!, misses: 0, lastMissDay: e.day };
      g.misses++; g.lastMissDay = Math.max(g.lastMissDay, e.day);
      generic.set(key, g);
    };
    // A sentence with more than one slot wrong does not say which word was taken for which.
    if (!e.ok && slots.get(e.question)! > 1) { skip('several_slots'); vague(); continue; }
    const chosen = e.selected === undefined ? undefined : items.get(e.selected);
    const valid = offered.has(e.word) && (e.selected === undefined ? !!e.ok : offered.has(e.selected) && !!chosen && (e.selected === e.word) === e.ok && (chosen.tests ?? 'word') === (expected.tests ?? 'word'));
    if (!valid) {
      // Right, or not known to be wrong, with options that do not add up: nothing to learn from it.
      if (e.offered !== undefined || e.selected !== undefined) skip('invalid');
      if (!e.ok && e.selected !== e.word) vague();
      continue;
    }
    if (chosen && !e.ok && !distinct(expected, chosen, e)) { skip('ambiguous'); continue; }
    for (const id of offered) {
      const other = items.get(id);
      if (id !== e.word && other && (other.tests ?? 'word') === (expected.tests ?? 'word') && distinct(expected, other, e)) chances.push([edgeKey(e, id), e]);
    }
    if (!e.ok) { const key = edgeKey(e, e.selected!); if (!edges.has(key)) edges.set(key, { expected, selected: chosen!, modality: e.skill!, tests, prompts: [] }); }
  }
  for (const [key, e] of chances) edges.get(key)?.prompts.push(e);

  const readings = new Map<string, Set<string>>();
  for (const x of content.items) if ((x.tests ?? 'word') === 'word') readings.set(x.hanzi, (readings.get(x.hanzi) ?? new Set()).add(x.reading));
  const several = (x: Item): boolean => x.tests === 'tone' || (readings.get(x.hanzi)?.size ?? 0) > 1;
  const explained = new Map((content.explained ?? []).flatMap(({ pair: [a, b], key }) => [[joined(a, b), key], [joined(b, a), key]]));

  const confusions: Confusion[] = [];
  for (const edge of edges.values()) {
    edge.prompts.sort(byTime);
    const found = judge(edge, today, limits), { expected, selected, modality, tests } = edge;
    if (found) confusions.push({
      expected: expected.id, selected: selected.id, ...several(expected) ? { expectedReading: expected.reading } : {}, ...several(selected) ? { selectedReading: selected.reading } : {},
      modality, tests, ...found, explain: explained.get(joined(expected.id, selected.id)) ?? `general.${tests}`,
    });
  }
  const rank: Record<Review, number> = { candidate: 0, watching: 1, retired: 2 };
  confusions.sort((a, b) => rank[a.review] - rank[b.review] || b.misses - a.misses || b.lastMissDay - a.lastMissDay || byText(a.expected, b.expected) || byText(a.selected, b.selected) || byText(a.modality, b.modality) || byText(a.tests, b.tests));
  return {
    confusions,
    generic: [...generic.values()].sort((a, b) => b.misses - a.misses || byText(a.expected, b.expected) || byText(a.modality, b.modality)),
    skipped: Object.fromEntries(Object.entries(skipped).sort(([a], [b]) => byText(a, b))),
  };
}
