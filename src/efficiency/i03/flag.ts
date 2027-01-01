// I03: the three switches of the village activities. Off until the person has tried them: ?talk=on, ?quest=on and
// ?rematch=on show one each.
import settings from './settings.json';

export type Activity = keyof typeof settings;
export const switchedOn = (name: Activity, on: boolean = settings[name], search: string = location.search): boolean => on || new URLSearchParams(search).get(name) === 'on';
