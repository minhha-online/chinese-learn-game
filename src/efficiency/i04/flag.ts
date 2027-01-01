// I04: two presentation controls, each off unless settings.json or the address turns it on.
import settings from './settings.json';

export function switchedOn(name: keyof typeof settings, all: boolean = settings[name], search: string = location.search): boolean {
  return all || new URLSearchParams(search).get(name) === 'on';
}
