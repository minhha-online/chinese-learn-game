// A page to try U01 on its own: npx vite --host 127.0.0.1, then /tools/upgrades/mistakes/index.html. No part of the game, and it saves nothing.
import '../../../src/fonts.css';
import { briefs, wordsOf, type BriefId } from '../../../src/upgrades/mistakes/briefs';
import { summarizeConfusions, type Evidence } from '../../../src/upgrades/mistakes/confusions';
import { startErrand, type Part } from '../../../src/upgrades/mistakes/errand';
import { showErrand } from '../../../src/upgrades/mistakes/view';
import { CONTENT, TODAY, an } from '../../../tests/unit/upgrades/mistakes/fixtures';

interface Word { id: string; hanzi: string; pinyin: string; meaning: { vi: string; en: string } }
const words = new Map(Object.values(import.meta.glob<{ default: Word[] }>('../../../assets/data/chinese/words_hsk[1346]_*.json', { eager: true })).flatMap(m => m.default).map(w => [w.id, w]));
// The characters of the briefs, drawn from strokes as in the game.
const strokes = import.meta.glob<{ default: { strokes: string[] } }>('../../../node_modules/hanzi-writer-data/{一,三,个,书,买,人,入,再,卖,去,口,吃,商,喝,在,坐,奶,家,店,很,想,我,有,果,水,河,清,渴,牛,的,苹,茶,要,请,里}.json', { eager: true });
const glyphs = (text: string): string => [...text].map(c => {
  const s = strokes[`../../../node_modules/hanzi-writer-data/${c}.json`]?.default.strokes;
  return s ? `<svg class="hz" viewBox="0 -900 1024 1024" role="img" aria-label="${c}"><g transform="scale(1,-1)">${s.map(d => `<path d="${d}"/>`).join('')}</g></svg>` : c === '。' ? '.' : c;
}).join('');

const form = document.querySelector<HTMLFormElement>('#controls')!, stage = document.querySelector<HTMLElement>('#stage')!, result = document.querySelector<HTMLElement>('#result')!;
const field = (name: string): HTMLSelectElement => form.elements.namedItem(name) as HTMLSelectElement;
const hanzi = (id: string): string => words.get(id)!.hanzi;
for (const id of Object.keys(briefs) as BriefId[]) field('pair').add(new Option(briefs[id].pair.map(hanzi).join(' / '), id));
const ways = (): void => { const { pair } = briefs[field('pair').value as BriefId]; field('way').replaceChildren(...pair.map((id, i) => new Option(`${hanzi(id)}, answered with ${hanzi(pair[1 - i])}`, id))); };
field('pair').addEventListener('change', ways);
ways();

// An, a made-up learner who twice took 卖 for 买, and what is played here on top of it.
const evidence: Evidence[] = an();
let day = TODAY, id = 0, away = (): void => {};
const show = (): void => { result.textContent = JSON.stringify(summarizeConfusions(evidence, CONTENT, day), null, 1); };
Object.assign(window, { u01: { evidence, leave: () => away() } });
show();

form.addEventListener('submit', e => {
  e.preventDefault();
  away();
  const part = (e.submitter as HTMLButtonElement).value as Part, brief = briefs[field('pair').value as BriefId], all = wordsOf(brief);
  if (part === 'transfer') day++;
  const met = new Set(field('met').value === 'all' ? all : all.filter(w => !['hsk1_0159', 'hsk1_0151', 'hsk1_0190'].includes(w)));
  const errand = startErrand({ brief, part, expected: field('way').value, met, known: new Set(words.keys()), seed: ++id, day, now: () => Date.now(), newId: () => `preview-${++id}`, emit: x => { evidence.push(x); show(); } });
  if ('unavailable' in errand) { result.textContent = errand.unavailable; return; }
  show();
  away = showErrand(stage, errand, { brief, locale: field('lang').value as 'vi' | 'en', word: w => words.get(w)!, glyphs, end: how => { stage.dataset.end = how; } });
});
