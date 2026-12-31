// The invitation that can say no (design/stage-52-plan.md): Stage 52, in Land 3 (HSK 3), in a paper theatre with two shutters.
// Chapter 52A offers two places and lets the guest choose. Chapter 52B finds out by trying what is enough for a lamp, and what is needed.
// Chapter 52C asks before the shutter opens: a yes opens it, a no draws the curtain, and silence or a changed mind leaves it shut.
import { sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { itsName } from './name';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** 只 said zhǐ, only: not the 只 (zhī) that counts cats, which keeps its own place in the save. */
export const ONLY = '只:hsk3_0471';
/** The new words of the three chapters (20 HSK 3 entries). */
export const ASK_A = ['选', '选择', '或', '或者', '如果', '的话', '只要'];
export const ASK_B = ['只有', ONLY, '只能', '只是', '可', '可是', '怕'];
export const ASK_C = ['不行', '不用', '行', '怎么办', '怎样', '有用'];

const LIN = V('Cô Lâm', 'Teacher Lin'), FERRYMAN = V('Bác lái đò', 'The ferryman'), GUEST = V('Một vị khách', 'A guest');
const X4 = [-4.2, -1.4, 1.4, 4.2] as const, PLACES = ['one', 'two', 'three', 'four'] as const, GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];
type Place = typeof PLACES[number];

/** In the paper theatre. */
const paper = (s: Step): Step => { const { enter } = s; return at('shutter')(Object.assign(s, { enter: () => { hour(.34); enter?.(); } })); };
const lin = (x: number, z: number, more: Partial<Guest> = {}): void => put('lin', x, z, more);
const ferryman = (x: number, z: number, more: Partial<Guest> = {}): void => put('villager', x, z, more);
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** The same four things, standing in another order. */
const moved = (row: Row, ids: string[]): Row => Object.fromEntries(ids.map((id, i) => [id, { ...row[id], x: X4[i] }]));
/** What stands beside a request, and what comes of it: right makes Lin glad, wrong sends in Pigsy. */
const acts = (turn: { n: number }, good: readonly Thing[], bad: readonly Thing[]) => (_: string[], right: boolean): void => {
  clearCloth(); if (right) lin(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn.n], 1.4, 0, .9); poof(right); if (right) turn.n++;
};
const asking = (turn: { n: number }, things: readonly Thing[]) => (): void => { lin(-3.5, .2, { r: .4, mood: turn.n === 1 ? '' : 'wave' }); show(things[Math.min(turn.n, things.length - 1)], 3.6, -.3, .75); };
/** The three who are at every beginning and end. */
const crowd = (what: Thing, size: number, moods: [Guest['mood'], Guest['mood'], Guest['mood']] = ['', '', '']): void => { show(what, -1.75, -3.3, size); lin(.2, -2.6, { r: -.2, mood: moods[0] }); ferryman(1.45, -2.5, { r: -.2, mood: moods[1] }); it(2.6, -2.2, { r: -.4, mood: moods[2] }); place(4.9, .7); };

/** Four things in a row, in another order every round. lines: what is heard, the thing it means, and what a wrong one answers. slip: what a wrong one turns into. also: who else stands there, round by round. */
interface Sorting { words: string[]; next: string; label: Both; say: () => Both; after: Both; name: (round: number) => Both; button: (id: string) => Both; hung: string[][]; prop: (id: string) => Thing; slip?: (id: string) => Thing | null; also?: (round: number) => void; size?: number; lines: { need: string; words: string[]; key: string; next?: Both; wrong: (got: string) => Both }[] }
const sorting = (o: Sorting): Step => {
  let n = 0; const X = (p: Place): number => X4[PLACES.indexOf(p)], there = (p: string): string => o.hung[n][PLACES.indexOf(p as Place)];
  const lay = (): void => { clearCloth(); o.hung[n].forEach((k, i) => show(o.prop(k), X4[i], .1, o.size ?? .95)); o.also?.(n); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: o.words, from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: () => { n = 0; lay(); }, calm: () => { n++; lay(); },
    spots: Object.fromEntries(PLACES.map(p => [p, { x: X(p), z: 1, y: 4.1, button: V('Chỗ này', 'This one') }])), say: V('', ''), after: () => o.after,
    rounds: () => o.lines.map((l, r): Heard => ({ line: hears(l.key, `${l.key}_not`), need: PLACES[o.hung[r].indexOf(l.need)], words: l.words, say: o.say(), win: () => sfx.good(), next: l.next, wrong: id => l.wrong(o.hung[r][PLACES.indexOf(id as Place)]) })),
  });
  const { go } = s;
  s.go = () => go!().map(t => ({ ...t, button: o.button(there(t.id!)) })).map(t => { const into = t.no ? o.slip?.(there(t.id!)) : null; return into ? { ...t, act: () => { t.act?.(); const now = n; lay(); spread.delete(o.prop(there(t.id!))); show(into, X(t.id as Place), .1, o.size ?? .95); later(2.6, () => { if (n === now && !q.done) lay(); }); } } : t; });
  return readable(Object.assign(s, { label: o.label, name: () => o.name(n) }));
};

// ---- Chapter 52A: Two invitations --------------------------------------------------------------------------------------------------------------
const CHOICES: Row = {
  pick: one(0, 'ivpick', 'Ba cái hộp, và một ngón tay còn đang phân vân: 选.', 'Three boxes, and a finger that has not decided yet: 选.', .95),
  choice: one(1, 'ivchoice', 'Đã giơ cao hộp đỏ, để lại hai hộp kia: 我的选择.', 'The red box is held up high, the other two stay behind: 我的选择.', .95),
  or: one(2, 'ivor', 'Hai tờ lịch, hôm nay và ngày mai, tờ nào cũng được: 今天或明天.', 'Two leaves of a calendar, today and tomorrow, and both will do: 今天或明天.', .95),
  orr: one(3, 'ivorr', 'Một bên xe buýt, một bên dấu chân, bên nào cũng được: 坐车或者走路.', 'A bus on one side, footprints on the other, and both will do: 坐车或者走路.', .95),
};
const TOLD_A = {
  pick: V('Câu này là 请选一个: mời bạn CHỌN một cái.', 'It says 请选一个: please CHOOSE one.'), choice: V('Câu này là 这是我的选择: đây là LỰA CHỌN của mình.', 'It says 这是我的选择: this is my CHOICE.'),
  or: V('Câu này là 今天或明天都可以: hôm nay HOẶC ngày mai đều được.', 'It says 今天或明天都可以: today OR tomorrow, both are fine.'), orr: V('Câu này là 坐车或者走路都可以: đi xe HOẶC đi bộ đều được.', 'It says 坐车或者走路都可以: by bus OR on foot, both are fine.'),
};
const CHOICE_CALLS: Call[] = [
  { need: 'orr', words: ['或者'], short: 'l3s52_orr', full: 'l3s52_orr_not', meant: TOLD_A.orr },
  { need: 'pick', words: ['选'], short: 'l3s52_pick', full: 'l3s52_pick_not', meant: TOLD_A.pick },
  { need: 'or', words: ['或'], short: 'l3s52_or', full: 'l3s52_or_not', meant: TOLD_A.or },
  { need: 'choice', words: ['选择'], short: 'l3s52_choice', full: 'l3s52_choice_not', meant: TOLD_A.choice },
];
const IFS: Row = {
  come: one(0, 'ivcome', 'Hai người bạn gặp nhau, chẳng cần gì hơn: 只要你来.', 'Two friends meet, and nothing more is needed: 只要你来.', .95),
  pick: one(1, 'ivpick', 'Đây là ba cái hộp để chọn. Không ai nhắc tới nó.', 'These are three boxes to choose from. Nobody spoke of them.', .95),
  time: one(2, 'ivtime', 'Đồng hồ rảnh rang, cửa mở sẵn: 有时间的话，请来.', 'A free hour, and an open door: 有时间的话，请来.', .95),
  iffy: one(3, 'iviffy', 'Mây đen, và mũi tên chỉ về nhà: 如果下雨，我们就回家.', 'A dark cloud, and an arrow that points home: 如果下雨，我们就回家.', .95),
};
const IF_CALLS: Call[] = [
  { need: 'iffy', words: ['如果'], short: 'l3s52_iffy', full: 'l3s52_iffy_not', meant: V('如果下雨，我们就回家: NẾU trời mưa thì chúng mình về nhà.', '如果下雨，我们就回家: IF it rains, we go home.') },
  { need: 'come', words: ['只要'], short: 'l3s52_come', full: 'l3s52_come_not', meant: V('只要你来，我就高兴: CHỈ CẦN bạn tới là mình vui.', '只要你来，我就高兴: AS LONG AS you come, I am happy.') },
  { need: 'time', words: ['的话'], short: 'l3s52_time', full: 'l3s52_time_not', meant: V('有时间的话，请来: có thời gian THÌ mời bạn tới.', '有时间的话，请来: IF you have time, please come.') },
];

const turnA = { n: 0 }, CHOICE_ASKS: Errand[] = [
  { slots: [['别', '请'], ['选', '吃'], ['十个', '一个']], want: ['请', '选', '一个'], about: ['请', '选', '一'], line: lineOf('l3s52_pick'), does: acts(turnA, ['ivchoice', 'iviffy', 'ivcome'], ['ivgrab', 'cat', 'dog']),
    say: V('Trên khay có ba hộp quà, mà khách chỉ được lấy một. Mời khách: MỜI BẠN CHỌN MỘT CÁI!', 'There are three boxes on the tray, and one is for the guest. Say: PLEASE CHOOSE ONE!'), said: V('Khách chọn hộp đỏ, rất hài lòng! Trời sầm lại rồi. Dặn mọi người: NẾU TRỜI MƯA THÌ CHÚNG MÌNH VỀ NHÀ!', 'The guest takes the red one, and is delighted! But the sky grows dark. Tell everybody: IF IT RAINS, WE WILL GO HOME!'),
    gag: got => told(got.join(''), `${{ 请: 'Mời bạn', 别: 'Đừng' }[got[0]]} ${{ 选: 'chọn', 吃: 'ăn' }[got[1]]} ${{ 一个: 'một', 十个: 'mười' }[got[2]]} cái.`, `${{ 请: 'Please', 别: 'Do not' }[got[0]]} ${{ 选: 'choose', 吃: 'eat' }[got[1]]} ${{ 一个: 'one', 十个: 'ten' }[got[2]]}.`, [
      V('Khách rụt tay lại, buồn hiu. MỜI là 请!', 'The guest pulls back a hand, crestfallen. PLEASE is 请!'), V('Bát Giới nhai luôn cả hộp lẫn nơ. CHỌN là 选!', 'Pigsy eats the box, bow and all. To CHOOSE is 选!'), V('Bàn tay máy xúc sạch cả khay! MỘT CÁI là 一个.', 'The mechanical hand sweeps up the whole tray! ONE is 一个.')], got, ['请', '选', '一个']) },
  { slots: [['如果下雨', '如果好看'], ['小猫', '我们'], ['就睡觉', '就回家']], want: ['如果下雨', '我们', '就回家'], about: ['如果', '我们', '家'], line: lineOf('l3s52_iffy'), does: acts(turnA, ['ivchoice', 'iviffy', 'ivcome'], ['ivgrab', 'cat', 'dog']),
    say: V('Mây đen kéo tới. Dặn mọi người: NẾU TRỜI MƯA THÌ CHÚNG MÌNH VỀ NHÀ!', 'Dark clouds are coming. Tell everybody: IF IT RAINS, WE WILL GO HOME!'), said: V('Ai cũng gật đầu. Có người khách ngại vì tới tay không. Nói với bạn ấy: CHỈ CẦN BẠN TỚI LÀ MÌNH VUI!', 'Everybody nods. One guest is shy, and has brought no gift. Say: AS LONG AS YOU COME, I AM HAPPY!'),
    gag: got => told(got.join(''), `${{ 如果下雨: 'Nếu trời mưa', 如果好看: 'Nếu đẹp' }[got[0]]} thì ${{ 我们: 'chúng mình', 小猫: 'mèo con' }[got[1]]} ${{ 就回家: 'về nhà', 就睡觉: 'đi ngủ' }[got[2]]}.`, `If it ${{ 如果下雨: 'rains', 如果好看: 'looks good' }[got[0]]}, ${{ 我们: 'we', 小猫: 'the kitten' }[got[1]]} will ${{ 就回家: 'go home', 就睡觉: 'go to sleep' }[got[2]]}.`, [
      V('Mọi người ngắm nhau, chẳng ai mang ô! TRỜI MƯA là 下雨.', 'They all admire each other, and nobody packs an umbrella! To RAIN is 下雨.'), V('Mèo con dẫn đầu, cả đoàn lạc sang mái nhà hàng xóm. CHÚNG MÌNH là 我们!', 'The kitten leads the way, over the roof next door. WE is 我们!'), V('Ai nấy nằm lăn ra ngủ dưới mưa. VỀ NHÀ là 回家!', 'They all lie down to sleep in the rain. To GO HOME is 回家!')], got, ['如果下雨', '我们', '就回家']) },
  { slots: [['只要你走', '只要你来'], ['我', '狗'], ['就高兴', '就生气']], want: ['只要你来', '我', '就高兴'], about: ['只要', '我', '高兴'], line: lineOf('l3s52_come'), does: acts(turnA, ['ivchoice', 'iviffy', 'ivcome'], ['ivgrab', 'cat', 'dog']),
    say: V('Bạn khách đứng nép ngoài cửa vì không có quà. Nói: CHỈ CẦN BẠN TỚI LÀ MÌNH VUI!', 'The guest without a gift hides outside the door. Say: AS LONG AS YOU COME, I AM HAPPY!'),
    gag: got => told(got.join(''), `Chỉ cần bạn ${{ 只要你来: 'tới', 只要你走: 'đi' }[got[0]]} là ${{ 我: 'mình', 狗: 'con chó' }[got[1]]} ${{ 就高兴: 'vui', 就生气: 'giận' }[got[2]]}.`, `As long as you ${{ 只要你来: 'come', 只要你走: 'leave' }[got[0]]}, ${{ 我: 'I am', 狗: 'the dog is' }[got[1]]} ${{ 就高兴: 'happy', 就生气: 'angry' }[got[2]]}.`, [
      V('Khách tái mặt, chạy mất dép! TỚI là 来.', 'The guest turns pale, and runs out of both shoes! To COME is 来.'), V('Con chó phóng ra liếm mặt khách từ cằm lên trán. MÌNH là 我!', 'The dog dashes out and licks the guest from chin to forehead. I is 我!'), V('Khách vừa bước vào đã xin lỗi rối rít. VUI là 高兴!', 'The guest comes in, and apologises for coming. HAPPY is 高兴!')], got, ['只要你来', '我', '就高兴']) },
];

const JOB = {
  seat: { what: 'ivseat', button: V('Ghế trong khung ảnh', 'The chair in the picture') }, light: { what: 'ivlight', button: V('Đèn cạnh máy ảnh', 'The lamp by the camera') },
  either: { what: 'iveither', button: V('Để khách tự chọn sau', 'The guest decides later') }, grab: { what: 'ivgrab', button: V('Bàn tay máy: cả hai', 'The mechanical hand: both') },
} as const;
type Job = keyof typeof JOB;
const misplaced = (meant: Both) => (got: string): Both => both({
  seat: V('Khách bị ấn xuống ghế, ngơ ngác nhìn ống kính.', 'The guest is put on the chair, and blinks at the lens.'), light: V('Khách bị dúi cái đèn vào tay, đứng chôn chân cạnh máy ảnh.', 'The guest is handed the lamp, and has to stand by the camera.'),
  either: V('Khách đã chọn xong rồi, còn bắt đợi thêm!', 'The guest has already chosen, and is told to go on waiting!'), grab: V('Bàn tay máy tóm luôn, vừa ấn khách xuống ghế vừa bắt cầm đèn! Không ai làm hai việc một lúc cả.', 'The mechanical hand grabs at once: the chair AND the lamp! Nobody can be in two places.'),
}[got as Job], meant);

const ONE: Record<string, Step> = {
  l3s52a_intro: paper(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s52_who', next: 'l3s52a_teach1', watch: ROOM,
    enter: () => { fresh(); crowd('ivletter', .85, ['wave', '', 'cheer']); },
    text: () => V(`${itsName()} viết một câu: “Còn ai muốn tới nữa không?” Mực thấm qua, hiện lên mặt sau lá thư từ giếng! Cô Lâm bảo: “Máy ảnh cũ cứ thấy ai bước vào khung là chụp luôn, chẳng hỏi. Mời người ta thì phải để người ta nói CÓ, hoặc KHÔNG chứ!”`, `${itsName()} has written: “Who else would like to come?” The ink shows through on the back of the letter from the well! “The old camera snaps anybody who steps in, and never asks,” says Lin. “An invitation must leave room for a yes, or a no!”`),
  }))),
  l3s52a_teach1: paper(teach({
    who: 'sandy', next: 'l3s52a_read',
    list: [
      { ch: '选', word: '选', only: PARTS.选, say: V('Đường đi 辶 ở bên trái. Viết 先, trước: đi đường nào trước? 选, CHỌN!', 'The road 辶 is on the left. Write 先, first: which road first? 选, to CHOOSE!'), does: alone('ivpick') },
      { ch: '择', word: '选择', only: PARTS.择, say: V('Bàn tay 扌 ở bên trái, viết nốt bên phải: 择, nhặt ra. 选择, LỰA CHỌN!', 'The hand 扌 is on the left, write the rest: 择, to pick out. 选择, a CHOICE!'), does: alone('ivchoice') },
      { ch: '或', word: '或', only: PARTS.或, say: V('Cái qua 戈 đã có. Viết 口 và nét ngang ở trong: 或, HOẶC! Tiếng Việt cũng đọc gần y như thế.', 'The spear 戈 is there. Write 口 and the line below it: 或, OR!'), does: alone('ivor') },
      { ch: '者', word: '或者', only: PARTS.者, say: V('Viết mặt trời 日 ở dưới: 者. Thêm 或 đằng trước: 或者, cũng là HOẶC, hay nói hơn!', 'Write the sun 日 below: 者. With 或 in front: 或者, OR again, and the one people say most!'), does: alone('ivorr') },
    ],
    after: V('Trong câu hỏi thì dùng 还是. Còn cái nào cũng được thì 或, 或者!', 'In a question, “or” is 还是. When both will do, it is 或 or 或者!'),
  })),
  l3s52a_read: paper(readTo({
    who: 'sandy', name: V('Giấy mời', 'An invitation'), label: V('Đọc rồi tới đúng cảnh', 'Read and go there'), button: V('Cảnh này', 'This scene'), words: ['选', '选择', '或', '或者'], row: CHOICES, next: 'l3s52a_hear1',
    say: V('Cô Lâm viết thử bốn tấm giấy mời. Đọc từng tấm, rồi tới đúng cảnh trong đó!', 'Lin has drafted four invitations. Read each one, and go to the scene that it speaks of!'),
    after: V('Tấm nào cũng để chỗ cho người ta chọn. Giờ nghe khách trả lời!', 'Every one of them leaves a choice. Now hear what the guests say!'),
    notices: [
      { line: 'l3s52_or', words: ['或'], need: 'or', meant: TOLD_A.or, said: V('Đúng hai tờ lịch! Tấm tiếp theo.', 'The two calendar leaves! Next one.') },
      { line: 'l3s52_pick', words: ['选'], need: 'pick', meant: TOLD_A.pick, said: V('Đúng khay ba hộp! Tấm tiếp theo.', 'The tray of boxes! Next one.') },
      { line: 'l3s52_orr', words: ['或者'], need: 'orr', meant: TOLD_A.orr, said: V('Xe buýt hoặc đôi chân! Còn một tấm.', 'The bus or your own feet! One left.') },
      { line: 'l3s52_choice', words: ['选择'], need: 'choice', meant: TOLD_A.choice, said: V('', '') },
    ],
  })),
  l3s52a_hear1: paper(hearFour({
    row: moved(CHOICES, ['or', 'choice', 'orr', 'pick']), calls: CHOICE_CALLS, next: 'l3s52a_ink1', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách nào cũng có ý của mình. Nghe rồi tới đúng cảnh!', 'Every guest has something to say about it. Listen, and go to the right scene!'),
    after: V('Bạn nghe ra ý từng người. Giờ viết giấy mời cho đẹp nào!', 'You heard them all. Now for the real invitations!'),
  })),
  l3s52a_ink1: paper(mend({
    who: 'tripitaka', words: ['选', '选择', '或', '或者'], trace: true, hide: true, next: 'l3s52a_teach2',
    get only() { return { 选: PARTS.选, 择: PARTS.择, 或: PARTS.或, 者: PARTS.者 }; },
    holes: [
      { hz: '请选一个', at: 1, caption: V('mời chọn một cái', 'please choose one'), line: '选' },
      { hz: '我的选择', at: 3, caption: V('lựa chọn của mình', 'my choice'), line: '选择' },
      { hz: '今天或明天', at: 2, caption: V('hôm nay hoặc ngày mai', 'today or tomorrow'), line: '或' },
      { hz: '坐车或者走路', at: 3, caption: V('đi xe hoặc đi bộ', 'by bus or on foot'), line: '或者' },
    ],
    say: i => [V('Bàn tay máy chộp giấy mời, xé mất chữ! “Mời chọn một cái”: thiếu 选.', 'The mechanical hand snatched the cards and tore them! “Please choose one”: 选 is missing.'), V('“Lựa chọn của mình”: thiếu 择.', '“My choice”: 择 is missing.'), V('“Hôm nay hoặc ngày mai”: thiếu 或.', '“Today or tomorrow”: 或 is missing.'), V('“Đi xe hoặc đi bộ”: thiếu 者.', '“By bus or on foot”: 者 is missing.')][i],
    after: V('Giấy mời lành lặn rồi. Nhưng khách hỏi: “Nếu hôm ấy mưa thì sao?”', 'The cards are whole again. But a guest asks: “What if it rains?”'),
  })),
  l3s52a_teach2: paper(teach({
    who: 'tripitaka', next: 'l3s52a_signs',
    list: [
      { ch: '如', word: '如果', only: PARTS.如, say: V('Nữ 女 ở bên trái, viết 口 bên phải: 如, giống như. Thêm 果: 如果, NẾU. Hán Việt là “như quả”.', 'A woman 女 on the left, write 口 on the right: 如, as. With 果: 如果, IF!'), does: alone('iviffy') },
      { ch: '话', word: '的话', only: [2, 3, 4, 5, 6, 7], say: V('Lời nói 讠 ở bên trái, viết cái lưỡi 舌: 话. Đứng CUỐI vế câu: 有时间的话, có thời gian THÌ...', 'Speech 讠 is on the left, write the tongue 舌: 话. It stands at the END: 有时间的话, IF you have time...'), does: alone('ivtime') },
      { ch: '只', word: '只要', say: V('Năm nét, 口 ở trên. Ở đây đọc zhǐ, chỉ; còn 一只猫 thì đọc zhī. 只要, CHỈ CẦN!', 'Five strokes, 口 on top. Here it is said zhǐ, only; in 一只猫 it is zhī. 只要, AS LONG AS!'), does: alone('ivcome') },
    ],
    after: V('如果 đứng đầu, 的话 đứng cuối. Một ý, hai cách nói!', '如果 comes first, 的话 comes last. One meaning, two ways to say it!'),
  })),
  l3s52a_signs: paper(impostor({
    who: 'sandy', words: ['如果', '的话', '只要', '选择'], next: 'l3s52a_hear2',
    say: V('Bàn tay máy tự treo biển cho các cảnh, và treo nhầm một tấm. Tấm nào?', 'The mechanical hand hung up the captions by itself, and got one wrong. Which?'),
    after: V('Biển đúng cả rồi. Khách lại bàn tán tiếp!', 'All the captions are right. And the guests talk on!'),
    rounds: [
      { said: V('Đúng! Đồng hồ rảnh, cửa mở: 有时间的话. Thêm lượt nữa.', 'Right! A free hour and an open door: 有时间的话. Once more.'), stands: [
        { hz: '只要你来', under: thing('ivcome', .95), no: V('Hai người bạn gặp nhau mừng rỡ: 只要你来 đúng rồi.', 'Two friends, glad to meet: 只要你来 is right.'), words: ['只要'] },
        { hz: '如果下雨', under: thing('ivtime', .95), lies: true, truth: '有时间的话', words: ['如果', '的话'] },
        { hz: '我的选择', under: thing('ivchoice', .95), no: V('Hộp đỏ giơ cao: 我的选择 đúng rồi.', 'The red box held up high: 我的选择 is right.'), words: ['选择'] },
      ] },
      { said: V('Đúng! Mây đen, rồi về nhà: 如果下雨. Lượt cuối.', 'Right! A dark cloud, then home: 如果下雨. Last one.'), stands: [
        { hz: '只要你来', under: thing('iviffy', .95), lies: true, truth: '如果下雨', words: ['只要', '如果'] },
        { hz: '有时间的话', under: thing('ivtime', .95), no: V('Đồng hồ rảnh, cửa mở: 有时间的话 đúng rồi.', 'A free hour, an open door: 有时间的话 is right.'), words: ['的话'] },
        { hz: '我的选择', under: thing('ivchoice', .95), no: V('Hộp đỏ giơ cao: 我的选择 đúng rồi.', 'The red box held up high: 我的选择 is right.'), words: ['选择'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '如果下雨', under: thing('iviffy', .95), no: V('Mây đen, mũi tên về nhà: 如果下雨 đúng rồi.', 'A dark cloud and an arrow home: 如果下雨 is right.'), words: ['如果'] },
        { hz: '有时间的话', under: thing('ivtime', .95), no: V('Đồng hồ rảnh, cửa mở: 有时间的话 đúng rồi.', 'A free hour, an open door: 有时间的话 is right.'), words: ['的话'] },
        { hz: '我的选择', under: thing('ivcome', .95), lies: true, truth: '只要你来', words: ['选择', '只要'] },
      ] },
    ],
  })),
  l3s52a_hear2: paper(hearFour({
    row: IFS, calls: IF_CALLS, next: 'l3s52a_say', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mưa thì sao? Rảnh thì sao? Nghe rồi tới đúng cảnh!', 'What if it rains? What if there is time? Listen, and go to the right scene!'),
    after: V('Nếu, thì, chỉ cần: bạn nghe ra cả! Giờ tự mình mời khách nhé.', 'If, then, as long as: you heard it all! Now you do the inviting.'),
  })),
  l3s52a_say: halves(paper(counted(() => { turnA.n = 0; }, errands(beside(asking(turnA, ['ivpick', 'iviffy', 'ivtime'])), {
    who: 'wukong', words: ['请', '选', '一', '如果', '我们', '家', '只要', '我', '高兴'], whole: true, next: 'l3s52a_ink2',
    after: V('Khách vào đông rồi! Mà mấy tấm thiệp cuối còn thiếu chữ.', 'The guests are coming in! But the last cards still have holes in them.'), rounds: CHOICE_ASKS,
  })))),
  l3s52a_ink2: paper(mend({
    who: 'tripitaka', words: ['如果', '的话', '只要'], hide: true, next: 'l3s52a_places',
    get only() { return { 如: PARTS.如, ...gaps({ 果: [4, 5, 6, 7], 的: [5, 6, 7], 话: [2, 3, 4, 5, 6, 7], 只: [3, 4], 要: [6, 7, 8] }) }; },
    holes: [
      { hz: '如果下雨', at: [0, 1], caption: V('nếu trời mưa', 'if it rains'), line: '如果' },
      { hz: '有时间的话', at: [3, 4], caption: V('có thời gian thì', 'if you have time'), line: '的话' },
      { hz: '只要你来', at: [0, 1], caption: V('chỉ cần bạn tới', 'as long as you come'), line: '只要' },
    ],
    say: i => [V('Điền nốt thiệp, từ trí nhớ! “Nếu trời mưa”: 如, rồi 果.', 'Fill in the last cards, from memory! “If it rains”: 如, then 果.'), V('“Có thời gian thì”: 的, rồi 话.', '“If you have time”: 的, then 话.'), V('“Chỉ cần bạn tới”: 只, rồi 要.', '“As long as you come”: 只, then 要.')][i],
    after: V('Xong thiệp! Có hai chỗ cho khách: ngồi trong ảnh, hoặc cầm đèn cạnh máy ảnh.', 'The cards are done! There are two places for a guest: in the picture, or at the lamp beside the camera.'),
  })),
  l3s52a_places: paper(sorting({
    words: ['如果', '选', '的话', '或者'], next: 'l3s52a_pig', name: r => r === 1 ? FERRYMAN : GUEST, label: V('Nghe khách chọn chỗ nào', 'Hear which place the guest wants'), prop: id => JOB[id as Job].what, slip: () => 'ivgrab', button: id => JOB[id as Job].button,
    say: () => V('Mỗi khách một chỗ, do KHÁCH chọn! Nghe rồi đưa khách tới đúng chỗ. Coi chừng bàn tay máy: nó thích ấn người ta vào cả hai chỗ!', 'One place for each guest, and the GUEST chooses! Listen, and lead the way. Mind the mechanical hand: it likes to push people into both!'),
    after: V('Hai chỗ, và khách tự chọn. Bàn tay máy đứng gãi đầu: “Ra là phải hỏi?”', 'Two places, and the guests chose for themselves. The mechanical hand scratches its head: “So one has to ask?”'),
    hung: [['light', 'grab', 'seat', 'either'], ['either', 'light', 'grab', 'seat'], ['grab', 'seat', 'light', 'either']],
    lines: [
      { need: 'seat', words: ['如果', '选'], key: 'l3s52_p_seat', wrong: misplaced(V('如果可以选，我选椅子: nếu được chọn, tôi chọn cái GHẾ!', '如果可以选，我选椅子: if I may choose, I choose the CHAIR!')), next: V('Đúng cái ghế! Khách sau nói cùng ý ấy, nhưng bằng 的话.', 'The chair! The next guest puts it the other way, with 的话.') },
      { need: 'light', words: ['的话', '选'], key: 'l3s52_p_lamp', wrong: misplaced(V('可以选的话，我选灯: được chọn thì tôi chọn cái ĐÈN!', '可以选的话，我选灯: if I may choose, I choose the LAMP!')), next: V('Đúng cái đèn! Còn một vị khách dễ tính.', 'The lamp! And now a guest who is easy to please.') },
      { need: 'either', words: ['或者'], key: 'l3s52_p_either', wrong: misplaced(V('椅子或者灯都可以: ghế HOẶC đèn đều được. Một trong hai thôi, và khách sẽ tự chọn!', '椅子或者灯都可以: the chair OR the lamp, both are fine. One of the two, and the guest will decide!')) },
    ],
  })),
  l3s52a_pig: halves(paper(readable(lies({
    words: ['如果', '选择', '或者', '只要'], next: 'l3s52a_end',
    say: V('Lượt hai: các cảnh đã đổi chỗ, và Bát Giới đứng ra mời khách. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the scenes have changed places, and Pigsy does the inviting. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới cũng có lựa chọn của mình: cả ba hộp.', 'Pigsy has made a choice too: all three boxes.'),
    rounds: [
      { line: lineOf('l3s52_orr'), honest: true, words: ['或者'], no: V('Xe buýt hoặc dấu chân, bên nào cũng được: 坐车或者走路都可以 là đúng!', 'The bus or the footprints, both will do: 坐车或者走路都可以 is true!'), scene: () => show('ivorr', 1.4, .1) },
      { line: lineOf('l3s52_iffy'), honest: false, words: ['如果'], no: V('Đây là đồng hồ rảnh và cánh cửa mở: 有时间的话, không phải 如果下雨!', 'This is a free hour and an open door: 有时间的话, not 如果下雨!'), scene: () => show('ivtime', 1.4, .1) },
      { line: lineOf('l3s52_choice'), honest: false, words: ['选择'], no: V('Chưa chọn xong mà, ngón tay còn phân vân: chưa có 选择 nào cả!', 'The finger is still wondering: there is no 选择 yet!'), scene: () => show('ivpick', 1.4, .1) },
      { line: lineOf('l3s52_come'), honest: true, words: ['只要'], no: V('Hai người bạn mừng rỡ, chẳng cần quà: 只要你来，我就高兴 là đúng!', 'Two friends, happy without any gift: 只要你来，我就高兴 is true!'), scene: () => show('ivcome', 1.4, .1) },
    ],
  })))),
  l3s52a_end: paper({
    who: 'wukong', read: true, apart: true, next: 'l3s52b_intro', watch: () => ROOM, card: () => wonCard(ASK_A, g),
    enter: () => { crowd('ivtwo', .85, ['cheer', '', 'cheer']); tomorrow(...ASK_A); sfx.win(); },
    say: V('Hai chỗ, một lựa chọn: ngồi trong ảnh, hoặc đứng cạnh máy ảnh. Nhưng cái màn trập mới của cô Lâm vẫn chưa biết khi nào được mở. Nó cần một quy tắc! Nghỉ ở đây hay đi thử tiếp?', 'Two places, and one choice: in the picture, or beside the camera. But Lin’s new shutter still does not know when it may open. It needs a rule! Rest here, or go on and try some?'),
  }),
};

// ---- Chapter 52B: Necessary or enough ----------------------------------------------------------------------------------------------------------
const FEW: Row = {
  walk: one(0, 'ivwalk', 'Xe buýt hỏng, chỉ còn đôi chân: 我只能走路.', 'The bus is out of order, only feet are left: 我只能走路.', .95),
  onlyhe: one(1, 'ivonlyhe', 'Năm cái ghế, một người ngồi: 只有他来了.', 'Five chairs, and one person: 只有他来了.', .95),
  tired: one(2, 'ivtired', 'Ngồi phịch xuống ghế, pin còn một vạch: 我只是有点儿累.', 'Slumped on a bench, with one bar of battery left: 我只是有点儿累.', .95),
  one: one(3, 'ivone', 'Cả chồng vé, mà chỉ cầm một tấm: 我只要一张票.', 'A whole pile of tickets, and only one is taken: 我只要一张票.', .95),
};
const TOLD_B = {
  onlyhe: V('Câu này là 只有他来了: CHỈ CÓ cậu ấy tới.', 'It says 只有他来了: ONLY he came.'), one: V('Câu này là 我只要一张票: mình CHỈ cần một tấm vé.', 'It says 我只要一张票: I ONLY want one ticket.'),
  walk: V('Câu này là 我只能走路: mình CHỈ CÓ THỂ đi bộ.', 'It says 我只能走路: I CAN ONLY walk.'), tired: V('Câu này là 我只是有点儿累: mình CHỈ LÀ hơi mệt.', 'It says 我只是有点儿累: I am JUST a little tired.'),
};
const FEW_CALLS: Call[] = [
  { need: 'tired', words: ['只是'], short: 'l3s52_tired', full: 'l3s52_tired_not', meant: TOLD_B.tired },
  { need: 'one', words: [ONLY], short: 'l3s52_one', full: 'l3s52_one_not', meant: TOLD_B.one },
  { need: 'walk', words: ['只能'], short: 'l3s52_walk', full: 'l3s52_walk_not', meant: TOLD_B.walk },
  { need: 'onlyhe', words: ['只有'], short: 'l3s52_onlyhe', full: 'l3s52_onlyhe_not', meant: TOLD_B.onlyhe },
];
const BUTS: Row = {
  rain: one(0, 'ivrain', 'Mơ ra biển, mà cửa sổ đầy mưa: 可是下雨了.', 'Dreaming of the beach, but the window is full of rain: 可是下雨了.', .95),
  cold: one(1, 'ivcold', 'Ba lớp khăn mà vẫn run cầm cập: 我怕冷.', 'Three scarves, and still shivering: 我怕冷.', .95),
  tired: one(2, 'ivtired', 'Bạn này chỉ mệt thôi. Không ai nhắc tới.', 'This one is only tired. Nobody spoke of it.', .95),
  notime: one(3, 'ivnotime', 'Mơ ra biển, mà giấy tờ chất đống bên đồng hồ: 可我没有时间.', 'Dreaming of the beach, but the work is piled up by the clock: 可我没有时间.', .95),
};
const BUT_CALLS: Call[] = [
  { need: 'cold', words: ['怕'], short: 'l3s52_cold', full: 'l3s52_cold_not', meant: V('我怕冷: mình SỢ lạnh.', '我怕冷: I CAN’T STAND the cold.') },
  { need: 'notime', words: ['可'], short: 'l3s52_notime', full: 'l3s52_notime_not', meant: V('可我没有时间: NHƯNG mình không có thời gian.', '可我没有时间: BUT I have no time.') },
  { need: 'rain', words: ['可是'], short: 'l3s52_rain', full: 'l3s52_rain_not', meant: V('可是下雨了: NHƯNG trời mưa rồi.', '可是下雨了: BUT it has started to rain.') },
];

const turnB = { n: 0 }, GOOD_B = ['ivone', 'ivwalk', 'ivrain'] as const, BAD_B = ['ivgrab', 'cat', 'dog'] as const;
const FEW_ASKS: Errand[] = [
  { slots: [['大家', '我'], ['不要', '只要'], ['一张票', '十张票']], want: ['我', '只要', '一张票'], about: ['我', ONLY, '票'], line: lineOf('l3s52_one'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Quầy vé cứ đùn ra cả chồng! Nói rõ: MÌNH CHỈ CẦN MỘT TẤM VÉ!', 'The ticket window keeps pushing out a whole pile! Say it clearly: I ONLY WANT ONE TICKET!'), said: V('Đúng một tấm! Xe buýt thì hỏng mất rồi. Báo cho cô Lâm: MÌNH CHỈ CÓ THỂ ĐI BỘ!', 'Just the one! But the bus has broken down. Tell Lin: I CAN ONLY WALK!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 大家: 'Mọi người' }[got[0]]} ${{ 只要: 'chỉ cần', 不要: 'không cần' }[got[1]]} ${{ 一张票: 'một', 十张票: 'mười' }[got[2]]} tấm vé.`, `${{ 我: got[1] === '不要' ? 'I' : 'I', 大家: 'We all' }[got[0]]} ${{ 只要: 'only want', 不要: 'don’t want' }[got[1]]} ${{ 一张票: 'one ticket', 十张票: 'ten tickets' }[got[2]]}.`, [
      V('Cả đoàn kéo tới, chen nhau trước quầy! MÌNH là 我.', 'Everybody comes running, and squeezes up to the window! I is 我.'), V('Quầy vé đóng sập lại. CHỈ là 只, đọc zhǐ!', 'The window slams shut. ONLY is 只, said zhǐ!'), V('Vé tuôn ra ngập tới đầu gối Bát Giới! MỘT là 一.', 'Tickets pour out, up to Pigsy’s knees! ONE is 一.')], got, ['我', '只要', '一张票']) },
  { slots: [['火车', '我'], ['只能', '不能'], ['睡觉', '走路']], want: ['我', '只能', '走路'], about: ['我', '只能', '走路'], line: lineOf('l3s52_walk'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Xe buýt nằm im, bốc khói. Báo cho cô Lâm: MÌNH CHỈ CÓ THỂ ĐI BỘ!', 'The bus stands there and smokes. Tell Lin: I CAN ONLY WALK!'), said: V('Lên đường thôi! Mà kìa, mưa rơi lộp bộp rồi. Nói: MÌNH MUỐN ĐI, NHƯNG TRỜI MƯA RỒI!', 'Off you go! But look, the first drops are falling. Say: I WANT TO GO, BUT IT HAS STARTED TO RAIN!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 火车: 'Tàu hỏa' }[got[0]]} ${{ 只能: 'chỉ có thể', 不能: 'không thể' }[got[1]]} ${{ 走路: 'đi bộ', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我: 'I', 火车: 'The train' }[got[0]]} ${{ 只能: 'can only', 不能: 'can’t' }[got[1]]} ${{ 走路: 'walk', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Con tàu thò chân ra, đi lạch bạch khỏi đường ray! MÌNH là 我.', 'The train puts out two feet, and waddles off its rails! I is 我.'), V('Cô Lâm nhìn đôi chân bạn, lo lắng. CHỈ CÓ THỂ là 只能!', 'Lin looks at your legs, and is worried. CAN ONLY is 只能!'), V('Bạn gục xuống ngáy khò khò giữa đường. ĐI BỘ là 走路!', 'You drop down and snore in the middle of the road. To WALK is 走路!')], got, ['我', '只能', '走路']) },
  { slots: [['我不去', '我想去'], ['可是', '因为'], ['下雨了', '下班了']], want: ['我想去', '可是', '下雨了'], about: ['想', '可是', '下雨'], line: lineOf('l3s52_rain'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Biển đẹp thế kia, mà mưa mất rồi. Nói: MÌNH MUỐN ĐI, NHƯNG TRỜI MƯA RỒI!', 'The sea would be so nice, and now the rain. Say: I WANT TO GO, BUT IT HAS STARTED TO RAIN!'),
    gag: got => told(got.join(''), `Mình ${{ 我想去: 'muốn đi', 我不去: 'không đi' }[got[0]]}, ${{ 可是: 'nhưng', 因为: 'bởi vì' }[got[1]]} ${{ 下雨了: 'trời mưa', 下班了: 'tan làm' }[got[2]]} rồi.`, `I ${{ 我想去: 'want to go', 我不去: 'am not going' }[got[0]]}, ${{ 可是: 'but', 因为: 'because' }[got[1]]} ${{ 下雨了: 'it has started to rain', 下班了: 'work is over' }[got[2]]}.`, [
      V('Cô Lâm cất luôn cái phao. MUỐN ĐI là 想去!', 'Lin puts the swim ring away for good. To WANT TO GO is 想去!'), V('Cô Lâm gãi đầu, nghe chẳng ra đầu đuôi. NHƯNG là 可是!', 'Lin scratches her head, and can make nothing of it. BUT is 可是!'), V('Bát Giới vứt chổi, đòi lương ngay! TRỜI MƯA là 下雨.', 'Pigsy drops the broom and asks for his wages! To RAIN is 下雨.')], got, ['我想去', '可是', '下雨了']) },
];

/** The two lamps, tried one after the other in any order: without a card, and with nothing but a card. */
type Try = 'acord' | 'acard' | 'bpress' | 'bcard';
const tries = new Set<Try>(), TRIES: { id: Try; button: Both; tells: Both }[] = [
  { id: 'acord', button: V('Đèn xanh: kéo dây, không thẻ', 'Green lamp: pull the cord, no card'), tells: V('SÁNG! Đèn xanh không có thẻ vẫn bật được bằng dây. Vậy thẻ không phải thứ BẮT BUỘC.', 'LIGHT! The green lamp turns on by its cord, with no card at all. So it does not NEED a card.') },
  { id: 'acard', button: V('Đèn xanh: chỉ đút thẻ', 'Green lamp: a card alone'), tells: V('SÁNG! Đút thẻ vào là đèn xanh bật ngay. Có thẻ là ĐỦ rồi.', 'LIGHT! In goes the card, and the green lamp is on. A card is ENOUGH.') },
  { id: 'bpress', button: V('Đèn tím: bấm nút, không thẻ', 'Purple lamp: press the switch, no card'), tells: V('Tối om. Đèn tím mà không có thẻ thì bấm mỏi tay cũng vô ích. Thẻ là BẮT BUỘC!', 'Dark. With no card, the purple lamp takes no notice of the switch. It NEEDS a card!') },
  { id: 'bcard', button: V('Đèn tím: chỉ đút thẻ', 'Purple lamp: a card alone'), tells: V('Vẫn tối. Đèn tím có thẻ rồi mà chưa bấm nút. Một mình cái thẻ thì CHƯA ĐỦ.', 'Still dark. The purple lamp has its card, but nobody pressed the switch. A card alone is NOT ENOUGH.') },
];
const layTries = (): void => { clearCloth(); TRIES.forEach((t, i) => show(`iv${t.id}${tries.has(t.id) ? 't' : ''}` as Thing, X4[i], .1, .95)); };
const testLamps = (): Step => ({
  who: 'villager', name: () => LIN, label: V('Thử hai cái đèn', 'Try the two lamps'), next: 'l3s52b_rules', max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf('l3s52_any'),
  say: V('Hai cái đèn đồ chơi, hai quy tắc! Đèn xanh có khe thẻ và sợi dây. Đèn tím có khe thẻ và nút bấm. Thử cả bốn cách, xem cách nào sáng!', 'Two toy lamps, and two rules! The green one has a slot and a cord. The purple one has a slot and a switch. Try all four ways, and see which light up!'),
  after: V('Đèn xanh: có thẻ là đủ, 只要. Đèn tím: thiếu thẻ thì không xong, 只有, và còn phải bấm nút nữa!', 'The green lamp: a card is enough, 只要. The purple one: nothing works without a card, 只有, and it wants the switch as well!'),
  enter: () => { place(-2.8, 5.2); q.look = 0; tries.clear(); layTries(); },
  go: () => TRIES.map((t, i): Target => ({ x: X4[i], z: 1.3, reach: .95, y: 4, id: t.id, button: t.button, poor: tries.has(t.id), act: () => {
    tries.add(t.id); layTries(); const lit = t.id[0] === 'a'; burst(X4[i], 2.6, .4, lit ? 40 : 14, lit ? GOLD : GREY);
    if (tries.size === TRIES.length) { solved(lineOf('l3s52_any')); return; }
    if (lit) sfx.good(); else sfx.thud(); q.msg = t.tells; paint();
  } })),
});

const RULE = {
  la: { what: 'ivla', button: V('Đèn xanh: thẻ hoặc dây', 'The green lamp: a card or the cord') }, lb: { what: 'ivlb', button: V('Đèn tím: thẻ và nút', 'The purple lamp: a card and the switch') }, lc: { what: 'ivlc', button: V('Đèn vàng: chỉ có nút', 'The yellow lamp: a switch only') }, ld: { what: 'ivld', button: V('Đèn xám: hỏng', 'The grey lamp: broken') },
  knone: { what: 'ivknone', button: V('Khay không có thẻ', 'The tray with no card') }, kone: { what: 'ivkone', button: V('Khay một thẻ', 'The tray with one card') }, ktwo: { what: 'ivktwo', button: V('Khay hai thẻ', 'The tray with two cards') }, kthree: { what: 'ivkthree', button: V('Khay ba thẻ', 'The tray with three cards') },
} as const;
type Rule = keyof typeof RULE;
const misruled = (meant: Both) => (got: string): Both => both({
  la: V('Đèn xanh kéo dây cũng sáng, không cần thẻ!', 'The green lamp also lights by its cord, with no card!'), lb: V('Đèn tím có thẻ rồi vẫn tối, còn phải bấm nút!', 'The purple lamp stays dark with a card alone: it wants the switch too!'), lc: V('Đèn vàng làm gì có khe thẻ!', 'The yellow lamp has no slot for a card at all!'), ld: V('Đèn xám hỏng rồi, thẻ nào cũng vô ích.', 'The grey lamp is broken. No card can help it.'),
  knone: V('Khay này trống trơn.', 'This tray is empty.'), kone: V('Khay này có một thẻ.', 'This tray has one card.'), ktwo: V('Khay này có hai thẻ, thừa một!', 'This tray has two cards, one too many!'), kthree: V('Khay này có tận ba thẻ!', 'This tray has all of three cards!'),
}[got as Rule], meant);

const TWO: Record<string, Step> = {
  l3s52b_intro: paper(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s52_onlyhe', next: 'l3s52b_teach1', watch: ROOM,
    enter: () => { fresh(); crowd('ivonlyhe', .85, ['', 'wave', '']); },
    text: () => V('Cô Lâm mở hộp màn trập, mà khách mới chỉ có một người tới. “Tốt, mình có thời gian,” cô nói. “Có những thứ một mình đã ĐỦ. Có những thứ KHÔNG THỂ THIẾU, mà vẫn chưa đủ. Màn trập phải biết phân biệt!”', 'Lin opens the box with the shutter. Only one guest has come so far. “Good, that gives us time,” she says. “Some things are ENOUGH all by themselves. Some things are NEEDED, and are still not enough. A shutter has to know which is which!”'),
  }))),
  l3s52b_teach1: paper(teach({
    who: 'sandy', next: 'l3s52b_read',
    list: [
      { ch: '有', word: '只有', only: [2, 3, 4, 5], say: V('Viết 月 ở dưới: 有, có. Thêm 只, chỉ: 只有, CHỈ CÓ!', 'Write 月 below: 有, to have. With 只, only: 只有, ONLY!'), does: alone('ivonlyhe') },
      { ch: '只', word: ONLY, say: V('Một mình nó thôi: 只 đọc zhǐ, CHỈ! Đọc zhī thì là đếm con vật: 一只猫. Hai chữ giống hệt, hai nghĩa.', 'Now all by itself: 只, said zhǐ, ONLY! Said zhī it counts animals: 一只猫. The same character, two words.'), does: alone('ivone') },
      { ch: '能', word: '只能', only: PARTS.能, say: V('Viết hai cái thìa 匕 bên phải: 能, có thể. 只能, CHỈ CÓ THỂ!', 'Write the two spoons 匕 on the right: 能, can. 只能, CAN ONLY!'), does: alone('ivwalk') },
      { ch: '是', word: '只是', only: PARTS.是, say: V('Viết mặt trời 日 ở trên: 是, là. 只是, CHỈ LÀ, không có gì hơn!', 'Write the sun 日 on top: 是, to be. 只是, JUST, and nothing more!'), does: alone('ivtired') },
    ],
    after: V('Bốn từ, một chữ 只: chỉ, chỉ có, chỉ có thể, chỉ là!', 'Four words with one 只: only, only have, can only, just!'),
  })),
  l3s52b_read: paper(readTo({
    who: 'sandy', name: V('Giấy nhắn của khách', 'A note from a guest'), label: V('Đọc rồi tới đúng cảnh', 'Read and go there'), button: V('Cảnh này', 'This scene'), words: ['只有', ONLY, '只能', '只是'], row: FEW, next: 'l3s52b_hear1',
    say: V('Khách tới trễ gửi giấy nhắn. Đọc từng tờ, rồi tới đúng cảnh!', 'The guests who are late have sent notes. Read each one, and go to the right scene!'),
    after: V('Ra là vậy! Mà họ còn gọi điện nữa kìa.', 'So that is why! And now they are calling as well.'),
    notices: [
      { line: 'l3s52_walk', words: ['只能'], need: 'walk', meant: TOLD_B.walk, said: V('Đúng, xe hỏng nên đi bộ! Tờ tiếp theo.', 'Right, no bus, so on foot! Next note.') },
      { line: 'l3s52_onlyhe', words: ['只有'], need: 'onlyhe', meant: TOLD_B.onlyhe, said: V('Đúng, một người giữa năm ghế! Tờ tiếp theo.', 'Right, one person and five chairs! Next note.') },
      { line: 'l3s52_tired', words: ['只是'], need: 'tired', meant: TOLD_B.tired, said: V('Đúng, chỉ mệt thôi! Còn một tờ.', 'Right, just tired! One left.') },
      { line: 'l3s52_one', words: [ONLY], need: 'one', meant: TOLD_B.one, said: V('', '') },
    ],
  })),
  l3s52b_hear1: paper(hearFour({
    row: moved(FEW, ['one', 'tired', 'onlyhe', 'walk']), calls: FEW_CALLS, next: 'l3s52b_ink1', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Điện thoại reo liên tục. Câu nào cũng có 只, nên phải nghe cho hết!', 'The phone never stops. There is a 只 in every sentence, so listen to the end!'),
    after: V('Bốn chữ 只 mà bạn không lẫn chữ nào!', 'Four times 只, and you did not mix up any of them!'),
  })),
  l3s52b_ink1: paper(mend({
    who: 'tripitaka', words: ['只有', ONLY, '只能', '只是'], trace: true, hide: true, next: 'l3s52b_teach2',
    get only() { return { 能: PARTS.能, 是: PARTS.是, ...gaps({ 有: [2, 3, 4, 5], 只: [0, 1, 2, 3, 4] }) }; },
    holes: [
      { hz: '只有他来了', at: 1, caption: V('chỉ có cậu ấy tới', 'only he came'), line: '只有' },
      { hz: '只要一张票', at: 0, caption: V('chỉ cần một tấm vé', 'only one ticket'), line: ONLY },
      { hz: '我只能走路', at: 2, caption: V('mình chỉ có thể đi bộ', 'I can only walk'), line: '只能' },
      { hz: '我只是累了', at: 2, caption: V('mình chỉ mệt thôi', 'I am just tired'), line: '只是' },
    ],
    say: i => [V('Giấy nhắn ướt mưa, nhòe hết cả! “Chỉ có cậu ấy tới”: thiếu 有.', 'The notes got wet in the rain! “Only he came”: 有 is missing.'), V('“Chỉ cần một tấm vé”: thiếu 只.', '“Only one ticket”: 只 is missing.'), V('“Mình chỉ có thể đi bộ”: thiếu 能.', '“I can only walk”: 能 is missing.'), V('“Mình chỉ mệt thôi”: thiếu 是.', '“I am just tired”: 是 is missing.')][i],
    after: V('Rõ ràng rồi. Nhưng có người muốn tới, NHƯNG...', 'They can be read again. But some would like to come, BUT...'),
  })),
  l3s52b_teach2: paper(teach({
    who: 'tripitaka', next: 'l3s52b_signs',
    list: [
      { ch: '可', word: '可', say: V('Năm nét: 可, như trong 可以. Đứng một mình đầu vế sau: NHƯNG!', 'Five strokes: 可, as in 可以. By itself, at the start of the second half: BUT!'), does: alone('ivnotime') },
      { ch: '是', word: '可是', only: PARTS.是, say: V('Viết mặt trời 日 lên 是. 可是, cũng là NHƯNG, hay gặp nhất khi nói!', 'Write the sun 日 on 是. 可是, BUT again, and the one you hear most!'), does: alone('ivrain') },
      { ch: '怕', word: '怕', only: PARTS.怕, say: V('Trái tim 忄 ở bên trái. Viết 白, trắng: tim đập, mặt trắng bệch. 怕, SỢ!', 'The heart 忄 is on the left. Write 白, white: a pounding heart and a white face. 怕, to FEAR!'), does: alone('ivcold') },
    ],
    after: V('害怕 là sợ hãi. 怕 dùng cho cả chuyện nhỏ: 怕冷, sợ lạnh!', '害怕 is to be scared. 怕 does for small things too: 怕冷, can’t stand the cold!'),
  })),
  l3s52b_signs: paper(impostor({
    who: 'sandy', words: ['可', '可是', '怕', '只有'], next: 'l3s52b_hear2',
    say: V('Bàn tay máy lại treo biển, lại nhầm một tấm. Tấm nào?', 'The mechanical hand has been at the captions again, and one is wrong. Which?'),
    after: V('Biển đúng cả. Bàn tay máy hứa lần sau sẽ hỏi trước!', 'All the captions are right. The mechanical hand promises to ask next time!'),
    rounds: [
      { said: V('Đúng! Cửa sổ đầy mưa: 可是下雨了. Thêm lượt nữa.', 'Right! A window full of rain: 可是下雨了. Once more.'), stands: [
        { hz: '只有他', under: thing('ivonlyhe', .95), no: V('Một người giữa năm ghế: 只有他 đúng rồi.', 'One person and five chairs: 只有他 is right.'), words: ['只有'] },
        { hz: '我怕冷', under: thing('ivcold', .95), no: V('Ba lớp khăn vẫn run: 我怕冷 đúng rồi.', 'Three scarves, still shivering: 我怕冷 is right.'), words: ['怕'] },
        { hz: '可我很忙', under: thing('ivrain', .95), lies: true, truth: '可是下雨了', words: ['可', '可是'] },
      ] },
      { said: V('Đúng! Run cầm cập: 我怕冷. Lượt cuối.', 'Right! All that shivering: 我怕冷. Last one.'), stands: [
        { hz: '只有他', under: thing('ivcold', .95), lies: true, truth: '我怕冷', words: ['只有', '怕'] },
        { hz: '可是下雨了', under: thing('ivrain', .95), no: V('Cửa sổ đầy mưa: 可是下雨了 đúng rồi.', 'A window full of rain: 可是下雨了 is right.'), words: ['可是'] },
        { hz: '可我很忙', under: thing('ivnotime', .95), no: V('Giấy tờ chất đống: 可我很忙 đúng rồi.', 'A pile of work: 可我很忙 is right.'), words: ['可'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '可是下雨了', under: thing('ivrain', .95), no: V('Cửa sổ đầy mưa: 可是下雨了 đúng rồi.', 'A window full of rain: 可是下雨了 is right.'), words: ['可是'] },
        { hz: '我怕冷', under: thing('ivnotime', .95), lies: true, truth: '可我很忙', words: ['怕', '可'] },
        { hz: '只有他', under: thing('ivonlyhe', .95), no: V('Một người giữa năm ghế: 只有他 đúng rồi.', 'One person and five chairs: 只有他 is right.'), words: ['只有'] },
      ] },
    ],
  })),
  l3s52b_hear2: paper(hearFour({
    row: BUTS, calls: BUT_CALLS, next: 'l3s52b_say', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('“Muốn tới lắm, NHƯNG...” Vì sao? Nghe rồi tới đúng cảnh!', '“I would love to, BUT...” But what? Listen, and go to the right scene!'),
    after: V('Ai cũng có lý do riêng, và bạn hiểu hết!', 'Everybody has a reason, and you understood them all!'),
  })),
  l3s52b_say: paper(counted(() => { turnB.n = 0; }, errands(beside(asking(turnB, ['ivone', 'ivwalk', 'ivrain'])), {
    who: 'wukong', words: ['我', ONLY, '票', '只能', '走路', '想', '可是', '下雨'], whole: true, next: 'l3s52b_ink2',
    after: V('Cô Lâm ghi lại hết, nhưng cây bút hết mực giữa chừng!', 'Lin wrote it all down, but her pen ran dry halfway!'), rounds: FEW_ASKS,
  }))),
  l3s52b_ink2: paper(mend({
    who: 'tripitaka', words: ['可', '可是', '怕'], hide: true, next: 'l3s52b_test',
    get only() { return { 是: PARTS.是, 怕: PARTS.怕, ...gaps({ 可: [1, 2, 3, 4] }) }; },
    holes: [
      { hz: '可我没有时间', at: 0, caption: V('nhưng mình không có thời gian', 'but I have no time'), line: '可' },
      { hz: '可是下雨了', at: [0, 1], caption: V('nhưng trời mưa rồi', 'but it has started to rain'), line: '可是' },
      { hz: '我怕冷', at: 1, caption: V('mình sợ lạnh', 'I can’t stand the cold'), line: '怕' },
    ],
    say: i => [V('Điền từ trí nhớ! “Nhưng mình không có thời gian”: 可.', 'From memory! “But I have no time”: 可.'), V('“Nhưng trời mưa rồi”: 可, rồi 是.', '“But it has started to rain”: 可, then 是.'), V('“Mình sợ lạnh”: 怕.', '“I can’t stand the cold”: 怕.')][i],
    after: V('Xong! Giờ cô Lâm bày hai cái đèn đồ chơi ra bàn để thử quy tắc.', 'Done! And now Lin puts two toy lamps on the table, to try out a rule.'),
  })),
  l3s52b_test: paper(testLamps()),
  l3s52b_rules: paper(sorting({
    words: ['只要', '只有', ONLY], next: 'l3s52b_pig', name: () => LIN, label: V('Nghe quy tắc, tìm đúng đèn', 'Hear the rule, find the lamp'), prop: id => RULE[id as Rule].what, button: id => RULE[id as Rule].button,
    say: () => V('Cô Lâm đọc quy tắc. Có thẻ là ĐỦ, hay thẻ là thứ KHÔNG THỂ THIẾU? Nghe rồi tới đúng cái đèn!', 'Lin reads out a rule. Is a card ENOUGH, or is it what the lamp CANNOT DO WITHOUT? Listen, and go to the right lamp!'),
    after: V('Hai quy tắc, đèn nào ra đèn nấy! Cô Lâm gật gù: “Đèn thì chỉ cần thẻ. Còn chụp người thì phải HỎI đã.”', 'Two rules, each with its own lamp! Lin nods: “Cards will do for lamps. For people, one has to ASK.”'),
    hung: [['lc', 'la', 'ld', 'lb'], ['lb', 'ld', 'la', 'lc'], ['ktwo', 'kthree', 'kone', 'knone']],
    lines: [
      { need: 'la', words: ['只要'], key: 'l3s52_any', wrong: misruled(V('只要有卡就能开: CHỈ CẦN có thẻ là bật được. Thẻ là đủ!', '只要有卡就能开: AS LONG AS there is a card, it turns on. A card is enough!')), next: V('Đúng đèn xanh, thẻ là đủ! Đèn đổi chỗ, nghe quy tắc kia.', 'The green lamp: a card is enough! The lamps change places, and here is the other rule.') },
      { need: 'lb', words: ['只有'], key: 'l3s52_need', wrong: misruled(V('只有拿到卡才能开: PHẢI CÓ thẻ thì mới bật được. Không thẻ thì đừng hòng!', '只有拿到卡才能开: ONLY with a card can it turn on. No card, no light!')), next: V('Đúng đèn tím, thiếu thẻ là không xong! Giờ cô Lâm lấy thẻ. Mấy cái?', 'The purple lamp: nothing without a card! And now Lin wants cards. How many?') },
      { need: 'kone', words: [ONLY], key: 'l3s52_card', wrong: misruled(V('我只要一张卡: tôi CHỈ cần MỘT tấm thẻ!', '我只要一张卡: I ONLY want ONE card!')) },
    ],
  })),
  l3s52b_pig: paper(readable(lies({
    words: ['怕', '只有', '只能', '可是'], next: 'l3s52b_end',
    say: V('Lượt hai: các cảnh đã đổi chỗ, và Bát Giới kể lại chuyện của khách. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the scenes have changed places, and Pigsy tells the guests’ stories. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo mình chỉ hơi đói một chút. Cái bánh cả mâm biến mất.', 'Pigsy says he is just a little hungry. A whole tray of cakes has gone.'),
    rounds: [
      { line: lineOf('l3s52_cold'), honest: false, words: ['怕'], no: V('Bạn này chỉ mệt, có run rẩy gì đâu: không phải 我怕冷!', 'This one is only tired, and does not shiver at all: no 我怕冷!'), scene: () => show('ivtired', 1.4, .1) },
      { line: lineOf('l3s52_onlyhe'), honest: true, words: ['只有'], no: V('Năm cái ghế, một người: 只有他来了 là đúng!', 'Five chairs, one person: 只有他来了 is true!'), scene: () => show('ivonlyhe', 1.4, .1) },
      { line: lineOf('l3s52_walk'), honest: true, words: ['只能'], no: V('Xe buýt bị gạch chéo, chỉ còn đôi chân: 我只能走路 là đúng!', 'The bus is crossed out, only feet are left: 我只能走路 is true!'), scene: () => show('ivwalk', 1.4, .1) },
      { line: lineOf('l3s52_rain'), honest: false, words: ['可是'], no: V('Đâu có mưa! Đây là đống giấy tờ bên cái đồng hồ: 可我没有时间.', 'There is no rain! This is a pile of work beside a clock: 可我没有时间.'), scene: () => show('ivnotime', 1.4, .1) },
    ],
  }))),
  l3s52b_end: paper({
    who: 'wukong', read: true, apart: true, next: 'l3s52c_intro', watch: () => ROOM, card: () => wonCard(ASK_B, g),
    enter: () => { crowd('ivlb', .85, ['cheer', 'cheer', '']); tomorrow(...ASK_B); sfx.win(); },
    say: V('Đủ là một chuyện, không thể thiếu là chuyện khác. Màn trập của cô Lâm không thể thiếu một thứ: người ta phải nói ĐƯỢC. Nghỉ ở đây hay đi hỏi khách luôn?', 'Enough is one thing, and needed is another. What Lin’s shutter needs is this: somebody has to say YES. Rest here, or go and ask the guests?'),
  }),
};

// ---- Chapter 52C: Ask first --------------------------------------------------------------------------------------------------------------------
const YESNO: Row = {
  okay: one(0, 'ivokay', 'Soi gương, đội thử cái mũ lệch: 这样行吗?', 'A crooked hat before the mirror: 这样行吗?', .95),
  notyet: one(1, 'ivnotyet', 'Tóc còn dựng ngược, bàn tay chặn lại: 现在还不行.', 'Hair on end, and a hand that says stop: 现在还不行.', .95),
  map: one(2, 'ivmap', 'Đây là tấm bản đồ. Không ai nhắc tới nó.', 'This is a map. Nobody spoke of it.', .95),
  nowait: one(3, 'ivnowait', 'Vẫy tay cho xe chạy trước: 不用等我.', 'Waving the bus on: 不用等我.', .95),
};
const TOLD_C = {
  notyet: V('Câu này là 现在还不行: bây giờ vẫn CHƯA ĐƯỢC.', 'It says 现在还不行: that WON’T DO yet.'), nowait: V('Câu này là 不用等我: KHÔNG CẦN đợi mình.', 'It says 不用等我: NO NEED to wait for me.'), okay: V('Câu này là 这样行吗: thế này ĐƯỢC không?', 'It says 这样行吗: is this ALL RIGHT?'),
};
const YESNO_CALLS: Call[] = [
  { need: 'nowait', words: ['不用'], short: 'l3s52_nowait', full: 'l3s52_nowait_not', meant: TOLD_C.nowait },
  { need: 'okay', words: ['行'], short: 'l3s52_okay', full: 'l3s52_okay_not', meant: TOLD_C.okay },
  { need: 'notyet', words: ['不行'], short: 'l3s52_notyet', full: 'l3s52_notyet_not', meant: TOLD_C.notyet },
];
const HELP: Row = {
  how: one(0, 'ivhow', 'Kéo, bút hay keo dán, bạn muốn dùng gì: 你想怎样做?', 'Scissors, a pencil or glue, which way will it be: 你想怎样做?', .95),
  map: one(1, 'ivmap', 'Bản đồ chỉ đúng đường tới lá cờ: 很有用.', 'A map that leads right to the flag: 很有用.', .95),
  nowait: one(2, 'ivnowait', 'Đây là chuyến xe chạy trước. Không ai nhắc tới.', 'This is the bus that goes ahead. Nobody spoke of it.', .95),
  what: one(3, 'ivwhat', 'Túi trống không, hai tay ôm đầu: 怎么办?', 'Empty pockets, and both hands on the head: 怎么办?', .95),
};
const HELP_CALLS: Call[] = [
  { need: 'what', words: ['怎么办'], short: 'l3s52_what', full: 'l3s52_what_not', meant: V('怎么办: LÀM SAO bây giờ?', '怎么办: WHAT SHALL I DO?') },
  { need: 'map', words: ['有用'], short: 'l3s52_map', full: 'l3s52_map_not', meant: V('这张地图很有用: tấm bản đồ này rất CÓ ÍCH.', '这张地图很有用: this map is very USEFUL.') },
  { need: 'how', words: ['怎样'], short: 'l3s52_how', full: 'l3s52_how_not', meant: V('你想怎样做: bạn muốn làm THẾ NÀO?', '你想怎样做: HOW do you want to do it?') },
];

const turnC = { n: 0 }, GOOD_C = ['ivnowait', 'ivhow', 'ivmap'] as const, BAD_C = ['cat', 'dog', 'ivgrab'] as const;
const ASK_ASKS: Errand[] = [
  { slots: [['只能', '不用'], ['找', '等'], ['我', '老师']], want: ['不用', '等', '我'], about: ['不用', '等', '我'], line: lineOf('l3s52_nowait'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Bạn phải quay lại lấy phim, mà xe thì sắp chạy. Gọi với theo: KHÔNG CẦN ĐỢI MÌNH!', 'You must go back for the film, and the bus is about to leave. Call out: NO NEED TO WAIT FOR ME!'), said: V('Xe chạy, ai cũng vẫy tay. Bác lái đò muốn trang trí khung ảnh. Hỏi bác: BẠN MUỐN LÀM THẾ NÀO?', 'Off goes the bus, and they all wave. The ferryman wants to decorate the frame. Ask: HOW DO YOU WANT TO DO IT?'),
    gag: got => told(got.join(''), `${{ 不用: 'Không cần', 只能: 'Chỉ có thể' }[got[0]]} ${{ 等: 'đợi', 找: 'tìm' }[got[1]]} ${{ 我: 'mình', 老师: 'thầy cô' }[got[2]]}.`, `${{ 不用: 'No need to', 只能: 'You can only' }[got[0]]} ${{ 等: 'wait for', 找: 'look for' }[got[1]]} ${{ 我: 'me', 老师: 'the teacher' }[got[2]]}.`, [
      V('Cả xe tắt máy, ngồi khoanh tay. KHÔNG CẦN là 不用!', 'The whole bus switches off and sits there. NO NEED TO is 不用!'), V('Mọi người xuống xe, bới tung các bụi cây! ĐỢI là 等.', 'They all get off and search the bushes! To WAIT is 等.'), V('Cô Lâm chạy ra: “Đợi tôi à?” MÌNH là 我!', 'Lin comes running: “Wait for me?” ME is 我!')], got, ['不用', '等', '我']) },
  { slots: [['你', '猫'], ['想', '怕'], ['怎样睡', '怎样做']], want: ['你', '想', '怎样做'], about: ['你', '想', '怎样'], line: lineOf('l3s52_how'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Kéo, bút hay keo dán? Để bác lái đò tự quyết. Hỏi: BẠN MUỐN LÀM THẾ NÀO?', 'Scissors, a pencil or glue? Let the ferryman decide. Ask: HOW DO YOU WANT TO DO IT?'), said: V('Bác lái đò chọn bút, vẽ một con sóng! Cô Lâm khoe tấm bản đồ. Khen đi: TẤM BẢN ĐỒ NÀY RẤT CÓ ÍCH!', 'The ferryman picks the pencil, and draws a wave! Lin holds up her map. Say: THIS MAP IS VERY USEFUL!'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 猫: 'Con mèo' }[got[0]]} ${{ 想: 'muốn', 怕: 'sợ' }[got[1]]} ${{ 怎样做: 'làm', 怎样睡: 'ngủ' }[got[2]]} thế nào?`, `How ${{ 你: 'do you', 猫: 'does the cat' }[got[0]]} ${{ 想: 'want to', 怕: 'fear to' }[got[1]]} ${{ 怎样做: 'do it', 怎样睡: 'sleep' }[got[2]]}?`, [
      V('Con mèo giẫm lên keo, in chân khắp khung ảnh. BẠN là 你!', 'The cat steps in the glue, and prints its paws all over the frame. YOU is 你!'), V('Bác lái đò giật mình, giấu cây kéo ra sau lưng. MUỐN là 想!', 'The ferryman is startled, and hides the scissors. To WANT is 想!'), V('Bác lái đò ngả lưng ngủ mất. LÀM là 做!', 'The ferryman lies down for a nap. To DO is 做!')], got, ['你', '想', '怎样做']) },
  { slots: [['这只猫', '这张地图'], ['很', '不'], ['好吃', '有用']], want: ['这张地图', '很', '有用'], about: ['地图', '很', '有用'], line: lineOf('l3s52_map'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Nhờ bản đồ của cô Lâm mà khách không ai lạc. Khen: TẤM BẢN ĐỒ NÀY RẤT CÓ ÍCH!', 'Thanks to Lin’s map, no guest got lost. Say: THIS MAP IS VERY USEFUL!'),
    gag: got => told(got.join(''), `${{ 这张地图: 'Tấm bản đồ', 这只猫: 'Con mèo' }[got[0]]} này ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 有用: 'có ích', 好吃: 'ngon' }[got[2]]}.`, `This ${{ 这张地图: 'map', 这只猫: 'cat' }[got[0]]} is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 有用: 'useful', 好吃: 'tasty' }[got[2]]}.`, [
      V('Con mèo nhìn bạn, không rõ nên vui hay nên chạy. TẤM BẢN ĐỒ là 这张地图!', 'The cat looks at you, and wonders if it should be proud or run. The MAP is 这张地图!'), V('Cô Lâm lặng lẽ cuộn bản đồ lại. RẤT là 很!', 'Lin quietly rolls up her map. VERY is 很!'), V('Bát Giới xé một góc bản đồ, nhai thử. CÓ ÍCH là 有用!', 'Pigsy tears off a corner of the map and chews it. USEFUL is 有用!')], got, ['这张地图', '很', '有用']) },
];

const ANSWER = {
  open: { what: 'ivopen', button: V('Mở màn trập', 'Open the shutter') }, curtain: { what: 'ivcurtain', button: V('Kéo rèm, đưa đèn', 'Draw the curtain, offer the lamp') },
  wait: { what: 'ivwait', button: V('Để yên, chờ', 'Keep it shut, and wait') }, press: { what: 'ivpress', button: V('Để bàn tay máy bấm', 'Let the mechanical hand press') },
} as const;
type Answer = keyof typeof ANSWER;
/** What a wrong answer to a guest leads to. Whatever it is, no picture is taken: the shutter closes again before it can. */
const rash = (told: Record<Exclude<Answer, 'press'>, Both>, meant: Both) => (got: string): Both => both(got === 'press' ? V('Bàn tay máy bấm trước, hỏi sau! May mà cô Lâm kịp che ống kính.', 'The mechanical hand presses first and asks later! Lin covers the lens just in time.') : told[got as Exclude<Answer, 'press'>], meant);
/** Who stands before the shutter, round by round: the Word-Eater says nothing, Lin says yes, the ferryman would rather not, and Lin changes her mind. */
const guests = (r: number): void => {
  const who = [2, 0, 1, 0][r]; lin(-2.8, -1.7, { r: .1, mood: r === 1 ? 'cheer' : r === 3 ? 'wave' : '' }); ferryman(2.8, -1.7, { r: -.1, mood: who === 1 ? 'wave' : '' }); it(0, -1.4, { mood: r > 0 ? 'cheer' : '' });
};

const THREE: Record<string, Step> = {
  l3s52c_intro: paper(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s52_ask', next: 'l3s52c_teach1', watch: ROOM,
    enter: () => { fresh(); crowd('ivwait', .85, ['wave', '', '']); },
    text: () => V('Cô Lâm lắp màn trập mới, rồi dặn: “Trước mỗi tấm ảnh phải hỏi: 你想照相吗? Người ta gật thì mở. Người ta lắc thì kéo rèm. Còn người ta IM LẶNG thì sao?” Cả phòng nhìn nhau.', 'Lin fits the new shutter, and explains: “Before every picture, we ask: 你想照相吗? At a yes, it opens. At a no, we draw the curtain. And what if somebody says NOTHING?” They all look at each other.'),
  }))),
  l3s52c_teach1: paper(teach({
    who: 'sandy', next: 'l3s52c_read',
    list: [
      { ch: '行', word: '不行', only: [3, 4, 5], say: V('Bước chân 彳 ở bên trái, viết nốt bên phải: 行, được. Thêm 不: 不行, KHÔNG ĐƯỢC!', 'A step 彳 on the left, write the right side: 行, all right. With 不: 不行, it WON’T DO!'), does: alone('ivnotyet') },
      { ch: '用', word: '不用', say: V('Năm nét: 用, dùng. 不用, KHÔNG CẦN! Nghe kỹ: bú yòng, 不 lên giọng.', 'Five strokes: 用, to use. 不用, NO NEED! Listen: bú yòng, the 不 goes up.'), does: alone('ivnowait') },
      { ch: '行', word: '行', say: V('Giờ viết cả chữ, sáu nét: 行! Người ta hỏi, bạn gật: ĐƯỢC!', 'Now the whole character, six strokes: 行! Somebody asks, and you nod: ALL RIGHT!'), does: alone('ivokay') },
    ],
    after: V('不行 là không được. 不用 là không cần. Khác nhau xa đấy!', '不行 is: that won’t do. 不用 is: no need. They are not the same at all!'),
  })),
  l3s52c_read: paper(readTo({
    who: 'sandy', name: V('Thẻ trả lời', 'An answer card'), label: V('Đọc rồi tới đúng cảnh', 'Read and go there'), button: V('Cảnh này', 'This scene'), words: ['不行', '不用', '行'], row: YESNO, next: 'l3s52c_hear1',
    say: V('Cô Lâm làm mấy tấm thẻ trả lời. Đọc từng tấm, rồi tới đúng cảnh!', 'Lin has made some answer cards. Read each one, and go to the scene that it belongs to!'),
    after: V('Thẻ nào cũng rõ. Giờ nghe người ta nói thật!', 'The cards are clear. Now for people who really say it!'),
    notices: [
      { line: 'l3s52_notyet', words: ['不行'], need: 'notyet', meant: TOLD_C.notyet, said: V('Đúng, tóc còn dựng ngược! Tấm tiếp theo.', 'Right, with hair like that! Next card.') },
      { line: 'l3s52_nowait', words: ['不用'], need: 'nowait', meant: TOLD_C.nowait, said: V('Đúng, xe cứ chạy đi! Còn một tấm.', 'Right, the bus may go! One card left.') },
      { line: 'l3s52_okay', words: ['行'], need: 'okay', meant: TOLD_C.okay, said: V('', '') },
    ],
  })),
  l3s52c_hear1: paper(hearFour({
    row: moved(YESNO, ['nowait', 'map', 'okay', 'notyet']), calls: YESNO_CALLS, next: 'l3s52c_ink1', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('行, 不行 hay 不用? Nghe kỹ rồi tới đúng cảnh!', '行, 不行 or 不用? Listen well, and go to the right scene!'),
    after: V('Được, không được, không cần: bạn phân biệt được hết!', 'All right, won’t do, no need: you can tell them apart!'),
  })),
  l3s52c_ink1: paper(mend({
    who: 'tripitaka', words: ['不行', '不用', '行'], trace: true, hide: true, next: 'l3s52c_teach2',
    get only() { return gaps({ 不: [0, 1, 2, 3], 用: [0, 1, 2, 3, 4], 行: [3, 4, 5] }); },
    holes: [
      { hz: '现在还不行', at: 3, caption: V('bây giờ vẫn chưa được', 'not yet'), line: '不行' },
      { hz: '不用等我', at: 1, caption: V('không cần đợi mình', 'no need to wait for me'), line: '不用' },
      { hz: '这样行吗', at: 2, caption: V('thế này được không', 'is this all right'), line: '行' },
    ],
    say: i => [V('Bàn tay máy đóng dấu đè lên thẻ! “Bây giờ vẫn chưa được”: thiếu 不.', 'The mechanical hand stamped right over the cards! “Not yet”: 不 is missing.'), V('“Không cần đợi mình”: thiếu 用.', '“No need to wait for me”: 用 is missing.'), V('“Thế này được không”: thiếu 行.', '“Is this all right”: 行 is missing.')][i],
    after: V('Thẻ đọc được rồi. Mà nếu người ta bí, không biết trả lời thế nào?', 'The cards can be read again. But what if somebody does not know what to say?'),
  })),
  l3s52c_teach2: paper(teach({
    who: 'tripitaka', next: 'l3s52c_signs',
    list: [
      { ch: '办', word: '怎么办', only: PARTS.办, say: V('Sức 力 ở giữa, viết hai chấm hai bên, mồ hôi rơi: 办, lo liệu. 怎么办, LÀM SAO ĐÂY!', 'Strength 力 in the middle, write a drop of sweat on either side: 办, to handle. 怎么办, WHAT TO DO!'), does: alone('ivwhat') },
      { ch: '样', word: '怎样', only: PARTS.样, say: V('Cây 木 ở bên trái, viết con dê 羊: 样, kiểu. 怎样, THẾ NÀO!', 'A tree 木 on the left, write the sheep 羊: 样, a manner. 怎样, HOW!'), does: alone('ivhow') },
      { ch: '用', word: '有用', say: V('Vẫn 用, dùng. Có chỗ dùng: 有用, CÓ ÍCH!', '用 again, to use. To have a use: 有用, USEFUL!'), does: alone('ivmap') },
    ],
    after: V('怎样 và 怎么样 là anh em. Còn 怎么办 là lúc ôm đầu!', '怎样 is a brother of 怎么样. And 怎么办 is for when you hold your head!'),
  })),
  l3s52c_signs: paper(impostor({
    who: 'sandy', words: ['怎么办', '怎样', '有用', '不用'], next: 'l3s52c_hear2',
    say: V('Bàn tay máy lần này có hỏi trước, nhưng vẫn treo nhầm một tấm biển. Tấm nào?', 'This time the mechanical hand did ask first, but it still got one caption wrong. Which?'),
    after: V('Biển đúng cả rồi. Khách mới đang ríu rít ngoài cửa!', 'All the captions are right. And new guests are chattering at the door!'),
    rounds: [
      { said: V('Đúng! Ôm đầu, túi trống: 怎么办. Thêm lượt nữa.', 'Right! Empty pockets, hands on the head: 怎么办. Once more.'), stands: [
        { hz: '很有用', under: thing('ivwhat', .95), lies: true, truth: '怎么办', words: ['有用', '怎么办'] },
        { hz: '不用等我', under: thing('ivnowait', .95), no: V('Vẫy cho xe chạy trước: 不用等我 đúng rồi.', 'Waving the bus on: 不用等我 is right.'), words: ['不用'] },
        { hz: '怎样做', under: thing('ivhow', .95), no: V('Kéo, bút, keo dán: 怎样做 đúng rồi.', 'Scissors, a pencil, glue: 怎样做 is right.'), words: ['怎样'] },
      ] },
      { said: V('Đúng! Bản đồ dẫn tới lá cờ: 很有用. Lượt cuối.', 'Right! The map leads to the flag: 很有用. Last one.'), stands: [
        { hz: '怎么办', under: thing('ivwhat', .95), no: V('Túi trống, ôm đầu: 怎么办 đúng rồi.', 'Empty pockets: 怎么办 is right.'), words: ['怎么办'] },
        { hz: '不用等我', under: thing('ivnowait', .95), no: V('Vẫy cho xe chạy trước: 不用等我 đúng rồi.', 'Waving the bus on: 不用等我 is right.'), words: ['不用'] },
        { hz: '怎样做', under: thing('ivmap', .95), lies: true, truth: '很有用', words: ['怎样', '有用'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '很有用', under: thing('ivmap', .95), no: V('Bản đồ dẫn tới lá cờ: 很有用 đúng rồi.', 'A map that leads to the flag: 很有用 is right.'), words: ['有用'] },
        { hz: '怎么办', under: thing('ivhow', .95), lies: true, truth: '怎样做', words: ['怎么办', '怎样'] },
        { hz: '不用等我', under: thing('ivnowait', .95), no: V('Vẫy cho xe chạy trước: 不用等我 đúng rồi.', 'Waving the bus on: 不用等我 is right.'), words: ['不用'] },
      ] },
    ],
  })),
  l3s52c_hear2: paper(hearFour({
    row: HELP, calls: HELP_CALLS, next: 'l3s52c_say', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người thì bí, người thì hỏi, người thì khen. Nghe rồi tới đúng cảnh!', 'One is at a loss, one asks, one is pleased. Listen, and go to the right scene!'),
    after: V('Bạn nghe được cả lúc người ta bối rối. Khách quý lắm đấy!', 'You understood even the ones who were at a loss. Guests like that!'),
  })),
  l3s52c_say: paper(counted(() => { turnC.n = 0; }, errands(beside(asking(turnC, ['ivnowait', 'ivhow', 'ivmap'])), {
    who: 'wukong', words: ['不用', '等', '我', '你', '想', '怎样', '地图', '很', '有用'], whole: true, next: 'l3s52c_ink2',
    after: V('Mọi thứ sẵn sàng! Chỉ còn sổ hỏi khách là thiếu mấy chữ.', 'Everything is ready! Only the guest book still has a few holes.'), rounds: ASK_ASKS,
  }))),
  l3s52c_ink2: paper(mend({
    who: 'tripitaka', words: ['怎么办', '怎样', '有用'], hide: true, next: 'l3s52c_ask',
    get only() { return { 怎: PARTS.怎, 样: PARTS.样, 办: PARTS.办, ...gaps({ 么: [1, 2], 有: [2, 3, 4, 5], 用: [0, 1, 2, 3, 4] }) }; },
    holes: [
      { hz: '怎么办', at: [0, 1, 2], caption: V('làm sao đây', 'what to do'), line: '怎么办' },
      { hz: '你想怎样做', at: [2, 3], caption: V('bạn muốn làm thế nào', 'how do you want to do it'), line: '怎样' },
      { hz: '很有用', at: [1, 2], caption: V('rất có ích', 'very useful'), line: '有用' },
    ],
    say: i => [V('Điền từ trí nhớ! “Làm sao đây”: 怎, 么, rồi 办.', 'From memory! “What to do”: 怎, 么, then 办.'), V('“Bạn muốn làm thế nào”: 怎, rồi 样.', '“How do you want to do it”: 怎, then 样.'), V('“Rất có ích”: 有, rồi 用.', '“Very useful”: 有, then 用.')][i],
    after: V('Sổ xong. Giờ tới lúc hỏi thật: 你想照相吗?', 'The book is done. And now for the real question: 你想照相吗?'),
  })),
  l3s52c_ask: paper(sorting({
    words: ['行', '不用', '不行'], next: 'l3s52c_pig', name: r => r === 2 ? FERRYMAN : LIN, label: V('Hỏi trước, rồi mới động vào màn trập', 'Ask first, then touch the shutter'), prop: id => ANSWER[id as Answer].what, button: id => ANSWER[id as Answer].button, also: guests, size: .74,
    say: () => V(`Hỏi trước, rồi nghe câu trả lời! Cô Lâm hỏi ${itsName()} đầu tiên. Nó tròn mắt, chẳng nói gì. Làm gì với màn trập bây giờ?`, `Ask first, and hear the answer! Lin asks ${itsName()} first of all. It stares, and says nothing. What now, with the shutter?`),
    after: V('Cô Lâm chải tóc xong, quay lại gật đầu: 行! Lần này màn trập mở ra. Còn ai im lặng thì cứ được im lặng.', 'Lin finishes her hair, comes back and nods: 行! And now the shutter opens. Whoever is silent may stay silent.'),
    hung: [['open', 'press', 'curtain', 'wait'], ['press', 'wait', 'open', 'curtain'], ['curtain', 'open', 'wait', 'press'], ['open', 'wait', 'press', 'curtain']],
    lines: [
      { need: 'wait', words: [], key: 'l3s52_ask', next: V('Đúng! Im lặng KHÔNG PHẢI là đồng ý, cũng chưa phải là từ chối. Hỏi người tiếp theo: cô Lâm!', 'Right! Silence is NOT a yes, and it is not a no either. On to the next one: Lin!'),
        wrong: rash({ open: V('Khoan! Có ai nói “được” đâu? Màn trập vội khép lại.', 'Stop! Did anybody say yes? The shutter quickly shuts again.'), curtain: V('Rèm rơi phịch xuống. Nhưng nó có từ chối đâu, nó chưa nói gì mà!', 'Down comes the curtain. But there was no refusal: nothing has been said at all!'), wait: V('', '') }, V('Mới chỉ có câu hỏi 你想照相吗. Chưa có câu trả lời thì để yên đã.', 'There was only the question, 你想照相吗. Without an answer, leave it as it is.')) },
      { need: 'open', words: ['行'], key: 'l3s52_s_yes', next: V('Màn trập bắt đầu mở, chậm rãi... Người tiếp theo: bác lái đò!', 'The shutter starts to open, slowly... The next one: the ferryman!'),
        wrong: rash({ open: V('', ''), curtain: V('Rèm che mất cô Lâm, tóc vừa chải xong!', 'The curtain falls right in front of Lin, just as she had smiled!'), wait: V('Cô Lâm cười tới mỏi cả miệng mà màn trập vẫn đóng.', 'Lin smiles until her cheeks ache, and the shutter stays shut.') }, V('行，我想照相: ĐƯỢC, tôi muốn chụp ảnh!', '行，我想照相: ALL RIGHT, I would like to be in the photo!')) },
      { need: 'curtain', words: ['不用'], key: 'l3s52_s_lamp', next: V('Rèm khép, bác lái đò nhận cây đèn, cười tươi. Bỗng cô Lâm giơ tay...', 'The curtain is drawn, and the ferryman beams with the lamp in hand. But then Lin puts up a hand...'),
        wrong: rash({ open: V('Bác lái đò lấy nón che mặt! Kéo rèm mau!', 'The ferryman hides behind a hat! The curtain, quick!'), curtain: V('', ''), wait: V('Bác lái đò đã trả lời rồi, còn đợi gì nữa?', 'The ferryman has answered already. What are we waiting for?') }, V('不用给我照相，我想拿灯: KHÔNG CẦN chụp tôi, tôi muốn cầm đèn!', '不用给我照相，我想拿灯: NO NEED to take my picture, I would like to hold the lamp!')) },
      { need: 'wait', words: ['不行'], key: 'l3s52_s_yet',
        wrong: rash({ open: V('Khoan! Tóc cô đang dựng ngược! Lúc nãy gật, giờ đổi ý thì vẫn phải dừng.', 'Stop! Her hair is standing on end! She said yes before, but a changed mind counts.'), curtain: V('Cô Lâm có bỏ cuộc đâu, chỉ xin một chút thôi mà!', 'Lin has not given up. She only asks for a moment!'), wait: V('', '') }, V('现在还不行，等一下: bây giờ CHƯA ĐƯỢC, đợi một chút!', '现在还不行，等一下: NOT YET, wait a moment!')) },
    ],
  })),
  l3s52c_pig: paper(readable(lies({
    words: ['不行', '有用', '怎样', '怎么办'], next: 'l3s52c_film',
    say: V('Lượt hai: các cảnh đã đổi chỗ, và Bát Giới đòi trả lời thay mọi người. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the scenes have changed places, and Pigsy wants to answer for everybody. If it fits, walk to 对. If not, to 不对!'),
    after: V('Trả lời thay người khác là không được. Bát Giới tự trả lời: 行, nếu có bánh.', 'Nobody may answer for somebody else. Pigsy answers for himself: 行, as long as there is cake.'),
    rounds: [
      { line: lineOf('l3s52_notyet'), honest: true, words: ['不行'], no: V('Tóc dựng ngược, tay chặn lại: 现在还不行 là đúng!', 'Hair on end, a hand that says stop: 现在还不行 is true!'), scene: () => show('ivnotyet', 1.4, .1) },
      { line: lineOf('l3s52_map'), honest: true, words: ['有用'], no: V('Bản đồ dẫn thẳng tới lá cờ: 很有用 là đúng!', 'A map that leads right to the flag: 很有用 is true!'), scene: () => show('ivmap', 1.4, .1) },
      { line: lineOf('l3s52_how'), honest: false, words: ['怎样'], no: V('Người này vẫy cho xe chạy: 不用等我, chứ có hỏi 怎样做 đâu!', 'This one waves the bus on: 不用等我. Nobody asks 怎样做!'), scene: () => show('ivnowait', 1.4, .1) },
      { line: lineOf('l3s52_what'), honest: false, words: ['怎么办'], no: V('Người này đang soi gương thử mũ: 这样行吗, có mất gì đâu mà 怎么办!', 'This one tries on a hat: 这样行吗. Nothing is lost, so no 怎么办!'), scene: () => show('ivokay', 1.4, .1) },
    ],
  }))),
  l3s52c_film: paper(halves(tell({
    who: 'villager', name: () => V(itsName(), itsName()), line: () => 'l3s52_press', next: 'l3s52c_end', watch: ROOM,
    enter: () => { show('ivempty', -1.9, -3.4, .82); lin(.15, -2.6, { r: -.2, mood: 'cheer' }); ferryman(1.5, -2.5, { r: -.2, mood: 'wave' }); show('ivlight', 3.6, -3.4, .6); it(2.6, -2, { r: -.5, mood: 'cheer' }); place(5.2, .9); sfx.good(); },
    text: () => V(`Cô Lâm gật đầu, ngồi vào khung. Bác lái đò giơ cao cây đèn. Còn ai bấm máy? ${itsName()} nhảy lên: “Để mình chụp cho!” Rồi nó nhìn qua ống kính, thấy một chỗ còn trống, và đứng im.`, `Lin nods, and sits down in the frame. The ferryman holds up the lamp. And who will press the button? ${itsName()} jumps up: “Let me take the photo!” Then it looks through the lens, sees an empty place, and goes quiet.`),
  }))),
  l3s52c_end: paper({
    who: 'wukong', read: true, apart: true, next: 'l3s53a_intro', watch: () => ROOM, card: () => wonCard(ASK_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s52a_intro') }],
    enter: () => { crowd('ivconsent', .85, ['cheer', 'cheer', '']); tomorrow(...ASK_C); sfx.win(); },
    say: () => V(`Đã ghi đủ: ai gật, ai lắc, ai chưa nói. Nhưng cô Lâm hỏi nhỏ: 可是你呢? Nếu ${itsName()} bấm máy, thì ai sẽ ngồi vào chỗ trống của nó? Mai mình tìm cách nhé!`, `It is all written down: who said yes, who said no, who said nothing. But Lin asks softly: 可是你呢? If ${itsName()} presses the button, who will fill its empty place? To be continued!`),
  }),
};

for (const [steps, from] of [[ONE, 'l3s52a_intro'], [TWO, 'l3s52b_intro'], [THREE, 'l3s52c_intro']] as const) onMeadow(steps, from, V('Lời mời biết nghe chữ “không”', 'The invitation that can say no'));
