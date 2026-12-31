// The Crossing That Never Ends (design/stage-32-plan.md): Stage 32, at a zebra crossing inside a photograph. Every crossing snaps back to its first stripe.
// Chapter 32A counts the vehicles, 32B gives the cyclist and the driver their own safety instructions, 32C lays a strip behind the last stripe,
// and the cyclist rides on, out of the picture.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Focus, type Step, type Target } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { both, halves } from '../play/text';
import { ROOM } from '../play/views';
import { METRE, crossing } from '../world/crossing';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hears } from './shop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const CROSS_A = ['街', '马路', '路口', '路边', '红绿灯', '辆', '汽车'];
export const CROSS_B = ['司机', '自行车', '骑', '安全', '小心', '注意', '经过'];
/** 过 as guò, to cross: an entry of its own, as 过 alone is the light one behind a verb. */
const CROSS = '过:hsk2_0047';
export const CROSS_C = ['米', '段', '先', '然后', '遇到', '离开'];

const DRIVER = V('Bác tài xế', 'The driver'), CYCLIST = V('Cô đạp xe', 'The cyclist'), SOMEBODY = V('Giọng sau ống kính', 'A voice behind the lens'), BOX = V('Loa trạm tín hiệu', 'The signal box');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff], NONE = V('', '');
const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.2, tall: { y: 1, d: 20.5 } };

/** At the crossing, by day. across: the cyclist is no longer caught in it. */
const street = (s: Step, across = false): Step => { const { enter } = s; return at('crossing')(Object.assign(s, { enter: () => { hour(.3); Object.assign(crossing, { across, green: false }); enter?.(); } })); };
const cyclist = (x: number, z: number, more: Partial<Guest> = {}): void => put('cyclist', x, z, more), driver = (x: number, z: number, more: Partial<Guest> = {}): void => put('carman', x, z, more);
/** The two of the opening and the end of a chapter: they stand side by side, and nobody before them. */
const pair = (c: Guest['mood'], d: Guest['mood']): void => { cyclist(-1, -2.6, { r: .25, mood: c }); driver(1.5, -2.6, { r: -.25, mood: d }); place(4.9, .7); };
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

// ---- What the chapters share: four things in a row, read about or heard about -----------------------------------------------------------
interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
interface Call { need: string; words: string[]; line: string; meant: Both }
interface Notice extends Call { said: Both }
const FROM = [-4.2, -1.4, 1.4, 4.2] as const;
const one = (i: number, what: Thing, vi: string, en: string, size = .95): Row[string] => ({ x: FROM[i], put: x => show(what, x, .1, size), is: V(vi, en) });
const lay = (row: Row): void => { clearCloth(); for (const s of Object.values(row)) s.put(s.x); };
/** Listening (T10): a line is heard, and one of the four things fits. */
const hearFour = (o: { row: Row; calls: Call[]; name: Both; next: string; say: Both; after: Both }): Step => {
  const put4 = (): void => lay(o.row), s = byEar(craft, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], from: [0, 4.8], folk: [], next: o.next, watch: FOUR, enter: put4, calm: put4, say: o.say, after: () => o.after,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: V('Cảnh này', 'This one') }])),
    rounds: () => o.calls.map((c): Heard => ({ line: hears(c.line, `${c.line}_not`), need: c.need, words: c.words, win: () => sfx.good(), next: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'), wrong: id => both(o.row[id].is, c.meant) })),
  });
  return street(readable(Object.assign(s, { label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), name: () => o.name })));
};
/** Reading (T6): a note in Chinese only, and the one of the four things it fits. */
const readFour = (o: { row: Row; notices: Notice[]; name: Both; next: string; say: Both; after: Both }): Step => {
  let r = 0, still = false;
  const target = ([id, s]: [string, Row[string]]): Target => {
    const n = o.notices[r], here = { x: s.x, z: 1, reach: 1.3, y: 3.3, id, words: n.words, button: V('Ghim vào đây', 'Pin it here') };
    if (id !== n.need) return { ...here, no: both(s.is, n.meant), act: () => burst(s.x, 1.4, .8, 16, GREY) };
    return { ...here, act: () => {
      burst(s.x, 1.4, .8, 28, GOLD); if (r === o.notices.length - 1) { solved(lineOf(n.line)); return; }
      still = true; nextRound(n.said); say(lineOf(n.line)); q.t = -2.2; later(2.2, () => { still = false; r++; lay(o.row); place(0, 4.8); q.look = 0; paint(); });
    } };
  };
  return street({
    who: 'sandy', name: () => o.name, label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), kind: 'T6', words: [...new Set(o.notices.flatMap(n => n.words))], next: o.next, after: o.after, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: FROM[0], z: 1 }),
    get line() { return lineOf(o.notices[r].line); }, get film() { return q.done ? undefined : () => ({ zh: [lineOf(o.notices[r].line)], open: false }); },
    say: o.say, enter: () => { r = 0; still = false; place(0, 4.8); q.look = 0; lay(o.row); }, go: () => still ? [] : Object.entries(o.row).map(target),
  });
};
/** What a wrong order says: the whole of it, and why its first wrong board is wrong. mean: each board in both languages, by its row. */
const gag = (want: string[], tell: (got: string[]) => Both, why: Both[]) => (got: string[]): Both => { const t = tell(got), w = why[got.findIndex((x, i) => x !== want[i])]; return V(`${got.join('')}: “${t.vi}” ${w.vi}`, `${got.join('')}: “${t.en}” ${w.en}`); };
/** Do As I Say (T6), beside whoever is spoken to. win, slip: what each round shows. */
const bossing = (o: { words: string[]; next: string; after: Both; who: (turn: number) => void; asks: Omit<Errand, 'does'>[]; win: Thing[]; slip: Thing[] }): Step => {
  let turn = 0;
  const does = (_: string[], right: boolean): void => { clearCloth(); if (!right) put('pigsy', -1.4, .3, { r: .3, mood: 'angry' }); else o.who(turn); show((right ? o.win : o.slip)[turn], 1.3, 0, .95); poof(right); if (right) turn++; };
  const s = errands(beside(() => { o.who(Math.min(turn, o.asks.length - 1)); show(o.win[turn] ?? o.win[0], 3.7, -.4, .72); }), { who: 'wukong', words: o.words, whole: true, next: o.next, after: o.after, rounds: o.asks.map(a => ({ ...a, does })) }), { enter } = s;
  return street(Object.assign(s, { enter: () => { turn = 0; enter?.(); } }));
};
const fine = (hz: string, what: Thing, vi: string, en: string, words: string[]) => ({ hz, under: thing(what, .95), no: V(vi, en), words });
const wrong = (hz: string, what: Thing, truth: string, words: string[]) => ({ hz, under: thing(what, .95), lies: true, truth, words });
const told = (line: string, what: Thing, honest: boolean, words: string[], vi: string, en: string) => ({ line: lineOf(line), honest, words, no: V(vi, en), scene: () => show(what, 1.05, .1, .82) });

// ---- Chapter 32A: Count the vehicles -----------------------------------------------------------------------------------------------------
const PLACES: Row = {
  street: one(0, 'zcstreet', 'Một dãy cửa hàng dọc con phố: 街.', 'A row of shops along a street: 街.'), side: one(1, 'zcside', 'Người này đứng ở lề đường: 路边.', 'This one stands at the roadside: 路边.'),
  junction: one(2, 'zcjunction', 'Hai con đường cắt nhau: 路口.', 'Two roads cross each other: 路口.'), road: one(3, 'zcroad', 'Người này đang qua đường: 过马路.', 'This one is crossing the road: 过马路.'),
};
const SIGN = {
  street: V('Câu này là 这条街很长: CON PHỐ này dài.', 'It says 这条街很长: this STREET is long.'), road: V('Câu này là 我们要过马路: muốn qua ĐƯỜNG.', 'It says 我们要过马路: we want to cross the ROAD.'),
  junction: V('Câu này là 下个路口见: hẹn ở NGÃ TƯ.', 'It says 下个路口见: meet at the CROSSROADS.'), side: V('Câu này là 请在路边等: đợi ở LỀ ĐƯỜNG.', 'It says 请在路边等: wait at the ROADSIDE.'),
};
const PLACE_CALLS: Call[] = [
  { need: 'side', words: ['路边'], line: 'l3s32_side', meant: SIGN.side }, { need: 'road', words: ['马路'], line: 'l3s32_cross', meant: SIGN.road },
  { need: 'street', words: ['街'], line: 'l3s32_street', meant: SIGN.street }, { need: 'junction', words: ['路口'], line: 'l3s32_junction', meant: SIGN.junction },
];
const said = (vi: string, en: string): Both => V(vi, en);

/** The four crossroads of every round, by the number of their cars: between two rounds they change places. */
const CARS: Record<number, Thing> = { 1: 'zcone', 2: 'zctwo', 3: 'zcthree', 4: 'zcfour' }, JAMS = [{ row: [2, 4, 1, 3], n: 3, line: 'l3s32_three', zh: '三辆' }, { row: [1, 2, 4, 3], n: 2, line: 'l3s32_two', zh: '两辆' }, { row: [3, 1, 4, 2], n: 4, line: 'l3s32_four', zh: '四辆' }], SPOTS = ['w', 'x', 'y', 'z'];
const counting = (): Step => {
  let r = 0; const put4 = (): void => { clearCloth(); JAMS[r].row.forEach((n, i) => show(CARS[n], FROM[i], .1, 1.05)); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['辆', '汽车', '路口'], from: [0, 4.8], folk: [], next: 'l3s32a_say', watch: FOUR, enter: () => { r = 0; put4(); }, calm: () => { r++; put4(); },
    spots: Object.fromEntries(SPOTS.map((d, i): [string, Spot] => [d, { x: FROM[i], z: 1, y: 3.3, button: V('Ngã tư này', 'This crossroads') }])),
    say: V('Loa đếm ô tô ở ngã tư. Nghe xem có mấy chiếc, rồi tới đúng ngã tư ấy!', 'The signal box counts the cars at a crossroads. Hear how many, and go to that one!'), after: () => V('Đếm đúng cả ba lần! Không ai phải bước xuống đường.', 'Three right counts! And nobody had to step into the road.'),
    rounds: () => JAMS.map((j, k): Heard => ({
      line: hears(j.line, `${j.line}_not`), need: SPOTS[j.row.indexOf(j.n)], words: ['辆', '汽车'], win: () => sfx.good(), next: V('Đếm đúng! Xe đổi chỗ rồi, nghe tiếp nhé.', 'Well counted! The cars have moved. Listen again.'),
      wrong: id => { const n = j.row[SPOTS.indexOf(id)]; return V(`Ở đây có ${n} chiếc. Soạt! Thêm một ô tô giấy lăn ra từ tờ báo, đếm lại nào: ${j.zh}!`, `There ${n === 1 ? 'is 1' : `are ${n}`} here. Rustle! One more car, a paper one, rolls out of the newspaper. Count again: ${j.zh}!`); },
    })),
  }), { go } = s;
  // A wrong count: the paper car rolls out behind the crossroads, and is folded away again.
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); const now = r; show('zcpaper', 0, -3, 1.2); later(2.6, () => { if (now === r && !q.done) put4(); }); } } : t);
  return street(readable(Object.assign(s, { label: V('Nghe rồi đếm xe', 'Listen and count the cars'), name: () => BOX })));
};

const ONE: Record<string, Step> = {
  l3s32a_intro: street(halves(tell({
    who: 'villager', name: () => SOMEBODY, line: () => 'l3s32_hold', next: 'l3s32a_teach1', watch: ROOM, enter: () => { fresh(); pair('sad', 'wave'); },
    text: () => V('Mọi con phố trong tấm ảnh đều có người. Chỉ bên kia vạch sang đường là không một dấu chân. Chiếc xe đạp vừa tới vạch cuối thì… vụt! Lại về vạch đầu. Bác tài đã vẫy tay ba ngày rồi!', 'Every street in the picture has people on it. Only the far side of the crossing has no footprints. The bicycle reaches the last stripe, and whoosh! Back to the first. The driver has been waving for three days!'),
  }))),
  l3s32a_teach1: street(teach({
    who: 'sandy', next: 'l3s32a_read',
    list: [
      { ch: '街', word: '街', only: PARTS.街, say: V('行 đi lại, ở hai bên. Viết 圭 vào giữa: CON PHỐ!', '行, to walk, stands on both sides. Write 圭 between them: a STREET!'), does: alone('zcstreet') },
      { ch: '马', word: '马路', say: V('马 con ngựa + 路 đường: đường cho ngựa chạy, ĐƯỜNG LỚN!', '马 horse + 路 way: a way wide enough for horses, a ROAD!'), does: alone('zcroad') },
      { ch: '口', word: '路口', say: V('路 đường + 口 cái miệng: chỗ đường mở ra, NGÃ TƯ!', '路 way + 口 mouth: where roads open into each other, a CROSSROADS!'), does: alone('zcjunction') },
      { ch: '边', word: '路边', say: V('路 đường + 边 bên cạnh: LỀ ĐƯỜNG!', '路 way + 边 side: the ROADSIDE!'), does: alone('zcside') },
    ],
    after: V('街 có cửa hàng, 马路 cho xe chạy, 路口 là chỗ giao nhau, 路边 là chỗ đứng đợi.', '街 has shops, 马路 has traffic, 路口 is where roads meet, and 路边 is where you wait.'),
  })),
  l3s32a_read: readFour({
    row: PLACES, name: V('Giấy ghi sau ảnh', 'A note from behind the photo'), next: 'l3s32a_hear1',
    say: V('Sau tấm ảnh có những mẩu giấy nhỏ. Đọc từng mẩu rồi ghim vào đúng chỗ!', 'Small notes are stuck behind the photo. Read each one, and pin it where it belongs!'), after: V('Bốn mẩu giấy đã đúng chỗ. Tấm ảnh bắt đầu có tiếng!', 'All four notes are in place. And the photo begins to make a sound!'),
    notices: [
      { line: 'l3s32_junction', words: ['路口'], need: 'junction', meant: SIGN.junction, said: said('Đúng ngã tư! Mẩu tiếp theo.', 'The crossroads! Next note.') }, { line: 'l3s32_street', words: ['街'], need: 'street', meant: SIGN.street, said: said('Đúng con phố dài! Mẩu tiếp theo.', 'The long street! Next note.') },
      { line: 'l3s32_side', words: ['路边'], need: 'side', meant: SIGN.side, said: said('Đúng chỗ đợi an toàn! Còn một mẩu.', 'The safe place to wait! One left.') }, { line: 'l3s32_cross', words: ['马路'], need: 'road', meant: SIGN.road, said: NONE },
    ],
  }),
  l3s32a_hear1: hearFour({ row: PLACES, calls: PLACE_CALLS, name: SOMEBODY, next: 'l3s32a_ink1', say: V('Ai đó gọi từ trong ảnh. Nghe rồi tới đúng chỗ!', 'Somebody calls from inside the photo. Listen, and go to the right place!'), after: V('Phố, đường, ngã tư, lề đường: bạn nghe ra cả!', 'Street, road, crossroads, roadside: you heard them all!') }),
  l3s32a_ink1: street(mend({
    who: 'tripitaka', words: ['街', '马路', '路口', '路边'], trace: true, hide: true, next: 'l3s32a_teach2',
    get only() { return { 街: PARTS.街, 路: PARTS.路, ...gaps({ 边: [0, 1] }) }; },
    holes: [
      { hz: '这条街', at: 2, caption: V('con phố này', 'this street'), line: '街' }, { hz: '过马路', at: [1, 2], caption: V('qua đường', 'cross the road'), line: '马路' },
      { hz: '下个路口', at: 3, caption: V('ngã tư tới', 'the next crossroads'), line: '路口' }, { hz: '在路边', at: 2, caption: V('ở lề đường', 'at the roadside'), line: '路边' },
    ],
    say: i => [V('Bánh xe cán mờ hết biển! “Con phố này”: phần 圭 của 街.', 'The wheels have worn the signs away! “This street”: the 圭 of 街.'), V('“Qua đường”: con ngựa, rồi con đường.', '“Cross the road”: the horse, then the way.'), V('“Ngã tư tới”: đã có con đường, còn thiếu cái miệng.', '“The next crossroads”: the way is there, its mouth is missing.'), V('“Ở lề đường”: đã có con đường, còn thiếu bên cạnh.', '“At the roadside”: the way is there, its side is missing.')][i],
    after: V('Biển đã rõ lại. Giờ tới xe cộ!', 'The signs can be read again. Now for the traffic!'),
  })),
  l3s32a_teach2: street(teach({
    who: 'tripitaka', next: 'l3s32a_signs',
    list: [
      { ch: '红', word: '红绿灯', only: PARTS.红, say: V('纟 sợi tơ bên trái. Viết 工: 红, màu ĐỎ. Dừng lại!', '纟, silk, is on the left. Write 工: 红, RED. Stop!'), does: alone('zclights') },
      { ch: '绿', word: '红绿灯', only: PARTS.绿, say: V('Cũng sợi tơ 纟. Viết 录: 绿, màu XANH. Được đi!', '纟, silk, again. Write 录: 绿, GREEN. Go!'), does: alone('zclights') },
      { ch: '灯', word: '红绿灯', only: PARTS.灯, say: V('Viết 火 ngọn lửa: 灯, cái ĐÈN. Đỏ, xanh, đèn: ĐÈN GIAO THÔNG!', 'Write 火, fire: 灯, a LAMP. Red, green, lamp: TRAFFIC LIGHTS!'), does: alone('zclights') },
      { ch: '辆', word: '辆', only: PARTS.辆, say: V('Viết 车 cái xe, cạnh 两: 辆 đếm những CHIẾC xe!', 'Write 车, a vehicle, beside 两: 辆 counts VEHICLES!'), does: alone('zctwo') },
      { ch: '汽', word: '汽车', only: PARTS.汽, say: V('Viết 氵 giọt nước, cạnh 气 hơi: xe chạy bằng hơi, Ô TÔ!', 'Write 氵, water, beside 气, air: steam! A vehicle with an engine, a CAR!'), does: alone('zccar') },
    ],
    after: V('一辆汽车, 两辆汽车… Đếm xe thì dùng 辆. Và nhớ nhìn 红绿灯!', '一辆汽车, 两辆汽车… Vehicles are counted with 辆. And mind the 红绿灯!'),
  })),
  l3s32a_signs: street(impostor({
    who: 'sandy', words: ['红绿灯', '辆', '汽车', '路口'], next: 'l3s32a_count', say: V('Có người treo biển vội quá, một tấm sai. Tấm nào?', 'Somebody hung these signs in a hurry, and one is wrong. Which?'), after: V('Biển nào cũng đúng! Giờ nghe loa đếm xe.', 'Every sign is right! Now listen to the count.'),
    rounds: [
      { said: V('Đúng! Đỏ rồi xanh: 红绿灯. Thêm lượt nữa.', 'Right! Red, then green: 红绿灯. Once more.'), stands: [fine('两辆', 'zctwo', 'Hai chiếc xe ở ngã tư: 两辆 đúng rồi.', 'Two vehicles at the crossroads: 两辆 is right.', ['辆']), wrong('电影院', 'zclights', '红绿灯', ['红绿灯']), fine('汽车', 'zccar', 'Bốn bánh, có động cơ: 汽车 đúng rồi.', 'Four wheels and an engine: 汽车 is right.', ['汽车'])] },
      { said: V('Đúng! Hai đường cắt nhau là 路口. Lượt cuối.', 'Right! Where two roads cross: 路口. Last one.'), stands: [fine('红绿灯', 'zclights', 'Đỏ rồi xanh: 红绿灯 đúng rồi.', 'Red, then green: 红绿灯 is right.', ['红绿灯']), fine('一辆汽车', 'zccar', 'Một chiếc ô tô: 一辆汽车 đúng rồi.', 'One car: 一辆汽车 is right.', ['辆', '汽车']), wrong('汽车', 'zcjunction', '路口', ['路口', '汽车'])] },
      { said: NONE, stands: [wrong('红绿灯', 'zccar', '汽车', ['汽车', '红绿灯']), fine('三辆', 'zcthree', 'Ba chiếc xe ở ngã tư: 三辆 đúng rồi.', 'Three vehicles at the crossroads: 三辆 is right.', ['辆']), fine('路口', 'zcjunction', 'Hai đường cắt nhau: 路口 đúng rồi.', 'Two roads cross: 路口 is right.', ['路口'])] },
    ],
  })),
  l3s32a_count: counting(),
  l3s32a_say: bossing({
    words: ['请', '路边', '等', '我们', CROSS, '马路', '那', '辆', '车', '我'], next: 'l3s32a_ink2', after: V('Bác tài mừng rỡ bấm còi: “Đúng xe của tôi đấy!”', 'The driver honks for joy: “Yes, that one is mine!”'),
    who: t => t ? driver(-3.5, .2, { r: .4, mood: t === 2 ? 'wave' : '' }) : cyclist(-3.5, .2, { r: .4 }), win: ['zcside', 'zcroad', 'zcmine'], slip: ['zcdanger', 'zcstreet', 'zcbus'],
    asks: [
      { slots: [['请', '别'], ['在路边', '在马路上'], ['等', '睡觉']], want: ['请', '在路边', '等'], about: ['请', '路边', '等'], line: lineOf('l3s32_side'), say: V('Cô đạp xe đứng giữa lòng đường. Nói: XIN ĐỢI Ở LỀ ĐƯỜNG!', 'The cyclist stands in the middle of the road. Say: PLEASE WAIT AT THE ROADSIDE!'), said: V('Cô dắt xe lên lề. An toàn rồi! Giờ báo cho bác tài.', 'She wheels her bike to the side. Safe! Now tell the driver.'),
        gag: gag(['请', '在路边', '等'], x => V(`${x[0] === '请' ? 'Xin' : 'Đừng'} ${x[2] === '等' ? 'đợi' : 'ngủ'} ${x[1] === '在路边' ? 'ở lề đường' : 'giữa lòng đường'}.`, `${x[0] === '请' ? 'Please' : 'Don’t'} ${x[2] === '等' ? 'wait' : 'sleep'} ${x[1] === '在路边' ? 'at the roadside' : 'in the road'}.`), [
          V('Cô nghe lời, quay xe chạy mất. Nhờ ai thì dùng 请!', 'She does as she is told, and is off again. To ask nicely, use 请!'), V('Bát Giới trải chiếu giữa đường, xe bấm còi inh ỏi! LỀ ĐƯỜNG là 路边.', 'Pigsy unrolls a mat in the road, and every car honks! The ROADSIDE is 路边.'), V('Bát Giới ngáy o o bên cột đèn. ĐỢI là 等.', 'Pigsy snores beside the lamp post. To WAIT is 等.')]) },
      { slots: [['猫', '我们'], ['要吃', '要过'], ['马路', '门口']], want: ['我们', '要过', '马路'], about: ['我们', CROSS, '马路'], line: lineOf('l3s32_cross'), say: V('Bác tài hạ cửa kính. Nói: CHÚNG TÔI MUỐN QUA ĐƯỜNG!', 'The driver rolls down the window. Say: WE WANT TO CROSS THE ROAD!'), said: V('Bác tài gật đầu và phanh lại. Giờ thử nói giúp bác một câu!', 'The driver nods, and stops. Now say something for them!'),
        gag: gag(['我们', '要过', '马路'], x => V(`${x[0] === '猫' ? 'Mèo' : 'Chúng tôi'} muốn ${x[1] === '要吃' ? 'ăn' : 'qua'} ${x[2] === '马路' ? 'đường' : 'cửa'}.`, `${x[0] === '猫' ? 'The cat wants' : 'We want'} to ${x[1] === '要吃' ? 'eat' : 'cross'} the ${x[2] === '马路' ? 'road' : 'doorway'}.`), [
          V('Con mèo ung dung đi qua, còn cả nhóm đứng lại. CHÚNG TÔI là 我们.', 'The cat strolls across, and all of you are left behind. WE is 我们.'), V('Bát Giới gặm thử vạch sơn trắng: nhạt quá! QUA là 过.', 'Pigsy nibbles a white stripe: no taste at all! To CROSS is 过.'), V('Cả nhóm bước qua cửa tiệm rồi lại bước ra. ĐƯỜNG là 马路.', 'You all walk into a shop, and out again. The ROAD is 马路.')]) },
      { slots: [['那辆', '那本'], ['猫', '车'], ['是我的', '是谁的']], want: ['那辆', '车', '是我的'], about: ['辆', '车', '我'], line: lineOf('l3s32_mine'), say: V('Bác tài chỉ chiếc xe vàng. Nói thay bác: CHIẾC XE KIA LÀ CỦA TÔI!', 'The driver points at the yellow car. Say it for them: THAT CAR IS MINE!'),
        gag: gag(['那辆', '车', '是我的'], x => V(`${x[0] === '那辆' ? 'Chiếc' : 'Quyển'} ${x[1] === '车' ? 'xe' : 'mèo'} kia là của ${x[2] === '是我的' ? 'tôi' : 'ai'}${x[2] === '是我的' ? '.' : '?'}`, `${x[2] === '是我的' ? 'That' : 'Whose is that'} ${x[0] === '那辆' ? 'wheeled' : 'bound'} ${x[1] === '车' ? 'car' : 'cat'}${x[2] === '是我的' ? ' is mine.' : '?'}`), [
          V('Bát Giới lật ô tô như lật sách. 本 đếm sách, 辆 mới đếm xe!', 'Pigsy tries to leaf through the car. 本 counts books, 辆 counts vehicles!'), V('Con mèo mọc ra bốn cái bánh! XE là 车.', 'The cat grows four wheels! The CAR is 车.'), V('Cả phố giơ tay nhận xe. CỦA TÔI là 我的!', 'The whole street claims the car. MINE is 我的!')]) },
    ],
  }),
  l3s32a_ink2: street(mend({
    who: 'tripitaka', words: ['红绿灯', '辆', '汽车'], hide: true, next: 'l3s32a_pig',
    get only() { return { 红: PARTS.红, 绿: PARTS.绿, 灯: PARTS.灯, 辆: PARTS.辆, 汽: PARTS.汽, ...gaps({ 车: [2, 3] }) }; },
    holes: [{ hz: '看红绿灯', at: [1, 2, 3], caption: V('nhìn đèn giao thông', 'look at the traffic lights'), line: '红绿灯' }, { hz: '那辆', at: 1, caption: V('chiếc kia', 'that (vehicle)'), line: '辆' }, { hz: '汽车来了', at: [0, 1], caption: V('ô tô tới rồi', 'the car is coming'), line: '汽车' }],
    say: i => [V('Viết nhật ký trạm tín hiệu, từ trí nhớ! “Nhìn đèn giao thông”: đỏ, xanh, đèn.', 'Write up the signal book, from memory! “Look at the traffic lights”: red, green, lamp.'), V('“Chiếc kia”: chữ đếm xe.', '“That (vehicle)”: the word that counts vehicles.'), V('“Ô tô tới rồi”: hơi nước, rồi xe.', '“The car is coming”: steam, then vehicle.')][i],
    after: V('Nhật ký đã ghi xong. Còn ai kia đang đội mũ trạm trưởng?', 'The book is written up. But who is that, in the signalman’s hat?'),
  })),
  l3s32a_pig: street(readable(lies({
    words: ['辆', '汽车', '红绿灯', '路边', '马路'], next: 'l3s32a_end', say: V('Bát Giới giành trực trạm tín hiệu. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy has taken over the signal box. If it fits, walk to 对. If not, to 不对!'), after: V('Bát Giới trả mũ. Xe cộ xếp hàng ngay ngắn!', 'Pigsy hands back the hat. And the traffic lines up properly!'),
    rounds: [
      told('l3s32_three', 'zctwo', false, ['辆', '汽车'], 'Đếm lại đi: chỉ có hai chiếc, không phải 三辆!', 'Count again: there are only two, not 三辆!'), told('l3s32_is_lights', 'zclights', true, ['红绿灯'], 'Đỏ rồi xanh kìa: 这是红绿灯 là đúng!', 'Look, red and green: 这是红绿灯 is true!'),
      told('l3s32_waiting', 'zcside', true, ['路边'], 'Người này đứng ở lề đường thật: câu này đúng!', 'This one does stand at the roadside: it is true!'), told('l3s32_crossing', 'zcside', false, ['马路'], 'Người này vẫn đứng yên trên lề, chưa 过马路!', 'This one is still standing at the side, and not 过马路!'),
    ],
  }))),
  l3s32a_end: street({
    who: 'wukong', read: true, apart: true, next: 'l3s32b_intro', watch: () => ROOM, card: () => wonCard(CROSS_A, g), enter: () => { pair('', 'cheer'); show('zclights', -3.3, -3.4, .8); tomorrow(...CROSS_A); sfx.win(); },
    say: V('Xe đã xếp hàng đúng thứ tự! Nhưng xe đạp vẫn cứ quay về vạch đầu. Nghỉ ở đây, hay đi nói chuyện với hai người lái?', 'The queue is in order! But the bicycle still jumps back to the first stripe. Rest here, or go and talk to the two riders?'),
  }),
};

// ---- Chapter 32B: A passenger's bell -----------------------------------------------------------------------------------------------------
const WHEELS: Row = {
  ride: one(0, 'zcride', 'Người này đang đạp xe, lưng đeo cặp: 骑车.', 'This one is riding, with a school bag: 骑车.'), driver: one(1, 'zcdriver', 'Người này cầm vô lăng: 司机.', 'This one sits at the wheel: 司机.'),
  bike: one(2, 'zcbike', 'Một chiếc xe đạp, không có ai: 自行车.', 'A bicycle, and nobody on it: 自行车.'), safe: one(3, 'zcsafe', 'Có lan can, có dấu tích xanh: 安全.', 'Railings and a green tick: 安全.'),
};
const WHEEL = {
  driver: V('Câu này là 他是司机: anh ấy là TÀI XẾ.', 'It says 他是司机: he is a DRIVER.'), bike: V('Câu này là 这是我的自行车: đây là XE ĐẠP.', 'It says 这是我的自行车: this is a BICYCLE.'),
  ride: V('Câu này là 我骑车上学: ĐẠP xe đi học.', 'It says 我骑车上学: I RIDE to school.'), safe: V('Câu này là 这里很安全: ở đây AN TOÀN.', 'It says 这里很安全: it is SAFE here.'),
};
const WHEEL_CALLS: Call[] = [
  { need: 'driver', words: ['司机'], line: 'l3s32_driver', meant: WHEEL.driver }, { need: 'safe', words: ['安全'], line: 'l3s32_safe', meant: WHEEL.safe },
  { need: 'bike', words: ['自行车'], line: 'l3s32_bike', meant: WHEEL.bike }, { need: 'ride', words: ['骑'], line: 'l3s32_ride', meant: WHEEL.ride },
];
/** What comes to the marker, one after the other, and what the player is told to ring for. */
const PARADE = [
  { line: 'l3s32_ring_bike', now: 'zccar', ring: false, about: '自行车', is: V('ô tô', 'a car'), want: V('xe đạp', 'a bicycle') }, { line: 'l3s32_ring_bike', now: 'zcride', ring: true, about: '自行车', is: V('xe đạp', 'a bicycle'), want: V('xe đạp', 'a bicycle') },
  { line: 'l3s32_ring_car', now: 'zccar', ring: true, about: '汽车', is: V('ô tô', 'a car'), want: V('ô tô', 'a car') }, { line: 'l3s32_ring_bus', now: 'zcride', ring: false, about: '公交车', is: V('xe đạp', 'a bicycle'), want: V('xe buýt', 'a bus') },
  { line: 'l3s32_ring_bus', now: 'zccar', ring: false, about: '公交车', is: V('ô tô', 'a car'), want: V('xe buýt', 'a bus') }, { line: 'l3s32_ring_bus', now: 'zcbus', ring: true, about: '公交车', is: V('xe buýt', 'a bus'), want: V('xe buýt', 'a bus') },
] as const;
const ringing = (): Step => {
  let r = 0; const lay3 = (): void => { clearCloth(); show('zcbell', -3.6, .1); show(PARADE[r].now, 0, -.6, 1.15); show('zcwave', 3.6, .1); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['注意', '经过', '自行车', '汽车'], from: [1.8, 4.8], folk: [], next: 'l3s32b_say', watch: FOUR, enter: () => { r = 0; lay3(); }, calm: () => { r++; lay3(); },
    spots: { ring: { x: -3.6, z: 1, y: 3, button: V('Rung chuông', 'Ring the bell') }, wave: { x: 3.6, z: 1, y: 3, button: V('Cho đi qua', 'Let it pass') } },
    say: V('Nghe loa báo xe nào sắp qua. Đúng xe ấy tới vạch thì rung chuông, xe khác thì cho đi!', 'Hear which vehicle is about to pass. When that one is at the mark, ring the bell. Let the others go by!'), after: () => V('Chuông reo đúng lúc! Ai cũng qua an toàn.', 'The bell rang at the right moments! Everybody got past safely.'),
    rounds: () => PARADE.map((p): Heard => ({
      line: lineOf(p.line), need: p.ring ? 'ring' : 'wave', words: p.about === '公交车' ? ['注意', '经过'] : ['注意', '经过', p.about], win: () => { if (p.ring) sfx.win(); else sfx.good(); }, next: p.ring ? V('Reng reng! Đúng xe rồi. Nghe tin mới.', 'Ding ding! The right one. Listen to the next call.') : V('Đúng, chưa phải xe đó. Chờ tiếp nào.', 'Right, not that one yet. Wait for the next.'),
      wrong: () => p.ring ? V(`Đúng ${p.want.vi} rồi mà không ai rung chuông! Vạch trắng biến thành phím đàn dưới chân Bát Giới. ${p.about} là ${p.want.vi}!`, `That was ${p.want.en}, and nobody rang! The stripes turn into piano keys under Pigsy’s feet. ${p.about} is ${p.want.en}!`) : V(`Đây là ${p.is.vi}, mà loa nói ${p.about}: ${p.want.vi}! Vạch trắng biến thành phím đàn, Bát Giới nhảy tưng tưng.`, `This is ${p.is.en}, but the call was ${p.about}: ${p.want.en}! The stripes turn into piano keys, and Pigsy hops along them.`),
    })),
  }), { go } = s;
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); const now = r; clearCloth(); show('zcpiano', 0, -1.6, 1.1); put('pigsy', 0, -1.5, { y: .25, mood: 'cheer' }); later(2.6, () => { if (now === r && !q.done) lay3(); }); } } : t);
  return street(readable(Object.assign(s, { label: V('Nghe rồi rung chuông', 'Listen and ring the bell'), name: () => BOX })));
};

const TWO: Record<string, Step> = {
  l3s32b_intro: street(halves(tell({
    who: 'villager', name: () => DRIVER, line: () => 'l3s32_careful', next: 'l3s32b_teach1', watch: ROOM, enter: () => { fresh(); pair('sad', 'wave'); show('zcbell', -3.3, -3.4, .8); },
    text: () => V('Bác tài vẫy tay không phải để chào, mà để báo nguy! Cô đạp xe thì cứ tưởng bác gọi. Mỗi người cần nghe một lời dặn riêng. Bên vạch có một cái chuông cho hành khách.', 'The driver was not waving hello. It was a warning! And the cyclist thought they were being called. Each of them needs to hear their own advice. Beside the stripes hangs a passenger’s bell.'),
  }))),
  l3s32b_teach1: street(teach({
    who: 'sandy', next: 'l3s32b_read',
    list: [
      { ch: '司', word: '司机', say: V('司 trông coi + 机 máy: người trông máy, TÀI XẾ!', '司 to be in charge + 机 machine: whoever is in charge of the machine, a DRIVER!'), does: alone('zcdriver') },
      { ch: '自', word: '自行车', say: V('自 tự + 行 đi + 车 xe: xe tự mình đạp, XE ĐẠP!', '自 self + 行 go + 车 vehicle: it goes by your own legs, a BICYCLE!'), does: alone('zcbike') },
      { ch: '骑', word: '骑', only: PARTS.骑, say: V('Viết 马 con ngựa bên trái: CƯỠI ngựa, và ĐẠP xe!', 'Write 马, a horse, on the left: to RIDE a horse, or a bicycle!'), does: alone('zcride') },
      { ch: '安', word: '安全', only: PARTS.安, say: V('宀 mái nhà ở trên. Viết 女 ở dưới: 安, bình AN!', '宀, a roof, is on top. Write 女 below: 安, at peace!'), does: alone('zcsafe') },
      { ch: '全', word: '安全', only: PARTS.全, say: V('Viết 王 dưới mái: 全, trọn vẹn. 安全 là AN TOÀN!', 'Write 王 under the roof: 全, whole. 安全 is SAFE!'), does: alone('zcsafe') },
    ],
    after: V('司机 lái ô tô, còn 自行车 thì phải 骑. Ai cũng cần 安全!', 'A 司机 drives, but a 自行车 is something you 骑. And everybody needs 安全!'),
  })),
  l3s32b_read: readFour({
    row: WHEELS, name: V('Thẻ hành khách', 'A passenger card'), next: 'l3s32b_hear1', say: V('Gió thổi bay thẻ của mọi người. Đọc từng tấm rồi trả về đúng chỗ!', 'The wind has scattered everybody’s cards. Read each one, and return it to its place!'), after: V('Thẻ nào về chỗ nấy. Giờ nghe họ tự giới thiệu!', 'Every card is back. Now hear them speak for themselves!'),
    notices: [
      { line: 'l3s32_bike', words: ['自行车'], need: 'bike', meant: WHEEL.bike, said: said('Đúng xe đạp! Thẻ tiếp theo.', 'The bicycle! Next card.') }, { line: 'l3s32_driver', words: ['司机'], need: 'driver', meant: WHEEL.driver, said: said('Đúng bác tài! Thẻ tiếp theo.', 'The driver! Next card.') },
      { line: 'l3s32_ride', words: ['骑'], need: 'ride', meant: WHEEL.ride, said: said('Đúng bạn đạp xe đi học! Còn một thẻ.', 'The one who rides to school! One left.') }, { line: 'l3s32_safe', words: ['安全'], need: 'safe', meant: WHEEL.safe, said: NONE },
    ],
  }),
  l3s32b_hear1: hearFour({ row: WHEELS, calls: WHEEL_CALLS, name: SOMEBODY, next: 'l3s32b_ink1', say: V('Ai nói câu này, và ở đâu? Nghe rồi tới đó!', 'Who says this, and where? Listen, and go there!'), after: V('Ai lái, ai đạp, chỗ nào an toàn: rõ cả rồi!', 'Who drives, who rides and where it is safe: all clear!') }),
  l3s32b_ink1: street(mend({
    who: 'tripitaka', words: ['司机', '自行车', '骑', '安全'], trace: true, hide: true, next: 'l3s32b_teach2',
    get only() { return { 骑: PARTS.骑, 安: PARTS.安, 全: PARTS.全, ...gaps({ 司: [2, 3, 4], 自: [3, 4, 5], 车: [2, 3] }) }; },
    holes: [
      { hz: '他是司机', at: 2, caption: V('anh ấy là tài xế', 'he is a driver'), line: '司机' }, { hz: '自行车', at: [0, 2], caption: V('xe đạp', 'a bicycle'), line: '自行车' },
      { hz: '我骑车', at: 1, caption: V('mình đạp xe', 'I ride a bike'), line: '骑' }, { hz: '很安全', at: [1, 2], caption: V('rất an toàn', 'very safe'), line: '安全' },
    ],
    say: i => [V('Mưa làm nhòe thẻ! “Anh ấy là tài xế”: người trông coi cái máy.', 'Rain has smudged the cards! “He is a driver”: whoever is in charge of the machine.'), V('“Xe đạp”: tự mình ở đầu, xe ở cuối.', '“A bicycle”: self at the front, vehicle at the end.'), V('“Mình đạp xe”: phần con ngựa.', '“I ride a bike”: the horse part.'), V('“Rất an toàn”: bình an, rồi trọn vẹn.', '“Very safe”: at peace, then whole.')][i],
    after: V('Thẻ đã rõ. Giờ tới những lời cảnh báo!', 'The cards are clear. Now for the warnings!'),
  })),
  l3s32b_teach2: street(teach({
    who: 'tripitaka', next: 'l3s32b_signs',
    list: [
      { ch: '小', word: '小心', say: V('小 nhỏ + 心 trái tim: thu nhỏ trái tim lại, CẨN THẬN!', '小 small + 心 heart: hold your heart small and tight, BE CAREFUL!'), does: alone('zccareful') },
      { ch: '注', word: '注意', only: PARTS.注, say: V('氵 nước rót vào. Viết 主: rót ý vào một chỗ, CHÚ Ý!', '氵, water, pours in. Write 主: pour your mind into one place, PAY ATTENTION!'), does: alone('zcnotice') },
      { ch: '经', word: '经过', only: PARTS.经, say: V('纟 sợi tơ chạy dọc. Viết nốt bên phải, thêm 过 qua: ĐI NGANG QUA!', '纟, a thread running through. Write the right side, and with 过, to cross: to PASS BY!'), does: alone('zcpass') },
    ],
    after: V('小心 để khỏi bị đau, 注意 để không bỏ sót, 经过 là đi ngang qua.', '小心 keeps you from harm, 注意 is to take notice, and 经过 is to pass by.'),
  })),
  l3s32b_signs: street(impostor({
    who: 'sandy', words: ['小心', '注意', '经过', '安全'], next: 'l3s32b_bell', say: V('Ba tấm biển bên đường, một tấm treo nhầm. Tấm nào?', 'Three signs by the road, and one hangs in the wrong place. Which?'), after: V('Biển báo đúng cả! Giờ ra canh chuông nào.', 'All the signs are right! Now to the bell.'),
    rounds: [
      { said: V('Đúng! Xe lao tới thì phải 小心. Thêm lượt nữa.', 'Right! A car coming at you: 小心. Once more.'), stands: [fine('经过学校', 'zcpass', 'Đi ngang qua trường: 经过学校 đúng rồi.', 'Walking past the school: 经过学校 is right.', ['经过']), fine('安全', 'zcsafe', 'Lan can và dấu tích xanh: 安全 đúng rồi.', 'Railings and a green tick: 安全 is right.', ['安全']), wrong('安全', 'zccareful', '小心', ['小心', '安全'])] },
      { said: V('Đúng! Biển vàng nháy đèn: 注意. Lượt cuối.', 'Right! A yellow sign with lights: 注意. Last one.'), stands: [wrong('睡觉', 'zcnotice', '注意', ['注意']), fine('安全', 'zcsafe', 'Lan can và dấu tích xanh: 安全 đúng rồi.', 'Railings and a green tick: 安全 is right.', ['安全']), fine('经过学校', 'zcpass', 'Đi ngang qua trường: 经过学校 đúng rồi.', 'Walking past the school: 经过学校 is right.', ['经过'])] },
      { said: NONE, stands: [fine('小心车', 'zccareful', 'Xe lao tới: 小心车 đúng rồi.', 'A car comes at them: 小心车 is right.', ['小心']), wrong('起床', 'zcpass', '经过', ['经过']), fine('安全', 'zcsafe', 'Lan can và dấu tích xanh: 安全 đúng rồi.', 'Railings and a green tick: 安全 is right.', ['安全'])] },
    ],
  })),
  l3s32b_bell: ringing(),
  l3s32b_say: bossing({
    words: ['请', '注意', '红绿灯', '骑', '要', '小心', '路边', '很', '安全'], next: 'l3s32b_ink2', after: V('Bác tài tắt máy, cô đạp xe đội lại mũ. Hai người gật đầu với nhau!', 'The driver turns off the engine, the cyclist straightens her helmet, and they nod to each other!'),
    who: t => { if (t === 0) driver(-3.5, .2, { r: .4 }); else cyclist(-3.5, .2, { r: .4, mood: t === 2 ? 'wave' : '' }); }, win: ['zclights', 'zcride', 'zcsafe'], slip: ['zcbus', 'zcjuggle', 'zcdanger'],
    asks: [
      { slots: [['别', '请'], ['注意', '买'], ['红绿灯', '面包']], want: ['请', '注意', '红绿灯'], about: ['请', '注意', '红绿灯'], line: lineOf('l3s32_tell_driver'), say: V('Dặn bác tài: XIN CHÚ Ý ĐÈN GIAO THÔNG!', 'Tell the driver: PLEASE MIND THE TRAFFIC LIGHTS!'), said: V('Bác tài lau kính, nhìn thẳng vào đèn. Tới lượt cô đạp xe!', 'The driver wipes the windscreen and watches the lights. Now for the cyclist!'),
        gag: gag(['请', '注意', '红绿灯'], x => V(`${x[0] === '请' ? 'Xin hãy' : 'Đừng'} ${x[1] === '注意' ? 'chú ý' : 'mua'} ${x[2] === '红绿灯' ? 'đèn giao thông' : 'bánh mì'}.`, `${x[0] === '请' ? 'Please' : 'Don’t'} ${x[1] === '注意' ? 'mind' : 'buy'} the ${x[2] === '红绿灯' ? 'traffic lights' : 'bread'}.`), [
          V('Bác tài nhắm tịt mắt lại lái. Nguy quá! XIN là 请.', 'The driver shuts both eyes. Oh no! PLEASE is 请.'), V('Bát Giới móc ví ra trả giá. CHÚ Ý là 注意.', 'Pigsy takes out his purse and starts to bargain. To MIND is 注意.'), V('Bát Giới dán mắt vào tiệm bánh, xe đứng im. ĐÈN GIAO THÔNG là 红绿灯.', 'Pigsy cannot take his eyes off the bakery. The TRAFFIC LIGHTS are 红绿灯.')]) },
      { slots: [['骑车', '睡觉'], ['不要', '要'], ['小心', '唱歌']], want: ['骑车', '要', '小心'], about: ['骑', '要', '小心'], line: lineOf('l3s32_tell_cyclist'), say: V('Dặn cô đạp xe: ĐẠP XE PHẢI CẨN THẬN!', 'Tell the cyclist: BE CAREFUL WHEN YOU RIDE!'), said: V('Cô nắm chặt ghi đông bằng cả hai tay. Giờ chỉ chỗ đứng cho cô!', 'She takes the handlebars with both hands. Now show her where to stand!'),
        gag: gag(['骑车', '要', '小心'], x => V(`${x[0] === '骑车' ? 'Đạp xe' : 'Ngủ'} ${x[1] === '要' ? 'phải' : 'đừng'} ${x[2] === '小心' ? 'cẩn thận' : 'hát'}.`, `When you ${x[0] === '骑车' ? 'ride' : 'sleep'}, ${x[1] === '要' ? 'do' : 'don’t'} ${x[2] === '小心' ? 'be careful' : 'sing'}.`), [
          V('Bát Giới ngủ gật trên yên xe. ĐẠP XE là 骑车.', 'Pigsy nods off in the saddle. To RIDE is 骑车.'), V('Bát Giới buông cả hai tay ra! PHẢI là 要, không có 不.', 'Pigsy lets go with both hands! You MUST is 要, without 不.'), V('Bát Giới vừa đạp vừa hát, đâm vào cột đèn. CẨN THẬN là 小心.', 'Pigsy sings as he rides, straight into a lamp post. CAREFUL is 小心.')]) },
      { slots: [['路边', '猫'], ['很', '不'], ['好吃', '安全']], want: ['路边', '很', '安全'], about: ['路边', '很', '安全'], line: lineOf('l3s32_side_safe'), say: V('Cô không biết đứng đâu. Nói: LỀ ĐƯỜNG RẤT AN TOÀN!', 'She does not know where to stand. Say: THE ROADSIDE IS VERY SAFE!'),
        gag: gag(['路边', '很', '安全'], x => V(`${x[0] === '路边' ? 'Lề đường' : 'Con mèo'} ${x[1] === '很' ? 'rất' : 'không'} ${x[2] === '安全' ? 'an toàn' : 'ngon'}.`, `The ${x[0] === '路边' ? 'roadside' : 'cat'} is ${x[1] === '很' ? 'very' : 'not'} ${x[2] === '安全' ? 'safe' : 'tasty'}.`), [
          V('Con mèo xù lông, nhảy lên nóc xe. LỀ ĐƯỜNG là 路边.', 'The cat puffs up and jumps onto a car. The ROADSIDE is 路边.'), V('Cô vội chạy ngược ra giữa đường! RẤT là 很, còn 不 là không.', 'She runs right back into the road! VERY is 很, and 不 is not.'), V('Bát Giới liếm thử hòn đá lát đường. AN TOÀN là 安全.', 'Pigsy licks the kerb to find out. SAFE is 安全.')]) },
    ],
  }),
  l3s32b_ink2: street(mend({
    who: 'tripitaka', words: ['小心', '注意', '经过'], hide: true, next: 'l3s32b_pig',
    get only() { return { 注: PARTS.注, 意: PARTS.意, 经: PARTS.经, ...gaps({ 心: [1, 2, 3], 过: [3, 4, 5] }) }; },
    holes: [{ hz: '小心车', at: [0, 1], caption: V('cẩn thận xe', 'watch out for the car'), line: '小心' }, { hz: '请注意', at: [1, 2], caption: V('xin chú ý', 'attention, please'), line: '注意' }, { hz: '我经过学校', at: [1, 2], caption: V('mình đi ngang trường', 'I pass the school'), line: '经过' }],
    say: i => [V('Sơn lại biển báo, từ trí nhớ! “Cẩn thận xe”: nhỏ, rồi trái tim.', 'Repaint the warnings, from memory! “Watch out for the car”: small, then heart.'), V('“Xin chú ý”: rót vào, rồi ý nghĩ.', '“Attention, please”: pour in, then the mind.'), V('“Mình đi ngang trường”: sợi chỉ dọc, rồi qua.', '“I pass the school”: the thread, then across.')][i],
    after: V('Sơn còn ướt! Bát Giới, đừng dựa vào biển…', 'Wet paint! Pigsy, do not lean on that sign…'),
  })),
  l3s32b_pig: street(readable(lies({
    words: ['司机', '安全', '小心', '经过'], next: 'l3s32b_end', say: V('Bát Giới dính đầy sơn, đòi làm cảnh sát giao thông. Khớp thì tới 对, không khớp thì tới 不对!', 'Covered in paint, Pigsy wants to direct the traffic. If it fits, walk to 对. If not, to 不对!'), after: V('Bát Giới bị phạt: lau sạch mọi vạch trắng.', 'Pigsy gets his fine: he has to scrub every white stripe.'),
    rounds: [
      told('l3s32_driver', 'zcdriver', true, ['司机'], 'Người này cầm vô lăng kìa: 他是司机 là đúng!', 'Look, this one is at the wheel: 他是司机 is true!'), told('l3s32_safe', 'zcdanger', false, ['安全'], 'Xe chạy sát hai bên! Ở đây không 安全 chút nào.', 'Cars on both sides! It is not 安全 here at all.'),
      told('l3s32_rides_careful', 'zcjuggle', false, ['小心'], 'Buông cả hai tay để tung bóng! Thế mà 小心 à?', 'No hands, and juggling! Is that 小心?'), told('l3s32_he_passes', 'zcpass', true, ['经过'], 'Người này đi ngang qua trường: 他经过学校 là đúng!', 'This one walks past the school: 他经过学校 is true!'),
    ],
  }))),
  l3s32b_end: street({
    who: 'wukong', read: true, apart: true, next: 'l3s32c_intro', watch: () => ROOM, card: () => wonCard(CROSS_B, g), enter: () => { pair('cheer', 'cheer'); show('zcbell', -3.3, -3.4, .8); tomorrow(...CROSS_B); sfx.win(); },
    say: V('Làn an toàn đã kẻ xong! Chỉ còn một chuyện: sau vạch cuối cùng, tấm ảnh… hết mất. Nghỉ ở đây, hay kéo nó dài thêm?', 'The safe lanes are marked! Just one thing left: behind the last stripe, the picture simply… stops. Rest here, or make it longer?'),
  }),
};

// ---- Chapter 32C: One stripe farther -----------------------------------------------------------------------------------------------------
const STRIPES: Row = {
  five: one(0, 'zcmfive', 'Thước dây ghi 5 mét: 五米.', 'The tape says 5 metres: 五米.'), first: one(1, 'zcfirst', 'Người đội mũ mời người kia đi trước: 你先走.', 'The one with the cap lets the other go first: 你先走.'),
  part: one(2, 'zcpart', 'Một đoạn đường giữa hai lá cờ: 这段路.', 'A stretch of road between two flags: 这段路.'), twenty: one(3, 'zcmtwenty', 'Thước dây ghi 20 mét: 二十米.', 'The tape says 20 metres: 二十米.'),
};
const LONG = {
  five: V('Câu này là 还有五米: còn NĂM MÉT.', 'It says 还有五米: FIVE METRES left.'), twenty: V('Câu này là 还有二十米: còn HAI MƯƠI MÉT.', 'It says 还有二十米: TWENTY METRES left.'),
  part: V('Câu này là 这段路很长: ĐOẠN đường này dài.', 'It says 这段路很长: this STRETCH of road is long.'), first: V('Câu này là 你先走: bạn đi TRƯỚC.', 'It says 你先走: you go FIRST.'),
};
const LONG_CALLS: Call[] = [
  { need: 'twenty', words: ['米'], line: 'l3s32_m_twenty', meant: LONG.twenty }, { need: 'first', words: ['先'], line: 'l3s32_first', meant: LONG.first },
  { need: 'five', words: ['米'], line: 'l3s32_m_five', meant: LONG.five }, { need: 'part', words: ['段'], line: 'l3s32_part', meant: LONG.part },
];

type Stop = 'lights' | 'cross' | 'driver' | 'exit';
const STOPS: Record<Stop, { x: number; button: Both; done: Both }> = {
  lights: { x: FROM[0], button: V('Nhìn đèn', 'Look at the lights'), done: V('Đã nhìn đèn: xanh rồi.', 'You looked at the lights: green.') }, cross: { x: FROM[1], button: V('Qua đường', 'Cross the road'), done: V('Đã qua đường.', 'You crossed the road.') },
  driver: { x: FROM[2], button: V('Tới chỗ bác tài', 'Go to the driver'), done: V('Đã gặp bác tài.', 'You met the driver.') }, exit: { x: FROM[3], button: V('Rời lòng đường', 'Leave the road'), done: V('Đã rời khỏi lòng đường.', 'You left the road.') },
};
/** Two things to do, and what is said first is done first. The last pairs are the same places the other way round. */
const PAIRS: { line: string; do: [Stop, Stop]; words: string[]; meant: Both }[] = [
  { line: 'l3s32_then_cross', do: ['lights', 'cross'], words: ['先', '然后'], meant: V('先看红绿灯: nhìn đèn TRƯỚC, 然后 mới qua đường.', '先看红绿灯: the lights come FIRST, and 然后 you cross.') },
  { line: 'l3s32_then_leave', do: ['driver', 'exit'], words: ['先', '然后', '遇到', '离开'], meant: V('先遇到司机: gặp bác tài TRƯỚC, 然后离开马路.', '先遇到司机: FIRST meet the driver, 然后离开马路.') },
  { line: 'l3s32_then_driver', do: ['exit', 'driver'], words: ['先', '然后', '离开'], meant: V('先离开马路: rời lòng đường TRƯỚC, 然后找司机.', '先离开马路: FIRST leave the road, 然后找司机.') },
  { line: 'l3s32_then_lights', do: ['driver', 'lights'], words: ['先', '然后'], meant: V('先找司机: tìm bác tài TRƯỚC, 然后看红绿灯.', '先找司机: FIRST find the driver, 然后看红绿灯.') },
];
const following = (): Step => {
  let r = 0, half = false, still = false;
  const put4 = (): void => { clearCloth(); show('zclights', STOPS.lights.x, .1, .95); show('zcroad', STOPS.cross.x, .1, .95); driver(STOPS.driver.x, .1, { mood: 'wave' }); show('zcexit', STOPS.exit.x, .1, .95); };
  const again = (): void => { half = false; crossing.green = false; }; // whoever slips begins at the first stripe, and has to look at the lights again
  const target = (id: Stop): Target => {
    const p = PAIRS[r], s = STOPS[id], here = { x: s.x, z: 1.1, reach: 1.3, y: 3.2, id, words: p.words, button: s.button };
    if (id !== p.do[half ? 1 : 0]) {
      const early = !half && id === p.do[1], back = early ? id === 'cross' ? V('Đèn còn đỏ! Vụt, bạn bật về vạch đầu.', 'The lights are still red! Whoosh, back to the first stripe.') : V('Vụt! Ngược thứ tự rồi, về lại vạch đầu.', 'Whoosh! That is the wrong way round. Back to the first stripe.') : V('Vụt! Không ai nhắc tới chỗ này. Về lại vạch đầu.', 'Whoosh! Nobody spoke of this place. Back to the first stripe.');
      return { ...here, no: both(back, p.meant), act: () => { q.gone = []; again(); burst(s.x, 1.4, .8, 16, GREY); place(-2.8, 4.8); } };
    }
    return { ...here, act: () => {
      burst(s.x, 1.4, .8, 26, GOLD); if (id === 'lights') crossing.green = true;
      if (!half) { half = true; q.msg = V(`${s.done.vi} Rồi sao nữa?`, `${s.done.en} And then?`); sfx.good(); paint(); return; }
      if (r === PAIRS.length - 1) { solved(); return; }
      nextRound(r === 1 ? V('Đúng thứ tự! Cẩn thận: câu sau đảo ngược đấy.', 'The right order! Careful: the next one is turned round.') : V('Đúng thứ tự! Nghe tiếp.', 'The right order! Listen again.')); q.t = -1.7; still = true; later(1.5, () => { still = false; r++; again(); put4(); place(-2.8, 4.8); q.look = 0; paint(); });
    } };
  };
  return street(readable({
    who: 'villager', name: () => DRIVER, label: V('Nghe rồi làm đúng thứ tự', 'Listen and do it in order'), kind: 'T10', words: ['先', '然后', '遇到', '离开'], hear: true, ears: true, get line() { return lineOf(PAIRS[r].line); }, next: 'l3s32c_say', apart: true, max: 4, watch: () => FOUR, at: () => ({ x: 0, z: 1 }),
    say: V('Mỗi câu có hai việc. Nghe xem việc nào TRƯỚC, việc nào SAU, rồi làm đúng thứ tự!', 'Each line has two things to do. Hear which comes FIRST and which comes THEN, and do them in that order!'), after: V('先 đứng trước, 然后 theo sau. Không ai bị kéo về vạch đầu nữa!', '先 comes first, 然后 follows. Nobody is pulled back to the first stripe any more!'),
    enter: () => { r = 0; still = false; again(); put4(); place(-2.8, 4.8); q.look = 0; }, go: () => still ? [] : (Object.keys(STOPS) as Stop[]).filter(id => !half || id !== PAIRS[r].do[0]).map(target),
  }));
};

/** The strip behind the last stripe: exactly twenty metres, out of rolls of five and ten. And nobody walks on it before the lights are green. */
const strip = (): Step => {
  const ALL = 20, EDGE = -ALL * METRE / 2, BACK = -1.7;
  let laid: number[] = [], busy = false;
  const sum = (): number => laid.reduce((a, b) => a + b, 0);
  const put4 = (): void => {
    clearCloth(); show('zclast', 0, BACK); let at = EDGE; const n = { 5: 0, 10: 0 };
    for (const m of laid as (5 | 10)[]) { show((m === 5 ? `zcfive${++n[5]}` : `zcten${++n[10]}`) as Thing, at + m * METRE / 2, BACK); at += m * METRE; }
    show('zcrollfive', FROM[0], .2, .85); show('zcrollten', FROM[1], .2, .85); show('zclights', FROM[2] - .12, .2, .8); cyclist(FROM[3] + .12, .2, { r: -.2 }); driver(3.2, BACK - .9, { r: -.5, mood: 'wave' });
  };
  const tellIt = (m: Both): void => { sfx.thud(); q.msg = m; paint(); };
  const add = (m: 5 | 10) => (): void => {
    if (sum() + m > ALL) { laid = []; tellIt(V(`Dài quá ${ALL} mét! Dải giấy cuộn vèo trở lại. Trải lại từ đầu nhé.`, `Longer than ${ALL} metres! The strip rolls itself up again. Start over.`)); put4(); return; }
    laid.push(m); put4(); sfx.good(); burst(EDGE + sum() * METRE, .5, BACK, 20, GOLD); q.msg = sum() === ALL ? V('Đủ 二十米! Giờ thì đèn, rồi mới qua.', 'That makes 二十米! Now the lights, and then across.') : V(`Đã trải ${sum()} mét. Còn ${ALL - sum()} mét.`, `${sum()} metres are down, ${ALL - sum()} to go.`); paint();
  };
  const walk = (): void => {
    if (sum() === ALL && crossing.green) { crossing.across = true; clearCloth(); show('zclast', 0, BACK); show('zcten1', EDGE + 5 * METRE, BACK); show('zcten2', EDGE + 15 * METRE, BACK); cyclist(.6, BACK + .2, { r: .5, mood: 'cheer' }); driver(3.2, BACK - .9, { r: -.5, mood: 'cheer' }); burst(0, 1.6, BACK, 44, GOLD, 6); solved(lineOf('l3s32_then_cross')); return; }
    const red = !crossing.green; busy = true; crossing.green = false;
    tellIt(red ? V('Đèn còn đỏ! Vụt, cô về lại vạch đầu. 先看红绿灯, lần nào cũng vậy!', 'The lights are red! Whoosh, she is back at the first stripe. 先看红绿灯, every single time!') : V(`Mới có ${sum()} mét, còn thiếu ${ALL - sum()}! Vụt, cô về lại vạch đầu. Đèn cũng đỏ lại rồi.`, `Only ${sum()} metres, and ${ALL - sum()} are missing! Whoosh, she is back at the first stripe. And the lights are red again.`));
    cyclist(EDGE + sum() * METRE, BACK + .2, { r: .5, mood: 'sad' }); later(1.4, () => { busy = false; put4(); paint(); });
  };
  return street({
    who: 'villager', name: () => DRIVER, label: V('Trải đường rồi mới qua', 'Lay the strip, then cross'), next: 'l3s32c_pig', apart: true, max: 4, watch: () => ({ ...FOUR, pitch: .36 }), at: () => ({ x: 0, z: BACK }), line: lineOf('l3s32_m_twenty'),
    say: V('Bác tài đo từ vạch cuối: 还有二十米. Trải dải giấy cho vừa đúng, nhìn đèn, rồi mới cho cô qua.', 'The driver measures from the last stripe: 还有二十米. Lay a strip that fits exactly, look at the lights, and only then let her cross.'),
    after: V('Bánh xe lăn qua vạch cuối… và lăn tiếp! Lần đầu tiên có dấu bánh xe ở bên kia.', 'The wheels roll over the last stripe… and roll on! For the first time there are tracks on the far side.'),
    enter: () => { laid = []; busy = false; crossing.green = false; put4(); place(0, 4.8); q.look = 0; },
    go: () => busy ? [] : [
      { x: FROM[2], z: 1.2, reach: 1.25, y: 3, id: 'look', button: V('Nhìn đèn', 'Look at the lights'), poor: sum() !== ALL || crossing.green, act: () => { crossing.green = true; sfx.good(); burst(FROM[2], 1.6, .4, 20, [0x35b86a, 0xffffff]); q.msg = V('Đèn xanh! Giờ thì qua được.', 'Green! Now it is safe to cross.'); paint(); } },
      { x: FROM[0], z: 1.2, reach: 1.25, y: 3, id: 'five', button: V('Trải 5 mét', 'Lay 5 metres'), poor: sum() + 5 > ALL, act: add(5) }, { x: FROM[1], z: 1.2, reach: 1.25, y: 3, id: 'ten', button: V('Trải 10 mét', 'Lay 10 metres'), poor: sum() + 10 > ALL, act: add(10) },
      { x: FROM[3], z: 1.2, reach: 1.25, y: 3, id: 'walk', button: V('Cho cô qua', 'Let her cross'), poor: sum() !== ALL || !crossing.green, act: walk },
    ],
  });
};

const THREE: Record<string, Step> = {
  l3s32c_intro: street(halves(tell({
    who: 'villager', name: () => DRIVER, line: () => 'l3s32_m_twenty', next: 'l3s32c_teach1', watch: ROOM, enter: () => { fresh(); pair('', 'wave'); show('zcmtwenty', -3.3, -3.4, .8); },
    text: () => V('Bác tài cầm thước dây đo từ vạch cuối tới lề bên kia. Còn thiếu hai mươi mét đường! Người chụp bấm máy sớm quá, nên thế giới dừng ở đó. Mình vẽ tiếp nhé?', 'The driver measures from the last stripe to the far side. Twenty metres of road are missing! Whoever took the picture pressed too soon, and there the world stops. Shall we draw the rest?'),
  }))),
  l3s32c_teach1: street(teach({
    who: 'sandy', next: 'l3s32c_read',
    list: [
      { ch: '米', word: '米', say: V('Hình hạt gạo! 米 là gạo, và cũng là MÉT.', 'Grains of rice! 米 is rice, and it is a METRE too.'), does: alone('zcmtwenty') },
      { ch: '段', word: '段', only: PARTS.段, say: V('Viết 殳, bàn tay cầm búa, bên phải: chặt ra từng ĐOẠN!', 'Write 殳, a hand with a hammer, on the right: something cut into STRETCHES!'), does: alone('zcpart') },
      { ch: '先', word: '先', only: PARTS.先, say: V('Viết 儿, đôi chân, ở dưới: chân bước TRƯỚC!', 'Write 儿, a pair of legs, below: the feet that go FIRST!'), does: alone('zcfirst') },
    ],
    after: V('五米 là năm mét, 一段路 là một đoạn đường, 你先走 là bạn đi trước.', '五米 is five metres, 一段路 a stretch of road, and 你先走 means you go first.'),
  })),
  l3s32c_read: readFour({
    row: STRIPES, name: V('Sổ đo của bác tài', 'The driver’s notebook'), next: 'l3s32c_hear1', say: V('Bác tài ghi lại mọi thứ đo được. Đọc từng dòng rồi tới đúng chỗ!', 'The driver wrote down every measurement. Read each line, and go where it belongs!'), after: V('Số đo nào cũng khớp! Giờ nghe bác đọc to.', 'Every measurement fits! Now hear them read out.'),
    notices: [
      { line: 'l3s32_part', words: ['段'], need: 'part', meant: LONG.part, said: said('Đúng đoạn đường giữa hai lá cờ! Dòng tiếp theo.', 'The stretch between the flags! Next line.') }, { line: 'l3s32_m_five', words: ['米'], need: 'five', meant: LONG.five, said: said('Đúng 5 mét! Dòng tiếp theo.', 'Five metres it is! Next line.') },
      { line: 'l3s32_first', words: ['先'], need: 'first', meant: LONG.first, said: said('Đúng rồi, nhường người ta đi trước! Còn một dòng.', 'Right, letting the other go first! One left.') }, { line: 'l3s32_m_twenty', words: ['米'], need: 'twenty', meant: LONG.twenty, said: NONE },
    ],
  }),
  l3s32c_hear1: hearFour({ row: STRIPES, calls: LONG_CALLS, name: DRIVER, next: 'l3s32c_ink1', say: V('Bác tài đọc số đo qua cửa xe. Nghe rồi tới đúng chỗ!', 'The driver calls out from the car window. Listen, and go to the right place!'), after: V('Năm mét, hai mươi mét, đoạn nào, ai trước: chuẩn từng li!', 'Five metres, twenty metres, which stretch, who goes first: spot on!') }),
  l3s32c_ink1: street(mend({
    who: 'tripitaka', words: ['米', '段', '先'], trace: true, hide: true, next: 'l3s32c_teach2', get only() { return { 段: PARTS.段, ...gaps({ 米: [2, 3, 4, 5], 先: PARTS.先 }) }; },
    holes: [{ hz: '二十米', at: 2, caption: V('hai mươi mét', 'twenty metres'), line: '米' }, { hz: '这段路', at: 1, caption: V('đoạn đường này', 'this stretch of road'), line: '段' }, { hz: '你先走', at: 1, caption: V('bạn đi trước', 'you go first'), line: '先' }],
    say: i => [V('Ghi lên bản vẽ con đường mới! “Hai mươi mét”: hạt gạo.', 'Label the plan of the new road! “Twenty metres”: the grains of rice.'), V('“Đoạn đường này”: bàn tay cầm búa.', '“This stretch of road”: the hand with the hammer.'), V('“Bạn đi trước”: đôi chân bước trước.', '“You go first”: the feet that go ahead.')][i],
    after: V('Bản vẽ xong rồi. Nhưng đi thế nào cho đúng thứ tự?', 'The plan is ready. But what has to be done in which order?'),
  })),
  l3s32c_teach2: street(teach({
    who: 'tripitaka', next: 'l3s32c_signs',
    list: [
      { ch: '然', word: '然后', only: PARTS.然, say: V('Viết 灬, bốn đốm lửa, ở dưới. 然 như vậy + 后 sau: SAU ĐÓ!', 'Write 灬, four sparks, below. 然 so + 后 after: THEN!'), does: alone('zcthen') },
      { ch: '遇', word: '遇到', only: PARTS.遇, say: V('Viết 辶, bước chân, ở dưới. 遇 gặp + 到 tới: TÌNH CỜ GẶP!', 'Write 辶, feet on the road, below. 遇 meet + 到 reach: to RUN INTO somebody!'), does: alone('zcmeet') },
      { ch: '开', word: '离开', say: V('离 cách xa + 开 tách ra: RỜI KHỎI!', '离 away from + 开 apart: to LEAVE!'), does: alone('zcleave') },
    ],
    after: V('先… 然后… là trước… rồi sau đó… 遇到 là gặp, 离开 là rời đi.', '先… 然后… is first… then… 遇到 is to run into, 离开 is to leave.'),
  })),
  l3s32c_signs: street(impostor({
    who: 'sandy', words: ['然后', '遇到', '离开', '先'], next: 'l3s32c_order', say: V('Bát Giới treo biển cho con đường mới. Tấm nào sai?', 'Pigsy hung the signs for the new road. Which one is wrong?'), after: V('Biển đã đúng! Giờ nghe bác tài dặn thứ tự.', 'The signs are right! Now hear the driver explain the order.'),
    rounds: [
      { said: V('Đúng! Hai người tình cờ gặp nhau: 遇到. Thêm lượt nữa.', 'Right! Two people run into each other: 遇到. Once more.'), stands: [wrong('离开', 'zcmeet', '遇到', ['遇到', '离开']), fine('你先走', 'zcfirst', 'Nhường người kia đi trước: 你先走 đúng rồi.', 'Letting the other go first: 你先走 is right.', ['先']), fine('然后', 'zcthen', 'Tranh một, mũi tên, rồi tranh hai: 然后 đúng rồi.', 'Picture one, an arrow, picture two: 然后 is right.', ['然后'])] },
      { said: V('Đúng! Từ tranh một sang tranh hai: 然后. Lượt cuối.', 'Right! From picture one on to picture two: 然后. Last one.'), stands: [fine('离开', 'zcleave', 'Bước ra khỏi khung ảnh: 离开 đúng rồi.', 'Walking out of the frame: 离开 is right.', ['离开']), wrong('生病', 'zcthen', '然后', ['然后']), fine('遇到', 'zcmeet', 'Hai người gặp nhau: 遇到 đúng rồi.', 'Two people run into each other: 遇到 is right.', ['遇到'])] },
      { said: NONE, stands: [fine('遇到', 'zcmeet', 'Hai người gặp nhau: 遇到 đúng rồi.', 'Two people run into each other: 遇到 is right.', ['遇到']), wrong('睡觉', 'zcleave', '离开', ['离开']), fine('你先走', 'zcfirst', 'Nhường người kia đi trước: 你先走 đúng rồi.', 'Letting the other go first: 你先走 is right.', ['先'])] },
    ],
  })),
  l3s32c_order: following(),
  l3s32c_say: bossing({
    words: ['你', '先', '走', '看', '红绿灯', '然后', CROSS, '马路', '我', '遇到', '司机'], next: 'l3s32c_ink2', after: V('Bác tài bắt tay cô đạp xe. Ba ngày vẫy tay, giờ mới được gặp!', 'The driver shakes the cyclist’s hand. Three days of waving, and now they meet at last!'),
    who: t => { if (t === 2) driver(-3.5, .2, { r: .4, mood: 'wave' }); else cyclist(-3.5, .2, { r: .4 }); }, win: ['zcfirst', 'zclights', 'zcmeet'], slip: ['zcbus', 'zcdanger', 'zcleave'],
    asks: [
      { slots: [['我', '你'], ['先', '不'], ['走', '吃']], want: ['你', '先', '走'], about: ['你', '先', '走'], line: lineOf('l3s32_first'), say: V('Cô đạp xe chờ bạn, bạn chờ cô. Mời cô: BẠN ĐI TRƯỚC ĐI!', 'The cyclist waits for you, and you wait for her. Say: YOU GO FIRST!'), said: V('Cô gật đầu cảm ơn. Nhưng khoan, dặn cô đã!', 'She nods her thanks. But wait, one more piece of advice!'),
        gag: gag(['你', '先', '走'], x => V(`${x[0] === '你' ? 'Bạn' : 'Mình'} ${x[1] === '先' ? '' : 'không '}${x[2] === '走' ? 'đi' : 'ăn'}${x[1] === '先' ? ' trước' : ''}.`, `${x[0] === '你' ? 'You' : 'I'} ${x[1] === '先' ? '' : 'don’t '}${x[2] === '走' ? 'go' : 'eat'}${x[1] === '先' ? ' first' : ''}.`), [
          V('Bát Giới chen lên trước, đẩy cả xe đạp. BẠN là 你.', 'Pigsy pushes in front, bicycle and all. YOU is 你.'), V('Hai bên cứ đứng nhìn nhau tới tối. TRƯỚC là 先.', 'You stand and stare at each other until dark. FIRST is 先.'), V('Bát Giới mở hộp cơm ngay trên vạch trắng. ĐI là 走.', 'Pigsy opens his lunch box right on the stripes. To GO is 走.')]) },
      { slots: [['先', '不'], ['看电视', '看红绿灯'], ['然后过马路', '然后睡觉']], want: ['先', '看红绿灯', '然后过马路'], about: ['先', '红绿灯', '马路'], line: lineOf('l3s32_then_cross'), say: V('Dặn cô: NHÌN ĐÈN TRƯỚC, RỒI MỚI QUA ĐƯỜNG!', 'Tell her: FIRST LOOK AT THE LIGHTS, THEN CROSS THE ROAD!'), said: V('Đèn đỏ, cô đứng yên. Đèn xanh, cô đi! Giờ báo tin cho mọi người.', 'Red, and she waits. Green, and she goes! Now tell everybody the news.'),
        gag: gag(['先', '看红绿灯', '然后过马路'], x => V(`${x[1] === '看电视' ? 'Xem ti vi' : 'Nhìn đèn'} ${x[0] === '先' ? 'trước' : 'thì không'}, sau đó ${x[2] === '然后睡觉' ? 'đi ngủ' : 'qua đường'}.`, `${x[0] === '先' ? 'First' : 'Don’t'} ${x[1] === '看电视' ? 'watch TV' : 'look at the lights'}, then ${x[2] === '然后睡觉' ? 'go to sleep' : 'cross the road'}.`), [
          V('Không nhìn mà đi? Két! Vụt! Cô bật về vạch đầu. TRƯỚC là 先.', 'Without looking? Screech! Whoosh! She is back at the first stripe. FIRST is 先.'), V('Bát Giới ngồi xem ti vi trong tủ kính, đèn xanh đỏ ba lượt. ĐÈN là 红绿灯.', 'Pigsy watches TV in a shop window while the lights change three times. The LIGHTS are 红绿灯.'), V('Bát Giới nằm xuống vạch trắng, đắp chăn. QUA ĐƯỜNG là 过马路.', 'Pigsy lies down on the stripes and pulls up a blanket. To CROSS THE ROAD is 过马路.')]) },
      { slots: [['我', '猫'], ['离开', '遇到'], ['司机了', '苹果了']], want: ['我', '遇到', '司机了'], about: ['我', '遇到', '司机'], line: lineOf('l3s32_met'), say: V('Bác tài đứng ngay trước mặt! Báo tin: MÌNH GẶP BÁC TÀI RỒI!', 'The driver is standing right in front of you! Tell everybody: I RAN INTO THE DRIVER!'),
        gag: gag(['我', '遇到', '司机了'], x => V(`${x[0] === '我' ? 'Mình' : 'Con mèo'} ${x[1] === '遇到' ? 'gặp' : 'rời khỏi'} ${x[2] === '司机了' ? 'bác tài' : 'quả táo'} rồi.`, `${x[0] === '我' ? 'I' : 'The cat'} ${x[1] === '遇到' ? 'ran into' : 'left'} the ${x[2] === '司机了' ? 'driver' : 'apple'}.`), [
          V('Con mèo cọ vào chân bác tài, bác quên luôn bạn. MÌNH là 我.', 'The cat rubs against the driver’s legs, and you are forgotten. I is 我.'), V('Bạn vừa quay lưng, bác tài lại bắt đầu vẫy. GẶP là 遇到.', 'You turn away, and the driver starts waving again. To RUN INTO is 遇到.'), V('Quả táo trên ghế xe không biết nói. BÁC TÀI là 司机.', 'The apple on the seat has nothing to say. The DRIVER is 司机.')]) },
    ],
  }),
  l3s32c_ink2: street(mend({
    who: 'tripitaka', words: ['然后', '遇到', '离开'], hide: true, next: 'l3s32c_strip', get only() { return { 然: PARTS.然, 遇: PARTS.遇, 离: PARTS.离, ...gaps({ 后: [3, 4, 5], 到: [6, 7], 开: [2, 3] }) }; },
    holes: [{ hz: '然后向左走', at: [0, 1], caption: V('sau đó đi về bên trái', 'then go left'), line: '然后' }, { hz: '我遇到他了', at: [1, 2], caption: V('mình gặp anh ấy rồi', 'I ran into him'), line: '遇到' }, { hz: '她离开了', at: [1, 2], caption: V('cô ấy đi khỏi rồi', 'she has left'), line: '离开' }],
    say: i => [V('Viết lời chỉ đường lên dải giấy, từ trí nhớ! “Sau đó đi về bên trái”: bốn đốm lửa, rồi phía sau.', 'Write the directions on the strip, from memory! “Then go left”: four sparks, then behind.'), V('“Mình gặp anh ấy rồi”: bước chân, rồi tới nơi.', '“I ran into him”: feet on the road, then arriving.'), V('“Cô ấy đi khỏi rồi”: cách xa, rồi tách ra.', '“She has left”: away from, then apart.')][i],
    after: V('Dải giấy đã sẵn sàng. Trải nó ra sau vạch cuối!', 'The strip is ready. Lay it down behind the last stripe!'),
  })),
  l3s32c_strip: strip(),
  l3s32c_pig: street(readable(lies({
    words: ['米', '遇到', '先', '然后', '离开'], next: 'l3s32c_film', say: V('Bát Giới xin làm người chụp ảnh. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy wants to be the photographer. If it fits, walk to 对. If not, to 不对!'), after: V('Bát Giới chụp được mỗi ngón tay cái của mình.', 'All Pigsy managed to photograph was his own thumb.'),
    rounds: [
      told('l3s32_walk_ride', 'zcthen', true, ['先', '然后'], 'Tranh 1 đi bộ, tranh 2 đạp xe: 先走路，然后骑车 là đúng!', 'Picture 1 walks, picture 2 rides: 先走路，然后骑车 is true!'), told('l3s32_m_five', 'zcmtwenty', false, ['米'], 'Thước dây ghi 20 mét, đâu phải 五米!', 'The tape says 20 metres, and not 五米!'),
      told('l3s32_left', 'zcbike', false, ['离开'], 'Xe đạp vẫn dựng ở đây, chưa ai 离开 cả!', 'The bicycle still stands here, nobody has 离开!'), told('l3s32_met_friend', 'zcmeet', true, ['遇到'], 'Hai người gặp nhau kìa: 他遇到朋友了 là đúng!', 'Look, two people run into each other: 他遇到朋友了 is true!'),
    ],
  })), true),
  l3s32c_film: street(halves(tell({
    who: 'villager', name: () => DRIVER, line: () => 'l3s32_left', next: 'l3s32c_end', watch: ROOM, enter: () => { cyclist(-.5, -2.5, { r: .9, mood: 'cheer' }); driver(1.9, -2.6, { r: -.2, mood: 'wave' }); place(4.9, .7); burst(0, 2.4, -2, 50, [0xffffff, 0xfff6dc], 7); sfx.good(); },
    text: () => V('Tách! Máy ảnh chớp đúng lúc, nhưng cô đạp xe đã chạy quá khung hình. Trong ảnh chỉ còn vạch trắng và hai vệt bánh xe. Bác tài thôi vẫy tay, lục túi tìm một thứ…', 'Click! The shutter goes off right on cue, but the cyclist has already ridden beyond the picture. All it shows are white stripes and the tracks of two wheels. The driver stops waving, and searches a pocket…'),
  })), true),
  l3s32c_end: street({
    who: 'wukong', read: true, apart: true, next: 'l3s33a_intro', watch: () => ROOM, card: () => wonCard(CROSS_C, g), buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s32a_intro') }],
    enter: () => { show('zckey', -3.1, -3.3, 1); pair('cheer', 'cheer'); tomorrow(...CROSS_C); sfx.win(); later(.6, () => say(lineOf('l3s32_then_cross'))); },
    say: V('Cô đã qua đường! Bác tài đưa bạn một chiếc chìa khóa khách sạn. Trên thẻ có tấm ảnh nhỏ: chính cô đạp xe, vẫn đang đợi đèn. Phòng nào vậy nhỉ? Mai mình đi tiếp nhé!', 'She is across! The driver hands you the key of a hotel. On its tag is a small picture: the same cyclist, still waiting at the lights. Which room is that? To be continued!'),
  }, true),
};

for (const [steps, from] of [[ONE, 'l3s32a_intro'], [TWO, 'l3s32b_intro'], [THREE, 'l3s32c_intro']] as const) onMeadow(steps, from, V('Vạch sang đường không có điểm cuối', 'The crossing that never ends'));
