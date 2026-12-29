// Word Forge for whole words (T3) in the Lightning Workshop: a glowing word-part goes along in Wukong's hand to the parts that stand
// on the coils. Lightning joins the two, and whatever they make really happens. src/game/wordforge.ts knows the pairs.
import { say, sfx } from '../audio';
import { tune } from '../config';
import { book } from '../content/content';
import { shuffle } from '../game/math';
import type { Both } from '../game/types';
import { BENCHES, mix, type Bench, type Mix } from '../game/wordforge';
import { burst, glyphs, putGlyph } from '../world/scene';
import { V, me, nextRound, paint, q, rng, solved, type Quest, type Step, type Target } from './play';

/** want: the word to make, or null when every word will do (free play, until each part was tried). need: what is needed, said after a
 *  wrong mix. words: the ones the player has to know for it, if more than want. */
export interface Wish { bench: Bench; want: string | null; need?: Both; say: Both; next?: Both; words?: string[] }
/** where: the coil of part i of n. plate: where the two meet. made: what the world does with a mix. again: puts the player back. */
export interface Sparks { kind?: 'T3' | 'T11'; words: string[]; wishes: Wish[]; where: (i: number, n: number) => { x: number; z: number }; plate: { x: number; z: number }; /** How high over it. */ high?: number; made: (m: Mix, right: boolean) => void; again: () => void }

interface Part { ch: string; x: number; z: number; /** How far it is on its way to the hand, and from there to the plate. */ hand: number; up: number; used: boolean; /** It waits on a coil, and is not carried from the start. */ coil: boolean }
/** The coils now. Belongs to one step only. */
let bench: { of: Quest; o: Sparks; parts: Part[]; held: number[]; made: Mix | null; right: boolean; pop: number; wait: number; then: () => void } | null = null;
const now = (): NonNullable<typeof bench> | null => bench?.of === q ? bench : null;
const GOLD = [0x9fe8ff, 0xffffff, 0xffc23a], GREY = [0x8f8aa8, 0xffffff];
const HIGH = 3.5;
/** Over Wukong's head, where it hides no other part. */
const HAND = 3.35;

/** What the game says of a mix that is not the one it needs. */
function clash(m: Mix, a: string, b: string, need: Both): Both {
  const sum = `${a} + ${b}`, known = m.known ? book.get(m.word).meaning : m.real;
  if (known) return V(`${sum} = ${m.word}: “${known.vi}”. Từ có thật, nên nó xảy ra thật! Nhưng ta cần ${need.vi}.`, `${sum} = ${m.word}: “${known.en}”. A real word, so it really happens! But we need ${need.en}.`);
  if (m.dud) return V(`${sum}: không phải là một từ. ${m.dud.vi} Ta cần ${need.vi}.`, `${sum} is not a word. ${m.dud.en} We need ${need.en}.`);
  return V(`${sum}? Ta cần ${need.vi}.`, `${sum}? We need ${need.en}.`);
}

/** The parts of a step that make it a forge for words. */
export function sparks(o: Sparks): Pick<Step, 'kind' | 'words' | 'say' | 'go' | 'max' | 'enter' | 'guess'> {
  let r = 0;
  const lay = (): void => {
    const { carry, parts } = BENCHES[o.wishes[r].bench] as { carry?: string; parts: readonly string[] }, list = shuffle(parts, rng), part = (ch: string, x: number, z: number, hand = 0): Part => ({ ch, x, z, hand, up: 0, used: false, coil: !hand });
    bench = { of: q, o, parts: [...list.map((ch, i) => { const at = o.where(i, list.length); return part(ch, at.x, at.z); }), ...carry ? [part(carry, me.x, me.z, 1)] : []], held: carry ? [list.length] : [], made: null, right: false, pop: 0, wait: 0, then: () => {} };
    glyphs.forEach(m => { m.visible = false; });
  };
  const free = (b: NonNullable<typeof bench>): number[] => b.parts.flatMap((p, i) => p.used || b.held.includes(i) ? [] : [i]);
  const join = (b: NonNullable<typeof bench>, i: number): Partial<Target> => {
    const w = o.wishes[r], [x, y] = [b.parts[b.held[0]].ch, b.parts[i].ch], m = mix(x, y), right = w.want === null || m.word === w.want, keep = !!BENCHES[w.bench].carry;
    const strike = (then: () => void): void => {
      b.held.push(i); b.made = m; b.right = right; b.pop = 0; q.gone = []; b.wait = tune.wake_seconds; b.then = then;
      burst(o.plate.x, o.high ?? HIGH, o.plate.z, m.dud ? 24 : 44, m.dud ? GREY : GOLD); if (m.dud) sfx.thud(); else sfx.gong(); o.made(m, right);
    };
    const back = (): void => { b.held = keep ? [b.parts.length - 1] : []; b.made = null; o.again(); };
    if (!right) return { no: clash(m, x, y, w.need!), act: () => { strike(back); if (m.known) say(m.word); } };
    return { act: () => {
      strike(() => {}); if (w.want === null) b.parts[i].used = true;
      const last = r === o.wishes.length - 1 && (w.want !== null || !free(b).length);
      if (last) { solved(m.word); return; }
      nextRound(w.want === null ? V(`${x} + ${y} = ${m.word}! Còn mảnh khác nữa.`, `${x} + ${y} = ${m.word}! There is more to try.`) : w.next ?? V('Được rồi! Điều ước tiếp theo.', 'It works! Next wish.'));
      q.t = -tune.wake_seconds; say(m.word);
      b.then = w.want === null ? back : () => { r++; lay(); o.again(); };
    } };
  };
  const target = (b: NonNullable<typeof bench>, i: number): Target => {
    const p = b.parts[i], w = o.wishes[r], at = { x: p.x, z: p.z, reach: 1.05, y: 3.1, id: `${p.ch}${i}`, words: w.words ?? (w.want ? [w.want] : undefined) };
    if (b.held.length) { const h = b.parts[b.held[0]].ch; return { ...at, button: V(`Ghép ${h} vào đây`, `Join ${h} to this`), ...join(b, i) }; }
    return { ...at, button: V('Cầm lấy chữ này', 'Take this one'), poor: !w.want?.includes(p.ch), act: () => { b.held.push(i); sfx.good(); burst(p.x, 1.6, p.z, 14, GOLD); paint(); } };
  };
  return {
    ...(o.kind ? { kind: o.kind, guess: o.kind === 'T11' } : {}), words: o.words, max: 5,
    say: () => { const b = now(), h = b && !b.wait && b.held.length === 1 ? b.parts[b.held[0]].ch : null, s = o.wishes[r].say; return h && !BENCHES[o.wishes[r].bench].carry ? V(`${s.vi} Đang cầm ${h}: ghép với chữ nào?`, `${s.en} You hold ${h}: what goes with it?`) : s; },
    enter: () => { r = 0; lay(); },
    go: () => { const b = now(); return !b || b.wait > 0 ? [] : free(b).map(i => target(b, i)); },
  };
}

/** Where the coils stand now. */
export const coilsNow = (): { x: number; z: number }[] => now()?.parts.filter(p => p.coil) ?? [];
/** What is being made at this moment, for the light. */
export const striking = (): number => { const b = now(); return b && b.made ? Math.max(0, 1 - b.pop * 1.4) : 0; };

/** One step of the forge's clock. */
export function tickSparks(dt: number): void {
  const b = now(); if (!b) return;
  b.parts.forEach((p, i) => {
    const slot = b.held.indexOf(i), two = b.held.length === 2;
    p.hand += Math.max(-dt * 3, Math.min(dt * 3, Number(slot >= 0) - p.hand)); p.up += Math.max(-dt * 3, Math.min(dt * 3, Number(slot >= 0 && two) - p.up));
  });
  if (b.made) b.pop = Math.min(1, b.pop + dt * 1.1);
  if (b.wait > 0 && !q.done && (b.wait -= dt) <= 0) { b.wait = 0; b.then(); paint(); }
}
/** Puts the parts where they are now: on their coils, in Wukong's hand, or together over the plate. */
export function drawSparks(t: number): void {
  const b = now(); if (!b) return;
  const { plate, high = HIGH } = b.o, word = b.made?.word ?? '', size = 1.35, soft = (k: number): number => k * k * (3 - 2 * k);
  b.parts.forEach((p, i) => {
    const slot = b.held.indexOf(i), side = b.held.length === 2 && word[0] === p.ch ? -1 : 1, on = soft(p.up), h = soft(p.hand);
    const hx = me.x, hy = HAND + Math.sin(t * 4) * .07, hz = me.z, x0 = p.x + (hx - p.x) * h, y0 = 1.62 + Math.sin(t * 2 + i) * .05 + (hy - 1.62) * h, z0 = p.z + (hz - p.z) * h;
    const near = .62 + (b.made?.dud ? Math.max(0, b.pop - .35) * 1.5 : 0), fall = b.made?.dud ? Math.max(0, b.pop - .45) ** 2 * 7 : 0;
    putGlyph(i, p.ch, x0 + (plate.x + side * near - x0) * on, Math.max(.4, y0 + (high - y0) * on - fall), z0 + (plate.z + .3 - z0) * on, size * (1 - .3 * h * (1 - on)));
    glyphs[i].rotation.set(0, Math.sin(t * 1.4 + i * 2) * .14 * (1 - on), b.made?.dud ? side * -b.pop * .7 : 0);
    glyphs[i].visible = !(p.used && slot < 0) && !(q.done && slot < 0);
  });
}
