// The last 30 days of first answers, kept in the save (the person's choice, 2027-01-01): what the weekly report and the
// mistake finder read, since a save otherwise holds only sums. One short line of one flag for each answer: which word,
// which skill, right or not, helped or not, the day, and for a choice among words what was chosen. No text or strokes.
// Losing it loses no progress. It goes where the save goes: into an account too.
import type { Save } from '../../../game/progress';
import type { LearningEvent } from '../../../storage/types';
import { isAttempt, type Attempt } from '../../../learning/events';

/** false: nothing more is kept, and what is there is no longer read. */
export const KEEP_RECENT = true;
export const RECENT_FLAG = 'recent';
/** Days kept, today included. */
export const DAYS = 30;
/** Lines kept at most, so the save stays small for a player who answers a great deal. */
export const MOST = 600;

/** One kept answer, with the names src/learning/events.ts gives its events. */
export type Kept = Pick<Attempt, 'eventId' | 'question' | 'type' | 'word' | 'skill' | 'ok' | 'assisted' | 'day' | 'at' | 'selected' | 'offered' | 'context'>;

const SKILL = { listen: 'l', read: 'r', write: 'w' } as const;
const short = (id: string): string => id.slice(3);
const LINE = /^([0-9a-z]{1,12}),(\d_\d{4}),([lrw]),([0-3]),([0-9a-z]+)(?:,(\d_\d{4}),(\d_\d{4}(?:\+\d_\d{4})+),([A-Za-z0-9._-]+))?$/;

interface Book { from: number | null; lines: { line: string; day: number }[] }
function parse(save: Pick<Save, 'at'>): Book {
  const [head = '', ...rest] = (save.at[RECENT_FLAG] ?? '').split(';');
  return { from: /^F[0-9a-z]+$/.test(head) ? parseInt(head.slice(1), 36) : null, lines: rest.flatMap(line => { const m = LINE.exec(line); return m ? [{ line, day: parseInt(m[5]!, 36) }] : []; }) };
}

/** Keeps a first answer, and drops what is older than 30 days. true: the save changed and should be written. */
export function noteRecent(save: Pick<Save, 'at'>, event: LearningEvent, on = KEEP_RECENT): boolean {
  if (!on || !isAttempt(event) || event.type !== 'first' || !event.skill || typeof event.ok !== 'boolean') return false;
  const choice = event.selected && event.offered && event.context && /^[A-Za-z0-9._-]+$/.test(event.context) ? `,${short(event.selected)},${event.offered.map(short).join('+')},${event.context}` : '';
  // Words asked together share their question's mark, so a sentence with two slots wrong can be told.
  const line = `${event.question.replace(/[^0-9a-z]/g, '').slice(-8) || '0'},${short(event.word)},${SKILL[event.skill]},${(event.ok ? 1 : 0) + (event.assisted ? 2 : 0)},${event.day.toString(36)}${choice}`;
  if (!LINE.test(line)) return false;
  const book = parse(save), newest = Math.max(event.day, ...book.lines.map(l => l.day)), oldest = newest - DAYS + 1;
  let lines = [...book.lines, { line, day: event.day }].filter(l => l.day >= oldest), from = Math.max(book.from ?? event.day, oldest);
  if (lines.length > MOST) { lines = lines.slice(-MOST); from = Math.max(from, lines[0]!.day + 1); }
  save.at[RECENT_FLAG] = [`F${from.toString(36)}`, ...lines.map(l => l.line)].join(';');
  return true;
}

/** What is kept of the last 30 days, oldest first, and the first day it covers (null: nothing was ever kept). */
export function readRecent(save: Pick<Save, 'at'>, today: number, on = KEEP_RECENT): { from: number | null; events: Kept[] } {
  const book = on ? parse(save) : { from: null, lines: [] }, oldest = today - DAYS + 1;
  const events = book.lines.flatMap(({ line, day }, i): Kept[] => {
    if (day < oldest || day > today) return [];
    const [, question, word, skill, flags, , selected, offered, context] = LINE.exec(line)!;
    const id = (s: string): string => `hsk${s}`;
    return [{
      eventId: `r${i}`, question: question!, type: 'first', word: id(word!), skill: skill === 'l' ? 'listen' : skill === 'r' ? 'read' : 'write',
      ok: Number(flags) % 2 === 1, assisted: Number(flags) >= 2, day, at: i,
      ...selected ? { selected: id(selected), offered: offered!.split('+').map(id), context: context! } : {},
    }];
  });
  return { from: book.from === null ? null : Math.max(book.from, oldest), events };
}
