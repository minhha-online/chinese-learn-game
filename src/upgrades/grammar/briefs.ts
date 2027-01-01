// The ten pattern briefs (briefs.json), and the check a mapping to published data has to pass (docs/upgrades/learning.md, U03).
import type { Both } from './evaluate';
import DATA from './briefs.json';

export const VERSION = 1;
export interface Brief {
  pattern: string; topic: string; name: string; action: string; words: string[]; introduced: string[]; tested: string[];
  prerequisite: string; roles: Record<string, string>; responses: string[]; paraphrases: string[];
  mistake: Both; explain: Both; fallback: Both; second: Both; review: 'awaiting' | 'reviewed';
}
export const briefs: readonly Brief[] = DATA.briefs as unknown as Brief[];
export interface Rejection { brief: string; why: 'unsupported_version' | 'missing_relation' | 'incomplete_text'; field: string }

/** What cannot be used: an unknown version, a relation to a word or pattern that is not there, or text missing a language. known: word IDs. */
export function rejections(data: { version: unknown; briefs: readonly Partial<Brief>[] }, known: ReadonlySet<string>): Rejection[] {
  if (data.version !== VERSION) return [{ brief: '*', why: 'unsupported_version', field: 'version' }];
  return data.briefs.flatMap((b, i) => {
    const id = b.pattern || `#${i}`, out: Rejection[] = [], bad = (why: Rejection['why'], field: string): void => { out.push({ brief: id, why, field }); };
    if (!b.pattern) bad('missing_relation', 'pattern');
    if (!b.topic) bad('missing_relation', 'topic');
    if (!b.words?.length) bad('missing_relation', 'words');
    for (const w of b.words ?? []) if (!known.has(w)) bad('missing_relation', `words:${w}`);
    for (const field of ['mistake', 'explain', 'fallback', 'second'] as const) if (!b[field]?.vi?.trim() || !b[field]?.en?.trim()) bad('incomplete_text', field);
    for (const field of ['name', 'action', 'prerequisite'] as const) if (!b[field]?.trim()) bad('incomplete_text', field);
    if (!b.responses?.length) bad('incomplete_text', 'responses');
    return out;
  });
}
