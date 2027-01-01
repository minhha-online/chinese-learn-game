// I01: the switch. Off until the person has tried it; ?fit=on shows it for one visit.
import settings from './settings.json';

export const fitOn = (on: boolean = settings.on, search = location.search): boolean => on || new URLSearchParams(search).get('fit') === 'on';
