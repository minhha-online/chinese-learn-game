// The report for made-up weeks. Nothing is read from a save.
import { WEEK_FIXTURE } from '../../../src/upgrades/report/fixtures';
import { summarise, type Digest } from '../../../src/upgrades/report/summary';
import { mountReport } from '../../../src/upgrades/report/view';

const pick = (id: string): HTMLSelectElement => document.querySelector(`#${id}`)!;
const stage = document.querySelector<HTMLElement>('#stage')!, log = document.querySelector('#log')!;
const WEEKS: Record<string, Digest> = {
  full: WEEK_FIXTURE, partial: { ...WEEK_FIXTURE, from: 104 }, quiet: { today: 120, from: 90, entries: [] }, none: { today: 107, from: null, entries: [] },
};
let report = mountReport(stage, { lang: 'vi', onPractice: () => {} });
function build(): void {
  report.clear();
  report = mountReport(stage, { lang: pick('lang').value as 'vi' | 'en', onPractice: id => { log.textContent = `practice ${id}`; } });
  report.show(summarise(WEEKS[pick('week').value]));
}
for (const id of ['lang', 'week']) pick(id).addEventListener('change', build);
document.querySelector('#out')!.addEventListener('click', () => { report.clear(); log.textContent = ''; });
build();
