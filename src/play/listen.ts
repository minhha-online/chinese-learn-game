// A step that asks by ear, also for a player with the sound off, and a step that names its own words. For every stage.
import { muted } from '../audio';
import type { Both } from '../game/types';
import { pictureCard } from './cards';
import { V, type Step } from './play';

/** Who comes in with the sound off reads the line instead of hearing it. Then it is no listening test, and proves nothing about the words. */
export const readable = (s: Step): Step => {
  const kind = Object.getOwnPropertyDescriptor(s, 'kind')!, words = Object.getOwnPropertyDescriptor(s, 'words')!, task = s.say, { enter } = s; let reading = false;
  const own = <T>(d: PropertyDescriptor): T => (d.get ? d.get.call(s) : d.value) as T;
  return Object.defineProperties(s, {
    kind: { get: () => reading ? undefined : own(kind) }, words: { get: () => reading ? [] : own(words) }, ears: { get: () => !reading },
    say: { value: () => { const t = (typeof task === 'function' ? task() : task) as Both; return reading ? V(`${t.vi} Đọc nhé: ${s.line}`, `${t.en} Read it: ${s.line}`) : t; } },
    enter: { value: () => { reading = muted; enter?.(); }, writable: true },
  });
};
/** The step's own words, when its helper names others. */
export const about = (s: Step, words: string[], card?: string[]): Step => Object.defineProperties(s, { words: { value: words }, ...card && { card: { value: () => pictureCard(card) } } });
