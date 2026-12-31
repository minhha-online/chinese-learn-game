// The witness in the mirror (design/stage-70-plan.md): Stage 70, the seventeenth of Land 4 (HSK 4).
// Chapter 70A dresses the stand from head to foot and keeps left and right with the one who wears the coat, chapter 70B reads thick, thin and light cloth and takes an old coat off the mirror, and chapter 70C hangs, wipes and finds a name sewn inside.
// A mistake is only silly: the spectacles land on a hat. Nobody is judged by their looks. The story asks for names and for help.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { shuffle } from '../game/math';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, rng, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, scenery, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const MIRROR_A = ['戴', '眼镜', '帽子', '毛衣', '外套', '袜子', '皮鞋'];
export const MIRROR_B = ['脱', '厚', '粗', '细', '轻', '镜子', '样子'];
export const MIRROR_C = ['帅', '姑娘', '小伙子', '理发', '挂', '擦'];

const CLOTHIER = V('Cô bán đồng phục', 'The clothier'), XIAO = V('Tiểu Mãn', 'Xiaoman'), EATER = V('Quỷ Nuốt Chữ', 'The Word-Eater'), PIG = V('Bát Giới', 'Pigsy');

/** In the uniform shop, by lamplight. */
const inshop = (s: Step): Step => { const { enter } = s; return at('shop')(Object.assign(s, { enter: () => { hour(-.12); scenery.robe = false; enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof XIAO, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const shopkeeper: Put = (x, z, more = {}) => put('tailor', x, z, more), xiao: Put = (x, z, more = {}) => put('likeness', x, z, more), it: Put = (x, z, more = {}) => put('eater', x, z, { wears: 'new', ...more }), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
const lad: Put = (x, z, more = {}) => put('courier', x, z, more), girl: Put = (x, z, more = {}) => put('yu', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the clothier is glad when it is right, and something silly happens when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) shopkeeper(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');

// ---- Chapter 70A: Dress the stand ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  sweater: one(0, 'ufsweater', 'Tuyết rơi, một chiếc áo len ấm: 天气冷了，穿毛衣.', 'Snow, and a warm sweater: 天气冷了，穿毛衣.', .9),
  wind: one(1, 'ufwind', 'Gió thổi mạnh, người giữ chặt mũ: 风大，戴帽子.', 'A strong wind, and somebody holding on to a hat: 风大，戴帽子.', .9),
  glasses: one(2, 'ufglasses', 'Người đang tìm khắp nơi, cặp kính lại ở trên trán: 眼镜放在哪里.', 'Somebody searching everywhere, with spectacles on the forehead: 眼镜放在哪里.', .9),
  sunhat: one(3, 'ufsunhat', 'Mặt trời to, một cái mũ trên đầu: 太阳很大.', 'A big sun, and a hat on a head: 太阳很大.', .9),
};
const LINE_A = {
  wind: V('外面风大，出门记得戴帽子: nhớ ĐỘI mũ vì gió to.', '外面风大，出门记得戴帽子: remember to WEAR a hat in the wind.'),
  sunhat: V('外面太阳很大，出门戴上帽子吧: đội MŨ vì nắng.', '外面太阳很大，出门戴上帽子吧: put on a HAT against the sun.'),
  glasses: V('你看见我的眼镜放在哪里了吗: CẶP KÍNH đâu rồi?', '你看见我的眼镜放在哪里了吗: where are my GLASSES?'),
  sweater: V('天气冷了，记得多穿一件毛衣: thêm một ÁO LEN.', '天气冷了，记得多穿一件毛衣: one more SWEATER.'),
  coat: V('外面很冷，记得穿外套: mặc ÁO KHOÁC.', '外面很冷，记得穿外套: wear a COAT.'),
  socks: V('我买了一双白色的袜子: một đôi TẤT trắng.', '我买了一双白色的袜子: a pair of white SOCKS.'),
  shoes: V('他穿了一双黑色的皮鞋: đôi GIÀY DA đen.', '他穿了一双黑色的皮鞋: a pair of black LEATHER SHOES.'),
};
const CALLS_A: Call[] = [
  { need: 'glasses', words: ['眼镜'], short: 'rv_s70_glasses', full: 'rv_s70_glasses_not', meant: LINE_A.glasses },
  { need: 'wind', words: ['戴'], short: 'rv_s70_wind', full: 'rv_s70_wind_not', meant: LINE_A.wind },
  { need: 'sweater', words: ['毛衣'], short: 'rv_s70_sweater', full: 'rv_s70_sweater_not', meant: LINE_A.sweater },
  { need: 'sunhat', words: ['帽子'], short: 'rv_s70_sunhat', full: 'rv_s70_sunhat_not', meant: LINE_A.sunhat },
];
const WARDROBE: Row = {
  leather: one(0, 'ufleather', 'Đôi giày da đen bóng: 黑色的皮鞋.', 'A pair of shiny black leather shoes: 黑色的皮鞋.', .9),
  spare: spare(1),
  coat: one(2, 'ufcoat', 'Tuyết rơi, một chiếc áo khoác dày: 很冷，穿外套.', 'Snow, and a warm coat: 很冷，穿外套.', .9),
  socks: one(3, 'ufsocks', 'Đôi tất màu trắng: 白色的袜子.', 'A pair of white socks: 白色的袜子.', .9),
};
const WARDROBE_CALLS: Call[] = [
  { need: 'socks', words: ['袜子'], short: 'rv_s70_socks', full: 'rv_s70_socks_not', meant: LINE_A.socks },
  { need: 'coat', words: ['外套'], short: 'rv_s70_coat', full: 'rv_s70_coat_not', meant: LINE_A.coat },
  { need: 'leather', words: ['皮鞋'], short: 'rv_s70_shoes', full: 'rv_s70_shoes_not', meant: LINE_A.shoes },
];

let turnA = 0;
const askA = (): void => { shopkeeper(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['ufsunhat', 'ufglasses', 'ufsweater'] as const)[turnA] ?? 'ufsweater', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['ufsunhat', 'ufglasses', 'ufsweater'], 'ufslip');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['出门记得', '回家记得'], ['戴上', '吃掉'], ['帽子', '月亮']], want: ['出门记得', '戴上', '帽子'], about: ['出门', '戴', '帽子'], line: lineOf('rv_s70_ask_hat'), does: actA,
    say: V('Trời nắng gắt. Nói: RA NGOÀI NHỚ ĐỘI MŨ VÀO.', 'The sun is fierce. Say: REMEMBER TO PUT A HAT ON WHEN YOU GO OUT.'), said: V('Cô bán hàng úp ngay một cái mũ lên đầu giá. Giờ cô không thấy gì cả!', 'The clothier pops a hat on the stand at once. Now she cannot see a thing!'),
    gag: got => told(got.join(''), `${{ 出门记得: 'Ra ngoài nhớ', 回家记得: 'Về nhà nhớ' }[got[0]]} ${{ 戴上: 'đội', 吃掉: 'ăn mất' }[got[1]]} ${{ 帽子: 'mũ', 月亮: 'mặt trăng' }[got[2]]}.`, `Remember to ${{ 戴上: 'put on', 吃掉: 'eat up' }[got[1]]} the ${{ 帽子: 'hat', 月亮: 'moon' }[got[2]]} ${{ 出门记得: 'when you go out', 回家记得: 'when you get home' }[got[0]]}.`, [
      V('Cái giá đứng yên chờ bạn đi ra cửa. RA NGOÀI là 出门.', 'The stand is still waiting for you to leave the shop. To GO OUT is 出门.'), V('Cái mũ kêu lên: tôi không ngon đâu! ĐỘI là 戴.', 'The hat cries: I do not taste good! To PUT ON is 戴.'), V('Mặt trăng đội không vừa đầu ai cả. CÁI MŨ là 帽子.', 'The moon fits nobody’s head. A HAT is 帽子.')], got, ['出门记得', '戴上', '帽子']) },
  { slots: [['请帮我', '请帮猫'], ['找一下', '画一下'], ['眼镜', '眼睛']], want: ['请帮我', '找一下', '眼镜'], about: ['帮', '找', '眼镜'], line: lineOf('rv_s70_ask_glasses'), does: actA,
    say: V('Cô bán đồng phục nheo mắt tìm kính. Nói: LÀM ƠN GIÚP TÔI TÌM CẶP KÍNH.', 'The clothier squints and feels about. Say: PLEASE HELP ME LOOK FOR MY GLASSES.'), said: V('Kính đây rồi, ngay trên trán cô! Trời lại đổi gió.', 'There they are, on her own forehead! And the weather turns.'),
    gag: got => told(got.join(''), `${{ 请帮我: 'Làm ơn giúp tôi', 请帮猫: 'Làm ơn giúp con mèo' }[got[0]]} ${{ 找一下: 'tìm', 画一下: 'vẽ' }[got[1]]} ${{ 眼镜: 'cặp kính', 眼睛: 'đôi mắt' }[got[2]]}.`, `Please ${{ 请帮我: 'help me', 请帮猫: 'help the cat' }[got[0]]} ${{ 找一下: 'look for', 画一下: 'draw' }[got[1]]} the ${{ 眼镜: 'glasses', 眼睛: 'eyes' }[got[2]]}.`, [
      V('Con mèo đeo kính lên, nhìn đời rõ hẳn. GIÚP TÔI là 帮我.', 'The cat puts the glasses on and sees everything clearly. HELP ME is 帮我.'), V('Bức tranh cặp kính đẹp lắm, nhưng đeo không được. TÌM là 找.', 'A lovely picture of spectacles, but you cannot wear it. To LOOK FOR is 找.'), V('Mắt cô vẫn còn đó, chỉ thiếu kính thôi! CẶP KÍNH là 眼镜, còn 眼睛 là mắt.', 'Her eyes are still there, it is the glasses that are gone! SPECTACLES are 眼镜; 眼睛 are eyes.')], got, ['请帮我', '找一下', '眼镜']) },
  { slots: [['天气冷了', '天气热了'], ['多穿一件', '少吃一个'], ['毛衣', '月饼']], want: ['天气冷了', '多穿一件', '毛衣'], about: ['天气', '穿', '毛衣'], line: lineOf('rv_s70_ask_sweater'), does: actA,
    say: V('Gió lạnh lùa vào tiệm. Nói: TRỜI LẠNH RỒI, MẶC THÊM MỘT CÁI ÁO LEN.', 'A cold draught blows in. Say: IT HAS TURNED COLD, WEAR ONE MORE SWEATER.'),
    gag: got => told(got.join(''), `${{ 天气冷了: 'Trời lạnh rồi', 天气热了: 'Trời nóng rồi' }[got[0]]}, ${{ 多穿一件: 'mặc thêm một chiếc', 少吃一个: 'ăn bớt một cái' }[got[1]]} ${{ 毛衣: 'áo len', 月饼: 'bánh trung thu' }[got[2]]}.`, `It has turned ${{ 天气冷了: 'cold', 天气热了: 'hot' }[got[0]]}, ${{ 多穿一件: 'wear one more', 少吃一个: 'eat one less' }[got[1]]} ${{ 毛衣: 'sweater', 月饼: 'mooncake' }[got[2]]}.`, [
      V('Bát Giới vừa nóng vừa mặc thêm, mồ hôi như tắm. LẠNH là 冷.', 'Pigsy wraps up in the heat and drips all over the floor. COLD is 冷.'), V('Bát Giới òa khóc: ăn bớt ư? MẶC THÊM là 多穿.', 'Pigsy bursts into tears: eat less? To WEAR MORE is 多穿.'), V('Mặc bánh trung thu thì chỉ tổ dính người. ÁO LEN là 毛衣.', 'A mooncake to wear would only stick to you. A SWEATER is 毛衣.')], got, ['天气冷了', '多穿一件', '毛衣']) },
];

type Part = 'head' | 'face' | 'body' | 'feet';
const STANDS: Spot<Part>[] = [
  { k: 'head', x: -4.2, open: 'ufqhead', full: 'uflhead', is: V('Giá này đang chờ đồ cho ĐẦU.', 'This stand waits for something for the HEAD.') },
  { k: 'face', x: -1.4, open: 'ufqface', full: 'uflface', is: V('Giá này đang chờ đồ cho MẶT.', 'This stand waits for something for the FACE.') },
  { k: 'body', x: 1.4, open: 'ufqbody', full: 'uflbody', is: V('Giá này đang chờ đồ cho THÂN.', 'This stand waits for something for the BODY.') },
  { k: 'feet', x: 4.2, open: 'ufqfeet', full: 'uflfeet', is: V('Giá này đang chờ đồ cho CHÂN.', 'This stand waits for something for the FEET.') },
];
const DRESSING: Told<Part>[] = [
  { need: 'face', key: 'rv_s70_to_face', words: ['戴', '眼镜'], meant: V('脸上要戴眼镜: đeo KÍNH trên MẶT.', '脸上要戴眼镜: SPECTACLES go on the FACE.'), said: V('Đúng: kính đeo trên mặt! Tiếp theo.', 'Right: the glasses go on the face! Next.') },
  { need: 'feet', key: 'rv_s70_to_feet', words: ['袜子', '皮鞋'], meant: V('脚上要穿袜子和皮鞋: TẤT và GIÀY DA ở CHÂN.', '脚上要穿袜子和皮鞋: SOCKS and LEATHER SHOES go on the FEET.'), said: V('Đúng: tất trước, giày sau! Tiếp theo.', 'Right: socks first, shoes after! Next.') },
  { need: 'head', key: 'rv_s70_to_head', words: ['戴', '帽子'], meant: V('头上要戴帽子: đội MŨ trên ĐẦU.', '头上要戴帽子: a HAT goes on the HEAD.'), said: V('Đúng: mũ ở trên đầu! Còn một giá.', 'Right: the hat is on the head! One stand left.') },
  { need: 'body', key: 'rv_s70_to_body', words: ['毛衣', '外套'], meant: V('身上要穿毛衣和外套: ÁO LEN và ÁO KHOÁC trên NGƯỜI.', '身上要穿毛衣和外套: a SWEATER and a COAT go on the BODY.'), said: V('', '') },
];

/** Where the fish is, seen from the one who wears the coat: the same, whether the coat is looked at from in front or in a mirror. */
interface Sides { line: string; say: Both; good: Thing; bad: Thing; no: Both }
const SIDES: Sides[] = [
  { line: 'rv_s70_left', say: V('鱼在他的左边: con cá ở bên TRÁI CỦA NGƯỜI MẶC. Anh ấy đang quay mặt về phía bạn. Áo nào đúng?', '鱼在他的左边: the fish is on the WEARER’S LEFT. He is facing you. Which coat is right?'), good: 'ufwearleft', bad: 'ufwearright',
    no: V('Người này quay mặt về phía bạn, nên bên trái của ANH ẤY nằm bên phải của bạn. 鱼在他的左边!', 'He is facing you, so HIS left is on your right. 鱼在他的左边!') },
  { line: 'rv_s70_left_mirror', say: V('镜子里的鱼也在他的左边: giờ bạn đứng sau lưng anh ấy và nhìn vào gương. Bên TRÁI CỦA NGƯỜI MẶC vẫn thế. Ảnh trong gương nào đúng?', '镜子里的鱼也在他的左边: now you stand behind him and look in the mirror. It is still HIS LEFT. Which reflection is right?'), good: 'ufglassleft', bad: 'ufglassright',
    no: V('Đứng sau lưng anh ấy mà nhìn gương, bên trái của anh ấy cũng là bên trái của bạn. 镜子里的鱼也在他的左边!', 'Behind him, looking in the mirror, his left is your left too. 镜子里的鱼也在他的左边!') },
];
let side = 0, turning = false, sides: [string, Thing][] = [];
const layMirror = (): void => { clearCloth(); clearProps(); sides = shuffle([['left', SIDES[side].good], ['right', SIDES[side].bad]], rng); sides.forEach(([, what], i) => show(what, i ? 2.4 : -2.4, -.7, 1.15)); };
/** Left and right belong to the wearer. It asks for no new word, so it counts for none. */
const mirrored: Step = {
  who: 'villager', name: () => XIAO, label: V('Con cá ở bên nào của người mặc?', 'Which side of the wearer is the fish on?'), next: 'rv_s70a_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }),
  get line() { return lineOf(SIDES[side].line); },
  say: () => q.done ? V('Đúng! Trái phải là của người mặc, không phải của người xem. Vậy mà trong gương của tiệm, con cá vẫn nằm sai bên!', 'Right! Left and right belong to the wearer, and not to the one who looks. Yet in the shop’s mirror the fish is still on the wrong side!') : SIDES[side].say,
  enter: () => { side = 0; turning = false; layMirror(); place(0, 4.6); later(.5, () => say(lineOf(SIDES[0].line))); },
  go: (): Target[] => turning ? [] : sides.map(([id], i): Target => {
    const here = { x: i ? 2.4 : -2.4, z: 1, reach: 1.4, y: 3.3, id, words: [], button: V('Áo này', 'This coat') };
    if (id !== 'left') return { ...here, no: SIDES[side].no, act: () => { burst(here.x, 1.4, .8, 16, [0x9a96a6]); } };
    return { ...here, act: () => {
      burst(here.x, 1.6, .2, 30, [0xffc23a, 0xfff1cf]); if (side === SIDES.length - 1) { solved(lineOf(SIDES[side].line)); return; }
      turning = true; nextRound(V('Đúng: bên trái của anh ấy! Giờ nhìn trong gương.', 'Right: his left! Now look in the mirror.')); say(lineOf(SIDES[side].line)); q.t = -2.4;
      later(2.4, () => { turning = false; side++; layMirror(); place(0, 4.6); q.look = 0; paint(); say(lineOf(SIDES[side].line)); });
    } };
  }),
};

const ONE: Record<string, Step> = {
  rv_s70a_intro: inshop(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s70_again', next: 'rv_s70a_teach1', watch: ROOM,
    enter: () => { fresh(); show('ufmirror', -2.6, -3.8, .95); shopkeeper(-.2, -2.7, { r: .2, mood: 'wave' }); xiao(1.6, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tờ giấy sạch ghi tên tiệm đồng phục đã bán đôi ủng in cá cho người đưa thư. Trong gương lớn của tiệm, bộ đồng phục nào con cá cũng nằm sai bên! Tiểu Mãn nói: “请你再仔细看看镜子里的外套。”', 'The clean sheet names the uniform shop that supplied the carrier’s fish boots. In the shop’s tall mirror, every uniform has its fish on the wrong side! “请你再仔细看看镜子里的外套,” says Xiaoman.'),
  }))),
  rv_s70a_teach1: inshop(teach({
    who: 'sandy', next: 'rv_s70a_signs',
    list: [
      { ch: '戴', word: '戴', only: PARTS.戴, say: V('Ở giữa là 異. Viết 田 rồi 共: cả chữ là 戴, ĐỘI, ĐEO!', 'In the middle is 異. Write 田, then 共: the whole character is 戴, to WEAR!'), does: alone('ufsunhat') },
      { ch: '眼', word: '眼镜', only: PARTS.眼, say: V('目 mắt ở bên trái. Viết 艮: 眼, MẮT. 眼 + 镜: KÍNH MẮT!', '目, the eye, is on the left. Write 艮: 眼, an eye. 眼 + 镜: SPECTACLES!'), does: alone('ufglasses') },
      { ch: '帽', word: '帽子', only: PARTS.帽, say: V('巾 cái khăn ở bên trái. Viết 冒: 帽, cái MŨ!', '巾, a cloth, is on the left. Write 冒: 帽, a HAT!'), does: alone('ufwind') },
      { ch: '毛', word: '毛衣', say: V('毛 là lông, len. 毛 + 衣 áo: ÁO LEN!', '毛 is wool. 毛 + 衣, clothing: a SWEATER!'), does: alone('ufsweater') },
    ],
    after: V('Đội mũ, đeo kính đều là 戴, còn mặc áo là 穿.', 'A hat and spectacles you 戴, but clothes you 穿.'),
  })),
  rv_s70a_signs: inshop(impostor({
    who: 'sandy', words: ['戴', '眼镜', '帽子', '毛衣', '裤子', '月饼', '蛋糕'], next: 'rv_s70a_hear1',
    say: V('Bát Giới treo biển cho các kệ hàng mà mắt nhắm mắt mở. Tấm nào treo sai?', 'Pigsy hung the shop’s signs with one eye shut. Which one is in the wrong place?'),
    after: V('Biển đúng hết rồi. Giờ nghe cô bán hàng dặn khách!', 'The signs are right. Now hear what the clothier tells her customers!'),
    rounds: [
      { said: V('Đúng! Cặp kính là 眼镜. Thêm lượt nữa.', 'Right! The spectacles are 眼镜. Once more.'), stands: [
        { hz: '蛋糕', under: thing('ufglasses', .9), lies: true, truth: '眼镜', words: ['蛋糕', '眼镜'] },
        { hz: '毛衣', under: thing('ufsweater', .9), no: V('Chiếc áo len ấm: 毛衣 đúng rồi.', 'A warm sweater: 毛衣 is right.'), words: ['毛衣'] },
        { hz: '帽子', under: thing('ufsunhat', .9), no: V('Cái mũ trên đầu: 帽子 đúng rồi.', 'A hat on a head: 帽子 is right.'), words: ['帽子'] },
      ] },
      { said: V('Đúng! Người giữ mũ là đang 戴 mũ. Lượt cuối.', 'Right! Holding the hat on is to 戴 it. Last one.'), stands: [
        { hz: '裤子', under: thing('ufwind', .9), lies: true, truth: '戴', words: ['裤子', '戴'] },
        { hz: '眼镜', under: thing('ufglasses', .9), no: V('Cặp kính trên trán: 眼镜 đúng rồi.', 'Spectacles on a forehead: 眼镜 is right.'), words: ['眼镜'] },
        { hz: '毛衣', under: thing('ufsweater', .9), no: V('Áo len mùa lạnh: 毛衣 đúng rồi.', 'A sweater for the cold: 毛衣 is right.'), words: ['毛衣'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '帽子', under: thing('ufsunhat', .9), no: V('Trời nắng thì đội 帽子: đúng rồi.', 'In the sun you wear a 帽子: right.'), words: ['帽子'] },
        { hz: '戴', under: thing('ufwind', .9), no: V('Gió to, giữ mũ: 戴 đúng rồi.', 'A hat held on in the wind: 戴 is right.'), words: ['戴'] },
        { hz: '月饼', under: thing('ufsweater', .9), lies: true, truth: '毛衣', words: ['月饼', '毛衣'] },
      ] },
    ],
  })),
  rv_s70a_hear1: inshop(heard(CLOTHIER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s70a_ink1', name: () => CLOTHIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Khách ra vào tiệm, cô bán hàng dặn từng người. Nghe rồi tới đúng hình!', 'Customers come and go, and the clothier has a word for each. Listen, and go to the right picture!'),
    after: V('Ai ra cửa cũng ấm và kín đầu!', 'Everybody leaves warm, with their heads covered!'),
  }))),
  rv_s70a_ink1: inshop(mend({
    who: 'tripitaka', words: ['戴', '眼镜', '帽子', '毛衣'], trace: true, hide: true, next: 'rv_s70a_teach2',
    get only() { return { 戴: PARTS.戴, 镜: PARTS.镜, 帽: PARTS.帽 }; },
    holes: [
      { hz: '戴上', at: 0, caption: V('đội vào', 'put on'), line: '戴' },
      { hz: '眼镜', at: 1, caption: V('kính mắt', 'spectacles'), line: '眼镜' },
      { hz: '帽子', at: 0, caption: V('cái mũ', 'a hat'), line: '帽子' },
      { hz: '毛衣', at: 0, caption: V('áo len', 'a sweater'), line: '毛衣' },
    ],
    say: i => [V('Phấn trên thẻ giá bị tay áo quệt mất! “ĐỘI vào”: chữ đầu, 戴.', 'A sleeve has wiped the chalk off the price tags! “PUT ON”: the first character, 戴.'), V('“Kính MẮT”: chữ cuối, 镜.', '“Spectacles”: the last character, 镜.'), V('“Cái MŨ”: chữ đầu, 帽.', '“A HAT”: the first character, 帽.'), V('“Áo LEN”: chữ đầu, 毛.', '“A SWEATER”: the first character, 毛.')][i],
    after: V('Thẻ giá đọc được rồi. Giờ tới áo khoác và đồ dưới chân!', 'The tags can be read again. Now the coats, and what goes on the feet!'),
  })),
  rv_s70a_teach2: inshop(teach({
    who: 'tripitaka', next: 'rv_s70a_read',
    list: [
      { ch: '套', word: '外套', only: PARTS.套, say: V('外 là bên ngoài. 大 ở trên, viết nốt phần dưới: 套, bọc. 外套: ÁO KHOÁC!', '外 is outside. 大 is on top, so write the rest: 套, to cover. 外套: a COAT!'), does: alone('ufcoat') },
      { ch: '袜', word: '袜子', only: PARTS.袜, say: V('衤 áo ở bên trái. Viết 末 ở cuối: 袜, TẤT!', '衤, clothing, is on the left. Write 末 on the right: 袜, a SOCK!'), does: alone('ufsocks') },
      { ch: '鞋', word: '皮鞋', only: PARTS.鞋, say: V('革 da thuộc ở bên trái. Viết 圭: 鞋, GIÀY. 皮 da + 鞋: GIÀY DA!', '革, leather, is on the left. Write 圭: 鞋, a SHOE. 皮, skin, + 鞋: a LEATHER SHOE!'), does: alone('ufleather') },
    ],
    after: V('冷 thì mặc 外套, chân thì có 袜子 và 皮鞋!', 'In the cold, a 外套; on your feet, 袜子 and 皮鞋!'),
  })),
  rv_s70a_read: inshop(readTo({
    who: 'sandy', name: V('Phiếu gói hàng', 'The packing slips'), label: GO, button: HERE, words: ['外套', '袜子', '皮鞋'], row: WARDROBE, next: 'rv_s70a_hear2',
    say: V('Ba phiếu gói hàng rơi khỏi hộp. Đọc từng phiếu: nó đi với hình nào?', 'Three packing slips have fallen out of their boxes. Read each one: which picture does it go with?'),
    after: V('Hộp nào phiếu nấy!', 'Every slip back in its box!'),
    notices: [
      { line: 'rv_s70_shoes', words: ['皮鞋'], need: 'leather', meant: LINE_A.shoes, said: V('Đúng: đôi giày da đen! Phiếu tiếp theo.', 'Right: the black leather shoes! Next slip.') },
      { line: 'rv_s70_coat', words: ['外套'], need: 'coat', meant: LINE_A.coat, said: V('Đúng: áo khoác cho ngày lạnh! Còn một phiếu.', 'Right: a coat for a cold day! One slip left.') },
      { line: 'rv_s70_socks', words: ['袜子'], need: 'socks', meant: LINE_A.socks, said: V('', '') },
    ],
  })),
  rv_s70a_hear2: inshop(heard(EATER, hearFour({
    row: WARDROBE, calls: WARDROBE_CALLS, next: 'rv_s70a_say', name: () => EATER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ đọc lại phiếu, nhịn không cắn. Nghe rồi tới đúng hình!', 'The Word-Eater reads the slips out, without a single bite. Listen, and go to the right picture!'),
    after: V('Đọc hết ba phiếu, không mất chữ nào!', 'Three slips read, and not one word missing!'),
  }))),
  rv_s70a_say: inshop(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['出门', '记得', '戴', '帽子', '请', '帮', '我', '找', '一下', '眼镜', '天气', '冷', '多', '穿', '一', '件', '毛衣'], whole: true, next: 'rv_s70a_ink2',
    after: V('Cô bán hàng nhờ bạn viết nốt bốn thẻ giá.', 'The clothier asks you to finish four price tags.'), rounds: ASKS_A,
  }))),
  rv_s70a_ink2: inshop(mend({
    who: 'tripitaka', words: ['外套', '袜子', '皮鞋', '戴'], hide: true, next: 'rv_s70a_stands',
    get only() { return { 套: PARTS.套, 袜: PARTS.袜, 鞋: PARTS.鞋, 戴: PARTS.戴 }; },
    holes: [
      { hz: '外套', at: 1, caption: V('áo khoác', 'a coat'), line: '外套' },
      { hz: '袜子', at: 0, caption: V('đôi tất', 'socks'), line: '袜子' },
      { hz: '皮鞋', at: 1, caption: V('giày da', 'leather shoes'), line: '皮鞋' },
      { hz: '戴上', at: 0, caption: V('đeo vào', 'put on'), line: '戴' },
    ],
    say: i => [V('Viết từ trí nhớ! “Áo KHOÁC”: chữ cuối, 套.', 'From memory! “A COAT”: the last character, 套.'), V('“Đôi TẤT”: chữ đầu, 袜.', '“SOCKS”: the first character, 袜.'), V('“GIÀY da”: chữ cuối, 鞋.', '“Leather SHOES”: the last character, 鞋.'), V('“ĐEO vào”: chữ đầu, 戴.', '“PUT on”: the first character, 戴.')][i],
    after: V('Thẻ đủ cả. Giờ mặc đồ cho mấy cái giá!', 'All the tags are done. Now dress the stands!'),
  })),
  rv_s70a_stands: inshop(heard(CLOTHIER, filling(STANDS, DRESSING, {
    label: V('Nghe rồi chọn đúng giá', 'Listen and choose the stand'), words: ['戴', '眼镜', '帽子', '毛衣', '外套', '袜子', '皮鞋'], next: 'rv_s70a_mirror', button: V('Giá này', 'This stand'), slip: 'ufslip',
    say: V('Bốn cái giá, mỗi cái chờ một chỗ trên người: ĐẦU, MẶT, THÂN, CHÂN. Nghe xem đồ nào đi đâu!', 'Four stands, each for one part: HEAD, FACE, BODY, FEET. Listen for what goes where!'),
    oops: V('Cặp kính đậu trên cái mũ! Nghe lại nhé.', 'The spectacles land on a hat! Listen again.'), after: V('Giá nào cũng mặc đủ, y như người đưa thư.', 'Every stand is dressed, just as the carrier was.'),
  }))),
  rv_s70a_mirror: inshop(mirrored),
  rv_s70a_pig: inshop(readable(lies({
    words: ['戴', '眼镜', '外套', '袜子'], next: 'rv_s70a_end',
    say: V('Lượt hai: Bát Giới đọc sổ tiệm. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads from the shop’s book. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đeo hai cặp kính một lúc, đi đâm sầm vào giá áo.', 'Pigsy tries on two pairs of spectacles at once, and walks into the coat stand.'),
    rounds: [
      { line: lineOf('rv_s70_glasses'), honest: true, words: ['眼镜'], no: V('Người đang tìm, kính ở trên trán: câu này khớp!', 'Somebody searching, with glasses on the forehead: it fits!'), scene: () => show('ufglasses', 1.4, .1, .95) },
      { line: lineOf('rv_s70_socks'), honest: false, words: ['袜子'], no: V('Đây là đôi giày da đen, đâu phải 白色的袜子!', 'These are black leather shoes, and not 白色的袜子!'), scene: () => show('ufleather', 1.4, .1, .95) },
      { line: lineOf('rv_s70_coat'), honest: true, words: ['外套'], no: V('Tuyết rơi và cái áo khoác: 穿外套 khớp rồi!', 'Snow and a coat: 穿外套 fits!'), scene: () => show('ufcoat', 1.4, .1, .95) },
      { line: lineOf('rv_s70_wind'), honest: false, words: ['戴'], no: V('Đây là chiếc áo len trong tuyết, đâu có gió và mũ!', 'This is a sweater in the snow. There is no wind and no hat!'), scene: () => show('ufsweater', 1.4, .1, .95) },
    ],
  }))),
  rv_s70a_end: inshop({
    who: 'wukong', read: true, apart: true, next: 'rv_s70b_intro', watch: () => ROOM, card: () => wonCard(MIRROR_A, g),
    enter: () => { show('uflbody', -2.8, -3.8, .95); shopkeeper(-.2, -2.7, { r: .2, mood: 'cheer' }); xiao(1.6, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...MIRROR_A); sfx.win(); },
    say: V('Bộ đồng phục đã đủ từ đầu tới chân. Nhưng trong gương, con cá vẫn nằm sai bên! Nghỉ ở đây hay đi tiếp?', 'The uniform is complete from head to foot. But in the mirror the fish is still on the wrong side! Rest here, or go on?'),
  }),
};

// ---- Chapter 70B: A fine thread -----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  fine: one(0, 'uffine', 'Khoai tây thái sợi nhỏ xíu: 切得很细.', 'Potatoes cut into hair-thin strips: 切得很细.', .9),
  thick: one(1, 'ufthick', 'Chiếc áo dày cộp giữa trời tuyết: 穿厚衣服.', 'A fat coat in the snow: 穿厚衣服.', .9),
  off: one(2, 'ufshoesoff', 'Đôi giày để ngoài cửa: 脱鞋.', 'Shoes left outside the door: 脱鞋.', .9),
  coarse: one(3, 'ufcoarse', 'Sợi dây to tướng, không xỏ nổi kim: 太粗了.', 'A cord too fat for the needle: 太粗了.', .9),
};
const LINE_B = {
  off: V('进屋前请先脱鞋: CỞI giày trước khi vào.', '进屋前请先脱鞋: TAKE your shoes OFF first.'),
  thick: V('冬天冷了，出门要穿厚衣服: áo DÀY.', '冬天冷了，出门要穿厚衣服: THICK clothes.'),
  coarse: V('这条线太粗了，请换一条细一点儿的: sợi TO quá.', '这条线太粗了，请换一条细一点儿的: the thread is too THICK.'),
  fine: V('妈妈把土豆切得很细: thái rất NHỎ.', '妈妈把土豆切得很细: cut very FINE.'),
  light: V('这个箱子很轻，我拿得动: cái va li rất NHẸ.', '这个箱子很轻，我拿得动: the case is very LIGHT.'),
  glance: V('出门前他照了一下镜子: soi GƯƠNG một lát.', '出门前他照了一下镜子: a look in the MIRROR.'),
  happy: V('看你开心的样子: VẺ MẶT vui.', '看你开心的样子: that happy LOOK.'),
};
const CALLS_B: Call[] = [
  { need: 'thick', words: ['厚'], short: 'rv_s70_thick', full: 'rv_s70_thick_not', meant: LINE_B.thick },
  { need: 'off', words: ['脱'], short: 'rv_s70_takeoff', full: 'rv_s70_takeoff_not', meant: LINE_B.off },
  { need: 'coarse', words: ['粗'], short: 'rv_s70_coarse', full: 'rv_s70_coarse_not', meant: LINE_B.coarse },
  { need: 'fine', words: ['细'], short: 'rv_s70_fine', full: 'rv_s70_fine_not', meant: LINE_B.fine },
];
const LOOKS: Row = {
  happy: one(0, 'ufhappy', 'Mặt cười tươi, một lá thư: 开心的样子.', 'A beaming face and a letter: 开心的样子.', .9),
  box: one(1, 'ufbox', 'Một tay nâng cả cái thùng: 很轻.', 'A whole case lifted with one hand: 很轻.', .9),
  glance: one(2, 'ufglance', 'Một người đứng trước gương: 照了一下镜子.', 'Somebody standing in front of a mirror: 照了一下镜子.', .9),
  spare: spare(3),
};
const LOOK_CALLS: Call[] = [
  { need: 'glance', words: ['镜子'], short: 'rv_s70_glance', full: 'rv_s70_glance_not', meant: LINE_B.glance },
  { need: 'happy', words: ['样子'], short: 'rv_s70_happy', full: 'rv_s70_happy_not', meant: LINE_B.happy },
  { need: 'box', words: ['轻'], short: 'rv_s70_light', full: 'rv_s70_light_not', meant: LINE_B.light },
];

let turnB = 0;
const askB = (): void => { shopkeeper(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['ufcoat', 'ufcoarse', 'ufshoesoff'] as const)[turnB] ?? 'ufshoesoff', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['ufthick', 'ufseqc', 'ufshoesoff'], 'uftangle');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请给我', '请给猫'], ['厚一点儿的', '快一点儿的'], ['外套', '蛋糕']], want: ['请给我', '厚一点儿的', '外套'], about: ['给', '厚', '外套'], line: lineOf('rv_s70_ask_thick'), does: actB,
    say: V('Áo mỏng quá, rét run. Nói: LÀM ƠN ĐƯA TÔI CHIẾC ÁO KHOÁC DÀY HƠN.', 'Your coat is too thin and you shiver. Say: PLEASE GIVE ME A THICKER COAT.'), said: V('Cô bán hàng lôi ra chiếc áo phồng như cái chăn. Giờ tới sợi chỉ.', 'The clothier drags out a coat as fat as a quilt. Now for the thread.'),
    gag: got => told(got.join(''), `${{ 请给我: 'Làm ơn đưa tôi', 请给猫: 'Làm ơn đưa con mèo' }[got[0]]} ${{ 外套: 'áo khoác', 蛋糕: 'bánh ngọt' }[got[2]]} ${{ 厚一点儿的: 'dày hơn', 快一点儿的: 'nhanh hơn' }[got[1]]}.`, `Please give ${{ 请给我: 'me', 请给猫: 'the cat' }[got[0]]} a ${{ 厚一点儿的: 'thicker', 快一点儿的: 'faster' }[got[1]]} ${{ 外套: 'coat', 蛋糕: 'cake' }[got[2]]}.`, [
      V('Con mèo chui vào áo ngủ luôn. ĐƯA TÔI là 给我.', 'The cat crawls inside and goes to sleep. GIVE ME is 给我.'), V('Chiếc áo tự chạy vòng quanh tiệm. DÀY là 厚.', 'The coat runs round and round the shop. THICK is 厚.'), V('Mặc bánh ngọt ra đường thì kiến theo cả đàn. ÁO KHOÁC là 外套.', 'Go out in a cake and the ants will follow. A COAT is 外套.')], got, ['请给我', '厚一点儿的', '外套']) },
  { slots: [['请换一条', '请吃一条'], ['细一点儿的', '长一点儿的'], ['线', '鱼']], want: ['请换一条', '细一点儿的', '线'], about: ['换', '细', '条'], line: lineOf('rv_s70_ask_thread'), does: actB,
    say: V('Sợi dây không xỏ nổi kim. Nói: LÀM ƠN ĐỔI MỘT SỢI CHỈ MẢNH HƠN.', 'The cord will not go through the needle. Say: PLEASE CHANGE IT FOR A FINER THREAD.'), said: V('Sợi chỉ lọt qua kim cái vèo. Khách mới tới, chân lấm bùn.', 'The thread slips straight through. A customer arrives with muddy shoes.'),
    gag: got => told(got.join(''), `Làm ơn ${{ 请换一条: 'đổi', 请吃一条: 'ăn' }[got[0]]} một ${{ 线: 'sợi chỉ', 鱼: 'con cá' }[got[2]]} ${{ 细一点儿的: 'mảnh hơn', 长一点儿的: 'dài hơn' }[got[1]]}.`, `Please ${{ 请换一条: 'change it for', 请吃一条: 'eat' }[got[0]]} a ${{ 细一点儿的: 'finer', 长一点儿的: 'longer' }[got[1]]} ${{ 线: 'thread', 鱼: 'fish' }[got[2]]}.`, [
      V('Bát Giới hút sợi dây như sợi mì. ĐỔI là 换.', 'Pigsy sucks up the cord like a noodle. To CHANGE is 换.'), V('Sợi dây dài tít, vẫn to như cũ, kim bó tay. MẢNH là 细.', 'Longer, and just as fat: the needle gives up. FINE is 细.'), V('Con cá nhảy qua lỗ kim không lọt. SỢI CHỈ là 线.', 'The fish cannot jump through the needle’s eye. A THREAD is 线.')], got, ['请换一条', '细一点儿的', '线']) },
  { slots: [['进门前', '睡觉前'], ['请先', '请别'], ['脱鞋', '洗鞋']], want: ['进门前', '请先', '脱鞋'], about: ['进', '请', '脱'], line: lineOf('rv_s70_ask_shoes'), does: actB,
    say: V('Sàn tiệm vừa lau xong. Nói: TRƯỚC KHI VÀO CỬA XIN HÃY CỞI GIÀY.', 'The floor has just been washed. Say: PLEASE TAKE OFF YOUR SHOES BEFORE YOU COME IN.'),
    gag: got => told(got.join(''), `${{ 进门前: 'Trước khi vào cửa', 睡觉前: 'Trước khi ngủ' }[got[0]]} ${{ 请先: 'xin hãy', 请别: 'xin đừng' }[got[1]]} ${{ 脱鞋: 'cởi giày', 洗鞋: 'rửa giày' }[got[2]]}.`, `${{ 请先: 'Please', 请别: 'Please do not' }[got[1]]} ${{ 脱鞋: 'take off your shoes', 洗鞋: 'wash your shoes' }[got[2]]} ${{ 进门前: 'before you come in', 睡觉前: 'before you go to sleep' }[got[0]]}.`, [
      V('Khách đi nguyên giày vào, hẹn đi ngủ mới cởi. VÀO CỬA là 进门.', 'The customer walks right in, and will think about it at bedtime. To COME IN is 进门.'), V('Khách đi một vòng in dấu bùn khắp sàn. XIN HÃY là 请先.', 'Muddy footprints go all round the floor. PLEASE FIRST is 请先.'), V('Giày ướt sũng mà vẫn ở trên chân: chèm chẹp! CỞI là 脱.', 'Soaking wet shoes, still on the feet: squelch! To TAKE OFF is 脱.')], got, ['进门前', '请先', '脱鞋']) },
];
/** The fabric orders: how thick, and, as another question, how heavy. */
const ORDERS: Scene[] = [
  { strip: 'ufseqa', start: '这件毛衣很□。', want: '厚', signs: ['细', '厚', '脱'], line: 'rv_s70_seq_thick', words: ['厚'], about: V('Chiếc áo len dệt từng lớp dày.', 'A sweater knitted in layer upon layer.'), said: V('Đúng: DÀY! Giờ tới cuộn dây.', 'Right: THICK! Now the cord.'),
    oops: { 细: ['ufseqc', V('细 là mảnh như sợi chỉ. Áo này đâu có mỏng manh!', '细 is as fine as a thread. There is nothing slight about this sweater!')], 脱: ['ufshoesoff', V('脱 là cởi ra. Câu này hỏi cái áo thế nào!', '脱 is to take off. The sentence asks what the sweater is like!')] } },
  { strip: 'ufseqb', start: '这条线太□了。', want: '粗', signs: ['粗', '细', '轻'], line: 'rv_s70_seq_coarse', words: ['粗'], about: V('Sợi dây to gấp mấy lần cây kim.', 'A cord many times fatter than the needle.'), said: V('Đúng: sợi dây TO quá! Giờ tới sợi chỉ.', 'Right: the cord is too THICK! Now the thread.'),
    oops: { 细: ['ufseqc', V('细 là mảnh. Sợi này to tướng, kim nhìn mà khóc!', '细 is fine. This one is so fat that the needle could cry!')], 轻: ['ufbox', V('轻 là nhẹ. Nặng nhẹ chưa biết, nhưng nó TO thì rõ rồi!', '轻 is light. Who knows what it weighs? What we see is that it is THICK!')] } },
  { strip: 'ufseqc', start: '这条线很□。', want: '细', signs: ['厚', '粗', '细'], line: 'rv_s70_seq_fine', words: ['细'], about: V('Sợi chỉ đỏ mảnh tới mức gần như không thấy.', 'A red thread so thin that you can hardly see it.'), said: V('Đúng: rất MẢNH! Đơn cuối: cân thử chiếc áo phồng.', 'Right: very FINE! Last order: weigh the puffy coat.'),
    oops: { 厚: ['ufthick', V('厚 là dày, dùng cho áo, chăn, sách. Sợi chỉ này bé tí!', '厚 is thick, for coats, quilts and books. This thread is tiny!')], 粗: ['ufcoarse', V('粗 là to. Nhìn lại đi, mảnh như tơ!', '粗 is fat. Look again: it is as fine as silk!')] } },
  { strip: 'ufseqd', start: '这件外套很厚，可是很□。', want: '轻', signs: ['轻', '粗', '脱'], line: 'rv_s70_seq_light', words: ['轻'], about: V('Áo to phồng, mà cân chỉ có 200 g.', 'A big puffy coat, and the scale says only 200 g.'), said: V('', ''),
    oops: { 粗: ['ufseqb', V('粗 nói về sợi dây, không nói áo nặng hay nhẹ!', '粗 is for a cord, and says nothing of how heavy a coat is!')], 脱: ['ufshoesoff', V('脱 là cởi ra. Câu này hỏi cân nặng: dày NHƯNG…', '脱 is to take off. The sentence asks about weight: thick BUT…')] } },
];

/** The old coat comes off the mirror, and the badge shows. It asks for no new word, so it counts for none. */
const unhook: Step = {
  who: 'villager', name: () => CLOTHIER, label: V('Lấy áo cũ khỏi móc', 'Take the old coat off the hook'), next: 'rv_s70b_pig', apart: true, watch: () => FOUR,
  say: V('Đơn hàng xong cả, chỉ còn chiếc áo cũ treo trên gương. Tới lấy nó xuống nào!', 'Every order is done. Only the old coat is left, hanging on the mirror. Go and take it down!'),
  after: V('Sau lưng áo là một tấm phù hiệu thật, thêu hình con cá. Con cá “sai bên” bấy lâu chính là nó soi trong gương!', 'Behind the coat hangs a real badge with a fish on it. The fish on the “wrong side” all along was this one, seen in the glass!'),
  enter: () => { clearCloth(); clearProps(); show('ufhook', 0, -1.9, 1.3); shopkeeper(-3.9, -1.2, { r: .4, mood: 'wave' }); xiao(3.6, -1.4, { r: -.5 }); place(-2.6, 4.6); },
  go: (): Target[] => [{ x: 0, z: .5, reach: 1.4, y: 3.3, id: 'unhook', button: V('Lấy xuống', 'Take it down'), act: () => { clearCloth(); show('ufbadge', 0, -1.9, 1.3); shopkeeper(-3.9, -1.2, { r: .4, mood: 'cheer' }); xiao(3.6, -1.4, { r: -.5, mood: 'cheer' }); burst(0, 1.6, -1.2, 34, [0xc9b8e0, 0xffffff, 0xf2c14e]); solved(lineOf('rv_s70_hook')); } }],
};

const TWO: Record<string, Step> = {
  rv_s70b_intro: inshop(halves(tell({
    who: 'villager', name: () => CLOTHIER, line: () => 'rv_s70_old', next: 'rv_s70b_teach1', watch: ROOM,
    enter: () => { fresh(); show('ufhook', -2.7, -3.8, .95); shopkeeper(-.2, -2.7, { r: .2, mood: 'wave' }); it(1.7, -2.5, { r: -.4 }); show('ufseqb', 4.5, -4.6, .6); place(4.9, .7); },
    text: () => V('“镜子上挂着一件很厚的旧外套。” Cô bán hàng chỉ lên gương. Trước khi đụng tới nó, cô còn một xấp đơn đặt vải: dày, mỏng, to, mảnh.', '“镜子上挂着一件很厚的旧外套。” The clothier points at the mirror. Before anybody touches it, she has a pile of cloth orders: thick, thin, coarse and fine.'),
  }))),
  rv_s70b_teach1: inshop(teach({
    who: 'sandy', next: 'rv_s70b_signs',
    list: [
      { ch: '脱', word: '脱', only: PARTS.脱, say: V('月 thân người ở bên trái. Viết 兑: 脱, CỞI ra!', '月, the body, is on the left. Write 兑: 脱, to TAKE OFF!'), does: alone('ufshoesoff') },
      { ch: '厚', word: '厚', only: PARTS.厚, say: V('厂 vách đá che ở trên. Viết 日 và 子 ở dưới: 厚, DÀY!', '厂, a cliff, is on top. Write 日 and 子 below: 厚, THICK!'), does: alone('ufthick') },
      { ch: '粗', word: '粗', only: PARTS.粗, say: V('米 hạt gạo ở bên trái. Viết 且: 粗, TO, THÔ!', '米, rice, is on the left. Write 且: 粗, THICK and rough!'), does: alone('ufcoarse') },
      { ch: '细', word: '细', only: PARTS.细, say: V('纟 sợi tơ ở bên trái. Viết 田: 细, MẢNH!', '纟, silk, is on the left. Write 田: 细, FINE!'), does: alone('uffine') },
    ],
    after: V('Áo, chăn thì 厚; dây, chỉ thì 粗 hay 细.', 'Coats and quilts are 厚; cords and threads are 粗 or 细.'),
  })),
  rv_s70b_signs: inshop(impostor({
    who: 'sandy', words: ['脱', '厚', '粗', '细', '裤子', '蛋糕', '月饼'], next: 'rv_s70b_hear1',
    say: V('Thẻ vải bị xáo tung. Tấm nào đặt sai chỗ?', 'The cloth labels are all mixed up. Which one is in the wrong place?'),
    after: V('Thẻ nào chỗ nấy. Nghe cô bán hàng đọc đơn!', 'Every label in its place. Now hear the clothier read the orders!'),
    rounds: [
      { said: V('Đúng! Áo dày cộp là 厚. Thêm lượt nữa.', 'Right! A fat coat is 厚. Once more.'), stands: [
        { hz: '蛋糕', under: thing('ufthick', .9), lies: true, truth: '厚', words: ['蛋糕', '厚'] },
        { hz: '细', under: thing('uffine', .9), no: V('Sợi khoai bé xíu: 细 đúng rồi.', 'Hair-thin strips: 细 is right.'), words: ['细'] },
        { hz: '脱', under: thing('ufshoesoff', .9), no: V('Giày cởi ngoài cửa: 脱 đúng rồi.', 'Shoes off at the door: 脱 is right.'), words: ['脱'] },
      ] },
      { said: V('Đúng! Sợi dây to là 粗. Lượt cuối.', 'Right! A fat cord is 粗. Last one.'), stands: [
        { hz: '裤子', under: thing('ufcoarse', .9), lies: true, truth: '粗', words: ['裤子', '粗'] },
        { hz: '厚', under: thing('ufthick', .9), no: V('Áo dày trong tuyết: 厚 đúng rồi.', 'A thick coat in the snow: 厚 is right.'), words: ['厚'] },
        { hz: '细', under: thing('uffine', .9), no: V('Thái mảnh như chỉ: 细 đúng rồi.', 'Cut as fine as thread: 细 is right.'), words: ['细'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '粗', under: thing('ufcoarse', .9), no: V('Dây to hơn kim: 粗 đúng rồi.', 'A cord fatter than the needle: 粗 is right.'), words: ['粗'] },
        { hz: '月饼', under: thing('ufshoesoff', .9), lies: true, truth: '脱', words: ['月饼', '脱'] },
        { hz: '厚', under: thing('ufthick', .9), no: V('Mấy lớp bông: 厚 đúng rồi.', 'Layers of padding: 厚 is right.'), words: ['厚'] },
      ] },
    ],
  })),
  rv_s70b_hear1: inshop(heard(CLOTHIER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s70b_ink1', name: () => CLOTHIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô bán hàng đọc từng đơn. Nghe rồi tới đúng hình!', 'The clothier reads the orders one by one. Listen, and go to the right picture!'),
    after: V('Dày ra dày, mảnh ra mảnh!', 'Thick is thick, and fine is fine!'),
  }))),
  rv_s70b_ink1: inshop(mend({
    who: 'tripitaka', words: ['脱', '厚', '粗', '细'], trace: true, hide: true, next: 'rv_s70b_teach2',
    get only() { return { 脱: PARTS.脱, 厚: PARTS.厚, 粗: PARTS.粗, 细: PARTS.细 }; },
    holes: [
      { hz: '脱鞋', at: 0, caption: V('cởi giày', 'take off shoes'), line: '脱' },
      { hz: '很厚', at: 1, caption: V('rất dày', 'very thick'), line: '厚' },
      { hz: '太粗', at: 1, caption: V('to quá', 'too thick'), line: '粗' },
      { hz: '很细', at: 1, caption: V('rất mảnh', 'very fine'), line: '细' },
    ],
    say: i => [V('Kéo cắt mất chữ trên đơn! “CỞI giày”: chữ đầu, 脱.', 'The scissors snipped the orders! “TAKE OFF shoes”: the first character, 脱.'), V('“Rất DÀY”: chữ cuối, 厚.', '“Very THICK”: the last character, 厚.'), V('“TO quá”: chữ cuối, 粗.', '“Too THICK”: the last character, 粗.'), V('“Rất MẢNH”: chữ cuối, 细.', '“Very FINE”: the last character, 细.')][i],
    after: V('Đơn vải lành lặn rồi. Giờ tới nặng nhẹ và dáng vẻ!', 'The orders are whole. Now for weight and looks!'),
  })),
  rv_s70b_teach2: inshop(teach({
    who: 'tripitaka', next: 'rv_s70b_read',
    list: [
      { ch: '轻', word: '轻', only: PARTS.轻, say: V('车 xe ở bên trái. Viết nốt bên phải: 轻, NHẸ!', '车, a cart, is on the left. Write the right side: 轻, LIGHT!'), does: alone('ufbox') },
      { ch: '镜', word: '镜子', only: PARTS.镜, say: V('钅 kim loại ở bên trái. Viết 竟: 镜, cái GƯƠNG!', '钅, metal, is on the left. Write 竟: 镜, a MIRROR!'), does: alone('ufglance') },
      { ch: '样', word: '样子', only: PARTS.样, say: V('木 cây ở bên trái. Viết 羊 con dê: 样子, DÁNG VẺ!', '木, a tree, is on the left. Write 羊, a sheep: 样子, a LOOK!'), does: alone('ufhappy') },
    ],
    after: V('厚 chưa chắc đã nặng: áo phồng 很厚 mà 很轻!', 'Thick need not be heavy: a puffy coat is 很厚 and 很轻!'),
  })),
  rv_s70b_read: inshop(readTo({
    who: 'sandy', name: V('Giấy nhắn dán ở gương', 'Notes stuck on the mirror'), label: GO, button: HERE, words: ['轻', '镜子', '样子'], row: LOOKS, next: 'rv_s70b_hear2',
    say: V('Ba mẩu giấy dán quanh gương. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are stuck round the mirror. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy đã về đúng hình!', 'All three notes have found their pictures!'),
    notices: [
      { line: 'rv_s70_light', words: ['轻'], need: 'box', meant: LINE_B.light, said: V('Đúng: cái thùng nhẹ tênh! Mẩu tiếp theo.', 'Right: the case that weighs nothing! Next note.') },
      { line: 'rv_s70_glance', words: ['镜子'], need: 'glance', meant: LINE_B.glance, said: V('Đúng: soi gương trước khi đi! Còn một mẩu.', 'Right: a look in the mirror before leaving! One left.') },
      { line: 'rv_s70_happy', words: ['样子'], need: 'happy', meant: LINE_B.happy, said: V('', '') },
    ],
  })),
  rv_s70b_hear2: inshop(heard(XIAO, hearFour({
    row: LOOKS, calls: LOOK_CALLS, next: 'rv_s70b_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc to mấy mẩu giấy. Nghe rồi tới đúng hình!', 'Xiaoman reads the notes aloud. Listen, and go to the right picture!'),
    after: V('Tiểu Mãn soi gương, cười một cái thật tươi.', 'Xiaoman looks in the mirror and gives it a great big smile.'),
  }))),
  rv_s70b_say: inshop(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['请', '给', '我', '厚', '外套', '换', '条', '细', '进', '门', '前', '先', '脱'], whole: true, next: 'rv_s70b_ink2',
    after: V('Cô bán hàng nhờ bạn ghi sổ đặt hàng.', 'The clothier asks you to write up the order book.'), rounds: ASKS_B,
  }))),
  rv_s70b_ink2: inshop(mend({
    who: 'tripitaka', words: ['轻', '镜子', '样子', '脱'], hide: true, next: 'rv_s70b_orders',
    get only() { return { 轻: PARTS.轻, 镜: PARTS.镜, 样: PARTS.样, 脱: PARTS.脱 }; },
    holes: [
      { hz: '很轻', at: 1, caption: V('rất nhẹ', 'very light'), line: '轻' },
      { hz: '镜子', at: 0, caption: V('cái gương', 'a mirror'), line: '镜子' },
      { hz: '样子', at: 0, caption: V('dáng vẻ', 'a look'), line: '样子' },
      { hz: '脱下', at: 0, caption: V('cởi ra', 'take off'), line: '脱' },
    ],
    say: i => [V('Viết vào sổ, từ trí nhớ! “Rất NHẸ”: chữ cuối, 轻.', 'From memory, into the book! “Very LIGHT”: the last character, 轻.'), V('“Cái GƯƠNG”: chữ đầu, 镜.', '“A MIRROR”: the first character, 镜.'), V('“DÁNG vẻ”: chữ đầu, 样.', '“A LOOK”: the first character, 样.'), V('“CỞI ra”: chữ đầu, 脱.', '“TAKE off”: the first character, 脱.')][i],
    after: V('Sổ xong. Giờ kiểm lại từng đơn vải.', 'The book is done. Now check the cloth orders.'),
  })),
  rv_s70b_orders: inshop(finishing(ORDERS, {
    who: 'sandy', name: () => V('Đơn đặt vải', 'The cloth orders'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['厚', '粗', '细', '轻'], next: 'rv_s70b_hook', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Dày mỏng là một chuyện, nặng nhẹ là chuyện khác!', 'How thick is one question, and how heavy is another!'),
  })),
  rv_s70b_hook: inshop(unhook),
  rv_s70b_pig: inshop(readable(lies({
    words: ['厚', '细', '轻', '镜子'], next: 'rv_s70b_end',
    say: V('Lượt hai: Bát Giới đọc đơn hàng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads out the orders. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thử chiếc áo phồng, lăn tròn ra khỏi cửa.', 'Pigsy tries on the puffy coat, and rolls out of the door.'),
    rounds: [
      { line: lineOf('rv_s70_thick'), honest: true, words: ['厚'], no: V('Tuyết rơi và áo dày cộp: 穿厚衣服 khớp rồi!', 'Snow and a fat coat: 穿厚衣服 fits!'), scene: () => show('ufthick', 1.4, .1, .95) },
      { line: lineOf('rv_s70_fine'), honest: false, words: ['细'], no: V('Đây là sợi dây to tướng, đâu phải 切得很细!', 'That is a fat cord, and nothing 切得很细!'), scene: () => show('ufcoarse', 1.4, .1, .95) },
      { line: lineOf('rv_s70_light'), honest: true, words: ['轻'], no: V('Một tay nâng cả thùng: 很轻 khớp rồi!', 'The case is up with one hand: 很轻 fits!'), scene: () => show('ufbox', 1.4, .1, .95) },
      { line: lineOf('rv_s70_glance'), honest: false, words: ['镜子'], no: V('Đây là người đang cởi giày, có soi gương đâu!', 'This is somebody taking shoes off, and nobody is at a mirror!'), scene: () => show('ufshoesoff', 1.4, .1, .95) },
    ],
  }))),
  rv_s70b_end: inshop({
    who: 'wukong', read: true, apart: true, next: 'rv_s70c_intro', watch: () => ROOM, card: () => wonCard(MIRROR_B, g),
    enter: () => { show('ufbadge', -2.7, -3.8, .95); shopkeeper(-.2, -2.7, { r: .2, mood: 'cheer' }); xiao(1.6, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...MIRROR_B); sfx.win(); },
    say: V('Phù hiệu lộ ra rồi! Nó là của ai? Chiếc áo cũ còn giữ một cái tên ở bên trong. Nghỉ ở đây hay đi tiếp?', 'The badge is in sight! Whose is it? The old coat still keeps a name inside. Rest here, or go on?'),
  }),
};

// ---- Chapter 70C: A name sewn inside ------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  helper: one(0, 'ufhelper', 'Một chàng trai bê thùng giúp bà cụ: 热情的小伙子.', 'A young man carries a box for an old lady: 热情的小伙子.', .9),
  suit: one(1, 'ufsuit', 'Một người mặc vest, thắt cà vạt: 穿了西装，真帅.', 'Somebody in a suit and tie: 穿了西装，真帅.', .9),
  spare: spare(2),
  girl: one(3, 'ufgirl', 'Một cô gái cười tươi bên cửa nhà: 爱笑的姑娘.', 'A smiling girl beside her front door: 爱笑的姑娘.', .9),
};
const LINE_C = {
  handsome: V('他今天穿了西装，看起来真帅: trông BẢNH thật.', '他今天穿了西装，看起来真帅: he looks really SMART.'),
  girl: V('那个爱笑的姑娘是我的新邻居: CÔ GÁI hay cười.', '那个爱笑的姑娘是我的新邻居: the smiling GIRL.'),
  lad: V('那个小伙子非常热情: CHÀNG TRAI nhiệt tình.', '那个小伙子非常热情: the warm-hearted YOUNG MAN.'),
  haircut: V('我的头发太长了，周末要去理发: đi CẮT TÓC.', '我的头发太长了，周末要去理发: off for a HAIRCUT.'),
  hang: V('请把外套挂在门后的衣架上: TREO áo lên.', '请把外套挂在门后的衣架上: HANG the coat up.'),
  wipe: V('他把桌子擦得很干净: LAU bàn.', '他把桌子擦得很干净: he WIPED the table.'),
};
const CALLS_C: Call[] = [
  { need: 'girl', words: ['姑娘'], short: 'rv_s70_girl', full: 'rv_s70_girl_not', meant: LINE_C.girl },
  { need: 'suit', words: ['帅'], short: 'rv_s70_handsome', full: 'rv_s70_handsome_not', meant: LINE_C.handsome },
  { need: 'helper', words: ['小伙子'], short: 'rv_s70_lad', full: 'rv_s70_lad_not', meant: LINE_C.lad },
];
const CHORES: Row = {
  spare: spare(0),
  wipe: one(1, 'ufwipe', 'Một bàn tay cầm khăn trên mặt bàn: 把桌子擦干净.', 'A hand with a cloth on a table: 把桌子擦干净.', .9),
  hair: one(2, 'uflonghair', 'Tóc dài quá vai, cái kéo đang chờ: 要去理发.', 'Hair down past the shoulders, and scissors waiting: 要去理发.', .9),
  hanger: one(3, 'ufhanger', 'Chiếc áo treo sau cánh cửa: 把外套挂起来.', 'A coat hung up behind a door: 把外套挂起来.', .9),
};
const CHORE_CALLS: Call[] = [
  { need: 'hair', words: ['理发'], short: 'rv_s70_haircut', full: 'rv_s70_haircut_not', meant: LINE_C.haircut },
  { need: 'hanger', words: ['挂'], short: 'rv_s70_hang', full: 'rv_s70_hang_not', meant: LINE_C.hang },
  { need: 'wipe', words: ['擦'], short: 'rv_s70_wipe', full: 'rv_s70_wipe_not', meant: LINE_C.wipe },
];

let turnC = 0;
const askC = (): void => { shopkeeper(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['ufsunhat', 'ufqglass', 'uflonghair'] as const)[turnC] ?? 'uflonghair', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['ufhanger', 'uflglass', 'uflchair'], 'uftangle');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['请把', '别把'], ['帽子', '蛋糕'], ['挂起来', '吃下去']], want: ['请把', '帽子', '挂起来'], about: ['请', '帽子', '挂'], line: lineOf('rv_s70_ask_hang'), does: actC,
    say: V('Khách đội mũ ngồi chờ cắt tóc. Nói: HÃY TREO CÁI MŨ LÊN.', 'A customer waits for a haircut with a hat on. Say: PLEASE HANG UP THE HAT.'), said: V('Cái mũ yên vị trên móc. Gương thì mờ tịt.', 'The hat sits on its hook. But the mirror is all steamed up.'),
    gag: got => told(got.join(''), `${{ 请把: 'Hãy', 别把: 'Đừng' }[got[0]]} ${{ 挂起来: 'treo', 吃下去: 'ăn' }[got[2]]} ${{ 帽子: 'cái mũ', 蛋糕: 'cái bánh' }[got[1]]}.`, `${{ 请把: 'Please', 别把: 'Do not' }[got[0]]} ${{ 挂起来: 'hang up', 吃下去: 'swallow' }[got[2]]} the ${{ 帽子: 'hat', 蛋糕: 'cake' }[got[1]]}.`, [
      V('Cái mũ vẫn trên đầu, tóc khỏi cắt luôn. HÃY là 请.', 'The hat stays on, and there goes the haircut. PLEASE is 请.'), V('Cái bánh treo trên móc, Bát Giới nhảy với theo. CÁI MŨ là 帽子.', 'The cake hangs on the hook, and Pigsy jumps for it. A HAT is 帽子.'), V('Ợ! Một cái mũ trong bụng thì ai đội? TREO là 挂.', 'Burp! Who can wear a hat that is in a stomach? To HANG is 挂.')], got, ['请把', '帽子', '挂起来']) },
  { slots: [['请把', '别把'], ['镜子', '月亮'], ['擦干净', '擦脏']], want: ['请把', '镜子', '擦干净'], about: ['请', '镜子', '擦'], line: lineOf('rv_s70_ask_wipe'), does: actC,
    say: V('Khách không thấy mặt mình đâu. Nói: HÃY LAU SẠCH CÁI GƯƠNG.', 'The customer cannot find their own face. Say: PLEASE WIPE THE MIRROR CLEAN.'), said: V('Gương sáng choang, ai cũng thấy mình. Giờ tới tóc.', 'The mirror shines, and everybody can see. Now for the hair.'),
    gag: got => told(got.join(''), `${{ 请把: 'Hãy', 别把: 'Đừng' }[got[0]]} lau ${{ 镜子: 'cái gương', 月亮: 'mặt trăng' }[got[1]]} cho ${{ 擦干净: 'sạch', 擦脏: 'bẩn' }[got[2]]}.`, `${{ 请把: 'Please', 别把: 'Do not' }[got[0]]} wipe the ${{ 镜子: 'mirror', 月亮: 'moon' }[got[1]]} ${{ 擦干净: 'clean', 擦脏: 'dirty' }[got[2]]}.`, [
      V('Gương vẫn mờ, khách cắt nhầm tóc cho cái chổi. HÃY là 请.', 'Still steamed up: the barber nearly trims the broom. PLEASE is 请.'), V('Bát Giới bắc thang lên trời cầm theo giẻ. CÁI GƯƠNG là 镜子.', 'Pigsy sets off up a ladder with a rag. The MIRROR is 镜子.'), V('Gương đen sì như đáy nồi. SẠCH là 干净.', 'Now the mirror is as black as a pot. CLEAN is 干净.')], got, ['请把', '镜子', '擦干净']) },
  { slots: [['那个小伙子', '那只老虎'], ['要去', '不想'], ['理发', '发烧']], want: ['那个小伙子', '要去', '理发'], about: ['小伙子', '去', '理发'], line: lineOf('rv_s70_ask_cut'), does: actC,
    say: V('Giới thiệu khách cho bác thợ cạo. Nói: CHÀNG TRAI ĐÓ MUỐN ĐI CẮT TÓC.', 'Introduce the customer to the barber. Say: THAT YOUNG MAN WANTS TO GO FOR A HAIRCUT.'),
    gag: got => told(got.join(''), `${{ 那个小伙子: 'Chàng trai đó', 那只老虎: 'Con hổ đó' }[got[0]]} ${{ 要去: 'muốn đi', 不想: 'không muốn' }[got[1]]} ${{ 理发: 'cắt tóc', 发烧: 'sốt' }[got[2]]}.`, `${{ 那个小伙子: 'That young man', 那只老虎: 'That tiger' }[got[0]]} ${{ 要去: 'wants to go for', 不想: 'does not want' }[got[1]]} ${{ 理发: 'a haircut', 发烧: 'a fever' }[got[2]]}.`, [
      V('Con hổ leo lên ghế, cả tiệm trốn sạch. CHÀNG TRAI là 小伙子.', 'The tiger climbs into the chair, and the shop empties. A YOUNG MAN is 小伙子.'), V('Chàng trai đứng bật dậy đi về. MUỐN ĐI là 要去.', 'The young man jumps up and leaves. WANTS TO GO is 要去.'), V('Bác sờ trán rồi gọi bác sĩ. CẮT TÓC là 理发.', 'The barber feels the forehead and calls a doctor. A HAIRCUT is 理发.')], got, ['那个小伙子', '要去', '理发']) },
];

const CORNERS: Spot<'chair' | 'hook' | 'glass' | 'table'>[] = [
  { k: 'chair', x: -4.2, open: 'ufqchair', full: 'uflchair', is: V('Đây là ghế cắt tóc.', 'This is the barber’s chair.') },
  { k: 'hook', x: -1.4, open: 'ufqhook', full: 'uflhook', is: V('Đây là móc treo áo.', 'This is the coat hook.') },
  { k: 'glass', x: 1.4, open: 'ufqglass', full: 'uflglass', is: V('Đây là tấm gương.', 'This is the mirror.') },
  { k: 'table', x: 4.2, open: 'ufqtable', full: 'ufltable', is: V('Đây là cái bàn để kính.', 'This is the table with the spectacles.') },
];
const HELPING: Told<'chair' | 'hook' | 'glass' | 'table'>[] = [
  { need: 'chair', key: 'rv_s70_to_chair', words: ['小伙子', '理发'], meant: V('请让那个小伙子坐下理发: mời CHÀNG TRAI ngồi CẮT TÓC.', '请让那个小伙子坐下理发: seat the YOUNG MAN for a HAIRCUT.'), said: V('Đúng: chàng trai đã ngồi vào ghế! Tiếp theo.', 'Right: he is in the chair! Next.') },
  { need: 'glass', key: 'rv_s70_to_glass', words: ['擦'], meant: V('请把镜子擦一擦: LAU cái gương.', '请把镜子擦一擦: WIPE the mirror.'), said: V('Đúng: gương sáng rồi! Tiếp theo.', 'Right: the mirror shines! Next.') },
  { need: 'hook', key: 'rv_s70_to_hook', words: ['挂'], meant: V('请把外套挂起来: TREO áo khoác lên.', '请把外套挂起来: HANG UP the coat.'), said: V('Đúng: áo đã lên móc! Còn một việc.', 'Right: the coat is on the hook! One job left.') },
  { need: 'table', key: 'rv_s70_to_table', words: ['姑娘'], meant: V('那个姑娘在找她的眼镜: CÔ GÁI đang tìm kính.', '那个姑娘在找她的眼镜: the GIRL is looking for her glasses.'), said: V('', '') },
];

/** The coat opens, and there is a name sewn inside. It asks for no new word, so it counts for none. */
const inside: Step = {
  who: 'villager', name: () => XIAO, label: V('Mở vạt áo cũ', 'Open the old coat'), next: 'rv_s70c_pig', apart: true, watch: () => FOUR,
  say: V('Tiệm gọn gàng rồi. Tiểu Mãn cầm chiếc áo cũ, chưa dám mở. Bạn mở giúp bạn ấy nhé!', 'The shop is tidy. Xiaoman holds the old coat and does not quite dare to open it. Open it for her!'),
  after: V('Một miếng vải thêu bên trong: 小满 và 奶奶!', 'A patch is sewn inside, and it says 小满 and 奶奶!'),
  enter: () => { clearCloth(); clearProps(); show('ufhanger', 0, -1.9, 1.3); xiao(-3.6, -1.2, { r: .5 }); shopkeeper(3.8, -1.4, { r: -.5 }); place(-2.6, 4.6); },
  go: (): Target[] => [{ x: 0, z: .5, reach: 1.4, y: 3.3, id: 'open', button: V('Mở vạt áo', 'Open the coat'), act: () => { clearCloth(); show('ufinside', 0, -1.9, 1.3); xiao(-3.6, -1.2, { r: .5, mood: 'cheer' }); shopkeeper(3.8, -1.4, { r: -.5, mood: 'cheer' }); burst(0, 1.6, -1.2, 34, [0xf2c14e, 0xffffff, 0xe0584a]); solved(lineOf('rv_s70_inside')); } }],
};

const THREE: Record<string, Step> = {
  rv_s70c_intro: inshop(halves(tell({
    who: 'villager', name: () => CLOTHIER, line: () => 'rv_s70_meet', next: 'rv_s70c_teach1', watch: ROOM,
    enter: () => { fresh(); show('ufqchair', -2.8, -4, .95); shopkeeper(-.4, -2.7, { r: .2, mood: 'wave' }); lad(1.4, -2.5, { r: -.4 }); girl(3, -2.9, { r: -.5 }); place(4.9, .7); },
    text: () => V('Cô bán hàng kiêm luôn nghề cắt tóc. Khách vào: một chàng trai và một cô gái. “我给你介绍一下，这个小伙子是来理发的。”', 'The clothier cuts hair as well. In come two customers, a young man and a girl. “我给你介绍一下，这个小伙子是来理发的。”'),
  }))),
  rv_s70c_teach1: inshop(teach({
    who: 'sandy', next: 'rv_s70c_signs',
    list: [
      { ch: '帅', word: '帅', say: V('Bên phải là 巾 cái khăn: 帅, BẢNH, ĐẸP TRAI!', 'On the right is 巾, a scarf: 帅, SMART and handsome!'), does: alone('ufsuit') },
      { ch: '姑', word: '姑娘', only: PARTS.姑, say: V('女 người nữ ở bên trái. Viết 古: 姑. 姑 + 娘: CÔ GÁI!', '女, a woman, is on the left. Write 古: 姑. 姑 + 娘: a GIRL!'), does: alone('ufgirl') },
      { ch: '伙', word: '小伙子', say: V('亻 người + 火 lửa: 伙, bạn bè. 小伙子: CHÀNG TRAI!', '亻, a person, + 火, fire: 伙, a fellow. 小伙子: a YOUNG MAN!'), does: alone('ufhelper') },
    ],
    after: V('姑娘 và 小伙子: hai cách gọi thân thiện.', '姑娘 and 小伙子: two friendly ways to speak of somebody.'),
  })),
  rv_s70c_signs: inshop(impostor({
    who: 'sandy', words: ['帅', '姑娘', '小伙子', '老虎', '月亮', '蛋糕'], next: 'rv_s70c_hear1',
    say: V('Bát Giới dán tên lên phiếu chờ. Tấm nào dán sai?', 'Pigsy sticks the names on the waiting tickets. Which one is wrong?'),
    after: V('Phiếu đúng cả. Nghe cô bán hàng giới thiệu khách!', 'The tickets are right. Now hear the clothier introduce people!'),
    rounds: [
      { said: V('Đúng! Cô gái cười tươi là 姑娘. Thêm lượt nữa.', 'Right! The smiling girl is a 姑娘. Once more.'), stands: [
        { hz: '老虎', under: thing('ufgirl', .9), lies: true, truth: '姑娘', words: ['老虎', '姑娘'] },
        { hz: '帅', under: thing('ufsuit', .9), no: V('Mặc vest bảnh bao: 帅 đúng rồi.', 'A smart suit: 帅 is right.'), words: ['帅'] },
        { hz: '小伙子', under: thing('ufhelper', .9), no: V('Chàng trai bê thùng: 小伙子 đúng rồi.', 'The young man with the box: 小伙子 is right.'), words: ['小伙子'] },
      ] },
      { said: V('Đúng! Chàng trai giúp bà cụ là 小伙子. Lượt cuối.', 'Right! The one who helps the old lady is a 小伙子. Last one.'), stands: [
        { hz: '月亮', under: thing('ufhelper', .9), lies: true, truth: '小伙子', words: ['月亮', '小伙子'] },
        { hz: '姑娘', under: thing('ufgirl', .9), no: V('Cô gái bên cửa: 姑娘 đúng rồi.', 'The girl by the door: 姑娘 is right.'), words: ['姑娘'] },
        { hz: '帅', under: thing('ufsuit', .9), no: V('Bộ vest và cà vạt: 帅 đúng rồi.', 'Suit and tie: 帅 is right.'), words: ['帅'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '小伙子', under: thing('ufhelper', .9), no: V('Nhiệt tình giúp đỡ: 小伙子 đúng rồi.', 'Eager to help: 小伙子 is right.'), words: ['小伙子'] },
        { hz: '蛋糕', under: thing('ufsuit', .9), lies: true, truth: '帅', words: ['蛋糕', '帅'] },
        { hz: '姑娘', under: thing('ufgirl', .9), no: V('Cô hàng xóm mới: 姑娘 đúng rồi.', 'The new neighbour: 姑娘 is right.'), words: ['姑娘'] },
      ] },
    ],
  })),
  rv_s70c_hear1: inshop(heard(CLOTHIER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s70c_ink1', name: () => CLOTHIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô bán hàng kể về khách quen. Nghe rồi tới đúng hình!', 'The clothier tells you about her regulars. Listen, and go to the right picture!'),
    after: V('Nghe qua là biết ai với ai!', 'One hearing, and you know who is who!'),
  }))),
  rv_s70c_ink1: inshop(mend({
    who: 'tripitaka', words: ['帅', '姑娘', '小伙子'], trace: true, hide: true, next: 'rv_s70c_teach2',
    get only() { return { 姑: PARTS.姑, 娘: PARTS.娘 }; },
    holes: [
      { hz: '很帅', at: 1, caption: V('rất bảnh', 'very smart'), line: '帅' },
      { hz: '姑娘', at: [0, 1], caption: V('cô gái', 'a girl'), line: '姑娘' },
      { hz: '小伙子', at: 1, caption: V('chàng trai', 'a young man'), line: '小伙子' },
    ],
    say: i => [V('Nước gội đầu làm nhòe sổ hẹn! “Rất BẢNH”: chữ 帅.', 'Shampoo has splashed the appointment book! “Very SMART”: the character 帅.'), V('“CÔ GÁI”: viết 姑, rồi 娘.', '“A GIRL”: write 姑, then 娘.'), V('“CHÀNG TRAI”: chữ giữa, 伙.', '“A YOUNG MAN”: the middle character, 伙.')][i],
    after: V('Sổ hẹn đọc được rồi. Giờ tới việc trong tiệm!', 'The book can be read. Now for the jobs in the shop!'),
  })),
  rv_s70c_teach2: inshop(teach({
    who: 'tripitaka', next: 'rv_s70c_read',
    list: [
      { ch: '理', word: '理发', only: PARTS.理, say: V('王 ở bên trái. Viết 里: 理, sửa sang. 理发: CẮT TÓC!', '王 is on the left. Write 里: 理, to tidy. 理发: a HAIRCUT!'), does: alone('uflonghair') },
      { ch: '挂', word: '挂', only: PARTS.挂, say: V('扌 bàn tay ở bên trái. Viết 圭: 挂, TREO!', '扌, a hand, is on the left. Write 圭: 挂, to HANG!'), does: alone('ufhanger') },
      { ch: '擦', word: '擦', only: PARTS.擦, say: V('扌 bàn tay ở bên trái. Viết 察: nhìn kỹ mà 擦, LAU!', '扌, a hand, is on the left. Write 察: look closely and 擦, WIPE!'), does: alone('ufwipe') },
    ],
    after: V('理发, 挂, 擦: việc nào cũng dùng tay!', '理发, 挂, 擦: all of them work for your hands!'),
  })),
  rv_s70c_read: inshop(readTo({
    who: 'sandy', name: V('Bảng việc hôm nay', 'Today’s jobs'), label: GO, button: HERE, words: ['理发', '挂', '擦'], row: CHORES, next: 'rv_s70c_hear2',
    say: V('Ba việc trên bảng. Đọc từng việc: nó đi với hình nào?', 'Three jobs on the board. Read each one: which picture goes with it?'),
    after: V('Việc nào rõ việc nấy!', 'Every job is clear!'),
    notices: [
      { line: 'rv_s70_wipe', words: ['擦'], need: 'wipe', meant: LINE_C.wipe, said: V('Đúng: lau bàn! Việc tiếp theo.', 'Right: wiping the table! Next job.') },
      { line: 'rv_s70_haircut', words: ['理发'], need: 'hair', meant: LINE_C.haircut, said: V('Đúng: tóc dài quá rồi! Còn một việc.', 'Right: that hair is far too long! One job left.') },
      { line: 'rv_s70_hang', words: ['挂'], need: 'hanger', meant: LINE_C.hang, said: V('', '') },
    ],
  })),
  rv_s70c_hear2: inshop(heard(XIAO, hearFour({
    row: CHORES, calls: CHORE_CALLS, next: 'rv_s70c_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc bảng việc. Nghe rồi tới đúng hình!', 'Xiaoman reads out the jobs. Listen, and go to the right picture!'),
    after: V('Nghe là làm được ngay!', 'You hear it, and you can do it!'),
  }))),
  rv_s70c_say: inshop(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['请', '把', '帽子', '挂', '起来', '镜子', '擦', '干净', '那个', '小伙子', '要', '去', '理发'], whole: true, next: 'rv_s70c_ink2',
    after: V('Tiệm sạch, khách gọn. Ghi nốt sổ hẹn nào!', 'The shop is clean and the customers are neat. Finish the appointment book!'), rounds: ASKS_C,
  }))),
  rv_s70c_ink2: inshop(mend({
    who: 'tripitaka', words: ['理发', '挂', '擦', '姑娘'], hide: true, next: 'rv_s70c_corners',
    get only() { return { 理: PARTS.理, 挂: PARTS.挂, 擦: PARTS.擦, 娘: PARTS.娘 }; },
    holes: [
      { hz: '理发', at: 0, caption: V('cắt tóc', 'a haircut'), line: '理发' },
      { hz: '挂上', at: 0, caption: V('treo lên', 'hang up'), line: '挂' },
      { hz: '擦干净', at: 0, caption: V('lau sạch', 'wipe clean'), line: '擦' },
      { hz: '姑娘', at: 1, caption: V('cô gái', 'a girl'), line: '姑娘' },
    ],
    say: i => [V('Viết sổ hẹn từ trí nhớ! “CẮT tóc”: chữ đầu, 理.', 'The appointment book, from memory! “A HAIRCUT”: the first character, 理.'), V('“TREO lên”: chữ đầu, 挂.', '“HANG up”: the first character, 挂.'), V('“LAU sạch”: chữ đầu, 擦.', '“WIPE clean”: the first character, 擦.'), V('“Cô GÁI”: chữ cuối, 娘.', '“A GIRL”: the last character, 娘.')][i],
    after: V('Sổ xong. Giờ đón khách thật!', 'The book is done. Now for the real customers!'),
  })),
  rv_s70c_corners: inshop(heard(CLOTHIER, filling(CORNERS, HELPING, {
    label: V('Nghe rồi tới đúng chỗ', 'Listen and go to the right corner'), words: ['小伙子', '理发', '挂', '擦', '姑娘'], next: 'rv_s70c_inside', button: V('Chỗ này', 'Here'), slip: 'uftangle',
    say: V('Bốn góc tiệm: ghế, móc, gương, bàn. Cô bán hàng nhờ từng việc. Nghe rồi tới đúng chỗ!', 'Four corners of the shop: chair, hook, mirror and table. The clothier asks for one thing at a time. Listen, and go there!'),
    oops: V('Cả tiệm rối tung lên! Nghe lại nhé.', 'The whole shop gets into a tangle! Listen again.'), after: V('Việc nào cũng xong. Chiếc áo cũ đang chờ trên móc.', 'Every job is done. The old coat waits on its hook.'),
  }))),
  rv_s70c_inside: inshop(inside),
  rv_s70c_pig: inshop(readable(lies({
    words: ['帅', '小伙子', '理发', '挂'], next: 'rv_s70c_film',
    say: V('Lượt hai: Bát Giới kể chuyện trong tiệm. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy tells what goes on in the shop. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi cắt tóc, mà cả đầu có ba sợi.', 'Pigsy asks for a haircut, with all of three hairs on his head.'),
    rounds: [
      { line: lineOf('rv_s70_handsome'), honest: true, words: ['帅'], no: V('Vest và cà vạt: 穿了西装 khớp rồi!', 'A suit and a tie: 穿了西装 fits!'), scene: () => show('ufsuit', 1.4, .1, .95) },
      { line: lineOf('rv_s70_lad'), honest: false, words: ['小伙子'], no: V('Đây là cô gái bên cửa, đâu phải 那个小伙子!', 'This is the girl by the door, and not 那个小伙子!'), scene: () => show('ufgirl', 1.4, .1, .95) },
      { line: lineOf('rv_s70_haircut'), honest: true, words: ['理发'], no: V('Tóc dài và cái kéo: 要去理发 khớp rồi!', 'Long hair and scissors: 要去理发 fits!'), scene: () => show('uflonghair', 1.4, .1, .95) },
      { line: lineOf('rv_s70_hang'), honest: false, words: ['挂'], no: V('Đây là bàn đang được lau, có treo áo đâu!', 'This is a table being wiped, and nobody is hanging a coat!'), scene: () => show('ufwipe', 1.4, .1, .95) },
    ],
  }))),
  rv_s70c_film: inshop(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s70_family', next: 'rv_s70c_end', watch: ROOM,
    enter: () => { show('ufinside', -2.7, -3.8, .95); xiao(-.1, -2.7, { r: -.3, mood: 'wave' }); shopkeeper(1.8, -2.6, { r: -.4 }); place(4.9, .7); sfx.good(); later(1.8, () => { spread.delete('ufinside'); show('ufthree', -2.7, -3.9, 1); burst(-2.7, 1.4, -3.4, 34, [0xf2c14e, 0x2f78c4, 0x2f9a4a]); }); },
    text: () => V('Tiểu Mãn lật tấm phù hiệu. Mặt sau thêu ba con cá, to, vừa và nhỏ: ba đời người đưa thư. Con cá nhỏ nhất khuyết một miếng ở đuôi. “这是奶奶的牌子，上面有三条鱼。”', 'Xiaoman turns the badge over. Three fish are stitched on the back, big, middle and small: three generations of letter carriers. The smallest has a little piece missing from its tail. “这是奶奶的牌子，上面有三条鱼。”'),
  }))),
  rv_s70c_end: inshop({
    who: 'wukong', read: true, apart: true, watch: () => ROOM, card: () => wonCard(MIRROR_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s70a_intro') }],
    enter: () => { show('ufthree', -2.7, -3.9, 1); xiao(-.1, -2.7, { r: .2, mood: 'cheer' }); shopkeeper(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MIRROR_C); sfx.win(); later(.6, () => say(lineOf('rv_s70_three'))); },
    say: V('Tấm phù hiệu là của bà nội Tiểu Mãn. Ba đời nhà bạn ấy đều đưa thư. Hôm khác mình đi gặp bà nhé!', 'The badge was Xiaoman’s grandmother’s. Three generations of her family have carried the letters. Another day, let’s go and meet her!'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s70a_intro'], [TWO, 'rv_s70b_intro'], [THREE, 'rv_s70c_intro']] as const) onMeadow(steps, from, V('Nhân chứng trong gương', 'The witness in the mirror'));
