// The kinds of step the meadow's stages share, bound to the meadow: its clock, its cloth, who stands by. It imports no stage.
import { say } from '../../audio';
import { lineOf } from '../../content/content';
import type { Both } from '../../game/types';
import { clearCloth, scenery } from '../../world/picnic';
import * as crafts from '../craft';
import type { Craft } from '../craft';
import { order as errands } from '../order';
import { V, me, q, type Focus, type Step } from '../play';
import { put } from '../props';
import * as rows from '../rows';
import { FOUR } from '../views';
import { hour, place } from './life';
import { fit, speech } from './support';
import { later } from './timers';

/** The whole cloth, seen from the front. */
export const TABLE: Focus = { ...crafts.WIDE, y: 1.7, d: 11, pitch: .3 };
/** A line somebody says, with a word beside it. */
export function tell(o: { who: Step['who']; name?: Step['name']; line: () => string; next: NonNullable<Step['next']>; text: () => Both; enter: () => void; watch?: Focus; buttons?: Step['buttons']; card?: Step['card'] }): Step {
  return { who: o.who, name: o.name, get line() { return lineOf(o.line()); }, talk: true, read: true, next: o.next, apart: true, watch: () => o.watch ?? TABLE, buttons: o.buttons, enter: () => { place(0, 3.6); q.look = 0; o.enter(); q.note = { text: o.text(), x: me.x, z: me.z, reach: 99 }; later(.5, () => say(lineOf(o.line()))); } };
}

/** The meadow as it is for the crafts of play/craft.ts, with Pigsy standing by. */
export const craft: Craft = { later, settle: clearCloth, place, host: () => put('pigsy', -1.2, .1, { r: .3 }) };
/** The place is put back by who: they stand beside the boards, in front of nobody. */
export const beside = (who: () => void): Craft => ({ ...craft, settle: () => { clearCloth(); who(); } });
export const teach = crafts.teach.bind(null, craft), impostor = crafts.impostor.bind(null, craft), guess = crafts.guess.bind(null, craft), lies = crafts.lies.bind(null, craft), order = errands.bind(null, craft);
/** A player who has trouble writing finds a part of the character still there. */
export const gaps = (parts: Record<string, number[]>): Record<string, number[]> => fit().ink === 'half' || fit().extra /* knows the words, but cannot write them */ ? parts : {};
/** What a player who listens well hears, and what anybody else does. */
export const hears = (short: string, full: string): string => lineOf(speech(false) === 'short' ? short : full);

/** The night the festival is held in. */
export const NIGHT = -.42;
/** The step takes place in another part of the scenery, at night unless it says otherwise. */
export const at = (where: typeof scenery.now) => (s: Step): Step => { const { enter } = s; s.enter = () => { scenery.now = where; hour(NIGHT); enter?.(); }; return s; };

/** rows.readTo on this meadow. */
export const readTo = (o: Parameters<typeof rows.readTo>[1]): Step => rows.readTo({ later, place }, o);
const ELDER = V('Ông lão bên giếng', 'The old villager');
/** rows.hearFour on this meadow, with the old villager speaking unless somebody else does. */
export const hearFour = (o: Omit<rows.Four, 'name' | 'watch'> & { name?: () => Both }): Step => rows.hearFour({ ...craft, hears }, { ...o, name: o.name ?? (() => ELDER), watch: FOUR });
