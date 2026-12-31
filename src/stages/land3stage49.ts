// The Quiet Bank (design/stage-49-plan.md): Stage 49, in Land 3 (HSK 3).
// Chapter 49A finds the landing that Lin drew. Chapter 49B puts her week into the diary, with the one weekend that was not like the others.
// Chapter 49C holds the ferry from sunrise until its last passenger is there, and Lin comes along.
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
export const FERRY_A = ['河', '海', '船', '山', '环境', '生活', '安静'];
export const FERRY_B = ['习惯', '平时', '周末', '常', '常常', '总', '总是'];
export const FERRY_C = ['一直', '直到', '久', '好久', '见面', '遇见'];

const LIN = V('Cô Lâm', 'Teacher Lin'), FERRYMAN = V('Bác lái đò', 'The ferryman'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** On the ferry dock, by day or at another hour. */
const quay = (s: Step, when = .3): Step => { const { enter } = s; return at('quay')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
const lin = (x: number, z: number, more: Partial<Guest> = {}): void => put('lin', x, z, more);
const ferryman = (x: number, z: number, more: Partial<Guest> = {}): void => put('villager', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

/** Something to find out by trying, with no word at stake: only the right thing at the right time goes on, and every other answers in its own way. */
interface Trial { id: string; x: number; z?: number; /** How high its arrow hangs. */ y?: number; button: Both; /** Is this what helps now? */ right: () => boolean; act: () => Both | null }
const tryOut = (o: { next: string; line: string; name: Both; label: Both; say: Both; after: Both; lay: () => void; start: () => void; /** Where Wukong stands at first, so that he hides nothing. */ from?: number; trials: Trial[] }): Step => ({
  who: 'villager', name: () => o.name, label: o.label, next: o.next, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf(o.line), say: o.say, after: o.after,
  enter: () => { place(o.from ?? -1.6, 5.2); q.look = 0; o.start(); clearCloth(); o.lay(); },
  go: () => o.trials.map((t): Target => ({ x: t.x, z: t.z ?? 1.4, reach: .95, y: t.y ?? 3.6, id: t.id, button: t.button, poor: !t.right(), act: () => {
    const good = t.right(), told = t.act();
    if (!told) { clearCloth(); o.lay(); burst(t.x, 1.8, .4, 44, GOLD, 6); solved(lineOf(o.line)); return; }
    if (good) sfx.tap(); else sfx.thud(); burst(t.x, 1.6, .4, 18, good ? GOLD : GREY); clearCloth(); o.lay(); q.msg = told; paint();
  } })),
});
/** The three sentences of a chapter: what stands beside Lin, and what comes of a right and of a wrong one. */
const scenes = (turn: () => number, up: () => void, good: Thing[], bad: Thing[]) => ({
  ask: (): void => { lin(-3.5, .2, { r: .4, mood: turn() === 0 ? 'wave' : '' }); show(good[Math.min(turn(), 2)], 3.6, -.3, .75); },
  act: (_: string[], right: boolean): void => { clearCloth(); if (right) lin(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' }); show((right ? good : bad)[turn()], 1.3, 0, .92); poof(right); if (right) up(); },
});

// ---- Chapter 49A: A silent crossing ---------------------------------------------------------------------------------------------------------
const VIEWS: Row = {
  hill: one(0, 'fyhill', 'Đỉnh núi trắng tuyết, mây bay ngang sườn: 山很高.', 'Snow on the top, and clouds halfway up: 山很高.', .95),
  boat: one(1, 'fyboat', 'Hai người ngồi thuyền, dập dềnh trên nước: 坐船.', 'Two people on the water in a boat: 坐船.', .92),
  river: one(2, 'fyriver', 'Dòng nước hẹp giữa hai bờ cỏ, một con cá nhảy lên: 河里有鱼.', 'Narrow water between two green banks, and a fish that jumps: 河里有鱼.', .95),
  sea: one(3, 'fysea', 'Bãi cát, sóng, một cánh buồm xa tít: 看海.', 'Sand, waves, and a sail far out: 看海.', .92),
};
const VIEW_SAID = {
  river: V('Câu này là 河里有鱼: dưới SÔNG có cá.', 'It says 河里有鱼: there are fish in the RIVER.'), sea: V('Câu này là 我想去看海: mình muốn đi ngắm BIỂN.', 'It says 我想去看海: I want to go and see the SEA.'),
  boat: V('Câu này là 我们坐船吧: mình đi THUYỀN nhé.', 'It says 我们坐船吧: let’s take the BOAT.'), hill: V('Câu này là 山很高: NÚI rất cao.', 'It says 山很高: the MOUNTAIN is very high.'),
};
const VIEW_CALLS: Call[] = [
  { need: 'sea', words: ['海'], short: 'l3s49_sea', full: 'l3s49_sea_not', meant: VIEW_SAID.sea },
  { need: 'hill', words: ['山'], short: 'l3s49_hill', full: 'l3s49_hill_not', meant: VIEW_SAID.hill },
  { need: 'boat', words: ['船'], short: 'l3s49_boat', full: 'l3s49_boat_not', meant: VIEW_SAID.boat },
  { need: 'river', words: ['河'], short: 'l3s49_river', full: 'l3s49_river_not', meant: VIEW_SAID.river },
];
const CALM: Row = {
  quiet: one(0, 'fyquiet', 'Em bé đang ngủ, một ngón tay đặt lên môi: 请安静.', 'A child asleep, and a finger on the lips: 请安静.', .92),
  noise: one(1, 'fynoise', 'Đây là người đánh trống. Không ai nhắc tới người này.', 'This is somebody with a drum. Nobody spoke of them.', .95),
  life: one(2, 'fylife', 'Nằm võng, uống trà, chẳng vội đi đâu: 这里的生活.', 'A hammock, a cup of tea, and nowhere to hurry to: 这里的生活.', .92),
  place: one(3, 'fyplace', 'Cây xanh, hoa nở, bướm bay: 环境很好.', 'Green trees, flowers and a butterfly: 环境很好.', .92),
};
const CALM_CALLS: Call[] = [
  { need: 'life', words: ['生活'], short: 'l3s49_life', full: 'l3s49_life_not', meant: V('我喜欢这里的生活: mình thích CUỘC SỐNG ở đây.', '我喜欢这里的生活: I like the LIFE here.') },
  { need: 'place', words: ['环境'], short: 'l3s49_place', full: 'l3s49_place_not', meant: V('这里的环境很好: MÔI TRƯỜNG ở đây rất tốt.', '这里的环境很好: the SURROUNDINGS here are very good.') },
  { need: 'quiet', words: ['安静'], short: 'l3s49_quiet', full: 'l3s49_quiet_not', meant: V('请安静: xin giữ YÊN LẶNG.', '请安静: QUIET, please.') },
];

/** Is the rope off its post, and has the ferry found the bank of the drawing? */
let loose = false, moored = false;
const landing = (id: string, x: number, button: Both, wrong: Both): Trial => ({ id, x, z: 2.2, y: 2.9, button, right: () => id === 'hill' && loose, act: () => {
  if (!loose) return V('Con đò giật một cái rồi đứng khựng lại: dây còn buộc vào cọc kia mà!', 'The ferry gives a jerk, and stops: its rope is still round the post!');
  if (id === 'hill') { moored = true; return null; } loose = false; return wrong;
} });
const dockStep = (): Step => tryOut({
  next: 'l3s49a_teach2', line: 'l3s49_bank', name: FERRYMAN, label: V('Tìm bến trong tranh', 'Find the landing she drew'),
  say: V('Tranh của cô Lâm vẽ một ngọn núi, một cái ghế và một con đò. Tháo dây, rồi đưa đò tới đúng bến ấy!', 'Lin’s drawing has a mountain, a bench and a ferry. Take off the rope, and bring the ferry to that very landing!'),
  after: V('Bến dưới chân núi, có cái ghế, và không một tiếng động. Đúng chỗ cô Lâm ngồi vẽ!', 'A landing under the mountain, with a bench, and not a sound. This is where Lin sits and draws!'),
  start: () => { loose = moored = false; }, from: -.8,
  lay: () => {
    show(loose ? 'fyloose' : 'fytied', moored ? .4 : -1.7, moored ? -2.9 : -3.6, 1); show('fysketch', 2.2, -3.6, .95);
    show('fydocksea', -1.9, .3, .7); show('fydockhill', .25, .3, .7); show('fydockduck', 2.4, .3, .7); ferryman(-3.9, .1, { r: .5, mood: moored ? 'cheer' : 'wave' }); lin(4.4, -1.2, { r: -.5, mood: moored ? 'cheer' : '' });
  },
  trials: [
    { id: 'rope', x: -3.85, z: 2, y: 3.1, button: V('Tháo dây', 'Take off the rope'), right: () => !loose, act: () => { if (loose) return V('Dây tháo rồi, đò đang trôi lững lờ. Giờ chọn bến đi!', 'The rope is off, and the ferry is afloat. Now choose a landing!'); loose = true; return V('Dây tuột khỏi cọc, đò nhẹ nhàng ra giữa sông. Nhìn lại tranh: sau cái ghế có gì?', 'The rope slips off the post, and out she glides. Look at the drawing again: what is behind the bench?'); } },
    landing('sea', -1.85, V('Cập bến có trống', 'Land by the drum'), V('TÙNG! TÙNG! Bến này nhìn ra biển, và có hẳn một ban nhạc. Bác lái đò bịt tai, chèo ngược về cọc.', 'BOOM! BOOM! This one looks out to sea, and has a band of its own. The ferryman covers his ears, and rows back to the post.')),
    landing('hill', .25, V('Cập bến có ghế', 'Land by the bench'), V('', '')),
    landing('duck', 2.4, V('Cập bến có vịt', 'Land by the duck'), V('QUÁC! Một con vịt mừng rỡ nhảy lên đò, đòi cầm lái. Đò chạy một vòng rồi quay về cọc.', 'QUACK! A delighted duck jumps on board, and wants to steer. The ferry goes round in a circle, back to its post.')),
  ],
});

let turnA = 0;
const A = scenes(() => turnA, () => { turnA++; }, ['fyboat', 'fyplace', 'fylife'], ['fylate', 'fynoise', 'fyquiet']);
const RIVER_ASKS: Errand[] = [
  { slots: [['你们', '我们'], ['坐车', '坐船'], ['吗', '吧']], want: ['我们', '坐船', '吧'], about: ['我们', '船', '吧'], line: lineOf('l3s49_boat'), does: A.act,
    say: V('Bên kia sông xa lắm. Rủ mọi người: MÌNH ĐI THUYỀN NHÉ!', 'The other bank is far away. Say to everybody: LET’S TAKE THE BOAT!'), said: V('Bác lái đò đẩy sào một cái! Hai bên bờ toàn hoa với cây.', 'The ferryman pushes off! And there are trees and flowers on both banks.'),
    gag: got => told(got.join(''), `${{ 你们: 'Các bạn', 我们: 'Mình' }[got[0]]} ${{ 坐车: 'đi xe', 坐船: 'đi thuyền' }[got[1]]} ${{ 吗: 'à?', 吧: 'nhé.' }[got[2]]}`, got[2] === '吗' ? `Do ${{ 你们: 'you', 我们: 'we' }[got[0]]} take ${{ 坐车: 'the car', 坐船: 'the boat' }[got[1]]}?` : `${{ 你们: 'You should', 我们: 'Let’s' }[got[0]]} take ${{ 坐车: 'the car', 坐船: 'the boat' }[got[1]]}.`, [
      V('Mọi người lên thuyền hết, còn mỗi bạn đứng trên bờ. MÌNH, cả bọn, là 我们.', 'Everybody gets on board, and you are left on the bank. All of US is 我们.'), V('Bát Giới đạp xe thẳng xuống sông. THUYỀN là 船!', 'Pigsy rides a car straight into the river. A BOAT is 船!'), V('Bác lái đò gãi đầu: hỏi tôi à? Rủ nhau thì dùng 吧!', 'The ferryman scratches his head: are you asking me? To suggest it, use 吧!')], got, ['我们', '坐船', '吧']) },
  { slots: [['那里的', '这里的'], ['天气', '环境'], ['不好', '很好']], want: ['这里的', '环境', '很好'], about: ['这里', '环境', '很'], line: lineOf('l3s49_place'), does: A.act,
    say: V('Cây xanh, hoa nở, không một mẩu rác. Khen đi: MÔI TRƯỜNG Ở ĐÂY RẤT TỐT!', 'Green trees, flowers, and not a scrap of litter. Say it: THE SURROUNDINGS HERE ARE VERY GOOD!'), said: V('Cô Lâm mỉm cười: cô đã tự tay trồng mấy khóm hoa ấy. Rồi cô mời bạn chén trà.', 'Lin smiles: she planted those flowers herself. Then she pours you a cup of tea.'),
    gag: got => told(got.join(''), `${{ 天气: 'Thời tiết', 环境: 'Môi trường' }[got[1]]} ${{ 那里的: 'ở đằng kia', 这里的: 'ở đây' }[got[0]]} ${{ 不好: 'không tốt', 很好: 'rất tốt' }[got[2]]}.`, `The ${{ 天气: 'weather', 环境: 'surroundings' }[got[1]]} ${{ 那里的: 'there', 这里的: 'here' }[got[0]]} ${got[1] === '天气' ? 'is' : 'are'} ${{ 不好: 'not good', 很好: 'very good' }[got[2]]}.`, [
      V('Mọi người quay sang nhìn bến có trống: tùng tùng tùng! Ở ĐÂY là 这里.', 'Everybody turns to look at the landing with the drum: boom! HERE is 这里.'), V('Ông mặt trời đỏ mặt vì được khen. MÔI TRƯỜNG xung quanh là 环境.', 'The sun blushes at the praise. What is all AROUND us is 环境.'), V('Mấy khóm hoa cụp hết cả cánh. RẤT TỐT là 很好!', 'The flowers all hang their heads. VERY GOOD is 很好!')], got, ['这里的', '环境', '很好']) },
  { slots: [['他', '我'], ['不喜欢', '喜欢'], ['这里的天气', '这里的生活']], want: ['我', '喜欢', '这里的生活'], about: ['我', '喜欢', '生活'], line: lineOf('l3s49_life'), does: A.act,
    say: V('Võng đung đưa, trà còn nóng. Nói đi: MÌNH THÍCH CUỘC SỐNG Ở ĐÂY!', 'The hammock swings, and the tea is hot. Say it: I LIKE THE LIFE HERE!'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 不喜欢: 'không thích', 喜欢: 'thích' }[got[1]]} ${{ 这里的天气: 'thời tiết ở đây', 这里的生活: 'cuộc sống ở đây' }[got[2]]}.`, `${{ 他: 'He', 我: 'I' }[got[0]]} ${got[1] === '不喜欢' ? got[0] === '他' ? 'doesn’t like' : 'don’t like' : got[0] === '他' ? 'likes' : 'like'} ${{ 这里的天气: 'the weather here', 这里的生活: 'the life here' }[got[2]]}.`, [
      V('Bát Giới trèo luôn lên võng của bạn. MÌNH là 我.', 'Pigsy climbs straight into your hammock. I is 我.'), V('Cô Lâm lặng lẽ cất ấm trà. THÍCH thì đừng có 不!', 'Lin quietly takes the teapot away. If you LIKE it, leave out 不!'), V('Vừa nói xong thì một đám mây kéo tới. CUỘC SỐNG là 生活.', 'You have hardly said it when a cloud comes over. LIFE is 生活.')], got, ['我', '喜欢', '这里的生活']) },
];

const ONE: Record<string, Step> = {
  l3s49a_intro: quay(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s49_longtime', next: 'l3s49a_teach1', watch: ROOM,
    enter: () => { fresh(); show('fyphoto', -2.2, -3.8, .95); ferryman(.4, -2.6, { r: -.1 }); lin(2.3, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('“Lâu rồi không gặp!” Đây đúng là con đò trong tấm ảnh, và người ngồi vẽ sóng bên nó chính là cô Lâm! Cô nhận ra tấm vé trên tay bạn trước, rồi mới nhận ra bạn.', '“Long time no see!” This is the ferry in the photograph, and the one who sits beside it and draws the waves is Teacher Lin! She knows the ticket in your hand first, and only then you.'),
  }))),
  l3s49a_teach1: quay(teach({
    who: 'sandy', next: 'l3s49a_read',
    list: [
      { ch: '河', word: '河', say: V('Có nước 氵, 可 cho âm: con SÔNG!', 'Water, 氵, and 可 (kě) for the sound: a RIVER!'), does: alone('fyriver') },
      { ch: '海', word: '海', say: V('Cũng có nước 氵, 每 cho âm: BIỂN!', 'Water again, 氵, with 每 (měi) beside it: the SEA!'), does: alone('fysea') },
      { ch: '船', word: '船', only: PARTS.船, say: V('舟 bên trái là một chiếc thuyền nhỏ: con THUYỀN!', '舟, on the left, is a small boat: a BOAT!'), does: alone('fyboat') },
      { ch: '山', word: '山', say: V('Ba ngọn nhô lên, ngọn giữa cao nhất: NÚI!', 'Three peaks, the middle one the highest: a MOUNTAIN!'), does: alone('fyhill') },
    ],
    after: V('河 là sông, 海 là biển, 船 là thuyền, 山 là núi.', '河 is a river, 海 the sea, 船 a boat, 山 a mountain.'),
  })),
  l3s49a_read: quay(readTo({
    who: 'sandy', name: V('Biển báo trên bến', 'A sign on the dock'), label: V('Đọc rồi tới đúng cảnh', 'Read and go there'), button: V('Cảnh này', 'This one'), words: ['河', '海', '船', '山'], row: VIEWS, next: 'l3s49a_hear1',
    say: V('Trên bến có mấy tấm biển gỗ. Mỗi tấm nói về cảnh nào?', 'There are wooden signs on the dock. Which view does each one speak of?'),
    after: V('Đọc hết rồi! Trên đò có người đang nói chuyện.', 'You read them all! And there are voices on the ferry.'),
    notices: [
      { line: 'l3s49_boat', words: ['船'], need: 'boat', meant: VIEW_SAID.boat, said: V('Đúng con thuyền! Tấm tiếp theo.', 'The boat! Next sign.') },
      { line: 'l3s49_river', words: ['河'], need: 'river', meant: VIEW_SAID.river, said: V('Đúng con sông! Tấm tiếp theo.', 'The river! Next sign.') },
      { line: 'l3s49_hill', words: ['山'], need: 'hill', meant: VIEW_SAID.hill, said: V('Đúng ngọn núi! Còn một tấm.', 'The mountain! One left.') },
      { line: 'l3s49_sea', words: ['海'], need: 'sea', meant: VIEW_SAID.sea, said: V('', '') },
    ],
  })),
  l3s49a_hear1: quay(hearFour({
    row: VIEWS, calls: VIEW_CALLS, next: 'l3s49a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find it'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách trên đò đang trò chuyện. Nghe rồi tới đúng cảnh họ nhắc tới!', 'The passengers are talking. Listen, and go to the view they speak of!'),
    after: V('Sông với biển, bạn nghe không lẫn chút nào!', 'You heard them all, and never took the river for the sea!'),
  })),
  l3s49a_ink1: quay(mend({
    who: 'tripitaka', words: ['河', '海', '船', '山'], trace: true, hide: true, next: 'l3s49a_dock',
    get only() { return { 船: PARTS.船 }; },
    holes: [
      { hz: '河里有鱼', at: 0, caption: V('dưới sông có cá', 'there are fish in the river'), line: '河' },
      { hz: '去看海', at: 2, caption: V('đi ngắm biển', 'go and see the sea'), line: '海' },
      { hz: '坐船吧', at: 1, caption: V('đi thuyền nhé', 'let’s take the boat'), line: '船' },
      { hz: '山很高', at: 0, caption: V('núi rất cao', 'the mountain is very high'), line: '山' },
    ],
    say: i => [V('Nước sông bắn lên, nhòe mấy tấm biển! “Dưới sông có cá”: 河.', 'The river has splashed the signs! “There are fish in the river”: 河.'), V('“Đi ngắm biển”: 海.', '“Go and see the sea”: 海.'), V('“Đi thuyền nhé”: 船.', '“Let’s take the boat”: 船.'), V('“Núi rất cao”: 山.', '“The mountain is very high”: 山.')][i],
    after: V('Biển báo đọc được rồi. Bác lái đò giơ bức tranh của cô Lâm lên!', 'The signs can be read again. And the ferryman holds up Lin’s drawing!'),
  })),
  l3s49a_dock: quay(dockStep()),
  l3s49a_teach2: quay(teach({
    who: 'tripitaka', next: 'l3s49a_signs',
    list: [
      { ch: '环', word: '环境', say: V('环 vòng quanh + 境 vùng đất: những gì ở quanh ta, MÔI TRƯỜNG!', '环 a ring + 境 a place: all that is around us, the ENVIRONMENT!'), does: alone('fyplace') },
      { ch: '活', word: '生活', say: V('Nước 氵 trên lưỡi 舌, thế là sống: 生活, CUỘC SỐNG!', 'Water, 氵, on the tongue, 舌, keeps us alive: 生活, LIFE!'), does: alone('fylife') },
      { ch: '静', word: '安静', only: PARTS.静, say: V('安 yên ổn + 静 không tiếng động: YÊN TĨNH!', '安 peaceful + 静 still: QUIET!'), does: alone('fyquiet') },
    ],
    after: V('环境 là môi trường, 生活 là cuộc sống, 安静 là yên tĩnh.', '环境 is the environment, 生活 life, 安静 quiet.'),
  })),
  l3s49a_signs: quay(impostor({
    who: 'sandy', words: ['环境', '生活', '安静'], next: 'l3s49a_hear2',
    say: V('Bát Giới viết nhãn cho mấy bức vẽ của cô Lâm. Nhãn nào sai?', 'Pigsy has written labels for Lin’s drawings. Which one is wrong?'),
    after: V('Tranh nào nhãn nấy! Giờ nghe khách kể chuyện.', 'Every drawing has its own label! Now listen to the passengers.'),
    rounds: [
      { said: V('Đúng! Em bé ngủ, ngón tay trên môi là 安静, không phải 生活. Thêm lượt nữa.', 'Right! A sleeping child and a finger on the lips mean 安静, and not 生活. Once more.'), stands: [
        { hz: '生活', under: thing('fyquiet', .85), lies: true, truth: '安静', words: ['安静', '生活'] },
        { hz: '环境好', under: thing('fyplace', .85), no: V('Cây xanh, hoa nở: 环境好 đúng rồi.', 'Green trees and flowers: 环境好 is right.'), words: ['环境'] },
        { hz: '喝茶', under: thing('fylife', .85), no: V('Có chén trà bốc khói: 喝茶 đúng rồi.', 'There is a cup of hot tea: 喝茶 is right.'), words: ['生活'] },
      ] },
      { said: V('Đúng! Trống đánh ầm ầm: 不安静! Lượt cuối.', 'Right! With a drum like that it is 不安静! Last one.'), stands: [
        { hz: '这里的生活', under: thing('fylife', .85), no: V('Nằm võng, uống trà: 这里的生活 đúng rồi.', 'A hammock and a cup of tea: 这里的生活 is right.'), words: ['生活'] },
        { hz: '很安静', under: thing('fynoise', .85), lies: true, truth: '不安静', words: ['安静'] },
        { hz: '环境很好', under: thing('fyplace', .85), no: V('Cây xanh, hoa nở: 环境很好 đúng rồi.', 'Green trees and flowers: 环境很好 is right.'), words: ['环境'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '安静', under: thing('fyplace', .85), lies: true, truth: '环境', words: ['安静', '环境'] },
        { hz: '生活', under: thing('fylife', .85), no: V('Nằm võng, uống trà: 生活 đúng rồi.', 'A hammock and a cup of tea: 生活 is right.'), words: ['生活'] },
        { hz: '请安静', under: thing('fyquiet', .85), no: V('Ngón tay trên môi: 请安静 đúng rồi.', 'A finger on the lips: 请安静 is right.'), words: ['安静'] },
      ] },
    ],
  })),
  l3s49a_hear2: quay(hearFour({
    row: CALM, calls: CALM_CALLS, next: 'l3s49a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find it'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi người thích bến này vì một điều. Nghe rồi tới đúng hình ấy.', 'Everybody likes this bank for a reason of their own. Listen, and go to that picture.'),
    after: V('Nghe rõ cả ba! Tiếng trống ở xa cũng thôi rồi.', 'You heard all three! And the drum far away has stopped, too.'),
  })),
  l3s49a_say: quay(counted(() => { turnA = 0; }, errands(beside(A.ask), {
    who: 'wukong', words: ['我们', '船', '吧', '这里', '环境', '很', '我', '喜欢', '生活'], whole: true, next: 'l3s49a_ink2',
    after: V('Cô Lâm gật đầu, và vẽ thêm bạn vào bức tranh!', 'Lin nods, and draws you into the picture!'), rounds: RIVER_ASKS,
  }))),
  l3s49a_ink2: quay(mend({
    who: 'tripitaka', words: ['环境', '生活', '安静'], hide: true, next: 'l3s49a_pig',
    get only() { return { 静: PARTS.静 }; },
    holes: [
      { hz: '环境很好', at: 0, caption: V('môi trường rất tốt', 'very good surroundings'), line: '环境' },
      { hz: '这里的生活', at: 4, caption: V('cuộc sống ở đây', 'the life here'), line: '生活' },
      { hz: '请安静', at: 2, caption: V('xin giữ yên lặng', 'quiet, please'), line: '安静' },
    ],
    say: i => [V('Viết tên cho tranh, từ trí nhớ! “Môi trường rất tốt”: 环.', 'Name the drawings, from memory! “Very good surroundings”: 环.'), V('“Cuộc sống ở đây”: 活.', '“The life here”: 活.'), V('“Xin giữ yên lặng”: 静.', '“Quiet, please”: 静.')][i],
    after: V('Tranh nào cũng có tên. Cô Lâm mở cuốn nhật ký!', 'Every drawing has its name. And Lin opens her diary!'),
  })),
  l3s49a_pig: quay(readable(lies({
    words: ['安静', '河', '海', '生活'], next: 'l3s49a_end',
    say: V('Lượt hai: Bát Giới làm hướng dẫn viên trên đò! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy is the guide on the ferry! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới cúi chào. Con vịt vỗ cánh khen lấy khen để.', 'Pigsy takes a bow. The duck claps its wings, and will not stop.'),
    rounds: [
      { line: lineOf('l3s49_quiet'), honest: false, words: ['安静'], no: V('Trống đánh tùng tùng thế kia, đâu có 安静!', 'With a drum like that, it is not 安静!'), scene: () => show('fynoise', 1.4, .1) },
      { line: lineOf('l3s49_river'), honest: true, words: ['河'], no: V('Dòng nước hẹp, một con cá nhảy lên: 河里有鱼 là đúng!', 'Narrow water, and a fish that jumps: 河里有鱼 is true!'), scene: () => show('fyriver', 1.4, .1) },
      { line: lineOf('l3s49_life'), honest: true, words: ['生活'], no: V('Nằm võng, uống trà: 这里的生活 là đúng!', 'A hammock and a cup of tea: 这里的生活 is true!'), scene: () => show('fylife', 1.4, .1) },
      { line: lineOf('l3s49_sea'), honest: false, words: ['海'], no: V('Đây là 山, ngọn núi, không phải 海!', 'This is 山, a mountain, not the sea, 海!'), scene: () => show('fyhill', 1.4, .1) },
    ],
  }))),
  l3s49a_end: quay({
    who: 'wukong', read: true, apart: true, next: 'l3s49b_intro', watch: () => ROOM, card: () => wonCard(FERRY_A, g),
    enter: () => { show('fytied', -2, -3.9, .78); ferryman(.6, -2.7, { r: -.1, mood: 'cheer' }); lin(2.3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...FERRY_A); sfx.win(); },
    say: V('Đò đã buộc chắc vào bến yên tĩnh. Cô Lâm hay tới đây lắm sao? Nghỉ ở đây hay xem nhật ký của cô?', 'The ferry is tied up at the quiet bank. Does Lin come here often? Rest here, or look into her diary?'),
  }),
};

// ---- Chapter 49B: An ordinary weekend -------------------------------------------------------------------------------------------------------
const HABITS: Row = {
  weekend: one(0, 'fyweekend', 'Hai ngày cuối tuần được tô vàng, hai người vẫy tay: 周末见.', 'The last two days of the week in gold, and two who wave: 周末见.', .92),
  here: one(1, 'fyhere', 'Dấu chân đi tới đi lui, người quen của cái ghế: 我常来这里.', 'Footprints to and fro, and somebody the bench knows well: 我常来这里.', .92),
  ask: one(2, 'fyask', 'Có quyển sách, có quả bóng, và một dấu hỏi: 你平时做什么？', 'A book, a ball, and a question mark: 你平时做什么？', .92),
  jog: one(3, 'fyjog', 'Mặt trời vừa ló, đã có người chạy: 早上跑步.', 'The sun is barely up, and somebody runs: 早上跑步.', .92),
};
const HABIT_SAID = {
  jog: V('Câu này là 我习惯早上跑步: mình QUEN chạy bộ buổi sáng.', 'It says 我习惯早上跑步: I AM USED TO running in the morning.'), ask: V('Câu này là 你平时做什么: BÌNH THƯỜNG bạn làm gì.', 'It says 你平时做什么: what do you USUALLY do.'),
  weekend: V('Câu này là 周末见: CUỐI TUẦN gặp nhé.', 'It says 周末见: see you at the WEEKEND.'), here: V('Câu này là 我常来这里: mình HAY tới đây.', 'It says 我常来这里: I OFTEN come here.'),
};
const HABIT_CALLS: Call[] = [
  { need: 'jog', words: ['习惯'], short: 'l3s49_jog', full: 'l3s49_jog_not', meant: HABIT_SAID.jog },
  { need: 'here', words: ['常'], short: 'l3s49_here', full: 'l3s49_here_not', meant: HABIT_SAID.here },
  { need: 'weekend', words: ['周末'], short: 'l3s49_weekend', full: 'l3s49_weekend_not', meant: HABIT_SAID.weekend },
  { need: 'ask', words: ['平时'], short: 'l3s49_ask', full: 'l3s49_ask_not', meant: HABIT_SAID.ask },
];
const ALWAYS: Row = {
  yes: one(0, 'fyyes', 'Giơ cả hai ngón cái, toàn dấu tích xanh: 他总说好.', 'Two thumbs up, and nothing but green ticks: 他总说好.', .95),
  first: one(1, 'fyfirst', 'Cổng còn đóng mà cô ấy đã đứng số một: 她总是第一个来.', 'The gate is still shut, and she is number one: 她总是第一个来.', .9),
  often: one(2, 'fyoften', 'Lịch cả tháng gần kín dấu tích: 她常常来.', 'A whole month, nearly full of ticks: 她常常来.', .92),
  late: one(3, 'fylate', 'Đây là người lỡ thuyền. Không ai nhắc tới người này.', 'This is somebody who has missed the boat. Nobody spoke of them.', .92),
};
const ALWAYS_CALLS: Call[] = [
  { need: 'often', words: ['常常'], short: 'l3s49_often', full: 'l3s49_often_not', meant: V('她常常来: cô ấy THƯỜNG XUYÊN tới.', '她常常来: she OFTEN comes.') },
  { need: 'yes', words: ['总'], short: 'l3s49_yes', full: 'l3s49_yes_not', meant: V('他总说好: anh ấy LÚC NÀO CŨNG nói được.', '他总说好: he ALWAYS says yes.') },
  { need: 'first', words: ['总是'], short: 'l3s49_first', full: 'l3s49_first_not', meant: V('她总是第一个来: cô ấy LUÔN LUÔN tới đầu tiên.', '她总是第一个来: she is ALWAYS the first to come.') },
];

/** The days of the diary: which sticker each one waits for, and how many have theirs. */
const PAGES = ['fydaywork', 'fydayboat', 'fydayrain', 'fydaysun', 'fydaydone'] as const, WANTS = ['camera', 'boat', 'home', 'boat'] as const, STICKERS = { boat: 'fyticketboat', home: 'fyhome', camera: 'fycamera' } as const, SPOT = { boat: -2.3, home: 0, camera: 2.3 } as const;
let page = 0;
const OFF = [
  V('Ngày này có tòa nhà, là ngày đi làm. Ngày thường cô Lâm mang theo cái gì?', 'There is an office block on this page: it is a working day. What does Lin carry on those?'),
  V('Tờ dán rơi xuống nước. Cuối tuần, trời nắng, có sông: cô đi đâu nhỉ?', 'The sticker falls into the water. The weekend, the sun and a river: where does she go?'),
  V('Mưa như trút thế kia, đò đâu có chạy, mà cô cũng không đi làm!', 'It pours with rain: the ferry does not run, and it is no working day either!'),
  V('Trời lại nắng rồi! Cuối tuần nắng thì cô Lâm làm gì?', 'The sun is back! What does Lin do on a sunny weekend?'),
];
const ON = [
  V('平时: ngày thường cô mang máy ảnh đi làm. Sang cuối tuần!', '平时: on ordinary days she takes her camera to work. On to the weekend!'),
  V('周末, trời nắng: cô lên đò. Nhưng tuần sau thì mưa mất rồi!', '周末 and sunshine: she takes the ferry. But look at the next one: rain!'),
  V('Đúng một cuối tuần cô ở nhà. Vẫn là 常常, nhưng không phải 总是!', 'One single weekend she stayed at home. So it is still 常常, but not 总是!'),
];
const stuck = (id: 'boat' | 'home' | 'camera', button: Both): Trial => ({ id, x: SPOT[id], z: 2, y: 2.5, button, right: () => WANTS[page] === id, act: () => { if (WANTS[page] !== id) return OFF[page]; page++; return ON[page - 1] ?? null; } });
const diaryStep = (): Step => tryOut({
  next: 'l3s49b_teach2', line: 'l3s49_diary', name: LIN, label: V('Dán nhật ký', 'Fill in the diary'),
  say: V('“Ngày thường mình đi chụp ảnh. Cuối tuần mình ra đây, trừ hôm trời mưa.” Dán đúng tờ vào ngày có mũi tên đỏ!', '“On ordinary days I take pictures. At the weekend I come here, unless it rains.” Put the right sticker on the page under the red arrow!'),
  after: V('Ba cuối tuần thì hai lần cô lên đò. Hay tới, 常常, nhưng không phải lần nào cũng tới!', 'Two weekends out of three she took the ferry. She comes often, 常常, but not every time!'),
  start: () => { page = 0; }, from: .75,
  lay: () => { show(PAGES[page], 0, -3.8, .88); for (const id of ['boat', 'home', 'camera'] as const) show(STICKERS[id], SPOT[id], .7, .85); ferryman(-4.1, -1, { r: .5 }); lin(4.1, -1, { r: -.5, mood: page === 4 ? 'cheer' : 'wave' }); },
  trials: [stuck('boat', V('Dán con đò', 'Use the ferry')), stuck('home', V('Dán ngôi nhà', 'Use the house')), stuck('camera', V('Dán máy ảnh', 'Use the camera'))],
});

let turnB = 0;
const B = scenes(() => turnB, () => { turnB++; }, ['fyjog', 'fyoften', 'fyfirst'], ['fyquiet', 'fygone', 'fylate']);
const HABIT_ASKS: Errand[] = [
  { slots: [['她', '我'], ['不想', '习惯'], ['晚上睡觉', '早上跑步']], want: ['我', '习惯', '早上跑步'], about: ['我', '习惯', '早上'], line: lineOf('l3s49_jog'), does: B.act,
    say: V('Cô Lâm hỏi sao mới sáng sớm bạn đã ra đây. Nói: MÌNH QUEN CHẠY BỘ BUỔI SÁNG!', 'Lin asks why you are up so early. Say: I AM USED TO RUNNING IN THE MORNING!'), said: V('Cô Lâm cười: hèn gì gót giày mòn thế! Bác lái đò chỉ vào cuốn lịch.', 'Lin laughs: so that is why your heels are worn down! The ferryman points at his calendar.'),
    gag: got => told(got.join(''), `${{ 她: 'Cô ấy', 我: 'Mình' }[got[0]]} ${{ 不想: 'không muốn', 习惯: 'quen' }[got[1]]} ${{ 晚上睡觉: 'ngủ buổi tối', 早上跑步: 'chạy bộ buổi sáng' }[got[2]]}.`, `${{ 她: 'She', 我: 'I' }[got[0]]} ${got[1] === '不想' ? `${got[0] === '她' ? 'doesn’t' : 'don’t'} want to ${{ 晚上睡觉: 'sleep at night', 早上跑步: 'run in the morning' }[got[2]]}` : `${got[0] === '她' ? 'is' : 'am'} used to ${{ 晚上睡觉: 'sleeping at night', 早上跑步: 'running in the morning' }[got[2]]}`}.`, [
      V('Cô Lâm nhìn xuống đôi dép của mình: tôi á? MÌNH là 我.', 'Lin looks down at her slippers: who, me? I is 我.'), V('Đôi giày chạy bộ tủi thân quay mũi vào tường. QUEN là 习惯!', 'Your running shoes turn to the wall and sulk. To BE USED TO is 习惯!'), V('Ai mà chẳng thế! Cả con vịt cũng gật. CHẠY BỘ BUỔI SÁNG là 早上跑步.', 'Who isn’t? Even the duck nods. RUNNING IN THE MORNING is 早上跑步.')], got, ['我', '习惯', '早上跑步']) },
  { slots: [['你', '她'], ['不', '常常'], ['去', '来']], want: ['她', '常常', '来'], about: ['她', '常常', '来'], line: lineOf('l3s49_often'), does: B.act,
    say: V('Tháng nào lịch cũng gần kín dấu tích của cô Lâm. Nói: CÔ ẤY THƯỜNG XUYÊN TỚI!', 'Every month is nearly full of Lin’s ticks. Say: SHE OFTEN COMES!'), said: V('Bác lái đò gật gù. Và chưa lần nào cô tới sau người khác!', 'The ferryman nods. And not once did anybody get here before her!'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 她: 'Cô ấy' }[got[0]]} ${{ 不: 'không', 常常: 'thường xuyên' }[got[1]]} ${{ 去: 'đi', 来: 'tới' }[got[2]]}.`, got[1] === '不' ? `${{ 你: 'You don’t', 她: 'She doesn’t' }[got[0]]} ${{ 去: 'go', 来: 'come' }[got[2]]}.` : `${{ 你: 'You', 她: 'She' }[got[0]]} often ${got[0] === '你' ? { 去: 'go', 来: 'come' }[got[2]] : { 去: 'goes', 来: 'comes' }[got[2]]}.`, [
      V('Bác lái đò lật lịch tìm tên bạn: mới có hôm nay thôi. CÔ ẤY là 她.', 'The ferryman looks for your name: there is only today. SHE is 她.'), V('Bác chỉ vào từng dấu tích xanh, mỏi cả tay. THƯỜNG XUYÊN là 常常!', 'He points at the green ticks, one after another, until his arm hurts. OFTEN is 常常!'), V('Bác dắt đò ra: đi đâu cơ? TỚI đây là 来.', 'He gets the ferry out: go where? To COME here is 来.')], got, ['她', '常常', '来']) },
  { slots: [['我', '她'], ['不是', '总是'], ['第二个来', '第一个来']], want: ['她', '总是', '第一个来'], about: ['她', '总是', '第', '来'], line: lineOf('l3s49_first'), does: B.act,
    say: V('Cổng bến còn khóa mà cô Lâm đã đứng đó. Nói: CÔ ẤY LUÔN LÀ NGƯỜI TỚI ĐẦU TIÊN!', 'The gate is still locked, and there is Lin. Say: SHE IS ALWAYS THE FIRST TO COME!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 她: 'Cô ấy' }[got[0]]} ${{ 不是: 'không phải là', 总是: 'luôn là' }[got[1]]} người tới ${{ 第二个来: 'thứ hai', 第一个来: 'đầu tiên' }[got[2]]}.`, `${{ 我: 'I am', 她: 'She is' }[got[0]]} ${{ 不是: 'not', 总是: 'always' }[got[1]]} the ${{ 第二个来: 'second', 第一个来: 'first' }[got[2]]} to come.`, [
      V('Bát Giới bật cười: bạn vừa tới lúc nãy mà! CÔ ẤY là 她.', 'Pigsy bursts out laughing: you only got here just now! SHE is 她.'), V('Bác lái đò lắc đầu, mở sổ ra: ngày nào cũng tên cô. LUÔN LUÔN là 总是!', 'The ferryman shakes his head and opens his book: her name, every day. ALWAYS is 总是!'), V('Vậy ai tới trước? Con vịt ưỡn ngực. ĐẦU TIÊN là 第一个.', 'Then who came before her? The duck puffs out its chest. The FIRST is 第一个.')], got, ['她', '总是', '第一个来']) },
];

const TWO: Record<string, Step> = {
  l3s49b_intro: quay(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s49_here', next: 'l3s49b_teach1', watch: ROOM,
    enter: () => { fresh(); show('fysketch', -2.2, -3.8, .95); ferryman(.4, -2.6, { r: -.1 }); lin(2.3, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Cô Lâm mở cuốn nhật ký: ngày nào cũng ghi chuyện của người khác, chẳng có dòng nào về mình. “Giúp mình điền nốt nhé?” Muốn hỏi chuyện hằng ngày của cô thì phải học mấy từ đã!', 'Lin opens her diary: every page is about other people, and not a line about herself. “Will you help me fill it in?” To ask about her days, we need a few words first!'),
  }))),
  l3s49b_teach1: quay(teach({
    who: 'sandy', next: 'l3s49b_read',
    list: [
      { ch: '惯', word: '习惯', only: PARTS.惯, say: V('Trái tim 忄 đi mãi một lối, 贯, thành ra QUEN, thành THÓI QUEN!', 'A heart, 忄, that always goes the same way, 贯: to be USED TO something, a HABIT!'), does: alone('fyjog') },
      { ch: '平', word: '平时', say: V('平 bằng phẳng + 时 lúc: những lúc bình thường, THƯỜNG NGÀY!', '平 even + 时 a time: on ordinary days, USUALLY!'), does: alone('fyask') },
      { ch: '末', word: '周末', say: V('Cây 木 có một nét dài trên ngọn: phần cuối. 周末 là CUỐI TUẦN!', 'A tree, 木, with a long stroke at its tip: the end. 周末 is the WEEKEND!'), does: alone('fyweekend') },
      { ch: '常', word: '常', only: PARTS.常, say: V('Ở dưới là 巾, tấm khăn ngày nào cũng dùng: HAY, THƯỜNG!', 'Below is 巾, a cloth in use every day: OFTEN!'), does: alone('fyhere') },
    ],
    after: V('习惯 là quen, 平时 là thường ngày, 周末 là cuối tuần, 常 là hay.', '习惯 is to be used to, 平时 usually, 周末 the weekend, 常 often.'),
  })),
  l3s49b_read: quay(readTo({
    who: 'sandy', name: V('Một trang nhật ký', 'A page of the diary'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Hình này', 'This one'), words: ['习惯', '平时', '周末', '常'], row: HABITS, next: 'l3s49b_hear1',
    say: V('Người ta viết gì vào nhật ký của cô Lâm? Đọc rồi tới đúng hình!', 'What have people written in Lin’s diary? Read it, and go to the right picture!'),
    after: V('Trang nào cũng rõ! Khách trên đò cũng muốn kể.', 'Every page is clear! And the passengers want to have their say.'),
    notices: [
      { line: 'l3s49_weekend', words: ['周末'], need: 'weekend', meant: HABIT_SAID.weekend, said: V('Đúng cuối tuần! Trang tiếp theo.', 'The weekend! Next page.') },
      { line: 'l3s49_jog', words: ['习惯'], need: 'jog', meant: HABIT_SAID.jog, said: V('Đúng người quen chạy sớm! Trang tiếp theo.', 'The early runner! Next page.') },
      { line: 'l3s49_ask', words: ['平时'], need: 'ask', meant: HABIT_SAID.ask, said: V('Đúng câu hỏi ấy! Còn một trang.', 'That very question! One left.') },
      { line: 'l3s49_here', words: ['常'], need: 'here', meant: HABIT_SAID.here, said: V('', '') },
    ],
  })),
  l3s49b_hear1: quay(hearFour({
    row: HABITS, calls: HABIT_CALLS, next: 'l3s49b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find it'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách kể chuyện hằng ngày của mình. Nghe rồi tới đúng hình!', 'The passengers tell of their own days. Listen, and go to the right picture!'),
    after: V('Bạn nghe ra thói quen của từng người!', 'You know everybody’s habits now!'),
  })),
  l3s49b_ink1: quay(mend({
    who: 'tripitaka', words: ['习惯', '平时', '周末', '常'], trace: true, hide: true, next: 'l3s49b_diary',
    get only() { return { 惯: PARTS.惯, 常: PARTS.常 }; },
    holes: [
      { hz: '我习惯早上跑步', at: 2, caption: V('mình quen chạy bộ buổi sáng', 'I am used to running in the morning'), line: '习惯' },
      { hz: '你平时做什么', at: 1, caption: V('bình thường bạn làm gì', 'what do you usually do'), line: '平时' },
      { hz: '周末见', at: 1, caption: V('cuối tuần gặp nhé', 'see you at the weekend'), line: '周末' },
      { hz: '我常来这里', at: 1, caption: V('mình hay tới đây', 'I often come here'), line: '常' },
    ],
    say: i => [V('Trang giấy ẩm quá, chữ bay đi mất! “Mình quen chạy bộ buổi sáng”: 惯.', 'The page is damp, and some words have faded! “I am used to running in the morning”: 惯.'), V('“Bình thường bạn làm gì”: 平.', '“What do you usually do”: 平.'), V('“Cuối tuần gặp nhé”: 末.', '“See you at the weekend”: 末.'), V('“Mình hay tới đây”: 常.', '“I often come here”: 常.')][i],
    after: V('Trang giấy lại đọc được rồi. Giờ dán vào từng ngày!', 'The page can be read again. Now for the days themselves!'),
  })),
  l3s49b_diary: quay(diaryStep()),
  l3s49b_teach2: quay(teach({
    who: 'tripitaka', next: 'l3s49b_signs',
    list: [
      { ch: '常', word: '常常', only: PARTS.常, say: V('常 nói hai lần: THƯỜNG XUYÊN! 常 hay 常常 cũng gần như nhau.', '常 said twice: OFTEN! 常 and 常常 mean almost the same.'), does: alone('fyoften') },
      { ch: '总', word: '总', say: V('Trái tim 心 ở dưới, lúc nào cũng vậy: LUÔN!', 'The heart, 心, is below, and never changes: ALWAYS!'), does: alone('fyyes') },
      { ch: '是', word: '总是', only: PARTS.是, say: V('总 luôn + 是 là: lần nào cũng thế, LUÔN LUÔN!', '总 always + 是 to be: every single time, ALWAYS!'), does: alone('fyfirst') },
    ],
    after: V('常常 là hay, có lần không. 总 và 总是 là lần nào cũng thế!', '常常 is often, but not every time. 总 and 总是 are every single time!'),
  })),
  l3s49b_signs: quay(impostor({
    who: 'sandy', words: ['常常', '总', '总是'], next: 'l3s49b_hear2',
    say: V('Bát Giới viết thêm lời vào nhật ký. Câu nào sai so với hình?', 'Pigsy has added words of his own to the diary. Which one does not fit its picture?'),
    after: V('Hình nào lời nấy! Giờ nghe bác lái đò kể.', 'Every picture has its own words! Now listen to the ferryman.'),
    rounds: [
      { said: V('Đúng! Toàn dấu tích xanh: 总说好, không phải 总说不好. Thêm lượt nữa.', 'Right! Nothing but green ticks: 总说好, and not 总说不好. Once more.'), stands: [
        { hz: '常常来', under: thing('fyoften', .85), no: V('Lịch gần kín dấu tích: 常常来 đúng rồi.', 'A month nearly full of ticks: 常常来 is right.'), words: ['常常'] },
        { hz: '总说不好', under: thing('fyyes', .85), lies: true, truth: '总说好', words: ['总'] },
        { hz: '总是第一', under: thing('fyfirst', .85), no: V('Đứng số một trước cổng còn đóng: 总是第一 đúng rồi.', 'Number one at a shut gate: 总是第一 is right.'), words: ['总是'] },
      ] },
      { said: V('Đúng! Lịch gần kín dấu tích thì đâu phải 不来! Lượt cuối.', 'Right! With so many ticks it cannot be 不来! Last one.'), stands: [
        { hz: '总说好', under: thing('fyyes', .85), no: V('Hai ngón cái giơ lên: 总说好 đúng rồi.', 'Two thumbs up: 总说好 is right.'), words: ['总'] },
        { hz: '总是第一个', under: thing('fyfirst', .85), no: V('Đứng số một trước cổng còn đóng: 总是第一个 đúng rồi.', 'Number one at a shut gate: 总是第一个 is right.'), words: ['总是'] },
        { hz: '总是不来', under: thing('fyoften', .85), lies: true, truth: '常常来', words: ['总是', '常常'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '总是第三', under: thing('fyfirst', .85), lies: true, truth: '总是第一', words: ['总是'] },
        { hz: '她常常来', under: thing('fyoften', .85), no: V('Lịch gần kín dấu tích: 她常常来 đúng rồi.', 'A month nearly full of ticks: 她常常来 is right.'), words: ['常常'] },
        { hz: '他总说好', under: thing('fyyes', .85), no: V('Hai ngón cái giơ lên: 他总说好 đúng rồi.', 'Two thumbs up: 他总说好 is right.'), words: ['总'] },
      ] },
    ],
  })),
  l3s49b_hear2: quay(hearFour({
    row: ALWAYS, calls: ALWAYS_CALLS, next: 'l3s49b_say', name: () => FERRYMAN, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find them'), button: V('Người này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bác lái đò nhớ hết khách quen của mình. Nghe rồi tới đúng người!', 'The ferryman knows all his regulars. Listen, and go to the right one!'),
    after: V('Đúng cả ba! Mà bác kể về cô Lâm nhiều nhất.', 'All three! And it was Lin he spoke of most.'),
  })),
  l3s49b_say: quay(counted(() => { turnB = 0; }, errands(beside(B.ask), {
    who: 'wukong', words: ['我', '习惯', '早上', '她', '常常', '来', '总是', '第'], whole: true, next: 'l3s49b_ink2',
    after: V('Cô Lâm đỏ mặt: chưa ai kể về cô nhiều đến thế!', 'Lin blushes: nobody has ever said so much about her!'), rounds: HABIT_ASKS,
  }))),
  l3s49b_ink2: quay(mend({
    who: 'tripitaka', words: ['常常', '总', '总是'], hide: true, next: 'l3s49b_pig',
    get only() { return { 常: PARTS.常, 是: PARTS.是 }; },
    holes: [
      { hz: '他总说好', at: 1, caption: V('anh ấy lúc nào cũng nói được', 'he always says yes'), line: '总' },
      { hz: '她常常来', at: 2, caption: V('cô ấy thường xuyên tới', 'she often comes'), line: '常常' },
      { hz: '她总是第一个来', at: 2, caption: V('cô ấy luôn tới đầu tiên', 'she is always the first to come'), line: '总是' },
    ],
    say: i => [V('Viết về mọi người vào nhật ký, từ trí nhớ! “Anh ấy lúc nào cũng nói được”: 总.', 'Write about them in the diary, from memory! “He always says yes”: 总.'), V('“Cô ấy thường xuyên tới”: 常.', '“She often comes”: 常.'), V('“Cô ấy luôn tới đầu tiên”: 是.', '“She is always the first to come”: 是.')][i],
    after: V('Lần đầu tiên trong nhật ký có một trang về cô Lâm!', 'For the first time there is a page about Lin in it!'),
  })),
  l3s49b_pig: quay(readable(lies({
    words: ['周末', '习惯', '总', '总是'], next: 'l3s49b_end',
    say: V('Lượt hai: Bát Giới đọc to nhật ký! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the diary aloud! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin viết một trang về mình. Trang ấy toàn bánh bao.', 'Pigsy asks for a page about himself. It is all about buns.'),
    rounds: [
      { line: lineOf('l3s49_jog'), honest: true, words: ['习惯'], no: V('Mặt trời vừa ló, có người chạy: 习惯早上跑步 là đúng!', 'The sun is barely up, and somebody runs: 习惯早上跑步 is true!'), scene: () => show('fyjog', 1.4, .1) },
      { line: lineOf('l3s49_yes'), honest: true, words: ['总'], no: V('Hai ngón cái, toàn dấu tích xanh: 他总说好 là đúng!', 'Two thumbs up, and only green ticks: 他总说好 is true!'), scene: () => show('fyyes', 1.4, .1) },
      { line: lineOf('l3s49_first'), honest: false, words: ['总是'], no: V('Người này tới sau cùng, lỡ cả thuyền: đâu phải 第一个!', 'This one came last, and missed the boat: not 第一个 at all!'), scene: () => show('fylate', 1.4, .1) },
      { line: lineOf('l3s49_weekend'), honest: false, words: ['周末'], no: V('Tờ lịch ghi NGÀY MAI: 明天见, không phải 周末见!', 'The calendar turns to TOMORROW: 明天见, not 周末见!'), scene: () => show('fytomorrow', 1.4, .1) },
    ],
  }))),
  l3s49b_end: quay({
    who: 'wukong', read: true, apart: true, next: 'l3s49c_intro', watch: () => ROOM, card: () => wonCard(FERRY_B, g),
    enter: () => { show('fydaydone', -1.9, -4.3, .5); ferryman(.6, -2.7, { r: -.1, mood: 'cheer' }); lin(2.3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...FERRY_B); sfx.win(); },
    say: V('Cuốn nhật ký đã có một trang về chính cô Lâm. Nhưng chuyến đò hôm nay còn thiếu một người khách! Nghỉ ở đây hay ra bến đợi?', 'The diary has a page about Lin herself. But one passenger is still missing from today’s ferry! Rest here, or go to the dock and wait?'),
  }),
};

// ---- Chapter 49C: Until the last passenger --------------------------------------------------------------------------------------------------
const LONG: Row = {
  howlong: one(0, 'fyhowlong', 'Cái đồng hồ cát và một dấu hỏi: 等了多久？', 'An hourglass and a question mark: 等了多久？', .92),
  night: one(1, 'fynight', 'Trăng lên rồi mới xách cặp về tới nhà: 直到晚上才回家.', 'The moon is up before somebody gets home with their bag: 直到晚上才回家.', .92),
  gone: one(2, 'fygone', 'Đây là con thuyền đi mất. Không ai nhắc tới nó.', 'This is a boat that sails away. Nobody spoke of it.', .95),
  wait: one(3, 'fywait', 'Ngồi dưới đồng hồ, lá rụng đầy chân: 一直在等.', 'Somebody under a clock, with leaves all round their feet: 一直在等.', .92),
};
const LONG_CALLS: Call[] = [
  { need: 'night', words: ['直到'], short: 'l3s49_night', full: 'l3s49_night_not', meant: V('我直到晚上才回家: MÃI ĐẾN tối mình mới về nhà.', '我直到晚上才回家: I did not go home UNTIL the evening.') },
  { need: 'wait', words: ['一直'], short: 'l3s49_wait', full: 'l3s49_wait_not', meant: V('我一直在等你: mình VẪN LUÔN đợi bạn.', '我一直在等你: I have been waiting for you ALL ALONG.') },
  { need: 'howlong', words: ['久'], short: 'l3s49_howlong', full: 'l3s49_howlong_not', meant: V('你等了多久: bạn đợi bao LÂU rồi.', '你等了多久: how LONG did you wait.') },
];
const MEET: Row = {
  met: one(0, 'fymet', 'Hai người suýt đâm vào nhau, trên đầu có dấu chấm than: 遇见.', 'Two people nearly bump into each other, under an exclamation mark: 遇见.', .95),
  longtime: one(1, 'fylongtime', 'Hai người bạn tóc bạc nắm tay nhau, tim bay đầy trời: 好久不见！', 'Two friends with grey hair, hand in hand, and hearts in the air: 好久不见！', .95),
  tomorrow: one(2, 'fytomorrow', 'Lật sang tờ lịch sau, hai người chào nhau: 明天见面.', 'On to the next page, and two people greet each other: 明天见面.', .9),
  gone: one(3, 'fygone', 'Một người vẫy tay từ con thuyền đi xa: không ai gặp ai cả.', 'Somebody waves from a boat that leaves: nobody meets anybody.', .95),
};
const MEET_SAID = {
  longtime: V('Câu này là 好久不见: LÂU RỒI không gặp.', 'It says 好久不见: it has been a LONG TIME.'), tomorrow: V('Câu này là 我们明天见面: ngày mai mình GẶP NHAU nhé.', 'It says 我们明天见面: let’s MEET tomorrow.'), met: V('Câu này là 我遇见她了: mình TÌNH CỜ GẶP cô ấy.', 'It says 我遇见她了: I RAN INTO her.'),
};
const MEET_CALLS: Call[] = [
  { need: 'met', words: ['遇见'], short: 'l3s49_met', full: 'l3s49_met_not', meant: MEET_SAID.met },
  { need: 'longtime', words: ['好久'], short: 'l3s49_longtime', full: 'l3s49_longtime_not', meant: MEET_SAID.longtime },
  { need: 'tomorrow', words: ['见面'], short: 'l3s49_tomorrow', full: 'l3s49_tomorrow_not', meant: MEET_SAID.tomorrow },
];

/** From when until when the ferry waits. Both marks are kept in the save, so nothing that is skipped can change them. */
const SPAN = 'ferry_wait';
let from = false, until = false, sailed = false;
const waitStep = (): Step => tryOut({
  next: 'l3s49c_pig', line: 'l3s49_here_now', name: FERRYMAN, label: V('Giữ đò lại', 'Hold the ferry'),
  say: V('An nhắn: “Trời TỐI mình mới tới!” Đò ở bến từ lúc MẶT TRỜI MỌC. Cắm cờ lúc bắt đầu đợi, rồi cắm cờ lúc thôi đợi, xong hãy rung chuông!', 'An writes: “I cannot be there before NIGHTFALL!” The ferry has been here since SUNRISE. Put a flag where the wait begins, then one where it ends, and ring the bell after that!'),
  after: V('一直 từ sáng, 直到 tối: đò không bỏ lại một ai. An chạy tới, thở không ra hơi!', '一直, all day from sunrise, 直到, until nightfall: the ferry left nobody behind. And here comes An, quite out of breath!'),
  start: () => { from = until = sailed = false; delete save.at[SPAN]; }, from: 0,
  lay: () => {
    if (sailed) hour(.8); show(sailed ? 'fyfull' : 'fytied', 0, -4.2, 1.35); show(from ? 'fydawnset' : 'fydawn', -2.6, .1, .68); show('fynoon', -.87, .1, .68); show(until ? 'fyduskset' : 'fydusk', .87, .1, .68); show('fybell', 2.6, .1, .75);
    ferryman(-4.4, -1.2, { r: .5, mood: sailed ? 'cheer' : '' }); lin(4.4, -1.2, { r: -.5, mood: sailed ? 'cheer' : 'wave' });
  },
  trials: [
    { id: 'dawn', x: -3, z: 1.9, y: 2.7, button: V('Cắm cờ lúc mặt trời mọc', 'Flag at sunrise'), right: () => !from, act: () => { if (from) return until ? V('Hai lá cờ đủ cả rồi. Rung chuông thôi!', 'Both flags are in place. Now ring the bell!') : V('Đợi từ sáng, rồi thôi luôn từ sáng? Thế thì có đợi ai đâu! An tới lúc nào?', 'Wait from sunrise until sunrise? That is no wait at all! When does An get here?'); from = true; return V('一直 bắt đầu từ đây, lúc mặt trời mọc. Đợi 直到 lúc nào?', '一直 begins here, at sunrise. And 直到 when do we wait?'); } },
    { id: 'noon', x: -1, z: 1.9, y: 2.7, button: V('Cắm cờ lúc giữa trưa', 'Flag at noon'), right: () => false, act: () => from ? until ? V('Cờ thôi đợi đã cắm lúc trời tối rồi. Để giữa trưa yên cho người ta ngủ!', 'The wait ends at nightfall, and its flag is there. Leave noon to those who want a nap!') : V('Giữa trưa đò đã chạy, và An tới một cái bến trống trơn. Con vịt dắt đò quay lại. An tới lúc TRỜI TỐI cơ mà!', 'The ferry leaves at noon, and An finds an empty dock. The duck fetches the ferry back. An comes at NIGHTFALL!') : V('Giữa trưa thì đò đã đợi cả buổi sáng rồi. Bắt đầu đợi từ lúc nào?', 'By noon the ferry has waited all morning. When did the wait begin?') },
    { id: 'dusk', x: 1, z: 1.9, y: 2.7, button: V('Cắm cờ lúc trời tối', 'Flag at nightfall'), right: () => from && !until, act: () => { if (!from) return V('Khoan, đó là lúc THÔI đợi. Cắm cờ lúc BẮT ĐẦU trước đã!', 'Not yet, that is where the wait ENDS. First the flag where it BEGINS!'); if (until) return V('Cờ ở đây rồi: đợi 直到 trời tối. Rung chuông đi!', 'The flag is here already: we wait 直到 nightfall. Ring the bell!'); until = true; save.at[SPAN] = 'dawn-dusk'; store(); return V('直到 trời tối! Cả ngày dài thế thì tua nhanh thôi: rung chuông nào!', '直到 nightfall! That is a long day, so let’s make it a short one: ring the bell!'); } },
    { id: 'bell', x: 3, z: 1.9, y: 3.1, button: V('Rung chuông: tua tới lúc hết đợi', 'Ring: skip the wait'), right: () => from && until, act: () => { if (!until) return from ? V('Boong! Mới có một lá cờ. Đợi tới bao giờ thì chuông đâu có biết!', 'Dong! There is only one flag. How should the bell know when to stop?') : V('Boong! Chưa có lá cờ nào, nên đò đứng im. Cắm cờ trước đã!', 'Dong! There is no flag yet, so nothing moves. Flags first!'); sailed = true; return null; } },
  ],
});

let turnC = 0;
const D = scenes(() => turnC, () => { turnC++; }, ['fywait', 'fyhowlong', 'fytomorrow'], ['fygone', 'fynight', 'fylate']);
const WAIT_ASKS: Errand[] = [
  { slots: [['他', '我'], ['没', '一直'], ['在跑步', '在等你']], want: ['我', '一直', '在等你'], about: ['我', '一直', '等'], line: lineOf('l3s49_wait'), does: D.act,
    say: V('An gọi tới, giọng hốt hoảng: “Đò đi chưa?” Nói: MÌNH VẪN LUÔN ĐỢI BẠN!', 'An calls, in a panic: “Has the ferry left?” Say: I HAVE BEEN WAITING FOR YOU ALL ALONG!'), said: V('An thở phào! Rồi cậu chạy tới nơi, và thấy lá rụng đầy vai bạn.', 'An breathes out! And when he gets here, he sees the leaves on your shoulders.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 没: 'không', 一直: 'vẫn luôn' }[got[1]]} ${{ 在跑步: 'chạy bộ', 在等你: 'đợi bạn' }[got[2]]}.`, `${{ 他: 'He', 我: 'I' }[got[0]]} ${got[1] === '没' ? got[0] === '他' ? 'is not' : 'am not' : got[0] === '他' ? 'has been' : 'have been'} ${{ 在跑步: 'running', 在等你: 'waiting for you' }[got[2]]}${got[1] === '没' ? '' : ' all along'}.`, [
      V('Bác lái đò ngẩng lên: ai cơ? MÌNH là 我.', 'The ferryman looks up: who? I is 我.'), V('An mếu máo, suýt quay về. VẪN LUÔN, không rời một bước, là 一直!', 'An is close to tears, and nearly goes home. ALL ALONG, without a break, is 一直!'), V('An thở hộc: chạy từ sáng tới giờ á? ĐỢI BẠN là 等你.', 'An gasps: running, since sunrise? To WAIT FOR YOU is 等你.')], got, ['我', '一直', '在等你']) },
  { slots: [['她', '你'], ['走了', '等了'], ['很久', '多久']], want: ['你', '等了', '多久'], about: ['你', '等', '久'], line: lineOf('l3s49_howlong'), does: D.act,
    say: V('Cô Lâm cũng ngồi đợi, trà nguội ngắt cả rồi. Hỏi cô: BẠN ĐỢI BAO LÂU RỒI?', 'Lin has been waiting too, and her tea is stone cold. Ask her: HOW LONG DID YOU WAIT?'), said: V('“Từ lúc mặt trời mọc!” Cô cười, rồi nhìn đồng hồ: muộn mất rồi.', '“Since sunrise!” She laughs, and looks at the clock: it has got late.'),
    gag: got => told(got.join('') + (got[2] === '多久' ? '？' : ''), `${{ 她: 'Cô ấy', 你: 'Bạn' }[got[0]]} ${{ 走了: 'đi', 等了: 'đợi' }[got[1]]} ${{ 很久: 'rất lâu rồi.', 多久: 'bao lâu rồi?' }[got[2]]}`, got[2] === '多久' ? `How long did ${{ 她: 'she', 你: 'you' }[got[0]]} ${{ 走了: 'walk', 等了: 'wait' }[got[1]]}?` : `${{ 她: 'She', 你: 'You' }[got[0]]} ${{ 走了: 'walked', 等了: 'waited' }[got[1]]} for a long time.`, [
      V('Cô Lâm ngó quanh: bạn hỏi về ai? Hỏi thẳng cô thì dùng 你.', 'Lin looks about: who are you asking after? To ask her herself, use 你.'), V('Cô nhìn đôi chân mình: có đi bước nào đâu. ĐỢI là 等.', 'She looks at her feet: she has not taken a step. To WAIT is 等.'), V('“Ừ, lâu lắm,” cô thở dài. Đó đâu phải câu hỏi! BAO LÂU là 多久.', '“I did indeed,” she sighs. That was no question! HOW LONG is 多久.')], got, ['你', '等了', '多久']) },
  { slots: [['他们', '我们'], ['昨天', '明天'], ['跑步', '见面']], want: ['我们', '明天', '见面'], about: ['我们', '明天', '见面'], line: lineOf('l3s49_tomorrow'), does: D.act,
    say: V('Muộn quá rồi, cả bọn ngáp dài. Hẹn đi: NGÀY MAI MÌNH GẶP NHAU NHÉ!', 'It is late, and everybody yawns. Make a date: LET’S MEET TOMORROW!'),
    gag: got => told(got.join(''), `${{ 昨天: 'Hôm qua', 明天: 'Ngày mai' }[got[1]]} ${{ 他们: 'họ', 我们: 'chúng mình' }[got[0]]} ${{ 跑步: 'chạy bộ', 见面: 'gặp nhau' }[got[2]]}.`, got[1] === '昨天' ? `${{ 他们: 'They', 我们: 'We' }[got[0]]} ${{ 跑步: 'ran', 见面: 'met' }[got[2]]} yesterday.` : `${{ 他们: 'They', 我们: 'We' }[got[0]]} ${{ 跑步: 'run', 见面: 'meet' }[got[2]]} tomorrow.`, [
      V('Cô Lâm hơi buồn: họ gặp nhau, còn cô thì không à? CHÚNG MÌNH là 我们.', 'Lin looks a little sad: they meet, and she does not? WE is 我们.'), V('Con vịt nghiêng đầu: hẹn vào hôm qua thì tới kiểu gì? NGÀY MAI là 明天.', 'The duck tilts its head: how does one get to yesterday? TOMORROW is 明天.'), V('Bát Giới xanh mặt, vội giấu đôi giày. GẶP NHAU là 见面!', 'Pigsy turns pale, and hides his shoes. To MEET is 见面!')], got, ['我们', '明天', '见面']) },
];

const THREE: Record<string, Step> = {
  l3s49c_intro: quay(halves(tell({
    who: 'villager', name: () => FERRYMAN, line: () => 'l3s49_wait', next: 'l3s49c_teach1', watch: ROOM,
    enter: () => { fresh(); show('fytied', -2, -3.9, .78); ferryman(.6, -2.6, { r: -.1, mood: 'wave' }); lin(2.3, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V('Đò sắp rời bến mà ghế của An còn trống! Bác lái đò khoanh tay: “Tôi đợi. Mà đợi tới bao giờ?” Phải nói được từ lúc nào, và đến lúc nào, thì bác mới giữ đò!', 'The ferry is about to leave, and An’s seat is empty! The ferryman folds his arms: “I can wait. But until when?” He will hold the ferry once we can say from when, and until when!'),
  }))),
  l3s49c_teach1: quay(teach({
    who: 'sandy', next: 'l3s49c_signs1',
    list: [
      { ch: '直', word: '一直', say: V('一 một + 直 thẳng: một mạch không đứt quãng, SUỐT!', '一 one + 直 straight: in one line without a break, ALL ALONG!'), does: alone('fywait') },
      { ch: '到', word: '直到', say: V('直 thẳng + 到 tới nơi: MÃI ĐẾN lúc ấy!', '直 straight + 到 to arrive: all the way UNTIL then!'), does: alone('fynight') },
      { ch: '久', word: '久', say: V('Một người đi, có nét kéo lại phía sau: LÂU!', 'Somebody who walks, and a stroke that holds them back: a LONG time!'), does: alone('fyhowlong') },
    ],
    after: V('一直 là suốt, 直到 là mãi đến, 久 là lâu.', '一直 is all along, 直到 until, 久 long.'),
  })),
  l3s49c_signs1: quay(impostor({
    who: 'sandy', words: ['一直', '直到', '久'], next: 'l3s49c_hear1',
    say: V('Bát Giới viết bảng cho những người đang đợi. Bảng nào sai?', 'Pigsy has written signs for those who wait. Which one is wrong?'),
    after: V('Bảng nào cũng đúng! Giờ nghe họ nói.', 'Every sign is right! Now listen to them.'),
    rounds: [
      { said: V('Đúng! Trăng lên rồi mới về: 直到晚上, không phải 直到中午. Thêm lượt nữa.', 'Right! The moon is up: 直到晚上, and not 直到中午. Once more.'), stands: [
        { hz: '一直等', under: thing('fywait', .85), no: V('Ngồi dưới đồng hồ, lá rụng đầy chân: 一直等 đúng rồi.', 'Under a clock, with leaves all round: 一直等 is right.'), words: ['一直'] },
        { hz: '多久', under: thing('fyhowlong', .85), no: V('Đồng hồ cát và dấu hỏi: 多久 đúng rồi.', 'An hourglass and a question mark: 多久 is right.'), words: ['久'] },
        { hz: '直到中午', under: thing('fynight', .85), lies: true, truth: '直到晚上', words: ['直到'] },
      ] },
      { said: V('Đúng! Ngồi yên dưới đồng hồ là 一直等, đâu có 一直走! Lượt cuối.', 'Right! Somebody who sits under a clock is 一直等, and not 一直走! Last one.'), stands: [
        { hz: '直到晚上', under: thing('fynight', .85), no: V('Trăng lên rồi mới về: 直到晚上 đúng rồi.', 'The moon is up: 直到晚上 is right.'), words: ['直到'] },
        { hz: '一直走', under: thing('fywait', .85), lies: true, truth: '一直等', words: ['一直'] },
        { hz: '等了多久', under: thing('fyhowlong', .85), no: V('Đồng hồ cát và dấu hỏi: 等了多久 đúng rồi.', 'An hourglass and a question mark: 等了多久 is right.'), words: ['久'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '不久', under: thing('fywait', .85), lies: true, truth: '很久', words: ['久'] },
        { hz: '直到晚上', under: thing('fynight', .85), no: V('Trăng lên rồi mới về: 直到晚上 đúng rồi.', 'The moon is up: 直到晚上 is right.'), words: ['直到'] },
        { hz: '多久了', under: thing('fyhowlong', .85), no: V('Đồng hồ cát và dấu hỏi: 多久了 đúng rồi.', 'An hourglass and a question mark: 多久了 is right.'), words: ['久'] },
      ] },
    ],
  })),
  l3s49c_hear1: quay(hearFour({
    row: LONG, calls: LONG_CALLS, next: 'l3s49c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find it'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người đợi, người về muộn, người hỏi giờ. Nghe rồi tới đúng hình!', 'Some wait, some come home late, some ask the time. Listen, and go to the right picture!'),
    after: V('Đúng cả ba! Bác lái đò đưa cho bạn cuốn sổ ghi giờ.', 'All three! The ferryman hands you his timetable.'),
  })),
  l3s49c_ink1: quay(mend({
    who: 'tripitaka', words: ['一直', '直到', '久'], trace: true, hide: true, next: 'l3s49c_teach2',
    holes: [
      { hz: '我一直在等你', at: 2, caption: V('mình vẫn luôn đợi bạn', 'I have been waiting for you all along'), line: '一直' },
      { hz: '直到晚上', at: 1, caption: V('mãi đến tối', 'until the evening'), line: '直到' },
      { hz: '你等了多久', at: 4, caption: V('bạn đợi bao lâu rồi', 'how long did you wait'), line: '久' },
    ],
    say: i => [V('Gió thổi bay mấy chữ trong sổ! “Mình vẫn luôn đợi bạn”: 直.', 'The wind has carried off some words! “I have been waiting for you all along”: 直.'), V('“Mãi đến tối”: 到.', '“Until the evening”: 到.'), V('“Bạn đợi bao lâu rồi”: 久.', '“How long did you wait”: 久.')][i],
    after: V('Sổ giờ lại đủ chữ. Trên bến có hai người bạn già vừa nhận ra nhau!', 'The timetable is whole again. And on the dock two old friends have just seen each other!'),
  })),
  l3s49c_teach2: quay(teach({
    who: 'tripitaka', next: 'l3s49c_read',
    list: [
      { ch: '久', word: '好久', say: V('好 ở đây là “rất” + 久 lâu: LÂU LẮM RỒI!', '好 means “quite” here + 久 long: a LONG TIME!'), does: alone('fylongtime') },
      { ch: '面', word: '见面', say: V('见 thấy + 面 mặt: thấy mặt nhau, GẶP MẶT!', '见 to see + 面 a face: face to face, to MEET!'), does: alone('fytomorrow') },
      { ch: '遇', word: '遇见', only: [0, 1, 2, 3, 4, 5, 6, 7, 8], say: V('Đang đi 辶 thì gặp, 禺 cho âm: TÌNH CỜ GẶP!', 'On the way, 辶, with 禺 (yú) for the sound: to RUN INTO somebody!'), does: alone('fymet') },
    ],
    after: V('好久 là rất lâu, 见面 là gặp mặt, có hẹn; 遇见 là tình cờ gặp.', '好久 is a long time, 见面 to meet, as agreed, and 遇见 to meet by chance.'),
  })),
  l3s49c_read: quay(readTo({
    who: 'sandy', name: V('Bưu thiếp treo trên bến', 'A postcard on the dock'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Hình này', 'This one'), words: ['好久', '见面', '遇见'], row: MEET, next: 'l3s49c_hear2',
    say: V('Khách để lại bưu thiếp cho nhau. Mỗi tấm nói về cảnh nào?', 'Passengers leave postcards for each other here. Which picture does each one speak of?'),
    after: V('Đọc hết rồi! Ở quán trà cạnh bến lại có tiếng cười.', 'You read them all! And there is laughter from the tea house.'),
    notices: [
      { line: 'l3s49_tomorrow', words: ['见面'], need: 'tomorrow', meant: MEET_SAID.tomorrow, said: V('Đúng cuộc hẹn ngày mai! Tấm tiếp theo.', 'The date for tomorrow! Next card.') },
      { line: 'l3s49_met', words: ['遇见'], need: 'met', meant: MEET_SAID.met, said: V('Đúng hai người tình cờ gặp nhau! Còn một tấm.', 'The two who met by chance! One left.') },
      { line: 'l3s49_longtime', words: ['好久'], need: 'longtime', meant: MEET_SAID.longtime, said: V('', '') },
    ],
  })),
  l3s49c_hear2: quay(hearFour({
    row: MEET, calls: MEET_CALLS, next: 'l3s49c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find it'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người thì hẹn nhau, người thì tình cờ gặp. Nghe rồi tới đúng cảnh!', 'Some have a date, and some meet by chance. Listen, and go to the right one!'),
    after: V('Đúng cả ba! Điện thoại của bạn rung lên: là An!', 'All three! And your phone rings: it is An!'),
  })),
  l3s49c_say: quay(counted(() => { turnC = 0; }, errands(beside(D.ask), {
    who: 'wukong', words: ['我', '一直', '等', '你', '久', '我们', '明天', '见面'], whole: true, next: 'l3s49c_ink2',
    after: V('Ai cũng gật đầu. Hẹn thế là chắc rồi!', 'Everybody nods. That is a promise!'), rounds: WAIT_ASKS,
  }))),
  l3s49c_ink2: quay(mend({
    who: 'tripitaka', words: ['好久', '见面', '遇见'], hide: true, next: 'l3s49c_wait',
    get only() { return { 遇: [0, 1, 2, 3, 4, 5, 6, 7, 8] }; },
    holes: [
      { hz: '明天见面', at: 3, caption: V('ngày mai gặp nhau', 'meet tomorrow'), line: '见面' },
      { hz: '好久不见', at: 1, caption: V('lâu rồi không gặp', 'long time no see'), line: '好久' },
      { hz: '我遇见她了', at: 1, caption: V('mình tình cờ gặp cô ấy', 'I ran into her'), line: '遇见' },
    ],
    say: i => [V('Viết bưu thiếp để lại trên bến, từ trí nhớ! “Ngày mai gặp nhau”: 面.', 'Leave postcards of your own, from memory! “Meet tomorrow”: 面.'), V('“Lâu rồi không gặp”: 久.', '“Long time no see”: 久.'), V('“Mình tình cờ gặp cô ấy”: 遇.', '“I ran into her”: 遇.')][i],
    after: V('Ba tấm bưu thiếp đung đưa trong gió. Giờ giữ con đò lại đã!', 'Three postcards swing in the wind. Now to hold that ferry!'),
  })),
  l3s49c_wait: quay(waitStep()),
  l3s49c_pig: quay(readable(lies({
    words: ['一直', '直到', '好久', '遇见'], next: 'l3s49c_film',
    say: V('Lượt hai: Bát Giới kể lại chuyến đò! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy tells the story of the ferry! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới kể xong thì cả đò đều nhớ mỗi con vịt.', 'When Pigsy has finished, all that anybody remembers is the duck.'),
    rounds: [
      { line: lineOf('l3s49_met'), honest: true, words: ['遇见'], no: V('Hai người suýt đâm vào nhau: 遇见 là đúng!', 'Two people nearly bump into each other: 遇见 is true!'), scene: () => show('fymet', 1.4, .1) },
      { line: lineOf('l3s49_wait'), honest: false, words: ['一直'], no: V('Người này vẫy tay đi mất rồi, đâu có 一直在等!', 'This one waves and sails away: that is not 一直在等!'), scene: () => show('fygone', 1.4, .1) },
      { line: lineOf('l3s49_night'), honest: false, words: ['直到'], no: V('Mặt trời vừa mọc, chưa tới 晚上 đâu!', 'The sun has just come up: it is not 晚上 at all!'), scene: () => show('fyjog', 1.4, .1) },
      { line: lineOf('l3s49_longtime'), honest: true, words: ['好久'], no: V('Hai người bạn già nắm tay nhau: 好久不见 là đúng!', 'Two old friends, hand in hand: 好久不见 is true!'), scene: () => show('fylongtime', 1.4, .1) },
    ],
  }))),
  l3s49c_film: quay(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s49_walk', next: 'l3s49c_end', watch: ROOM,
    enter: () => { show('fyticket', -2.6, -3.7, 1); ferryman(-.2, -2.7, { r: .1, mood: 'cheer' }); lin(1.8, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); sfx.good(); },
    text: () => V('Cô Lâm cầm lấy tấm vé: “Các bạn đã mời người chụp ảnh. Nhưng có ai đếm người cầm tấm thiệp mời chưa?” Rồi cô đeo máy ảnh lên vai, và bước xuống đò cùng bạn.', 'Lin takes the ticket. “You invited the photographer. But did anyone count the one holding the invitation?” Then she puts her camera round her neck, and steps on board with you.'),
  })), .8),
  l3s49c_end: quay({
    who: 'wukong', read: true, apart: true, next: 'l3s50a_intro', watch: () => ROOM, card: () => wonCard(FERRY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s49a_intro') }],
    enter: () => { show('fyfull', -1.9, -3.9, .8); ferryman(.6, -2.6, { r: -.2, mood: 'cheer' }); lin(2.3, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); tomorrow(...FERRY_C); sfx.win(); later(.6, () => say(lineOf('l3s49_walk'))); },
    say: V('Cô Lâm đi cùng rồi! Cô bảo mang tấm thiệp mời về lớp học cũ, và đếm lại thật kỹ. Còn thiếu ai được nhỉ? Mai mình đi xem nhé!', 'Lin is with us! She wants the invitation taken to the old classroom, and everybody counted once more, with care. Who can still be missing? To be continued!'),
  }, .8),
};

for (const [steps, from] of [[ONE, 'l3s49a_intro'], [TWO, 'l3s49b_intro'], [THREE, 'l3s49c_intro']] as const) onMeadow(steps, from, V('Bến sông yên tĩnh', 'The quiet bank'));
