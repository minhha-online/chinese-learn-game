// My Words: which words the player has met, how they are searched and filtered, and which stage taught them.
// Pure rules, so the checks can read them without a page (docs/word-review-plan.md, P0.1).
import type { Save } from './progress';
import { RECENT, isDue } from './review';
import type { Word } from './words';

/** One stage as My Words lists it. title is the English one of docs/stages.md. */
export interface StageRow { n: number; title: string; prefixes: string[] }

/** The stages of the table in docs/stages.md. It is written from the code when a stage is connected, so a new stage needs nothing here. */
export function stageRows(page: string): StageRow[] {
  const out: StageRow[] = [];
  for (const line of page.split('\n')) {
    const cells = line.split('|').map(c => c.trim()), n = Number(cells[1]);
    if (!Number.isInteger(n) || n < 1 || cells.length < 8) continue;
    const title = /^\[(.*)\]\(/.exec(cells[2])?.[1] ?? cells[2];
    out.push({ n, title, prefixes: cells[7] === '—' ? [] : cells[7].split(',').map(p => p.trim()) });
  }
  return out;
}

/** The chapter prefix of a step's name: 'na' of na_intro, 'rv_s54a' of rv_s54a_intro. */
export const prefixOf = (step: string): string => /^(rv_s\d+[a-z]|[a-z0-9]+)_/.exec(step)?.[1] ?? '';

/** Lower case, without tone and accent marks, apostrophes and spaces: 'Nǚ’ér' is 'nuer', 'đi' is 'di'. */
export const bare = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').replace(/[\s'’·\-.]/g, '');
const marked = (s: string): string => s.normalize('NFD').toLowerCase().replace(/[\s'’·\-.]/g, '');

/** Does the word answer the search? A search typed with tone marks must match them; one without ignores them. v stands for ü in pinyin. */
export function matches(w: Word, query: string): boolean {
  const q = query.trim();
  if (!q) return true;
  if (w.hanzi.includes(q)) return true;
  const toned = /\p{M}/u.test(q.normalize('NFD')), norm = toned ? marked : bare, want = norm(q);
  if (!want) return false;
  return [w.pinyin, w.meaning.vi, w.meaning.en].some(t => norm(t).includes(want)) || (!toned && bare(w.pinyin).includes(want.replace(/v/g, 'u')));
}

export interface Filter { query: string; starred: boolean; difficult: boolean; due: boolean; recent: boolean; hsk: number | null; stage: number | null }
export const noFilter = (): Filter => ({ query: '', starred: false, difficult: false, due: false, recent: false, hsk: null, stage: null });

/** Missed since the last right answer, or still hiding somewhere. */
export const isDifficult = (save: Save, id: string): boolean => { const r = save.words[id]; return !!r && (r.escaped || r.misses > 0 || save.practice[id]?.rating === 0); };
export { isDue } from './review';

/** Every word the player has met and that is loaded, the newest first. A word taught in several lessons is here once. */
export const collected = (save: Save, byId: ReadonlyMap<string, Word>): Word[] =>
  Object.keys(save.words).reverse().flatMap(id => byId.get(id) ?? []);

/** The collection, narrowed. inStage holds the ids of the stage that filter.stage names. */
export function filtered(words: readonly Word[], save: Save, filter: Filter, day: number, inStage: ReadonlySet<string> | null): Word[] {
  // words come newest first (collected), so the newest ten are the first ten.
  const newest = new Set(words.slice(0, RECENT).map(w => w.id));
  return words.filter(w => (!filter.recent || newest.has(w.id)) && (filter.hsk === null || w.hsk_level === filter.hsk) && (!filter.starred || save.favorites.includes(w.id)) && (!filter.difficult || isDifficult(save, w.id))
    && (!filter.due || isDue(save, w.id, day)) && (!inStage || inStage.has(w.id)) && matches(w, filter.query));
}

/** Has the player got as far as this stage? at is Save.at. Stages 1 to 7 are doors of the village, 8 is the cinema, later ones follow each other on the meadow. */
export function reached(n: number, at: Record<string, string>, stageOfStep: (step: string) => number | undefined): boolean {
  if (n === 0) return true;
  if (at.picnic) return n <= Math.max(8, stageOfStep(at.picnic) ?? 8);
  const door = ['mountain', 'cloud', 'house', 'market', 'workshop', 'day', 'egg', 'boss'][n - 1];
  return !!door && at[door] !== undefined;
}

/** Stars a word, or takes its star away. */
export function star(save: Save, id: string): void {
  save.favorites = save.favorites.includes(id) ? save.favorites.filter(x => x !== id) : [...save.favorites, id];
}
