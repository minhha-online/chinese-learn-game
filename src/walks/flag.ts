// P3 (docs/word-review-plan.md): one switch for each new walk, in settings.json. The address can turn one on or off for a
// visit: ?tea=on, ?tea=off.
import settings from './settings.json';

export function switchedOn(name: keyof typeof settings, all: boolean = settings[name], search: string = location.search): boolean {
  const asked = new URLSearchParams(search).get(name);
  return asked === 'off' ? false : all || asked === 'on';
}
