// A forest on the wire (design/stage-86-plan.md): Stage 86, the thirty-third of Land 4 (HSK 4).
// Chapter 86A finds three trees and one leaf from a drawing, chapter 86B plants, protects and tells a living branch from a dead one, and chapter 86C follows the light over fallen leaves to a fish that points down the river.
import { muted, say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** 种 as zhòng, to plant. Alone, 种 is zhǒng, a kind (HSK 3), and has a record of its own. */
export const PLANT = '种:hsk4_0954';
/** The new words of the three chapters (20 HSK 4 entries). */
export const GROVE_A = ['大自然', '自然', '森林', '树林', '棵', '植物', '叶子'];
export const GROVE_B = [PLANT, '鲜花', '保护', '身', '活', '生命', '死'];
export const GROVE_C = ['落', '光', '亮', '吸引', '少见', '多数'];

type Both = ReturnType<typeof V>;
const RANGER = V('Cô kiểm lâm', 'The ranger'), XIAO = V('Tiểu Mãn', 'Xiaoman'), KEEPER = V('Bác làm vườn', 'The gardener');

/** In the wood under the relay line. day: how bright it is there, 1 at noon. */
const wood = (day: number) => (s: Step): Step => { const { enter } = s; return at('grove')(Object.assign(s, { enter: () => { hour(day); enter?.(); } })); };
const noon = wood(.8), garden = wood(1), early = wood(.35);
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const ranger: Put = (x, z, more = {}) => put('ranger', x, z, more), xiao: Put = (x, z, more = {}) => put('likeness', x, z, more), keeper: Put = (x, z, more = {}) => put('gardener', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down with a paper sapling when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'lnsapling', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** One question about three things that stand there. want: which one is true. no: why each of the others is not. */
interface Look { line: string; say: Both; things: readonly (readonly [string, Thing])[]; want: string; no: Record<string, Both>; said?: Both; /** What is heard when it is found. */ found: string }
const LOOK_X = [-3.2, 0, 3.2], THREE_UP: typeof FOUR = { ...FOUR, y: 2, d: 10, tall: { y: 1.4, d: 15.4 } };
/** The player looks at three things and goes to the true one. It asks for no word, so it counts for none. slip: what a wrong choice turns into. */
const looking = (list: readonly Look[], o: Pick<Step, 'name' | 'label' | 'next' | 'after'> & { button: Both; glad: () => void; sign?: Thing; slip?: Thing }): Step => {
  let r = 0, still = false;
  const stand = (what: Thing, i: number): void => { spread.set(what, { x: LOOK_X[i], z: -.7, y: .3, size: 1.12 }); };
  const lay = (): void => { clearCloth(); clearProps(); if (o.sign) spread.set(o.sign, { x: 0, z: -3.2, y: 2.7, size: 1 }); list[r].things.forEach(([, what], i) => stand(what, i)); };
  const back = (): void => { still = false; lay(); place(0, 4.1); q.look = 0; paint(); };
  const target = ([id, what]: readonly [string, Thing], i: number): Target => {
    const v = list[r], here = { x: LOOK_X[i], z: 1.1, reach: 1.3, y: 3.9, id, button: o.button };
    if (id !== v.want) return { ...here, no: v.no[id], act: () => { if (!o.slip) return; still = true; spread.delete(what); stand(o.slip, i); burst(LOOK_X[i], 1.6, -.4, 26, GREY); later(2.6, back); } };
    return { ...here, act: () => {
      clearCloth(); clearProps(); show(what, 0, -1.9, 1.1); o.glad(); burst(0, 2, -1.2, 34, GOLD);
      if (r === list.length - 1) { solved(lineOf(v.found)); return; }
      still = true; nextRound(v.said!); say(lineOf(v.found)); q.t = -3.2; later(3.2, () => { r++; back(); });
    } };
  };
  return { who: 'villager', name: o.name, label: o.label, next: o.next, after: o.after, apart: true, hear: true, watch: () => THREE_UP, get line() { return lineOf(list[r].line); },
    say: () => { const t = list[r].say, zh = lineOf(list[r].line); return muted ? V(`${t.vi} Đọc nhé: ${zh}`, `${t.en} Read it: ${zh}`) : t; }, enter: () => { r = 0; back(); }, go: () => still ? [] : list[r].things.map(target) };
};

// ---- Chapter 86A: One tree at a time --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  birds: one(0, 'lnbirds', 'Ba con chim, ba cái cây, và nốt nhạc: 小鸟在唱歌.', 'Three birds, three trees and notes: 小鸟在唱歌.', .9),
  wild: one(1, 'lnwild', 'Núi, sông, chim, cá và một trái tim: 应该保护.', 'Mountains, a river, a bird, a fish and a heart: 应该保护.', .9),
  spare: spare(2),
  forest: one(3, 'lnforest', 'Hai người leo dốc giữa rất nhiều cây: 周末去爬山.', 'Two people climb a hill among many trees: 周末去爬山.', .9),
};
const LINE_A = {
  wild: V('我们应该保护大自然: cả THIÊN NHIÊN, núi sông muôn loài.', '我们应该保护大自然: all of NATURE.'),
  natural: V('我们要保护自然环境: môi trường TỰ NHIÊN.', '我们要保护自然环境: the NATURAL environment.'),
  forest: V('周末我们打算去森林公园爬山: công viên RỪNG.', '周末我们打算去森林公园爬山: a FOREST park.'),
  birds: V('小鸟在树林里高兴地唱歌: hót trong RỪNG CÂY.', '小鸟在树林里高兴地唱歌: they sing in the WOODS.'),
  onetree: V('我家门口有一棵大树: MỘT CÁI cây lớn.', '我家门口有一棵大树: ONE big tree.'),
  balcony: V('爸爸在阳台上种了很多植物: nhiều CÂY CẢNH.', '爸爸在阳台上种了很多植物: many PLANTS.'),
  yellow: V('树上的叶子都变黄了: LÁ đều vàng.', '树上的叶子都变黄了: the LEAVES are all yellow.'),
};
const CALLS_A: Call[] = [
  { need: 'forest', words: ['森林'], short: 'rv_s86_forest', full: 'rv_s86_forest_not', meant: LINE_A.forest },
  { need: 'birds', words: ['树林'], short: 'rv_s86_birds', full: 'rv_s86_birds_not', meant: LINE_A.birds },
  { need: 'wild', words: ['大自然'], short: 'rv_s86_wild', full: 'rv_s86_wild_not', meant: LINE_A.wild },
];
const SPOTS_A: Row = {
  yellow: one(0, 'lnyellow', 'Một cái cây đầy lá vàng: 秋天到了.', 'A tree full of yellow leaves: 秋天到了.', .9),
  natural: one(1, 'lnnatural', 'Một người bỏ rác vào thùng, cỏ hoa sạch sẽ: 保护环境.', 'Somebody puts litter in a bin among grass and flowers: 保护环境.', .9),
  onetree: one(2, 'lnonetree', 'Trước cửa nhà có đúng một cái cây to: 门口有一棵.', 'One big tree in front of a house: 门口有一棵.', .9),
  balcony: one(3, 'lnbalcony', 'Một ông bố trên ban công với bốn chậu cây: 在阳台上.', 'A dad on a balcony with four pots: 在阳台上.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'balcony', words: ['植物'], short: 'rv_s86_balcony', full: 'rv_s86_balcony_not', meant: LINE_A.balcony },
  { need: 'natural', words: ['自然'], short: 'rv_s86_natural', full: 'rv_s86_natural_not', meant: LINE_A.natural },
  { need: 'yellow', words: ['叶子'], short: 'rv_s86_yellow', full: 'rv_s86_yellow_not', meant: LINE_A.yellow },
  { need: 'onetree', words: ['棵'], short: 'rv_s86_onetree', full: 'rv_s86_onetree_not', meant: LINE_A.onetree },
];

let turnA = 0;
const askA = (): void => { ranger(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['lnforest', 'lnseqguard', 'lnyellow'] as const)[turnA] ?? 'lnyellow', 3.6, -.3, .7); };
const doA = acts(ranger, () => turnA, ['lnforest', 'lnseqguard', 'lnyellow']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们想去', '老虎想去'], ['森林', '洗手间'], ['走走', '睡觉']], want: ['我们想去', '森林', '走走'], about: ['想', '去', '森林', '走'], line: lineOf('rv_s86_ask_walk'), does: actA,
    say: V('Cô kiểm lâm hỏi các bạn đi đâu. Nói: CHÚNG TÔI MUỐN VÀO RỪNG DẠO MỘT CHÚT.', 'The ranger asks where you are going. Say: WE WANT TO GO FOR A WALK IN THE FOREST.'), said: V('Đúng! Cô ấy mở lối. Dưới chân có mầm cây nhỏ.', 'Right! She opens the way. There is a little tree at your feet.'),
    gag: got => told(got.join(''), `${{ 我们想去: 'Chúng tôi', 老虎想去: 'Con hổ' }[got[0]]} muốn vào ${{ 森林: 'rừng', 洗手间: 'nhà vệ sinh' }[got[1]]} ${{ 走走: 'dạo', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我们想去: 'We want', 老虎想去: 'The tiger wants' }[got[0]]} to go to the ${{ 森林: 'forest', 洗手间: 'toilet' }[got[1]]} to ${{ 走走: 'walk', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Con hổ xếp hàng trước bạn, tay cầm vé. CHÚNG TÔI là 我们.', 'The tiger queues in front of you with a ticket. WE is 我们.'), V('Chỗ ấy ba bước là hết đường. RỪNG là 森林.', 'Three steps, and that walk is over. A FOREST is 森林.'), V('Bát Giới trải chiếu ngay giữa lối. ĐI DẠO là 走走.', 'Pigsy rolls out his mat on the path. To take a WALK is 走走.')], got, ['我们想去', '森林', '走走']) },
  { slots: [['请保护', '请打扫'], ['这棵', '这条'], ['小树', '裤子']], want: ['请保护', '这棵', '小树'], about: ['保护', '棵', '树'], line: lineOf('rv_s86_ask_guard'), does: actA,
    say: V('Bát Giới sắp giẫm lên mầm cây. Nói: XIN HÃY BẢO VỆ CÁI CÂY NHỎ NÀY.', 'Pigsy is about to step on it. Say: PLEASE PROTECT THIS LITTLE TREE.'), said: V('Đúng! Bát Giới đứng một chân. Giờ nhìn lên cao.', 'Right! Pigsy stands on one leg. Now look up.'),
    gag: got => told(got.join(''), `Xin hãy ${{ 请保护: 'bảo vệ', 请打扫: 'quét dọn' }[got[0]]} ${{ 这棵: 'cái', 这条: 'chiếc' }[got[1]]} ${{ 小树: 'cây nhỏ', 裤子: 'quần' }[got[2]]} này.`, `Please ${{ 请保护: 'protect', 请打扫: 'sweep' }[got[0]]} ${{ 小树: 'this little tree', 裤子: 'these trousers' }[got[2]]}${{ 这棵: '', 这条: ', long and thin' }[got[1]]}.`, [
      V('Cái chổi bay tới, mầm cây hắt hơi. BẢO VỆ là 保护.', 'A broom arrives, and the sapling sneezes. To PROTECT is 保护.'), V('条 đếm cá, quần và sông. CÂY thì đếm bằng 棵.', '条 counts fish, trousers and rivers. TREES are counted with 棵.'), V('Cái quần mọc rễ, xin một bình nước. CÂY NHỎ là 小树.', 'The trousers take root and ask for water. A LITTLE TREE is 小树.')], got, ['请保护', '这棵', '小树']) },
  { slots: [['树上的', '杯子里的'], ['叶子', '鸡蛋'], ['变黄了', '生气了']], want: ['树上的', '叶子', '变黄了'], about: ['树', '叶子', '变'], line: lineOf('rv_s86_ask_leaf'), does: actA,
    say: V('Bức vẽ của người trực máy có màu vàng. Nói: LÁ TRÊN CÂY ĐÃ CHUYỂN VÀNG.', 'There is yellow in the operator’s drawing. Say: THE LEAVES ON THE TREE HAVE TURNED YELLOW.'),
    gag: got => told(got.join(''), `${{ 叶子: 'Lá', 鸡蛋: 'Quả trứng' }[got[1]]} ${{ 树上的: 'trên cây', 杯子里的: 'trong cốc' }[got[0]]} ${{ 变黄了: 'đã chuyển vàng', 生气了: 'nổi giận rồi' }[got[2]]}.`, `The ${{ 叶子: 'leaf', 鸡蛋: 'egg' }[got[1]]} ${{ 树上的: 'on the tree', 杯子里的: 'in the cup' }[got[0]]} ${{ 变黄了: 'has turned yellow', 生气了: 'is angry' }[got[2]]}.`, [
      V('Bạn soi cái cốc: chỉ có trà thôi. TRÊN CÂY là 树上.', 'You look into the cup: only tea. ON THE TREE is 树上.'), V('Chim mẹ nhìn bạn rất lạ. LÁ là 叶子.', 'A mother bird gives you a strange look. A LEAF is 叶子.'), V('Cả cành cây phồng má lên. CHUYỂN VÀNG là 变黄.', 'The whole branch puffs up its cheeks. To TURN YELLOW is 变黄.')], got, ['树上的', '叶子', '变黄了']) },
];

type Leaf = 'leaf' | 'plant' | 'tree' | 'green';
const LEAVES: Spot<Leaf>[] = [
  { k: 'green', x: -4.2, open: 'lnqgreen', full: 'lnlgreen', is: V('Đây là một chiếc lá xanh.', 'This is a green leaf.') },
  { k: 'tree', x: -1.4, open: 'lnqtree', full: 'lnltree', is: V('Đây là cái cây cao hơn người.', 'This is a tree, taller than a person.') },
  { k: 'leaf', x: 1.4, open: 'lnqleaf', full: 'lnlleaf', is: V('Đây là một chiếc lá vàng.', 'This is a yellow leaf.') },
  { k: 'plant', x: 4.2, open: 'lnqplant', full: 'lnlplant', is: V('Đây là chậu cây trên cái bàn.', 'This is a pot on a table.') },
];
const NAMED: Told<Leaf>[] = [
  { need: 'leaf', key: 'rv_s86_to_leaf', words: ['叶子'], meant: V('请找叶子，它是黄色的: chiếc LÁ màu VÀNG.', '请找叶子，它是黄色的: a YELLOW LEAF.'), said: V('Đúng: lá vàng, không phải lá xanh! Còn hai thứ.', 'Right: the yellow leaf, not the green one! Two left.') },
  { need: 'plant', key: 'rv_s86_to_plant', words: ['植物'], meant: V('请找植物，它在桌子上: CÂY trên bàn.', '请找植物，它在桌子上: the PLANT on the table.'), said: V('Đúng: chậu cây trên bàn! Còn một thứ.', 'Right: the plant on the table! One left.') },
  { need: 'tree', key: 'rv_s86_to_tree', words: ['棵'], meant: V('请找一棵树，它很高: MỘT CÁI cây cao.', '请找一棵树，它很高: ONE tall tree.'), said: V('', '') },
];

const count = (): Step => looking([{
  line: 'rv_s86_three', want: 'three', found: 'rv_s86_found', things: [['two', 'lngtwo'], ['dry', 'lngdry'], ['three', 'lngthree']],
  say: V('Bức vẽ của người trực máy có ba cái cây và một con sông. Đếm cho kỹ: chỗ nào khớp cả hai?', 'The operator drew three trees and a river. Count with care: which place fits both?'),
  no: { two: V('Có sông, nhưng chỉ có 两棵树. Cây giấy nhảy vào cho đủ ba, nhưng nó không có rễ!', 'There is a river, but only 两棵树. A paper sapling hops in to make three, and it has no roots!'), dry: V('Đúng là 三棵树, nhưng ở đây là đường đất, không có sông. Câu kia nói 河边!', 'It is 三棵树 indeed, but this is a dirt road with no river. The line says 河边!') },
}], {
  name: () => RANGER, label: V('Chỗ nào giống bức vẽ?', 'Which place is in the drawing?'), next: 'rv_s86a_pig', button: V('Đúng chỗ này', 'It is here'), sign: 'lndrawing', slip: 'lnsapling', glad: () => { ranger(-3.4, -1.3, { r: .4, mood: 'cheer' }); xiao(3.4, -1.3, { r: -.4, mood: 'cheer' }); },
  after: V('Ba cái cây, một con sông. Cây to nhất được buộc dây đỏ!', 'Three trees and one river. The biggest tree gets a red ribbon!'),
});

const ONE: Record<string, Step> = {
  rv_s86a_intro: noon(halves(tell({
    who: 'villager', name: () => RANGER, line: () => 'rv_s86_ear', next: 'rv_s86a_teach1', watch: ROOM,
    enter: () => { fresh(); show('lnear', -2.7, -3.1, 1.05); ranger(.1, -2.6, { r: -.3, mood: 'wave' }); xiao(1.9, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Rừng đã mọc trùm lên đường dây. Một dây leo xuyên qua cái máy nghe hình tai, lá nào cũng giữ một giọt nước.', 'The forest has grown over the relay line. A vine runs through the old ear-shaped receiver, and every leaf holds a drop of water.'),
  }))),
  rv_s86a_teach1: noon(teach({
    who: 'sandy', next: 'rv_s86a_signs',
    list: [
      { ch: '林', word: '树林', say: V('Một cây 木, rồi một cây 木 nữa: 林. 树 cây + 林: RỪNG CÂY!', 'One tree, 木, and one more: 林. 树, a tree, + 林: the WOODS!'), does: alone('lnbirds') },
      { ch: '森', word: '森林', only: PARTS.森, say: V('Một cây ở trên có sẵn. Viết 林 ở dưới: 森, ba cây! 森 + 林: RỪNG lớn!', 'One tree is there on top. Write 林 below: 森, three trees! 森 + 林: a big FOREST!'), does: alone('lnforest') },
      { ch: '自', word: '自然', say: V('Hình cái mũi, ai chỉ vào mình cũng chỉ mũi: 自, tự mình. 自 + 然: TỰ NHIÊN!', 'A nose, where people point to say “me”: 自, self. 自 + 然, so: NATURAL!'), does: alone('lnnatural') },
      { ch: '然', word: '大自然', only: PARTS.然, say: V('Góc trái có sẵn. Viết 犬 con chó, rồi 灬 lửa: 然. 大 lớn + 自然: cả THIÊN NHIÊN!', 'The corner is there. Write 犬, a dog, then 灬, fire: 然. 大, great, + 自然: all of NATURE!'), does: alone('lnwild') },
    ],
    after: V('Hai cây là 林, ba cây là 森. Càng đi càng rậm!', 'Two trees are 林 and three are 森. It gets thicker and thicker!'),
  })),
  rv_s86a_signs: noon(impostor({
    who: 'sandy', words: ['大自然', '自然', '森林', '树林', '工资', '粗心', '重点'], next: 'rv_s86a_hear1',
    say: V('Dây leo kéo mấy tấm biển trong rừng đi lung tung, mỗi lượt sai một biển. Biển nào?', 'The vine has pulled the signs of the wood about, and each time one is wrong. Which one?'),
    after: V('Biển về đúng chỗ rồi. Giờ lắng nghe khu rừng!', 'The signs are back. Now listen to the wood!'),
    rounds: [
      { said: V('Đúng! Chim hót giữa mấy cái cây là ở 树林. Thêm lượt nữa.', 'Right! Birds that sing among trees are in the 树林. Once more.'), stands: [
        { hz: '森林', under: thing('lnforest', .9), no: V('Rừng rậm trên dốc: 森林 đúng rồi.', 'Thick trees on a hill: 森林 is right.'), words: ['森林'] },
        { hz: '粗心', under: thing('lnbirds', .9), lies: true, truth: '树林', words: ['粗心', '树林'] },
        { hz: '大自然', under: thing('lnwild', .9), no: V('Núi, sông, chim, cá: 大自然 đúng rồi.', 'Mountains, a river, a bird, a fish: 大自然 is right.'), words: ['大自然'] },
      ] },
      { said: V('Đúng! Cây cối chen nhau trên dốc là 森林. Lượt cuối.', 'Right! Trees packed on a hill are a 森林. Last one.'), stands: [
        { hz: '工资', under: thing('lnforest', .9), lies: true, truth: '森林', words: ['工资', '森林'] },
        { hz: '自然', under: thing('lnnatural', .9), no: V('Cỏ hoa được giữ sạch: 自然 đúng rồi.', 'Grass and flowers, kept clean: 自然 is right.'), words: ['自然'] },
        { hz: '树林', under: thing('lnbirds', .9), no: V('Ba cái cây có chim: 树林 đúng rồi.', 'Three trees with birds: 树林 is right.'), words: ['树林'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '树林', under: thing('lnbirds', .9), no: V('Chim hót trên cây: 树林 đúng rồi.', 'Birds sing in the trees: 树林 is right.'), words: ['树林'] },
        { hz: '森林', under: thing('lnforest', .9), no: V('Đường mòn giữa rừng: 森林 đúng rồi.', 'A path through the trees: 森林 is right.'), words: ['森林'] },
        { hz: '重点', under: thing('lnwild', .9), lies: true, truth: '大自然', words: ['重点', '大自然'] },
      ] },
    ],
  })),
  rv_s86a_hear1: noon(heard(RANGER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s86a_ink1', name: () => RANGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô kiểm lâm nói vào cái máy hình tai. Nghe rồi tới đúng hình!', 'The ranger speaks into the ear-shaped receiver. Listen, and go to the right picture!'),
    after: V('Tai bạn thính hơn cả cái máy!', 'Your ears are better than the receiver!'),
  }))),
  rv_s86a_ink1: noon(mend({
    who: 'tripitaka', words: ['大自然', '自然', '森林', '树林'], trace: true, hide: true, next: 'rv_s86a_teach2',
    get only() { return { 然: PARTS.然, 森: PARTS.森 }; },
    holes: [
      { hz: '树林', at: 1, caption: V('rừng cây', 'the woods'), line: '树林' },
      { hz: '森林', at: 0, caption: V('rừng', 'a forest'), line: '森林' },
      { hz: '自然', at: 0, caption: V('tự nhiên', 'natural'), line: '自然' },
      { hz: '大自然', at: 2, caption: V('thiên nhiên', 'nature'), line: '大自然' },
    ],
    say: i => [V('Nước nhỏ lên bản đồ rừng, chữ nhoè hết! “RỪNG CÂY”: chữ cuối, 林.', 'Water has dripped on the map of the wood! “THE WOODS”: the last character, 林.'), V('“RỪNG”: chữ đầu, 森.', '“A FOREST”: the first character, 森.'), V('“TỰ NHIÊN”: chữ đầu, 自.', '“NATURAL”: the first character, 自.'), V('“THIÊN NHIÊN”: chữ cuối, 然.', '“NATURE”: the last character, 然.')][i],
    after: V('Bản đồ rõ rồi. Giờ nhìn từng cái cây một!', 'The map is clear. Now look at one tree at a time!'),
  })),
  rv_s86a_teach2: noon(teach({
    who: 'tripitaka', next: 'rv_s86a_read',
    list: [
      { ch: '棵', word: '棵', only: PARTS.棵, say: V('木 cái cây có sẵn. Viết 果 quả: 棵, từ dùng để ĐẾM CÂY. 一棵树, một cái cây!', '木, a tree, is there. Write 果, a fruit: 棵, the word that COUNTS TREES. 一棵树, one tree!'), does: alone('lnonetree') },
      { ch: '植', word: '植物', only: PARTS.植, say: V('木 cái cây có sẵn. Viết 直 thẳng: 植, dựng cây cho thẳng. 植 + 物 vật: THỰC VẬT!', '木, a tree, is there. Write 直, straight: 植, to set upright. 植 + 物, a thing: a PLANT!'), does: alone('lnbalcony') },
      { ch: '叶', word: '叶子', say: V('Cái miệng 口, và 十 mười: 叶, lá, đủ mười cái miệng để uống nắng. 叶 + 子: chiếc LÁ!', 'A mouth, 口, and 十, ten: 叶, ten little mouths that drink the sun. 叶 + 子: a LEAF!'), does: alone('lnyellow') },
    ],
    after: V('一棵树 là 植物, và trên cây có 叶子!', '一棵树 is a 植物, and there are 叶子 on it!'),
  })),
  rv_s86a_read: noon(readTo({
    who: 'sandy', name: V('Sổ của kiểm lâm', 'The ranger’s notebook'), label: GO, button: HERE, words: ['棵', '植物', '叶子'], row: SPOTS_A, next: 'rv_s86a_hear2',
    say: V('Sổ của cô kiểm lâm có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'There are three lines in the ranger’s notebook. Read each one: which picture is it about?'),
    after: V('Ba dòng, ba nơi có cây xanh!', 'Three lines, and three green places!'),
    notices: [
      { line: 'rv_s86_onetree', words: ['棵'], need: 'onetree', meant: LINE_A.onetree, said: V('Đúng: một cây to trước cửa! Dòng tiếp theo.', 'Right: one big tree by the door! Next line.') },
      { line: 'rv_s86_yellow', words: ['叶子'], need: 'yellow', meant: LINE_A.yellow, said: V('Đúng: lá mùa thu! Còn một dòng.', 'Right: autumn leaves! One left.') },
      { line: 'rv_s86_balcony', words: ['植物'], need: 'balcony', meant: LINE_A.balcony, said: V('', '') },
    ],
  })),
  rv_s86a_hear2: noon(heard(XIAO, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s86a_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn kể những gì nhìn thấy trên đường đưa thư. Nghe rồi tới đúng hình!', 'Xiaoman tells what there is to see on the post round. Listen, and go to the right picture!'),
    after: V('Lá xào xạc, bạn vẫn nghe ra từng câu!', 'The leaves rustle, and still you hear every line!'),
  }))),
  rv_s86a_say: noon(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['想', '去', '森林', '走', '保护', '棵', '树', '叶子', '变'], whole: true, next: 'rv_s86a_ink2',
    after: V('Lối vào rừng đã mở, mầm cây còn nguyên.', 'The way in is open, and the little tree is safe.'), rounds: ASKS_A,
  }))),
  rv_s86a_ink2: noon(mend({
    who: 'tripitaka', words: ['棵', '植物', '叶子', '大自然'], hide: true, next: 'rv_s86a_leaf',
    get only() { return { 棵: PARTS.棵, 植: PARTS.植, 然: PARTS.然 }; },
    holes: [
      { hz: '棵', at: 0, caption: V('từ đếm cây', 'counts trees'), line: '棵' },
      { hz: '植物', at: 0, caption: V('thực vật', 'a plant'), line: '植物' },
      { hz: '叶子', at: 0, caption: V('chiếc lá', 'a leaf'), line: '叶子' },
      { hz: '大自然', at: 2, caption: V('thiên nhiên', 'nature'), line: '大自然' },
    ],
    say: i => [V('Viết thẻ treo lên cây từ trí nhớ! Từ ĐẾM CÂY: 棵.', 'Write the tags for the trees from memory! The word that COUNTS TREES: 棵.'), V('“THỰC VẬT”: chữ đầu, 植.', '“A PLANT”: the first character, 植.'), V('“CHIẾC LÁ”: chữ đầu, 叶.', '“A LEAF”: the first character, 叶.'), V('“THIÊN NHIÊN”: chữ cuối, 然.', '“NATURE”: the last character, 然.')][i],
    after: V('Thẻ xong rồi. Người trực máy đang mô tả vài thứ!', 'The tags are ready. The operator is describing a few things!'),
  })),
  rv_s86a_leaf: noon(heard(V('Người trực máy', 'The operator'), filling(LEAVES, NAMED, {
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), words: ['叶子', '植物', '棵'], next: 'rv_s86a_count', button: V('Là cái này', 'It is this'), slip: 'lnsapling',
    say: V('Giọng người trực máy vọng qua dây leo. Nghe xem cần tìm gì, để ý cả màu lẫn chỗ!', 'The operator’s voice comes through the vine. Listen for what is wanted, its colour and its place!'),
    oops: V('Một cây giấy nhảy ra nhận vơ. Nghe lại nhé.', 'A paper sapling hops out and says it is the one. Listen again.'), after: V('Đủ cả ba! Giờ tìm chỗ trong bức vẽ.', 'All three! Now find the place in the drawing.'),
  }))),
  rv_s86a_count: noon(count()),
  rv_s86a_pig: noon(readable(lies({
    words: ['大自然', '树林', '棵', '叶子'], next: 'rv_s86a_end',
    say: V('Bát Giới xin làm hướng dẫn viên rừng. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy wants to be a forest guide. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới ôm một cái cây rồi hỏi nó mấy giờ ra quả bánh bao.', 'Pigsy hugs a tree and asks it when the buns will be ripe.'),
    rounds: [
      { line: lineOf('rv_s86_yellow'), honest: false, words: ['叶子'], no: V('Cây trước nhà còn xanh um, đâu có lá vàng nào!', 'The tree by the house is green, with no yellow leaf on it!'), scene: () => show('lnonetree', 1.4, .1, .95) },
      { line: lineOf('rv_s86_birds'), honest: true, words: ['树林'], no: V('Chim, cây và nốt nhạc: 在树林里唱歌 nói đúng!', 'Birds, trees and notes: 在树林里唱歌 is true!'), scene: () => show('lnbirds', 1.4, .1, .95) },
      { line: lineOf('rv_s86_wild'), honest: true, words: ['大自然'], no: V('Núi, sông, chim, cá và trái tim: 保护大自然 nói đúng!', 'Mountains, a river, a bird, a fish and a heart: 保护大自然 is true!'), scene: () => show('lnwild', 1.4, .1, .95) },
      { line: lineOf('rv_s86_onetree'), honest: false, words: ['棵'], no: V('Đây là bốn chậu cây trên ban công, đâu phải một cây to trước cửa!', 'Those are four pots on a balcony, and not one big tree by a door!'), scene: () => show('lnbalcony', 1.4, .1, .95) },
    ],
  }))),
  rv_s86a_end: noon({
    who: 'wukong', read: true, apart: true, next: 'rv_s86b_intro', watch: () => ROOM, card: () => wonCard(GROVE_A, g),
    enter: () => { show('lnmarked', -2.6, -3.1, .95); ranger(-.1, -2.7, { r: .2, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...GROVE_A); sfx.win(); later(.6, () => say(lineOf('rv_s86_marked'))); },
    say: V('那棵大树找到了: tìm được cái cây lớn trong bức vẽ rồi! Dây leo chạy tiếp vào một khu vườn cũ. Nghỉ ở đây hay đi tiếp?', '那棵大树找到了: the big tree of the drawing is found! The vine runs on into an old garden. Rest here, or go on?'),
  }),
};

// ---- Chapter 86B: Plant or type -------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  protect: one(0, 'lnprotect', 'Hai người giơ tấm khiên có cái cây: 我们应该….', 'Two people hold a shield with a tree on it: 我们应该….', .9),
  sweat: one(1, 'lnsweat', 'Một người ướt đẫm bên quả bóng rổ: 他累得….', 'Somebody dripping wet by a basketball: 他累得….', .9),
  planted: one(2, 'lnplanted', 'Bà nội trong sân với rau, hoa và cái xẻng: 菜和花.', 'Grandma in the yard with vegetables, flowers and a spade: 菜和花.', .9),
  bouquet: one(3, 'lnbouquet', 'Một cậu bé đưa bó hoa cho mẹ: 送给妈妈.', 'A boy hands a bouquet to his mum: 送给妈妈.', .9),
};
const LINE_B = {
  planted: V('奶奶在院子里种了菜和花: bà TRỒNG, zhòng.', '奶奶在院子里种了菜和花: she PLANTED, zhòng.'),
  bouquet: V('他送给妈妈一束鲜花: một bó HOA TƯƠI.', '他送给妈妈一束鲜花: FRESH FLOWERS.'),
  protect: V('我们应该保护环境: BẢO VỆ môi trường.', '我们应该保护环境: PROTECT the environment.'),
  sweat: V('打完篮球，他累得一身汗: mồ hôi khắp NGƯỜI.', '打完篮球，他累得一身汗: sweat all over the BODY.'),
  livefish: V('这家店只卖活鱼: cá còn SỐNG.', '这家店只卖活鱼: LIVE fish.'),
  life: V('每个人都应该珍惜自己的生命: SINH MỆNH.', '每个人都应该珍惜自己的生命: one’s own LIFE.'),
  wilt: V('阳台上的花快死了: hoa sắp CHẾT.', '阳台上的花快死了: the flowers are nearly DEAD.'),
};
const CALLS_B: Call[] = [
  { need: 'bouquet', words: ['鲜花'], short: 'rv_s86_bouquet', full: 'rv_s86_bouquet_not', meant: LINE_B.bouquet },
  { need: 'planted', words: [PLANT], short: 'rv_s86_planted', full: 'rv_s86_planted_not', meant: LINE_B.planted },
  { need: 'sweat', words: ['身'], short: 'rv_s86_sweat', full: 'rv_s86_sweat_not', meant: LINE_B.sweat },
  { need: 'protect', words: ['保护'], short: 'rv_s86_protect', full: 'rv_s86_protect_not', meant: LINE_B.protect },
];
const SPOTS_B: Row = {
  life: one(0, 'lnlife', 'Hai bàn tay nâng một trái tim đang đập: 每个人都应该珍惜.', 'Two hands hold a beating heart: 每个人都应该珍惜.', .9),
  spare: spare(1),
  wilt: one(2, 'lnwilt', 'Bông hoa rũ xuống, bình tưới bị gạch chéo: 我忘了浇水.', 'A drooping flower, and a watering can crossed out: 我忘了浇水.', .9),
  livefish: one(3, 'lnlivefish', 'Cá bơi trong bể ở cửa hàng: 只卖活鱼.', 'Fish swim in the tank of a shop: 只卖活鱼.', .9),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'livefish', words: ['活'], short: 'rv_s86_livefish', full: 'rv_s86_livefish_not', meant: LINE_B.livefish },
  { need: 'wilt', words: ['死'], short: 'rv_s86_wilt', full: 'rv_s86_wilt_not', meant: LINE_B.wilt },
  { need: 'life', words: ['生命'], short: 'rv_s86_life', full: 'rv_s86_life_not', meant: LINE_B.life },
];

let turnB = 0;
const askB = (): void => { keeper(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['lnseqgarden', 'lnqbare', 'lnbouquet'] as const)[turnB] ?? 'lnbouquet', 3.6, -.3, .7); };
const doB = acts(keeper, () => turnB, ['lnseqgarden', 'lnseqleafy', 'lnbouquet']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我们', '老虎'], ['在花园里', '在电梯里'], ['种树', '游泳']], want: ['我们', '在花园里', '种树'], about: ['花园', PLANT, '树'], line: lineOf('rv_s86_ask_plant'), does: actB,
    say: V('Bác làm vườn hỏi các bạn làm gì. Nói: CHÚNG TÔI TRỒNG CÂY TRONG VƯỜN HOA.', 'The gardener asks what you are doing. Say: WE PLANT TREES IN THE GARDEN.'), said: V('Đúng! Bác đưa cho bạn cái xẻng. Giờ nhìn cây trơ cành kia.', 'Right! You get a spade. Now look at that bare tree.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 老虎: 'Con hổ' }[got[0]]} ${{ 种树: 'trồng cây', 游泳: 'bơi' }[got[2]]} trong ${{ 在花园里: 'vườn hoa', 在电梯里: 'thang máy' }[got[1]]}.`, `${{ 我们: 'We', 老虎: 'The tiger' }[got[0]]} ${{ 种树: got[0] === '老虎' ? 'plants trees' : 'plant trees', 游泳: got[0] === '老虎' ? 'swims' : 'swim' }[got[2]]} in the ${{ 在花园里: 'garden', 在电梯里: 'lift' }[got[1]]}.`, [
      V('Con hổ đeo găng làm vườn, trông rất chăm chỉ. CHÚNG TÔI là 我们.', 'The tiger puts on gardening gloves and looks keen. WE is 我们.'), V('Cửa thang máy kẹt một cành cây ở tầng ba. VƯỜN HOA là 花园.', 'The lift doors jam on a branch at the third floor. A GARDEN is 花园.'), V('Bát Giới bơi ếch trên luống đất. TRỒNG CÂY là 种树.', 'Pigsy swims across the flower bed. To PLANT TREES is 种树.')], got, ['我们', '在花园里', '种树']) },
  { slots: [['冬天的', '冰箱里的'], ['小树', '面包'], ['没有死', '没有笑']], want: ['冬天的', '小树', '没有死'], about: ['冬天', '树', '死'], line: lineOf('rv_s86_ask_winter'), does: actB,
    say: V('Cái cây trụi lá, Bát Giới đòi bẻ làm củi. Nói: CÂY NHỎ MÙA ĐÔNG KHÔNG CHẾT.', 'The tree is bare, and Pigsy wants it for firewood. Say: THE LITTLE TREE IN WINTER IS NOT DEAD.'), said: V('Đúng! Nó chỉ ngủ thôi. Còn mấy bông hoa.', 'Right! It is only asleep. Now the flowers.'),
    gag: got => told(got.join(''), `${{ 小树: 'Cây nhỏ', 面包: 'Bánh mì' }[got[1]]} ${{ 冬天的: 'mùa đông', 冰箱里的: 'trong tủ lạnh' }[got[0]]} không ${{ 没有死: 'chết', 没有笑: 'cười' }[got[2]]}.`, `The ${{ 小树: 'little tree', 面包: 'bread' }[got[1]]} ${{ 冬天的: 'in winter', 冰箱里的: 'in the fridge' }[got[0]]} ${{ 没有死: 'is not dead', 没有笑: 'did not laugh' }[got[2]]}.`, [
      V('Mở tủ lạnh ra, một nhánh cây vẫy tay chào. MÙA ĐÔNG là 冬天.', 'You open the fridge, and a twig waves hello. WINTER is 冬天.'), V('Bát Giới bắt mạch cho ổ bánh mì. CÂY NHỎ là 小树.', 'Pigsy takes the pulse of a loaf. A LITTLE TREE is 小树.'), V('Bạn kể chuyện cười, nó đứng im như gỗ. CHẾT là 死.', 'You tell it a joke, and it stands there like wood. DEAD is 死.')], got, ['冬天的', '小树', '没有死']) },
  { slots: [['请别拿走', '请别相信'], ['花园里的', '杯子里的'], ['鲜花', '月亮']], want: ['请别拿走', '花园里的', '鲜花'], about: ['别', '花园', '鲜花'], line: lineOf('rv_s86_ask_flowers'), does: actB,
    say: V('Bát Giới định hái cả luống. Nói: XIN ĐỪNG LẤY HOA TƯƠI TRONG VƯỜN ĐI.', 'Pigsy reaches for the whole bed. Say: PLEASE DON’T TAKE AWAY THE FRESH FLOWERS IN THE GARDEN.'),
    gag: got => told(got.join(''), `Xin đừng ${{ 请别拿走: 'lấy', 请别相信: 'tin' }[got[0]]} ${{ 鲜花: 'hoa tươi', 月亮: 'mặt trăng' }[got[2]]} trong ${{ 花园里的: 'vườn', 杯子里的: 'cốc' }[got[1]]}${{ 请别拿走: ' đi', 请别相信: '' }[got[0]]}.`, `Please don’t ${{ 请别拿走: 'take away', 请别相信: 'believe' }[got[0]]} the ${{ 鲜花: 'fresh flowers', 月亮: 'moon' }[got[2]]} in the ${{ 花园里的: 'garden', 杯子里的: 'cup' }[got[1]]}.`, [
      V('Nghe câu ấy ai cũng nhìn nó đầy nghi ngờ. LẤY ĐI là 拿走.', 'Everybody gives it a suspicious look. To TAKE AWAY is 拿走.'), V('Ở đó chỉ có một con ong đang ngủ. TRONG VƯỜN là 花园里.', 'There is only a sleepy bee in there. IN THE GARDEN is 花园里.'), V('Bát Giới thả tay, mặt trăng lăn đi mất. HOA TƯƠI là 鲜花.', 'Pigsy lets go, and the moon rolls away. FRESH FLOWERS are 鲜花.')], got, ['请别拿走', '花园里的', '鲜花']) },
];

/** 种 is read in two ways. This one asks for zhòng, and counts for neither of them. */
const twins = (): Step => looking([{
  line: 'rv_s86_twins', want: 'plant', found: 'rv_s86_planting', things: [['plant', 'lntplant'], ['kinds', 'lntkinds'], ['buy', 'lntbuy']],
  say: V('Chữ 种 có hai cách đọc: zhòng là TRỒNG, zhǒng là LOẠI. Nghe câu này rồi tới đúng hình!', '种 is read in two ways: zhòng is to PLANT, and zhǒng is a KIND. Hear this line, and go to the picture!'),
  no: { kinds: V('Đây là 三种花: ba LOẠI hoa, đọc zhǒng, đứng sau con số. Còn câu này đọc zhòng, đứng trước 花!', 'These are 三种花: three KINDS, read zhǒng, after a number. The line has zhòng, before 花!'), buy: V('Đây là mua hoa ở quầy: 买花. Hoa đã cắt rồi thì trồng sao được!', 'Here somebody buys flowers at a stall: 买花. And cut flowers cannot be planted!') },
}], {
  name: () => KEEPER, label: V('Hình nào là zhòng?', 'Which picture is zhòng?'), next: 'rv_s86b_rules', button: V('Hình này', 'This picture'), glad: () => { keeper(-3.4, -1.3, { r: .4, mood: 'cheer' }); xiao(3.4, -1.3, { r: -.4, mood: 'cheer' }); },
  after: V('种花 zhòng là TRỒNG hoa, 三种花 zhǒng là ba LOẠI hoa!', '种花, zhòng, PLANTS flowers. 三种花, zhǒng, is three KINDS!'),
});

/** The rules on the garden gate, with one word gone. */
const RULES: Scene[] = [
  { strip: 'lnseqgarden', start: '春天，我们在这里□花。', want: '种', signs: ['穿', '种', '死'], line: 'rv_s86_seq_garden', words: [PLANT], about: V('Bàn tay đặt bông hoa xuống đất, cái xẻng ở bên cạnh.', 'A hand sets a flower in the earth, with a spade nearby.'), said: V('Đúng: đặt xuống đất là 种, đọc zhòng. Dòng tiếp theo.', 'Right: into the earth, so 种, read zhòng. Next line.'),
    oops: { 穿: ['lnbouquet', V('穿 là mặc. Bát Giới mặc cả luống hoa, ong bay theo cả đàn!', '穿 is to wear. Pigsy wears the flower bed, and the bees follow him!')], 死: ['lnwilt', V('死 là chết. Mùa xuân mà đọc thế thì hoa nào dám nở!', '死 is to die. What flower would dare to open in such a spring!')] } },
  { strip: 'lnseqguard', start: '请□花园里的小树。', want: '保护', signs: ['保护', '忘记', '打扫'], line: 'rv_s86_seq_guard', words: ['保护'], about: V('Hàng rào nhỏ, và hai bàn tay che trên cái cây.', 'A little fence, and two hands over a tree.'), said: V('Đúng: rào lại, che cho nó là 保护. Còn hai dòng.', 'Right: a fence and two hands, so 保护. Two lines left.'),
    oops: { 忘记: ['lnwilt', V('忘记 là quên. Quên nó một tuần thì nó héo như thế này!', '忘记 is to forget. Forget it for a week, and it looks like this!')], 打扫: ['lnnatural', V('打扫 là quét dọn. Quét đường thì được, quét cây thì rụng hết lá!', '打扫 is to sweep. Sweep the path, and not the tree!')] } },
  { strip: 'lnseqleafy', start: '这棵树有新叶子，它是□的。', want: '活', signs: ['死', '旧', '活'], line: 'rv_s86_seq_leafy', words: ['活'], about: V('Cành trơ, nhưng đầu cành nào cũng có lá non.', 'Bare branches, but new leaves at every tip.'), said: V('Đúng: còn ra lá là còn 活. Dòng cuối.', 'Right: new leaves, so it is 活. Last line.'),
    oops: { 死: ['lnqbare', V('死 là chết: chẳng còn lá nào cả. Cây này đang ra lá mới!', '死 is dead: not one leaf. But this tree has new ones!')], 旧: ['lnbpaper', V('旧 là cũ, để nói về đồ vật. Lá thì mới tinh kia mà!', '旧 is old and used, for things. And these leaves are new!')] } },
  { strip: 'lnseqheart', start: '一棵树也是一个□。', want: '生命', signs: ['城市', '生命', '鸡蛋'], line: 'rv_s86_seq_heart', words: ['生命'], about: V('Trong tán lá có một trái tim đang đập.', 'A heart beats among the leaves.'), said: V('', ''),
    oops: { 城市: ['lnforest', V('城市 là thành phố. Cây này có mỗi một con chim ở thuê thôi!', '城市 is a city. This tree has only one bird for a tenant!')], 鸡蛋: ['lnbirds', V('鸡蛋 là trứng gà. Gõ thử đi: nó không nứt đâu!', '鸡蛋 is a hen’s egg. Knock on it: it will not crack!')] } },
];

/** All three glasses were full this morning. The paper branch has leaves too, so leaves prove nothing. */
const branches = (): Step => looking([{
  line: 'rv_s86_drinks', want: 'alive', found: 'rv_s86_still', things: [['paper', 'lnbpaper'], ['dead', 'lnbdead'], ['alive', 'lnbalive']],
  say: V('Sáng nay cả ba cốc đều đầy tới vạch đỏ. Cành nào còn sống? Đừng chỉ nhìn lá!', 'This morning all three glasses were full to the red line. Which branch is alive? Do not look at the leaves alone!'),
  no: { paper: V('Nó có lá, nhưng là lá giấy dán băng dính, kéo còn ở kia! Cốc vẫn đầy: 它不喝水.', 'It has leaves, but they are paper and tape, and there are the scissors! The glass is still full: 它不喝水.'), dead: V('Cành khô, lá rụng nâu, nước vẫn nguyên tới vạch: 死的不会喝水!', 'A dry branch, brown leaves, and the water is still at the line: 死的不会喝水!') },
}], {
  name: () => KEEPER, label: V('Cành nào còn sống?', 'Which branch is alive?'), next: 'rv_s86b_pig', button: V('Cành này', 'This branch'), glad: () => { keeper(-3.4, -1.3, { r: .4, mood: 'cheer' }); xiao(3.4, -1.3, { r: -.4, mood: 'cheer' }); },
  after: V('Nước vơi đi nửa cốc: nó còn sống. Không ai được cắt dây leo!', 'Half the water is gone, so it is alive. Nobody cuts this vine!'),
});

const TWO: Record<string, Step> = {
  rv_s86b_intro: garden(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'rv_s86_alive', next: 'rv_s86b_teach1', watch: ROOM,
    enter: () => { fresh(); show('lnseqleafy', -2.6, -3.4, .95); keeper(-.1, -2.6, { r: -.2, mood: 'wave' }); xiao(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Người ta bảo chặt hết để thông đường dây. Bác làm vườn chặn lại: có cây còn sống!', 'The order was to cut it all, to clear the line. The gardener bars the way: some of it is alive!'),
  }))),
  rv_s86b_teach1: garden(teach({
    who: 'sandy', next: 'rv_s86b_signs',
    list: [
      { ch: '种', word: PLANT, only: PARTS.种, say: V('Bạn đã biết 种 zhǒng, loại. Đọc zhòng thì là TRỒNG! 禾 lúa có sẵn, viết 中 bên phải.', 'You know 种 as zhǒng, a kind. Read zhòng it is to PLANT! 禾, grain, is there. Write 中 on the right.'), does: alone('lnplanted') },
      { ch: '鲜', word: '鲜花', only: PARTS.鲜, say: V('鱼 cá có sẵn. Viết 羊 con cừu: 鲜, tươi. 鲜 + 花 hoa: HOA TƯƠI!', '鱼, a fish, is there. Write 羊, a sheep: 鲜, fresh. 鲜 + 花, flowers: FRESH FLOWERS!'), does: alone('lnbouquet') },
      { ch: '护', word: '保护', only: PARTS.护, say: V('扌 bàn tay có sẵn. Viết 户 cánh cửa: 护, che chở. 保 giữ + 护: BẢO VỆ!', '扌, a hand, is there. Write 户, a door: 护, to guard. 保, to keep, + 护: to PROTECT!'), does: alone('lnprotect') },
      { ch: '身', word: '身', say: V('Một người bụng to nhìn nghiêng: 身, THÂN mình. 一身汗: mồ hôi khắp người!', 'A person with a big belly, from the side: 身, the BODY. 一身汗: sweat all over!'), does: alone('lnsweat') },
    ],
    after: V('种 đọc zhòng là trồng. Trồng rồi thì phải 保护!', '种, read zhòng, is to plant. And what you plant, you 保护!'),
  })),
  rv_s86b_signs: garden(impostor({
    who: 'sandy', words: [PLANT, '鲜花', '保护', '身', '粗心', '重点', '加班'], next: 'rv_s86b_hear1',
    say: V('Gió lật mấy tấm biển trong vườn, mỗi lượt sai một cái. Cái nào?', 'The wind has turned the signs of the garden, and each time one is wrong. Which one?'),
    after: V('Biển thẳng hàng rồi. Giờ nghe nhé!', 'The signs stand straight. Now listen!'),
    rounds: [
      { said: V('Đúng! Tấm khiên che cái cây là 保护. Thêm lượt nữa.', 'Right! A shield for a tree is 保护. Once more.'), stands: [
        { hz: '加班', under: thing('lnprotect', .9), lies: true, truth: '保护', words: ['加班', '保护'] },
        { hz: '鲜花', under: thing('lnbouquet', .9), no: V('Một bó hoa tặng mẹ: 鲜花 đúng rồi.', 'A bouquet for mum: 鲜花 is right.'), words: ['鲜花'] },
        { hz: '种', under: thing('lnplanted', .9), no: V('Bà trồng rau và hoa: 种 đúng rồi, đọc zhòng.', 'Grandma plants: 种 is right, read zhòng.'), words: [PLANT] },
      ] },
      { said: V('Đúng! Đặt cây xuống đất là 种, zhòng. Lượt cuối.', 'Right! To set plants in the earth is 种, zhòng. Last one.'), stands: [
        { hz: '身', under: thing('lnsweat', .9), no: V('Mồ hôi khắp người: 一身汗, 身 đúng rồi.', 'Sweat all over: 一身汗, so 身 is right.'), words: ['身'] },
        { hz: '保护', under: thing('lnprotect', .9), no: V('Khiên che cái cây: 保护 đúng rồi.', 'A shield for a tree: 保护 is right.'), words: ['保护'] },
        { hz: '重点', under: thing('lnplanted', .9), lies: true, truth: '种', words: ['重点', PLANT] },
      ] },
      { said: V('', ''), stands: [
        { hz: '种', under: thing('lnplanted', .9), no: V('Cái xẻng và luống rau: 种 đúng rồi.', 'A spade and a vegetable bed: 种 is right.'), words: [PLANT] },
        { hz: '粗心', under: thing('lnbouquet', .9), lies: true, truth: '鲜花', words: ['粗心', '鲜花'] },
        { hz: '身', under: thing('lnsweat', .9), no: V('Người ướt đẫm mồ hôi: 身 đúng rồi.', 'A body covered in sweat: 身 is right.'), words: ['身'] },
      ] },
    ],
  })),
  rv_s86b_hear1: garden(heard(KEEPER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s86b_ink1', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác làm vườn vừa tưới cây vừa kể chuyện nhà. Nghe rồi tới đúng hình!', 'The gardener waters the plants and talks of home. Listen, and go to the right picture!'),
    after: V('Bác gật gù: “Tai này trồng được cả lời nói!”', 'The gardener nods: “In such ears even words take root!”'),
  }))),
  rv_s86b_ink1: garden(mend({
    who: 'tripitaka', words: [PLANT, '鲜花', '保护', '身'], trace: true, hide: true, next: 'rv_s86b_teach2',
    get only() { return { 种: PARTS.种, 鲜: PARTS.鲜, 护: PARTS.护 }; },
    holes: [
      { hz: '种', at: 0, caption: V('trồng, zhòng', 'to plant, zhòng'), line: PLANT },
      { hz: '鲜花', at: 0, caption: V('hoa tươi', 'fresh flowers'), line: '鲜花' },
      { hz: '保护', at: 1, caption: V('bảo vệ', 'to protect'), line: '保护' },
      { hz: '身', at: 0, caption: V('thân mình', 'the body'), line: '身' },
    ],
    say: i => [V('Thẻ tên trong vườn phai hết chữ! “TRỒNG”: 种, đọc zhòng.', 'The tags in the garden have faded! “TO PLANT”: 种, read zhòng.'), V('“HOA TƯƠI”: chữ đầu, 鲜.', '“FRESH FLOWERS”: the first character, 鲜.'), V('“BẢO VỆ”: chữ cuối, 护.', '“TO PROTECT”: the last character, 护.'), V('“THÂN MÌNH”: 身.', '“THE BODY”: 身.')][i],
    after: V('Thẻ rõ rồi. Còn phải biết cây nào sống, cây nào khô!', 'The tags are clear. Now, which is alive, and which is dry?'),
  })),
  rv_s86b_teach2: garden(teach({
    who: 'tripitaka', next: 'rv_s86b_read',
    list: [
      { ch: '活', word: '活', only: PARTS.活, say: V('氵 nước có sẵn. Viết 舌 cái lưỡi: 活, có nước uống là SỐNG!', '氵, water, is there. Write 舌, a tongue: 活, whoever drinks is ALIVE!'), does: alone('lnlivefish') },
      { ch: '命', word: '生命', only: PARTS.命, say: V('Mái ở trên có sẵn. Viết 口 và 卩 bên dưới: 命, mạng. 生 sinh ra + 命: SINH MỆNH!', 'The roof is there. Write 口 and 卩 below: 命, a life. 生, to be born, + 命: LIFE!'), does: alone('lnlife') },
      { ch: '死', word: '死', say: V('歹 xương tàn, và 匕: 死, CHẾT. 快死了 là SẮP chết, vẫn còn cứu được!', '歹, bones, and 匕: 死, DEAD. 快死了 is NEARLY dead, so there is still hope!'), does: alone('lnwilt') },
    ],
    after: V('活 hay 死, mỗi cái cây đều là một 生命.', '活 or 死: every tree is a 生命.'),
  })),
  rv_s86b_read: garden(readTo({
    who: 'sandy', name: V('Nhật ký khu vườn', 'The garden diary'), label: GO, button: HERE, words: ['活', '生命', '死'], row: SPOTS_B, next: 'rv_s86b_hear2',
    say: V('Nhật ký của khu vườn có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'There are three lines in the garden diary. Read each one: which picture is it about?'),
    after: V('Ba dòng đều có chỗ. Ai đi tưới hoa đi chứ!', 'All three lines are placed. Now somebody water that flower!'),
    notices: [
      { line: 'rv_s86_wilt', words: ['死'], need: 'wilt', meant: LINE_B.wilt, said: V('Đúng: quên tưới nên hoa rũ! Dòng tiếp theo.', 'Right: no water, and it droops! Next line.') },
      { line: 'rv_s86_life', words: ['生命'], need: 'life', meant: LINE_B.life, said: V('Đúng: nâng niu trái tim mình! Còn một dòng.', 'Right: a heart held with care! One left.') },
      { line: 'rv_s86_livefish', words: ['活'], need: 'livefish', meant: LINE_B.livefish, said: V('', '') },
    ],
  })),
  rv_s86b_hear2: garden(heard(XIAO, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s86b_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc thư của ba nhà gần vườn. Nghe rồi tới đúng hình!', 'Xiaoman reads letters from three homes near the garden. Listen, and go to the right picture!'),
    after: V('Sống, chết, sinh mệnh: bạn nghe ra cả!', 'Alive, dead, a life: you hear them all!'),
  }))),
  rv_s86b_say: garden(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['花园', PLANT, '树', '冬天', '死', '别', '鲜花'], whole: true, next: 'rv_s86b_ink2',
    after: V('Cây được trồng, cây ngủ đông được yên, hoa còn nguyên.', 'A tree is planted, a bare one may sleep on, and the flowers stay.'), rounds: ASKS_B,
  }))),
  rv_s86b_ink2: garden(mend({
    who: 'tripitaka', words: ['活', '生命', '死', PLANT], hide: true, next: 'rv_s86b_twins',
    get only() { return { 活: PARTS.活, 命: PARTS.命, 种: PARTS.种 }; },
    holes: [
      { hz: '活', at: 0, caption: V('còn sống', 'alive'), line: '活' },
      { hz: '生命', at: 1, caption: V('sinh mệnh', 'life'), line: '生命' },
      { hz: '死', at: 0, caption: V('chết', 'dead'), line: '死' },
      { hz: '种', at: 0, caption: V('trồng, zhòng', 'to plant, zhòng'), line: PLANT },
    ],
    say: i => [V('Buộc thẻ lên từng cành, viết từ trí nhớ! “CÒN SỐNG”: 活.', 'Tie a tag to each branch, from memory! “ALIVE”: 活.'), V('“SINH MỆNH”: chữ cuối, 命.', '“LIFE”: the last character, 命.'), V('“CHẾT”: 死.', '“DEAD”: 死.'), V('“TRỒNG”, đọc zhòng: 种.', '“TO PLANT”, read zhòng: 种.')][i],
    after: V('Đủ thẻ rồi. Nhưng 种 còn một cách đọc nữa!', 'The tags are done. But 种 can be read in another way too!'),
  })),
  rv_s86b_twins: garden(twins()),
  rv_s86b_rules: garden(finishing(RULES, {
    who: 'sandy', name: () => V('Biển trên cổng vườn', 'The sign on the garden gate'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: [PLANT, '保护', '活', '生命'], next: 'rv_s86b_branch', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Nội quy vườn đủ chữ rồi. Giờ xem cành nào còn sống!', 'The garden rules are whole. Now see which branch is alive!'),
  })),
  rv_s86b_branch: garden(branches()),
  rv_s86b_pig: garden(readable(lies({
    words: [PLANT, '鲜花', '身', '死'], next: 'rv_s86b_end',
    say: V('Bát Giới trông vườn hộ một buổi rồi báo cáo. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy minded the garden for an hour, and reports. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trồng một cái bánh bao, tưới nước, rồi ngồi chờ.', 'Pigsy plants a bun, waters it, and sits down to wait.'),
    rounds: [
      { line: lineOf('rv_s86_planted'), honest: true, words: [PLANT], no: V('Bà nội, cái xẻng, rau và hoa: 种了菜和花 nói đúng!', 'Grandma, a spade, vegetables and flowers: 种了菜和花 is true!'), scene: () => show('lnplanted', 1.4, .1, .95) },
      { line: lineOf('rv_s86_sweat'), honest: true, words: ['身'], no: V('Quả bóng rổ và mồ hôi khắp người: 一身汗 nói đúng!', 'A basketball, and sweat all over: 一身汗 is true!'), scene: () => show('lnsweat', 1.4, .1, .95) },
      { line: lineOf('rv_s86_wilt'), honest: false, words: ['死'], no: V('Bó hoa này còn tươi rói, đâu có sắp chết!', 'This bouquet is as fresh as can be, and not nearly dead!'), scene: () => show('lnbouquet', 1.4, .1, .95) },
      { line: lineOf('rv_s86_bouquet'), honest: false, words: ['鲜花'], no: V('Đây là bể cá ở cửa hàng, đâu có bó hoa nào!', 'That is a tank in a fish shop, and there is no bouquet!'), scene: () => show('lnlivefish', 1.4, .1, .95) },
    ],
  }))),
  rv_s86b_end: garden({
    who: 'wukong', read: true, apart: true, next: 'rv_s86c_intro', watch: () => ROOM, card: () => wonCard(GROVE_B, g),
    enter: () => { show('lnbalive', -2.6, -3.4, .95); keeper(-.1, -2.7, { r: .4, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .6); tomorrow(...GROVE_B); sfx.win(); },
    say: V('Khu vườn được giữ nguyên, dây leo còn sống, và đường dây vẫn chạy bên trong nó. Sáng mai, giọt nước trên lá sẽ bắt nắng. Nghỉ ở đây hay đi tiếp?', 'The garden is safe, the vine lives, and the line still runs inside it. At dawn the drops on its leaves will catch the sun. Rest here, or go on?'),
  }),
};

// ---- Chapter 86C: Follow the light ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  dawn: one(0, 'lndawn', 'Mặt trời ngoài cửa sổ, có người còn nằm, 6:30: 快起床吧.', 'The sun in the window, somebody still in bed, 6:30: 快起床吧.', .9),
  spare: spare(1),
  falling: one(2, 'lnfalling', 'Lá rời cái cây và rơi xuống từng chiếc: 慢慢….', 'Leaves leave the tree one by one: 慢慢….', .9),
  eaten: one(3, 'lneaten', 'Ba cái đĩa sạch bong, không còn gì: 都吃….', 'Three plates, wiped clean: 都吃….', .9),
};
const LINE_C = {
  falling: V('树叶慢慢落了下来: lá RƠI xuống.', '树叶慢慢落了下来: the leaves FALL.'),
  eaten: V('她把盘子里的菜都吃光了: ăn HẾT SẠCH.', '她把盘子里的菜都吃光了: eaten UP, nothing left.'),
  dawn: V('天已经亮了，快起床吧: trời SÁNG rồi.', '天已经亮了，快起床吧: it is LIGHT already.'),
  readers: V('这个精彩的故事吸引了很多读者: THU HÚT.', '这个精彩的故事吸引了很多读者: it ATTRACTED them.'),
  rare: V('这种天气在这个季节非常少见: HIẾM THẤY.', '这种天气在这个季节非常少见: RARE.'),
  most: V('多数同学都同意这个决定: ĐA SỐ.', '多数同学都同意这个决定: MOST of them.'),
};
const CALLS_C: Call[] = [
  { need: 'eaten', words: ['光'], short: 'rv_s86_eaten', full: 'rv_s86_eaten_not', meant: LINE_C.eaten },
  { need: 'dawn', words: ['亮'], short: 'rv_s86_dawn', full: 'rv_s86_dawn_not', meant: LINE_C.dawn },
  { need: 'falling', words: ['落'], short: 'rv_s86_falling', full: 'rv_s86_falling_not', meant: LINE_C.falling },
];
const SPOTS_C: Row = {
  rare: one(0, 'lnrare', 'Bãi biển mùa hè mà tuyết rơi: 在这个季节.', 'A summer beach with snow on it: 在这个季节.', .9),
  readers: one(1, 'lnreaders', 'Cuốn sách đầy sao, sáu người vây quanh: 精彩的故事.', 'A book full of stars, and six people round it: 精彩的故事.', .9),
  most: one(2, 'lnmost', 'Bảy bạn học, năm cánh tay giơ lên: 同意这个决定.', 'Seven classmates, and five hands up: 同意这个决定.', .9),
  spare: spare(3),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'most', words: ['多数'], short: 'rv_s86_most', full: 'rv_s86_most_not', meant: LINE_C.most },
  { need: 'rare', words: ['少见'], short: 'rv_s86_rare', full: 'rv_s86_rare_not', meant: LINE_C.rare },
  { need: 'readers', words: ['吸引'], short: 'rv_s86_readers', full: 'rv_s86_readers_not', meant: LINE_C.readers },
];

let turnC = 0;
const askC = (): void => { ranger(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['lnseqwater', 'lnlmost', 'lnlfish'] as const)[turnC] ?? 'lnlfish', 3.6, -.3, .7); };
const doC = acts(ranger, () => turnC, ['lnseqwater', 'lnlmost', 'lnlfish']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['水里的', '书包里的'], ['光', '老虎'], ['很亮', '很饿']], want: ['水里的', '光', '很亮'], about: ['水', '光', '亮'], line: lineOf('rv_s86_ask_water'), does: actC,
    say: V('Có gì lấp lánh dưới kênh. Nói: ÁNH SÁNG DƯỚI NƯỚC RẤT SÁNG.', 'Something glitters in the channel. Say: THE LIGHT IN THE WATER IS VERY BRIGHT.'), said: V('Đúng! Cả nhóm cúi xuống nhìn. Giờ nhìn lên cây.', 'Right! Everybody bends down to look. Now look up.'),
    gag: got => told(got.join(''), `${{ 光: 'Ánh sáng', 老虎: 'Con hổ' }[got[1]]} trong ${{ 水里的: 'nước', 书包里的: 'cặp sách' }[got[0]]} rất ${{ 很亮: 'sáng', 很饿: 'đói' }[got[2]]}.`, `The ${{ 光: 'light', 老虎: 'tiger' }[got[1]]} in the ${{ 水里的: 'water', 书包里的: 'schoolbag' }[got[0]]} is very ${{ 很亮: 'bright', 很饿: 'hungry' }[got[2]]}.`, [
      V('Bạn mở cặp ra xem, rồi đóng lại thật nhanh. DƯỚI NƯỚC là 水里.', 'You open the bag, and shut it very quickly. IN THE WATER is 水里.'), V('Nó ngoạm mất cái đèn pin. ÁNH SÁNG là 光.', 'It has swallowed the torch. LIGHT is 光.'), V('Bát Giới chìa cho nó nửa cái bánh. SÁNG là 亮.', 'Pigsy offers it half a bun. BRIGHT is 亮.')], got, ['水里的', '光', '很亮']) },
  { slots: [['树林里', '洗手间里'], ['多数叶子', '多数老虎'], ['都黄了', '都睡了']], want: ['树林里', '多数叶子', '都黄了'], about: ['树林', '多数', '叶子'], line: lineOf('rv_s86_ask_most'), does: actC,
    say: V('Trong đống lá chỉ có một chiếc xanh. Nói: TRONG RỪNG CÂY ĐA SỐ LÁ ĐÃ VÀNG.', 'Only one leaf in the heap is green. Say: IN THE WOODS MOST LEAVES HAVE TURNED YELLOW.'), said: V('Đúng! Đa số, không phải tất cả. Có một chiếc rất lạ!', 'Right! Most, and not all. And one of them is strange!'),
    gag: got => told(got.join(''), `Trong ${{ 树林里: 'rừng cây', 洗手间里: 'nhà vệ sinh' }[got[0]]} đa số ${{ 多数叶子: 'lá', 多数老虎: 'hổ' }[got[1]]} đã ${{ 都黄了: 'vàng', 都睡了: 'ngủ' }[got[2]]}.`, `In the ${{ 树林里: 'woods', 洗手间里: 'toilet' }[got[0]]} most ${{ 多数叶子: 'leaves', 多数老虎: 'tigers' }[got[1]]} have ${{ 都黄了: 'turned yellow', 都睡了: 'gone to sleep' }[got[2]]}.`, [
      V('Cô kiểm lâm gõ cửa: “Trong ấy có ổn không?” RỪNG CÂY là 树林.', 'The ranger knocks: “Are you all right in there?” The WOODS are 树林.'), V('Đi nhón chân thôi, đừng đếm thành tiếng. LÁ là 叶子.', 'Walk on tiptoe, and do not count aloud. LEAVES are 叶子.'), V('Nghe thật kỹ: có tiếng ngáy khe khẽ. ĐÃ VÀNG là 黄了.', 'Listen closely: somebody snores very softly. TURNED YELLOW is 黄了.')], got, ['树林里', '多数叶子', '都黄了']) },
  { slots: [['这条鱼', '这把椅子'], ['吸引了', '吃完了'], ['我们', '早饭']], want: ['这条鱼', '吸引了', '我们'], about: ['鱼', '吸引', '我们'], line: lineOf('rv_s86_ask_draw'), does: actC,
    say: V('Giữa đống lá có một chiếc hình con cá. Nói: CON CÁ NÀY ĐÃ THU HÚT CHÚNG TÔI.', 'One leaf in the heap is shaped like a fish. Say: THIS FISH HAS ATTRACTED US.'),
    gag: got => told(got.join(''), `${{ 这条鱼: 'Con cá này', 这把椅子: 'Cái ghế này' }[got[0]]} ${{ 吸引了: 'đã thu hút', 吃完了: 'đã ăn hết' }[got[1]]} ${{ 我们: 'chúng tôi', 早饭: 'bữa sáng' }[got[2]]}.`, `${{ 这条鱼: 'This fish', 这把椅子: 'This chair' }[got[0]]} has ${{ 吸引了: 'attracted', 吃完了: 'eaten up' }[got[1]]} ${{ 我们: 'us', 早饭: 'breakfast' }[got[2]]}.`, [
      V('Bốn cái chân ghế, chẳng có cái vây nào. CON CÁ là 鱼.', 'Four legs, and not one fin. A FISH is 鱼.'), V('Bát Giới tái mặt lùi lại ba bước. THU HÚT là 吸引.', 'Pigsy turns pale and takes three steps back. To ATTRACT is 吸引.'), V('Bát cháo tự lăn tới. CHÚNG TÔI là 我们.', 'A bowl of porridge rolls up by itself. US is 我们.')], got, ['这条鱼', '吸引了', '我们']) },
];

type Shape = 'most' | 'fish' | 'draw' | 'bare';
const SHAPES: Spot<Shape>[] = [
  { k: 'draw', x: -4.2, open: 'lnqdraw', full: 'lnldraw', is: V('Đây là bông hoa đỏ giữa ba con chim.', 'This is a red flower among three birds.') },
  { k: 'most', x: -1.4, open: 'lnqmost', full: 'lnlmost', is: V('Đây là mười một chiếc lá vàng và một chiếc xanh.', 'These are eleven yellow leaves and a green one.') },
  { k: 'bare', x: 1.4, open: 'lnqbare', full: 'lnlbare', is: V('Đây là cái cây trơ cành giữa tuyết.', 'This is a bare tree in the snow.') },
  { k: 'fish', x: 4.2, open: 'lnqfish', full: 'lnlfish', is: V('Đây là chiếc lá hình con cá.', 'This is a leaf shaped like a fish.') },
];
const SHAPED: Told<Shape>[] = [
  { need: 'most', key: 'rv_s86_to_most', words: ['多数'], meant: V('多数叶子是黄色的: ĐA SỐ lá vàng.', '多数叶子是黄色的: MOST leaves are yellow.'), said: V('Đúng: đa số vàng, chỉ một chiếc xanh! Câu tiếp theo.', 'Right: most are yellow, and one is green! Next one.') },
  { need: 'fish', key: 'rv_s86_to_rare', words: ['少见'], meant: V('这片叶子像一条鱼，很少见: lá HIẾM THẤY.', '这片叶子像一条鱼，很少见: a RARE leaf.'), said: V('Đúng: lá hình cá, hiếm lắm! Còn một câu.', 'Right: a leaf like a fish, and very rare! One left.') },
  { need: 'draw', key: 'rv_s86_to_draw', words: ['吸引'], meant: V('红色的花吸引了小鸟: hoa THU HÚT chim.', '红色的花吸引了小鸟: the flower ATTRACTS birds.'), said: V('', '') },
];

/** What the ranger wrote about one day in the wood, with one word gone. */
const DAYS: Scene[] = [
  { strip: 'lnseqfall', start: '秋天，叶子从树上□下来。', want: '落', signs: ['爬', '落', '借'], line: 'rv_s86_seq_fall', words: ['落'], about: V('Lá rời khỏi cành, mũi tên chỉ xuống.', 'Leaves let go of the branch, and an arrow points down.'), said: V('Đúng: rời cành rơi xuống là 落. Dòng tiếp theo.', 'Right: down from the branch, so 落. Next line.'),
    oops: { 爬: ['lnforest', V('爬 là leo, trèo. Chiếc lá không có chân để mà leo xuống!', '爬 is to climb. A leaf has no legs to climb down with!')], 借: ['lnreaders', V('借 là mượn. Cái cây có đòi lại lá bao giờ đâu!', '借 is to borrow. When did a tree ever ask for its leaves back!')] } },
  { strip: 'lnseqdawn', start: '太阳出来了，天□了。', want: '亮', signs: ['亮', '死', '饿'], line: 'rv_s86_seq_dawn', words: ['亮'], about: V('Mặt trời nhô lên sau cánh đồng.', 'The sun comes up behind the fields.'), said: V('Đúng: có mặt trời là trời 亮. Dòng cuối.', 'Right: the sun is up, and it is 亮. Last line.'),
    oops: { 死: ['lnwilt', V('死 là chết. Trời mới sáng, đừng nói gở!', '死 is dead. The day has only begun, so none of that!')], 饿: ['lneaten', V('饿 là đói. Bầu trời há miệng nuốt luôn cái bánh của Bát Giới!', '饿 is hungry. The sky opens its mouth and swallows Pigsy’s bun!')] } },
  { strip: 'lnseqwater', start: '太阳的□照在水上。', want: '光', signs: ['伞', '汗', '光'], line: 'rv_s86_seq_water', words: ['光'], about: V('Một vệt vàng óng trải trên mặt nước.', 'A golden path lies on the water.'), said: V('', ''),
    oops: { 伞: ['lnrare', V('伞 là cái ô. Mặt trời thì cần ô làm gì!', '伞 is an umbrella. What would the sun want with one!')], 汗: ['lnsweat', V('汗 là mồ hôi. Mặt trời mà đổ mồ hôi thì cả làng ngập mất!', '汗 is sweat. If the sun sweated, the village would be flooded!')] } },
];

/** The paper sun is moved from the left to the right. The light comes from the other side, and the fish still looks down the river. */
const FISHES = { stone: V('Nắng rọi qua giọt nước, nhưng rơi trúng hòn đá. Hòn đá thì chẳng chỉ đường cho ai!', 'The light goes through the drop, but it falls on a stone. And a stone shows nobody the way!') };
const sunlight = (): Step => looking([
  { line: 'rv_s86_sun_left', want: 'fish', found: 'rv_s86_light', things: [['fish', 'lnraylfish'], ['stone', 'lnraylstone'], ['other', 'lnrayrfish']],
    say: V('Dời mặt trời giấy, và nắng qua giọt nước sẽ rọi xuống đống lá. Bây giờ là 上午: hình nào đúng cả mặt trời lẫn con cá?', 'Move the paper sun, and its light goes through a drop to the fallen leaves. It is 上午: which picture has both the sun and the fish right?'),
    no: { stone: FISHES.stone, other: V('Có con cá rồi, nhưng mặt trời ở 右边. Buổi sáng thì mặt trời ở 左边!', 'There is the fish, but the sun is on the 右边. In the morning it is on the 左边!') }, said: V('Đúng! Giờ dời mặt trời giấy sang bên kia: buổi chiều.', 'Right! Now move the paper sun to the other side: the afternoon.') },
  { line: 'rv_s86_sun_right', want: 'fish', found: 'rv_s86_same', things: [['other', 'lnraylfish'], ['fish', 'lnrayrfish'], ['stone', 'lnrayrstone']],
    say: V('Bây giờ là 下午, nắng tới từ phía ngược lại. Con cá có quay đầu không? Tìm hình đúng!', 'Now it is 下午, and the light comes from the other side. Does the fish turn round? Find the right picture!'),
    no: { stone: FISHES.stone, other: V('Đây là buổi sáng: mặt trời ở 左边. Buổi chiều nó ở 右边 rồi!', 'This is the morning, with the sun on the 左边. In the afternoon it is on the 右边!') } },
], {
  name: () => RANGER, label: V('Nắng rọi đúng con cá?', 'Is the light on the fish?'), next: 'rv_s86c_pig', button: V('Hình này', 'This picture'), glad: () => { ranger(-3.4, -1.3, { r: .4, mood: 'cheer' }); xiao(3.4, -1.3, { r: -.4, mood: 'cheer' }); },
  after: V('Nắng đổi bên, con cá vẫn nhìn về phía sông: đi xuôi dòng!', 'The light changes sides, and the fish still looks to the river: downstream!'),
});

const THREE: Record<string, Step> = {
  rv_s86c_intro: early(halves(tell({
    who: 'villager', name: () => RANGER, line: () => 'rv_s86_light', next: 'rv_s86c_teach1', watch: ROOM,
    enter: () => { fresh(); show('lnear', -2.7, -3.1, 1.05); ranger(.1, -2.6, { r: -.3, mood: 'wave' }); xiao(1.9, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Giọt nước nào cũng sáng như đèn. Đốm sáng nhảy trên lá rụng, như muốn dẫn đường.', 'Every drop shines like a lamp. Spots of light dance over the fallen leaves, as if to show the way.'),
  }))),
  rv_s86c_teach1: early(teach({
    who: 'sandy', next: 'rv_s86c_signs',
    list: [
      { ch: '落', word: '落', only: PARTS.落, say: V('艹 cỏ cây và 氵 nước có sẵn. Viết 各: 落, lá RƠI xuống!', '艹, plants, and 氵, water, are there. Write 各: 落, the leaves FALL!'), does: alone('lnfalling') },
      { ch: '光', word: '光', say: V('Ngọn lửa trên đầu một người: 光, ÁNH SÁNG. Mà 吃光 là ăn HẾT SẠCH!', 'A fire over a person’s head: 光, LIGHT. And 吃光 is to eat it all UP!'), does: alone('lneaten') },
      { ch: '亮', word: '亮', only: PARTS.亮, say: V('Phần trên có sẵn. Viết 几 ở dưới: 亮, SÁNG. 天亮了: trời sáng rồi!', 'The top is there. Write 几 below: 亮, BRIGHT. 天亮了: it is light!'), does: alone('lndawn') },
    ],
    after: V('天亮了, có 光, và lá đang 落. Đi thôi!', '天亮了, there is 光, and the leaves 落. Off we go!'),
  })),
  rv_s86c_signs: early(impostor({
    who: 'sandy', words: ['落', '光', '亮', '工资', '加班', '重点'], next: 'rv_s86c_hear1',
    say: V('Nắng sớm làm loá mấy tấm biển, mỗi lượt sai một cái. Cái nào?', 'The early sun dazzles on the signs, and each time one is wrong. Which one?'),
    after: V('Biển rõ rồi. Giờ nhắm mắt lại mà nghe!', 'The signs are clear. Now close your eyes and listen!'),
    rounds: [
      { said: V('Đúng! Mặt trời lên, trời 亮. Thêm lượt nữa.', 'Right! The sun is up, and it is 亮. Once more.'), stands: [
        { hz: '落', under: thing('lnfalling', .9), no: V('Lá rời cành: 落 đúng rồi.', 'Leaves let go of the branch: 落 is right.'), words: ['落'] },
        { hz: '光', under: thing('lneaten', .9), no: V('Đĩa sạch trơn: 吃光了, 光 đúng rồi.', 'Clean plates: 吃光了, so 光 is right.'), words: ['光'] },
        { hz: '重点', under: thing('lndawn', .9), lies: true, truth: '亮', words: ['重点', '亮'] },
      ] },
      { said: V('Đúng! Lá rơi xuống là 落. Lượt cuối.', 'Right! Leaves that fall are 落. Last one.'), stands: [
        { hz: '工资', under: thing('lnfalling', .9), lies: true, truth: '落', words: ['工资', '落'] },
        { hz: '亮', under: thing('lndawn', .9), no: V('6:30, nắng vào cửa sổ: 亮 đúng rồi.', '6:30, and the sun is in the window: 亮 is right.'), words: ['亮'] },
        { hz: '光', under: thing('lneaten', .9), no: V('Không còn miếng nào: 光 đúng rồi.', 'Not a bite left: 光 is right.'), words: ['光'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '亮', under: thing('lndawn', .9), no: V('Trời sáng, dậy thôi: 亮 đúng rồi.', 'It is light, time to get up: 亮 is right.'), words: ['亮'] },
        { hz: '加班', under: thing('lneaten', .9), lies: true, truth: '光', words: ['加班', '光'] },
        { hz: '落', under: thing('lnfalling', .9), no: V('Từng chiếc lá xuống đất: 落 đúng rồi.', 'Leaf after leaf comes down: 落 is right.'), words: ['落'] },
      ] },
    ],
  })),
  rv_s86c_hear1: early(heard(RANGER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s86c_ink1', name: () => RANGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô kiểm lâm gọi bộ đàm từ đầu kia khu rừng. Nghe rồi tới đúng hình!', 'The ranger calls from the far end of the wood. Listen, and go to the right picture!'),
    after: V('光 là ánh sáng, mà cũng là hết sạch. Bạn nghe ra!', '光 is light, and it is all gone too. You heard which!'),
  }))),
  rv_s86c_ink1: early(mend({
    who: 'tripitaka', words: ['落', '光', '亮'], trace: true, hide: true, next: 'rv_s86c_teach2',
    get only() { return { 落: PARTS.落, 亮: PARTS.亮 }; },
    holes: [
      { hz: '落', at: 0, caption: V('rơi', 'to fall'), line: '落' },
      { hz: '光', at: 0, caption: V('ánh sáng; hết sạch', 'light; used up'), line: '光' },
      { hz: '亮', at: 0, caption: V('sáng', 'bright'), line: '亮' },
    ],
    say: i => [V('Sương làm nhoè sổ của kiểm lâm! “RƠI”: 落.', 'Dew has smudged the ranger’s book! “TO FALL”: 落.'), V('“ÁNH SÁNG”: 光.', '“LIGHT”: 光.'), V('“SÁNG”: 亮.', '“BRIGHT”: 亮.')][i],
    after: V('Sổ đọc được rồi. Giờ tìm thứ khác thường trong đống lá!', 'The book can be read. Now for what is odd among the leaves!'),
  })),
  rv_s86c_teach2: early(teach({
    who: 'tripitaka', next: 'rv_s86c_read',
    list: [
      { ch: '引', word: '吸引', say: V('弓 cây cung và một nét kéo 丨: 引, kéo tới. 吸 hút + 引: THU HÚT!', '弓, a bow, and a stroke that pulls: 引, to draw. 吸, to breathe in, + 引: to ATTRACT!'), does: alone('lnreaders') },
      { ch: '少', word: '少见', say: V('小 nhỏ, thêm một nét gạt đi: 少, ít. 少 + 见 thấy: ít ai thấy, HIẾM!', '小, small, and one stroke more: 少, few. 少 + 见, to see: seldom seen, RARE!'), does: alone('lnrare') },
      { ch: '数', word: '多数', only: PARTS.数, say: V('Bên trái có sẵn. Viết 攵 bên phải: 数, con số. 多 nhiều + 数: ĐA SỐ!', 'The left side is there. Write 攵 on the right: 数, a number. 多, many, + 数: MOST!'), does: alone('lnmost') },
    ],
    after: V('Cái 少见 thì 吸引 mắt nhìn, giữa 多数 giống nhau!', 'What is 少见 will 吸引 the eye, as 多数 look the same!'),
  })),
  rv_s86c_read: early(readTo({
    who: 'sandy', name: V('Lời ghi trên lá', 'Notes on the leaves'), label: GO, button: HERE, words: ['吸引', '少见', '多数'], row: SPOTS_C, next: 'rv_s86c_hear2',
    say: V('Có người viết ba câu lên ba chiếc lá to. Đọc từng câu: nó nói về hình nào?', 'Somebody wrote three lines on three big leaves. Read each one: which picture is it about?'),
    after: V('Ba chiếc lá, ba câu, đúng cả ba!', 'Three leaves, three lines, and all three right!'),
    notices: [
      { line: 'rv_s86_readers', words: ['吸引'], need: 'readers', meant: LINE_C.readers, said: V('Đúng: sách hay kéo người tới! Chiếc lá tiếp theo.', 'Right: a good book draws people in! Next leaf.') },
      { line: 'rv_s86_most', words: ['多数'], need: 'most', meant: LINE_C.most, said: V('Đúng: năm trên bảy cánh tay! Còn một chiếc.', 'Right: five hands of seven! One left.') },
      { line: 'rv_s86_rare', words: ['少见'], need: 'rare', meant: LINE_C.rare, said: V('', '') },
    ],
  })),
  rv_s86c_hear2: early(heard(XIAO, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s86c_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn thử nói vào cái máy hình tai. Nghe rồi tới đúng hình!', 'Xiaoman tries out the ear-shaped receiver. Listen, and go to the right picture!'),
    after: V('Đa số, hiếm thấy, thu hút: không sót từ nào!', 'Most, rare, attract: you missed none!'),
  }))),
  rv_s86c_say: early(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['水', '光', '亮', '树林', '多数', '叶子', '鱼', '吸引', '我们'], whole: true, next: 'rv_s86c_ink2',
    after: V('Ánh sáng dưới kênh, lá vàng, và một con cá!', 'Light in the channel, yellow leaves, and a fish!'), rounds: ASKS_C,
  }))),
  rv_s86c_ink2: early(mend({
    who: 'tripitaka', words: ['吸引', '少见', '多数', '落'], hide: true, next: 'rv_s86c_shapes',
    get only() { return { 数: PARTS.数, 落: PARTS.落 }; },
    holes: [
      { hz: '吸引', at: 1, caption: V('thu hút', 'to attract'), line: '吸引' },
      { hz: '少见', at: 0, caption: V('hiếm thấy', 'rare'), line: '少见' },
      { hz: '多数', at: 1, caption: V('đa số', 'most'), line: '多数' },
      { hz: '落', at: 0, caption: V('rơi', 'to fall'), line: '落' },
    ],
    say: i => [V('Viết lên lá từ trí nhớ, trước khi gió thổi! “THU HÚT”: chữ cuối, 引.', 'Write on the leaves from memory, before the wind comes! “TO ATTRACT”: the last character, 引.'), V('“HIẾM THẤY”: chữ đầu, 少.', '“RARE”: the first character, 少.'), V('“ĐA SỐ”: chữ cuối, 数.', '“MOST”: the last character, 数.'), V('“RƠI”: 落.', '“TO FALL”: 落.')][i],
    after: V('Viết xong cả rồi. Giờ tìm hình lạ giữa đống lá!', 'All written. Now find the odd shape in the heap!'),
  })),
  rv_s86c_shapes: early(heard(RANGER, filling(SHAPES, SHAPED, {
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), words: ['多数', '少见', '吸引'], next: 'rv_s86c_days', button: V('Là cái này', 'It is this'), slip: 'lnsapling',
    say: V('Cô kiểm lâm chỉ từng thứ trên mặt đất. Nghe rồi tìm: cái nào là đa số, cái nào hiếm thấy?', 'The ranger points out things on the ground. Listen and find them: what is most, and what is rare?'),
    oops: V('Cây giấy nhảy ra cúi chào. Nghe lại nhé.', 'The paper sapling hops out and bows. Listen again.'), after: V('Chiếc lá hiếm thấy có hình con cá. Vì sao lại ở đây?', 'The rare leaf is shaped like a fish. Why is it here?'),
  }))),
  rv_s86c_days: early(finishing(DAYS, {
    who: 'sandy', name: () => V('Một ngày trong rừng', 'A day in the wood'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['落', '亮', '光'], next: 'rv_s86c_sun', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Sổ đủ chữ rồi. Lấy mặt trời giấy ra thử nào!', 'The book is whole. Now take out the paper sun!'),
  })),
  rv_s86c_sun: early(sunlight()),
  rv_s86c_pig: early(readable(lies({
    words: ['落', '亮', '吸引', '多数'], next: 'rv_s86c_film',
    say: V('Bát Giới nằm trên đống lá mà kể chuyện. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy lies on the heap of leaves and tells tales. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thề có con cá nháy mắt với mình. Lần này thì có thể là thật.', 'Pigsy swears that a fish winked at him. This time it may be true.'),
    rounds: [
      { line: lineOf('rv_s86_dawn'), honest: true, words: ['亮'], no: V('Nắng ngoài cửa sổ, đồng hồ 6:30: 天已经亮了 nói đúng!', 'The sun in the window, and 6:30: 天已经亮了 is true!'), scene: () => show('lndawn', 1.4, .1, .95) },
      { line: lineOf('rv_s86_falling'), honest: false, words: ['落'], no: V('Đây là mấy cái đĩa sạch, đâu có chiếc lá nào rơi!', 'Those are clean plates, and no leaf is falling!'), scene: () => show('lneaten', 1.4, .1, .95) },
      { line: lineOf('rv_s86_most'), honest: false, words: ['多数'], no: V('Đây là tuyết giữa mùa hè, đâu có ai giơ tay!', 'That is snow in summer, and nobody has a hand up!'), scene: () => show('lnrare', 1.4, .1, .95) },
      { line: lineOf('rv_s86_readers'), honest: true, words: ['吸引'], no: V('Sáu người vây quanh cuốn sách: 吸引了很多读者 nói đúng!', 'Six people round one book: 吸引了很多读者 is true!'), scene: () => show('lnreaders', 1.4, .1, .95) },
    ],
  }))),
  rv_s86c_film: early(halves(tell({
    who: 'villager', name: () => RANGER, line: () => 'rv_s86_river', next: 'rv_s86c_end', watch: ROOM,
    enter: () => { fresh(); show('lnchannel', -2.7, -3.4, 1); ranger(.1, -2.6, { r: .3, mood: 'wave' }); xiao(1.9, -2.6, { r: .3 }); place(4.9, .7); },
    text: () => V('Theo hướng con cá, vệt sáng chảy dọc một con kênh hẹp. Đúng cái ngày cành cây che đường dây, kênh này cũng đổi dòng.', 'Where the fish points, the light runs down a narrow channel. On the very day the branch grew over the line, this water changed its course too.'),
  }))),
  rv_s86c_end: early({
    who: 'wukong', read: true, apart: true, next: 'rv_s87a_intro', watch: () => ROOM, card: () => wonCard(GROVE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s86a_intro') }],
    enter: () => { show('lntags', -2.7, -3.4, 1); ranger(.1, -2.7, { r: .1, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.3 }); place(4.9, .6); tomorrow(...GROVE_C); sfx.win(); },
    say: V('Con kênh đổ ra một dòng sông đầy thẻ tên trôi lềnh bềnh. Tên của ai vậy? Chơi lại chặng này, hay nghỉ ở đây?', 'The channel leads to a river full of floating name tags. Whose names are they? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s86a_intro'], [TWO, 'rv_s86b_intro'], [THREE, 'rv_s86c_intro']] as const) onMeadow(steps, from, V('Khu rừng trên dây', 'A forest on the wire'));
