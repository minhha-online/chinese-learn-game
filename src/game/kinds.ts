// The 14 kinds of test (design/land-1-spec.md) and which one comes next.
import type { Rng } from './math';
import type { Both } from './types';

export type KindId = 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'T7' | 'T8' | 'T9' | 'T10' | 'T11' | 'T12' | 'T13' | 'T14';

/** What a test trains. */
export type Skill = 'listen' | 'read' | 'write';

export interface Kind {
  name: Both;
  skill: Skill;
  /** No choices are shown. */
  memory: boolean;
  /** 1 easy to 5 hard: a word missed twice comes back in a kind with a lower number. */
  hard: number;
}

const k = (vi: string, en: string, skill: Skill, hard: number, memory = false): Kind => ({ name: { vi, en }, skill, hard, memory });

export const KINDS: Record<KindId, Kind> = {
  T1: k('Biến hình', 'Shape Shift', 'read', 1),
  T2: k('Bay theo thanh', 'Tone Flight', 'listen', 2),
  T3: k('Lò rèn chữ', 'Word Forge', 'read', 3),
  T4: k('Chữ bỏ trốn', 'Runaway', 'read', 2),
  T5: k('Kẻ giả mạo', 'Impostor', 'read', 1),
  T6: k('Bảo gì làm nấy', 'Do As I Say', 'read', 3),
  T7: k('Khách gọi món', 'Order Rush', 'listen', 3),
  T8: k('Mực biến mất', 'Disappearing Ink', 'write', 3, true),
  T9: k('Bắt lời nói dối', 'Lie Detector', 'listen', 1),
  T10: k('Trong bóng tối', 'In the Dark', 'listen', 2),
  T11: k('Đoán lần đầu', 'First Guess', 'read', 3),
  T12: k('Mảnh còn thiếu', 'Missing Piece', 'write', 4, true),
  T13: k('Gọi tên nó', 'Name It', 'write', 5, true),
  T14: k('Sửa lời Bát Giới', 'Correct Pigsy', 'read', 3),
};

/**
 * The next kind for a word, or null when none fits.
 * - never the kind just played
 * - after `easierAfter` misses, only kinds easier than the last one missed, when there is one
 * - with no choices left as help, only kinds from memory, when there is one
 * Kinds used least so far come first, so a run stays mixed.
 */
export function pickKind(can: readonly KindId[], o: { prev?: KindId | null; missedIn?: KindId | null; misses?: number; easierAfter: number; fromMemory?: boolean; used?: Partial<Record<KindId, number>>; rng: Rng }): KindId | null {
  let list = can.filter(id => id !== o.prev);
  if (!list.length) return null;
  const narrow = (keep: (id: KindId) => boolean): void => { const few = list.filter(keep); if (few.length) list = few; };
  if ((o.misses ?? 0) >= o.easierAfter && o.missedIn) { const top = KINDS[o.missedIn].hard; narrow(id => KINDS[id].hard < top); }
  else if (o.fromMemory) narrow(id => KINDS[id].memory);
  const least = Math.min(...list.map(id => o.used?.[id] ?? 0));
  narrow(id => (o.used?.[id] ?? 0) === least);
  return list[Math.floor(o.rng() * list.length)];
}
