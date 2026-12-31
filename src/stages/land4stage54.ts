// The Print That Walks (design/stage-54-plan.md): Stage 54, the first of Land 4 (HSK 4).
// Chapter 54A follows wet footprints round the well, and lifts the sheet when the voice says so. Chapter 54B asks whose they are: a tiger's, a bear's, or somebody's in boots.
// Chapter 54C answers a signal out of the well, and hears the youngest mail carrier of a village that is on no map.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { itsName } from './name';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** 啊 as a cry of surprise, ā: another entry than the 啊 of HSK 2, which ends a sentence. */
export const OH = '啊:hsk4_0001';
/** The new words of the three chapters (20 HSK 4 entries). */
export const PRINT_A = [OH, '步', '片', '土', '底下', '底', '出现'];
export const PRINT_B = ['查看', '查找', '猜', '到底', '老虎', '熊', '忽然'];
export const PRINT_C = ['发出', '响', '信号', '消息', '联系', '地址'];

const AN = V('An', 'An'), SOMEBODY = V('Giọng dưới giếng', 'A voice in the well');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .3): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: An is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) an(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn()], 1.2, 0, .9); poof(right);
};
/** The plain sheet stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'wkqpaper', 'Đây là tờ giấy trắng. Không ai nhắc tới nó.', 'This is a blank sheet. Nobody spoke of it.', .9);

// ---- Chapter 54A: Under the paper --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  slice: one(0, 'wkslice', 'Đĩa có hai lát bánh mì: 两片面包.', 'A plate with two slices of bread: 两片面包.', .9),
  ah: one(1, 'wkah', 'Cửa mở, bạn mình tới, nhảy cẫng lên: 啊！', 'The door opens, a friend is there, and somebody jumps for joy: 啊！', .9),
  soil: one(2, 'wksoil', 'Bông hoa héo trong chậu nứt nẻ: 土太干了.', 'A flower droops in a pot of cracked earth: 土太干了.', .9),
  step: one(3, 'wkstep', 'Dấu chân 1, dấu chân 2, rồi tới người: 两步.', 'Footprint 1, footprint 2, and there he stands: 两步.', .9),
};
const LINE_A = {
  ah: V('Câu này là 啊，你终于来了: ÔI, cuối cùng bạn cũng tới.', 'It says 啊，你终于来了: OH, you are here at last.'), step: V('Câu này là 他往前走了两步: anh ấy bước lên hai BƯỚC.', 'It says 他往前走了两步: he took two STEPS forward.'),
  slice: V('Câu này là 我吃了两片面包: mình ăn hai LÁT bánh mì.', 'It says 我吃了两片面包: I ate two SLICES of bread.'), soil: V('Câu này là 花盆里的土太干了: ĐẤT trong chậu hoa khô quá.', 'It says 花盆里的土太干了: the SOIL in the flowerpot is too dry.'),
};
const CALLS_A: Call[] = [
  { need: 'soil', words: ['土'], short: 'rv_s54_soil', full: 'rv_s54_soil_not', meant: LINE_A.soil },
  { need: 'ah', words: [OH], short: 'rv_s54_ah', full: 'rv_s54_ah_not', meant: LINE_A.ah },
  { need: 'slice', words: ['片'], short: 'rv_s54_slice', full: 'rv_s54_slice_not', meant: LINE_A.slice },
  { need: 'step', words: ['步'], short: 'rv_s54_step', full: 'rv_s54_step_not', meant: LINE_A.step },
];
const LOW: Row = {
  bottom: one(0, 'wkbottom', 'Mũi tên xuyên qua nước, chỉ vào mấy hòn đá: 水底.', 'An arrow through the water, down to the stones: 水底.', .9),
  spare: spare(1),
  appear: one(2, 'wkappear', 'Trời đang quang, mây bỗng hiện ra từng đám: 出现.', 'A clear sky, and one cloud after another pops up: 出现.', .9),
  under: one(3, 'wkunder', 'Mũi tên chỉ vào con mèo ngủ dưới gầm bàn: 桌子底下.', 'An arrow at the cat asleep under the table: 桌子底下.', .9),
};
const LOW_CALLS: Call[] = [
  { need: 'under', words: ['底下'], short: 'rv_s54_under', full: 'rv_s54_under_not', meant: V('在桌子底下睡觉: ngủ BÊN DƯỚI cái bàn.', '在桌子底下睡觉: it sleeps UNDER the table.') },
  { need: 'appear', words: ['出现'], short: 'rv_s54_appear', full: 'rv_s54_appear_not', meant: V('天上突然出现了很多云: trên trời bỗng XUẤT HIỆN rất nhiều mây.', '天上突然出现了很多云: many clouds suddenly APPEARED in the sky.') },
  { need: 'bottom', words: ['底'], short: 'rv_s54_bottom', full: 'rv_s54_bottom_not', meant: V('可以看到水底的石头: nhìn thấy đá dưới ĐÁY nước.', '可以看到水底的石头: you can see the stones at the BOTTOM of the water.') },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? it : an)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['wkwalk', 'wkstep', 'wkqpaper'] as const)[turnA] ?? 'wkqpaper', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['wkah', 'wkstep', 'wklpaper'], ['wknose', 'wknose', 'wknose']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['啊', '不'], ['什么', '谁'], ['来了', '走了']], want: ['啊', '谁', '来了'], about: [OH, '谁', '来'], line: lineOf('rv_s54_ask_ah'), does: actA,
    say: V('Dấu chân thứ hai vừa hiện trên tờ giấy! An giật mình. Kêu lên giúp An: ÔI, AI TỚI VẬY?', 'A second print has just come up on the sheet, and An jumps! Cry out for An: OH, WHO HAS COME?'), said: V('Dưới giếng có tiếng đếm khẽ: “Một... hai...”', 'From down in the well somebody counts, very softly: “One... two...”'),
    gag: got => told(got.join(''), `${{ 啊: 'Ôi', 不: 'Không' }[got[0]]}, ${{ 谁: 'ai', 什么: 'cái gì' }[got[1]]} ${{ 来了: 'tới', 走了: 'đi rồi' }[got[2]]}?`, `${{ 啊: 'Oh', 不: 'No' }[got[0]]}, ${{ 谁: 'who', 什么: 'what' }[got[1]]} has ${{ 来了: 'come', 走了: 'gone' }[got[2]]}?`, [
      V('Bát Giới cãi lại ngay: “Có!” Kêu lên vì bất ngờ là 啊!', '“Yes!” says Pigsy at once. A cry of surprise is 啊!'), V('Bát Giới tưởng là một cái bánh, thò mũi vào ngửi. Hỏi AI thì dùng 谁.', 'Pigsy hopes it is a bun, and pokes his nose in. To ask WHO, use 谁.'), V('Bát Giới vẫy tay tạm biệt, bùn bắn đầy mũi. TỚI là 来了.', 'Pigsy waves goodbye, and gets mud on his nose. HAS COME is 来了.')], got, ['啊', '谁', '来了']) },
  { slots: [['往前', '往后'], ['坐', '走'], ['两片', '两步']], want: ['往前', '走', '两步'], about: ['前', '走', '步'], line: lineOf('rv_s54_ask_step'), does: actA,
    say: V(`Dấu chân đi vòng quanh giếng. Bảo ${itsName()} đi theo: BƯỚC VỀ PHÍA TRƯỚC HAI BƯỚC!`, `The prints lead round the well. Tell ${itsName()} to follow: TAKE TWO STEPS FORWARD!`), said: V('Nó bước đúng hai bước, ngay trước tờ giấy thứ hai.', 'Two steps exactly, and there lies another sheet.'),
    gag: got => told(got.join(''), `${{ 走: 'Đi', 坐: 'Ngồi' }[got[1]]} về phía ${{ 往前: 'trước', 往后: 'sau' }[got[0]]} ${{ 两步: 'hai bước', 两片: 'hai lát' }[got[2]]}.`, `${{ 走: 'Go', 坐: 'Sit' }[got[1]]} ${{ 往前: 'forward', 往后: 'back' }[got[0]]} two ${{ 两步: 'steps', 两片: 'slices' }[got[2]]}.`, [
      V('Bát Giới lùi lại, ngã vào vũng bùn. PHÍA TRƯỚC là 前.', 'Pigsy backs into a puddle. FORWARD is 前.'), V('Bát Giới ngồi phịch xuống, bùn văng tung tóe. ĐI là 走.', 'Pigsy sits down, and the mud flies. To GO is 走.'), V('Bát Giới chìa tay xin hai lát bánh. BƯỚC chân là 步.', 'Pigsy holds out his hand for two slices. A STEP is 步.')], got, ['往前', '走', '两步']) },
  { slots: [['吃吃', '看看'], ['纸', '土'], ['上', '底下']], want: ['看看', '纸', '底下'], about: ['看', '纸', '底下'], line: lineOf('rv_s54_ask_under'), does: actA,
    say: V('Mép giấy khẽ động đậy. Bảo An: HÃY XEM BÊN DƯỚI TỜ GIẤY!', 'The edge of the sheet stirs. Tell An: HAVE A LOOK UNDER THE PAPER!'),
    gag: got => told(got.join(''), `${{ 看看: 'Hãy xem', 吃吃: 'Hãy ăn thử' }[got[0]]} ${{ 底下: 'bên dưới', 上: 'bên trên' }[got[2]]} ${{ 纸: 'tờ giấy', 土: 'đất' }[got[1]]}.`, `${{ 看看: 'Have a look', 吃吃: 'Have a bite' }[got[0]]} ${{ 底下: 'under', 上: 'on' }[got[2]]} the ${{ 纸: 'paper', 土: 'soil' }[got[1]]}.`, [
      V('Bát Giới gặm mép giấy, bùn dính đầy mũi. XEM là 看.', 'Pigsy nibbles at the edge, and mud sticks to his nose. To LOOK is 看.'), V('Bát Giới dúi mũi xuống đất ẩm. TỜ GIẤY là 纸.', 'Pigsy pushes his nose into the damp earth. PAPER is 纸.'), V('Bên trên thì trắng trơn. BÊN DƯỚI là 底下.', 'On top it is quite blank. UNDER is 底下.')], got, ['看看', '纸', '底下']) },
];

type Ground = 'soil' | 'leaf' | 'pond' | 'paper';
const GROUNDS: Spot<Ground>[] = [
  { k: 'leaf', x: -4.2, open: 'wkqleaf', full: 'wklleaf', is: V('Đây là một chiếc lá to.', 'This is a big leaf.') }, { k: 'paper', x: -1.4, open: 'wkqpaper', full: 'wklpaper', is: V('Đây là tờ giấy.', 'This is the sheet of paper.') },
  { k: 'pond', x: 1.4, open: 'wkqpond', full: 'wklpond', is: V('Đây là vũng nước.', 'This is the pool of water.') }, { k: 'soil', x: 4.2, open: 'wkqsoil', full: 'wklsoil', is: V('Đây là luống đất ẩm.', 'This is the bed of damp soil.') },
];
const STEPS: Told<Ground>[] = [
  { need: 'soil', key: 'rv_s54_print_soil', words: ['步', '土'], meant: V('Giọng ấy nói 第一步在土里: BƯỚC thứ nhất ở trong ĐẤT.', 'The voice said 第一步在土里: the first STEP is in the SOIL.'), said: V('Dấu chân số 1, in rõ trong đất! Đừng vội nhấc tờ giấy. Nghe tiếp.', 'Print number 1, clear in the soil! Don’t lift the sheet yet. Listen on.') },
  { need: 'leaf', key: 'rv_s54_print_leaf', words: ['步', '片'], meant: V('Giọng ấy nói 第二步在那片叶子上: BƯỚC thứ hai ở trên CHIẾC lá kia.', 'The voice said 第二步在那片叶子上: the second STEP is on THAT leaf.'), said: V('Số 2, trên chiếc lá! Tờ giấy lại động đậy, nhưng chưa tới lúc.', 'Number 2, on the leaf! The sheet stirs again, but not yet.') },
  { need: 'pond', key: 'rv_s54_print_pond', words: ['步', '底'], meant: V('Giọng ấy nói 第三步在水底: BƯỚC thứ ba ở dưới ĐÁY nước.', 'The voice said 第三步在水底: the third STEP is at the BOTTOM of the water.'), said: V('Số 3, dưới đáy nước! Giờ thì nín thở, nghe thật kỹ.', 'Number 3, at the bottom of the pool! Now hold your breath, and listen.') },
  { need: 'paper', key: 'rv_s54_print_paper', words: ['底下'], meant: V('Giọng ấy nói 在纸底下: ở BÊN DƯỚI tờ giấy.', 'The voice said 在纸底下: UNDER the paper.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s54a_intro: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s54_step', next: 'rv_s54a_teach1', watch: ROOM,
    enter: () => { fresh(); show('gwpair', -3, -4.3, .85); an(-.7, -2.6, { r: .3, mood: 'wave' }); show('wkwalk', 1.6, -3.3, .8); it(3.4, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Hai tấm ảnh vẫn treo bên giếng. Tờ giấy mới nằm giữa sân, với một dấu chân ướt ở mép. Bỗng nó bước thêm một bước, ngang qua trang giấy! Và từ dưới giếng, có ai đó đang đếm: “Một... hai...”', 'The two photographs still hang beside the well. The fresh sheet lies in the yard, with one wet footprint at its edge. Then it takes a second step, right across the page! And from under the well somebody counts: “One... two...”'),
  }))),
  rv_s54a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s54a_read',
    list: [
      { ch: '啊', word: OH, only: PARTS.啊, say: V('口 cái miệng há ra. Viết 阿: 啊! Đứng đầu câu, đọc ngang giọng, ā: ÔI, giật mình!', '口, a mouth, is open. Write 阿: 啊! At the start of a sentence it is said ā, in the level tone: OH, what a surprise!'), does: alone('wkah') },
      { ch: '步', word: '步', say: V('止 là bàn chân. Thêm nét của bàn chân kia ở dưới: chân nọ chân kia, 步, một BƯỚC!', '止 is a foot. Add the other foot below: one and then the other, 步, a STEP!'), does: alone('wkstep') },
      { ch: '片', word: '片', say: V('Nửa thân cây xẻ dọc, mỏng và dẹt: 片. Bánh mì, lá cây, tờ giấy: một LÁT, một MIẾNG!', 'Half of a tree, sawn thin and flat: 片. Bread, a leaf, paper: a SLICE, a PIECE!'), does: alone('wkslice') },
      { ch: '土', word: '土', say: V('Mầm cây 十 nhú lên trên mặt đất 一: 土, ĐẤT!', 'A shoot, 十, comes up out of the ground, 一: 土, SOIL!'), does: alone('wksoil') },
    ],
    after: V('两步 là hai bước chân, 两片 là hai lát mỏng. Khác nhau đấy!', '两步 is two steps, and 两片 is two thin slices. Mind which!'),
  })),
  rv_s54a_read: yard(readTo({
    who: 'sandy', name: V('Mấy mẩu giấy ướt', 'Damp slips of paper'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: [OH, '步', '片', '土'], row: FOUR_A, next: 'rv_s54a_hear1',
    say: V('Giếng thổi lên mấy mẩu giấy ướt. Đọc từng mẩu: nó thuộc về hình nào?', 'The well blows up some damp slips of paper. Read each one: which picture does it belong to?'),
    after: V('Bốn mẩu giấy nằm đúng chỗ. Dưới giếng lại có tiếng nói!', 'Four slips, four places. And there is that voice in the well again!'),
    notices: [
      { line: 'rv_s54_step', words: ['步'], need: 'step', meant: LINE_A.step, said: V('Đúng hai bước chân! Mẩu tiếp theo.', 'Two steps, just so! Next slip.') },
      { line: 'rv_s54_slice', words: ['片'], need: 'slice', meant: LINE_A.slice, said: V('Đúng hai lát bánh! Bát Giới nuốt nước miếng. Mẩu tiếp theo.', 'Two slices! Pigsy’s mouth waters. Next slip.') },
      { line: 'rv_s54_ah', words: [OH], need: 'ah', meant: LINE_A.ah, said: V('Đúng bạn đang nhảy cẫng lên! Còn một mẩu.', 'The one who jumps for joy! One left.') },
      { line: 'rv_s54_soil', words: ['土'], need: 'soil', meant: LINE_A.soil, said: V('', '') },
    ],
  })),
  rv_s54a_hear1: yard(hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s54a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giọng nói ồm ồm vọng lên từ giếng. Nghe rồi tới đúng hình!', 'A muffled voice comes up from the well. Listen, and go to the right picture!'),
    after: V('Tiếng nghe nghèn nghẹt mà bạn hiểu hết!', 'So muffled, and you understood it all!'),
  })),
  rv_s54a_ink1: yard(mend({
    who: 'tripitaka', words: [OH, '步', '片', '土'], trace: true, hide: true, next: 'rv_s54a_teach2',
    get only() { return { 啊: PARTS.啊 }; },
    holes: [
      { hz: '啊你来了', at: 0, caption: V('ôi, bạn tới rồi', 'oh, you are here'), line: OH },
      { hz: '走了两步', at: 3, caption: V('đi hai bước', 'took two steps'), line: '步' },
      { hz: '两片面包', at: 1, caption: V('hai lát bánh mì', 'two slices of bread'), line: '片' },
      { hz: '土太干了', at: 0, caption: V('đất khô quá', 'the soil is too dry'), line: '土' },
    ],
    say: i => [V('Nước làm nhòe mất chữ! “ÔI, bạn tới rồi”: 啊.', 'The water has washed the words away! “OH, you are here”: 啊.'), V('“Đi hai BƯỚC”: chữ cuối, 步.', '“Took two STEPS”: the last character, 步.'), V('“Hai LÁT bánh mì”: chữ 片.', '“Two SLICES of bread”: the character 片.'), V('“ĐẤT khô quá”: chữ đầu, 土.', '“The SOIL is too dry”: the first character, 土.')][i],
    after: V('Chữ rõ lại rồi. Mà dấu chân thì dẫn xuống thấp hơn nữa!', 'The words are clear again. And the prints lead further down!'),
  })),
  rv_s54a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s54a_signs',
    list: [
      { ch: '底', word: '底', say: V('广 mái nhà, bên trong là 氐, chỗ thấp nhất: 底, cái ĐÁY!', '广, a roof, and under it 氐, the lowest place: 底, the BOTTOM!'), does: alone('wkbottom') },
      { ch: '下', word: '底下', say: V('底 đáy + 下 dưới. Viết 下: 底下, BÊN DƯỚI một vật. 桌子底下 là gầm bàn!', '底, bottom + 下, below. Write 下: 底下, UNDERNEATH something. 桌子底下 is under the table!'), does: alone('wkunder') },
      { ch: '现', word: '出现', only: PARTS.现, say: V('王 viên ngọc ở bên trái. Viết 见 thấy: ngọc lộ ra cho thấy, 现. 出 ra + 现: XUẤT HIỆN!', '王, a piece of jade, is on the left. Write 见, to see: the jade shows, 现. 出, out + 现: to APPEAR!'), does: alone('wkappear') },
    ],
    after: V('Nghe thấy 底下 thì mới nhấc giấy lên nhé!', 'Lift the paper only when you hear 底下!'),
  })),
  rv_s54a_signs: yard(impostor({
    who: 'sandy', words: ['底下', '底', '出现', '步', '土', '片'], next: 'rv_s54a_hear2',
    say: V('Gió thổi mấy tấm biển lộn xộn, một tấm sai chỗ. Tấm nào?', 'The wind has muddled the signs, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi! Lắng nghe xem dưới giếng nói gì nữa.', 'Every sign is right! Now hear what else the well has to say.'),
    rounds: [
      { said: V('Đúng! Con mèo nằm BÊN DƯỚI cái bàn: 底下. Thêm lượt nữa.', 'Right! The cat is UNDER the table: 底下. Once more.'), stands: [
        { hz: '水底', under: thing('wkbottom', .9), no: V('Mũi tên chỉ tới tận đáy nước: 水底 đúng rồi.', 'The arrow goes down to the bottom of the water: 水底 is right.'), words: ['底'] },
        { hz: '桌子上', under: thing('wkunder', .9), lies: true, truth: '桌子底下', words: ['底下'] },
        { hz: '两片', under: thing('wkslice', .9), no: V('Hai lát bánh mì mỏng: 两片 đúng rồi.', 'Two thin slices of bread: 两片 is right.'), words: ['片'] },
      ] },
      { said: V('Đúng! Mây bỗng hiện ra: 出现. Lượt cuối.', 'Right! The clouds come out of nowhere: 出现. Last one.'), stands: [
        { hz: '底下', under: thing('wkappear', .9), lies: true, truth: '出现', words: ['底下', '出现'] },
        { hz: '两步', under: thing('wkstep', .9), no: V('Dấu chân 1 và 2: 两步 đúng rồi.', 'Footprints 1 and 2: 两步 is right.'), words: ['步'] },
        { hz: '土', under: thing('wksoil', .9), no: V('Đất nứt nẻ trong chậu: 土 đúng rồi.', 'Cracked earth in the pot: 土 is right.'), words: ['土'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '出现', under: thing('wkappear', .9), no: V('Mây hiện ra từng đám: 出现 đúng rồi.', 'One cloud after another: 出现 is right.'), words: ['出现'] },
        { hz: '桌子底下', under: thing('wkunder', .9), no: V('Con mèo dưới gầm bàn: 桌子底下 đúng rồi.', 'The cat under the table: 桌子底下 is right.'), words: ['底下'] },
        { hz: '两片', under: thing('wkbottom', .9), lies: true, truth: '水底', words: ['片', '底'] },
      ] },
    ],
  })),
  rv_s54a_hear2: yard(hearFour({
    row: LOW, calls: LOW_CALLS, next: 'rv_s54a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giọng nói gần hơn một chút rồi. Nghe rồi tới đúng hình!', 'The voice is a little nearer now. Listen, and go to the right picture!'),
    after: V('Ở đáy, ở bên dưới, hay vừa hiện ra: bạn nghe rõ cả!', 'At the bottom, underneath, or out of nowhere: you heard it all!'),
  })),
  rv_s54a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: [OH, '谁', '来', '前', '走', '步', '看', '纸', '底下'], whole: true, next: 'rv_s54a_ink2',
    after: V('An nhấc mép giấy lên một chút xíu. Có gì đó lấp lánh!', 'An lifts the edge, only a little. Something glitters!'), rounds: ASKS_A,
  }))),
  rv_s54a_ink2: yard(mend({
    who: 'tripitaka', words: ['底下', '底', '出现'], hide: true, next: 'rv_s54a_lift',
    get only() { return { 现: PARTS.现 }; },
    holes: [
      { hz: '桌子底下', at: [2, 3], caption: V('dưới gầm bàn', 'under the table'), line: '底下' },
      { hz: '看到水底', at: 3, caption: V('nhìn thấy đáy nước', 'see the bottom of the water'), line: '底' },
      { hz: '出现了云', at: [0, 1], caption: V('mây xuất hiện', 'clouds appeared'), line: '出现' },
    ],
    say: i => [V('Ghi vào sổ, từ trí nhớ! “DƯỚI GẦM bàn”: 底, rồi 下.', 'Put it in the notebook, from memory! “UNDER the table”: 底, then 下.'), V('“Nhìn thấy ĐÁY nước”: chữ cuối, 底.', '“See the BOTTOM of the water”: the last character, 底.'), V('“Mây XUẤT HIỆN”: 出, rồi 现.', '“Clouds APPEARED”: 出, then 现.')][i],
    after: V('Ghi xong. Giờ thì lần theo từng dấu chân!', 'All written down. Now to follow the prints, one by one!'),
  })),
  rv_s54a_lift: yard(filling(GROUNDS, STEPS, {
    label: V('Nghe rồi tìm dấu chân', 'Listen and find the print'), words: ['步', '土', '片', '底', '底下'], next: 'rv_s54a_pig', button: V('Tìm ở đây', 'Look here'), slip: 'wknose',
    say: V('Giọng dưới giếng chỉ chỗ từng bước chân. Chỉ nhấc tờ giấy khi nghe thấy 底下!', 'The voice tells where each step fell. Lift the paper only when you hear 底下!'),
    oops: V('Vội quá! Một dấu chân bùn in thẳng lên mũi Bát Giới.', 'Too soon! A muddy print lands right on Pigsy’s nose.'),
    after: V('Bên dưới tờ giấy là dấu chân mới nhất, còn ướt nguyên!', 'Under the paper is the newest print of all, still wet!'),
  })),
  rv_s54a_pig: yard(readable(lies({
    words: ['步', '土', '底下', '出现'], next: 'rv_s54a_end',
    say: V('Lượt hai: hình đã đổi chỗ, và Bát Giới kể lại những gì hắn thấy. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy tells what he saw. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới lau mũi: “Vết bùn này là bằng chứng!”', 'Pigsy wipes his nose. “This mud is evidence!”'),
    rounds: [
      { line: lineOf('rv_s54_under'), honest: false, words: ['底下'], no: V('Đây là đá dưới đáy nước, làm gì có mèo ở 底下 cái bàn!', 'Those are stones in the water. There is no cat 底下 a table!'), scene: () => show('wkbottom', 1.4, .1, .9) },
      { line: lineOf('rv_s54_step'), honest: true, words: ['步'], no: V('Dấu 1, dấu 2, rồi tới người: 走了两步 là đúng!', 'Print 1, print 2, and there he is: 走了两步 is true!'), scene: () => show('wkstep', 1.4, .1, .95) },
      { line: lineOf('rv_s54_appear'), honest: true, words: ['出现'], no: V('Mây hiện ra từng đám: 出现了很多云 là đúng!', 'One cloud after another: 出现了很多云 is true!'), scene: () => show('wkappear', 1.4, .1, .95) },
      { line: lineOf('rv_s54_soil'), honest: false, words: ['土'], no: V('Đây là hai lát bánh mì, có chút 土 nào đâu!', 'Those are two slices of bread. There is no 土 at all!'), scene: () => show('wkslice', 1.4, .1, .95) },
    ],
  }))),
  rv_s54a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s54b_intro', watch: () => ROOM, card: () => wonCard(PRINT_A, g),
    enter: () => { show('wkthree', -2.9, -3.9, .9); an(-.5, -2.7, { r: .2, mood: 'cheer' }); it(1.5, -2.6, { r: -.2, mood: 'wave' }); place(4.9, .6); tomorrow(...PRINT_A); sfx.win(); },
    say: V('Ba dấu chân nằm cạnh nhau: trong đất, trên lá, dưới nước. Nhưng là chân của ai? Nghỉ ở đây hay đi tiếp?', 'Three prints, side by side: from the soil, the leaf and the water. But whose? Rest here, or go on?'),
  }),
};

// ---- Chapter 54B: Whose paw --------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  guess: one(0, 'wkguess', 'Cái hộp còn đóng kín, với hai dấu hỏi: 你猜.', 'A box that is still shut, and two question marks: 你猜.', .9),
  check: one(1, 'wkcheck', 'Kính lúp rà trên hộp thư: 查看邮件.', 'A magnifying glass goes over the inbox: 查看邮件.', .9),
  which: one(2, 'wkwhich', 'Chìa vé ra, chờ mãi, đi hay không đi: 到底想不想？', 'A ticket held out, a long wait, yes or no: 到底想不想？', .9),
  search: one(3, 'wksearch', 'Thanh tìm kiếm và cả trang kết quả: 在网上查找.', 'A search bar and a page of finds: 在网上查找.', .9),
};
const LINE_B = {
  check: V('Câu này là 请先查看你的邮件: hãy KIỂM TRA email trước.', 'It says 请先查看你的邮件: please CHECK your email first.'), search: V('Câu này là 在网上查找这些资料: TRA CỨU tài liệu trên mạng.', 'It says 在网上查找这些资料: LOOK UP these materials online.'),
  guess: V('Câu này là 你猜我今天买什么了: ĐOÁN xem hôm nay mình mua gì.', 'It says 你猜我今天买什么了: GUESS what I bought today.'), which: V('Câu này là 你到底想不想去看电影: RỐT CUỘC bạn có muốn đi xem phim không.', 'It says 你到底想不想去看电影: do you want to go to the cinema or not, AFTER ALL.'),
};
const CALLS_B: Call[] = [
  { need: 'which', words: ['到底'], short: 'rv_s54_which', full: 'rv_s54_which_not', meant: LINE_B.which },
  { need: 'check', words: ['查看'], short: 'rv_s54_check', full: 'rv_s54_check_not', meant: LINE_B.check },
  { need: 'search', words: ['查找'], short: 'rv_s54_search', full: 'rv_s54_search_not', meant: LINE_B.search },
  { need: 'guess', words: ['猜'], short: 'rv_s54_guess', full: 'rv_s54_guess_not', meant: LINE_B.guess },
];
const WILD: Row = {
  bear: one(0, 'wkbear', 'Lông đen, tai tròn, mõm nâu: 熊.', 'Black fur, round ears and a brown snout: 熊.', .9),
  sudden: one(1, 'wksudden', 'Trời đang nắng thì tối sầm, mưa rơi: 忽然黑了.', 'Sunshine, and then all at once it is dark and wet: 忽然黑了.', .9),
  spare: spare(2),
  tiger: one(3, 'wktiger', 'Lông cam vằn đen, trên trán có chữ 王: 老虎.', 'Orange with black stripes, and 王 on its forehead: 老虎.', .9),
};
const WILD_CALLS: Call[] = [
  { need: 'tiger', words: ['老虎'], short: 'rv_s54_tiger', full: 'rv_s54_tiger_not', meant: V('有两只大老虎: có hai con HỔ lớn.', '有两只大老虎: there are two big TIGERS.') },
  { need: 'sudden', words: ['忽然'], short: 'rv_s54_sudden', full: 'rv_s54_sudden_not', meant: V('天忽然黑了: trời BỖNG NHIÊN tối sầm.', '天忽然黑了: the sky has SUDDENLY gone dark.') },
  { need: 'bear', words: ['熊'], short: 'rv_s54_bear', full: 'rv_s54_bear_not', meant: V('看见了两只大黑熊: nhìn thấy hai con GẤU đen lớn.', '看见了两只大黑熊: saw two big black BEARS.') },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? it : an)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['wksole', 'wkheel', 'wkecho'] as const)[turnB] ?? 'wkecho', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['wksole', 'wkguess', 'wkwhich'], ['wknose', 'wktiger', 'wknose']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请', '别'], ['查看', '买'], ['这只熊', '这只鞋']], want: ['请', '查看', '这只鞋'], about: ['请', '查看', '鞋'], line: lineOf('rv_s54_ask_check'), does: actB,
    say: V('An nhặt được một chiếc giày ướt bên giếng. Nhờ mọi người: XIN HÃY KIỂM TRA CHIẾC GIÀY NÀY!', 'An has found a wet boot beside the well. Ask the others: PLEASE CHECK THIS SHOE!'), said: V('Giày nhỏ xíu, không phải của người lớn. Vậy là của ai?', 'It is a tiny one, not a grown-up’s. So whose is it?'),
    gag: got => told(got.join(''), `${{ 请: 'Xin hãy', 别: 'Đừng' }[got[0]]} ${{ 查看: 'kiểm tra', 买: 'mua' }[got[1]]} ${{ 这只鞋: 'chiếc giày này', 这只熊: 'con gấu này' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 查看: 'check', 买: 'buy' }[got[1]]} this ${{ 这只鞋: 'shoe', 这只熊: 'bear' }[got[2]]}.`, [
      V('Bát Giới nhắm tịt mắt, vấp vào vũng bùn. XIN HÃY là 请!', 'Pigsy shuts his eyes, and falls into the mud. PLEASE is 请!'), V('Bát Giới móc túi tìm tiền, chỉ thấy bùn. KIỂM TRA là 查看.', 'Pigsy looks for his purse, and finds only mud. To CHECK is 查看.'), V('Bát Giới chạy đi tìm gấu, vấp ngã sấp mặt. Chiếc GIÀY là 鞋.', 'Pigsy runs off to find a bear, and falls flat on his face. A SHOE is 鞋.')], got, ['请', '查看', '这只鞋']) },
  { slots: [['你', '我'], ['到', '猜'], ['是谁', '是我']], want: ['你', '猜', '是谁'], about: ['你', '猜', '谁'], line: lineOf('rv_s54_ask_guess'), does: actB,
    say: V(`${itsName()} nhìn dấu gót chân, ra vẻ bí mật. Nói giúp nó: BẠN ĐOÁN XEM LÀ AI!`, `${itsName()} looks at the heel mark, and makes a secret of it. Say it: GUESS WHO IT IS!`), said: V('Bát Giới đoán là hổ, rồi đoán là gấu. Cả hai đều lắc đầu!', 'Pigsy guesses the tiger, and then the bear. Both shake their heads!'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 我: 'Mình' }[got[0]]} ${{ 猜: 'đoán', 到: 'tới' }[got[1]]} ${{ 是谁: 'là ai', 是我: 'là mình' }[got[2]]}.`, `${{ 你: 'You', 我: 'I' }[got[0]]} ${{ 猜: 'guess', 到: 'arrive' }[got[1]]} ${{ 是谁: 'who it is', 是我: 'it is me' }[got[2]]}.`, [
      V('Tự hỏi rồi tự đoán à? Con hổ ngáp dài. BẠN là 你.', 'You ask, and guess yourself? The tiger yawns. YOU is 你.'), V('Con hổ ngơ ngác: tới đâu cơ? ĐOÁN là 猜.', 'The tiger looks puzzled: arrive where? To GUESS is 猜.'), V('Con hổ gật gù: vậy hết chuyện rồi! Hỏi LÀ AI thì dùng 是谁.', 'The tiger nods: that settles it, then! To ask WHO IT IS, use 是谁.')], got, ['你', '猜', '是谁']) },
  { slots: [['我', '你'], ['到底', '底下'], ['在哪儿', '在家']], want: ['你', '到底', '在哪儿'], about: ['你', '到底', '哪儿'], line: lineOf('rv_s54_ask_which'), does: actB,
    say: V('Giọng nói lúc gần lúc xa. Cúi xuống giếng mà hỏi: RỐT CUỘC BẠN Ở ĐÂU VẬY?', 'The voice comes and goes. Lean over the well, and ask: WHERE ON EARTH ARE YOU?'),
    gag: got => told(got.join(''), `${{ 到底: 'Rốt cuộc', 底下: 'Bên dưới' }[got[1]]} ${{ 你: 'bạn', 我: 'mình' }[got[0]]} ${{ 在哪儿: 'ở đâu', 在家: 'ở nhà' }[got[2]]}.`, `${{ 你: 'You', 我: 'I' }[got[0]]}, ${{ 到底: 'after all', 底下: 'underneath' }[got[1]]}, ${{ 在哪儿: 'where?', 在家: 'at home.' }[got[2]]}`, [
      V('Bát Giới chỉ xuống chân bạn: “Ở đây chứ đâu!” BẠN là 你.', 'Pigsy points at your feet. “Right here!” YOU is 你.'), V('Bát Giới chui xuống bùn mà tìm. RỐT CUỘC là 到底, còn 底下 là bên dưới.', 'Pigsy dives into the mud to look. ON EARTH is 到底, and 底下 is underneath.'), V('“Vậy thì về thôi!” Bát Giới trượt chân. Ở ĐÂU là 在哪儿.', '“Then let’s go home!” Pigsy slips. WHERE is 在哪儿.')], got, ['你', '到底', '在哪儿']) },
];

/** Whose track is it? The tiger steps on four toes, the bear on five with claws, and only somebody in boots has a heel. */
const TRACKS: Scene[] = [
  { strip: 'wkfour', start: '这是□的脚印。', want: '老虎', signs: ['熊', '老虎', '小猫'], line: 'rv_s54_track_tiger', words: ['老虎', '熊'], about: V('Giọng dưới giếng mách: hổ in BỐN ngón, không thấy vuốt. Gấu in NĂM ngón, có vuốt. Dấu này to bằng cái đĩa.', 'The voice gives a hint: a tiger leaves FOUR toes, and no claws. A bear leaves FIVE, with claws. This one is as big as a plate.'), said: V('Đúng: bốn ngón, không vuốt, là hổ. Nhưng dấu của mình đâu có giống!', 'Right: four toes and no claws is the tiger. But ours looked nothing like it!'),
    oops: { 熊: ['wkbear', V('Gấu đặt chân lên: thừa mất một ngón, lại còn vuốt nữa. Đếm lại đi: dấu này có mấy ngón?', 'The bear puts its foot on it: one toe too many, and claws as well. Count again: how many toes are there?')], 小猫: ['wkunder', V('Mèo thì cũng bốn ngón, nhưng chân nó bé tí. Dấu này to bằng cái đĩa!', 'A cat has four toes too, but its foot is tiny. This print is as big as a plate!')] } },
  { strip: 'wkfive', start: '这是□的脚印。', want: '熊', signs: ['老虎', '人', '熊'], line: 'rv_s54_track_bear', words: ['老虎', '熊'], about: V('Giờ là một dấu khác. Đếm ngón, rồi nhìn đầu ngón.', 'Now another track. Count the toes, and look at their tips.'), said: V('Đúng: năm ngón có vuốt, là gấu. Vẫn không phải dấu của mình!', 'Right: five toes with claws is the bear. And still not ours!'),
    oops: { 老虎: ['wktiger', V('Hổ rụt vuốt lại khi đi, và chỉ in bốn ngón. Dấu này có năm ngón, còn cào cả đất!', 'A tiger walks with its claws drawn in, and leaves four toes. This has five, and they scratch the ground!')], 人: ['wkstep', V('Người cũng năm ngón, nhưng làm gì có vuốt dài thế! Ai có năm ngón VÀ có vuốt?', 'People have five toes as well, but not claws like these! Who has five toes AND claws?')] } },
  { strip: 'wkheel', start: '这到底是谁的？是□的脚印。', want: '人', signs: ['熊', '人', '老虎'], line: 'rv_s54_track_human', words: ['到底', '猜'], about: V('Đây mới là dấu bên giếng. Đừng đếm ngón nữa, nhìn cái GÓT: vuông, tách riêng ra.', 'And this is the one by the well. Never mind the toes, and look at the HEEL: square, and apart from the rest.'), said: V('Đúng: có gót giày thì là NGƯỜI! Lật chiếc giày lên xem đế.', 'Right: a heel means a PERSON, in boots! Now turn the boot over.'),
    oops: { 熊: ['wkbear', V('Gấu có đi giày bao giờ! Không ngón, không vuốt, chỉ có một cái đế và một cái gót.', 'Bears don’t wear boots! No toes and no claws here, just a sole and a heel.')], 老虎: ['wktiger', V('Hổ có đi giày bao giờ! Không ngón nào cả, chỉ có một cái đế và một cái gót.', 'Tigers don’t wear boots! There are no toes at all, just a sole and a heel.')] } },
  { strip: 'wksole', start: '鞋底有□。', want: '一条鱼', signs: ['一只猫', '一片土', '一条鱼'], line: 'rv_s54_track_fish', words: ['查看'], about: V('鞋底 là ĐẾ giày. Người ta khắc gì ở đó?', '鞋底 is the SOLE of the shoe. What has been cut into it?'), said: V('', ''),
    oops: { 一只猫: ['wkunder', V('Mèo mà có đuôi chẻ đôi với một con mắt thế kia à? Nhìn kỹ lại!', 'A cat, with a forked tail and one round eye? Look again!')], 一片土: ['wknose', V('Bát Giới dí mũi vào ngửi: bùn thì có, nhưng dưới lớp bùn là một hình khắc!', 'Pigsy sniffs at it. There is mud, true, but under the mud there is a carving!')] } },
];

const TWO: Record<string, Step> = {
  rv_s54b_intro: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s54_ask_guess', next: 'rv_s54b_teach1', watch: ROOM,
    enter: () => { fresh(); show('wkthree', -3, -3.9, .85); an(-.8, -2.6, { r: .3, mood: 'wave' }); it(1.3, -2.5, { r: -.2 }); show('wkfour', 3.4, -4, .62); place(4.9, .7); },
    text: () => V(`Bát Giới thề đó là chân hổ. ${itsName()} thì nghĩ là chân gấu, và nép ra sau lưng An. An lấy sổ ra: “Khoan đoán đã. Có bằng chứng gì không?”`, `Pigsy swears it is a tiger’s foot. ${itsName()} thinks of a bear, and hides behind An. An takes out a notebook. “Before we guess,” says An, “what evidence is there?”`),
  }))),
  rv_s54b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s54b_read',
    list: [
      { ch: '查', word: '查看', only: PARTS.查, say: V('木 cái cây ở trên. Viết 旦 mặt trời mọc: 查, soi cho kỹ. 查 + 看 xem: KIỂM TRA!', '木, a tree, is on top. Write 旦, the sun coming up: 查, to look into. 查 + 看, to look: to CHECK!'), does: alone('wkcheck') },
      { ch: '找', word: '查找', only: PARTS.找, say: V('扌 bàn tay ở bên trái. Viết 戈: 找, tìm. 查 + 找: TRA CỨU, tìm cho ra!', '扌, a hand, is on the left. Write 戈: 找, to find. 查 + 找: to SEARCH, to look up!'), does: alone('wksearch') },
      { ch: '猜', word: '猜', only: PARTS.猜, say: V('犭 con thú ở bên trái. Viết 青 cho âm: con gì trong hộp? 猜, ĐOÁN!', '犭, an animal, is on the left. Write 青 for the sound: what beast is in the box? 猜, to GUESS!'), does: alone('wkguess') },
      { ch: '到', word: '到底', only: PARTS.到, say: V('至 tới nơi, ở bên trái. Viết 刂 con dao: 到, tới. 到 + 底 đáy: hỏi tới tận đáy, RỐT CUỘC!', '至, to arrive, is on the left. Write 刂, a knife: 到, to reach. 到 + 底, the bottom: ask to the very bottom, ON EARTH!'), does: alone('wkwhich') },
    ],
    after: V('查看 là xem cái đã có, 查找 là tìm cái chưa có!', '查看 looks at what is there, and 查找 looks for what is not!'),
  })),
  rv_s54b_read: yard(readTo({
    who: 'sandy', name: V('Sổ tay của An', 'An’s notebook'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['查看', '查找', '猜', '到底'], row: FOUR_B, next: 'rv_s54b_hear1',
    say: V('An ghi sẵn mấy cách tìm hiểu trong sổ. Đọc từng dòng: nó thuộc về hình nào?', 'An has ways of finding out, all in the notebook. Read each line: which picture does it belong to?'),
    after: V('Biết cách tìm rồi! Dưới giếng lại vọng lên mấy câu.', 'Now you know how to look! And here comes the well again.'),
    notices: [
      { line: 'rv_s54_guess', words: ['猜'], need: 'guess', meant: LINE_B.guess, said: V('Đúng cái hộp bí mật! Dòng tiếp theo.', 'The secret box! Next line.') },
      { line: 'rv_s54_check', words: ['查看'], need: 'check', meant: LINE_B.check, said: V('Đúng hộp thư dưới kính lúp! Dòng tiếp theo.', 'The inbox under the glass! Next line.') },
      { line: 'rv_s54_which', words: ['到底'], need: 'which', meant: LINE_B.which, said: V('Đúng bạn chờ câu trả lời mãi! Còn một dòng.', 'The one who has waited so long for an answer! One left.') },
      { line: 'rv_s54_search', words: ['查找'], need: 'search', meant: LINE_B.search, said: V('', '') },
    ],
  })),
  rv_s54b_hear1: yard(hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s54b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giọng dưới giếng có vẻ sốt ruột. Nghe rồi tới đúng hình!', 'The voice in the well sounds impatient. Listen, and go to the right picture!'),
    after: V('Xem, tìm, đoán, hỏi cho ra lẽ: bạn nghe hết rồi!', 'To check, to search, to guess, to ask outright: you heard it all!'),
  })),
  rv_s54b_ink1: yard(mend({
    who: 'tripitaka', words: ['查看', '查找', '猜', '到底'], trace: true, hide: true, next: 'rv_s54b_teach2',
    get only() { return { 查: PARTS.查, 找: PARTS.找, 猜: PARTS.猜, 到: PARTS.到 }; },
    holes: [
      { hz: '查看邮件', at: 0, caption: V('kiểm tra email', 'check the email'), line: '查看' },
      { hz: '在网上查找', at: 4, caption: V('tra cứu trên mạng', 'search online'), line: '查找' },
      { hz: '你猜', at: 1, caption: V('bạn đoán xem', 'guess'), line: '猜' },
      { hz: '到底想不想', at: 0, caption: V('rốt cuộc có muốn không', 'do you want to or not'), line: '到底' },
    ],
    say: i => [V('Nước nhỏ vào sổ của An! “KIỂM TRA email”: 查.', 'Water has dripped on An’s notebook! “CHECK the email”: 查.'), V('“TRA CỨU trên mạng”: chữ cuối, 找.', '“SEARCH online”: the last character, 找.'), V('“Bạn ĐOÁN xem”: chữ 猜.', '“GUESS”: the character 猜.'), V('“RỐT CUỘC có muốn không”: chữ đầu, 到.', '“Do you want to or not, AFTER ALL”: the first character, 到.')][i],
    after: V('Sổ lại đọc được rồi. Giờ tới hai kẻ tình nghi!', 'The notebook can be read again. And now for the two suspects!'),
  })),
  rv_s54b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s54b_signs',
    list: [
      { ch: '虎', word: '老虎', say: V('虍 bộ da vằn ở trên, 几 hai chân ở dưới: 虎. 老 + 虎: con HỔ. 老 ở đây không phải là già đâu!', '虍, a striped hide, on top, and 几, two legs, below: 虎. 老 + 虎: a TIGER. Here 老 does not mean old!'), does: alone('wktiger') },
      { ch: '熊', word: '熊', only: PARTS.熊, say: V('能 đã có ở trên. Viết 灬 bốn cái chân: 熊, con GẤU!', '能 is on top. Write 灬, its four feet: 熊, a BEAR!'), does: alone('wkbear') },
      { ch: '忽', word: '忽然', say: V('勿 ở trên, 心 trái tim ở dưới: tim giật thót, 忽. 忽 + 然: BỖNG NHIÊN!', '勿 on top, and 心, the heart, below: the heart gives a jump, 忽. 忽 + 然: SUDDENLY!'), does: alone('wksudden') },
    ],
    after: V('Hổ có vằn, gấu thì không. Nhưng dấu chân có vằn đâu mà nhìn!', 'A tiger has stripes and a bear has none. But who can see stripes in a footprint?'),
  })),
  rv_s54b_signs: yard(impostor({
    who: 'sandy', words: ['老虎', '熊', '忽然', '查找', '猜', '查看'], next: 'rv_s54b_hear2',
    say: V('Bát Giới treo biển vội quá, một tấm sai chỗ. Tấm nào?', 'Pigsy has hung the signs in a hurry, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi! Nghe xem giọng dưới giếng kể gì.', 'Every sign is right! Now hear what the voice in the well has to tell.'),
    rounds: [
      { said: V('Đúng! Có vằn thì là 老虎. Thêm lượt nữa.', 'Right! With stripes it is a 老虎. Once more.'), stands: [
        { hz: '熊', under: thing('wktiger', .9), lies: true, truth: '老虎', words: ['熊', '老虎'] },
        { hz: '你猜', under: thing('wkguess', .9), no: V('Cái hộp còn đóng kín: 你猜 đúng rồi.', 'The box is still shut: 你猜 is right.'), words: ['猜'] },
        { hz: '忽然黑了', under: thing('wksudden', .9), no: V('Đang nắng thì tối sầm: 忽然黑了 đúng rồi.', 'Sunshine, and then the dark: 忽然黑了 is right.'), words: ['忽然'] },
      ] },
      { said: V('Đúng! Lông đen, tai tròn là 熊. Lượt cuối.', 'Right! Black fur and round ears: a 熊. Last one.'), stands: [
        { hz: '查找', under: thing('wksearch', .9), no: V('Thanh tìm kiếm trên máy: 查找 đúng rồi.', 'A search bar on the screen: 查找 is right.'), words: ['查找'] },
        { hz: '老虎', under: thing('wkbear', .9), lies: true, truth: '熊', words: ['老虎', '熊'] },
        { hz: '查看邮件', under: thing('wkcheck', .9), no: V('Kính lúp rà hộp thư: 查看邮件 đúng rồi.', 'The glass goes over the inbox: 查看邮件 is right.'), words: ['查看'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '老虎', under: thing('wktiger', .9), no: V('Vằn đen, trên trán có chữ 王: 老虎 đúng rồi.', 'Black stripes and 王 on its forehead: 老虎 is right.'), words: ['老虎'] },
        { hz: '熊', under: thing('wkbear', .9), no: V('Lông đen, tai tròn: 熊 đúng rồi.', 'Black fur and round ears: 熊 is right.'), words: ['熊'] },
        { hz: '你猜', under: thing('wksudden', .9), lies: true, truth: '忽然黑了', words: ['猜', '忽然'] },
      ] },
    ],
  })),
  rv_s54b_hear2: yard(hearFour({
    row: WILD, calls: WILD_CALLS, next: 'rv_s54b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hổ và gấu ghé qua để minh oan. Nghe rồi tới đúng hình!', 'The tiger and the bear drop in to clear their names. Listen, and go to the right picture!'),
    after: V('Hổ, gấu, và cơn mưa bất chợt: bạn nghe rõ cả!', 'The tiger, the bear and the sudden rain: you heard it all!'),
  })),
  rv_s54b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['请', '查看', '鞋', '你', '猜', '谁', '到底', '哪儿'], whole: true, next: 'rv_s54b_ink2',
    after: V('Im lặng một lúc lâu. Rồi có tiếng cười khúc khích từ dưới giếng.', 'For a long moment, nothing. Then somebody giggles down in the well.'), rounds: ASKS_B,
  }))),
  rv_s54b_ink2: yard(mend({
    who: 'tripitaka', words: ['老虎', '熊', '忽然'], hide: true, next: 'rv_s54b_tracks',
    get only() { return { 熊: PARTS.熊 }; },
    holes: [
      { hz: '大老虎', at: 2, caption: V('con hổ lớn', 'a big tiger'), line: '老虎' },
      { hz: '大黑熊', at: 2, caption: V('con gấu đen lớn', 'a big black bear'), line: '熊' },
      { hz: '忽然下雨', at: 0, caption: V('bỗng nhiên mưa', 'suddenly it rains'), line: '忽然' },
    ],
    say: i => [V('Ghi tên từng kẻ tình nghi, từ trí nhớ! “Con HỔ lớn”: 虎.', 'Write down the suspects, from memory! “A big TIGER”: 虎.'), V('“Con GẤU đen lớn”: chữ cuối, 熊.', '“A big black BEAR”: the last character, 熊.'), V('“BỖNG NHIÊN mưa”: chữ đầu, 忽.', '“SUDDENLY it rains”: the first character, 忽.')][i],
    after: V('Ghi xong hồ sơ. Giờ so từng dấu chân!', 'The file is complete. Now compare the tracks!'),
  })),
  rv_s54b_tracks: yard(finishing(TRACKS, {
    who: 'sandy', name: () => V('Những dấu chân', 'The tracks'), label: V('Dấu chân của ai?', 'Whose track is it?'), words: ['老虎', '熊', '到底', '猜', '查看'], next: 'rv_s54b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing words!'), size: .95, from: .45,
    after: V('Không phải hổ, không phải gấu: một người đi giày, dưới đế khắc hình con cá!', 'No tiger and no bear: somebody in boots, with a little fish cut into the sole!'),
  })),
  rv_s54b_pig: yard(readable(lies({
    words: ['老虎', '熊', '忽然', '查找'], next: 'rv_s54b_end',
    say: V('Lượt hai: Bát Giới đọc bản báo cáo của hắn. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads out his report. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin lỗi hổ, rồi xin lỗi gấu, rồi xin lỗi cái mũi mình.', 'Pigsy says sorry to the tiger, to the bear, and to his own nose.'),
    rounds: [
      { line: lineOf('rv_s54_tiger'), honest: false, words: ['老虎'], no: V('Lông đen, không có vằn nào: đây là 熊, đâu phải 老虎!', 'Black fur, and not one stripe: that is a 熊, not a 老虎!'), scene: () => show('wkbear', 1.4, .1, .95) },
      { line: lineOf('rv_s54_sudden'), honest: true, words: ['忽然'], no: V('Đang nắng thì tối sầm: 天忽然黑了 là đúng!', 'Sunshine, and then the dark: 天忽然黑了 is true!'), scene: () => show('wksudden', 1.4, .1, .95) },
      { line: lineOf('rv_s54_bear'), honest: false, words: ['熊'], no: V('Vằn đen, trên trán có chữ 王: đây là 老虎, đâu phải 熊!', 'Black stripes and 王 on its forehead: that is a 老虎, not a 熊!'), scene: () => show('wktiger', 1.4, .1, .95) },
      { line: lineOf('rv_s54_search'), honest: true, words: ['查找'], no: V('Thanh tìm kiếm trên máy: 在网上查找 là đúng!', 'A search bar on the screen: 在网上查找 is true!'), scene: () => show('wksearch', 1.4, .1, .95) },
    ],
  }))),
  rv_s54b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s54c_intro', watch: () => ROOM, card: () => wonCard(PRINT_B, g),
    enter: () => { show('wkfish', -2.8, -3.6, 1.05); an(-.5, -2.7, { r: .2, mood: 'cheer' }); it(1.5, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRINT_B); sfx.win(); },
    say: V('Con cá nhỏ dưới đế giày là một cái huy hiệu. Của ai, hay của nơi nào? Bỗng giếng gõ ba tiếng: cộc, cộc, cộc. Nghỉ ở đây hay đi tiếp?', 'The little fish on the sole is an emblem. But whose, or of what place? Then the well knocks three times. Rest here, or go on?'),
  }),
};

// ---- Chapter 54C: A knock in the well ----------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  ring: one(0, 'wkring', 'Điện thoại trên bàn rung bần bật: 响了.', 'The phone on the table shakes and buzzes: 响了.', .9),
  send: one(1, 'wksend', 'Thông báo bay ra từ trường học: 发出通知.', 'Notices fly out of the school: 发出通知.', .9),
  spare: spare(2),
  signal: one(3, 'wksignal', 'Bên ngọn núi, điện thoại chỉ còn một vạch: 信号不太好.', 'Beside the mountain the phone has only one bar: 信号不太好.', .9),
};
const LINE_C = {
  send: V('学校已经发出了放假通知: trường đã PHÁT thông báo nghỉ.', '学校已经发出了放假通知: the school has SENT OUT the holiday notice.'), ring: V('桌上的手机突然响了: điện thoại trên bàn đột nhiên REO.', '桌上的手机突然响了: the phone on the desk suddenly RANG.'),
  signal: V('手机信号不太好: TÍN HIỆU điện thoại không tốt lắm.', '手机信号不太好: the phone SIGNAL is not very good.'), news: V('我收到了一个好消息: mình nhận được một TIN tốt.', '我收到了一个好消息: I received some good NEWS.'),
  contact: V('到了机场以后，记得联系我: tới sân bay nhớ LIÊN LẠC với mình.', '到了机场以后，记得联系我: remember to CONTACT me from the airport.'), address: V('请把你的家庭地址发给我: gửi ĐỊA CHỈ nhà bạn cho mình nhé.', '请把你的家庭地址发给我: please send me your home ADDRESS.'),
};
const CALLS_C: Call[] = [
  { need: 'signal', words: ['信号'], short: 'rv_s54_signal', full: 'rv_s54_signal_not', meant: LINE_C.signal },
  { need: 'send', words: ['发出'], short: 'rv_s54_send', full: 'rv_s54_send_not', meant: LINE_C.send },
  { need: 'ring', words: ['响'], short: 'rv_s54_ring', full: 'rv_s54_ring_not', meant: LINE_C.ring },
];
const TOUCH: Row = {
  address: one(0, 'wkaddress', 'Phong bì vẽ ngôi nhà, số 12: 地址.', 'An envelope with a house on it, number 12: 地址.', .9),
  news: one(1, 'wknews', 'Tin nhắn có hình trái tim, reo mừng: 好消息.', 'A message with a heart in it, and joy: 好消息.', .9),
  ring: one(2, 'wkring', 'Điện thoại trên bàn rung bần bật: 响了.', 'The phone on the table shakes and buzzes: 响了.', .9),
  contact: one(3, 'wkcontact', 'Hai người hai đầu dây, thư chạy qua lại: 联系.', 'Two people, one line, and a letter that goes to and fro: 联系.', .9),
};
const TOUCH_CALLS: Call[] = [
  { need: 'contact', words: ['联系'], short: 'rv_s54_contact', full: 'rv_s54_contact_not', meant: LINE_C.contact },
  { need: 'address', words: ['地址'], short: 'rv_s54_address', full: 'rv_s54_address_not', meant: LINE_C.address },
  { need: 'news', words: ['消息'], short: 'rv_s54_news', full: 'rv_s54_news_not', meant: LINE_C.news },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? it : an)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['wksignal', 'wkcontact', 'wkaddress'] as const)[turnC] ?? 'wkaddress', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['wkllamp', 'wklphone', 'wkradio'], ['wkecho', 'wkecho', 'wkecho']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['我们', '他们'], ['收到了', '忘了'], ['信号', '地址']], want: ['我们', '收到了', '信号'], about: ['我们', '收到', '信号'], line: lineOf('rv_s54_ask_signal'), does: actC,
    say: V('Đèn dưới giếng nháy ba cái. Trả lời đi: TỤI MÌNH ĐÃ NHẬN ĐƯỢC TÍN HIỆU!', 'A lamp blinks three times down in the well. Answer it: WE HAVE RECEIVED THE SIGNAL!'), said: V('Đèn nháy nhanh hơn, mừng rỡ. Rồi tắt ngấm.', 'The lamp blinks faster, for joy. And then it goes out.'),
    gag: got => told(got.join(''), `${{ 我们: 'Tụi mình', 他们: 'Họ' }[got[0]]} ${{ 收到了: 'đã nhận được', 忘了: 'đã quên' }[got[1]]} ${{ 信号: 'tín hiệu', 地址: 'địa chỉ' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} have ${{ 收到了: 'received', 忘了: 'forgotten' }[got[1]]} the ${{ 信号: 'signal', 地址: 'address' }[got[2]]}.`, [
      V('Giếng vọng lại: “Họ... họ... họ...” TỤI MÌNH là 我们!', 'The well echoes: “They... they... they...” WE is 我们!'), V('Giếng vọng lại: “Quên... quên...” NHẬN ĐƯỢC là 收到.', 'The well echoes: “Forgotten... forgotten...” To RECEIVE is 收到.'), V('Giếng vọng lại: “Địa chỉ... địa chỉ...” TÍN HIỆU là 信号.', 'The well echoes: “Address... address...” A SIGNAL is 信号.')], got, ['我们', '收到了', '信号']) },
  { slots: [['请', '别'], ['发出', '联系'], ['你们', '我们']], want: ['请', '联系', '我们'], about: ['请', '联系', '我们'], line: lineOf('rv_s54_ask_contact'), does: actC,
    say: V('Đừng để mất nhau! Gọi xuống: HÃY LIÊN LẠC VỚI TỤI MÌNH!', 'Don’t lose each other now! Call down: PLEASE CONTACT US!'), said: V('Reng! Một cái điện thoại cũ dưới giếng đổ chuông.', 'Ring! There is an old telephone down there, and it rings.'),
    gag: got => told(got.join(''), `${{ 请: 'Hãy', 别: 'Đừng' }[got[0]]} ${{ 联系: 'liên lạc với', 发出: 'phát ra' }[got[1]]} ${{ 我们: 'tụi mình', 你们: 'các bạn' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 联系: 'contact', 发出: 'send out' }[got[1]]} ${{ 我们: 'us', 你们: 'yourselves' }[got[2]]}.`, [
      V('Giếng vọng lại: “Đừng... đừng...” HÃY là 请!', 'The well echoes: “Don’t... don’t...” PLEASE is 请!'), V('Giếng vọng lại từng chữ, vì có hiểu gì đâu. LIÊN LẠC là 联系.', 'The well only gives back your words, for it makes no sense of them. To CONTACT is 联系.'), V('Đổi người gọi với người nghe rồi! Giếng gửi trả lại nguyên câu. TỤI MÌNH là 我们.', 'You have swapped the caller and the called! The well sends your words straight back. US is 我们.')], got, ['请', '联系', '我们']) },
  { slots: [['把我的', '把你的'], ['地址', '土'], ['发给你们', '发给我们']], want: ['把你的', '地址', '发给我们'], about: ['你', '地址', '我们'], line: lineOf('rv_s54_ask_address'), does: actC,
    say: V('Có địa chỉ thì mới tìm được. Hỏi xin: GỬI ĐỊA CHỈ CỦA BẠN CHO TỤI MÌNH!', 'Nobody can be found without an address. Ask for it: SEND US YOUR ADDRESS!'),
    gag: got => told(got.join(''), `Gửi ${{ 地址: 'địa chỉ', 土: 'đất' }[got[1]]} của ${{ 把你的: 'bạn', 把我的: 'mình' }[got[0]]} cho ${{ 发给我们: 'tụi mình', 发给你们: 'các bạn' }[got[2]]}.`, `Send ${{ 把你的: 'your', 把我的: 'my' }[got[0]]} ${{ 地址: 'address', 土: 'soil' }[got[1]]} to ${{ 发给我们: 'us', 发给你们: 'you' }[got[2]]}.`, [
      V('Người gửi thành người nhận mất rồi! Giếng nhắc lại y nguyên câu của bạn. CỦA BẠN là 你的.', 'Now the sender is the one who asks! The well repeats your own words. YOUR is 你的.'), V('Giếng vọng lại, rồi trả lên một nắm đất. ĐỊA CHỈ là 地址.', 'The well echoes, and throws up a handful of earth. An ADDRESS is 地址.'), V('Đổi người gửi với người nhận rồi! Giếng nhắc lại y nguyên câu của bạn. Cho TỤI MÌNH là 发给我们.', 'You have swapped sender and destination! The well repeats your own words. To US is 发给我们.')], got, ['把你的', '地址', '发给我们']) },
];

type Part = 'lamp' | 'phone' | 'news' | 'card';
const RADIO: Spot<Part>[] = [
  { k: 'news', x: -4.2, open: 'wkqnews', full: 'wklnews', is: V('Đây là khay nhận tin nhắn.', 'This is the tray for messages.') }, { k: 'card', x: -1.4, open: 'wkqcard', full: 'wklcard', is: V('Đây là tấm thẻ để ghi địa chỉ.', 'This is the card for the address.') },
  { k: 'lamp', x: 1.4, open: 'wkqlamp', full: 'wkllamp', is: V('Đây là đèn báo tín hiệu.', 'This is the signal lamp.') }, { k: 'phone', x: 4.2, open: 'wkqphone', full: 'wklphone', is: V('Đây là điện thoại.', 'This is the telephone.') },
];
const LIT: Told<Part>[] = [
  { need: 'lamp', key: 'rv_s54_radio_lamp', words: ['信号'], meant: V('Giọng ấy nói 信号出现了: TÍN HIỆU xuất hiện rồi.', 'The voice said 信号出现了: the SIGNAL has appeared.'), said: V('Đèn sáng! Cái máy cũ kêu rè rè.', 'The lamp is lit! The old machine crackles.') },
  { need: 'phone', key: 'rv_s54_radio_phone', words: ['响'], meant: V('Giọng ấy nói 电话响了: điện thoại REO rồi.', 'The voice said 电话响了: the telephone is RINGING.'), said: V('Có người nhấc máy! Tiếng thở phào nhẹ nhõm.', 'Somebody picks it up, with a sigh of relief.') },
  { need: 'news', key: 'rv_s54_radio_news', words: ['消息'], meant: V('Giọng ấy nói 有一个新消息: có một TIN NHẮN mới.', 'The voice said 有一个新消息: there is a new MESSAGE.'), said: V('Một phong thư chui ra khỏi khay. Còn thiếu nơi gửi.', 'An envelope pops out of the tray. All it lacks is where it came from.') },
  { need: 'card', key: 'rv_s54_radio_card', words: ['地址'], meant: V('Giọng ấy nói 请写下你的地址: viết ĐỊA CHỈ của bạn xuống.', 'The voice said 请写下你的地址: write down your ADDRESS.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s54c_intro: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s54_ask_which', next: 'rv_s54c_teach1', watch: ROOM,
    enter: () => { fresh(); show('wkfish', -3, -3.6, .9); an(-1, -2.6, { r: .3, mood: 'wave' }); it(1.2, -2.5, { r: -.2 }); show('wkqlamp', 3.4, -3.8, .72); place(4.9, .7); sfx.thud(); },
    text: () => V(`Cộc, cộc, cộc. Giếng gõ thêm lần nữa. ${itsName()} áp tai vào thành giếng: “Không phải tiếng vọng đâu. Có ai đó đang gọi!” An chạy đi tìm cái máy liên lạc cũ.`, `Knock, knock, knock, goes the well once more. ${itsName()} puts an ear to the stones. “That is no echo. Somebody is calling!” And An runs to fetch the old radio.`),
  })), .55),
  rv_s54c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s54c_signs',
    list: [
      { ch: '发', word: '发出', say: V('Năm nét, như cánh tay vung ra: 发, gửi. 发 + 出 ra: PHÁT RA, gửi đi!', 'Five strokes, like an arm flung out: 发, to send. 发 + 出, out: to SEND OUT!'), does: alone('wksend') },
      { ch: '响', word: '响', only: PARTS.响, say: V('口 cái miệng ở bên trái. Viết 向 hướng về: tiếng bay về phía bạn, 响, REO!', '口, a mouth, is on the left. Write 向, towards: a sound that comes your way, 响, to RING!'), does: alone('wkring') },
      { ch: '信', word: '信号', only: PARTS.信, say: V('亻 người ở bên trái. Viết 言 lời nói: lời của người, 信, tin. 信 + 号 dấu: TÍN HIỆU!', '亻, a person, is on the left. Write 言, speech: a person’s word, 信. 信 + 号, a mark: a SIGNAL!'), does: alone('wksignal') },
    ],
    after: V('Có người 发出 tín hiệu thì bên này mới 响!', 'When somebody 发出 a signal, it 响 at this end!'),
  }), .55),
  rv_s54c_signs: yard(impostor({
    who: 'sandy', words: ['发出', '响', '信号', '到底', '猜', '底'], next: 'rv_s54c_hear1',
    say: V('Ba nhãn dán trên máy liên lạc, một nhãn sai. Nhãn nào?', 'Three labels on the old radio, and one is wrong. Which?'),
    after: V('Nhãn đúng cả rồi! Máy bắt đầu rè rè.', 'Every label is right! The radio begins to crackle.'),
    rounds: [
      { said: V('Đúng! Điện thoại rung lên là 响了. Thêm lượt nữa.', 'Right! The phone buzzes: 响了. Once more.'), stands: [
        { hz: '信号', under: thing('wksignal', .9), no: V('Mấy vạch sóng trên màn hình: 信号 đúng rồi.', 'The bars on the screen: 信号 is right.'), words: ['信号'] },
        { hz: '发出通知', under: thing('wksend', .9), no: V('Thông báo bay ra từ trường: 发出通知 đúng rồi.', 'Notices fly out of the school: 发出通知 is right.'), words: ['发出'] },
        { hz: '水底', under: thing('wkring', .9), lies: true, truth: '响了', words: ['底', '响'] },
      ] },
      { said: V('Đúng! Mấy vạch sóng là 信号. Lượt cuối.', 'Right! Those bars are the 信号. Last one.'), stands: [
        { hz: '响了', under: thing('wksignal', .9), lies: true, truth: '信号', words: ['响', '信号'] },
        { hz: '你猜', under: thing('wkguess', .9), no: V('Cái hộp còn đóng kín: 你猜 đúng rồi.', 'The box is still shut: 你猜 is right.'), words: ['猜'] },
        { hz: '发出通知', under: thing('wksend', .9), no: V('Thông báo bay ra từ trường: 发出通知 đúng rồi.', 'Notices fly out of the school: 发出通知 is right.'), words: ['发出'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '响了', under: thing('wkring', .9), no: V('Điện thoại rung bần bật: 响了 đúng rồi.', 'The phone shakes and buzzes: 响了 is right.'), words: ['响'] },
        { hz: '到底', under: thing('wksend', .9), lies: true, truth: '发出通知', words: ['到底', '发出'] },
        { hz: '信号', under: thing('wksignal', .9), no: V('Mấy vạch sóng trên màn hình: 信号 đúng rồi.', 'The bars on the screen: 信号 is right.'), words: ['信号'] },
      ] },
    ],
  }), .55),
  rv_s54c_hear1: yard(hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s54c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Máy rè rè, rồi có tiếng nói. Nghe rồi tới đúng hình!', 'A crackle, and then a voice. Listen, and go to the right picture!'),
    after: V('Sóng yếu xìu mà bạn vẫn nghe ra!', 'Such a weak signal, and you heard it all the same!'),
  }), .55),
  rv_s54c_ink1: yard(mend({
    who: 'tripitaka', words: ['发出', '响', '信号'], trace: true, hide: true, next: 'rv_s54c_teach2',
    get only() { return { 响: PARTS.响, 信: PARTS.信 }; },
    holes: [
      { hz: '发出通知', at: 0, caption: V('phát thông báo', 'send out a notice'), line: '发出' },
      { hz: '手机响了', at: 2, caption: V('điện thoại reo', 'the phone rang'), line: '响' },
      { hz: '手机信号', at: 2, caption: V('tín hiệu điện thoại', 'the phone signal'), line: '信号' },
    ],
    say: i => [V('Nhãn trên máy rơi mất chữ! “PHÁT thông báo”: 发.', 'The labels on the radio have lost some characters! “SEND OUT a notice”: 发.'), V('“Điện thoại REO”: chữ 响.', '“The phone RANG”: the character 响.'), V('“TÍN HIỆU điện thoại”: chữ 信.', '“The phone SIGNAL”: the character 信.')][i],
    after: V('Máy kêu rè một tiếng, và một ngọn đèn sáng lên!', 'The radio crackles, and one lamp lights up!'),
  }), .55),
  rv_s54c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s54c_read',
    list: [
      { ch: '息', word: '消息', only: PARTS.息, say: V('心 trái tim ở dưới. Viết 自 cái mũi ở trên: hơi thở, 息. 消 + 息: TIN TỨC, hơi thở của chuyện nơi xa!', '心, the heart, is below. Write 自, the nose, on top: breath, 息. 消 + 息: NEWS, a breath from far away!'), does: alone('wknews') },
      { ch: '联', word: '联系', only: PARTS.联, say: V('耳 cái tai ở bên trái. Viết 关: tai nối với tai, 联. 联 + 系 buộc: LIÊN LẠC!', '耳, an ear, is on the left. Write 关: ear joined to ear, 联. 联 + 系, to tie: to CONTACT!'), does: alone('wkcontact') },
      { ch: '址', word: '地址', only: PARTS.址, say: V('土 đất ở bên trái. Viết 止 bàn chân dừng lại: chỗ đứng chân, 址. 地 + 址: ĐỊA CHỈ!', '土, soil, is on the left. Write 止, a foot at rest: where you set your foot down, 址. 地 + 址: an ADDRESS!'), does: alone('wkaddress') },
    ],
    after: V('Có 地址 thì mới 联系 được, có 联系 thì mới có 消息!', 'With an 地址 you can 联系, and then there is 消息!'),
  }), .55),
  rv_s54c_read: yard(readTo({
    who: 'sandy', name: V('Băng giấy từ máy', 'The paper strip'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['消息', '联系', '地址', '响'], row: TOUCH, next: 'rv_s54c_hear2',
    say: V('Máy nhả ra một băng giấy. Đọc từng dòng: nó thuộc về hình nào?', 'The radio prints a strip of paper. Read each line: which picture does it belong to?'),
    after: V('Đọc hết băng giấy rồi! Giờ giọng nói đã rõ hơn.', 'That is the whole strip! And the voice is clearer now.'),
    notices: [
      { line: 'rv_s54_address', words: ['地址'], need: 'address', meant: LINE_C.address, said: V('Đúng phong bì có ngôi nhà! Dòng tiếp theo.', 'The envelope with the house! Next line.') },
      { line: 'rv_s54_ring', words: ['响'], need: 'ring', meant: LINE_C.ring, said: V('Đúng cái điện thoại đang rung! Dòng tiếp theo.', 'The phone that buzzes! Next line.') },
      { line: 'rv_s54_contact', words: ['联系'], need: 'contact', meant: LINE_C.contact, said: V('Đúng hai người ở hai đầu dây! Còn một dòng.', 'The two at the ends of one line! One left.') },
      { line: 'rv_s54_news', words: ['消息'], need: 'news', meant: LINE_C.news, said: V('', '') },
    ],
  }), .55),
  rv_s54c_hear2: yard(hearFour({
    row: TOUCH, calls: TOUCH_CALLS, next: 'rv_s54c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giọng một đứa trẻ, nói rất nhanh! Nghe rồi tới đúng hình!', 'It is a child’s voice, and a quick one! Listen, and go to the right picture!'),
    after: V('Nghe hiểu rồi thì phải trả lời chứ!', 'You understood every word. So now, answer!'),
  }), .55),
  rv_s54c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['我们', '收到', '信号', '请', '联系', '你', '地址'], whole: true, next: 'rv_s54c_ink2',
    after: V('Lần này giếng không nhắc lại nữa. Có người trả lời: “Chờ mình một chút!”', 'This time the well does not repeat you. Somebody answers: “Wait a moment!”'), rounds: ASKS_C,
  })), .55),
  rv_s54c_ink2: yard(mend({
    who: 'tripitaka', words: ['消息', '联系', '地址'], hide: true, next: 'rv_s54c_radio',
    get only() { return { 息: PARTS.息, 联: PARTS.联, 址: PARTS.址 }; },
    holes: [
      { hz: '好消息', at: 2, caption: V('tin tốt', 'good news'), line: '消息' },
      { hz: '联系我们', at: 0, caption: V('liên lạc với tụi mình', 'contact us'), line: '联系' },
      { hz: '家庭地址', at: 3, caption: V('địa chỉ nhà', 'home address'), line: '地址' },
    ],
    say: i => [V('Viết thư thả xuống giếng, từ trí nhớ! “TIN tốt”: 息.', 'Write a note to drop into the well, from memory! “Good NEWS”: 息.'), V('“LIÊN LẠC với tụi mình”: chữ đầu, 联.', '“CONTACT us”: the first character, 联.'), V('“ĐỊA CHỈ nhà”: chữ cuối, 址.', '“Home ADDRESS”: the last character, 址.')][i],
    after: V('Thư rơi xuống, không nghe tiếng nước. Có ai đó đã bắt được!', 'The note falls, and there is no splash. Somebody has caught it!'),
  }), .55),
  rv_s54c_radio: yard(filling(RADIO, LIT, {
    label: V('Nghe rồi bật đúng chỗ', 'Listen and switch it on'), words: ['信号', '响', '消息', '地址'], next: 'rv_s54c_pig', button: V('Bật cái này', 'Switch this on'), slip: 'wkecho',
    say: V('Bốn bộ phận của máy còn tối om. Giọng nói nhắc tới cái nào thì bật cái đó!', 'Four parts of the radio are still dark. Switch on the one that the voice speaks of!'),
    oops: V('Sai chỗ rồi, giếng chỉ vọng lại tiếng của chính bạn!', 'Wrong one, and the well only gives you back your own voice!'),
    after: V('Cả bốn đều sáng. Đường dây đã thông!', 'All four are lit. The line is open!'),
  }), .55),
  rv_s54c_pig: yard(readable(lies({
    words: ['信号', '发出', '联系', '消息'], next: 'rv_s54c_film',
    say: V('Lượt hai: Bát Giới giành lấy ống nghe. Hắn tả có đúng không? Đúng thì tới 对, sai thì tới 不对!', 'Second pass: Pigsy grabs the receiver. Is what he says right? If so, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả ống nghe: “Bên kia không bán bánh bao.”', 'Pigsy hands back the receiver. “They don’t sell buns down there.”'),
    rounds: [
      { line: lineOf('rv_s54_send'), honest: true, words: ['发出'], no: V('Thông báo bay ra từ trường: 发出了通知 là đúng!', 'Notices fly out of the school: 发出了通知 is true!'), scene: () => show('wksend', 1.4, .1, .95) },
      { line: lineOf('rv_s54_news'), honest: false, words: ['消息'], no: V('Điện thoại chỉ còn một vạch sóng, có 消息 nào đâu!', 'One bar, a cross and a mountain: there is no 消息 at all!'), scene: () => show('wksignal', 1.4, .1, .95) },
      { line: lineOf('rv_s54_contact'), honest: true, words: ['联系'], no: V('Hai người hai đầu dây, thư chạy qua lại: 联系 là đúng!', 'Two people, one line, and a letter to and fro: 联系 is true!'), scene: () => show('wkcontact', 1.4, .1, .95) },
      { line: lineOf('rv_s54_signal'), honest: false, words: ['信号'], no: V('Đây là phong bì ghi địa chỉ, đâu phải 信号!', 'That is an envelope with an address, not a 信号!'), scene: () => show('wkaddress', 1.4, .1, .95) },
    ],
  })), .55),
  rv_s54c_film: yard(halves(tell({
    who: 'villager', name: () => SOMEBODY, line: () => 'rv_s54_mine', next: 'rv_s54c_name', watch: ROOM,
    enter: () => { show('wkradio', -2.6, -3.9, 1); an(-.3, -2.7, { r: -.2, mood: 'wave' }); it(1.7, -2.6, { r: -.4 }); place(4.9, .7); sfx.good(); },
    text: () => V('Tiếng rè rè tắt hẳn. Một giọng trẻ con vang lên, trong veo: “Là mình phát tín hiệu đấy! Mình đếm từng bước, mà chẳng ai nghe thấy.”', 'The crackle dies away, and a child’s voice comes through, quite clear. “It was me who sent the signal! I counted every step, and nobody ever heard.”'),
  })), .55),
  rv_s54c_name: yard(halves(tell({
    who: 'villager', name: () => V('Tiểu Mãn', 'Xiaoman'), line: () => 'rv_s54_name', next: 'rv_s54c_end', watch: ROOM,
    enter: () => { show('wkmap', -2.6, -4, .95); an(-.1, -2.7, { r: -.3 }); it(1.8, -2.6, { r: -.4 }); place(4.9, .7); sfx.good(); },
    text: () => V('Bạn ấy là Tiểu Mãn, người đưa thư nhỏ tuổi nhất làng Tiếng Vọng. An trải tấm bản đồ mưa ra tìm. Sông có, núi có, làng nào cũng có. Chỉ riêng chỗ ấy là một khoảng trắng.', 'She is Xiaoman, the youngest mail carrier in Echo Village. An unrolls the map of the rain to look for it. The river is there, and every other village too. But in that one place the map is blank.'),
  })), .55),
  rv_s54c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s55a_intro', watch: () => ROOM, card: () => wonCard(PRINT_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s54a_intro') }],
    enter: () => { show('wkradio', -2.8, -3.9, .95); an(-.5, -2.7, { r: .2, mood: 'cheer' }); it(1.5, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRINT_C); sfx.win(); later(.6, () => say(lineOf('rv_s54_mine'))); },
    say: V('Đường dây đã thông, và Tiểu Mãn đang chờ! Nhưng làm sao tới được một ngôi làng không có trên bản đồ? Hôm khác mình đi tìm nhé!', 'The line is open, and Xiaoman is waiting! But how do you reach a village that is on no map? Let’s find out another day!'),
  }, .55),
};

for (const [steps, from] of [[ONE, 'rv_s54a_intro'], [TWO, 'rv_s54b_intro'], [THREE, 'rv_s54c_intro']] as const) onMeadow(steps, from, V('Dấu chân biết đi', 'The print that walks'));
