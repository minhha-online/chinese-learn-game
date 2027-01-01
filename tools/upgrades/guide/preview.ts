// The explanation panel with every concept and made-up game state. Nothing is scored.
import { CONCEPTS } from '../../../src/upgrades/guide/content';
import { explain, type Ask } from '../../../src/upgrades/guide/select';
import { showGuide } from '../../../src/upgrades/guide/view';

const form = document.querySelector('form')!, stage = document.querySelector<HTMLElement>('#stage')!, log = document.querySelector('#log')!;
const field = <E extends HTMLSelectElement | HTMLInputElement>(name: string): E => form.elements.namedItem(name) as E;
const ALL = new Set(CONCEPTS.flatMap(c => c.examples.flatMap(e => e.words)));
const calls: string[] = [];
const note = (c: string): void => { calls.push(c); log.textContent = calls.join(' '); };
for (const c of [...CONCEPTS.map(c => c.key), 'unknown']) field<HTMLSelectElement>('concept').add(new Option(c));

function show(want: Ask['want'], level: 1 | 2 = 1, assisted = false): void {
  const a: Ask = {
    concept: field('concept').value, lang: field('lang').value as 'vi' | 'en', level, phase: field('phase').value as Ask['phase'], want, activity: field('activity').value as Ask['activity'],
    assisted, words: ALL, muted: field<HTMLInputElement>('muted').checked, hasClip: () => true,
  };
  showGuide(stage, explain(a), a.lang, {
    expand: () => show('contrast', 2, assisted), replay: zh => note(`replay:${zh}`), tryAgain: () => note('try_again'),
    askHelp: () => { note('help_recorded'); show('contrast', 1, true); }, dismiss: () => note('dismiss'),
  });
}
form.addEventListener('submit', e => { e.preventDefault(); show((e.submitter as HTMLButtonElement).value as Ask['want']); });
for (const name of ['lang', 'concept', 'phase', 'activity']) field(name).addEventListener('change', () => showGuide(stage, null, 'vi', { expand() {}, replay() {}, tryAgain() {}, askHelp() {}, dismiss() {} }));
