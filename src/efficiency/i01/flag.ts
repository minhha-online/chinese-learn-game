// I01: the two switches, in settings.json. The address can turn one on or off for a visit: ?fit=off, ?fresh=off.
import settings from './settings.json';

const asked = (name: string, on: boolean, search: string): boolean => { const v = new URLSearchParams(search).get(name); return v === 'off' ? false : on || v === 'on'; };
/** E05: a new sentence for a word that has one. */
export const freshOn = (on: boolean = settings.fresh, search = location.search): boolean => asked('fresh', on, search);
/** E01: the mixed exercise that suits each word. */
export const fitOn = (on: boolean = settings.on, search = location.search): boolean => asked('fit', on, search);
