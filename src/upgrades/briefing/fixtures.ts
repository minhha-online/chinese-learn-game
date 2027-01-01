// A made-up 12-minute route and its variants, for the preview and the tests. Not a recommendation: the game's own route comes in X04.
import type { Input, Item } from './state';

const item = (id: string, vi: string, en: string, reason: string, minutes: number | null, status: Item['status'] = 'todo'): Item => ({ id, title: { vi, en }, reason, minutes, status });
export const DELIVERY = item('m.delivery', 'Giao một gói trà', 'Deliver a packet of tea', 'delivery', 3);
export const SIGN = item('m.sign', 'Sửa tấm biển', 'Repair the sign', 'sign', 4);
export const MARKET = item('m.market', 'Ghé chợ mua đồ', 'Visit the market', 'buyer', 5);
const base: Input = { status: 'ready', version: 1, moment: 'invite', items: [DELIVERY, SIGN, MARKET], budget: 12, rewards: [], permitted: ['start', 'continue', 'skip', 'alternative', 'review'] };
const of = (more: Partial<Input>): Input => ({ ...base, ...more });
const done = (i: Item, independent: boolean): Item => ({ ...i, status: 'done', independent });

export const STATES: Record<string, Input> = {
  three: of({}),
  one: of({ items: [MARKET], budget: 5 }),
  empty: of({ items: [], budget: null }),
  loading: of({ status: 'loading' }),
  unavailable: of({ status: 'unavailable' }),
  resumed: of({ items: [{ ...SIGN, status: 'started', reason: 'unfinished' }, MARKET], budget: 9 }),
  next: of({ moment: 'next', items: [done(DELIVERY, true), SIGN, MARKET], budget: 9 }),
  skipped: of({ items: [DELIVERY, SIGN, MARKET].map(i => ({ ...i, status: 'skipped' as const })) }),
  completed: of({ items: [done(DELIVERY, true), done(SIGN, false), done(MARKET, true)], budget: 0 }),
  recap: of({ moment: 'recap', items: [done(DELIVERY, true), done(SIGN, false), { ...MARKET, status: 'skipped' }], rewards: [{ vi: 'một dải ruy băng', en: 'a ribbon' }] }),
  offline: of({ offline: true, missing: ['m.delivery'] }),
};
