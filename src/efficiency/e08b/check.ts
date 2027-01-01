// E08B (docs/learning-efficiency.md, E08): checks the two proposed books. It calls no reader code.

export interface Both { vi: string; en: string }
export interface Page {
  pageId: string;
  book: string;
  order: number;
  needsStage: number;
  sentenceKey: string;
  zh: string;
  py: string;
  meaning: Both;
  playback?: string;
  new?: boolean;
  words: { id: string; text: string }[];
  art: string;
  alt: Both;
}
export interface Books { books: { id: string; stage: number; title: Both }[]; pages: Page[]; /** Per stage: what its titles, pictures and descriptions must not give away. */ spoilers: Record<string, string[]> }
export interface Sources {
  words: readonly { id: string; hanzi: string }[];
  /** The game's lines by key, for pages that reuse one. */
  lines: Readonly<Record<string, { zh: string; py: string }>>;
  voices: ReadonlySet<string>;
  /** The text of each drawing by its path. */
  art: Readonly<Record<string, string>>;
}

const HAN = /\p{Script=Han}/gu;

export function check(b: Books, src: Sources): string[] {
  const out: string[] = [], byId = new Map(src.words.map(w => [w.id, w.hanzi])), listed = new Set(src.words.map(w => w.hanzi));
  if (b.books.length !== 2) out.push('needs two books');
  const ids = new Set<string>();
  for (const book of b.books) {
    const pages = b.pages.filter(p => p.book === book.id);
    if (pages.map(p => p.order).join() !== '1,2,3') out.push(`${book.id}: pages are not 1, 2, 3 in order`);
    for (const p of pages) if (p.needsStage !== book.stage) out.push(`${p.pageId}: another stage than its book`);
  }
  if (b.pages.some(p => !b.books.some(k => k.id === p.book))) out.push('a page of no book');
  for (const p of b.pages) {
    const say = (text: string): void => { out.push(`${p.pageId}: ${text}`); };
    if (ids.has(p.pageId)) say('id is used twice');
    ids.add(p.pageId);
    const line = src.lines[p.sentenceKey];
    if (p.new ? !!line || !!p.playback : !line || line.zh !== p.zh || line.py !== p.py) say('a new line or a recorded one, but not as labelled');
    if (p.playback && (p.playback !== p.sentenceKey || !src.voices.has(p.playback))) say('no such recording');
    for (const w of p.words) if (byId.get(w.id) !== w.text) say(`${w.id} is not ${w.text}`);
    if (p.words.map(w => w.text).join('') !== (p.zh.match(HAN) ?? []).join('')) say('words do not spell the line');
    // Two words side by side that are also one word make a tap ambiguous.
    for (let i = 1; i < p.words.length; i++) if (listed.has(p.words[i - 1].text + p.words[i].text)) say(`${p.words[i - 1].text}${p.words[i].text} is also one word`);
    if (!p.meaning.vi || !p.meaning.en || !p.alt.vi || !p.alt.en) say('a language is missing');
    const art = src.art[p.art];
    if (!art) say('no such drawing');
    else if (/<text|<tspan/.test(art)) say('the drawing has writing in it');
    const book = b.books.find(k => k.id === p.book);
    const shown = [book?.title.vi, book?.title.en, p.alt.vi, p.alt.en, p.art].join(' ').toLowerCase();
    for (const s of b.spoilers[String(p.needsStage)] ?? []) if (shown.includes(s.toLowerCase())) say(`gives away "${s}"`);
  }
  return out;
}
