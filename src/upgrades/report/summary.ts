// Seven days of learning in plain numbers (docs/upgrades/world.md, U09). Pure and read-only: it is handed one learner's
// digest, keeps nothing and schedules nothing. Days are the learner's own day numbers, fixed when each thing happened.

export interface Both { vi: string; en: string }
export type Dimension = 'listen' | 'read' | 'write' | 'use';
export const DIMENSIONS: readonly Dimension[] = ['listen', 'read', 'write', 'use'];

/** One learning record, as L1 writes them (src/learning/events.ts); only these fields are read. */
export interface Entry {
  eventId: string;
  question: string;
  type: 'exposure' | 'first' | 'hint' | 'resolved' | 'rating';
  word: string;
  skill: Dimension | null;
  ok?: boolean;
  assisted?: boolean;
  day: number;
}
export type Action = 'order_drink' | 'ask_price' | 'follow_directions';
export interface Done { action: Action; situation: string; where: Both; day: number; independent: boolean }
export interface Pattern { pattern: string; name: Both; day: number; correct: boolean; transfer: boolean }
export interface Confusion { id: string; from: string; to: string; explanation: Both; practice: boolean }

export interface Digest {
  today: number;
  entries: readonly Entry[];
  /** The first day the records cover. null: there are no records yet. */
  from: number | null;
  /** Stretches of active play, in ms, with the learner's day each belongs to. */
  intervals?: readonly { day: number; start: number; end: number }[];
  /** Each word's first day ever met. null: an imported word whose day is not known. */
  firstSeen?: Readonly<Record<string, number | null>>;
  /** The day a word became retained, if that is recorded. */
  becameRetained?: readonly { word: string; day: number }[];
  retainedNow?: number | null;
  patterns?: readonly Pattern[];
  confusions?: readonly Confusion[];
  actions?: readonly Done[];
  next?: { id: string; title: Both } | null;
}

export interface Score { right: number; of: number; percent: number | null }
export interface Summary {
  days: [number, number];
  /** 'none': no records at all. 'partial': they begin inside the week. */
  coverage: 'none' | 'partial' | 'complete';
  activeDays: number;
  minutes: number | null;
  /** Some active day has no time recorded, so the minutes are less than the truth. */
  minutesPartial: boolean;
  discovered: number | null;
  retained: { kind: 'became' | 'now'; count: number } | null;
  grammar: { pattern: string; name: Both; correct: number; of: number; transferred: boolean }[];
  skills: Record<Dimension, Score>;
  /** Against the seven days before, in percentage points. null where the two cannot be compared. */
  change: Record<Dimension, number | null>;
  confusions: Confusion[];
  abilities: { action: Action; general: boolean; where: Both | null; guided: boolean }[];
  next: { id: string; title: Both } | null;
}

export const WEEK = 7;
/** Fewer tries than this and no share is shown (data/config.json, skill_few). */
export const MIN_TRIES = 4;

const within = (day: number, from: number, to: number): boolean => day >= from && day <= to;

/** The graded first tries of a stretch of days: one for each question, word and skill; no help, each record once. */
function tries(entries: readonly Entry[], from: number, to: number): Entry[] {
  const ids = new Set<string>(), asked = new Set<string>(), out: Entry[] = [];
  for (const e of entries) {
    if (ids.has(e.eventId)) continue;
    ids.add(e.eventId);
    const key = `${e.question}|${e.word}|${e.skill}`;
    if (e.type !== 'first' || asked.has(key)) continue;
    asked.add(key);
    if (!e.assisted && e.skill && typeof e.ok === 'boolean' && within(e.day, from, to)) out.push(e);
  }
  return out;
}
const score = (list: readonly Entry[], d: Dimension, min: number): Score => {
  const mine = list.filter(e => e.skill === d), right = mine.filter(e => e.ok).length, of = mine.length;
  return { right, of, percent: of >= min ? Math.round(100 * right / of) : null };
};

/** Minutes of the intervals taken together: overlaps count once, the gaps between them not at all. */
export function minutesOf(intervals: readonly { start: number; end: number }[]): number {
  let total = 0, end = -Infinity;
  for (const i of [...intervals].filter(i => i.end > i.start).sort((a, b) => a.start - b.start)) {
    if (i.end <= end) continue;
    total += i.end - Math.max(i.start, end);
    end = i.end;
  }
  return Math.round(total / 60_000);
}

export function summarise(d: Digest, min = MIN_TRIES): Summary {
  const to = d.today, from = to - WEEK + 1;
  const coverage = d.from === null ? 'none' : d.from <= from ? 'complete' : 'partial';
  const week = d.entries.filter(e => within(e.day, from, to));
  const active = new Set(week.filter(e => e.type === 'first' || e.type === 'resolved' || e.type === 'rating').map(e => e.day));
  const times = (d.intervals ?? []).filter(i => within(i.day, from, to));
  const timed = new Set(times.map(i => i.day));

  const now = tries(d.entries, from, to), before = tries(d.entries, from - WEEK, from - 1);
  const comparable = d.from !== null && d.from <= from - WEEK;
  const skills = {} as Record<Dimension, Score>, change = {} as Record<Dimension, number | null>;
  for (const k of DIMENSIONS) {
    skills[k] = score(now, k, min);
    const was = score(before, k, min).percent, is = skills[k].percent;
    change[k] = comparable && was !== null && is !== null ? is - was : null;
  }

  const grammar = new Map<string, Summary['grammar'][number]>();
  for (const p of d.patterns ?? []) {
    if (!within(p.day, from, to)) continue;
    const g = grammar.get(p.pattern) ?? { pattern: p.pattern, name: p.name, correct: 0, of: 0, transferred: false };
    g.of++; g.correct += Number(p.correct); g.transferred ||= p.transfer && p.correct;
    grammar.set(p.pattern, g);
  }

  const abilities: Summary['abilities'] = [];
  const done = (d.actions ?? []).filter(a => within(a.day, from, to));
  for (const action of [...new Set(done.map(a => a.action))]) {
    const mine = done.filter(a => a.action === action), alone = mine.filter(a => a.independent);
    // Pilot threshold: on one's own in two situations, on two different days, before it is said in general.
    const general = alone.some(a => alone.some(b => a.situation !== b.situation && a.day !== b.day));
    if (general) abilities.push({ action, general, where: null, guided: false });
    else {
      const best = alone[0] ?? mine[0];
      abilities.push({ action, general, where: best.where, guided: !best.independent });
    }
  }

  const became = d.becameRetained ? new Set(d.becameRetained.filter(r => within(r.day, from, to)).map(r => r.word)).size : null;
  return {
    days: [from, to],
    coverage,
    activeDays: active.size,
    minutes: times.length ? minutesOf(times) : null,
    minutesPartial: times.length > 0 && [...active].some(day => !timed.has(day)),
    discovered: d.firstSeen ? Object.values(d.firstSeen).filter(day => day !== null && within(day, from, to)).length : null,
    retained: became !== null ? { kind: 'became', count: became } : typeof d.retainedNow === 'number' ? { kind: 'now', count: d.retainedNow } : null,
    grammar: [...grammar.values()],
    skills,
    change,
    confusions: (d.confusions ?? []).slice(0, 3),
    abilities,
    next: d.next ?? null,
  };
}
