// Word Forge (T3) on the stage: parts lie about, the player carries two to the anvil, and they become a character or bounce off.
import { say, sfx } from '../audio';
import { book } from '../content/content';
import { joinOf, SPLIT } from '../game/forge';
import { shuffle } from '../game/math';
import type { Both } from '../game/types';
import { burst, glyphs, putGlyph } from '../world/scene';
import { V, nextRound, paint, q, rng, solved, type Quest, type Step, type Target } from './play';

/** ch: the character to make, for the word it belongs to. stray: parts that do not belong. good: what the world does. */
export interface Smithing { ch: string; word: string; stray: string[]; say: Both; good?: () => void; next?: Both; /** When the character is made for a name and not for its word: what it means there, and what is said instead of the word. */ mean?: Both; said?: string }
/** where: the place of part i of n. anvil: where the two meet, and which way the characters look. again: puts the player back between two tries. */
export interface Forge { rounds: Smithing[]; where: (i: number, n: number) => { x: number; z: number }; anvil: { x: number; y: number; z: number; turn: number }; size?: number; again?: () => void; /** Words that are only a part of what is made: they are tested too. */ also?: string[] }

interface Part { ch: string; x: number; z: number; /** How far it is on its way to the anvil. */ k: number }
/** What is on the anvil now. Belongs to one step only. */
let bench: { of: Quest; forge: Forge; parts: Part[]; held: number[]; made: string | null; bad: boolean; pop: number; wait: number; then: () => void } | null = null;
const PAUSE = 2.1, GREY = [0x8f8aa8, 0xffffff], GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
const now = (): NonNullable<typeof bench> | null => bench?.of === q ? bench : null;

/** What the game says of a pair that is another character, or none it knows. */
function clash(a: string, b: string, want: Both): Both {
  const other = joinOf(a, b), known = other ? book.find(other)?.meaning : undefined;
  if (other === '安') return V(`${a} + ${b} = 安: bình yên. Chữ có thật đấy, nhưng ta cần “${want.vi}”.`, `${a} + ${b} = 安: peace. A real character, but we need “${want.en}”.`);
  if (other) return V(`${a} + ${b} = ${other}${known ? `: “${known.vi}”` : ''}. Rèn ra chữ khác rồi! Ta cần “${want.vi}”.`, `${a} + ${b} = ${other}${known ? `: “${known.en}”` : ''}. That is another word! We need “${want.en}”.`);
  return V(`Keng! ${a} và ${b} bật tung ra. Ta cần “${want.vi}”.`, `Clang! ${a} and ${b} bounce apart. We need “${want.en}”.`);
}

/** The parts of a step that make it a forge. */
export function forge(o: Forge): Pick<Step, 'kind' | 'words' | 'say' | 'go' | 'max' | 'enter'> {
  let r = 0;
  const lay = (): void => {
    const list = shuffle([...SPLIT[o.rounds[r].ch], ...o.rounds[r].stray], rng);
    bench = { of: q, forge: o, parts: list.map((ch, i) => ({ ch, ...o.where(i, list.length), k: 0 })), held: [], made: null, bad: false, pop: 0, wait: 0, then: () => {} };
    glyphs.forEach(m => { m.visible = false; });
  };
  const second = (b: NonNullable<typeof bench>, i: number): Partial<Target> => {
    const job = o.rounds[r], [x, y] = [b.parts[b.held[0]].ch, b.parts[i].ch], made = joinOf(x, y);
    if (made === job.ch) return { act: () => {
      b.held.push(i); b.made = made; b.pop = 0; burst(o.anvil.x, o.anvil.y, o.anvil.z, 40, GOLD); sfx.gong(); job.good?.();
      if (r === o.rounds.length - 1) { solved(job.said ?? job.word); return; }
      r++; nextRound(job.next ?? V('Rèn xong một chữ! Còn nữa.', 'One word forged! There is more.')); q.t = -PAUSE; say(job.word);
      b.wait = PAUSE; b.then = () => { lay(); o.again?.(); };
    } };
    return { no: clash(x, y, job.mean ?? book.get(job.word).meaning), act: () => {
      b.held.push(i); b.made = made; b.bad = true; b.pop = 0; q.gone = []; burst(o.anvil.x, o.anvil.y, o.anvil.z, 24, GREY); sfx.thud();
      b.wait = PAUSE; b.then = () => { b.held = []; b.made = null; b.bad = false; o.again?.(); };
    } };
  };
  const target = (b: NonNullable<typeof bench>, p: Part, i: number): Target => {
    const job = o.rounds[r], at = { x: p.x, z: p.z, reach: 1.05, y: 2.9, id: `${p.ch}${i}`, words: [job.word, ...(o.also ?? []).filter(w => SPLIT[job.ch].includes(w))] };
    if (b.held.length) return { ...at, button: V('Ghép vào', 'Join it'), ...second(b, i) };
    return { ...at, button: V('Nhặt mảnh này', 'Pick this up'), poor: !SPLIT[job.ch].includes(p.ch), act: () => { b.held.push(i); sfx.good(); burst(p.x, 1.2, p.z, 14, GOLD); paint(); } };
  };
  return {
    kind: 'T3', words: [...o.rounds.map(x => x.word), ...o.also ?? []], max: 5,
    say: () => { const b = now(), h = b && !b.wait && b.held.length === 1 ? b.parts[b.held[0]].ch : null, s = o.rounds[r].say; return h ? V(`${s.vi} Đang cầm ${h}: ghép với mảnh nào?`, `${s.en} You hold ${h}: which part joins it?`) : s; },
    enter: () => { r = 0; lay(); },
    go: () => { const b = now(); return !b || b.wait > 0 ? [] : b.parts.map((p, i) => target(b, p, i)).filter((_, i) => !b.held.includes(i)); },
  };
}

/** One step of the forge's clock. */
export function tickForge(dt: number): void {
  const b = now(); if (!b) return;
  b.parts.forEach((p, i) => { p.k += Math.max(-dt * 2.6, Math.min(dt * 2.6, Number(b.held.includes(i)) - p.k)); });
  if (b.held.length === 2) b.pop = Math.min(1, b.pop + dt * 1.7);
  if (b.wait > 0 && (b.wait -= dt) <= 0) { b.wait = 0; b.then(); paint(); }
}
/** Puts the parts where they are now: on the ground, on their way, or one with the other. */
export function drawForge(t: number): void {
  const b = now(); if (!b) return;
  const { x, y, z, turn } = b.forge.anvil, size = b.forge.size ?? 1.5, joined = !!b.made && b.pop > .55, right = { x: Math.cos(turn), z: -Math.sin(turn) };
  b.parts.forEach((p, i) => {
    const slot = b.held.indexOf(i), side = slot === 1 ? .85 : -.85, near = b.held.length === 2 ? 1 - b.pop * (b.made ? .7 : 0) + (b.bad && !b.made ? Math.sin(b.pop * Math.PI) * -.45 : 0) : 1, k = p.k * p.k * (3 - 2 * p.k);
    putGlyph(i, p.ch, p.x + (x + right.x * side * near - p.x) * k, .95 + Math.sin(t * 2 + i) * .06 + (y - .95) * k + Math.sin(k * Math.PI) * .8, p.z + (z + right.z * side * near - p.z) * k, size);
    glyphs[i].rotation.y = turn + Math.sin(t * 1.4 + i * 2) * .14; glyphs[i].visible = !(joined && slot >= 0) && !(q.done && (slot < 0 || q.failed));
  });
  if (joined || q.failed) { const grow = q.failed ? 1 : Math.min(1, (b.pop - .55) / .3); putGlyph(4, b.made && !q.failed ? b.made : b.forge.rounds[0].ch, x, y + .1, z, size * 1.45 * (.6 + .4 * grow)); glyphs[4].rotation.y = turn + Math.sin(t * 1.6) * .16; }
  else glyphs[4].visible = false;
}
