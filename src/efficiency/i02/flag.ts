// I02: one switch for each activity, in settings.json. The address can turn one on or off for a visit: ?name=on, ?name=off.
import settings from './settings.json';

export type Activity = keyof typeof settings;
export function switchedOn(name: Activity, on: boolean = settings[name], search: string = location.search): boolean {
  const asked = new URLSearchParams(search).get(name);
  return asked === 'off' ? false : on || asked === 'on';
}
