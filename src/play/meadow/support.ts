// How much help this visit to the meadow gives, fitted to the player at the start of a chapter. No stage imports.
import { book } from '../../content/content';
import { comeBack } from '../../game/progress';
import { fitFor, type Ear, type Fit, type Speech } from '../../game/skill';
import { RULES, SKILLS, save, store, today } from '../play';

/** What the visit began with, so that a reload in the middle finds the same support. */
export const fit = (): Fit => { const [listen = '', read = '', write = '', again] = (save.at.picnic_from ?? '').split(','); return fitFor({ listen, read, write }, again === '1', SKILLS); };
/** Fits the support anew, to what the player can do now. */
export const begin = (): void => { const s = save.skills; save.at.picnic_from = [s.listen, s.read, s.write, save.at.picnic_done ?? '0'].join(); save.at.picnic_ear = ''; };
/** How the last try by ear went: it sets how fast the next line is said. */
export const heardSo = (e: Ear): void => { save.at.picnic_ear = e; store(); };
export const speech = (first: boolean): Speech => first ? fit().first : fit().later((save.at.picnic_ear ?? '') as Ear);
/** The words come back tomorrow, however today goes. */
export const tomorrow = (...words: string[]): void => { for (const w of words) comeBack(save, book.get(w).id, today(), RULES); store(); };
