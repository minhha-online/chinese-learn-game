// E06B (docs/learning-efficiency.md, E06): the matrix of what each mode may show, and the rules it must keep. It is written
// from the brief and calls no help code.

export interface Row {
  caseId: string;
  seed: number;
  locale: 'vi' | 'en';
  input: {
    mode: 'auto' | 'pinyin' | 'chinese';
    baseHelp: { pinyin: boolean; meaning: boolean };
    lineType: string;
    testRestrictions: { noPinyin?: boolean; noMeaning?: boolean };
    revealed: boolean;
    locale: 'vi' | 'en';
  };
  actions: string[];
  expected: { showPinyin: boolean; showMeaning: boolean; canReveal: boolean; assisted: boolean };
  /** Why this row is here. */
  covers: string;
}

export const SITUATIONS = ['familiar', 'new word', 'reading question', 'sound lost', 'revealed', 'long text', 'language change', 'identity switch', 'way out'] as const;

/** Everything wrong with the matrix, one line each. */
export function check(rows: readonly Row[]): string[] {
  const out: string[] = [], ids = new Set<string>();
  for (const s of SITUATIONS) {
    for (const mode of ['auto', 'pinyin', 'chinese']) for (const locale of ['vi', 'en']) {
      if (!rows.some(r => r.covers === s && r.input.mode === mode && r.locale === locale)) out.push(`nothing for ${s}, ${mode}, ${locale}`);
    }
  }
  for (const r of rows) {
    const say = (text: string): void => { out.push(`${r.caseId}: ${text}`); };
    if (ids.has(r.caseId)) say('id is used twice');
    ids.add(r.caseId);
    const { input: i, expected: e } = r;
    if (r.locale !== i.locale) say('two languages');
    if ((i.testRestrictions.noPinyin && e.showPinyin) || (i.testRestrictions.noMeaning && e.showMeaning)) say('shows an answer');
    if (i.mode === 'auto' && (e.showPinyin !== (i.baseHelp.pinyin && !i.testRestrictions.noPinyin) || e.showMeaning !== (i.baseHelp.meaning && !i.testRestrictions.noMeaning) || e.assisted || e.canReveal)) say('automatic is not what the game does today');
    if (e.assisted && !i.revealed) say('helped without being asked');
    if (e.canReveal && i.revealed) say('offers what was already asked for');
    if (r.covers === 'way out' && (e.showMeaning !== i.baseHelp.meaning)) say('the way out is not understandable');
  }
  // A change of language changes no decision.
  for (const r of rows.filter(x => x.locale === 'vi')) {
    const other = rows.find(x => x.caseId === r.caseId.replace(/-vi$/, '-en'));
    if (!other || JSON.stringify(other.expected) !== JSON.stringify(r.expected)) out.push(`${r.caseId}: English differs`);
  }
  return out;
}
