// What a learner has shown, skill by skill (docs/upgrades/learning.md, U02). Counts only: no percentage is made of them,
// and nothing here changes what counts as learned or retained (src/game/progress.ts).
import type { Attempt } from '../../learning/events';
import { apply, keyOf, type Summaries } from '../../learning/mastery';
import type { Goal } from '../../storage/types';
import type { Dimension, Outcome } from './exercise';

export type Chip = Dimension | 'write';
export interface Use { tries: number; unaided: number; lastIndependent: number | null }
/** The learner record's own sums (listen, read, write), and use apart by word until that record knows it. */
export interface Evidence { sums: Summaries; use: Record<string, Use> }
export const noEvidence = (): Evidence => ({ sums: {}, use: {} });

/** An outcome as the learner record takes a first try, or null: ungraded answers and use have no place in it yet. */
export function toAttempt(x: Outcome, ids: { event: string; question: string; at: number }): Attempt | null {
  if (!x.scored || x.dimension === 'use') return null;
  return {
    eventId: ids.event, question: ids.question, type: 'first', word: x.word, skill: x.dimension, kind: null, ok: x.correct!, day: x.day, at: ids.at,
    source: 'practice', content: 'recall-draft', ...x.response === 'recall' ? { memory: true } : {}, ...x.independent ? {} : { assisted: true },
  };
}

/** The evidence with one outcome added. Only the outcome's own skill changes. */
export function tally(evidence: Evidence, x: Outcome, ids: { event: string; question: string; at: number }): Evidence {
  const next: Evidence = structuredClone(evidence);
  if (x.dimension !== 'use') { const a = toAttempt(x, ids); if (a) apply(next.sums, a); return next; }
  if (!x.scored) return next;
  const u = next.use[x.word] ??= { tries: 0, unaided: 0, lastIndependent: null };
  u.tries++;
  if (x.correct && x.independent) { u.unaided++; u.lastIndependent = Math.max(u.lastIndependent ?? x.day, x.day); }
  return next;
}

export interface Shown { skill: Chip; tries: number; unaided: number; lastIndependent: number | null }
const ORDER: Record<Goal, readonly Chip[]> = { everyday: ['listen', 'use', 'read', 'write'], travel: ['listen', 'use', 'read', 'write'], exam: ['read', 'listen', 'write', 'use'], writing: ['write', 'read', 'listen', 'use'] };

/** One chip for each skill of a word; tries 0 means not assessed. A goal only changes the order. */
export function chips(evidence: Evidence, word: string, goal: Goal | null): Shown[] {
  return (goal ? ORDER[goal] : ['listen', 'read', 'write', 'use'] as const).map(skill => {
    if (skill === 'use') { const u = evidence.use[word]; return { skill, tries: u?.tries ?? 0, unaided: u?.unaided ?? 0, lastIndependent: u?.lastIndependent ?? null }; }
    const s = evidence.sums[keyOf(word, skill)];
    return { skill, tries: s?.attempts ?? 0, unaided: s?.unaided ?? 0, lastIndependent: s?.lastIndependent ?? null };
  });
}

const NAMES: Record<Chip, { vi: string; en: string }> = { listen: { vi: 'Nghe', en: 'Hearing' }, read: { vi: 'Đọc', en: 'Reading' }, write: { vi: 'Viết', en: 'Writing' }, use: { vi: 'Dùng', en: 'Use' } };
/** "Hearing: 9 of 10 on your own, last time 2 days ago", or "not assessed". */
export function chipText(c: Shown, today: number, locale: 'vi' | 'en'): string {
  const vi = locale === 'vi', name = NAMES[c.skill][locale];
  if (!c.tries) return `${name}: ${vi ? 'chưa đánh giá' : 'not assessed'}`;
  const ago = c.lastIndependent === null ? null : today - c.lastIndependent;
  const when = ago === null ? '' : ago <= 0 ? (vi ? ', gần nhất: hôm nay' : ', last time today') : vi ? `, gần nhất: ${ago} ngày trước` : `, last time ${ago} day${ago === 1 ? '' : 's'} ago`;
  return `${name}: ${vi ? `tự làm được ${c.unaided}/${c.tries} lần` : `${c.unaided} of ${c.tries} on your own`}${when}`;
}
