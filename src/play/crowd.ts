// Runaway (T4) on the stage: a crowd of characters runs about, and the player catches the one that is asked for.
import { sfx } from '../audio';
import { tune } from '../config';
import { release, run, type Ring } from '../game/crowd';
import type { Both } from '../game/types';
import { burst, crowd, glyphs, putGlyph } from '../world/scene';
import { V, me, nextRound, q, rng, solved, type Step, type Target } from './play';

/** chars: everyone who runs, look-alikes of each other. seek: the ones to catch, in turn. ask: what is asked, never in Chinese.
 *  wrong: what happens when another one is caught. */
export interface Hunt { chars: string[]; seek: string[]; ring: Ring; ask: (ch: string) => Both; wrong: (ch: string) => Both; onCatch?: (ch: string, right: boolean) => void }

/** The parts of a step that make it a hunt. */
export function hunt(o: Hunt): Pick<Step, 'kind' | 'words' | 'say' | 'go' | 'max' | 'enter'> {
  let n = 0;
  const caught = (ch: string): void => {
    const r = crowd.all.find(x => x.ch === ch)!;
    r.caught = true; burst(r.x, 1.4, r.z, 24, [0xffb43a, 0xfff1cf]); o.onCatch?.(ch, true);
    if (n === o.seek.length - 1) { solved(ch); return; }
    n++; nextRound(V('Bắt được rồi! Còn nữa.', 'Got it! There is another one.'));
  };
  const target = (ch: string, r: { x: number; z: number }): Target => ({
    x: r.x, z: r.z, reach: 1.15, y: 2.2, id: ch, follow: r, plain: true, words: [o.seek[n], ch], button: V('Bắt lấy!', 'Catch it!'),
    ...(ch === o.seek[n] ? { act: () => caught(ch) } : { no: o.wrong(ch), act: () => { burst(r.x, 1.4, r.z, 14, [0x8f8aa8, 0xffffff]); o.onCatch?.(ch, false); } }),
  });
  return {
    kind: 'T4', words: o.seek, max: 5,
    say: () => o.ask(o.seek[n]),
    enter: () => { n = 0; crowd.ring = o.ring; crowd.all = release(o.chars, o.ring, rng); crowd.all.forEach((r, i) => putGlyph(i, r.ch, r.x, 1.1, r.z, 1.6)); sfx.poof(); },
    go: () => crowd.all.filter(r => !r.caught).map(r => target(r.ch, r)),
  };
}

/** One step of their run. */
export function tickCrowd(dt: number): void { if (crowd.all.length && !q.done) run(crowd.all, me, crowd.ring, { speed: tune.runaway_speed, shy: tune.runaway_shy }, dt, rng); }
/** Puts the runners where they are now, always turned so they can be read. */
export function drawCrowd(t: number, yaw: number): void {
  crowd.all.forEach((r, i) => { const o = glyphs[i]; o.visible = !r.caught && !q.gone.includes(r.ch) && !q.done; o.position.set(r.x, 1.05 + Math.abs(Math.sin(t * 9 + i * 1.7)) * .3, r.z); o.rotation.set(0, yaw, Math.sin(t * 9 + i * 1.7) * .16); });
}
