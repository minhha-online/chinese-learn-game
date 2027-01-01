// Made-up learners for the checks and the preview (docs/parallel-upgrades.md, "Common test stories"). Nobody real.
import { explained } from '../../../../src/upgrades/mistakes/briefs';
import type { Content, Evidence, Item, Tested } from '../../../../src/upgrades/mistakes/confusions';

export const BUY = 'hsk1_0116', SELL = 'hsk1_0115', AT = 'hsk1_0271', AGAIN = 'hsk1_0270', LIKE = 'hsk5_0465', GOOD = 'hsk1_0072', HE = 'hsk1_0200', SHE = 'hsk1_0202', DRINK = 'hsk1_0078', THIRSTY = 'hsk3_0231';
export const TODAY = 20_000;
const item = (id: string, hanzi: string, reading: string, tests?: Tested): Item => ({ id, hanzi, reading, ...tests ? { tests } : {} });
export const CONTENT: Content = {
  items: [
    item(BUY, '买', 'mǎi'), item(SELL, '卖', 'mài'), item(AT, '在', 'zài'), item(AGAIN, '再', 'zài'), item(GOOD, '好', 'hǎo'), item(LIKE, '好', 'hào'), item(HE, '他', 'tā'), item(SHE, '她', 'tā'), item(DRINK, '喝', 'hē'), item(THIRSTY, '渴', 'kě'),
    // Options with IDs of their own, as a tone or a word-order prompt needs. Test names, never content.
    item('fixture.tea.tone2', '茶', 'chá', 'tone'), item('fixture.tea.tone1', '茶', 'chā', 'tone'),
    item('fixture.order.cat_sees_dog', '猫看狗', 'māo kàn gǒu', 'order'), item('fixture.order.dog_sees_cat', '狗看猫', 'gǒu kàn māo', 'order'),
  ],
  explained,
};

let n = 0;
/** One graded first answer: 买 was asked for and chosen, with 卖 beside it. Say only what differs. */
export function answer(more: Partial<Evidence> = {}): Evidence {
  const id = String(++n).padStart(6, '0'), word = more.word ?? BUY, selected = 'selected' in more ? more.selected : word;
  return { eventId: `e${id}`, question: `q${id}`, type: 'first', word, skill: 'read', ok: selected === word, day: TODAY - 5, at: n, offered: [BUY, SELL], context: 'market.buyer', ...more, ...selected ? { selected } : {} };
}
export const miss = (more: Partial<Evidence> = {}): Evidence => answer({ selected: SELL, ...more });

/** An: 卖 for 买 in two questions. One was tried again and put right, and arrived twice. */
export function an(): Evidence[] {
  const one = miss({ day: TODAY - 6 }), two = miss({ day: TODAY - 4, context: 'market.fruit' });
  return [one, { ...one, eventId: `${one.eventId}-retry`, type: 'resolved', ok: true, selected: BUY, at: one.at + 0.1 }, { ...one }, two];
}
/** An, later: right in a shop An has not seen, and once more on another day. */
export const anLater = (day: number): Evidence => answer({ day, context: 'shop.milk' });
