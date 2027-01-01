// A made-up learner (docs/parallel-upgrades.md, "Common test stories"): Lin hears 水 right on 9 of 10 first tries, writes it
// alone on 2 of 6, and then asks for a hint. Nobody real.
import type { Attempt } from '../../../../src/learning/events';
import { reduce } from '../../../../src/learning/mastery';
import { noEvidence, type Evidence } from '../../../../src/upgrades/recall/evidence';

export const WATER = 'hsk1_0193', TODAY = 20_000;
let n = 0;
const first = (skill: 'listen' | 'write', ok: boolean, day: number): Attempt => ({ eventId: `e${++n}`, question: `q${n}`, type: 'first', word: WATER, skill, kind: null, ok, day, at: n, source: 'practice', content: 'fixture' });
export function lin(): Evidence {
  const events = [
    ...Array.from({ length: 10 }, (_, i) => first('listen', i !== 3, TODAY - 12 + i)),
    ...Array.from({ length: 6 }, (_, i) => first('write', i < 2, TODAY - 8 + i)),
  ];
  events.push({ ...first('write', true, TODAY - 1), type: 'hint' });
  return { ...noEvidence(), sums: reduce(events) };
}
