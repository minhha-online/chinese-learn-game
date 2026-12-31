// The meadow's life, the same for every stage that plays on it: a chapter begins clean, time passes, the player rests in
// the village and comes back. This file alone changes this state. It imports no stage.
import { clamp } from '../../game/math';
import type { Both } from '../../game/types';
import { current } from '../../story/resume';
import { clearCloth, evening, picnic, scenery } from '../../world/picnic';
import { clearProps, setSky, showPlace } from '../../world/scene';
import { CARD_AFTER } from '../craft';
import { standAt } from '../move';
import { setTitles } from '../panel';
import { V, addSteps, me, onTrial, paint, q, save, step, store, type Focus, type Step } from '../play';
import { begin } from './support';
import { clearTimers, runTimers } from './timers';

/** The camera is close to somebody who tastes something. Wukong would stand in front of it, so he steps out of the picture. */
export let close: Focus | null = null;
export const lookAt = (f: Focus | null): void => { close = f; };
let inside = false, carded = false, rising = 0, dusk = .4;
/** The meadow is to be shown anew at the next step: the player comes to it from somewhere else. */
export const arriving = (): void => { inside = false; };

export function tick(dt: number): void {
  runTimers(dt, paint);
  evening.rise += clamp(rising - evening.rise, -dt, dt * .3); evening.day += clamp(dusk - evening.day, -dt * .4, dt * .4);
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
export function draw(t: number): void { if (inside) { setSky(evening.day); picnic().draw(t); } }
export const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };

/** The hour on the meadow, as in setSky; every step begins in daylight. */
export const hour = (to: number): void => { dusk = to; };
/** A lantern goes up over the seat with this word, and evening comes. from: how high it is already. */
export function lift(from: number, word: string): void { evening.word = word; evening.rise = Math.max(from, evening.rise); rising = 1; dusk = -.45; if (from) evening.day = dusk; }

// ---- The way back to the village, and on again ---------------------------------------------------------------------------
let goHome: () => void = () => {};
/** What happens when the player goes back to the village. */
export function onLeavePicnic(f: () => void): void { goHome = f; }
/** Back to the village; the story waits where it is. After a chapter is over it waits at the next one, if there is one yet. */
function leave(): void {
  const { next } = step(); if (/_end$/.test(q.id) && typeof next === 'string') save.at.picnic = next;
  inside = false; clearTimers(); close = null; evening.word = ''; clearCloth(); clearProps(); save.at.here = 'square'; store(); goHome();
}
/** Every step of the story after the boss, from Stage 9 on. */
const story: Record<string, Step> = {};
/** Is there more to tell? new: not begun yet. more: begun. told: the player is at the end of the last stage there is. */
export function storyNow(): 'new' | 'more' | 'told' { const at = current(save.at.picnic ?? ''), s = story[at]; return !s ? 'new' : /_end$/.test(at) && !s.next ? 'told' : 'more'; }

/** The name of the place each step is played in, as onMeadow was told. */
const titles = new Map<string, Both>();
export const titleOfStep = (id: string): Both | undefined => titles.get(id);
/** Steps that play on this meadow, which begin and end each chapter with a rest in the village. from: the first one of a chapter, where the support is fitted anew. */
export function onMeadow(steps: Record<string, Step>, from: string, title = V('Chiếc ghế trống', 'The Empty Seat')): void { for (const [id, s] of Object.entries(steps)) {
  titles.set(id, title);
  const { enter, buttons } = s;
  story[id] = s;
  if (/_(intro|end)$/.test(id)) s.buttons = () => { const list = buttons?.() ?? []; return onTrial() ? list : [...list, { text: V('Nghỉ, về làng', 'Rest, back to the village'), key: list.some(b => b.key === 'N') ? 'G' : 'N', press: leave }]; };
  s.enter = () => {
    clearTimers(); carded = false; close = null; clearCloth(); rising = 0; dusk = .4; evening.word = ''; scenery.now = 'field'; scenery.ticks = null; scenery.unfold = 0; scenery.hotel = false; scenery.paw = false; scenery.fly = 0; scenery.station = { barrier: false, plane: false, clock: '8:15', rewind: false, photo: false }; scenery.power = true; scenery.corridor = 'photo';
    if (!inside) { inside = true; evening.rise = 0; evening.day = dusk; showPlace(picnic()); standAt(0, 3.6, Math.PI); }
    if (id === from) begin();
    setTitles({ place: title }); save.at.picnic = id; save.at.here = 'picnic'; store();
    enter?.();
  };
} addSteps(steps); }
