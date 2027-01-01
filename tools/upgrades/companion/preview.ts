// A contact sheet of the forms and one live spirit, with fixture values. No save is read or written.
import { icon, type Accent } from '../../../src/upgrades/companion/art';
import { STEPS, type Activity, type Form } from '../../../src/upgrades/companion/evolution';
import { mountCompanion, type Companion, type Pose } from '../../../src/upgrades/companion/view';

const pick = (id: string): HTMLSelectElement => document.querySelector(`#${id}`)!;
const sheet = document.querySelector('#sheet')!, stage = document.querySelector<HTMLElement>('#stage')!, log = document.querySelector('#log')!;
let live: Companion | null = null, hidden = false;
const actions: string[] = [];

for (const s of STEPS) pick('form').add(new Option(s.form, s.form, s.form === 'companion', s.form === 'companion'));

function context(): void { live?.context({ activity: pick('activity').value as Activity, width: innerWidth, height: innerHeight, hidden }); }
function build(): void {
  const lang = pick('lang').value as 'vi' | 'en', accent = pick('accent').value as Accent;
  sheet.innerHTML = STEPS.map(s => `<figure>${icon(s.form, lang, accent)}<figcaption>${s[lang]}${s.retained ? ` · ${s.retained}` : ''}</figcaption></figure>`).join('');
  live?.dispose();
  live = mountCompanion(stage, { form: pick('form').value as Form, lang, accent, onAction: a => { actions.push(a); log.textContent = actions.join(' '); if (a === 'hide') { hidden = true; context(); } } });
  live.pose(pick('pose').value as Pose);
  context();
}
for (const id of ['lang', 'form', 'accent']) pick(id).addEventListener('change', build);
pick('pose').addEventListener('change', () => live?.pose(pick('pose').value as Pose));
pick('activity').addEventListener('change', context);
document.querySelector('#again')!.addEventListener('click', () => live?.newAttempt());
addEventListener('resize', context);
build();
