// E06A (docs/learning-efficiency.md, E06): how much help a line of talk shows. Pure: it decides what may be drawn, and the
// caller draws nothing else, so a hidden answer is in no label either.
export type Mode = 'auto' | 'pinyin' | 'chinese';
/** teach: a word's first time. talk: dialogue. question: something being asked. muted: a listening line with the sound lost,
 *  shown as text instead. system: leaving, saving, safety and the way around. */
export type LineType = 'teach' | 'talk' | 'question' | 'muted' | 'system';
export interface Help { pinyin: boolean; meaning: boolean }
export interface Input {
  mode: Mode;
  /** What the game shows today. */
  baseHelp: Help;
  lineType: LineType;
  /** What must stay hidden because it is the answer being asked for. */
  testRestrictions: { noPinyin?: boolean; noMeaning?: boolean };
  revealed: boolean;
  locale: 'vi' | 'en';
}
export interface Output { showPinyin: boolean; showMeaning: boolean; canReveal: boolean; assisted: boolean }

/** These keep the game's own help in every mode: without it they could not be understood or answered. */
const AS_IS: readonly LineType[] = ['teach', 'muted', 'system'];

export function help(input: Input): Output {
  const { mode, baseHelp, lineType, testRestrictions: ban } = input;
  const allowed = (h: Help): Help => ({ pinyin: h.pinyin && !ban.noPinyin, meaning: h.meaning && !ban.noMeaning });
  const auto = allowed(baseHelp);
  const now = mode === 'auto' || AS_IS.includes(lineType) ? auto : allowed({ pinyin: baseHelp.pinyin && mode === 'pinyin', meaning: false });
  // Chinese with pinyin shows the pinyin even where the game had stopped showing it.
  if (mode === 'pinyin' && !AS_IS.includes(lineType)) now.pinyin = !ban.noPinyin;
  // Asking for help gives what the mode took away, and what the game itself would keep back stays back.
  const full = allowed({ pinyin: true, meaning: true });
  const more = mode !== 'auto' && !AS_IS.includes(lineType) && (full.pinyin !== now.pinyin || full.meaning !== now.meaning);
  const used = more && input.revealed;
  return { showPinyin: used ? full.pinyin : now.pinyin, showMeaning: used ? full.meaning : now.meaning, canReveal: more && !input.revealed, assisted: used };
}
