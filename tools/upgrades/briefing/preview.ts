// Every state of the briefing with a made-up route. What an intent would do is only written down.
import { STATES } from '../../../src/upgrades/briefing/fixtures';
import type { Input, Lang } from '../../../src/upgrades/briefing/state';
import { mountBriefing, type Briefing } from '../../../src/upgrades/briefing/view';

const pick = (id: string): HTMLSelectElement => document.querySelector(`#${id}`)!;
const stage = document.querySelector<HTMLElement>('#stage')!, log = document.querySelector('#log')!;
const asked: string[] = [];
let live: Briefing | null = null;
for (const k of Object.keys(STATES)) pick('state').add(new Option(k));

function show(input: Input = STATES[pick('state').value]): boolean { return live!.update(input); }
function build(): void {
  live?.dispose();
  live = mountBriefing(stage, { lang: pick('lang').value as Lang, onIntent: a => { asked.push(`${a.intent}:${a.id}:${a.version}`); log.textContent = asked.join(' '); } });
  show();
}
pick('lang').addEventListener('change', build);
pick('state').addEventListener('change', () => { show(); });
document.querySelector('#show')!.addEventListener('click', build);
build();
// For the checks: a newer or an older route, and a refused intent.
Object.assign(window, { u08: { update: (more: Partial<Input>) => show({ ...STATES[pick('state').value], ...more }), reject: () => live!.reject() } });
