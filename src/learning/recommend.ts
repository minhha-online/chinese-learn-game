// Which optional activities to offer today, and why (docs/accounts-and-personal-paths.md, L3). Pure: the same player, day
// and history give the same route, on any device and with no network. The weights are first guesses for the pilot to tune.
import type { Skill } from '../game/kinds';
import type { SkillRules } from '../game/skill';
import { CATALOGUE, CATALOGUE_VERSION, CHECK, missionOf, type Mission, type MissionId, type Player } from '../missions/catalogue';
import type { Goal } from '../storage/types';
import { keyOf, supportOf, type Summaries } from './mastery';

export const ALGORITHM = '1';
export const POINTS = { due: 40, weak: 30, goal: 15, probe: 10, variety: 5, repeat: -50 } as const;
/** Short activities in one route, the story's step aside. */
export const MOST = 3;
/** Words of the Morning Gate that take about a minute. */
const GATE_WORDS_A_MINUTE = 3;

/** What is known of one met word. due: the day its review falls, if it has one. practised: it was answered today. */
export interface WordState { id: string; due: number | null; practised: boolean }

export interface Input {
  player: Player;
  /** Met words by their characters. */
  words: Record<string, WordState>;
  summaries: Summaries;
  goal: Goal | null;
  minutes: number;
  day: number;
  /** Activities finished today, and words the Morning Gate asked today. */
  done: readonly string[];
  gateWords: number;
  /** How far the short check is (src/missions/catalogue.ts, CHECK). */
  checked: number;
  rules: SkillRules;
  catalogue?: readonly Mission[];
}

export type Why = 'due' | 'weak' | 'goal' | 'probe' | 'variety';
/** code: the strongest ground for the choice. word, skill: what it is about. knows: the skill that is already there. */
export interface Reason { code: Why; word?: string; skill?: Skill; knows?: Skill }
export type ItemStatus = 'todo' | 'started' | 'done' | 'skipped';
export interface Item { mission: MissionId; variant: string; word?: string; reason: Reason; minutes: number; status: ItemStatus }
/** Kept with the save, so that a day's route is the same after a reload and on another device. */
export interface Route { v: 1; day: number; algorithm: string; catalogue: string; basis: string; items: Item[] }

interface Target { word: string; skill: Skill; due: boolean; weak: boolean; unknown: boolean; overdue: number; knows?: Skill }

/** What one activity would train for this player, word by word. covered: already taken up by an earlier choice. */
function targets(m: Mission, i: Input, covered: ReadonlySet<string>): Target[] {
  return m.words.flatMap(word => {
    const w = i.words[word];
    if (!w) return [];
    return m.skills.filter(skill => !covered.has(keyOf(word, skill))).map(skill => {
      const support = supportOf(i.summaries, w.id, skill, i.rules);
      // Not asked again right after it was asked.
      const due = !w.practised && w.due !== null && w.due <= i.day;
      const knows = (['listen', 'read'] as const).find(s => s !== skill && ['usual', 'less'].includes(supportOf(i.summaries, w.id, s, i.rules)));
      return { word, skill, due, weak: support === 'more', unknown: support === 'unknown', overdue: due ? i.day - w.due! : 0, ...knows ? { knows } : {} };
    });
  });
}

interface Scored { m: Mission; score: number; overdue: number; reason: Reason; target?: Target }

function score(m: Mission, i: Input, covered: ReadonlySet<string>, previous: string | undefined): Scored {
  const all = targets(m, i, covered);
  // The word it asks about: a weak and due one first, then the longest overdue.
  const target = [...all].sort((a, b) => Number(b.weak) - Number(a.weak) || Number(b.due) - Number(a.due) || b.overdue - a.overdue || Number(b.unknown) - Number(a.unknown) || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0))[0];
  const due = all.filter(t => t.due), weak = all.filter(t => t.weak), probe = all.some(t => t.unknown);
  const goal = !!i.goal && m.topics.includes(i.goal), variety = !!previous && previous !== m.id;
  const points = (due.length ? POINTS.due : 0) + (weak.length ? POINTS.weak : 0) + (goal ? POINTS.goal : 0) + (probe ? POINTS.probe : 0) + (variety ? POINTS.variety : 0) + (i.done.includes(m.id) ? POINTS.repeat : 0);
  const code: Why = due.length ? 'due' : weak.length ? 'weak' : goal ? 'goal' : probe ? 'probe' : 'variety';
  const about = due.length ? due.sort((a, b) => b.overdue - a.overdue)[0] : weak[0] ?? target;
  const reason: Reason = { code, ...about && (code === 'due' || code === 'weak' || code === 'probe') ? { word: about.word, skill: about.skill, ...code === 'weak' && about.knows ? { knows: about.knows } : {} } : {} };
  return { m, score: points, overdue: Math.max(0, ...due.map(t => t.overdue)), reason, ...target ? { target: about ?? target } : {} };
}

/** A tracing round first until the writing is there. */
function variantOf(m: Mission, word: string | undefined, i: Input): string {
  if (m.id !== 'village.water.write') return m.variants[0];
  const support = word && i.words[word] ? supportOf(i.summaries, i.words[word].id, 'write', i.rules) : 'unknown';
  return support === 'more' || support === 'unknown' ? 'trace' : 'blank';
}

/** Has the player shown anything yet? Without it no activity is more right than another. */
export const hasHistory = (i: Pick<Input, 'summaries' | 'words'>): boolean => Object.values(i.words).some(w => (['listen', 'read', 'write'] as const).some(s => i.summaries[keyOf(w.id, s)]));
/** A player with no history is offered the short check or the story, not a weakness. */
export const offerCheck = (i: Input): boolean => !hasHistory(i) && i.checked < CHECK.length;

/** The day's route. What was begun or finished stays as it is; what is still to come is chosen again only on a new day,
 *  after a change of goal or minutes, or when something was finished. */
export function recommend(i: Input, previous?: Route | null): Route {
  const list = (i.catalogue ?? CATALOGUE).filter(m => m.tag !== 'story' && m.eligible(i.player) && m.after.every(a => i.done.includes(a)));
  const open = (item: Item): boolean => list.some(m => m.id === missionOf(item.mission)?.id);
  const same = previous && previous.v === 1 && previous.day === i.day ? previous : null;
  const basis = [i.goal ?? '', i.minutes, [...i.done].sort().join('+'), i.gateWords, list.map(m => m.id).join('+')].join('|');
  // The same day and nothing new: not rolled again.
  if (same && same.basis === basis && same.algorithm === ALGORITHM && same.catalogue === CATALOGUE_VERSION) return same;

  const kept = (same?.items ?? []).flatMap(item => {
    if (item.status === 'done' || item.status === 'skipped') return [item];
    // Begun and not finished: it keeps its word and variant, if it can still be played.
    const now = missionOf(item.mission);
    return item.status === 'started' && now && open(item) ? [{ ...item, mission: now.id }] : [];
  });
  const items: Item[] = [...kept];
  let left = i.minutes - Math.ceil(i.gateWords / GATE_WORDS_A_MINUTE) - kept.filter(x => x.status !== 'skipped').reduce((n, x) => n + x.minutes, 0);
  const covered = new Set<string>(), chosen = new Set<string>(kept.map(x => x.mission));
  for (const x of kept) for (const s of missionOf(x.mission)?.skills ?? []) if (x.word) covered.add(keyOf(x.word, s));
  let last = kept.at(-1)?.mission ?? i.done.at(-1), waiting = items.filter(x => x.status === 'todo' || x.status === 'started').length;

  while (waiting < MOST) {
    const best = list.filter(m => !chosen.has(m.id) && m.minutes <= left)
      .map(m => score(m, i, covered, last))
      .filter(s => s.score > POINTS.repeat / 2)
      .sort((a, b) => b.score - a.score || b.overdue - a.overdue || (a.m.id < b.m.id ? -1 : 1))[0];
    if (!best) break;
    const word = best.target?.word;
    items.push({ mission: best.m.id, variant: variantOf(best.m, word, i), ...word ? { word } : {}, reason: best.reason, minutes: best.m.minutes, status: 'todo' });
    chosen.add(best.m.id); left -= best.m.minutes; last = best.m.id; waiting++;
    for (const t of targets(best.m, i, covered)) if (t.word === word) covered.add(keyOf(t.word, t.skill));
  }
  return { v: 1, day: i.day, algorithm: ALGORITHM, catalogue: CATALOGUE_VERSION, basis, items };
}

/** A route that came from a disk or a server; null when it cannot be used. */
export function readRoute(raw: unknown): Route | null {
  const r = typeof raw === 'string' ? (() => { try { return JSON.parse(raw) as unknown; } catch { return null; } })() : raw;
  if (typeof r !== 'object' || r === null) return null;
  const v = r as Route;
  return v.v === 1 && typeof v.day === 'number' && typeof v.basis === 'string' && Array.isArray(v.items) && v.items.every(x => x && typeof x.mission === 'string' && typeof x.minutes === 'number' && typeof x.status === 'string' && x.reason) ? v : null;
}

export const marked = (route: Route, mission: string, status: ItemStatus): Route => ({ ...route, items: route.items.map(x => x.mission === mission ? { ...x, status } : x) });
/** What is offered first, and what stands beside it. */
export const next = (route: Route): Item[] => [...route.items.filter(x => x.status === 'started'), ...route.items.filter(x => x.status === 'todo')];
