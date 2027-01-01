// E03B (docs/learning-efficiency.md, E03): checks the Hán Việt examples against the word lists and the game's readings.
// Pure: it is given both, and calls no exercise code.

export interface Example {
  id: string;
  wordId: string;
  hanzi: string;
  pinyin: string;
  hanViet: string;
  meaning: { vi: string; en: string };
  relation: 'same' | 'near' | 'misleading';
  note: { vi: string; en: string };
  source: string;
  /** For a Vietnamese reader to look at. */
  flag?: string;
  choices: { match: { id: string; text: string; right?: boolean }[]; meaning: { id: string; text: string; right?: boolean }[] };
}
export interface Word { id: string; hanzi: string; pinyin: string; meaning: { vi: string; en: string } }

/** Vietnamese letters, with their marks, and spaces. */
const VIETNAMESE = /^[aàảãáạăằẳẵắặâầẩẫấậbcdđeèẻẽéẹêềểễếệghiìỉĩíịklmnoòỏõóọôồổỗốộơờởỡớợpqrstuùủũúụưừửữứựvxyỳỷỹýỵ ]+$/;
const plain = (s: string): string => s.normalize('NFC').trim().toLowerCase();

/** Everything wrong with these examples, one line each. readings: the game's Hán Việt by characters. */
export function check(examples: readonly Example[], words: readonly Word[], readings: Readonly<Record<string, string>>): string[] {
  const out: string[] = [], ids = new Set<string>();
  if (examples.length < 12) out.push('fewer than 12 examples');
  if (examples.filter(e => e.relation === 'misleading').length < 2) out.push('fewer than 2 misleading cases');
  for (const e of examples) {
    const say = (text: string): void => { out.push(`${e.id}: ${text}`); };
    if (ids.has(e.id)) say('id is used twice');
    ids.add(e.id);
    const word = words.find(w => w.id === e.wordId);
    if (!word) { say('no such word'); continue; }
    if (word.hanzi !== e.hanzi || word.pinyin !== e.pinyin) say(`the lists have ${word.hanzi} ${word.pinyin}`);
    if (words.some(w => w.hanzi === e.hanzi && w.pinyin !== e.pinyin)) say('the characters are read two ways');
    if (readings[e.hanzi] !== e.hanViet) say(`the game reads it "${readings[e.hanzi]}"`);
    if (e.hanViet !== e.hanViet.normalize('NFC') || !VIETNAMESE.test(e.hanViet)) say('Hán Việt is not plain Vietnamese letters');
    if (e.hanViet.split(' ').length !== [...e.hanzi].length) say('not one syllable for each character');
    if (e.meaning.vi !== word.meaning.vi || e.meaning.en !== word.meaning.en) say('the meaning differs from the word list');
    if (!e.note.vi || !e.note.en) say('needs a note in both languages');
    if (!e.source) say('no source');
    // Everyday meanings that count as the word's own.
    const own = new Set(word.meaning.vi.split(/[;,]/).map(plain));
    if (e.relation === 'same' && !own.has(plain(e.hanViet))) say('called the same, but the meaning does not have the reading');
    if (e.relation === 'misleading' && own.has(plain(e.hanViet))) say('called misleading, but the meaning has the reading');
    for (const [name, list] of Object.entries(e.choices)) {
      if (list.length < 3) say(`${name}: fewer than 3 options`);
      if (new Set(list.map(c => plain(c.text))).size !== list.length) say(`${name}: an option is there twice`);
      if (new Set(list.map(c => c.id)).size !== list.length) say(`${name}: an option id is there twice`);
      const right = list.filter(c => c.right);
      if (right.length !== 1) say(`${name}: ${right.length} right answers`);
      for (const c of list) if (c.text !== c.text.normalize('NFC')) say(`${name}: "${c.text}" is not in composed form`);
    }
    for (const c of e.choices.match) if (c.right !== undefined && c.right && c.text !== e.hanViet) say('the right reading is not the reading');
    for (const c of e.choices.meaning) {
      if (c.right && !own.has(plain(c.text))) say('the right meaning is not one of the word’s');
      if (!c.right && own.has(plain(c.text))) say(`"${c.text}" is also a meaning of the word`);
    }
  }
  return out;
}
