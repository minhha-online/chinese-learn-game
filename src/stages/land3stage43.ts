// The Visitor's Toothbrush (design/stage-43-plan.md): Stage 43, in Land 3 (HSK 3).
// Chapter 43A puts three notes of the clinic under their dates. Chapter 43B sorts the wash kits and finds the smaller bag.
// Chapter 43C answers a worried call, and learns where the visitor went. Nobody is asked to guess an illness: only what is said counts.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, save, solved, store, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const WARD_A = ['病人', '住院', '出院', '发烧', '感冒', '健康', '腿'];
export const WARD_B = ['脚', '嘴', '牙', '刷', '牙刷', '洗澡', '照顾'];
export const WARD_C = ['关心', '担心', '放心', '需要', '刚', '刚刚'];

const NURSE = V('Cô y tá', 'The nurse'), RUNNER = V('Người chạy cuối', 'The last runner'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the reception of the clinic, by day. */
const ward = (s: Step): Step => { const { enter } = s; return at('ward')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const nurse = (x: number, z: number, more: Partial<Guest> = {}): void => put('nurse', x, z, more);
const runner = (x: number, z: number, more: Partial<Guest> = {}): void => put('runner', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

/** Something to find out by trying, with no word at stake: only the right thing at the right time goes on, and every other answers in its own way. */
interface Trial { id: string; x: number; z?: number; /** How high its arrow hangs. */ y?: number; button: Both; /** Is this what helps now? */ right: () => boolean; act: () => Both | null }
const tryOut = (o: { next: string; line: string; label: Both; say: Both; after: Both; lay: () => void; start: () => void; /** Where Wukong stands at first, so that he hides nothing. */ from?: number; trials: Trial[] }): Step => ({
  who: 'villager', name: () => NURSE, label: o.label, next: o.next, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf(o.line), say: o.say, after: o.after,
  enter: () => { place(o.from ?? -1.6, 5.2); q.look = 0; o.start(); clearCloth(); o.lay(); },
  go: () => o.trials.map((t): Target => ({ x: t.x, z: t.z ?? 1.4, reach: .95, y: t.y ?? 3.6, id: t.id, button: t.button, poor: !t.right(), act: () => {
    const good = t.right(), told = t.act();
    if (!told) { clearCloth(); o.lay(); burst(t.x, 1.8, .4, 44, GOLD, 6); solved(lineOf(o.line)); return; }
    if (good) sfx.tap(); else sfx.thud(); burst(t.x, 1.6, .4, 18, good ? GOLD : GREY); clearCloth(); o.lay(); q.msg = told; paint();
  } })),
});

// ---- Chapter 43A: Two different dates -------------------------------------------------------------------------------------------------------
const BEDS: Row = {
  leave: one(0, 'wdleave', 'Xách vali, ôm hoa, mũi tên đi ra khỏi phòng khám: 出院.', 'A case, flowers, and an arrow that leads out of the clinic: 出院.', .95),
  patient: one(1, 'wdpatient', 'Áo ngủ, băng đầu, ngồi xe lăn: 病人.', 'Pyjamas, a bandage and a wheelchair: 病人.', .95),
  fever: one(2, 'wdfever', 'Mặt đỏ bừng, nhiệt kế lên cao: 发烧.', 'A red face, and a thermometer that climbs high: 发烧.', .95),
  stay: one(3, 'wdstay', 'Xách vali, mũi tên đi vào phòng khám: 住院.', 'A case, and an arrow that leads into the clinic: 住院.', .95),
};
const NOTES = {
  patient: V('Câu này là 他是病人: anh ấy là BỆNH NHÂN.', 'It says 他是病人: he is a PATIENT.'), stay: V('Câu này là 她住院了: cô ấy NHẬP VIỆN rồi.', 'It says 她住院了: she is IN HOSPITAL now.'),
  leave: V('Câu này là 明天可以出院: ngày mai được XUẤT VIỆN.', 'It says 明天可以出院: tomorrow somebody may LEAVE HOSPITAL.'), fever: V('Câu này là 我发烧了: mình bị SỐT rồi.', 'It says 我发烧了: I have a FEVER.'),
};
const BED_CALLS: Call[] = [
  { need: 'stay', words: ['住院'], short: 'l3s43_stay', full: 'l3s43_stay_not', meant: NOTES.stay },
  { need: 'fever', words: ['发烧'], short: 'l3s43_fever', full: 'l3s43_fever_not', meant: NOTES.fever },
  { need: 'leave', words: ['出院'], short: 'l3s43_leave', full: 'l3s43_leave_not', meant: NOTES.leave },
  { need: 'patient', words: ['病人'], short: 'l3s43_patient', full: 'l3s43_patient_not', meant: NOTES.patient },
];
const HEALTH: Row = {
  well: one(0, 'wdwell', 'Nâng tạ, có dấu tích xanh: 身体很健康.', 'Somebody lifts a weight, under a green tick: 身体很健康.', .95),
  leg: one(1, 'wdleg', 'Cả cái chân, đau ở ống chân: 我的腿疼.', 'A whole leg, and the shin hurts: 我的腿疼.', .92),
  hand: one(2, 'wdhand', 'Đây là bàn tay dán băng. Không ai nhắc tới nó.', 'This is a hand with a plaster. Nobody spoke of it.', .95),
  cold: one(3, 'wdcold', 'Mũi đỏ, khăn quàng, tuyết rơi: 我感冒了.', 'A red nose, a scarf and snow: 我感冒了.', .95),
};
const HEALTH_CALLS: Call[] = [
  { need: 'cold', words: ['感冒'], short: 'l3s43_cold', full: 'l3s43_cold_not', meant: V('我感冒了: mình bị CẢM rồi.', '我感冒了: I have caught a COLD.') },
  { need: 'well', words: ['健康'], short: 'l3s43_well', full: 'l3s43_well_not', meant: V('身体很健康: người rất KHỎE MẠNH.', '身体很健康: somebody is in very good HEALTH.') },
  { need: 'leg', words: ['腿'], short: 'l3s43_leg', full: 'l3s43_leg_not', meant: V('我的腿疼: CHÂN mình đau.', '我的腿疼: my LEG hurts.') },
];

/** The days on the wall, and how many of them have their notes. */
const NOTE = ['fever', 'stay', 'leave'] as const, WALLS = ['wddayone', 'wddaytwo', 'wddaythree', 'wddaydone'] as const, SIGNS = { leave: 'wdnleave', fever: 'wdnfever', stay: 'wdnstay' } as const, SPOT = { leave: -2.3, fever: 0, stay: 2.3 } as const;
let day = 0;
const pinned = (id: typeof NOTE[number], button: Both): Trial => ({ id, x: SPOT[id], z: 2, y: 2.4, button, right: () => NOTE[day] === id, act: () => {
  if (NOTE[day] !== id) { const back = day > 0; day = 0; return back ? V('Sai ngày rồi! Cái giường lăn một mạch về quầy. Làm lại từ ngày 3 nhé.', 'The wrong day! The bed rolls all the way back to the desk. Start again with the 3rd.') : V('Cái giường không nhúc nhích. Mũi tên đỏ chỉ vào ngày 3: trong hình có cái gì?', 'The bed will not move. The red arrow points at the 3rd: what does its picture show?'); }
  day++; return day === 3 ? null : day === 1 ? V('发烧: đúng ngày 3! Cái giường lăn tới ngày 4.', '发烧: that was the 3rd! The bed rolls on to the 4th.') : V('住院: đúng ngày 4! Còn ngày 9.', '住院: that was the 4th! Now the 9th.');
} });
const datesStep = (): Step => tryOut({
  next: 'l3s43a_teach2', line: 'l3s43_gone', label: V('Xếp giấy theo ngày', 'Put the notes in order'),
  say: V('Mũi tên đỏ chỉ vào một ngày. Nhìn hình của ngày ấy, rồi chọn tờ giấy ghi đúng chuyện đó!', 'The red arrow points at a day. Look at its picture, and take the note that tells the same!'),
  after: V('Ngày 3 发烧, ngày 4 住院, ngày 9 出院. Suốt những ngày ấy, có ai đó ở bên cô.', '发烧 on the 3rd, 住院 on the 4th, 出院 on the 9th. And all that time somebody was with her.'),
  start: () => { day = 0; }, from: .42,
  lay: () => { show(WALLS[day], 0, -3.4, .95); show('wdbed', -1.9 + day * 1.3, -1.9, .85); for (const n of NOTE) show(SIGNS[n], SPOT[n], .8, .82); nurse(-4.1, -1, { r: .5, mood: day === 3 ? 'cheer' : 'wave' }); runner(4.1, -1, { r: -.5, mood: day === 3 ? 'cheer' : '' }); },
  trials: [pinned('leave', V('Lấy tờ 出院', 'Take the note 出院')), pinned('fever', V('Lấy tờ 发烧', 'Take the note 发烧')), pinned('stay', V('Lấy tờ 住院', 'Take the note 住院'))],
});

let turnA = 0;
const askWard = (): void => { nurse(-3.5, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['wdleave', 'wdcold', 'wdwell'] as const)[turnA] ?? 'wdwell', 3.6, -.3, .75); };
const wardAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) nurse(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['wdleave', 'wdcold', 'wdwell'] as const)[turnA] : (['wdstay', 'wdtowel', 'wdleg'] as const)[turnA], 1.3, 0, .95); poof(right); if (right) turnA++;
};
const WARD_ASKS: Errand[] = [
  { slots: [['昨天', '明天'], ['不能', '可以'], ['住院', '出院']], want: ['明天', '可以', '出院'], about: ['明天', '可以', '出院'], line: lineOf('l3s43_leave'), does: wardAct,
    say: V('Người bệnh hỏi bao giờ được về. Nói: NGÀY MAI ĐƯỢC XUẤT VIỆN!', 'The patient asks when they may go home. Say: TOMORROW YOU CAN LEAVE HOSPITAL!'), said: V('Người bệnh reo lên! Rồi Bát Giới hắt hơi một cái rõ to.', 'The patient cheers! Then Pigsy sneezes, very loudly.'),
    gag: got => told(got.join(''), `${{ 昨天: 'Hôm qua', 明天: 'Ngày mai' }[got[0]]} ${{ 不能: 'không được', 可以: 'được' }[got[1]]} ${{ 住院: 'nhập viện', 出院: 'xuất viện' }[got[2]]}.`, `${{ 昨天: 'Yesterday', 明天: 'Tomorrow' }[got[0]]} you ${got[0] === '昨天' ? { 不能: 'could not', 可以: 'could' }[got[1]] : { 不能: 'cannot', 可以: 'can' }[got[1]]} ${{ 住院: 'go into hospital', 出院: 'leave hospital' }[got[2]]}.`, [
      V('Hôm qua qua mất rồi, người bệnh ngẩn ra. NGÀY MAI là 明天.', 'Yesterday is over, and the patient looks puzzled. TOMORROW is 明天.'), V('Người bệnh òa khóc, ướt cả gối. ĐƯỢC là 可以!', 'The patient bursts into tears, and the pillow is soaked. CAN is 可以!'), V('Cái giường quay đầu chạy ngược vào trong. XUẤT VIỆN là 出院: 出, đi ra.', 'The bed turns round and rolls back inside. To LEAVE HOSPITAL is 出院: 出, to go out.')], got, ['明天', '可以', '出院']) },
  { slots: [['他', '我'], ['出院', '感冒'], ['吗', '了']], want: ['我', '感冒', '了'], about: ['我', '感冒', '了'], line: lineOf('l3s43_cold'), does: wardAct,
    say: V('Mũi đỏ, hắt hơi liền ba cái. Nói với y tá: MÌNH BỊ CẢM RỒI!', 'A red nose, and three sneezes in a row. Tell the nurse: I HAVE CAUGHT A COLD!'), said: V('Y tá đưa một cốc nước ấm. Người chạy cuối muốn khoe một điều.', 'The nurse brings a cup of warm water. The last runner has something to say.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 出院: 'xuất viện', 感冒: 'bị cảm' }[got[1]]} ${{ 吗: 'à?', 了: 'rồi.' }[got[2]]}`, got[2] === '吗' ? `${{ 他: 'Does he', 我: 'Do I' }[got[0]]} ${{ 出院: 'leave hospital', 感冒: 'have a cold' }[got[1]]}?` : `${{ 他: 'He has', 我: 'I have' }[got[0]]} ${{ 出院: 'left hospital', 感冒: 'caught a cold' }[got[1]]}.`, [
      V('Y tá nhét khăn giấy cho Bát Giới, mà hắn có hắt hơi đâu. MÌNH là 我.', 'The nurse hands the tissues to Pigsy, who never sneezed. I is 我.'), V('Y tá tiễn bạn ra tận cửa, vẫn còn hắt hơi. BỊ CẢM là 感冒.', 'The nurse sees you to the door, sneezing all the way. A COLD is 感冒.'), V('Y tá nghiêng đầu: hỏi ai cơ? Đã xảy ra RỒI thì dùng 了!', 'The nurse tilts her head: are you asking me? For what has happened, use 了!')], got, ['我', '感冒', '了']) },
  { slots: [['衣服', '身体'], ['不', '很'], ['疼', '健康']], want: ['身体', '很', '健康'], about: ['身体', '很', '健康'], line: lineOf('l3s43_well'), does: wardAct,
    say: V('Người chạy cuối nâng tạ bằng một tay. Khen đi: NGƯỜI RẤT KHỎE MẠNH!', 'The last runner lifts a weight with one hand. Say it: IN VERY GOOD HEALTH!'),
    gag: got => told(got.join(''), `${{ 衣服: 'Quần áo', 身体: 'Người' }[got[0]]} ${{ 不: 'không', 很: 'rất' }[got[1]]} ${{ 疼: 'đau', 健康: 'khỏe mạnh' }[got[2]]}.`, `The ${{ 衣服: 'clothes are', 身体: 'body is' }[got[0]]} ${{ 不: 'not', 很: 'very' }[got[1]]} ${{ 疼: 'sore', 健康: 'healthy' }[got[2]]}.`, [
      V('Cái áo khoác ưỡn ngực, tự hào lắm. CƠ THỂ là 身体.', 'The jacket sticks its chest out, very proud. The BODY is 身体.'), V('Cô ấy đặt tạ xuống, phụng phịu. RẤT là 很!', 'She puts the weight down, and sulks. VERY is 很!'), V('Y tá chạy tới với cả cuộn băng. KHỎE MẠNH là 健康.', 'The nurse comes running with a roll of bandage. HEALTHY is 健康.')], got, ['身体', '很', '健康']) },
];

const ONE: Record<string, Step> = {
  l3s43a_intro: ward(halves(tell({
    who: 'villager', name: () => NURSE, line: () => 'l3s43_stay', next: 'l3s43a_teach1', watch: ROOM,
    enter: () => { fresh(); show('wdframe', -2.2, -3.8, 1); runner(.4, -2.6, { r: -.1 }); nurse(2.3, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Trong ảnh về đích có một cánh tay áo ở sát mép. Người ấy đã bỏ máy ảnh xuống, đưa cô chạy cuối tới tận phòng khám này. Y tá nhớ hai cái túi qua đêm, mà chỉ có một bệnh nhân!', 'There is a sleeve at the edge of the finish picture. Somebody put the camera down, and brought the last runner all the way to this clinic. The nurse remembers two overnight bags, and only one patient!'),
  }))),
  l3s43a_teach1: ward(teach({
    who: 'sandy', next: 'l3s43a_read',
    list: [
      { ch: '病', word: '病人', only: PARTS.病, say: V('病 bệnh + 人 người: người bị bệnh, BỆNH NHÂN!', '病 ill + 人 a person: a PATIENT!'), does: alone('wdpatient') },
      { ch: '住', word: '住院', say: V('住 ở lại + 院 viện: NHẬP VIỆN!', '住 to stay + 院 the hospital: to be IN HOSPITAL!'), does: alone('wdstay') },
      { ch: '出', word: '出院', say: V('出 đi ra + 院 viện: XUẤT VIỆN!', '出 to go out + 院 the hospital: to LEAVE HOSPITAL!'), does: alone('wdleave') },
      { ch: '烧', word: '发烧', only: PARTS.烧, say: V('Ngọn lửa 火 ở bên trái: người nóng như lửa, SỐT!', 'A fire, 火, on the left: as hot as fire, a FEVER!'), does: alone('wdfever') },
    ],
    after: V('病人 là bệnh nhân, 住院 là nhập viện, 出院 là xuất viện, 发烧 là sốt.', '病人 is a patient, 住院 to be in hospital, 出院 to leave it, 发烧 to have a fever.'),
  })),
  l3s43a_read: ward(readTo({
    who: 'sandy', name: V('Giấy ở quầy', 'A note at the desk'), label: V('Đọc rồi tới đúng người', 'Read and go there'), button: V('Người này', 'This one'), words: ['病人', '住院', '出院', '发烧'], row: BEDS, next: 'l3s43a_hear1',
    say: V('Quầy còn giữ mấy tờ giấy cũ. Mỗi tờ nói về ai?', 'The desk has kept some old notes. Who does each one speak of?'),
    after: V('Đọc hết rồi! Trong phòng chờ có tiếng người nói chuyện.', 'You read them all! And there are voices in the waiting room.'),
    notices: [
      { line: 'l3s43_fever', words: ['发烧'], need: 'fever', meant: NOTES.fever, said: V('Đúng người bị sốt! Tờ tiếp theo.', 'The one with the fever! Next note.') },
      { line: 'l3s43_patient', words: ['病人'], need: 'patient', meant: NOTES.patient, said: V('Đúng bệnh nhân! Tờ tiếp theo.', 'The patient! Next note.') },
      { line: 'l3s43_stay', words: ['住院'], need: 'stay', meant: NOTES.stay, said: V('Đúng người vào viện! Còn một tờ.', 'The one who goes in! One left.') },
      { line: 'l3s43_leave', words: ['出院'], need: 'leave', meant: NOTES.leave, said: V('', '') },
    ],
  })),
  l3s43a_hear1: ward(hearFour({
    row: BEDS, calls: BED_CALLS, next: 'l3s43a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find them'), button: V('Người này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Chỉ nghe họ nói gì, không phải đoán bệnh. Nghe rồi tới đúng người!', 'Only listen to what they say: nobody has to guess an illness. Then go to the right one!'),
    after: V('Ai vào, ai ra: bạn nghe ra cả!', 'Who goes in and who comes out: you heard it all!'),
  })),
  l3s43a_ink1: ward(mend({
    who: 'tripitaka', words: ['病人', '住院', '出院', '发烧'], trace: true, hide: true, next: 'l3s43a_dates',
    get only() { return { 病: PARTS.病, 烧: PARTS.烧 }; },
    holes: [
      { hz: '是病人', at: 1, caption: V('là bệnh nhân', 'is a patient'), line: '病人' },
      { hz: '她住院了', at: 1, caption: V('cô ấy nhập viện rồi', 'she is in hospital now'), line: '住院' },
      { hz: '可以出院', at: 2, caption: V('được xuất viện', 'can leave hospital'), line: '出院' },
      { hz: '我发烧了', at: 2, caption: V('mình bị sốt rồi', 'I have a fever'), line: '发烧' },
    ],
    say: i => [V('Nước thuốc đổ lên sổ, nhòe mất mấy chữ! “Là bệnh nhân”: 病.', 'Somebody has spilled medicine on the book! “Is a patient”: 病.'), V('“Cô ấy nhập viện rồi”: 住.', '“She is in hospital now”: 住.'), V('“Được xuất viện”: 出.', '“Can leave hospital”: 出.'), V('“Mình bị sốt rồi”: 烧.', '“I have a fever”: 烧.')][i],
    after: V('Sổ đã đọc được. Giờ xếp giấy theo ngày!', 'The book can be read again. Now for the dates!'),
  })),
  l3s43a_dates: ward(datesStep()),
  l3s43a_teach2: ward(teach({
    who: 'tripitaka', next: 'l3s43a_signs',
    list: [
      { ch: '冒', word: '感冒', say: V('感 cảm thấy + 冒 xông lên: hơi lạnh xông vào người, bị CẢM!', '感 to feel + 冒 to give off: the chill has got in, a COLD!'), does: alone('wdcold') },
      { ch: '健', word: '健康', say: V('Có người 亻 đứng thẳng 建: KHỎE MẠNH!', 'A person, 亻, who stands straight, 建: HEALTHY!'), does: alone('wdwell') },
      { ch: '腿', word: '腿', only: PARTS.腿, say: V('月 là phần cơ thể, 退 cho âm: cái CHÂN!', '月 is a part of the body, and 退 (tuì) gives the sound: a LEG!'), does: alone('wdleg') },
    ],
    after: V('感冒 là bị cảm, 健康 là khỏe mạnh, 腿 là cả cái chân.', '感冒 is to have a cold, 健康 healthy, 腿 the whole leg.'),
  })),
  l3s43a_signs: ward(impostor({
    who: 'sandy', words: ['感冒', '健康', '腿'], next: 'l3s43a_hear2',
    say: V('Bát Giới dán lại nhãn lên mấy bức hình. Nhãn nào sai?', 'Pigsy has put the labels back on the pictures. Which one is wrong?'),
    after: V('Hình nào nhãn nấy! Giờ nghe họ nói.', 'Every picture has its own label! Now listen to them.'),
    rounds: [
      { said: V('Đúng! Mũi đỏ, quàng khăn là 感冒, không phải 健康. Thêm lượt nữa.', 'Right! A red nose and a scarf mean 感冒, and not 健康. Once more.'), stands: [
        { hz: '腿疼', under: thing('wdleg', .85), no: V('Cả cái chân, đau ở ống chân: 腿疼 đúng rồi.', 'A whole leg with a sore shin: 腿疼 is right.'), words: ['腿'] },
        { hz: '健康', under: thing('wdcold', .85), lies: true, truth: '感冒', words: ['感冒', '健康'] },
        { hz: '身体好', under: thing('wdwell', .85), no: V('Nâng tạ, có dấu tích xanh: 身体好 đúng rồi.', 'A weight and a green tick: 身体好 is right.'), words: ['健康'] },
      ] },
      { said: V('Đúng! Đây là cái chân: 腿疼, không phải 手疼. Lượt cuối.', 'Right! This is a leg: 腿疼, and not 手疼. Last one.'), stands: [
        { hz: '手疼', under: thing('wdleg', .85), lies: true, truth: '腿疼', words: ['腿'] },
        { hz: '很健康', under: thing('wdwell', .85), no: V('Nâng tạ, có dấu tích xanh: 很健康 đúng rồi.', 'A weight and a green tick: 很健康 is right.'), words: ['健康'] },
        { hz: '感冒了', under: thing('wdcold', .85), no: V('Mũi đỏ, quàng khăn: 感冒了 đúng rồi.', 'A red nose and a scarf: 感冒了 is right.'), words: ['感冒'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '感冒', under: thing('wdcold', .85), no: V('Mũi đỏ, quàng khăn: 感冒 đúng rồi.', 'A red nose and a scarf: 感冒 is right.'), words: ['感冒'] },
        { hz: '我的腿', under: thing('wdleg', .85), no: V('Cả cái chân, từ đùi tới giày: 我的腿 đúng rồi.', 'A whole leg, from the thigh to the shoe: 我的腿 is right.'), words: ['腿'] },
        { hz: '不健康', under: thing('wdwell', .85), lies: true, truth: '很健康', words: ['健康'] },
      ] },
    ],
  })),
  l3s43a_hear2: ward(hearFour({
    row: HEALTH, calls: HEALTH_CALLS, next: 'l3s43a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find it'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi người kể một điều về mình. Nghe rồi tới đúng hình ấy.', 'Everybody says something about themselves. Listen, and go to that picture.'),
    after: V('Nghe rõ cả ba! Y tá ghi vào sổ đúng như lời họ nói.', 'You heard all three! The nurse writes down just what they said.'),
  })),
  l3s43a_say: ward(counted(() => { turnA = 0; }, errands(beside(askWard), {
    who: 'wukong', words: ['明天', '可以', '出院', '我', '感冒', '了', '身体', '很', '健康'], whole: true, next: 'l3s43a_ink2',
    after: V('Y tá gật đầu: câu nào cũng rõ!', 'The nurse nods: every sentence was clear!'), rounds: WARD_ASKS,
  }))),
  l3s43a_ink2: ward(mend({
    who: 'tripitaka', words: ['感冒', '健康', '腿'], hide: true, next: 'l3s43a_pig',
    get only() { return { 腿: PARTS.腿 }; },
    holes: [
      { hz: '我感冒了', at: 2, caption: V('mình bị cảm rồi', 'I have caught a cold'), line: '感冒' },
      { hz: '很健康', at: 1, caption: V('rất khỏe mạnh', 'very healthy'), line: '健康' },
      { hz: '我的腿疼', at: 2, caption: V('chân mình đau', 'my leg hurts'), line: '腿' },
    ],
    say: i => [V('Ghi lời họ nói vào sổ, từ trí nhớ! “Mình bị cảm rồi”: 冒.', 'Write down what they said, from memory! “I have caught a cold”: 冒.'), V('“Rất khỏe mạnh”: 健.', '“Very healthy”: 健.'), V('“Chân mình đau”: 腿.', '“My leg hurts”: 腿.')][i],
    after: V('Sổ đủ cả rồi. Y tá đi lấy hai cái túi!', 'The book is complete. The nurse goes to fetch the two bags!'),
  })),
  l3s43a_pig: ward(readable(lies({
    words: ['健康', '腿', '住院', '感冒'], next: 'l3s43a_end',
    say: V('Lượt hai: Bát Giới khoác áo y tá, đọc giấy! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy puts on the nurse’s apron, and reads the notes! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả cái tạp dề, trong túi còn nguyên một cái bánh.', 'Pigsy gives the apron back, with a whole bun still in its pocket.'),
    rounds: [
      { line: lineOf('l3s43_well'), honest: true, words: ['健康'], no: V('Nâng tạ, có dấu tích xanh: 身体很健康 là đúng!', 'A weight and a green tick: 身体很健康 is true!'), scene: () => show('wdwell', 1.4, .1) },
      { line: lineOf('l3s43_leg'), honest: false, words: ['腿'], no: V('Đây là bàn tay, 手, không phải 腿!', 'This is a hand, 手, not a leg, 腿!'), scene: () => show('wdhand', 1.4, .1) },
      { line: lineOf('l3s43_stay'), honest: false, words: ['住院'], no: V('Mũi tên đi ra, tay ôm hoa: đây là 出院, không phải 住院!', 'The arrow leads out, and there are flowers: this is 出院, not 住院!'), scene: () => show('wdleave', 1.4, .1) },
      { line: lineOf('l3s43_cold'), honest: true, words: ['感冒'], no: V('Mũi đỏ, quàng khăn, tuyết rơi: 我感冒了 là đúng!', 'A red nose, a scarf and snow: 我感冒了 is true!'), scene: () => show('wdcold', 1.4, .1) },
    ],
  }))),
  l3s43a_end: ward({
    who: 'wukong', read: true, apart: true, next: 'l3s43b_intro', watch: () => ROOM, card: () => wonCard(WARD_A, g),
    enter: () => { show('wddaydone', -2, -3.9, .72); runner(.6, -2.7, { r: -.1, mood: 'cheer' }); nurse(2.3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...WARD_A); sfx.win(); },
    say: V('Các ngày đã vào đúng thứ tự. Nhưng sao một bệnh nhân lại có hai cái túi? Nghỉ ở đây hay mở túi ra xem?', 'The days are in order. But why did one patient have two bags? Rest here, or open them and look?'),
  }),
};

// ---- Chapter 43B: The overnight bag ---------------------------------------------------------------------------------------------------------
const BODY: Row = {
  tooth: one(0, 'wdtooth', 'Một cái răng to đang khóc: 我的牙疼.', 'One large tooth in tears: 我的牙疼.', .95),
  brush: one(1, 'wdbrush', 'Mặt trời mới lên, bàn chải chạy qua chạy lại: 早上要刷牙.', 'The sun has just come up, and a brush goes to and fro: 早上要刷牙.', .92),
  foot: one(2, 'wdfoot', 'Bàn chân có năm ngón, đau ở mu: 我的脚疼.', 'A foot with five toes, and its top hurts: 我的脚疼.', .92),
  mouth: one(3, 'wdmouth', 'Há miệng thật to cho bác sĩ xem: 请张开嘴.', 'A mouth that opens wide for the doctor: 请张开嘴.', .92),
};
const PARTS_SAID = {
  foot: V('Câu này là 我的脚疼: BÀN CHÂN mình đau.', 'It says 我的脚疼: my FOOT hurts.'), mouth: V('Câu này là 请张开嘴: mời há MIỆNG ra.', 'It says 请张开嘴: please open your MOUTH.'),
  tooth: V('Câu này là 我的牙疼: RĂNG mình đau.', 'It says 我的牙疼: my TOOTH hurts.'), brush: V('Câu này là 早上要刷牙: buổi sáng phải ĐÁNH răng.', 'It says 早上要刷牙: in the morning one has to BRUSH one’s teeth.'),
};
const BODY_CALLS: Call[] = [
  { need: 'mouth', words: ['嘴'], short: 'l3s43_mouth', full: 'l3s43_mouth_not', meant: PARTS_SAID.mouth },
  { need: 'tooth', words: ['牙'], short: 'l3s43_tooth', full: 'l3s43_tooth_not', meant: PARTS_SAID.tooth },
  { need: 'brush', words: ['刷'], short: 'l3s43_brush', full: 'l3s43_brush_not', meant: PARTS_SAID.brush },
  { need: 'foot', words: ['脚'], short: 'l3s43_foot', full: 'l3s43_foot_not', meant: PARTS_SAID.foot },
];
const NIGHT: Row = {
  care: one(0, 'wdcare', 'Người mặc áo trắng mang cháo tới tận giường: 她在照顾我.', 'Somebody in white brings soup to the bed: 她在照顾我.', .92),
  towel: one(1, 'wdtowel', 'Đây là cái khăn trên giá. Không ai nhắc tới nó.', 'This is a towel on its rack. Nobody spoke of it.', .95),
  kit: one(2, 'wdkit', 'Bàn chải cắm trong cốc: 牙刷.', 'A brush that stands in a cup: 牙刷.', .95),
  bath: one(3, 'wdbath', 'Bồn tắm đầy bọt, vòi sen đang chảy: 洗澡.', 'A tub full of foam, and water from above: 洗澡.', .9),
};
const NIGHT_CALLS: Call[] = [
  { need: 'kit', words: ['牙刷'], short: 'l3s43_kit', full: 'l3s43_kit_not', meant: V('我的牙刷呢？: BÀN CHẢI ĐÁNH RĂNG của mình đâu?', '我的牙刷呢？: where is my TOOTHBRUSH?') },
  { need: 'bath', words: ['洗澡'], short: 'l3s43_bath', full: 'l3s43_bath_not', meant: V('我要洗澡: mình muốn TẮM.', '我要洗澡: I want to have a BATH.') },
  { need: 'care', words: ['照顾'], short: 'l3s43_care', full: 'l3s43_care_not', meant: V('她在照顾我: cô ấy đang CHĂM SÓC mình.', '她在照顾我: she is LOOKING AFTER me.') },
];

/** Both bags, once each has its own things, are kept in the save: another day does not mix them up again. */
const BAGS = 'clinic_bags';
let sorted = false, packed = false;
const bagsStep = (): Step => tryOut({
  next: 'l3s43b_teach2', line: 'l3s43_both_bags', label: V('Trả đồ về đúng chỗ', 'Put the things right'),
  say: V('Hai bộ đồ đã lẫn vào nhau: một bên hai cái cốc, một bên hai cái bàn chải! Đổi đúng hai bộ ấy, rồi xếp bộ màu xanh chấm trắng vào túi của chủ nó.', 'Two kits are mixed up: one has two cups, and one has two brushes! Exchange just those two, then pack the blue kit with the white dots into its owner’s bag.'),
  after: V('Hai cái túi đều đủ đồ. Quanh cái bàn chải trong túi nhỏ có một tấm ảnh gập lại!', 'Both bags have their own things. And there is a folded photograph round the toothbrush in the small one!'),
  start: () => { sorted = packed = false; delete save.at[BAGS]; }, from: -.2,
  lay: () => {
    show('wdkitred', -2.4, -2.2, 1.12); if (!packed) show(sorted ? 'wdkitblue' : 'wdcups', 0, -2.2, 1.12); show(sorted ? 'wdkitgreen' : 'wdbrushes', 2.4, -2.2, 1.12);
    if (packed) show('wdpacked', 0, -.5, .95); else { show('wdbigbag', -2.45, .8, .58); show('wdsmallbag', 2.45, .8, .66); } nurse(-4.4, -1.4, { r: .5, mood: packed ? 'cheer' : 'wave' }); runner(4.4, -1.4, { r: -.5, mood: packed ? 'cheer' : '' });
  },
  trials: [
    { id: 'big', x: -3.3, z: 1.9, y: 2.5, button: V('Xếp đồ xanh vào túi đỏ', 'Pack the blue kit into the red bag'), right: () => false, act: () => sorted ? V('Túi đỏ có huy chương: là của người chạy cuối. Đồ chấm trắng đâu phải của cô ấy.', 'The red bag has a medal on it: it belongs to the last runner. The dotted kit is not hers.') : V('Khoan đã! Hai bộ đồ còn lẫn vào nhau.', 'Not yet! Two of the kits are still mixed up.') },
    { id: 'first', x: -1.2, z: 1.3, y: 3.2, button: V('Đổi bộ đỏ và bộ xanh chấm', 'Exchange red and dotted'), right: () => false, act: () => sorted ? V('Bây giờ bộ nào cũng đúng rồi. Đừng đổi nữa!', 'Every kit is right now. No more exchanging!') : V('Bộ màu đỏ vẫn đủ một cốc, một bàn chải. Nó có lẫn đâu!', 'The red kit has one cup and one brush. There is nothing wrong with it!') },
    { id: 'last', x: 1.2, z: 1.3, y: 3.2, button: V('Đổi bộ xanh chấm và bộ của Bát Giới', 'Exchange dotted and Pigsy’s'), right: () => !sorted, act: () => { if (sorted) return V('Đổi nữa là Bát Giới lại có hai cái bàn chải mà không có cốc!', 'Once more, and Pigsy would have two brushes and no cup again!'); sorted = true; return V('Đúng rồi! Bát Giới có lại cái cốc, và bàn chải chấm trắng về với cái cốc chấm trắng.', 'That is it! Pigsy has his cup back, and the dotted cup has its brush.'); } },
    { id: 'small', x: 3.3, z: 1.9, y: 2.5, button: V('Xếp đồ xanh vào túi xanh', 'Pack the blue kit into the blue bag'), right: () => sorted, act: () => { if (!sorted) return V('Khoan đã! Bộ này có hai cái cốc mà không có bàn chải nào.', 'Not yet! This kit has two cups, and no brush at all.'); packed = true; save.at[BAGS] = 'sorted'; store(); return null; } },
  ],
});

let turnB = 0;
const askNight = (): void => { nurse(-3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['wdbrush', 'wdkit', 'wdcare'] as const)[turnB] ?? 'wdcare', 3.6, -.3, .72); };
const nightAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) nurse(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['wdbrush', 'wdkit', 'wdcare'] as const)[turnB] : (['wdbath', 'wdcall', 'wdcalm'] as const)[turnB], 1.3, 0, .92); poof(right); if (right) turnB++;
};
const NIGHT_ASKS: Errand[] = [
  { slots: [['晚上', '早上'], ['不', '要'], ['洗澡', '刷牙']], want: ['早上', '要', '刷牙'], about: ['早上', '要', '刷'], line: lineOf('l3s43_brush'), does: nightAct,
    say: V('Bát Giới vừa dậy đã đòi ăn bánh. Nhắc hắn: BUỔI SÁNG PHẢI ĐÁNH RĂNG!', 'Pigsy has just got up, and asks for a bun. Tell him: IN THE MORNING YOU HAVE TO BRUSH YOUR TEETH!'), said: V('Bát Giới chải thật kỹ! Rồi người chạy cuối lục túi, tìm mãi không thấy.', 'Pigsy brushes every one of them! Then the last runner looks through her bag, and cannot find something.'),
    gag: got => told(got.join(''), `${{ 晚上: 'Buổi tối', 早上: 'Buổi sáng' }[got[0]]} ${{ 不: 'không', 要: 'phải' }[got[1]]} ${{ 洗澡: 'tắm', 刷牙: 'đánh răng' }[got[2]]}.`, `In the ${{ 晚上: 'evening', 早上: 'morning' }[got[0]]} you ${{ 不: 'don’t', 要: 'have to' }[got[1]]} ${{ 洗澡: 'have a bath', 刷牙: 'brush your teeth' }[got[2]]}.`, [
      V('Bát Giới gật đầu: thế thì đợi tới tối! BUỔI SÁNG là 早上.', 'Pigsy nods: then it can wait until tonight! The MORNING is 早上.'), V('Bát Giới mừng quá, nhét luôn hai cái bánh. PHẢI là 要!', 'Pigsy is delighted, and eats two buns at once. HAVE TO is 要!'), V('Bát Giới nhảy tùm vào bồn, răng vẫn dính bánh. ĐÁNH RĂNG là 刷牙.', 'Pigsy jumps into the tub, with bun all over his teeth. To BRUSH ONE’S TEETH is 刷牙.')], got, ['早上', '要', '刷牙']) },
  { slots: [['你的', '我的'], ['手机', '牙刷'], ['吗', '呢']], want: ['我的', '牙刷', '呢'], about: ['我', '牙刷', '呢'], line: lineOf('l3s43_kit'), does: nightAct,
    say: V('Có cốc, có xà phòng, mà thiếu một thứ. Hỏi đi: BÀN CHẢI CỦA MÌNH ĐÂU?', 'There is the cup, and the soap, but something is missing. Ask: WHERE IS MY TOOTHBRUSH?'), said: V('Nó nằm ngay dưới cái khăn! Cô kể về người đã ngồi bên giường suốt đêm.', 'It was right under the towel! Then she tells you who sat by her bed all night.'),
    gag: got => told(`${got.join('')}？`, `${{ 手机: 'Điện thoại', 牙刷: 'Bàn chải đánh răng' }[got[1]]} ${{ 你的: 'của bạn', 我的: 'của mình' }[got[0]]} ${{ 吗: 'à?', 呢: 'đâu?' }[got[2]]}`, got[2] === '吗' ? `Is it ${{ 你的: 'your', 我的: 'my' }[got[0]]} ${{ 手机: 'phone', 牙刷: 'toothbrush' }[got[1]]}?` : `Where is ${{ 你的: 'your', 我的: 'my' }[got[0]]} ${{ 手机: 'phone', 牙刷: 'toothbrush' }[got[1]]}?`, [
      V('Y tá lấy bàn chải của mình ra xem: vẫn còn đây mà. CỦA MÌNH là 我的.', 'The nurse checks her own brush: it is still there. MY is 我的.'), V('Y tá đưa cái điện thoại. Chải răng bằng cái này sao? BÀN CHẢI là 牙刷.', 'The nurse hands you a telephone. To brush your teeth with? A TOOTHBRUSH is 牙刷.'), V('Y tá gật đầu: ừ, đúng nó. Hỏi ở ĐÂU thì dùng 呢!', 'The nurse nods: yes, so it is. To ask WHERE it is, use 呢!')], got, ['我的', '牙刷', '呢']) },
  { slots: [['我', '她'], ['不', '在'], ['看书', '照顾我']], want: ['她', '在', '照顾我'], about: ['她', '在', '照顾'], line: lineOf('l3s43_care'), does: nightAct,
    say: V('Tay áo xanh chấm trắng bưng bát cháo tới. Kể đi: CÔ ẤY ĐANG CHĂM SÓC MÌNH!', 'A blue sleeve with white dots holds out a bowl of soup. Tell them: SHE IS LOOKING AFTER ME!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 她: 'Cô ấy' }[got[0]]} ${{ 不: 'không', 在: 'đang' }[got[1]]} ${{ 看书: 'đọc sách', 照顾我: 'chăm sóc mình' }[got[2]]}.`, `${{ 我: 'I', 她: 'She' }[got[0]]} ${got[1] === '不' ? `${got[0] === '我' ? 'don’t' : 'doesn’t'} ${{ 看书: 'read', 照顾我: 'look after me' }[got[2]]}` : `${got[0] === '我' ? 'am' : 'is'} ${{ 看书: 'reading', 照顾我: 'looking after me' }[got[2]]}`}.`, [
      V('Bạn tự bưng cháo, tự đút, tự khen giỏi. CÔ ẤY là 她.', 'You hold the bowl, feed yourself and say well done. SHE is 她.'), V('Bát cháo lặng lẽ quay về bếp. ĐANG làm thì dùng 在!', 'The bowl of soup goes quietly back to the kitchen. For what is going on now, use 在!'), V('Cô ấy ngồi đọc sách, cháo nguội mất. CHĂM SÓC là 照顾.', 'She sits and reads, and the soup goes cold. To LOOK AFTER is 照顾.')], got, ['她', '在', '照顾我']) },
];

const TWO: Record<string, Step> = {
  l3s43b_intro: ward(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s43_foot', next: 'l3s43b_teach1', watch: ROOM,
    enter: () => { fresh(); show('wdbags', -2.2, -3.6, 1); runner(.4, -2.6, { r: -.1 }); nurse(2.3, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Y tá đặt hai cái túi lên sàn. Túi đỏ to là của người chạy cuối: cô chạy tới sưng cả chân. Còn túi nhỏ màu xanh chấm trắng, giống hệt cánh tay áo trong ảnh, thì của ai?', 'The nurse puts two bags on the floor. The big red one belongs to the last runner, who ran until her foot was sore. But whose is the small one, blue with white dots, just like the sleeve in the picture?'),
  }))),
  l3s43b_teach1: ward(teach({
    who: 'sandy', next: 'l3s43b_read',
    list: [
      { ch: '脚', word: '脚', only: PARTS.脚, say: V('月 là phần cơ thể, ở dưới cùng: BÀN CHÂN!', '月 is a part of the body, the lowest one: a FOOT!'), does: alone('wdfoot') },
      { ch: '嘴', word: '嘴', only: PARTS.嘴, say: V('Cái miệng 口 ở bên trái: 嘴, cái MIỆNG!', 'A mouth, 口, on the left: 嘴, the MOUTH!'), does: alone('wdmouth') },
      { ch: '牙', word: '牙', say: V('Trên và dưới cắn khít vào nhau: cái RĂNG!', 'The upper and the lower one bite together: a TOOTH!'), does: alone('wdtooth') },
      { ch: '刷', word: '刷', say: V('Bên phải là 刂. Cầm khăn mà cọ: CHẢI, ĐÁNH răng!', '刂 is on the right. Scrub with a cloth: to BRUSH!'), does: alone('wdbrush') },
    ],
    after: V('脚 là bàn chân, 嘴 là miệng, 牙 là răng, 刷 là chải.', '脚 is a foot, 嘴 a mouth, 牙 a tooth, 刷 to brush.'),
  })),
  l3s43b_read: ward(readTo({
    who: 'sandy', name: V('Lời nhờ trong đêm', 'A request at night'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['脚', '嘴', '牙', '刷'], row: BODY, next: 'l3s43b_hear1',
    say: V('Đêm ấy ai cũng để lại một tờ giấy cho y tá. Mỗi tờ nói về cái gì?', 'That night everybody left the nurse a note. What does each one mean?'),
    after: V('Đọc hết rồi! Giờ thì họ gọi to lên luôn.', 'You read them all! And now they simply call out.'),
    notices: [
      { line: 'l3s43_foot', words: ['脚'], need: 'foot', meant: PARTS_SAID.foot, said: V('Đúng bàn chân! Tờ tiếp theo.', 'The foot! Next note.') },
      { line: 'l3s43_brush', words: ['刷'], need: 'brush', meant: PARTS_SAID.brush, said: V('Đúng việc đánh răng! Tờ tiếp theo.', 'Brushing, yes! Next note.') },
      { line: 'l3s43_mouth', words: ['嘴'], need: 'mouth', meant: PARTS_SAID.mouth, said: V('Đúng cái miệng! Còn một tờ.', 'The mouth! One left.') },
      { line: 'l3s43_tooth', words: ['牙'], need: 'tooth', meant: PARTS_SAID.tooth, said: V('', '') },
    ],
  })),
  l3s43b_hear1: ward(hearFour({
    row: BODY, calls: BODY_CALLS, next: 'l3s43b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người thì đau chân, người thì đau răng. Nghe rồi tới đúng chỗ!', 'One has a sore foot, another a sore tooth. Listen, and go to the right place!'),
    after: V('Từ miệng tới bàn chân: bạn nghe ra cả!', 'From the mouth to the feet: you heard it all!'),
  })),
  l3s43b_ink1: ward(mend({
    who: 'tripitaka', words: ['脚', '嘴', '牙', '刷'], trace: true, hide: true, next: 'l3s43b_bags',
    get only() { return { 脚: PARTS.脚, 嘴: PARTS.嘴 }; },
    holes: [
      { hz: '我的脚', at: 2, caption: V('bàn chân của mình', 'my foot'), line: '脚' },
      { hz: '张开嘴', at: 2, caption: V('há miệng ra', 'open the mouth'), line: '嘴' },
      { hz: '我的牙', at: 2, caption: V('răng của mình', 'my tooth'), line: '牙' },
      { hz: '刷牙', at: 0, caption: V('đánh răng', 'to brush one’s teeth'), line: '刷' },
    ],
    say: i => [V('Hơi nước phòng tắm làm nhòe hết giấy! “Bàn chân của mình”: 脚.', 'Steam from the bathroom has washed the notes away! “My foot”: 脚.'), V('“Há miệng ra”: 嘴.', '“Open the mouth”: 嘴.'), V('“Răng của mình”: 牙.', '“My tooth”: 牙.'), V('“Đánh răng”: 刷.', '“To brush one’s teeth”: 刷.')][i],
    after: V('Giấy đã rõ chữ. Còn ba bộ đồ rửa mặt thì lẫn lung tung!', 'The notes can be read. But the wash kits are all mixed up!'),
  })),
  l3s43b_bags: ward(bagsStep()),
  l3s43b_teach2: ward(teach({
    who: 'tripitaka', next: 'l3s43b_signs',
    list: [
      { ch: '刷', word: '牙刷', say: V('牙 răng + 刷 chải: BÀN CHẢI ĐÁNH RĂNG! Đổi chỗ thành 刷牙 là đánh răng.', '牙 a tooth + 刷 to brush: a TOOTHBRUSH! The other way round, 刷牙, is to brush one’s teeth.'), does: alone('wdkit') },
      { ch: '洗', word: '洗澡', say: V('Nước 氵 chảy xuống: rửa khắp người, TẮM!', 'Water, 氵, runs down: to wash all over, to have a BATH!'), does: alone('wdbath') },
      { ch: '顾', word: '照顾', say: V('照 soi sáng + 顾 ngoái nhìn: luôn để mắt tới, CHĂM SÓC!', '照 to shine on + 顾 to look back at: never out of sight, to LOOK AFTER!'), does: alone('wdcare') },
    ],
    after: V('牙刷 là bàn chải đánh răng, 洗澡 là tắm, 照顾 là chăm sóc.', '牙刷 is a toothbrush, 洗澡 to have a bath, 照顾 to look after.'),
  })),
  l3s43b_signs: ward(impostor({
    who: 'sandy', words: ['牙刷', '洗澡', '照顾'], next: 'l3s43b_hear2',
    say: V('Có người dán nhầm nhãn trong phòng bệnh. Nhãn nào sai?', 'Somebody has mixed up the labels in the ward. Which one is wrong?'),
    after: V('Nhãn nào về chỗ nấy! Trong phòng lại có tiếng gọi.', 'Every label is back in its place! And somebody calls again.'),
    rounds: [
      { said: V('Đúng! Đó là một đồ vật: 牙刷. Còn 刷牙 là việc đánh răng. Thêm lượt nữa.', 'Right! That is a thing: 牙刷. 刷牙 is what you do with it. Once more.'), stands: [
        { hz: '刷牙', under: thing('wdkit', .85), lies: true, truth: '牙刷', words: ['牙刷'] },
        { hz: '洗澡', under: thing('wdbath', .78), no: V('Bồn tắm đầy bọt: 洗澡 đúng rồi.', 'A tub full of foam: 洗澡 is right.'), words: ['洗澡'] },
        { hz: '照顾她', under: thing('wdcare', .78), no: V('Bưng cháo tới tận giường: 照顾她 đúng rồi.', 'Soup is brought to the bed: 照顾她 is right.'), words: ['照顾'] },
      ] },
      { said: V('Đúng! Trong bồn đầy bọt là 洗澡, không phải 睡觉. Lượt cuối.', 'Right! A tub of foam is for 洗澡, not for 睡觉. Last one.'), stands: [
        { hz: '照顾', under: thing('wdcare', .78), no: V('Bưng cháo tới tận giường: 照顾 đúng rồi.', 'Soup is brought to the bed: 照顾 is right.'), words: ['照顾'] },
        { hz: '牙刷', under: thing('wdkit', .85), no: V('Bàn chải cắm trong cốc: 牙刷 đúng rồi.', 'A brush that stands in a cup: 牙刷 is right.'), words: ['牙刷'] },
        { hz: '睡觉', under: thing('wdbath', .78), lies: true, truth: '洗澡', words: ['洗澡'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '我的牙刷', under: thing('wdkit', .85), no: V('Bàn chải cắm trong cốc: 我的牙刷 đúng rồi.', 'A brush that stands in a cup: 我的牙刷 is right.'), words: ['牙刷'] },
        { hz: '洗澡', under: thing('wdcare', .78), lies: true, truth: '照顾', words: ['照顾', '洗澡'] },
        { hz: '去洗澡', under: thing('wdbath', .78), no: V('Bồn tắm đầy bọt: 去洗澡 đúng rồi.', 'A tub full of foam: 去洗澡 is right.'), words: ['洗澡'] },
      ] },
    ],
  })),
  l3s43b_hear2: ward(hearFour({
    row: NIGHT, calls: NIGHT_CALLS, next: 'l3s43b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Đêm trong phòng khám, ai cần gì? Nghe rồi tới đúng chỗ!', 'A night at the clinic: who needs what? Listen, and go to the right place!'),
    after: V('Người trong câu cuối là ai nhỉ? Không phải y tá: tay áo có chấm trắng.', 'Who was meant in the last one? Not the nurse: the sleeve had white dots.'),
  })),
  l3s43b_say: ward(counted(() => { turnB = 0; }, errands(beside(askNight), {
    who: 'wukong', words: ['早上', '要', '刷', '我', '牙刷', '呢', '她', '在', '照顾'], whole: true, next: 'l3s43b_ink2',
    after: V('Người chạy cuối gật đầu: “Đúng, cô ấy đã ở lại cả đêm.”', 'The last runner nods: “Yes. She stayed the whole night.”'), rounds: NIGHT_ASKS,
  }))),
  l3s43b_ink2: ward(mend({
    who: 'tripitaka', words: ['牙刷', '洗澡', '照顾'], hide: true, next: 'l3s43b_pig',
    holes: [
      { hz: '我的牙刷', at: 3, caption: V('bàn chải của mình', 'my toothbrush'), line: '牙刷' },
      { hz: '我要洗澡', at: 2, caption: V('mình muốn tắm', 'I want to have a bath'), line: '洗澡' },
      { hz: '在照顾我', at: 2, caption: V('đang chăm sóc mình', 'is looking after me'), line: '照顾' },
    ],
    say: i => [V('Viết nhãn cho hai cái túi, từ trí nhớ! “Bàn chải của mình”: 刷.', 'Write the labels for the two bags, from memory! “My toothbrush”: 刷.'), V('“Mình muốn tắm”: 洗.', '“I want to have a bath”: 洗.'), V('“Đang chăm sóc mình”: 顾.', '“Is looking after me”: 顾.')][i],
    after: V('Nhãn xong rồi. Đồ của ai về túi người nấy!', 'The labels are done. Everything is in its owner’s bag!'),
  })),
  l3s43b_pig: ward(readable(lies({
    words: ['牙', '照顾', '牙刷', '洗澡'], next: 'l3s43b_end',
    say: V('Lượt hai: Bát Giới trực đêm. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy has the night watch. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trực đêm được đúng năm phút, rồi ngủ quên.', 'Pigsy keeps watch for five whole minutes, and falls asleep.'),
    rounds: [
      { line: lineOf('l3s43_tooth'), honest: false, words: ['牙'], no: V('Có năm ngón: đây là 脚, bàn chân, không phải 牙!', 'It has five toes: this is a foot, 脚, not a tooth, 牙!'), scene: () => show('wdfoot', 1.4, .1) },
      { line: lineOf('l3s43_care'), honest: true, words: ['照顾'], no: V('Bưng cháo tới tận giường: 她在照顾我 là đúng!', 'Soup is brought to the bed: 她在照顾我 is true!'), scene: () => show('wdcare', 1.4, .1) },
      { line: lineOf('l3s43_kit'), honest: true, words: ['牙刷'], no: V('Hỏi 牙刷, và bàn chải ở ngay đây: đúng!', 'Somebody asks for their 牙刷, and here it is: true!'), scene: () => show('wdkit', 1.4, .1) },
      { line: lineOf('l3s43_bath'), honest: false, words: ['洗澡'], no: V('Hàm răng và bàn chải: đây là 刷牙, không phải 洗澡!', 'A row of teeth and a brush: this is 刷牙, not 洗澡!'), scene: () => show('wdbrush', 1.4, .1) },
    ],
  }))),
  l3s43b_end: ward({
    who: 'wukong', read: true, apart: true, next: 'l3s43c_intro', watch: () => ROOM, card: () => wonCard(WARD_B, g),
    enter: () => { show('wdpacked', -2.2, -3.6, 1); runner(.4, -2.6, { r: -.1, mood: 'cheer' }); nurse(2.3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...WARD_B); sfx.win(); },
    say: V('Túi nhỏ là của người tới thăm: áo xanh chấm trắng, ở lại cả đêm. Bỗng điện thoại ở quầy reo! Nghỉ ở đây hay nghe máy?', 'The small bag belongs to the visitor in the dotted blue coat, who stayed all night. Then the telephone on the desk starts to ring! Rest here, or answer it?'),
  }),
};

// ---- Chapter 43C: A call from home ----------------------------------------------------------------------------------------------------------
const HEARTS: Row = {
  call: one(0, 'wdcall', 'Cái điện thoại này chưa có ai nói gì cả.', 'Nobody has said a word on this telephone yet.', .95),
  worry: one(1, 'wdworry', 'Cầm điện thoại, mây đen trên đầu: người đang 担心.', 'On the telephone, under a dark cloud: somebody who is 担心.', .95),
  thanks: one(2, 'wdthanks', 'Tặng hoa cho người tới thăm: 谢谢你的关心.', 'Flowers for somebody who came to see: 谢谢你的关心.', .95),
  ease: one(3, 'wdease', 'Bác sĩ đứng cạnh cụ già, trời quang: 您放心吧.', 'A doctor beside an old visitor, and a clear sky: 您放心吧.', .95),
};
const HEART_CALLS: Call[] = [
  { need: 'ease', words: ['放心'], short: 'l3s43_ease', full: 'l3s43_ease_not', meant: V('您放心吧: cụ cứ YÊN TÂM. 您 là nói với người lớn tuổi, có bác sĩ bên cạnh.', '您放心吧: REST ASSURED. 您 speaks to somebody older, and the doctor is there.') },
  { need: 'thanks', words: ['关心'], short: 'l3s43_thanks', full: 'l3s43_thanks_not', meant: V('谢谢你的关心: cảm ơn bạn đã QUAN TÂM.', '谢谢你的关心: thank you for your CONCERN.') },
  { need: 'worry', words: ['担心'], short: 'l3s43_worry', full: 'l3s43_worry_not', meant: V('请别担心: xin đừng LO. Nói với người đang có mây đen trên đầu!', '请别担心: please don’t WORRY. It is meant for whoever has the dark cloud!') },
];
const DOORS: Row = {
  came: one(0, 'wdcame', 'Xách vali, vừa bước qua cửa: 我刚刚到.', 'Somebody with a case, just through the door: 我刚刚到.', .92),
  need: one(1, 'wdneed', 'Gục xuống bàn, mơ tới cái giường: 我需要休息.', 'Asleep over the desk, and dreaming of a bed: 我需要休息.', .95),
  calm: one(2, 'wdcalm', 'Người này ngồi đọc sách từ sáng. Không ai nhắc tới họ.', 'This one has been reading since the morning. Nobody spoke of them.', .95),
  left: one(3, 'wdleft', 'Cửa mở, chỉ còn dấu giày và một đám bụi: 他刚走.', 'An open door, footprints and a puff of dust: 他刚走.', .92),
};
const DOOR_SAID = {
  need: V('Câu này là 我需要休息: mình CẦN nghỉ ngơi.', 'It says 我需要休息: I NEED a rest.'), left: V('Câu này là 他刚走: anh ấy VỪA đi khỏi. 走 là đi.', 'It says 他刚走: he has JUST left. 走 is to go.'), came: V('Câu này là 我刚刚到: mình VỪA MỚI tới. 到 là tới.', 'It says 我刚刚到: I have JUST arrived. 到 is to arrive.'),
};
const DOOR_CALLS: Call[] = [
  { need: 'left', words: ['刚'], short: 'l3s43_left', full: 'l3s43_left_not', meant: DOOR_SAID.left },
  { need: 'came', words: ['刚刚'], short: 'l3s43_came', full: 'l3s43_came_not', meant: DOOR_SAID.came },
  { need: 'need', words: ['需要'], short: 'l3s43_need', full: 'l3s43_need_not', meant: DOOR_SAID.need },
];

/** Has the new message been heard, and is the caller at ease? */
let heard = false, eased = false, copied = false;
const callStep = (): Step => tryOut({
  next: 'l3s43c_pig', line: 'l3s43_fine', label: V('Trả lời cuộc gọi', 'Answer the call'),
  say: V('Máy giữ hai lời nhắn: đèn xám là của hôm qua, đèn đỏ là VỪA MỚI tới. Nghe lời mới, trả lời cho người ta yên tâm, rồi chép lại địa chỉ!', 'The telephone keeps two messages: the grey light is yesterday’s, the red one has JUST come in. Play the new one, set the caller’s mind at rest, and then copy the address!'),
  after: V('Mẹ của người chạy cuối thở phào. Bà cho địa chỉ của người đã ở lại: một tiệm chụp ảnh!', 'The last runner’s mother can breathe again. And she gives you the address of whoever stayed: it is a photo studio!'),
  start: () => { heard = eased = copied = false; }, from: -1.2,
  lay: () => { show(heard ? 'wdheard' : 'wdmachine', 0, -2.2, 1.15); if (heard) show(eased ? 'wdease' : 'wdworry', -2.7, -2.7, .85); if (copied) show('wdsticky', 2.6, -2.5, 1); nurse(-4.2, -.8, { r: .5, mood: copied ? 'cheer' : '' }); runner(4.2, -.8, { r: -.5, mood: copied ? 'cheer' : heard && !eased ? 'sad' : '' }); },
  trials: [
    { id: 'old', x: -3.6, z: 1.7, button: V('Nghe đèn xám', 'Play the grey light'), right: () => false, act: () => V('“她住院了。” Lời của hôm qua, ai cũng biết rồi. Tìm lời VỪA MỚI tới!', '“她住院了。” That was yesterday, and everybody knows. Look for what has JUST come in!') },
    { id: 'new', x: -1.2, z: 2.1, button: V('Nghe đèn đỏ', 'Play the red light'), right: () => !heard, act: () => { if (heard) return V('Nghe lại lần nữa: vẫn là người mẹ, lo tới mất ngủ.', 'The same again: it is her mother, who cannot sleep for worry.'); heard = true; return V('Mẹ của người chạy cuối! Bà đang 担心 lắm. Trả lời bà đi.', 'It is the last runner’s mother! She is so 担心. Answer her.'); } },
    { id: 'reply', x: 1.2, z: 2.1, button: V('Nói 请放心', 'Say 请放心'), right: () => heard && !eased, act: () => { if (!heard) return V('Chưa biết ai gọi mà. Nghe lời nhắn mới đã!', 'Nobody knows yet who called. Play the new message first!'); if (eased) return V('Bà đã yên tâm rồi, và đang đọc địa chỉ cho bạn.', 'She is at ease already, and is reading an address to you.'); eased = true; return V('请放心，她已经出院了! Bà thở phào, rồi đọc địa chỉ của người đã ở lại với con mình.', '请放心，她已经出院了! She breathes out, and gives you the address of whoever stayed with her daughter.'); } },
    { id: 'copy', x: 3.6, z: 1.7, button: V('Chép địa chỉ', 'Copy the address'), right: () => heard && eased, act: () => { if (!eased) return heard ? V('Bà lo quá, chẳng nhớ nổi địa chỉ nào. Để bà yên tâm đã!', 'She is far too worried to remember an address. Set her mind at rest first!') : V('Tờ giấy còn trắng: chưa ai đọc địa chỉ nào cả.', 'The paper is empty: nobody has given you an address yet.'); copied = true; return null; } },
  ],
});

let turnC = 0;
const askCall = (): void => { nurse(-3.5, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['wdease', 'wdneed', 'wdcame'] as const)[turnC] ?? 'wdcame', 3.6, -.3, .72); };
const callAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) nurse(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['wdease', 'wdneed', 'wdcame'] as const)[turnC] : (['wdworry', 'wdcalm', 'wdleft'] as const)[turnC], 1.3, 0, .95); poof(right); if (right) turnC++;
};
const CALL_ASKS: Errand[] = [
  { slots: [['我', '您'], ['出院', '放心'], ['吗', '吧']], want: ['您', '放心', '吧'], about: ['您', '放心', '吧'], line: lineOf('l3s43_ease'), does: callAct,
    say: V('Cụ già cứ nhìn đồng hồ mãi. Nói lễ phép: CỤ CỨ YÊN TÂM NHÉ!', 'The old visitor keeps looking at the clock. Say politely: REST ASSURED!'), said: V('Cụ mỉm cười! Còn y tá thì đã thức suốt đêm.', 'The old visitor smiles! But the nurse has been up all night.'),
    gag: got => told(`${got.join('')}${got[2] === '吗' ? '？' : ''}`, `${{ 我: 'Mình', 您: 'Cụ' }[got[0]]} ${{ 出院: 'xuất viện', 放心: 'yên tâm' }[got[1]]} ${{ 吗: 'à?', 吧: 'nhé.' }[got[2]]}`, got[2] === '吗' ? `${{ 我: 'Am I', 您: 'Are you' }[got[0]]} ${{ 出院: 'leaving hospital', 放心: 'at ease' }[got[1]]}?` : { 我出院: 'I had better leave hospital.', 您出院: 'Leave hospital, please.', 我放心: 'I had better be at ease.', 您放心: 'Rest assured.' }[got[0] + got[1]] ?? '', [
      V('Bạn tự vỗ vai mình. Cụ già vẫn lo. CỤ, nói cho lễ phép, là 您.', 'You pat your own shoulder. The old visitor still worries. The polite YOU is 您.'), V('Cụ có nằm viện đâu mà bắt cụ ra! YÊN TÂM là 放心.', 'But the old visitor is no patient! To be AT EASE is 放心.'), V('Cụ nghĩ một lúc: không, chưa yên tâm. Khuyên ai thì dùng 吧!', 'The old visitor thinks about it: no, not at all. To urge somebody, use 吧!')], got, ['您', '放心', '吧']) },
  { slots: [['他', '我'], ['不', '需要'], ['工作', '休息']], want: ['我', '需要', '休息'], about: ['我', '需要', '休息'], line: lineOf('l3s43_need'), does: callAct,
    say: V('Y tá ngáp dài, mắt díp lại. Nói giúp cô: MÌNH CẦN NGHỈ NGƠI!', 'The nurse yawns, and can hardly see. Say it for her: I NEED A REST!'), said: V('Có người trực thay rồi! Cánh cửa mở, ai đó kéo vali vào.', 'Somebody takes over for her! The door opens, and in comes a suitcase.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 不: 'không', 需要: 'cần' }[got[1]]} ${{ 工作: 'làm việc', 休息: 'nghỉ ngơi' }[got[2]]}.`, `${{ 他: 'He', 我: 'I' }[got[0]]} ${got[1] === '不' ? `${got[0] === '我' ? 'don’t' : 'doesn’t'} ${{ 工作: 'work', 休息: 'rest' }[got[2]]}` : `${got[0] === '我' ? 'need' : 'needs'} ${{ 工作: 'to work', 休息: 'a rest' }[got[2]]}`}.`, [
      V('Bát Giới nằm lăn ra ngủ ngay. MÌNH là 我!', 'Pigsy lies down at once, and sleeps. I is 我!'), V('Mọi người vỗ tay, đưa thêm ca đêm. CẦN là 需要!', 'Everybody claps, and gives her one more night. To NEED is 需要!'), V('Một chồng giấy nữa rơi xuống bàn. NGHỈ NGƠI là 休息.', 'Another pile of paper lands on the desk. To REST is 休息.')], got, ['我', '需要', '休息']) },
  { slots: [['他', '我'], ['没', '刚刚'], ['走', '到']], want: ['我', '刚刚', '到'], about: ['我', '刚刚', '到'], line: lineOf('l3s43_came'), does: callAct,
    say: V('Y tá hỏi: “Bạn đợi lâu chưa?” Vali còn chưa đặt xuống. Nói: MÌNH VỪA MỚI TỚI!', 'The nurse asks: “Have you waited long?” The suitcase is still in your hand. Say: I HAVE JUST ARRIVED!'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 没: 'chưa', 刚刚: 'vừa mới' }[got[1]]} ${{ 走: 'đi', 到: 'tới' }[got[2]]}.`, `${{ 他: 'He has', 我: 'I have' }[got[0]]} ${{ 没: 'not', 刚刚: 'just' }[got[1]]} ${{ 走: 'left', 到: 'arrived' }[got[2]]}.`, [
      V('Y tá nhìn ra sau lưng bạn: có ai đâu? MÌNH là 我.', 'The nurse looks behind you: who? I is 我.'), V('Y tá dụi mắt: thế ai đang đứng đây? VỪA MỚI là 刚刚!', 'The nurse rubs her eyes: then who is this? JUST NOW is 刚刚!'), V('Vali tự quay đầu, lăn ra cửa. TỚI là 到, còn 走 là đi.', 'The suitcase turns round, and rolls out again. To ARRIVE is 到, and 走 is to leave.')], got, ['我', '刚刚', '到']) },
];

const THREE: Record<string, Step> = {
  l3s43c_intro: ward(halves(tell({
    who: 'villager', name: () => NURSE, line: () => 'l3s43_worry', next: 'l3s43c_teach1', watch: ROOM,
    enter: () => { fresh(); show('wdmachine', -2.1, -3.6, 1); runner(.5, -2.6, { r: -.1 }); nurse(2.3, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Đèn đỏ trên điện thoại nhấp nháy: có người ở nhà gọi tới, giọng run run. Muốn trả lời cho người ta khỏi lo thì phải biết nói sao cho đúng đã!', 'A red light flashes on the telephone: somebody has called from home, in a trembling voice. To set their mind at rest, we first have to find the right words!'),
  }))),
  l3s43c_teach1: ward(teach({
    who: 'sandy', next: 'l3s43c_signs1',
    list: [
      { ch: '关', word: '关心', say: V('关 dính tới + 心 lòng: để trong lòng, QUAN TÂM!', '关 to concern + 心 the heart: to take it to heart, to CARE!'), does: alone('wdthanks') },
      { ch: '担', word: '担心', say: V('Tay 扌 gánh nặng trên lòng 心: LO LẮNG!', 'A hand, 扌, carries a load on the heart, 心: to WORRY!'), does: alone('wdworry') },
      { ch: '放', word: '放心', say: V('放 đặt xuống + 心 lòng: đặt gánh nặng xuống, YÊN TÂM!', '放 to put down + 心 the heart: put the load down, and be AT EASE!'), does: alone('wdease') },
    ],
    after: V('关心 là quan tâm, 担心 là lo lắng, 放心 là yên tâm. Cả ba đều có 心, trái tim.', '关心 is to care, 担心 to worry, 放心 to be at ease. All three have a heart, 心.'),
  })),
  l3s43c_signs1: ward(impostor({
    who: 'sandy', words: ['关心', '担心', '放心'], next: 'l3s43c_hear1',
    say: V('Ba chữ đều có 心, nên có nhãn dán nhầm. Nhãn nào sai?', 'All three words have 心 in them, and one label is wrong. Which one?'),
    after: V('Lòng ai nấy rõ! Giờ nghe họ nói.', 'Now every heart is plain to see! Listen to them.'),
    rounds: [
      { said: V('Đúng! Mây đen trên đầu là 担心, chưa 放心 được. Thêm lượt nữa.', 'Right! With a dark cloud overhead it is 担心, and not 放心. Once more.'), stands: [
        { hz: '关心', under: thing('wdthanks', .82), no: V('Tặng hoa cho người tới thăm: 关心 đúng rồi.', 'Flowers for somebody who came to see: 关心 is right.'), words: ['关心'] },
        { hz: '放心', under: thing('wdease', .82), no: V('Có bác sĩ bên cạnh, trời quang: 放心 đúng rồi.', 'The doctor is there, and the sky is clear: 放心 is right.'), words: ['放心'] },
        { hz: '很放心', under: thing('wdworry', .82), lies: true, truth: '很担心', words: ['担心', '放心'] },
      ] },
      { said: V('Đúng! Tặng hoa, trái tim bay lên: 关心, không phải 担心. Lượt cuối.', 'Right! Flowers, and hearts in the air: 关心, and not 担心. Last one.'), stands: [
        { hz: '担心', under: thing('wdthanks', .82), lies: true, truth: '关心', words: ['关心', '担心'] },
        { hz: '很担心', under: thing('wdworry', .82), no: V('Mây đen trên đầu: 很担心 đúng rồi.', 'A dark cloud overhead: 很担心 is right.'), words: ['担心'] },
        { hz: '很放心', under: thing('wdease', .82), no: V('Có bác sĩ bên cạnh, trời quang: 很放心 đúng rồi.', 'The doctor is there, and the sky is clear: 很放心 is right.'), words: ['放心'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '担心', under: thing('wdworry', .82), no: V('Mây đen trên đầu: 担心 đúng rồi.', 'A dark cloud overhead: 担心 is right.'), words: ['担心'] },
        { hz: '不放心', under: thing('wdease', .82), lies: true, truth: '很放心', words: ['放心'] },
        { hz: '很关心', under: thing('wdthanks', .82), no: V('Tặng hoa cho người tới thăm: 很关心 đúng rồi.', 'Flowers for somebody who came to see: 很关心 is right.'), words: ['关心'] },
      ] },
    ],
  })),
  l3s43c_hear1: ward(hearFour({
    row: HEARTS, calls: HEART_CALLS, next: 'l3s43c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find them'), button: V('Người này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi câu là nói với ai? Nghe rồi tới đúng người ấy!', 'Who is each sentence for? Listen, and go to them!'),
    after: V('Người lo, người yên lòng, người đem hoa tới: bạn không nhầm ai cả!', 'One worries, one is at ease, one has brought flowers: you never took one for the other!'),
  })),
  l3s43c_ink1: ward(mend({
    who: 'tripitaka', words: ['关心', '担心', '放心'], trace: true, hide: true, next: 'l3s43c_teach2',
    holes: [
      { hz: '你的关心', at: 2, caption: V('sự quan tâm của bạn', 'your concern'), line: '关心' },
      { hz: '别担心', at: 1, caption: V('đừng lo', 'don’t worry'), line: '担心' },
      { hz: '您放心吧', at: 1, caption: V('cụ cứ yên tâm nhé', 'rest assured'), line: '放心' },
    ],
    say: i => [V('Một giọt nước mắt rơi xuống tấm thiệp! “Sự quan tâm của bạn”: 关.', 'A tear has dropped on the card! “Your concern”: 关.'), V('“Đừng lo”: 担.', '“Don’t worry”: 担.'), V('“Cụ cứ yên tâm nhé”: 放.', '“Rest assured”: 放.')][i],
    after: V('Tấm thiệp lại ấm lòng rồi. Có tiếng cửa mở!', 'The card warms the heart again. And there goes the door!'),
  })),
  l3s43c_teach2: ward(teach({
    who: 'tripitaka', next: 'l3s43c_read',
    list: [
      { ch: '需', word: '需要', only: PARTS.需, say: V('需 cần, có mưa 雨 ở trên + 要 muốn: trời hạn mong mưa, CẦN!', '需, with rain 雨 on top + 要 to want: what dry fields wait for, to NEED!'), does: alone('wdneed') },
      { ch: '刚', word: '刚', say: V('冈 cho âm, bên phải là 刂: nhanh như dao cắt, VỪA xong!', '冈 (gāng) gives the sound, and 刂 is on the right: quick as a cut, JUST now!'), does: alone('wdleft') },
      { ch: '刚', word: '刚刚', say: V('Nói 刚 hai lần: cũng là VỪA MỚI đây thôi!', 'Say 刚 twice, and it means the same: only JUST now!'), does: alone('wdcame') },
    ],
    after: V('需要 là cần, 刚 và 刚刚 đều là vừa mới.', '需要 is to need, and both 刚 and 刚刚 mean just now.'),
  })),
  l3s43c_read: ward(readTo({
    who: 'sandy', name: V('Giấy dán ở cửa', 'A note on the door'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['需要', '刚', '刚刚'], row: DOORS, next: 'l3s43c_hear2',
    say: V('Người đi, người tới, người ngủ gật. Mỗi tờ giấy nói về chỗ nào?', 'One leaves, one arrives, one nods off. Which place does each note mean?'),
    after: V('Đọc hết rồi! Giờ nghe họ nói ngoài hành lang.', 'You read them all! Now listen to them in the corridor.'),
    notices: [
      { line: 'l3s43_came', words: ['刚刚'], need: 'came', meant: DOOR_SAID.came, said: V('Đúng người vừa tới! Tờ tiếp theo.', 'Whoever has just arrived! Next note.') },
      { line: 'l3s43_need', words: ['需要'], need: 'need', meant: DOOR_SAID.need, said: V('Đúng người cần nghỉ! Còn một tờ.', 'Whoever needs a rest! One left.') },
      { line: 'l3s43_left', words: ['刚'], need: 'left', meant: DOOR_SAID.left, said: V('', '') },
    ],
  })),
  l3s43c_hear2: ward(hearFour({
    row: DOORS, calls: DOOR_CALLS, next: 'l3s43c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Vừa đi hay vừa tới? Nghe chữ cuối cho kỹ rồi tới đúng chỗ!', 'Just gone, or just here? Listen to the end of the sentence, and go to the right place!'),
    after: V('走 là đi, 到 là tới: bạn không nhầm cánh cửa nào!', '走 is to leave, 到 to arrive: you never took the wrong door!'),
  })),
  l3s43c_say: ward(counted(() => { turnC = 0; }, errands(beside(askCall), {
    who: 'wukong', words: ['您', '放心', '吧', '我', '需要', '休息', '刚刚', '到'], whole: true, next: 'l3s43c_ink2',
    after: V('Y tá chỉ vào điện thoại: giờ bạn trả lời được rồi!', 'The nurse points at the telephone: now you can answer it!'), rounds: CALL_ASKS,
  }))),
  l3s43c_ink2: ward(mend({
    who: 'tripitaka', words: ['需要', '刚', '刚刚'], hide: true, next: 'l3s43c_call',
    get only() { return { 需: PARTS.需 }; },
    holes: [
      { hz: '需要休息', at: 0, caption: V('cần nghỉ ngơi', 'need a rest'), line: '需要' },
      { hz: '他刚走', at: 1, caption: V('anh ấy vừa đi', 'he has just left'), line: '刚' },
      { hz: '刚刚到', at: [0, 1], caption: V('vừa mới tới', 'have just arrived'), line: '刚刚' },
    ],
    say: i => [V('Ghi vào sổ trực, từ trí nhớ! “Cần nghỉ ngơi”: 需.', 'Fill in the log, from memory! “Need a rest”: 需.'), V('“Anh ấy vừa đi”: 刚.', '“He has just left”: 刚.'), V('“Vừa mới tới”: 刚刚.', '“Have just arrived”: 刚刚.')][i],
    after: V('Sổ trực đã đủ. Đèn đỏ vẫn đang nháy!', 'The log is complete. And the red light is still flashing!'),
  })),
  l3s43c_call: ward(callStep()),
  l3s43c_pig: ward(readable(lies({
    words: ['担心', '需要', '刚刚', '刚'], next: 'l3s43c_film',
    say: V('Lượt hai: Bát Giới trực điện thoại. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy looks after the telephone. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới gác máy, rồi gọi ngay một tô mì.', 'Pigsy hangs up, and orders a bowl of noodles straight away.'),
    rounds: [
      { line: lineOf('l3s43_worry'), honest: true, words: ['担心'], no: V('Mây đen trên đầu, nên phải nói 请别担心: đúng!', 'There is a dark cloud overhead, so 请别担心 is just right!'), scene: () => show('wdworry', 1.4, .1) },
      { line: lineOf('l3s43_need'), honest: true, words: ['需要'], no: V('Gục xuống bàn, mơ tới cái giường: 我需要休息 là đúng!', 'Asleep over the desk, and dreaming of a bed: 我需要休息 is true!'), scene: () => show('wdneed', 1.4, .1) },
      { line: lineOf('l3s43_came'), honest: false, words: ['刚刚'], no: V('Cửa mở mà không có ai, dấu giày đi ra: phải là 刚走!', 'The door is open, nobody is there, and the prints lead out: it should be 刚走!'), scene: () => show('wdleft', 1.4, .1) },
      { line: lineOf('l3s43_left'), honest: false, words: ['刚'], no: V('Xách vali bước vào: người này vừa 到, chưa 走!', 'Somebody walks in with a case: they have just arrived, 到, and not left, 走!'), scene: () => show('wdcame', 1.4, .1) },
    ],
  }))),
  l3s43c_film: ward(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s43_hers', next: 'l3s43c_end', watch: ROOM,
    enter: () => { hour(.8); show('wdphoto', -2.7, -3.7, .9); if (save.at[BAGS]) show('wdbags', 3.3, -3.9, .62); runner(.2, -2.6, { r: -.2, mood: 'wave' }); nurse(1.8, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V('Người tới thăm là cô Lâm! Cô để máy ảnh lại tiệm, tới đây chỉ với một cái bàn chải và tấm ảnh quê nhà gập quanh nó. Lần ấy cô không chụp ai cả: cô ở lại.', 'The visitor was Teacher Lin! She left her camera at the studio, and came with nothing but a toothbrush, and a picture of home folded round it. That time she took nobody’s picture: she stayed.'),
  }))),
  l3s43c_end: ward({
    who: 'wukong', read: true, apart: true, next: 'l3s44a_intro', watch: () => ROOM, card: () => wonCard(WARD_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s43a_intro') }],
    enter: () => { show('wdsticky', -2.5, -3.8, 1.05); runner(.2, -2.6, { r: -.2, mood: 'cheer' }); nurse(2.1, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); tomorrow(...WARD_C); sfx.win(); later(.6, () => say(lineOf('l3s43_fine'))); },
    say: V('Địa chỉ tiệm ảnh của cô Lâm đây rồi! Nhưng sao người trong bức tranh ở đó buồn thiu, mà cuốn băng lại toàn tiếng cười? Mai mình đi xem nhé!', 'Here is the address of Teacher Lin’s studio! But why does everybody in the painting there look so sad, when the tape is full of laughter? To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s43a_intro'], [TWO, 'l3s43b_intro'], [THREE, 'l3s43c_intro']] as const) onMeadow(steps, from, V('Cái bàn chải của người tới thăm', 'The visitor’s toothbrush'));
