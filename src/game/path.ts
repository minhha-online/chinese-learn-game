// The way round houses, doors and trees: A* on a grid, then the corners cut where the straight line is free.

export interface Spot2 { x: number; z: number }
/** Something round in the way: x, z, radius. */
export type Solid = readonly number[];

const CELL = .5, HALF = 62, SIDE = HALF * 2 + 1;

/** Is the straight line free for someone this wide? */
export function clearLine(a: Spot2, b: Spot2, solids: readonly Solid[], wide: number): boolean {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1e-9;
  return !solids.some(([x, z, r]) => { const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)); return Math.hypot(a.x + dx * k - x, a.z + dz * k - z) < r + wide; });
}

/**
 * Corners to walk through, the last one nearest to the goal. near: close enough to it, for a goal that is itself solid.
 * With no way there, the walk goes as close as it can.
 */
export function findPath(from: Spot2, goal: Spot2, solids: readonly Solid[], wide: number, near: number): Spot2[] {
  const inside = (p: Spot2, list: readonly Solid[]): boolean => list.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r + wide);
  // What the goal stands in does not block the last metres: arriving is decided by `near`.
  const others = solids.filter(([x, z, r]) => Math.hypot(goal.x - x, goal.z - z) >= r + wide);
  if (clearLine(from, goal, others, wide)) return [goal];
  const cell = (v: number): number => Math.max(0, Math.min(SIDE - 1, Math.round(v / CELL) + HALF)), at = (i: number): Spot2 => ({ x: (i % SIDE - HALF) * CELL, z: (Math.floor(i / SIDE) - HALF) * CELL });
  const start = cell(from.z) * SIDE + cell(from.x), far = (i: number): number => { const p = at(i); return Math.hypot(p.x - goal.x, p.z - goal.z); };
  const cost = new Map<number, number>([[start, 0]]), back = new Map<number, number>(), done = new Set<number>(), open: [number, number][] = [[far(start), start]];
  let best = start;
  while (open.length) {
    let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
    const [, i] = open[m]; open[m] = open[open.length - 1]; open.pop();
    if (done.has(i)) continue; done.add(i);
    if (far(i) < far(best)) best = i;
    if (far(i) <= near) { best = i; break; }
    for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = i % SIDE + ax, z = Math.floor(i / SIDE) + az; if (x < 0 || z < 0 || x >= SIDE || z >= SIDE) continue;
      const n = z * SIDE + x, c = cost.get(i)! + Math.hypot(ax, az) * CELL;
      if (done.has(n) || c >= (cost.get(n) ?? Infinity) || inside(at(n), solids)) continue;
      cost.set(n, c); back.set(n, i); open.push([c + far(n), n]);
    }
  }
  const way: Spot2[] = []; for (let i: number | undefined = best; i !== undefined && i !== start; i = back.get(i)) way.unshift(at(i));
  const out: Spot2[] = []; let here = from;
  for (let i = 0; i < way.length;) { let j = way.length - 1; while (j > i && !clearLine(here, way[j], solids, wide)) j--; out.push(here = way[j]); i = j + 1; }
  if (clearLine(here, goal, others, wide)) out.push(goal);
  return out;
}
