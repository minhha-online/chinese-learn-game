// E05B (docs/learning-efficiency.md, E05): checks the authored sentences. It calls no picker.

export const GAP = '＿';

export interface Context {
  id: string;
  wordId: string;
  scene: string;
  pattern: string;
  /** The sentence as words, one of them the gap. */
  words: string[];
  /** The sentence with its gap, and its pinyin with the same gap. */
  prompt: string;
  pinyin: string;
  /** What the sentence means and why the answer fits. Shown after answering. */
  meaning: { vi: string; en: string };
  why: { vi: string; en: string };
  accepted: string[];
  wrong: string[];
  requires: string[];
  needs: { sound: boolean; writing: boolean };
}
export interface Word { id: string; hanzi: string; pinyin: string; hsk_level: number }

const HAN = /[^\p{Script=Han}＿]/gu;

/** Two sentences that differ in a single word: a changed noun, not a new situation. */
export function nearDuplicate(a: Context, b: Context): boolean {
  return a.words.length === b.words.length && a.words.filter((w, i) => w !== b.words[i]).length <= 1;
}

/** Everything wrong, one line each. */
export function check(contexts: readonly Context[], words: readonly Word[]): string[] {
  const out: string[] = [], byId = new Map(words.map(w => [w.id, w]));
  const ids = new Set<string>();
  const targets = [...new Set(contexts.map(c => c.wordId))];
  if (targets.length < 4) out.push('fewer than 4 words');
  for (const t of targets) {
    const mine = contexts.filter(c => c.wordId === t);
    if (mine.length < 3) out.push(`${t}: fewer than 3 contexts`);
    if (new Set(mine.map(c => c.scene)).size !== mine.length) out.push(`${t}: a scene comes twice`);
    if (new Set(mine.map(c => c.pattern)).size !== mine.length) out.push(`${t}: a pattern comes twice`);
  }
  for (const [i, c] of contexts.entries()) {
    const say = (text: string): void => { out.push(`${c.id}: ${text}`); };
    if (ids.has(c.id)) say('id is used twice');
    ids.add(c.id);
    const word = byId.get(c.wordId);
    if (!word) { say('no such word'); continue; }
    if (contexts.slice(0, i).some(d => nearDuplicate(c, d))) say('a near-duplicate of an earlier sentence');
    if (c.words.filter(w => w === GAP).length !== 1) say('needs exactly one gap');
    if (c.words.join('') !== c.prompt.replace(HAN, '')) say('words do not spell the prompt');
    if (c.prompt.includes(word.hanzi)) say('the prompt shows the answer');
    if (!c.pinyin.includes(GAP) || c.pinyin.toLowerCase().split(/[^\p{L}]+/u).includes(word.pinyin.toLowerCase())) say('the pinyin shows the answer');
    if (!c.meaning.vi || !c.meaning.en || !c.why.vi || !c.why.en) say('a language is missing');
    if (!c.accepted.includes(word.hanzi)) say('the word is not an accepted answer');
    if (c.wrong.length < 3 || new Set(c.wrong).size !== c.wrong.length) say('needs 3 different wrong answers');
    for (const w of c.wrong) {
      if (c.accepted.includes(w)) say(`${w} is both right and wrong`);
      const met = words.filter(x => x.hanzi === w);
      if (!met.length) say(`${w} is not in the word lists`);
      else if (Math.min(...met.map(x => x.hsk_level)) > word.hsk_level) say(`${w} is from a later level`);
    }
    for (const w of c.words) {
      if (w === GAP) continue;
      if (!c.requires.some(id => byId.get(id)?.hanzi === w)) say(`${w} is not named in requires`);
    }
    for (const id of c.requires) {
      const r = byId.get(id);
      if (!r) say(`requires ${id}, which is no word`);
    }
  }
  return out;
}
