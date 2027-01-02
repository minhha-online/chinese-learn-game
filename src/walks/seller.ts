// P6 (docs/word-review-plan.md): the tea seller has a day of two parts, and remembers a shared cup. On for everyone since 2027-01-02
// (?seller=off hides it). She stands by the tea table in the morning and under the old tree in the evening; the player changes the
// time of day with a button, so nobody waits. What is kept is the greeting memory of the save and the day a cup was shared.
import { sfx } from '../audio';
import type { Both } from '../game/types';
import { addButtons, onLook, paintPanel } from '../play/panel';
import { V, g, paint, q, save, store, today, type Target } from '../play/play';
import { addOffer } from './offers';
import { SELLER_CARDS } from '../upgrades/dialogue/cards';
import { daysAway, select } from '../upgrades/dialogue/select';
import { metBefore, remember, saidBefore } from '../upgrades/integration/x03/memory';
import { animate, kin } from '../world/models';
import { village } from '../world/scene';
import { switchedOn } from './flag';

export type Period = 'morning' | 'evening';
/** Where she is at each time. Each spot is also where she can be found again after a change of time. */
export const SPOTS: Readonly<Record<Period, { x: number; z: number; zh: string; where: Both }>> = {
  morning: { x: 6.8, z: 7.6, zh: '早上', where: { vi: 'ở bàn trà', en: 'by the tea table' } },
  evening: { x: 3.6, z: -20.2, zh: '晚上', where: { vi: 'dưới gốc cây cổ thụ', en: 'under the old tree' } },
};
const PINYIN: Record<string, string> = { '你好！请坐。': 'Nǐ hǎo! Qǐng zuò.', '你来了！请喝茶。': 'Nǐ lái le! Qǐng hē chá.', '今天很忙吗？请坐，喝茶吧。': 'Jīntiān hěn máng ma? Qǐng zuò, hē chá ba.', '你好！': 'Nǐ hǎo!' };

/** Her lines are shown with pinyin and meaning, so they are said whether or not their words were met: the card teaches them. */
const TAUGHT: ReadonlySet<string> = new Set(SELLER_CARDS.flatMap(c => c.words));

/** The time of day the player chose. It starts from the clock, and is forgotten when the page is closed. */
let period: Period = new Date().getHours() < 14 ? 'morning' : 'evening';
/** On an errand of the village she stays where it was asked of her, at the tea stall. */
const pinned = (): boolean => q.id.startsWith('walk_');
const spot = () => SPOTS[pinned() ? 'morning' : period];

let card: NonNullable<typeof q.note> | null = null;
const open = (): boolean => q.id === 'free' && !!card && q.note === card;

function say(text: Both): void {
  const { x, z } = spot();
  q.note = card = { text, x, z, reach: 1.4 };
  sfx.good(); paint();
}
function greet(): void {
  // The last day a word was practised, as the other greetings count it.
  const last = Math.max(-1, ...Object.values(save.words).map(r => r.last));
  const line = select(
    { facts: save.at.cup_shared ? ['cup_shared'] : [], met: metBefore(save, 'seller'), daysAway: daysAway(last, today()), words: TAUGHT, recent: saidBefore(save) },
    { speaker: 'seller', scene: 'square', visible: ['seller'], busy: false }, SELLER_CARDS,
  );
  if (!line) return;
  remember(save, line); store();
  const py = PINYIN[line.zh] ?? '';
  say(V(`${line.zh} ${py} ${line.text.vi}`, `${line.zh} ${py} ${line.text.en}`));
}
function share(): void {
  save.at.cup_shared = String(today()); store();
  say(V('谢谢！ Xièxie! Bà rót hai chén, hai người cùng uống.', '谢谢！ Xièxie! She pours two cups, and you drink together.'));
}

function toggle(): void {
  period = period === 'morning' ? 'evening' : 'morning';
  q.note = null; paintPanel();
}

if (switchedOn('seller')) {
  const seller = kin('ma');
  seller.visible = false;
  village.add(seller);
  addOffer({
    looks: (): Target[] => {
      const { x, z } = spot();
      return [{ id: 'seller', x, z, reach: 1.4, y: 2.4, plain: true, quiet: true, button: V('Chào bà bán trà', 'Greet the tea seller'), act: greet }];
    },
    line: () => { const s = SPOTS[period]; return V(`${s.zh}: bà bán trà đang ${s.where.vi}.`, `${s.zh}: the tea seller is ${s.where.en}.`); },
  });
  addButtons(() => {
    if (q.id !== 'free' || save.at.square !== 'free') return [];
    return [
      ...open() && save.at.cup_shared !== String(today()) ? [{ text: V('Uống cùng bà', 'Share a cup'), press: share }] : [],
      ...open() ? [{ text: V('Đóng', 'Close'), press: () => { q.note = null; paintPanel(); } }] : [],
      { text: period === 'morning' ? V('Đổi sang 晚上', 'Make it 晚上') : V('Đổi sang 早上', 'Make it 早上'), press: toggle, walk: true },
    ];
  });
  onLook(() => {
    const there = g.scene === 'play' && save.at.square === 'free' && (q.id === 'free' || pinned());
    seller.visible = there;
    if (there) { const s = spot(); seller.position.set(s.x, 0, s.z); seller.rotation.y = Math.atan2(-s.x, -s.z); animate(seller, g.t, 0, {}); }
  });
}
