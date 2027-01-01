// The weekly report inside the journal (docs/upgrades/release.md, X04b). It shows and writes nothing of its own: the
// flashcards it offers for a mix-up are the book's own.
import './report.css';
import { drawn, rich } from '../../../play/panel';
import type { Rules, Save } from '../../../game/progress';
import { mountReport } from '../../report/view';
import { summarise } from '../../report/summary';
import { digestOf } from './digest';

/** Puts the report in parent. practise: opens flashcards for these two words. */
export function weeklyReport(parent: HTMLElement, o: { save: Save; today: number; rules: Rules; retainedDays: number; practise: (ids: readonly string[]) => void }): void {
  const digest = digestOf(o.save, o.today, o.rules, o.retainedDays);
  const report = mountReport(parent, { lang: o.save.lang, dimensions: ['listen', 'read', 'write'], onPractice: id => o.practise(digest.confusions.find(c => c.id === id)!.words) });
  report.show(summarise(digest));
  // Chinese is drawn from its strokes here as everywhere in the game, whatever the device's fonts.
  parent.querySelectorAll<HTMLElement>('.u09 .pair').forEach((el, i) => { const c = digest.confusions[i]!; el.innerHTML = `${drawn(c.from)} → ${drawn(c.to)}`; el.setAttribute('aria-label', `${c.from} → ${c.to}`); });
  parent.querySelectorAll<HTMLElement>('.u09 .why').forEach(el => { el.innerHTML = rich(el.textContent ?? ''); });
}
