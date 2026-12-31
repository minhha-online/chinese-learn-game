// What the player knows, saved by word id. A new or longer word list never moves anyone's progress.
import { KINDS, type KindId, type Skill } from './kinds';

export type Lang = 'vi' | 'en';

/** One word's progress. */
export interface WordRecord {
  met: boolean;
  /** Right answers by ear, by eye, and by writing it. */
  heard: number;
  read: number;
  used: number;
  /** Times it was right on a later day than the last one. */
  remembered: number;
  /** The kinds of test passed at the first try. */
  kinds: KindId[];
  /** Right answers in a row. */
  streak: number;
  /** Misses since the last right answer, and the kind missed last. */
  misses: number;
  missed_in: KindId | null;
  /** Missed, and now hiding somewhere until it is caught. */
  escaped: boolean;
  /** The day it was last tested; the day it should come back; how many comebacks it has had. */
  last: number;
  due: number | null;
  step: number;
  /** Days on which it was right in a test from memory, with no help, since the last miss; and the last such day. None until the first. */
  recalled?: number;
  recalledDay?: number;
}

/** What the player said of a flashcard: 0 again, 1 hard, 2 good, 3 easy. Their own word, never a test result: it only orders practice. */
export interface Practice { rating: 0 | 1 | 2 | 3; day: number; /** When to practice it again, and how many comebacks that is; none on a save from before these. */ due?: number; step?: number }

export interface GateResult { day: number; asked: number; right: number }

export interface Save {
  v: 1;
  lang: Lang;
  words: Record<string, WordRecord>;
  /** Where each stage was left, by stage name. */
  at: Record<string, string>;
  /** The last day played. */
  day: number | null;
  gates: GateResult[];
  /** The newest first tries of each skill, '1' right and '0' missed (src/game/skill.ts). A save from before this has none: unknown, not weak. */
  skills: Record<Skill, string>;
  /** Ids of the words the player starred in My Words. A save from before this has none. */
  favorites: string[];
  /** The last flashcard rating of each word, by id. */
  practice: Record<string, Practice>;
}

/** The numbers these rules use, from data/config.json. */
export interface Rules { reviewDays: readonly number[]; helpEvery: number; learnKinds: number }

export const newSave = (): Save => ({ v: 1, lang: 'vi', words: {}, at: {}, day: null, gates: [], skills: { listen: '', read: '', write: '' }, favorites: [], practice: {} });
const newRecord = (): WordRecord => ({ met: false, heard: 0, read: 0, used: 0, remembered: 0, kinds: [], streak: 0, misses: 0, missed_in: null, escaped: false, last: -1, due: null, step: 0 });

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const count = (v: unknown): number => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;

/** Reads a stored save. Anything broken is dropped alone, so one bad entry never loses the rest. */
export function readSave(text: string | null): Save {
  const save = newSave();
  let raw: unknown;
  try { raw = JSON.parse(text ?? ''); } catch { return save; }
  if (!isObject(raw)) return save;
  if (raw.lang === 'en') save.lang = 'en';
  if (typeof raw.day === 'number' && Number.isFinite(raw.day)) save.day = raw.day;
  if (isObject(raw.at)) for (const [k, v] of Object.entries(raw.at)) if (typeof v === 'string') save.at[k] = v;
  if (Array.isArray(raw.gates)) for (const g of raw.gates) if (isObject(g)) save.gates.push({ day: count(g.day), asked: count(g.asked), right: count(g.right) });
  if (isObject(raw.skills)) for (const k of ['listen', 'read', 'write'] as const) { const v = raw.skills[k]; if (typeof v === 'string' && /^[01]*$/.test(v)) save.skills[k] = v; }
  if (Array.isArray(raw.favorites)) save.favorites = [...new Set(raw.favorites.filter((x): x is string => typeof x === 'string' && /^hsk\d_\d{4}$/.test(x)))];
  if (isObject(raw.practice)) for (const [id, p] of Object.entries(raw.practice)) if (/^hsk\d_\d{4}$/.test(id) && isObject(p) && (p.rating === 0 || p.rating === 1 || p.rating === 2 || p.rating === 3) && typeof p.day === 'number') save.practice[id] = { rating: p.rating, day: p.day, ...typeof p.due === 'number' ? { due: p.due, step: count(p.step) } : {} };
  if (isObject(raw.words)) for (const [id, w] of Object.entries(raw.words)) {
    if (!isObject(w) || !/^hsk\d_\d{4}$/.test(id)) continue;
    save.words[id] = {
      met: true, heard: count(w.heard), read: count(w.read), used: count(w.used), remembered: count(w.remembered),
      kinds: Array.isArray(w.kinds) ? [...new Set(w.kinds.filter((x): x is KindId => typeof x === 'string' && x in KINDS))] : [],
      streak: count(w.streak), misses: count(w.misses), missed_in: typeof w.missed_in === 'string' && w.missed_in in KINDS ? w.missed_in as KindId : null,
      escaped: w.escaped === true, last: typeof w.last === 'number' ? w.last : -1, due: typeof w.due === 'number' ? w.due : null, step: count(w.step),
      ...typeof w.recalledDay === 'number' ? { recalled: count(w.recalled), recalledDay: w.recalledDay } : {},
    };
  }
  return save;
}

/** Takes over a save written by another tab, keeping this tab's language. An emptied or broken store changes nothing. */
export function adopt(save: Save, text: string | null): void {
  let raw: unknown;
  try { raw = JSON.parse(text ?? ''); } catch { return; }
  if (isObject(raw)) Object.assign(save, readSave(text), { lang: save.lang });
}

/** A calendar day as a whole number, in the player's own time zone. */
export const dayOf = (d: Date): number => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

/** The word's record, made when the player first meets it. */
export function meet(save: Save, id: string): WordRecord {
  const r = save.words[id] ??= newRecord();
  r.met = true;
  return r;
}

/** Learned: passed in enough different kinds of test, at least one of them from memory. */
export const learned = (r: WordRecord | undefined, rules: Rules): boolean => !!r && r.kinds.length >= rules.learnKinds && r.kinds.some(id => KINDS[id].memory);

/** Right at the first try. kind is null for a teaching scene, which is no test: it counts as heard, not as passed. */
export function right(save: Save, id: string, kind: KindId | null, day: number, rules: Rules): void {
  const r = meet(save, id), before = learned(r, rules), later = r.last >= 0 && day > r.last;
  const skill = kind ? KINDS[kind].skill : 'listen';
  r[skill === 'listen' ? 'heard' : skill === 'read' ? 'read' : 'used']++;
  if (kind && !r.kinds.includes(kind)) r.kinds.push(kind);
  if (later) r.remembered++;
  if (kind && KINDS[kind].memory && r.recalledDay !== day) { r.recalled = (r.recalled ?? 0) + 1; r.recalledDay = day; }
  r.streak++; r.misses = 0; r.missed_in = null; r.escaped = false; r.last = day;
  if (!learned(r, rules)) { if (r.due !== null && day >= r.due) r.due = day + rules.reviewDays[0]; return; }
  const last = rules.reviewDays.length - 1;
  if (!before || r.due === null) { r.step = 0; r.due = day + rules.reviewDays[0]; }
  else if (day >= r.due) { r.step = Math.min(r.step + 1, last); r.due = day + rules.reviewDays[r.step]; }
}

/** Missed: the word escapes, and its comebacks start again from tomorrow. */
export function miss(save: Save, id: string, kind: KindId | null, day: number, rules: Rules): void {
  const r = meet(save, id);
  r.misses++; r.streak = 0; r.last = day;
  delete r.recalled; delete r.recalledDay;
  if (kind) { r.missed_in = kind; r.escaped = true; }
  if (r.due !== null) { r.step = 0; r.due = day + rules.reviewDays[0]; }
}

/** A word met today comes back tomorrow, however it went: also when it was only guessed at. */
export function comeBack(save: Save, id: string, day: number, rules: Rules): void {
  const r = meet(save, id);
  if (r.last < 0) r.last = day;
  r.due ??= day + rules.reviewDays[0];
}

/** Retained: learned, and recalled from memory on enough different days. Flashcards never count. */
export const retained = (r: WordRecord | undefined, rules: Rules, days: number): boolean => learned(r, rules) && (r!.recalled ?? 0) >= days;

/** Has the word been in a test or a teaching scene, and not only seen in passing? */
export const taught = (r: WordRecord): boolean => r.last >= 0;

/** How much help has gone for a word: 0 none, 1 no translation, 2 no pinyin either, 3 no choices either. */
export const helpGone = (r: WordRecord | undefined, rules: Rules): number => Math.min(3, Math.floor((r?.streak ?? 0) / rules.helpEvery));
