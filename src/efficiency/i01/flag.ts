// I01: the switch. Off until the person has tried it; ?fit=on shows it for one visit.
import settings from './settings.json';

/** E05: a new sentence for a word that has one. ?fresh=on shows it for one visit. */
export const freshOn = (on: boolean = settings.fresh, search = location.search): boolean => on || new URLSearchParams(search).get('fresh') === 'on';

export const fitOn = (on: boolean = settings.on, search = location.search): boolean => on || new URLSearchParams(search).get('fit') === 'on';
