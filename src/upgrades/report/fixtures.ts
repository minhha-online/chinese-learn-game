// A made-up week (days 101 to 107) for the preview and the tests. Nobody's records.
import type { Digest, Entry } from './summary';

let n = 0;
const tries = (day: number, of: number, right: number, skill: Entry['skill'] = 'listen'): Entry[] => Array.from({ length: of }, (_, i) => {
  n++;
  return { eventId: `e${n}`, question: `q${n}`, type: 'first', word: `hsk1_${String(n).padStart(4, '0')}`, skill, ok: i < right, day };
});
const MIN = 60_000, ten = 1_700_000_000_000;
const listen = [...tries(102, 10, 8), ...tries(106, 4, 1)];

export const WEEK_FIXTURE: Digest = {
  today: 107,
  from: 90,
  entries: [
    ...tries(100, 6, 6), ...listen, ...tries(108, 5, 5),
    // Delivered twice, retried later, and one guided example: none of these changes 9/14.
    listen[0], { ...listen[13], eventId: 'retry', type: 'resolved', ok: true }, { eventId: 'guided', question: 'g', type: 'first', word: 'hsk1_0115', skill: 'listen', ok: true, assisted: true, day: 104 },
    ...tries(103, 5, 4, 'read'), ...tries(105, 2, 2, 'write'), ...tries(95, 6, 3), ...tries(96, 6, 5, 'read'),
  ],
  // 10:00–10:08 and 10:05–10:12 on day 102.
  intervals: [{ day: 102, start: ten, end: ten + 8 * MIN }, { day: 102, start: ten + 5 * MIN, end: ten + 12 * MIN }],
  firstSeen: { hsk1_0017: 101, hsk1_0078: 103, hsk1_0193: 88, hsk1_0159: null },
  retainedNow: 34,
  patterns: [
    { pattern: 'shi', name: { vi: 'Câu với 是', en: 'Sentences with 是' }, day: 102, correct: true, transfer: false },
    { pattern: 'shi', name: { vi: 'Câu với 是', en: 'Sentences with 是' }, day: 105, correct: true, transfer: true },
  ],
  confusions: [{ id: 'mai', from: '买', to: '卖', explanation: { vi: '买 là mua, 卖 là bán.', en: '买 means buy, 卖 means sell.' }, practice: true }],
  actions: [{ action: 'order_drink', situation: 'market', where: { vi: 'trà ở chợ', en: 'tea at the market' }, day: 103, independent: true }],
  next: { id: 'm.sign', title: { vi: 'Sửa tấm biển', en: 'Repair the sign' } },
};
