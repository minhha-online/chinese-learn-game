import { describe, expect, it } from 'vitest';
import { clearLine, findPath, type Solid } from '../../src/game/path';

const WIDE = .45, from = { x: 0, z: 0 };
const walks = (way: { x: number; z: number }[], solids: Solid[]): boolean => way.every((p, i) => clearLine(i ? way[i - 1] : from, p, solids, WIDE - .3));

describe('findPath', () => {
  it('goes straight when nothing is in the way', () => {
    expect(findPath(from, { x: 5, z: 5 }, [[0, 9, 1]], WIDE, 1)).toEqual([{ x: 5, z: 5 }]);
  });

  it('walks round a wide wall and arrives', () => {
    const wall: Solid[] = Array.from({ length: 9 }, (_, i) => [(i - 4) * 1.1, 5, .6]), goal = { x: 0, z: 10 };
    const way = findPath(from, goal, wall, WIDE, .5);
    expect(way.length).toBeGreaterThan(1);
    expect(way.at(-1)).toEqual(goal);
    expect(walks(way, wall)).toBe(true);
  });

  it('comes close to a goal that is solid itself', () => {
    const things: Solid[] = [[0, 8, 1.5], [0, 4, 1]], way = findPath(from, { x: 0, z: 8 }, things, WIDE, 2.5), end = way.at(-1)!;
    expect(Math.hypot(end.x, end.z - 8)).toBeLessThanOrEqual(2.5);
  });

  it('goes as near as it can when the goal is walled in', () => {
    const ring: Solid[] = Array.from({ length: 16 }, (_, i) => [Math.sin(i * Math.PI / 8) * 3, 10 + Math.cos(i * Math.PI / 8) * 3, .7]);
    const end = findPath(from, { x: 0, z: 10 }, ring, WIDE, .5).at(-1)!;
    expect(Math.hypot(end.x, end.z - 10)).toBeLessThan(5);
  });
});
