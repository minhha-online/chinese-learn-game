// I02: the three switches of the book activities. Off until the person has tried them: ?build=on, ?hanviet=on and ?read=on
// show one each.
import settings from './settings.json';

export type Activity = keyof typeof settings;
export const switchedOn = (name: Activity, on: boolean = settings[name], search: string = location.search): boolean => on || new URLSearchParams(search).get(name) === 'on';
