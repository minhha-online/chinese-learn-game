import { describe, expect, test, vi } from 'vitest';
import type { Step } from '../../src/play/play';
import { child, mother, put, shine, show, thing } from '../../src/play/props';
import { CLOTH, ROOM, close, near } from '../../src/play/views';
import { about, readable } from '../../src/play/listen';

const sound = vi.hoisted(() => ({ muted: false }));
const world = vi.hoisted(() => ({ guests: {} as Record<string, object>, spread: new Map<string, object>(), bursts: [] as unknown[][] }));
vi.mock('../../src/audio', () => sound);
vi.mock('../../src/play/craft', () => ({ WIDE: {} }));
vi.mock('../../src/world/picnic', () => ({ guests: world.guests, spread: world.spread }));
vi.mock('../../src/world/scene', () => ({ burst: (...a: unknown[]) => world.bursts.push(a) }));
vi.mock('../../src/play/cards', () => ({ pictureCard: (w: string[]) => w.join('+') }));
vi.mock('../../src/play/play', () => ({ V: (vi: string, en: string) => ({ vi, en }) }));

const ear = (): Step => Object.defineProperties({ who: 'wukong', line: '你好', say: { vi: 'Nghe.', en: 'Listen.' } } as unknown as Step, { kind: { value: 'T7', configurable: true }, words: { value: ['好'], configurable: true } });

describe('helpers that stages share', () => {
  test('a guest and a thing are put where they are asked', () => {
    put('pigsy', 1, 2, { mood: 'wave' }); child(3, 4); mother(5, 6); show('cow', 7, 8); thing('cat', 2)(9, 10);
    expect(world.guests).toEqual({ pigsy: { x: 1, z: 2, mood: 'wave' }, di: { x: 3, z: 4 }, mama: { x: 5, z: 6 } });
    expect([...world.spread]).toEqual([['cow', { x: 7, z: 8, size: 1 }], ['cat', { x: 9, z: 10, size: 2 }]]);
    shine(); expect(world.bursts[0].slice(0, 4)).toEqual([0, 1.6, -2, 28]);
  });

  test('a phone steps further back than a desktop', () => {
    expect(near(2)).toMatchObject({ x: 2, d: 4.7, tall: { d: 5.1000000000000005 } }); expect(close(1)).toMatchObject({ d: 5.6, tall: { y: .9, d: 9 } });
    expect(ROOM).toMatchObject({ z: CLOTH.z, d: 8.8 });
  });

  test('with the sound off a listening step is read, and proves nothing about its words', () => {
    sound.muted = false; const heard = readable(ear()); heard.enter?.(); expect([heard.kind, heard.words, heard.ears]).toEqual(['T7', ['好'], true]);
    sound.muted = true; const read = readable(ear()); read.enter?.(); expect([read.kind, read.words, read.ears]).toEqual([undefined, [], false]);
    expect((read.say as () => { en: string })().en).toBe('Listen. Read it: 你好');
  });

  test('a step can name its own words and card', () => {
    const s = about({ who: 'wukong' } as Step, ['前'], ['后']); expect(s.words).toEqual(['前']); expect((s.card as () => unknown)()).toBe('后');
  });
});
