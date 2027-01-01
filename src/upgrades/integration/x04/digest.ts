// What the weekly report is made from in the game (docs/upgrades/release.md, X04b). Read only. Time played, new words,
// grammar and abilities are not recorded anywhere, so nothing is said of them.
import { book } from '../../../content/content';
import { counts } from '../../../game/journey';
import type { Rules, Save } from '../../../game/progress';
import { summarizeConfusions } from '../../mistakes/confusions';
import type { Confusion, Digest } from '../../report/summary';
import { readRecent, type Kept } from './recent';

/** The mix-ups worth showing, the most missed first, each with both words as the word list gives them. */
export function mixUps(events: readonly Kept[], today: number): (Confusion & { words: [string, string] })[] {
  const ids = [...new Set(events.flatMap(e => [e.word, ...e.offered ?? []]))];
  const items = ids.flatMap(id => { const w = book.byId.get(id); return w ? [{ id, hanzi: w.hanzi, reading: w.pinyin }] : []; });
  const report = summarizeConfusions(events, { items }, today);
  return report.confusions.filter(c => c.review === 'candidate').sort((a, b) => b.misses - a.misses || b.lastMissDay - a.lastMissDay).map(c => {
    const asked = book.byId.get(c.expected)!, chose = book.byId.get(c.selected)!;
    const said = (w: typeof asked, lang: 'vi' | 'en'): string => `${w.hanzi} ${w.pinyin} (${w.meaning[lang]})`;
    return {
      id: `${c.expected}>${c.selected}`, from: asked.hanzi, to: chose.hanzi, practice: true, words: [c.expected, c.selected],
      explanation: { vi: `Cần: ${said(asked, 'vi')}. Bạn đã chọn: ${said(chose, 'vi')}.`, en: `Asked: ${said(asked, 'en')}. You chose: ${said(chose, 'en')}.` },
    };
  });
}

export function digestOf(save: Save, today: number, rules: Rules, retainedDays: number): Omit<Digest, 'confusions'> & { confusions: ReturnType<typeof mixUps> } {
  const { from, events } = readRecent(save, today);
  return { today, from, entries: events, retainedNow: counts(save, Object.keys(save.words), rules, retainedDays).retained, confusions: mixUps(events, today), next: null };
}
