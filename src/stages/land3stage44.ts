// A Laugh Behind the Lens (design/stage-44-plan.md): Stage 44, in Lin's photo studio. The painter has painted a sad family, as the tape was only heard as far as the click.
// Chapter 44A pairs pictures with their sound, 44B puts what the speaker says before, at or after the click, 44C makes the film one frame longer:
// a hand appears beside the family, and somebody laughs behind the camera.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Focus, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { studio } from '../world/studio';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const LENS_A = ['照相', '面前', '画家', '表演', '节目', '音乐', '耳机'];
export const LENS_B = ['耳朵', '声音', '声', '难听', '难过', '哭', '生气'];
export const LENS_C = ['感到', '心里', '身边', '好像', '突然', '发现'];

const PAINTER = V('Cô họa sĩ', 'The painter'), EATER = V('Quỷ Nuốt Chữ', 'The Word-Eater'), TAPE = V('Giọng trong băng', 'The voice on the tape'), HOST = V('Loa phòng chụp', 'The studio loudspeaker'), ELDER = V('Một giọng lớn tuổi', 'An older voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff], NONE = V('', '');
const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.2, tall: { y: 1, d: 20.5 } };

/** In the studio. happy: the painted family laughs at last. */
const room = (s: Step, happy = false): Step => { const { enter } = s; return at('studio')(Object.assign(s, { enter: () => { hour(.2); studio.happy = happy; enter?.(); } })); };
const painter = (x: number, z: number, more: Partial<Guest> = {}): void => put('painter', x, z, more), eater = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
/** The two of the opening and the end of a chapter: they stand side by side, and nobody before them. */
const pair = (p: Guest['mood'], e: Guest['mood']): void => { painter(-1, -2.6, { r: .25, mood: p }); eater(1.5, -2.6, { r: -.25, mood: e }); place(4.9, .7); };
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

// ---- What the chapters share: four things in a row, read about or heard about -----------------------------------------------------------
interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
interface Call { need: string; words: string[]; line: string; meant: Both }
interface Notice extends Call { said: Both }
const FROM = [-4.2, -1.4, 1.4, 4.2] as const, SPOTS = ['w', 'x', 'y', 'z'];
const one = (i: number, what: Thing, vi: string, en: string, size = .95): Row[string] => ({ x: FROM[i], put: x => show(what, x, .1, size), is: V(vi, en) });
const lay = (row: Row): void => { clearCloth(); for (const s of Object.values(row)) s.put(s.x); };
/** Listening (T10): a line is heard, and one of the four things fits. */
const hearFour = (o: { row: Row; calls: Call[]; name: Both; next: string; say: Both; after: Both }): Step => {
  const put4 = (): void => lay(o.row), s = byEar(craft, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], from: [0, 4.8], folk: [], next: o.next, watch: FOUR, enter: put4, calm: put4, say: o.say, after: () => o.after,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: V('Cảnh này', 'This one') }])),
    rounds: () => o.calls.map((c): Heard => ({ line: hears(c.line, `${c.line}_not`), need: c.need, words: c.words, win: () => sfx.good(), next: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'), wrong: id => both(o.row[id].is, c.meant) })),
  });
  return room(readable(Object.assign(s, { label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), name: () => o.name })));
};
/** Reading (T6): a note in Chinese only, and the one of the four things it fits. */
const readFour = (o: { row: Row; notices: Notice[]; name: Both; next: string; say: Both; after: Both }): Step => {
  let r = 0, still = false;
  const target = ([id, s]: [string, Row[string]]): Target => {
    const n = o.notices[r], here = { x: s.x, z: 1, reach: 1.3, y: 3.3, id, words: n.words, button: V('Dán vào đây', 'Stick it here') };
    if (id !== n.need) return { ...here, no: both(s.is, n.meant), act: () => burst(s.x, 1.4, .8, 16, GREY) };
    return { ...here, act: () => {
      burst(s.x, 1.4, .8, 28, GOLD); if (r === o.notices.length - 1) { solved(lineOf(n.line)); return; }
      still = true; nextRound(n.said); say(lineOf(n.line)); q.t = -2.2; later(2.2, () => { still = false; r++; lay(o.row); place(0, 4.8); q.look = 0; paint(); });
    } };
  };
  return room({
    who: 'sandy', name: () => o.name, label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), kind: 'T6', words: [...new Set(o.notices.flatMap(n => n.words))], next: o.next, after: o.after, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: FROM[0], z: 1 }),
    get line() { return lineOf(o.notices[r].line); }, get film() { return q.done ? undefined : () => ({ zh: [lineOf(o.notices[r].line)], open: false }); },
    say: o.say, enter: () => { r = 0; still = false; place(0, 4.8); q.look = 0; lay(o.row); }, go: () => still ? [] : Object.entries(o.row).map(target),
  });
};
/** One line of the tape, and the still it belongs to. row: the four of this round, from left to right. */
interface Cut { row: readonly Thing[]; need: Thing; line: string; words: string[]; next?: Both }
/** Listening to stills (T10): the four of them change places between rounds. A wrong one throws Pigsy's elbow onto the screen, and the four come back.
 *  laid: what already hangs behind the row. */
const stills = (o: { cuts: Cut[]; is: Record<string, Both>; name: Both; label: Both; words: string[]; next: string; say: Both; after: Both; line?: (c: Cut) => string; laid?: (r: number) => void; button: Both; slip: Both }): Step => {
  let r = 0; const put4 = (): void => { clearCloth(); o.cuts[r].row.forEach((what, i) => show(what, FROM[i], .1, .95)); o.laid?.(r); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: o.words, from: [0, 4.8], folk: [], next: o.next, watch: FOUR, enter: () => { r = 0; put4(); }, calm: () => { r++; put4(); }, say: o.say, after: () => o.after,
    spots: Object.fromEntries(SPOTS.map((d, i): [string, Spot] => [d, { x: FROM[i], z: 1, y: 3.3, button: o.button }])),
    rounds: () => o.cuts.map((c): Heard => ({ line: o.line?.(c) ?? lineOf(c.line), need: SPOTS[c.row.indexOf(c.need)], words: c.words, win: () => { sfx.good(); if (c === o.cuts.at(-1)) o.laid?.(o.cuts.length); }, next: c.next, wrong: id => both(o.is[c.row[SPOTS.indexOf(id)]], o.slip) })),
  }), { go } = s;
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); const now = r; clearCloth(); show('zlelbow', 0, -2.4, 1.15); later(2.6, () => { if (now === r && !q.done) put4(); }); } } : t);
  return room(readable(Object.assign(s, { label: o.label, name: () => o.name })));
};
/** What a wrong order says: the whole of it, and why its first wrong board is wrong. */
const gag = (want: string[], mean: (got: string[]) => Both, why: Both[]) => (got: string[]): Both => { const t = mean(got), w = why[got.findIndex((x, i) => x !== want[i])]; return V(`${got.join('')}: “${t.vi}” ${w.vi}`, `${got.join('')}: “${t.en}” ${w.en}`); };
/** Do As I Say (T6), beside whoever is spoken to. win, slip: what each round shows. */
const bossing = (o: { words: string[]; next: string; after: Both; who: (turn: number) => void; asks: Omit<Errand, 'does'>[]; win: Thing[]; slip: Thing[] }): Step => {
  let turn = 0;
  const does = (_: string[], right: boolean): void => { clearCloth(); if (!right) put('pigsy', -1.4, .3, { r: .3, mood: 'angry' }); else o.who(turn); show((right ? o.win : o.slip)[turn], 1.3, 0, .95); poof(right); if (right) turn++; };
  const s = errands(beside(() => { o.who(Math.min(turn, o.asks.length - 1)); show(o.win[turn] ?? o.win[0], 3.7, -.4, .72); }), { who: 'wukong', words: o.words, whole: true, next: o.next, after: o.after, rounds: o.asks.map(a => ({ ...a, does })) }), { enter } = s;
  return room(Object.assign(s, { enter: () => { turn = 0; enter?.(); } }));
};
const fine = (hz: string, what: Thing, vi: string, en: string, words: string[]) => ({ hz, under: thing(what, .95), no: V(vi, en), words });
const wrong = (hz: string, what: Thing, truth: string, words: string[]) => ({ hz, under: thing(what, .95), lies: true, truth, words });
const told = (line: string, what: Thing, honest: boolean, words: string[], vi: string, en: string) => ({ line: lineOf(line), honest, words, no: V(vi, en), scene: () => show(what, 1.05, .1, .82) });

// ---- Chapter 44A: Before the shutter ------------------------------------------------------------------------------------------------------
const SHOTS: Row = {
  photo: one(0, 'zlphoto', 'Máy ảnh đang chớp đèn: 照相.', 'A camera, and its flash goes off: 照相.'), painter: one(1, 'zlpainter', 'Người này vẽ tranh trên giá: 画家.', 'This one paints at an easel: 画家.'),
  front: one(2, 'zlfront', 'Một người đứng ngay trước người kia: 面前.', 'One stands right before the other: 面前.'), show: one(3, 'zlstage', 'Sân khấu, màn đỏ, khán giả: 表演.', 'A stage, red curtains, people watching: 表演.'),
};
const SHOT = {
  photo: V('Câu này là 我们照相吧: CHỤP ẢNH đi.', 'It says 我们照相吧: let’s TAKE A PHOTO.'), painter: V('Câu này là 她是画家: cô ấy là HỌA SĨ.', 'It says 她是画家: she is a PAINTER.'),
  front: V('Câu này là 他站在我面前: anh ấy đứng TRƯỚC MẶT mình.', 'It says 他站在我面前: he stands IN FRONT OF me.'), show: V('Câu này là 表演开始了: buổi BIỂU DIỄN bắt đầu.', 'It says 表演开始了: the PERFORMANCE has begun.'),
};
const SHOT_CALLS: Call[] = [
  { need: 'front', words: ['面前'], line: 'l3s44_front', meant: SHOT.front }, { need: 'show', words: ['表演'], line: 'l3s44_show', meant: SHOT.show },
  { need: 'photo', words: ['照相'], line: 'l3s44_photo', meant: SHOT.photo }, { need: 'painter', words: ['画家'], line: 'l3s44_painter', meant: SHOT.painter },
];
const ITEM: Record<string, Both> = {
  zlmusic: V('Đây là máy hát với mấy nốt nhạc: 音乐.', 'This is a gramophone with its notes: 音乐.'), zldance: V('Đây là hai người đang múa: 跳舞.', 'These are two dancers: 跳舞.'),
  zlphoto: V('Đây là máy ảnh đang chụp: 照相.', 'This is a camera at work: 照相.'), zlpainter: V('Đây là người đang vẽ: 画画.', 'This is somebody painting: 画画.'),
};

const ONE: Record<string, Step> = {
  l3s44a_intro: room(halves(tell({
    who: 'villager', name: () => EATER, line: () => 'l3s44_ear', next: 'l3s44a_teach1', watch: ROOM, enter: () => { fresh(); pair('sad', 'wave'); },
    text: () => V('Phòng chụp của cô Lâm! Máy ảnh còn đây, người thì không. Cô họa sĩ vẽ lại tấm ảnh gia đình theo cuộn băng cũ, mà mặt ai cũng buồn thiu. Quỷ Nuốt Chữ áp tai vào băng: hình như có giọng ai…', 'Lin’s own studio! The camera is here, but Lin is not. The painter is copying a family photo by listening to an old tape, and every face looks miserable. The Word-Eater puts an ear to the tape: is that somebody’s voice?'),
  }))),
  l3s44a_teach1: room(teach({
    who: 'sandy', next: 'l3s44a_read',
    list: [
      { ch: '照', word: '照相', only: PARTS.照, say: V('Viết 灬, bốn đốm lửa, ở dưới: 照, rọi sáng. Thêm 相 là CHỤP ẢNH!', 'Write 灬, four sparks, below: 照, to shine a light. With 相: to TAKE A PHOTO!'), does: alone('zlphoto') },
      { ch: '前', word: '面前', only: PARTS.前, say: V('面 mặt + 前 trước: ngay TRƯỚC MẶT!', '面 face + 前 front: right IN FRONT OF somebody!'), does: alone('zlfront') },
      { ch: '画', word: '画家', say: V('画 vẽ + 家 người giỏi nghề: HỌA SĨ!', '画 to paint + 家 somebody at home in a craft: a PAINTER!'), does: alone('zlpainter') },
      { ch: '演', word: '表演', only: PARTS.演, say: V('Viết 氵 giọt nước, bên trái. 表 bày ra + 演 diễn: BIỂU DIỄN!', 'Write 氵, water, on the left. 表 to show + 演 to act: to PERFORM!'), does: alone('zlstage') },
    ],
    after: V('照相 cần máy ảnh, 画家 cần bút. 表演 là diễn cho người khác xem, ngay 面前 họ!', '照相 needs a camera, a 画家 needs a brush. And 表演 is done for others, right 面前!'),
  })),
  l3s44a_read: readFour({
    row: SHOTS, name: V('Nhãn sau ảnh', 'A label from an old photo'), next: 'l3s44a_hear1',
    say: V('Nhãn ảnh của cô Lâm bong ra hết. Đọc từng nhãn rồi dán về đúng cảnh!', 'The labels have come off Lin’s photos. Read each one, and stick it back where it belongs!'), after: V('Bốn nhãn đã về chỗ cũ. Giờ thử nghe băng!', 'All four labels are back. Now for the tape!'),
    notices: [
      { line: 'l3s44_painter', words: ['画家'], need: 'painter', meant: SHOT.painter, said: V('Đúng người cầm bút vẽ! Nhãn tiếp theo.', 'The one with the brush! Next label.') }, { line: 'l3s44_front', words: ['面前'], need: 'front', meant: SHOT.front, said: V('Đúng, ngay trước mặt! Nhãn tiếp theo.', 'Right in front! Next label.') },
      { line: 'l3s44_photo', words: ['照相'], need: 'photo', meant: SHOT.photo, said: V('Tách! Đúng rồi. Còn một nhãn.', 'Click! That is it. One left.') }, { line: 'l3s44_show', words: ['表演'], need: 'show', meant: SHOT.show, said: NONE },
    ],
  }),
  l3s44a_hear1: hearFour({ row: SHOTS, calls: SHOT_CALLS, name: TAPE, next: 'l3s44a_ink1', say: V('Cuộn băng quay. Nghe rồi tới đúng cảnh!', 'The tape is turning. Listen, and go to the right scene!'), after: V('Hình nào tiếng nấy! Cô họa sĩ tháo tai nghe, ngạc nhiên.', 'Every picture has its sound! The painter takes off the headphones, surprised.') }),
  l3s44a_ink1: room(mend({
    who: 'tripitaka', words: ['照相', '面前', '画家', '表演'], trace: true, hide: true, next: 'l3s44a_teach2',
    get only() { return { 照: PARTS.照, 相: PARTS.相, 演: PARTS.演, ...gaps({ 面: PARTS.面, 前: PARTS.前, 家: PARTS.家, 表: [4, 5, 6, 7] }) }; },
    holes: [
      { hz: '我们照相吧', at: [2, 3], caption: V('chụp ảnh đi', 'let’s take a photo'), line: '照相' }, { hz: '在我面前', at: [2, 3], caption: V('trước mặt mình', 'in front of me'), line: '面前' },
      { hz: '她是画家', at: 3, caption: V('cô ấy là họa sĩ', 'she is a painter'), line: '画家' }, { hz: '看表演', at: [1, 2], caption: V('xem biểu diễn', 'watch a performance'), line: '表演' },
    ],
    say: i => [V('Thuốc rửa ảnh làm nhòe biển! “Chụp ảnh đi”: đốm lửa, rồi con mắt.', 'The developer has washed out the signs! “Let’s take a photo”: the sparks, then the eye.'), V('“Trước mặt mình”: mặt, rồi trước.', '“In front of me”: face, then front.'), V('“Cô ấy là họa sĩ”: đã có vẽ, còn thiếu người trong nghề.', '“She is a painter”: to paint is there, the 家 is missing.'), V('“Xem biểu diễn”: bày ra, rồi diễn.', '“Watch a performance”: to show, then to act.')][i],
    after: V('Biển rõ rồi. Tối đó còn có cả một chương trình!', 'The signs are clear. And there was a whole show that evening!'),
  })),
  l3s44a_teach2: room(teach({
    who: 'tripitaka', next: 'l3s44a_signs',
    list: [
      { ch: '节', word: '节目', say: V('节 từng đốt, như đốt tre + 目 mục: một TIẾT MỤC!', '节 a section, as of bamboo + 目 an item: one ITEM of a show!'), does: alone('zlprogram') },
      { ch: '音', word: '音乐', only: PARTS.音, say: V('立 đứng ở trên. Viết 日 ở dưới: 音, âm thanh.', '立, to stand, is on top. Write 日 below: 音, a sound.'), does: alone('zlmusic') },
      { ch: '乐', word: '音乐', say: V('音 âm + 乐 nhạc: ÂM NHẠC!', '音 sound + 乐 music: MUSIC!'), does: alone('zlmusic') },
      { ch: '耳', word: '耳机', say: V('Hình cái tai! 耳 tai + 机 máy: TAI NGHE!', 'The picture of an ear! 耳 ear + 机 machine: HEADPHONES!'), does: alone('zlphones') },
    ],
    after: V('一个节目 là một tiết mục. Đeo 耳机 vào là nghe được 音乐!', '一个节目 is one item of a show. Put on your 耳机 and you hear the 音乐!'),
  })),
  l3s44a_signs: room(impostor({
    who: 'sandy', words: ['节目', '音乐', '耳机'], next: 'l3s44a_show', say: V('Bát Giới dán nhãn cho kho đồ. Một tấm sai! Tấm nào?', 'Pigsy has labelled the storeroom, and one label is wrong. Which?'), after: V('Nhãn đúng cả rồi. Đeo tai nghe vào thôi!', 'Every label is right. On with the headphones!'),
    rounds: [
      { said: V('Đúng! Đeo lên tai: 耳机. Thêm lượt nữa.', 'Right! It goes over the ears: 耳机. Once more.'), stands: [wrong('电话', 'zlphones', '耳机', ['耳机']), fine('音乐', 'zlmusic', 'Máy hát với nốt nhạc: 音乐 đúng rồi.', 'A gramophone and its notes: 音乐 is right.', ['音乐']), fine('画家', 'zlpainter', 'Người đang vẽ: 画家 đúng rồi.', 'Somebody painting: 画家 is right.', ['画家'])] },
      { said: V('Đúng! Tiếng từ máy hát là 音乐. Lượt cuối.', 'Right! What comes out of a gramophone is 音乐. Last one.'), stands: [fine('三个节目', 'zlprogram', 'Tờ chương trình có ba mục: 三个节目 đúng rồi.', 'The sheet lists three items: 三个节目 is right.', ['节目']), fine('耳机', 'zlphones', 'Hai miếng úp lên tai: 耳机 đúng rồi.', 'Two cushions for the ears: 耳机 is right.', ['耳机']), wrong('照相', 'zlmusic', '音乐', ['音乐', '照相'])] },
      { said: NONE, stands: [fine('照相', 'zlphoto', 'Máy ảnh chớp đèn: 照相 đúng rồi.', 'A camera with its flash: 照相 is right.', ['照相']), wrong('面包', 'zlprogram', '节目', ['节目']), fine('耳机', 'zlphones', 'Hai miếng úp lên tai: 耳机 đúng rồi.', 'Two cushions for the ears: 耳机 is right.', ['耳机'])] },
    ],
  })),
  l3s44a_show: stills({
    cuts: [
      { row: ['zldance', 'zlpainter', 'zlmusic', 'zlphoto'], need: 'zlmusic', line: 'l3s44_one', words: ['节目', '音乐'], next: V('Nhạc nổi lên! Tấm phim tiếp theo.', 'The music strikes up! Next still.') },
      { row: ['zldance', 'zlphoto', 'zlpainter', 'zlmusic'], need: 'zldance', line: 'l3s44_two', words: ['节目'], next: V('Đúng điệu múa ấy! Còn tấm cuối.', 'That is the dance! One more still.') },
      { row: ['zlmusic', 'zlphoto', 'zldance', 'zlpainter'], need: 'zlphoto', line: 'l3s44_three', words: ['节目', '照相'] },
    ],
    is: ITEM, name: HOST, label: V('Nghe rồi chiếu phim', 'Listen and show the still'), words: ['节目', '音乐', '照相'], next: 'l3s44a_say', line: c => hears(c.line, `${c.line}_not`), button: V('Chiếu tấm này', 'Show this one'),
    slip: V('Bấm nhầm rồi! Trên màn hiện ra… cái khuỷu tay của Bát Giới. Nghe lại nhé.', 'Too soon! What appears on the screen is… Pigsy’s elbow. Listen again.'),
    say: V('Đeo tai nghe vào! Loa giới thiệu từng tiết mục. Nghe xong, chiếu đúng tấm phim của nó.', 'Headphones on! The loudspeaker announces each item. When you have heard it, show the still that goes with it.'), after: V('Hình và tiếng đã khớp! Ba tiết mục, tiết mục cuối là chụp ảnh.', 'Picture and sound fit together! Three items, and the last was a photograph.'),
  }),
  l3s44a_say: bossing({
    words: ['请', '站', '面前', '你', '喜欢', '节目', '我', '听', '音乐'], next: 'l3s44a_ink2', after: V('Cô họa sĩ cười, đưa bạn một bên tai nghe.', 'The painter smiles, and holds out one side of the headphones.'),
    who: t => painter(-3.5, .2, { r: .4, mood: t === 1 ? 'wave' : '' }), win: ['zlfront', 'zlprogram', 'zlmusic'], slip: ['zlside', 'buns', 'noodles'],
    asks: [
      { slots: [['别', '请'], ['站在', '睡在'], ['桌子上', '我面前']], want: ['请', '站在', '我面前'], about: ['请', '站', '面前'], line: lineOf('l3s44_stand'), say: V('Cô họa sĩ cứ nấp sau giá vẽ. Mời cô: XIN HÃY ĐỨNG TRƯỚC MẶT TÔI!', 'The painter hides behind the easel. Say: PLEASE STAND IN FRONT OF ME!'), said: V('Cô bước ra trước máy ảnh. Giờ hỏi cô một câu!', 'She steps out before the camera. Now ask her something!'),
        gag: gag(['请', '站在', '我面前'], x => V(`${x[0] === '请' ? 'Xin hãy' : 'Đừng'} ${x[1] === '站在' ? 'đứng' : 'ngủ'} ${x[2] === '我面前' ? 'trước mặt tôi' : 'trên bàn'}.`, `${x[0] === '请' ? 'Please' : 'Don’t'} ${x[1] === '站在' ? 'stand' : 'sleep'} ${x[2] === '我面前' ? 'in front of me' : 'on the table'}.`), [
          V('Cô lùi luôn ra sau tấm rèm! Mời ai thì dùng 请.', 'She backs away behind the curtain! To invite somebody, use 请.'), V('Bát Giới nằm lăn ra, ngáy khò khò. ĐỨNG là 站.', 'Pigsy lies down at once and snores. To STAND is 站.'), V('Bát Giới leo lên bàn, cái bàn kêu răng rắc! TRƯỚC MẶT TÔI là 我面前.', 'Pigsy climbs onto the table, and it creaks! IN FRONT OF ME is 我面前.')]) },
      { slots: [['你', '猫'], ['想吃', '喜欢'], ['哪个节目', '哪个包子']], want: ['你', '喜欢', '哪个节目'], about: ['你', '喜欢', '节目'], line: lineOf('l3s44_which'), say: V('Hỏi cô về chương trình: BẠN THÍCH TIẾT MỤC NÀO?', 'Ask her about the show: WHICH ITEM DO YOU LIKE?'), said: V('Cô chỉ vào nốt nhạc, tiết mục đầu tiên! Rồi cô hỏi lại: bạn đang làm gì đấy?', 'She points at the note, the first item! Then she asks what you are doing.'),
        gag: gag(['你', '喜欢', '哪个节目'], x => V(`${x[0] === '你' ? 'Bạn' : 'Con mèo'} ${x[1] === '喜欢' ? 'thích' : 'muốn ăn'} ${x[2] === '哪个节目' ? 'tiết mục' : 'cái bánh bao'} nào?`, `Which ${x[2] === '哪个节目' ? 'item' : 'bun'} ${x[0] === '你' ? 'do you' : 'does the cat'} ${x[1] === '喜欢' ? 'like' : 'want to eat'}?`), [
          V('Con mèo ngáp dài, chẳng thích tiết mục nào. BẠN là 你.', 'The cat yawns: none of them. YOU is 你.'), V('Bát Giới cắn thử tờ chương trình: toàn mùi mực! THÍCH là 喜欢.', 'Pigsy takes a bite of the programme, and it tastes of ink! To LIKE is 喜欢.'), V('Bát Giới bưng cả lồng bánh bao ra cho cô chọn. TIẾT MỤC là 节目.', 'Pigsy brings a whole basket of buns to choose from. An ITEM of the show is 节目.')]) },
      { slots: [['狗', '我'], ['在听', '在吃'], ['面条儿', '音乐']], want: ['我', '在听', '音乐'], about: ['我', '听', '音乐'], line: lineOf('l3s44_listening'), say: V('Bạn đang đeo tai nghe. Trả lời cô: MÌNH ĐANG NGHE NHẠC!', 'You have the headphones on. Tell her: I AM LISTENING TO MUSIC!'),
        gag: gag(['我', '在听', '音乐'], x => V(`${x[0] === '我' ? 'Mình' : 'Con chó'} đang ${x[1] === '在听' ? 'nghe' : 'ăn'} ${x[2] === '音乐' ? 'nhạc' : 'mì'}.`, `${x[0] === '我' ? 'I am' : 'The dog is'} ${x[1] === '在听' ? 'listening to' : 'eating'} ${x[2] === '音乐' ? 'music' : 'noodles'}.`), [
          V('Con chó vểnh hai tai, chờ được đeo tai nghe. MÌNH là 我.', 'The dog pricks up both ears and waits for the headphones. I is 我.'), V('Bát Giới nhai thử dây tai nghe. Dai quá! NGHE là 听.', 'Pigsy chews on the cord of the headphones. Tough! To LISTEN is 听.'), V('Bát Giới ghé tai vào bát mì: im phăng phắc. NHẠC là 音乐.', 'Pigsy holds an ear to a bowl of noodles: not a sound. MUSIC is 音乐.')]) },
    ],
  }),
  l3s44a_ink2: room(mend({
    who: 'tripitaka', words: ['节目', '音乐', '耳机'], hide: true, next: 'l3s44a_pig',
    get only() { return { 音: PARTS.音, ...gaps({ 节: [3, 4], 目: [2, 3, 4], 机: [4, 5], 耳: [2, 3, 4, 5] }) }; },
    holes: [{ hz: '哪个节目', at: [2, 3], caption: V('tiết mục nào', 'which item'), line: '节目' }, { hz: '听音乐', at: [1, 2], caption: V('nghe nhạc', 'listen to music'), line: '音乐' }, { hz: '我的耳机', at: [2, 3], caption: V('tai nghe của mình', 'my headphones'), line: '耳机' }],
    say: i => [V('Viết lại tờ chương trình, từ trí nhớ! “Tiết mục nào”: đốt tre, rồi con mắt.', 'Rewrite the programme, from memory! “Which item”: a section, then an eye.'), V('“Nghe nhạc”: âm thanh, rồi nhạc.', '“Listen to music”: sound, then music.'), V('“Tai nghe của mình”: cái tai, rồi cái máy.', '“My headphones”: ear, then machine.')][i],
    after: V('Tờ chương trình như mới! Mà ai đang ngồi ghế đạo diễn kia?', 'The programme is as good as new! But who is sitting in the director’s chair?'),
  })),
  l3s44a_pig: room(readable(lies({
    words: ['表演', '音乐', '耳机', '面前'], next: 'l3s44a_end', say: V('Bát Giới giới thiệu từng tấm phim. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy announces the stills. If it fits, walk to 对. If not, to 不对!'), after: V('Bát Giới cúi chào khán giả, và ngã khỏi ghế.', 'Pigsy bows to the audience, and falls off the chair.'),
    rounds: [
      told('l3s44_he_listens', 'zlpainter', false, ['音乐'], 'Người này đang vẽ, có nghe 音乐 đâu!', 'This one is painting, and not listening to 音乐!'), told('l3s44_show', 'zlstage', true, ['表演'], 'Màn mở, người múa kìa: 表演开始了 là đúng!', 'The curtain is open, somebody dances: 表演开始了 is true!'),
      told('l3s44_phones', 'zlphones', true, ['耳机'], 'Hai miếng úp lên tai: 这是我的耳机 là đúng!', 'Two cushions for the ears: 这是我的耳机 is true!'), told('l3s44_front', 'zlside', false, ['面前'], 'Hai người ngồi cạnh nhau, chẳng ai đứng 面前 ai!', 'The two sit side by side, and nobody stands 面前 anybody!'),
    ],
  }))),
  l3s44a_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s44b_intro', watch: () => ROOM, card: () => wonCard(LENS_A, g), enter: () => { pair('', 'cheer'); show('zlphones', -3.3, -3.4, .8); tomorrow(...LENS_A); sfx.win(); },
    say: V('Hình đã khớp với tiếng! Nhưng băng vẫn còn quay sau tiếng “tách”, mà cô họa sĩ chưa bao giờ nghe tới đó. Nghỉ ở đây, hay nghe tiếp?', 'Picture and sound are paired! But the tape runs on after the click, and the painter has never listened that far. Rest here, or keep listening?'),
  }),
};

// ---- Chapter 44B: Three sounds ------------------------------------------------------------------------------------------------------------
const SOUNDS: Row = {
  loud: one(0, 'zlloud', 'Người này nói qua cái loa: 大声说.', 'This one speaks through a megaphone: 大声说.'), ache: one(1, 'zlear', 'Người này sưng một bên tai: 耳朵疼.', 'This one has a swollen ear: 耳朵疼.'),
  ugly: one(2, 'zlugly', 'Một bên hát, bên kia bịt tai: 难听.', 'One sings, and the other covers both ears: 难听.'), voice: one(3, 'zlvoice', 'Nghe tiếng người ở bên kia tường: 听见声音.', 'Somebody is heard through the wall: 听见声音.'),
};
const SOUND = {
  ache: V('Câu này là 我的耳朵疼: đau TAI.', 'It says 我的耳朵疼: my EAR hurts.'), loud: V('Câu này là 请大声说: nói TO lên.', 'It says 请大声说: speak UP, in a big voice.'),
  voice: V('Câu này là 我听见了你的声音: nghe thấy GIỌNG bạn.', 'It says 我听见了你的声音: I heard your VOICE.'), ugly: V('Câu này là 这个声音很难听: âm thanh này KHÓ NGHE.', 'It says 这个声音很难听: this sound is HORRIBLE.'),
};
const SOUND_CALLS: Call[] = [
  { need: 'voice', words: ['声音'], line: 'l3s44_voice', meant: SOUND.voice }, { need: 'loud', words: ['声'], line: 'l3s44_loud', meant: SOUND.loud },
  { need: 'ugly', words: ['声音', '难听'], line: 'l3s44_ugly', meant: SOUND.ugly }, { need: 'ache', words: ['耳朵'], line: 'l3s44_ache', meant: SOUND.ache },
];
type Side = 'before' | 'click' | 'after';
/** Where on the tape each line belongs. It is the speaker's own word that counts, never a face. */
const CLICKS: { line: string; need: Side; words: string[]; meant: Both; next: Both }[] = [
  { line: 'l3s44_b_sad', need: 'before', words: ['照相', '难过'], meant: V('照相前: TRƯỚC khi chụp, cô ấy mới buồn.', '照相前: she was sad BEFORE the photo.'), next: V('Đúng! Cô họa sĩ ghi: buồn, nhưng là TRƯỚC tiếng tách.', 'Right! The painter notes: sad, but that was BEFORE the click.') },
  { line: 'l3s44_b_quiet', need: 'click', words: ['照相'], meant: V('照相的时候: đúng LÚC chụp, không ai nói gì.', '照相的时候: AT that moment nobody spoke.'), next: V('Đúng! Lúc bấm máy thì im phăng phắc.', 'Right! At the click itself, not a word.') },
  { line: 'l3s44_b_laugh', need: 'after', words: ['照相'], meant: V('照相后: chụp XONG mọi người mới cười.', '照相后: they laughed AFTER the photo.'), next: V('Đúng! Cô họa sĩ buông bút: “Cười? Tôi chưa nghe tới đoạn này!”', 'Right! The painter drops the brush: “Laughed? I never got that far!”') },
  { line: 'l3s44_b_cry', need: 'before', words: ['照相', '哭'], meant: V('照相前: TRƯỚC khi chụp cô ấy đã khóc.', '照相前: she cried BEFORE the photo.'), next: V('Đúng! Giọt nước mắt cũng là chuyện trước đó.', 'Right! The tears belong to the time before, too.') },
  { line: 'l3s44_b_calm', need: 'after', words: ['照相', '生气'], meant: V('照相后: chụp XONG cô ấy hết giận.', '照相后: AFTER the photo she was not angry any more.'), next: V('Đúng! Giận cũng tan rồi. Còn một câu.', 'Right! The anger was gone as well. One more line.') },
  { line: 'l3s44_b_nocry', need: 'click', words: ['照相', '哭'], meant: V('照相的时候: đúng LÚC chụp, không ai khóc.', '照相的时候: AT that moment nobody was crying.'), next: NONE },
];
const REELS: Record<Side, { x: number; what: Thing; button: Both; is: Both }> = {
  before: { x: -3.6, what: 'zlbefore', button: V('Trước tiếng “tách”', 'Before the click'), is: V('Đây là đoạn băng TRƯỚC tiếng “tách”.', 'This is the tape BEFORE the click.') }, click: { x: 0, what: 'zlclick', button: V('Đúng lúc “tách”', 'At the click'), is: V('Đây là đúng lúc “tách”.', 'This is the click itself.') },
  after: { x: 3.6, what: 'zlafter', button: V('Sau tiếng “tách”', 'After the click'), is: V('Đây là đoạn băng SAU tiếng “tách”.', 'This is the tape AFTER the click.') },
};
const clicking = (): Step => {
  const put3 = (): void => { clearCloth(); for (const r of Object.values(REELS)) show(r.what, r.x, .1); };
  return room(readable(Object.assign(byEar(craft, {
    who: 'villager', kind: 'T10', words: ['照相', '难过', '哭', '生气'], from: [1.8, 4.8], folk: [], next: 'l3s44b_say', watch: FOUR, enter: put3, calm: put3,
    spots: Object.fromEntries(Object.entries(REELS).map(([k, r]): [string, Spot] => [k, { x: r.x, z: 1, y: 3.2, button: r.button }])),
    say: V('Người trong ảnh tự kể lại hôm đó. Câu này xảy ra TRƯỚC, ĐÚNG LÚC hay SAU tiếng “tách”? Tới đúng đoạn băng!', 'Somebody in the photo tells about that day. Was it BEFORE, AT or AFTER the click? Go to that part of the tape!'), after: () => V('Trước thì buồn, sau thì cười. Tranh buồn vì cô họa sĩ dừng băng quá sớm!', 'Sad before, laughing after. The painting is sad because the tape was stopped too soon!'),
    rounds: () => CLICKS.map((c): Heard => ({ line: lineOf(c.line), need: c.need, words: c.words, win: () => { sfx.good(); if (c.need === 'click') burst(0, 1.9, .2, 30, [0xffffff, 0xffe08a]); }, next: c.next, wrong: id => both(REELS[id as Side].is, c.meant) })),
  }), { label: V('Nghe rồi xếp vào băng', 'Listen and place it on the tape'), name: () => TAPE })));
};

const TWO: Record<string, Step> = {
  l3s44b_intro: room(halves(tell({
    who: 'villager', name: () => PAINTER, line: () => 'l3s44_all_sad', next: 'l3s44b_teach1', watch: ROOM, enter: () => { fresh(); pair('sad', 'wave'); show('zlclick', -3.5, -3.6, .8); },
    text: () => V('Trên băng có ba tiếng: một tiếng thở dài, một tiếng “tách”, rồi một tiếng cười. Cô họa sĩ chỉ nghe tới tiếng thở dài là vội cầm bút. Mình nghe cho hết nhé!', 'There are three sounds on the tape: a sigh, a click, and a laugh. The painter heard the sigh and reached for the brush at once. Let us hear all of it!'),
  }))),
  l3s44b_teach1: room(teach({
    who: 'sandy', next: 'l3s44b_read',
    list: [
      { ch: '朵', word: '耳朵', only: PARTS.朵, say: V('Viết 木 cái cây, ở dưới: 朵, như bông hoa. 耳朵 là cái TAI!', 'Write 木, a tree, below: 朵, like a flower. 耳朵 is an EAR!'), does: alone('zlear') },
      { ch: '声', word: '声', only: PARTS.声, say: V('Viết 士 ở trên: 声, TIẾNG. 大声 là tiếng to!', 'Write 士 on top: 声, a VOICE, a SOUND. 大声 is a big voice!'), does: alone('zlloud') },
      { ch: '音', word: '声音', only: PARTS.音, say: V('声 tiếng + 音 âm: ÂM THANH, và cả GIỌNG NÓI!', '声 a sound + 音 a tone: a SOUND, and a VOICE too!'), does: alone('zlvoice') },
      { ch: '难', word: '难听', only: PARTS.难, say: V('Viết 又 bên trái: 难, khó. 难听 là KHÓ NGHE!', 'Write 又 on the left: 难, hard. 难听 is HORRIBLE to hear!'), does: alone('zlugly') },
    ],
    after: V('耳朵 để nghe 声音. Nghe hay là 好听, nghe dở là 难听.', 'The 耳朵 hears a 声音. A lovely one is 好听, a horrible one 难听.'),
  })),
  l3s44b_read: readFour({
    row: SOUNDS, name: V('Nhãn cuộn băng', 'The label of a tape'), next: 'l3s44b_hear1', say: V('Mỗi cuộn băng có một nhãn. Đọc rồi dán vào đúng cảnh!', 'Every tape has its label. Read it, and stick it where it belongs!'), after: V('Băng nào nhãn nấy! Bật lên nghe thử.', 'Every tape has its label! Let us play them.'),
    notices: [
      { line: 'l3s44_ugly', words: ['声音', '难听'], need: 'ugly', meant: SOUND.ugly, said: V('Đúng, bịt tai lại! Nhãn tiếp theo.', 'Right, cover your ears! Next label.') }, { line: 'l3s44_ache', words: ['耳朵'], need: 'ache', meant: SOUND.ache, said: V('Đúng cái tai đau! Nhãn tiếp theo.', 'The sore ear! Next label.') },
      { line: 'l3s44_voice', words: ['声音'], need: 'voice', meant: SOUND.voice, said: V('Đúng giọng nói sau bức tường! Còn một nhãn.', 'The voice behind the wall! One left.') }, { line: 'l3s44_loud', words: ['声'], need: 'loud', meant: SOUND.loud, said: NONE },
    ],
  }),
  l3s44b_hear1: hearFour({ row: SOUNDS, calls: SOUND_CALLS, name: TAPE, next: 'l3s44b_ink1', say: V('Băng quay rồi! Nghe rồi tới đúng cảnh.', 'The tape is running! Listen, and go to the right scene.'), after: V('Tai bạn thính thật! Cô họa sĩ kéo ghế lại gần.', 'What good ears you have! The painter pulls up a chair.') }),
  l3s44b_ink1: room(mend({
    who: 'tripitaka', words: ['耳朵', '声音', '声', '难听'], trace: true, hide: true, next: 'l3s44b_teach2',
    get only() { return { 朵: PARTS.朵, 声: PARTS.声, 音: PARTS.音, 难: PARTS.难, 听: PARTS.听, ...gaps({ 耳: [2, 3, 4, 5] }) }; },
    holes: [
      { hz: '我的耳朵', at: [2, 3], caption: V('tai của mình', 'my ear'), line: '耳朵' }, { hz: '你的声音', at: [2, 3], caption: V('giọng của bạn', 'your voice'), line: '声音' },
      { hz: '大声说', at: 1, caption: V('nói to', 'speak aloud'), line: '声' }, { hz: '很难听', at: [1, 2], caption: V('rất khó nghe', 'horrible to hear'), line: '难听' },
    ],
    say: i => [V('Nhãn băng bạc màu hết rồi! “Tai của mình”: cái tai, rồi bông hoa.', 'The labels have faded! “My ear”: the ear, then the flower.'), V('“Giọng của bạn”: tiếng, rồi âm.', '“Your voice”: a sound, then a tone.'), V('“Nói to”: đã có to, còn thiếu tiếng.', '“Speak aloud”: big is there, the voice is missing.'), V('“Rất khó nghe”: khó, rồi nghe.', '“Horrible to hear”: hard, then to listen.')][i],
    after: V('Nhãn rõ rồi. Giờ tới lòng người trong băng!', 'The labels are clear. Now for the feelings on the tape!'),
  })),
  l3s44b_teach2: room(teach({
    who: 'tripitaka', next: 'l3s44b_signs',
    list: [
      { ch: '过', word: '难过', say: V('难 khó + 过 qua: lòng khó qua được, BUỒN!', '难 hard + 过 to get through: a hard time, SAD!'), does: alone('zlsad') },
      { ch: '哭', word: '哭', only: PARTS.哭, say: V('Hai cái miệng 口口 há to. Viết 犬 con chó tru, ở dưới: KHÓC!', 'Two mouths 口口 wide open. Write 犬, a howling dog, below: to CRY!'), does: alone('zlcry') },
      { ch: '生', word: '生气', say: V('生 sinh ra + 气 hơi: bốc hơi lên đầu, TỨC GIẬN!', '生 to grow + 气 steam: steam comes out of your ears, ANGRY!'), does: alone('zlangry') },
    ],
    after: V('难过 là buồn trong lòng, 哭 là khóc ra nước mắt, 生气 là bốc khói!', '难过 is to be sad, 哭 is to shed tears, and 生气 lets off steam!'),
  })),
  l3s44b_signs: room(impostor({
    who: 'sandy', words: ['哭', '生气', '难过', '声音'], next: 'l3s44b_click', say: V('Cô họa sĩ đặt tên cho mấy bức phác. Một tấm sai! Tấm nào?', 'The painter has named these sketches, and one name is wrong. Which?'), after: V('Tên nào cũng đúng! Nhưng hôm đó ai cảm thấy gì, phải để họ tự nói.', 'Every name is right! But how they felt that day, only they can tell.'),
    rounds: [
      { said: V('Đúng! Nước mắt thành vũng: 哭. Thêm lượt nữa.', 'Right! A whole puddle of tears: 哭. Once more.'), stands: [fine('难听', 'zlugly', 'Bịt cả hai tai lại: 难听 đúng rồi.', 'Both ears covered: 难听 is right.', ['难听']), fine('耳朵疼', 'zlear', 'Tai sưng đỏ: 耳朵疼 đúng rồi.', 'A red, swollen ear: 耳朵疼 is right.', ['耳朵']), wrong('睡觉', 'zlcry', '哭', ['哭'])] },
      { said: V('Đúng! Bốc khói thế kia là 生气. Lượt cuối.', 'Right! Steam from both ears: 生气. Last one.'), stands: [wrong('高兴', 'zlangry', '生气', ['生气']), fine('大声说', 'zlloud', 'Nói qua cái loa: 大声说 đúng rồi.', 'Speaking through a megaphone: 大声说 is right.', ['声']), fine('哭', 'zlcry', 'Nước mắt thành vũng: 哭 đúng rồi.', 'A puddle of tears: 哭 is right.', ['哭'])] },
      { said: NONE, stands: [fine('听见声音', 'zlvoice', 'Nghe tiếng qua bức tường: 听见声音 đúng rồi.', 'Hearing somebody through the wall: 听见声音 is right.', ['声音']), wrong('吃饭', 'zlsad', '难过', ['难过']), fine('生气', 'zlangry', 'Dậm chân, bốc khói: 生气 đúng rồi.', 'Stamping and steaming: 生气 is right.', ['生气'])] },
    ],
  })),
  l3s44b_click: clicking(),
  l3s44b_say: bossing({
    words: ['请', '大', '声', '说', '我', '听见', '声音', '你', '别', '生气'], next: 'l3s44b_ink2', after: V('Cô họa sĩ bật cười: “Tôi giận cái tai của tôi thôi!”', 'The painter laughs: “I was only cross with my own ears!”'),
    who: t => { if (t === 1) eater(-3.5, .2, { r: .4, mood: 'wave' }); else painter(-3.5, .2, { r: .4, mood: t ? 'angry' : '' }); }, win: ['zlloud', 'zlvoice', 'zlglad'], slip: ['zlcry', 'buns', 'zlangry'],
    asks: [
      { slots: [['请', '别'], ['小声', '大声'], ['说', '哭']], want: ['请', '大声', '说'], about: ['请', '声', '说'], line: lineOf('l3s44_loud'), say: V('Cô họa sĩ thì thầm, chẳng ai nghe ra. Nói: XIN NÓI TO LÊN!', 'The painter whispers, and nobody can hear it. Say: PLEASE SPEAK UP!'), said: V('Giờ thì nghe rõ! Quỷ Nuốt Chữ cũng gọi từ sau rèm. Trả lời đi!', 'Now we can hear! The Word-Eater calls from behind the curtain as well. Answer!'),
        gag: gag(['请', '大声', '说'], x => V(`${x[0] === '请' ? 'Xin' : 'Đừng'} ${x[2] === '说' ? 'nói' : 'khóc'} ${x[1] === '大声' ? 'to' : 'nhỏ'}.`, `${x[0] === '请' ? 'Please' : 'Don’t'} ${x[2] === '说' ? 'speak' : 'cry'} ${x[1] === '大声' ? 'loudly' : 'softly'}.`), [
          V('Cô im bặt luôn. Nhờ ai thì dùng 请!', 'She falls silent altogether. To ask nicely, use 请!'), V('Cô nói nhỏ hơn nữa, Bát Giới chui cả đầu vào loa để nghe. TO là 大声.', 'She whispers even lower, and Pigsy crawls into the loudspeaker to hear. LOUDLY is 大声.'), V('Bát Giới òa khóc, nước mắt văng tung tóe! NÓI là 说.', 'Pigsy bursts into tears, and they splash everywhere! To SPEAK is 说.')]) },
      { slots: [['猫', '我'], ['听见了', '吃了'], ['你的包子', '你的声音']], want: ['我', '听见了', '你的声音'], about: ['我', '听见', '声音'], line: lineOf('l3s44_voice'), say: V('Quỷ Nuốt Chữ gọi: “Có nghe không?” Trả lời: MÌNH NGHE THẤY GIỌNG BẠN RỒI!', 'The Word-Eater calls: “Can you hear me?” Answer: I HEARD YOUR VOICE!'), said: V('Nó nhảy ra khỏi rèm, mừng quýnh. Nhưng cô họa sĩ thì đang giận chính mình…', 'It jumps out from the curtain, delighted. But the painter is angry with herself…'),
        gag: gag(['我', '听见了', '你的声音'], x => V(`${x[0] === '我' ? 'Mình' : 'Con mèo'} ${x[1] === '听见了' ? 'nghe thấy' : 'ăn'} ${x[2] === '你的声音' ? 'giọng' : 'bánh bao của'} bạn rồi.`, `${x[0] === '我' ? 'I' : 'The cat'} ${x[1] === '听见了' ? 'heard' : 'ate'} your ${x[2] === '你的声音' ? 'voice' : 'bun'}.`), [
          V('Con mèo kêu “meo”, coi như trả lời hộ. MÌNH là 我.', 'The cat says “meow”, and that is the answer. I is 我.'), V('Quỷ Nuốt Chữ ôm cổ họng: đừng ăn giọng của nó! NGHE THẤY là 听见.', 'The Word-Eater clutches its throat: do not eat that! To HEAR is 听见.'), V('Bát Giới giấu bánh ra sau lưng: bánh có kêu tiếng nào đâu? GIỌNG là 声音.', 'Pigsy hides a bun behind his back: it never made a sound! A VOICE is 声音.')]) },
      { slots: [['你', '我'], ['要', '别'], ['睡觉了', '生气了']], want: ['你', '别', '生气了'], about: ['你', '别', '生气'], line: lineOf('l3s44_not_angry'), say: V('Dỗ cô họa sĩ: BẠN ĐỪNG GIẬN NỮA!', 'Comfort the painter: DON’T BE ANGRY ANY MORE!'),
        gag: gag(['你', '别', '生气了'], x => V(`${x[0] === '你' ? 'Bạn' : 'Mình'} ${x[1] === '别' ? 'đừng' : 'sắp'} ${x[2] === '生气了' ? 'giận' : 'đi ngủ'}${x[1] === '别' ? ' nữa' : ' rồi'}.`, `${x[0] === '你' ? 'You' : 'I'} ${x[1] === '别' ? 'must not' : 'will soon'} ${x[2] === '生气了' ? 'be angry' : 'go to sleep'}.`), [
          V('Bát Giới tự vỗ đầu mình cho đỡ giận. BẠN là 你.', 'Pigsy pats his own head to calm down. YOU is 你.'), V('Cô càng bốc khói, khét cả rèm! ĐỪNG là 别.', 'More steam yet, and the curtain begins to singe! DON’T is 别.'), V('Cô mở to mắt: ai buồn ngủ đâu? GIẬN là 生气.', 'She opens her eyes wide: who is sleepy? ANGRY is 生气.')]) },
    ],
  }),
  l3s44b_ink2: room(mend({
    who: 'tripitaka', words: ['难过', '哭', '生气'], hide: true, next: 'l3s44b_pig',
    get only() { return { 难: PARTS.难, 哭: PARTS.哭, ...gaps({ 过: [3, 4, 5], 生: [2, 3, 4], 气: [3] }) }; },
    holes: [{ hz: '她很难过', at: [2, 3], caption: V('cô ấy rất buồn', 'she is very sad'), line: '难过' }, { hz: '别哭', at: 1, caption: V('đừng khóc', 'don’t cry'), line: '哭' }, { hz: '你生气了', at: [1, 2], caption: V('bạn giận rồi', 'you are angry'), line: '生气' }],
    say: i => [V('Ghi lời kể vào sổ, từ trí nhớ! “Cô ấy rất buồn”: khó, rồi qua.', 'Write down what was said, from memory! “She is very sad”: hard, then through.'), V('“Đừng khóc”: hai cái miệng đã có, còn con chó.', '“Don’t cry”: the mouths are there, the dog is missing.'), V('“Bạn giận rồi”: sinh ra, rồi hơi.', '“You are angry”: to grow, then steam.')][i],
    after: V('Sổ đã ghi đủ. Ơ, Bát Giới đang diễn trò gì kìa?', 'It is all written down. But what is Pigsy acting out over there?'),
  })),
  l3s44b_pig: room(readable(lies({
    words: ['耳朵', '声音', '哭', '难过'], next: 'l3s44b_end', say: V('Bát Giới lồng tiếng cho phim câm. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy is giving the silent film a voice. If it fits, walk to 对. If not, to 不对!'), after: V('Bát Giới khản cả giọng, phải uống ba bát trà.', 'Pigsy has lost his own voice, and needs three bowls of tea.'),
    rounds: [
      told('l3s44_ache', 'zlear', true, ['耳朵'], 'Tai sưng đỏ, dán băng: 我的耳朵疼 là đúng!', 'A red ear with a plaster on it: 我的耳朵疼 is true!'), told('l3s44_nice', 'zlugly', false, ['声音'], 'Người ta phải bịt tai lại, 好听 chỗ nào!', 'They have to cover their ears, so what is 好听 about it?'),
      told('l3s44_she_cries', 'zlangry', false, ['哭'], 'Bốc khói, dậm chân: đó là giận, không phải 哭!', 'Steam and stamping: that is anger, and not 哭!'), told('l3s44_she_sad', 'zlsad', true, ['难过'], 'Con diều gãy, mây đen trên đầu: 她很难过 là đúng!', 'A broken kite, a dark cloud overhead: 她很难过 is true!'),
    ],
  }))),
  l3s44b_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s44c_intro', watch: () => ROOM, card: () => wonCard(LENS_B, g), enter: () => { pair('', 'cheer'); show('zlafter', -3.3, -3.4, .8); tomorrow(...LENS_B); sfx.win(); },
    say: V('Ba tiếng đã tách ra: thở dài, “tách”, rồi cười. Nhưng ai cười? Không phải người trong ảnh! Nghỉ ở đây, hay kéo cuộn phim dài thêm?', 'Now the three sounds stand apart: a sigh, a click, a laugh. But who laughed? Nobody in the picture! Rest here, or make the film longer?'),
  }),
};

// ---- Chapter 44C: The unpainted moment ----------------------------------------------------------------------------------------------------
const FEELS: Row = {
  side: one(0, 'zlside', 'Hai người ngồi sát bên nhau: 身边.', 'Two sit close together: 身边.'), hot: one(1, 'zlhot', 'Mặt trời gắt, quạt phần phật: 感到很热.', 'A blazing sun and a fan: 感到很热.'),
  heart: one(2, 'zlheart', 'Trong trái tim có mây mưa: 心里难过.', 'There is rain inside the heart: 心里难过.'), glad: one(3, 'zlglad', 'Nhảy lên, có bóng bay: 感到高兴.', 'Jumping, with balloons: 感到高兴.'),
};
const FEEL = {
  glad: V('Câu này là 我感到很高兴: CẢM THẤY vui.', 'It says 我感到很高兴: I FEEL happy.'), heart: V('Câu này là 我心里很难过: buồn TRONG LÒNG.', 'It says 我心里很难过: sad INSIDE.'),
  side: V('Câu này là 我在你身边: ở BÊN CẠNH bạn.', 'It says 我在你身边: BY YOUR SIDE.'), hot: V('Câu này là 我感到很热: CẢM THẤY nóng.', 'It says 我感到很热: I FEEL hot.'),
};
const FEEL_CALLS: Call[] = [
  { need: 'hot', words: ['感到'], line: 'l3s44_hot', meant: FEEL.hot }, { need: 'side', words: ['身边'], line: 'l3s44_side', meant: FEEL.side },
  { need: 'glad', words: ['感到'], line: 'l3s44_glad', meant: FEEL.glad }, { need: 'heart', words: ['心里'], line: 'l3s44_heart', meant: FEEL.heart },
];
const MASKS: Record<string, Both> = {
  zlcrysad: V('Mặt khóc, trong tim có mưa: buồn thật.', 'A crying face, and rain in the heart: truly sad.'), zlcryglad: V('Mặt khóc, mà trong tim có nắng.', 'A crying face, but sunshine in the heart.'),
  zllaughsad: V('Mặt cười, mà trong tim có mưa.', 'A laughing face, but rain in the heart.'), zllaughglad: V('Mặt cười, trong tim cũng có nắng.', 'A laughing face, and sunshine in the heart.'),
};
const SHOWN: Record<string, Both> = {
  zlfsad: V('Khung này: cả nhà đứng buồn.', 'This frame: the family stands there, sad.'), zlfclick: V('Khung này: đèn chớp, “tách”.', 'This frame: the flash, the click.'),
  zlfhand: V('Khung này: có một bàn tay hiện ra bên cạnh.', 'This frame: a hand has appeared beside them.'), zlflaugh: V('Khung này: tiếng cười sau máy ảnh.', 'This frame: a laugh from behind the camera.'),
};
const FILM = ['zlfsad', 'zlfclick', 'zlfhand', 'zlflaugh'] as const;

const THREE: Record<string, Step> = {
  l3s44c_intro: room(halves(tell({
    who: 'villager', name: () => PAINTER, line: () => 'l3s44_found', next: 'l3s44c_teach1', watch: ROOM, enter: () => { fresh(); pair('wave', 'cheer'); show('zlfsad', -3.4, -3.6, .8); },
    text: () => V('Quỷ Nuốt Chữ soi cuộn phim dưới đèn. Sau tấm cuối vẫn còn một khung trắng chưa ai rửa! Cô họa sĩ hỏi nó thấy gì. Muốn biết thì phải nghe cả điều người ta không nói ra mặt.', 'The Word-Eater holds the film up to the lamp. After the last picture there is one more frame, never developed! The painter asks what it has found. To know, we must hear what does not show on a face.'),
  }))),
  l3s44c_teach1: room(teach({
    who: 'sandy', next: 'l3s44c_read',
    list: [
      { ch: '感', word: '感到', only: PARTS.感, say: V('Viết 心 trái tim, ở dưới: 感. Thêm 到 tới là CẢM THẤY!', 'Write 心, a heart, below: 感. With 到, to reach: to FEEL!'), does: alone('zlglad') },
      { ch: '里', word: '心里', say: V('心 trái tim + 里 trong: TRONG LÒNG!', '心 heart + 里 inside: IN ONE’S HEART!'), does: alone('zlheart') },
      { ch: '身', word: '身边', say: V('身 thân mình + 边 bên: ở BÊN CẠNH mình!', '身 body + 边 side: AT ONE’S SIDE!'), does: alone('zlside') },
    ],
    after: V('感到 là cảm thấy, 心里 là trong lòng, 身边 là ngay bên cạnh.', '感到 is to feel, 心里 is inside the heart, 身边 is right beside you.'),
  })),
  l3s44c_read: readFour({
    row: FEELS, name: V('Mẩu giấy trong hộp phim', 'A note from the film box'), next: 'l3s44c_hear1', say: V('Trong hộp phim có mấy mẩu giấy. Đọc rồi dán vào đúng người!', 'There are notes in the film box. Read each one, and stick it where it belongs!'), after: V('Ai cảm thấy gì, giờ đã rõ. Nghe họ nói nào!', 'Now we know who felt what. Let us hear them!'),
    notices: [
      { line: 'l3s44_glad', words: ['感到'], need: 'glad', meant: FEEL.glad, said: V('Đúng, vui tới mức nhảy lên! Mẩu tiếp theo.', 'Happy enough to jump! Next note.') }, { line: 'l3s44_side', words: ['身边'], need: 'side', meant: FEEL.side, said: V('Đúng, ngay bên cạnh! Mẩu tiếp theo.', 'Right beside each other! Next note.') },
      { line: 'l3s44_heart', words: ['心里'], need: 'heart', meant: FEEL.heart, said: V('Đúng, mưa trong lòng. Còn một mẩu.', 'Rain in the heart, that is it. One left.') }, { line: 'l3s44_hot', words: ['感到'], need: 'hot', meant: FEEL.hot, said: NONE },
    ],
  }),
  l3s44c_hear1: hearFour({ row: FEELS, calls: FEEL_CALLS, name: TAPE, next: 'l3s44c_ink1', say: V('Ai đang nói câu này? Nghe rồi tới đó!', 'Who is saying this? Listen, and go there!'), after: V('Bạn nghe được cả điều trong lòng họ!', 'You can hear what is in their hearts!') }),
  l3s44c_ink1: room(mend({
    who: 'tripitaka', words: ['感到', '心里', '身边'], trace: true, hide: true, next: 'l3s44c_teach2', get only() { return { 感: PARTS.感, ...gaps({ 到: [6, 7], 心: [1, 2, 3], 里: [4, 5, 6], 身: [3, 4, 5, 6], 边: [2, 3, 4] }) }; },
    holes: [{ hz: '感到很高兴', at: [0, 1], caption: V('cảm thấy rất vui', 'feel very happy'), line: '感到' }, { hz: '我心里', at: [1, 2], caption: V('trong lòng mình', 'in my heart'), line: '心里' }, { hz: '在你身边', at: [2, 3], caption: V('ở bên bạn', 'by your side'), line: '身边' }],
    say: i => [V('Giấy ngấm thuốc rửa ảnh, chữ mờ dần! “Cảm thấy rất vui”: trái tim ở dưới, rồi tới.', 'The notes are soaked, and the words fade! “Feel very happy”: the heart below, then to reach.'), V('“Trong lòng mình”: trái tim, rồi trong.', '“In my heart”: heart, then inside.'), V('“Ở bên bạn”: thân mình, rồi bên.', '“By your side”: body, then side.')][i],
    after: V('Chữ hiện lại rồi. Thêm ba từ nữa để kể cho hết chuyện!', 'The words are back. Three more, and the whole story can be told!'),
  })),
  l3s44c_teach2: room(teach({
    who: 'tripitaka', next: 'l3s44c_signs',
    list: [
      { ch: '像', word: '好像', only: PARTS.像, say: V('Viết 亻 người, bên trái: 像, giống. 好像 là HÌNH NHƯ. Trông như chó, mà là hai bàn tay!', 'Write 亻, a person, on the left: 像, to look like. 好像 is to SEEM. It seems a dog, and is two hands!'), does: alone('zlseem') },
      { ch: '突', word: '突然', only: PARTS.突, say: V('Viết 犬 con chó, dưới cái hang 穴. Nó vọt ra: ĐỘT NHIÊN!', 'Write 犬, a dog, below the hole 穴. Out it jumps: SUDDENLY!'), does: alone('zlsudden') },
      { ch: '现', word: '发现', only: PARTS.现, say: V('Viết 见 thấy, bên phải: 现, hiện ra. 发现 là PHÁT HIỆN!', 'Write 见, to see, on the right: 现, to appear. 发现 is to DISCOVER!'), does: alone('zlfind') },
    ],
    after: V('好像 là hình như, chưa chắc. 突然 là đột nhiên. 发现 là nhận ra điều chưa ai thấy!', '好像 only seems so. 突然 is all of a sudden. 发现 is to find what nobody had seen!'),
  })),
  l3s44c_signs: room(impostor({
    who: 'sandy', words: ['好像', '突然', '发现', '身边'], next: 'l3s44c_seem', say: V('Mấy tấm phim cũ có chú thích. Một tấm sai! Tấm nào?', 'The old stills have captions, and one is wrong. Which?'), after: V('Chú thích đúng cả! Giờ nghe xem mặt và lòng có giống nhau không.', 'Every caption is right! Now hear whether face and heart say the same.'),
    rounds: [
      { said: V('Đúng! Kéo khăn ra thì thấy mèo: 发现. Thêm lượt nữa.', 'Right! Under the cloth there was a cat: 发现. Once more.'), stands: [fine('好像是狗', 'zlseem', 'Bóng trông như con chó: 好像是狗 đúng rồi.', 'The shadow looks like a dog: 好像是狗 is right.', ['好像']), wrong('睡觉', 'zlfind', '发现', ['发现']), fine('在身边', 'zlside', 'Ngồi sát bên nhau: 在身边 đúng rồi.', 'Sitting side by side: 在身边 is right.', ['身边'])] },
      { said: V('Đúng! Chỉ là trông giống thôi: 好像. Lượt cuối.', 'Right! It only looks like one: 好像. Last one.'), stands: [wrong('好吃', 'zlseem', '好像', ['好像']), fine('发现了猫', 'zlfind', 'Kéo khăn ra thấy mèo: 发现了猫 đúng rồi.', 'A cat under the cloth: 发现了猫 is right.', ['发现']), fine('突然站起来', 'zlsudden', 'Đang ngồi thì bật dậy: 突然站起来 đúng rồi.', 'Up from the chair in one jump: 突然站起来 is right.', ['突然'])] },
      { said: NONE, stands: [fine('好像是狗', 'zlseem', 'Bóng trông như con chó: 好像是狗 đúng rồi.', 'The shadow looks like a dog: 好像是狗 is right.', ['好像']), fine('心里难过', 'zlheart', 'Mưa trong trái tim: 心里难过 đúng rồi.', 'Rain in the heart: 心里难过 is right.', ['心里']), wrong('写字', 'zlsudden', '突然', ['突然'])] },
    ],
  })),
  l3s44c_seem: stills({
    cuts: [
      { row: ['zlcrysad', 'zllaughglad', 'zlcryglad', 'zllaughsad'], need: 'zlcryglad', line: 'l3s44_s_cryglad', words: ['好像', '心里'], next: V('Đúng! Khóc vì vui đấy. Nghe tiếp.', 'Right! Those are tears of joy. Listen again.') },
      { row: ['zllaughsad', 'zlcryglad', 'zlcrysad', 'zllaughglad'], need: 'zllaughsad', line: 'l3s44_s_laughsad', words: ['好像', '心里'], next: V('Đúng! Miệng cười mà lòng buồn. Nghe tiếp.', 'Right! A smile over a sad heart. Listen again.') },
      { row: ['zlcryglad', 'zllaughsad', 'zlcrysad', 'zllaughglad'], need: 'zllaughglad', line: 'l3s44_s_laughglad', words: ['好像', '心里'], next: V('Đúng! Ngoài sao trong vậy. Còn một câu.', 'Right! The same outside and inside. One more.') },
      { row: ['zllaughglad', 'zlcrysad', 'zllaughsad', 'zlcryglad'], need: 'zlcrysad', line: 'l3s44_s_crysad', words: ['好像', '心里'] },
    ],
    is: MASKS, name: TAPE, label: V('Nghe cả mặt lẫn lòng', 'Hear the face and the heart'), words: ['好像', '心里'], next: 'l3s44c_say', button: V('Bức này', 'This one'),
    slip: V('Nghe cả hai nửa câu: 好像 là vẻ ngoài, 心里 mới là trong lòng. Trong lúc đó, khuỷu tay Bát Giới che mất màn chiếu.', 'Hear both halves: 好像 is how it looks, 心里 is how it is inside. Meanwhile, Pigsy’s elbow covers the screen.'),
    say: V('Nhìn mặt thôi chưa đủ! Mỗi bức có khuôn mặt và trái tim. Nghe người kể, rồi tới bức khớp cả hai.', 'A face is not enough! Every picture shows a face and a heart. Hear what is said, and go to the one where both fit.'), after: V('Mặt là một chuyện, lòng là chuyện khác. Cô họa sĩ xé bức phác cũ!', 'A face is one thing, a heart another. The painter tears up the old sketch!'),
  }),
  l3s44c_say: bossing({
    words: ['我', '在', '你', '身边', '他', '突然', '站', '起来', '发现', '什么'], next: 'l3s44c_ink2', after: V('Quỷ Nuốt Chữ chỉ vào mép phim: “Một bàn tay!”', 'The Word-Eater points at the edge of the film: “A hand!”'),
    who: t => { if (t === 0) painter(-3.5, .2, { r: .4, mood: 'sad' }); else if (t === 1) painter(-3.5, .2, { r: .4, mood: 'wave' }); else eater(-3.5, .2, { r: .4, mood: 'cheer' }); }, win: ['zlside', 'zlsudden', 'zlfind'], slip: ['zlfront', 'zlugly', 'apples'],
    asks: [
      { slots: [['我', '猫'], ['不在', '在'], ['你身边', '椅子下']], want: ['我', '在', '你身边'], about: ['我', '在', '身边'], line: lineOf('l3s44_side'), say: V('Cô họa sĩ sợ vẽ sai lần nữa. An ủi cô: MÌNH Ở BÊN CẠNH BẠN!', 'The painter is afraid to get it wrong again. Say: I AM BY YOUR SIDE!'), said: V('Cô cầm lại cây bút. Trên màn có người vừa bật dậy. Kể cho cô nghe!', 'She picks up the brush again. On the screen somebody jumps up. Tell her!'),
        gag: gag(['我', '在', '你身边'], x => V(`${x[0] === '我' ? 'Mình' : 'Con mèo'} ${x[1] === '在' ? 'ở' : 'không ở'} ${x[2] === '你身边' ? 'bên cạnh bạn' : 'dưới ghế'}.`, `${x[0] === '我' ? 'I am' : 'The cat is'} ${x[1] === '在' ? '' : 'not '}${x[2] === '你身边' ? 'by your side' : 'under the chair'}.`), [
          V('Con mèo cọ vào chân cô rồi bỏ đi. MÌNH là 我.', 'The cat rubs against her leg, and wanders off. I is 我.'), V('Cô nhìn quanh: vậy bạn ở đâu? Ở thì chỉ cần 在.', 'She looks around: then where are you? To BE there is just 在.'), V('Bát Giới chui xuống gầm ghế, kẹt luôn ở đó. BÊN CẠNH BẠN là 你身边.', 'Pigsy crawls under the chair, and gets stuck. BY YOUR SIDE is 你身边.')]) },
      { slots: [['桌子', '他'], ['突然', '没有'], ['站起来了', '生病了']], want: ['他', '突然', '站起来了'], about: ['他', '突然', '起来'], line: lineOf('l3s44_stood'), say: V('Kể chuyện trên màn: ANH ẤY ĐỘT NHIÊN ĐỨNG DẬY!', 'Tell what happens on the screen: HE SUDDENLY STOOD UP!'), said: V('Cô phác nhanh một nét. Quỷ Nuốt Chữ thì reo lên. Hỏi nó đi!', 'She sketches it with one quick line. And the Word-Eater shouts for joy. Ask it!'),
        gag: gag(['他', '突然', '站起来了'], x => V(`${x[0] === '他' ? 'Anh ấy' : 'Cái bàn'} ${x[1] === '突然' ? 'đột nhiên' : 'không hề'} ${x[2] === '站起来了' ? 'đứng dậy' : 'bị ốm'}.`, `${x[0] === '他' ? 'He' : 'The table'} ${x[1] === '突然' ? 'suddenly' : 'never'} ${x[2] === '站起来了' ? 'stood up' : 'fell ill'}.`), [
          V('Cái bàn có bốn chân, đứng sẵn rồi mà! ANH ẤY là 他.', 'A table has four legs, and stands already! HE is 他.'), V('Trên màn anh ta bật dậy lần nữa cho bạn xem. ĐỘT NHIÊN là 突然.', 'On the screen he jumps up once more, just to show you. SUDDENLY is 突然.'), V('Bát Giới vội mang bát thuốc đắng tới. ĐỨNG DẬY là 站起来.', 'Pigsy comes running with bitter medicine. To STAND UP is 站起来.')]) },
      { slots: [['狗', '你'], ['发现了', '吃了'], ['苹果', '什么']], want: ['你', '发现了', '什么'], about: ['你', '发现', '什么'], line: lineOf('l3s44_found'), say: V('Hỏi Quỷ Nuốt Chữ: BẠN PHÁT HIỆN RA GÌ VẬY?', 'Ask the Word-Eater: WHAT DID YOU DISCOVER?'),
        gag: gag(['你', '发现了', '什么'], x => V(`${x[0] === '你' ? 'Bạn' : 'Con chó'} ${x[1] === '发现了' ? 'phát hiện' : 'ăn'} ${x[2] === '什么' ? 'gì vậy?' : 'quả táo.'}`, `${x[2] === '什么' ? `What did ${x[0] === '你' ? 'you' : 'the dog'} ${x[1] === '发现了' ? 'discover' : 'eat'}?` : `${x[0] === '你' ? 'You' : 'The dog'} ${x[1] === '发现了' ? 'discovered' : 'ate'} the apple.`}`), [
          V('Con chó sủa vào cái bóng của nó. BẠN là 你.', 'The dog barks at its own shadow. YOU is 你.'), V('Nó giấu cuộn phim sau lưng: nó có ăn phim đâu! PHÁT HIỆN là 发现.', 'It hides the film behind its back: it has not eaten any! To DISCOVER is 发现.'), V('Bát Giới chạy tới: táo đâu, táo đâu? GÌ là 什么.', 'Pigsy comes running: where, where is the apple? WHAT is 什么.')]) },
    ],
  }),
  l3s44c_ink2: room(mend({
    who: 'tripitaka', words: ['好像', '突然', '发现'], hide: true, next: 'l3s44c_strip', get only() { return { 像: PARTS.像, 突: PARTS.突, 然: PARTS.然, 现: PARTS.现, ...gaps({ 好: [3, 4, 5], 发: [2, 3, 4] }) }; },
    holes: [{ hz: '他好像在笑', at: [1, 2], caption: V('hình như anh ấy đang cười', 'he seems to be laughing'), line: '好像' }, { hz: '突然有人说话', at: [0, 1], caption: V('đột nhiên có người nói', 'suddenly somebody speaks'), line: '突然' }, { hz: '发现一只手', at: [0, 1], caption: V('phát hiện một bàn tay', 'discover a hand'), line: '发现' }],
    say: i => [V('Viết chú thích cho khung phim mới, từ trí nhớ! “Hình như anh ấy đang cười”: tốt, rồi giống.', 'Caption the new frame, from memory! “He seems to be laughing”: good, then to look like.'), V('“Đột nhiên có người nói”: con chó trong hang, rồi bốn đốm lửa.', '“Suddenly somebody speaks”: the dog in the hole, then four sparks.'), V('“Phát hiện một bàn tay”: mở ra, rồi thấy.', '“Discover a hand”: to open, then to see.')][i],
    after: V('Chú thích xong rồi. Giờ nối cuộn phim lại!', 'The captions are done. Now splice the film together!'),
  })),
  l3s44c_strip: stills({
    cuts: [
      { row: ['zlfhand', 'zlfsad', 'zlflaugh', 'zlfclick'], need: 'zlfsad', line: 'l3s44_t_sad', words: ['难过', '照相'], next: V('Khung đầu tiên: buồn, trước khi chụp.', 'The first frame: sad, before the photo.') },
      { row: ['zlflaugh', 'zlfhand', 'zlfsad', 'zlfclick'], need: 'zlfclick', line: 'l3s44_t_click', words: ['照相'], next: V('“Tách!” Tranh cũ dừng ở đây. Nhưng băng còn quay…', 'Click! Here the old painting stopped. But the tape runs on…') },
      { row: ['zlfhand', 'zlfclick', 'zlflaugh', 'zlfsad'], need: 'zlfhand', line: 'l3s44_t_hand', words: ['突然', '发现', '身边'], next: V('Khung chưa ai rửa! Bàn tay của ai? Nghe nốt đoạn cuối.', 'The frame nobody had developed! Whose hand is it? Hear the end.') },
      { row: ['zlfclick', 'zlfsad', 'zlflaugh', 'zlfhand'], need: 'zlflaugh', line: 'l3s44_t_laugh', words: [] },
    ],
    is: SHOWN, name: TAPE, label: V('Nghe rồi nối phim', 'Listen and splice the film'), words: ['难过', '照相', '突然', '发现', '身边'], next: 'l3s44c_pig', button: V('Nối khung này', 'Splice this one'), laid: r => FILM.slice(0, r).forEach((f, i) => show(`${f}1`, (i - 1.5) * 1.95, -3.1, .8)),
    slip: V('Nối nhầm rồi! Trên màn lại là cái khuỷu tay của Bát Giới. Nghe lại nhé.', 'The wrong frame! On the screen there is Pigsy’s elbow again. Listen once more.'),
    say: V('Nghe băng kể từng đoạn, rồi nối đúng khung phim vào sau cùng. Cuộn phim sẽ dài thêm một khung!', 'The tape tells the story bit by bit. Splice in the frame that fits, one after the other. The film will be one frame longer!'), after: V('Phim chạy trọn vẹn! Buồn, tách, một bàn tay… và tiếng cười từ SAU máy ảnh.', 'The film runs to its end! Sad, click, a hand… and a laugh from BEHIND the camera.'),
  }),
  l3s44c_pig: room(readable(lies({
    words: ['突然', '好像', '发现', '感到'], next: 'l3s44c_film', say: V('Bát Giới đòi viết chú thích cuối cùng. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy insists on the last captions. If it fits, walk to 对. If not, to 不对!'), after: V('Bát Giới ký tên lên tranh… bằng khuỷu tay.', 'Pigsy signs the painting… with his elbow.'),
    rounds: [
      told('l3s44_stood', 'zlside', false, ['突然'], 'Hai người vẫn ngồi yên trên ghế, có ai 突然站起来 đâu!', 'Both still sit quietly on the bench, and nobody 突然站起来!'), told('l3s44_dog', 'zlseem', true, ['好像'], 'Chỉ là cái bóng, nhưng trông giống chó thật: 好像 là đúng!', 'It is only a shadow, but it does look like a dog: 好像 is true!'),
      told('l3s44_cat', 'zlfind', true, ['发现'], 'Kéo khăn ra là thấy mèo: 他发现了一只猫 là đúng!', 'He lifts the cloth and there is a cat: 他发现了一只猫 is true!'), told('l3s44_cold', 'zlhot', false, ['感到'], 'Nắng gắt, tay phe phẩy quạt: phải 感到很热 chứ!', 'A blazing sun and a fan in hand: that is 感到很热!'),
    ],
  })), true),
  l3s44c_film: room(halves(tell({
    who: 'villager', name: () => ELDER, line: () => 'l3s44_sister', next: 'l3s44c_end', watch: ROOM, enter: () => { pair('cheer', 'cheer'); show('zlfhand', -3.4, -3.6, .8); burst(0, 2.4, -3, 50, [0xffffff, 0xfff6dc], 7); sfx.good(); },
    text: () => V('Người cười sau máy ảnh là cô Lâm, chưa bao giờ có mặt trong ảnh mình chụp. Rồi một giọng lớn tuổi gọi cô: “Em ơi!” Bàn tay kia chìa ra chính là để kéo cô vào. Cô họa sĩ vẽ lại: cả nhà cùng cười!', 'The one laughing behind the camera is Lin, who is never in her own pictures. Then an older voice calls her “little sister”. That hand was reaching out to pull her in! And the painter starts again: a family that laughs.'),
  })), true),
  l3s44c_end: room({
    who: 'wukong', read: true, apart: true, watch: () => ROOM, card: () => wonCard(LENS_C, g), buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s44a_intro') }],
    enter: () => { show('zlalbum', -3.2, -3.3, .95); pair('cheer', 'cheer'); tomorrow(...LENS_C); sfx.win(); later(.6, () => say(lineOf('l3s44_t_laugh'))); },
    say: V('Khung phim cuối đã được giữ lại! Trong cuốn album gia đình có một người phụ nữ mặc áo giống hệt cô Lâm. Chắc bà ấy biết phần còn lại của câu chuyện. Mai mình đi tìm nhé!', 'The extra frame is saved! In the family album there is a woman in a coat just like Lin’s. She must know the rest of the story. Let us look for her. To be continued!'),
  }, true),
};

for (const [steps, from] of [[ONE, 'l3s44a_intro'], [TWO, 'l3s44b_intro'], [THREE, 'l3s44c_intro']] as const) onMeadow(steps, from, V('Tiếng cười sau ống kính', 'A laugh behind the lens'));
