// The end of Land 1 (design/land-1-plan.md, Session 8): the Word-Eater is as small as a cat, 再见 is the last word under its tongue, and
// it shows the film of the whole journey. Then the player says goodbye.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { shuffle } from '../game/math';
import type { Both } from '../game/types';
import { CARD_AFTER, WIDE, guess, lies, teach, type Told } from '../play/craft';
import { wonCard } from '../play/cards';
import { V, addSteps, g, me, paint, q, rng, save, solved, store, to, type Focus, type Step, type Target } from '../play/play';
import { burst, putBoard } from '../world/scene';
import { scenery } from '../world/boss';
import { drawCredits, drawFilm, putStick, screen } from '../world/shadow';
import { EATER, craft, dealtWords, deflate, empty, fightAgain, later, leave, onShow, put, setTitle } from './boss';

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], FEW = V('Trong bụng Quỷ, giờ đã trống', 'Inside the Word-Eater, empty now');
const NEAR: Focus = { x: 0, y: 1.2, z: 0, d: 7, yaw: 0, pitch: .16, tall: { y: .5, d: 12 } };
const TELL: Pick<Step, 'read' | 'watch' | 'apart' | 'name' | 'who' | 'talk'> = { who: 'wukong', name: EATER, talk: true, read: true, apart: true, watch: () => NEAR };
/** The small Word-Eater stands there, and the player in front of it. */
const meet = (id: string, mood: 'sad' | 'half' | 'cheer' | 'talk' | '', x = 1.6, z = 2.4): void => { empty(id); setTitle(FEW); scenery.small = { x: 0, z: -.6, r: .1, mood }; craft.place(x, z); me.r = Math.atan2(-x, -.6 - z); q.look = 0; };
const tell = (text: Both): void => { q.note = { text, x: me.x, z: me.z, reach: 99 }; };
const rest: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];

// ---- 再见 ------------------------------------------------------------------------------------------------------------------------------
const pictures = ['again', 'twice', 'hide'], X = (i: number): number => (i - 1) * 3.1;
const first = guess(craft, {
  who: 'tripitaka', next: 'bo_teach', after: V('再 lại + 见 gặp: “gặp lại nhé!” Người ta nói vậy lúc chia tay. Vậy tạm biệt đâu phải là mất luôn!', '再 again + 见 to see: “see you again!” People say it when they part. So a goodbye is not for ever!'),
  list: [{
    word: '再见', said: V('', ''), say: V('Chữ cuối cùng, dính dưới lưỡi nó: 再见. Bạn đã biết 见 trong 看见. Còn 再 nghĩa là “lại, lần nữa”. 再见 hợp với cảnh nào? Đoán sai không mất gì.', 'The last word, stuck under its tongue: 再见. You know 见 from 看见, and 再 means “again”. Which picture fits 再见? A wrong guess costs nothing.'),
    spots: [
      { put: x => putStick(pictures.indexOf('again'), 'again', x, 0), button: V('Cảnh này', 'This one') },
      { put: x => putStick(pictures.indexOf('twice'), 'twice', x, 0), button: V('Cảnh này', 'This one'), no: V('Ăn thêm cái nữa thì có “lại” 再 thật, nhưng ở đây ai gặp ai? Chỉ có Bát Giới gặp bánh.', 'One more bun: there is an “again” 再, true. But who is seeing whom? Only Pigsy and his bun.') },
      { put: x => putStick(pictures.indexOf('hide'), 'hide', x, 0), button: V('Cảnh này', 'This one'), no: V('Trốn tìm thì có “thấy” 见, nhưng “lại” 再 ở đâu? Em bé còn chưa thấy ai lần nào!', 'Hide and seek has “to see” 见, but where is the “again” 再? The little one has not found anybody even once!') },
    ],
  }],
});
/** Somebody comes or goes, and the Word-Eater greets them: four ways, three of them asked, in a thrown order. */
const greet = (come: boolean, bye: boolean): Told => ({
  line: bye ? '再见' : '你好', honest: come !== bye, words: ['再见'],
  scene: () => { coming = { come, t: 0 }; },
  no: come ? bye ? V('Khách vừa tới đã nghe 再见, tưởng bị đuổi, quay lưng đi luôn!', 'The guest has only just come, hears 再见, and turns round: are they being sent away?') : V('Khách tới, và 你好 là xin chào. Nó nói đúng mà! Nó phồng má, hơi dỗi.', 'The guest comes, and 你好 is hello. It was right! It puffs up its cheeks, a little hurt.')
    : bye ? V('Khách về, và 再见 là hẹn gặp lại. Nó nói đúng mà! Nó phồng má, hơi dỗi.', 'The guest leaves, and 再见 is see you again. It was right! It puffs up its cheeks, a little hurt.') : V('Khách đang về mà nó lại nói xin chào 你好. Khách ngơ ngác, không biết nên đi hay ở!', 'The guest is leaving, and it says hello 你好. Now they do not know whether to stay or go!'),
});
let coming: { come: boolean; t: number } | null = null;
const greeting = (): Step => {
  const s = lies({ ...craft, settle: () => {} }, { words: ['再见'], rounds: shuffle([greet(true, true), greet(true, false), greet(false, true), greet(false, false)], rng).slice(0, 3), next: 'bo_film', say: V('Nó tập chào khách. Khách tới hay về? Chào đúng thì đi tới 对, chào sai thì tới 不对.', 'It practises greeting a guest. Is the guest coming or leaving? If it says the right thing, walk to 对; if not, to 不对.'), after: V('你好 lúc gặp, 再见 lúc chia tay. Nó gật gù, ghi nhớ.', '你好 when you meet, 再见 when you part. It nods, and remembers.') }), { enter } = s;
  return Object.assign(Object.defineProperties({}, Object.getOwnPropertyDescriptors(s)) as Step, { who: 'wukong', name: EATER, watch: () => ({ ...WIDE, y: 1.5, pitch: .24, d: 11.4 }), enter: () => { meet('bo_try', 'talk'); scenery.small = { x: 0, z: -.4, r: 0, mood: 'talk' }; enter!(); } } satisfies Partial<Step>);
};

// ---- The film ------------------------------------------------------------------------------------------------------------------------------
/** pick: the player carries the right puppet to the light before that sentence is played. */
interface Scene { lines: string[]; pick?: { at: number; ask: Both; right: string; wrong: Record<string, Both> } }
const L = lineOf, fell = (): boolean => Number(save.at.boss_fell) > 0;
export const film = (lost: boolean): Scene[] => [
  { lines: [L('bo_f1a'), L('bo_f1b')] }, { lines: [L('bo_f2a'), L('sky_big')] }, { lines: [L('bo_f3a'), L('bo_f3b')] },
  { lines: [L('bo_f4a'), L('bo_f4b'), L('bo_f4c')], pick: { at: 2, right: 'ba', ask: V('Kẹt phim! Đọc câu cuối: ai về trước tiên? Mang con rối đó tới.', 'The film is stuck! Read the last sentence: who comes home first? Bring that puppet.'), wrong: { ma: V('Mẹ về à? Mẹ vẫn đang ngủ ở cảnh trước cơ mà!', 'Mom? But Mom is still asleep in the last scene!'), mei: V('Em gái chạy vụt vào trước cả bố. Nhà ai mà loạn thế! Đọc lại xem ai đứng đầu câu.', 'Little sister dashes in before everyone. What a house! Read again: who comes first in the sentence?') } } },
  { lines: [L('bo_f5a'), L('bo_f5b')], pick: { at: 1, right: 'eat', ask: V('Kẹt phim! Bát Giới làm gì? Đọc câu cuối, rồi mang con rối đúng tới.', 'The film is stuck! What does Pigsy do? Read the last sentence and bring the right puppet.'), wrong: { pay: V('Bát Giới trả tiền ư? Cả rạp cười ồ: chuyện chưa từng có!', 'Pigsy, paying? The whole hall roars with laughter. That has never happened!'), sell: V('Bát Giới đi bán bánh? Mới một phút mà khay đã trống trơn...', 'Pigsy, selling buns? One minute later the tray is empty...') } } },
  { lines: [L('bo_f6a'), L('bo_f6b')], pick: { at: 0, right: 'plane', ask: V('Kẹt phim! Bát Giới lái cái gì? Mang con rối đúng tới.', 'The film is stuck! What does Pigsy drive? Bring the right puppet.'), wrong: { train: V('Hai đoàn tàu húc nhau: bụp! Tàu hỏa là của bạn mà.', 'Two trains, nose to nose: bump! The train is yours.'), car: V('Một chiếc ô tô bay lơ lửng trên trời. Bát Giới nhìn xuống và hét toáng lên!', 'A car hangs in the sky. Pigsy looks down and screams!') } } },
  { lines: [L('bo_f7a'), L('bo_f7b'), L('bo_f7c')] }, { lines: [L('eg_q_who_ateegg'), L('bo_f8b'), L('bo_f8c')] }, { lines: [L(lost ? 'bo_f9a' : 'bo_f9b')] }, { lines: [L('bo_f10a'), L('bo_f10b')] },
];
/** The scene that runs. said: when each sentence began, in seconds of the scene; stuck: waiting for a puppet. */
let reel: { i: number; t: number; at: number[]; stuck: boolean; wrong: string | null; list: Scene } | null = null, credits = 0;
const opened = (): string[] => (save.at.boss_film ?? '').split(' ').filter(Boolean);
/** How long a sentence takes to say, for a player without sound too. */
const takes = (zh: string): number => 1.4 + zh.length * .24;
const SCREEN: Focus = { x: 0, y: 2.6, z: -3, d: 9.6, yaw: 0, pitch: .06, tall: { y: 1.4, d: 16.5 } }, STAGE: Focus = { x: 0, y: 2.1, z: -2, d: 12.5, yaw: 0, pitch: .12, tall: { y: 1.5, d: 18 } };
function speak(k: number): void { const r = reel; if (!r) return; r.at[k] = r.t; say(r.list.lines[k]); paint(); const more = k + 1; if (more < r.list.lines.length) later(takes(r.list.lines[k]), () => { if (r.list.pick?.at === more) stop(more); else speak(more); }); }
/** The film hangs: the sentence is there to read, the puppet is missing. */
function stop(k: number): void { const r = reel!; r.stuck = true; r.at[k] = NaN; craft.place(0, 3.6); sfx.thud(); const p = r.list.pick!; order = shuffle([p.right, ...Object.keys(p.wrong)], rng); sticksOut(true); paint(); }
let order: string[] = [];
const scene = (i: number): Step => {
  const id = `bo_f${i + 1}`, now = (): Scene => film(fell())[i], seen = (): string[] => reel ? reel.list.lines.filter((_, k) => k in reel!.at) : [];
  const choose = (x: string, k: number): Target => {
    const p = now().pick!, at = { x: X(k) * .95, z: 1.1, reach: 1.2, y: 3.4, id: x, button: V('Mang con rối này tới', 'Bring this puppet') };
    if (x === p.right) return { ...at, act: () => { const r = reel!; r.stuck = false; r.wrong = null; screen.position.y = 0; burst(X(k), 2, 0, 30, GOLD); solved(); sticksOut(false); craft.place(-5.2, 1.4); speak(p.at); } };
    return { ...at, poor: true, act: () => { const r = reel!; r.wrong = x; q.gone.push(x); q.msg = p.wrong[x]; sfx.thud(); craft.place(-5.2, 1.4); sticksOut(false); later(3.4, () => { r.wrong = null; craft.place(0, 3.6); sticksOut(true); }); paint(); } };
  };
  const step: Step = {
    who: 'wukong', name: () => V(`Phim 《你好！》 · Cảnh ${i + 1}/10`, `Film 《你好！》 · Scene ${i + 1} of 10`), read: true, apart: true, next: () => { reel = null; return i < 9 ? `bo_f${i + 2}` : 'bo_roll'; }, watch: () => reel?.stuck && !reel.wrong ? STAGE : SCREEN,
    film: () => ({ zh: seen(), open: opened().includes(String(i + 1)) }),
    enter: () => { meet(id, '', -5.2, 1.4); scenery.small = { x: 4.9, z: -1.6, r: -.5, mood: '' }; setTitle(V('Rạp phim trong bụng', 'The cinema in the belly')); const list = now(); reel = { i, t: 0, at: [], stuck: false, wrong: null, list }; later(.7, () => { if (list.pick?.at === 0) stop(0); else speak(0); }); },
    buttons: () => {
      const all = seen(), again = (slow?: boolean): void => { let t = 0; for (const zh of all) { if (t) later(t, () => say(zh, slow)); else say(zh, slow); t += takes(zh) * (slow ? 1.5 : 1); } };
      return [...all.length ? [{ text: V('Nghe lại', 'Hear again'), key: 'Space', press: () => again() }, { text: V('Nghe chậm', 'Slowly'), key: 'F', press: () => again(true) }] : [],
        ...opened().includes(String(i + 1)) ? [] : [{ text: V('Xem nghĩa', 'Show the meaning'), key: 'V', press: () => { put('boss_film', [...opened(), i + 1].join(' ')); store(); paint(); } }]];
    },
  };
  // A scene with a missing puppet waits for the player, the others for Continue.
  if (film(false)[i].pick) { step.go = () => reel?.stuck && !reel.wrong ? order.map(choose) : []; const { say: _, ...rest } = step; return { ...rest, get say() { return reel?.stuck ? now().pick!.ask : undefined; } } as Step; }
  return step;
};
/** Shows the puppets that are left, or takes them out of sight while a wrong one has its scene. */
function sticksOut(on: boolean): void { order.forEach((id, i) => putStick(i, id, X(i) * .95, on && !q.gone.includes(id) ? 0 : -60)); }

// ---- From the last word to the village --------------------------------------------------------------------------------------------------
const after = (): string => save.at.boss_done === '1' ? 'bo_lobby' : 'bo_bye';
const STEPS: Record<string, Step> = {
  bo_full: {
    ...TELL, line: L('bo_empty'), next: () => save.at.boss_done === '1' ? 'bo_lobby' : 'bo_guess', buttons: rest,
    enter: () => { meet('bo_full', 'sad'); sfx.win(); deflate(() => { sfx.poof(); burst(0, .8, -.6, 90, GOLD, 8); }); later(1.9, () => say(L('bo_empty'))); tell(save.at.boss_done === '1' ? V('Phụt! Quỷ lại xẹp xuống bằng con mèo. Nó lau mồ hôi: “Lâu lắm mới được chơi vui thế!”', 'Pfff! The Word-Eater shrinks to the size of a cat again. It wipes its brow: “That was the best game in ages!”')
      : V('Phụt! Hết chữ, Quỷ xẹp xuống, chỉ còn bằng con mèo. Nó ngậm chặt miệng, giấu chữ cuối cùng: chữ đầu tiên nó từng ăn. “Ai nói chữ này xong cũng đi mất. Nên ta nuốt nó, để đừng ai đi nữa.”', 'Pfff! Out of words, the Word-Eater shrinks to the size of a cat. It keeps its mouth shut over one last word, the first it ever ate. “Everyone who said it went away. So I swallowed it, so that nobody would leave.”')); },
  },
  bo_guess: Object.assign(first, { buttons: rest, enter: ((f) => () => { meet('bo_guess', '', 0, 0); scenery.small = null; f!(); })(first.enter) }),
  bo_teach: ((s: Step): Step => ({ ...s, onSolved: () => later(CARD_AFTER + .05, () => {}), enter: () => { meet('bo_teach', 'talk'); scenery.small = { x: -2.2, z: -2.6, r: .3, mood: 'talk' }; s.enter!(); } }))(teach(craft, {
    who: 'tripitaka', next: 'bo_try', after: V('Nó thì thầm: “再见... gặp lại? Vậy là họ sẽ quay lại ư?”', 'It whispers: “再见... see you again? So they come back?”'),
    list: [{ ch: '再', word: '再见', say: V('Viết 再, “lại”, để trả chữ này cho mọi người.', 'Write 再, “again”, and give this word back to everyone.'), does: () => putBoard(0, { hz: '再□' }, 0, -2.4, 0, 9, .6) }, { ch: '见', word: '再见', say: V('Giờ viết 见, “gặp, thấy”.', 'Now write 见, “to see, to meet”.'), does: () => { putBoard(0, { hz: '再见' }, 0, -2.4, 0, 9, .6); } }],
  })),
  bo_film: { ...TELL, line: L('bo_where'), next: 'bo_f1', buttons: rest, enter: () => { meet('bo_film', 'cheer'); put('boss_film', ''); store(); later(.5, () => say(L('bo_where'))); tell(V('“Đừng về vội! Xem phim đã!” Nó phun ra một màn giấy. Đây là bộ phim nó làm về chuyến đi của bạn, toàn tiếng Trung, không phụ đề. Lúc nào cũng xem nghĩa được. Mười cảnh, cứ từ từ.', '“Do not go yet! First, the film!” It coughs up a paper screen. This is its own film about your journey, all in Chinese, with no subtitles. You can always ask for the meaning. Ten scenes, no hurry.')); } },
  bo_roll: {
    who: 'wukong', name: () => V('Hết phim', 'The end'), read: true, apart: true, watch: () => SCREEN, next: after,
    enter: () => { meet('bo_roll', '', -5.2, 1.4); scenery.small = { x: 4.9, z: -1.6, r: -.5, mood: 'cheer' }; credits = 0; sfx.win(); setTitle(V('Rạp phim trong bụng', 'The cinema in the belly')); },
    say: () => { const n = 10 - opened().length; return V(`Bạn đã xem ${n} trong 10 cảnh mà không mở nghĩa. Bạn có hiểu câu chuyện không? Chỗ nào chưa rõ thì xem lại nhé. Diễn viên: những chữ bạn giành lại hôm nay.`, `You watched ${n} of 10 scenes without opening the meaning. Was the story clear to you? If a part was not, watch it again. Cast: the words you won back in this fight.`); },
    buttons: () => [{ text: V('Xem lại phim', 'Watch it again'), key: 'N', press: () => { put('boss_film', ''); store(); to('bo_f1'); } }],
  },
  bo_bye: {
    who: 'wukong', name: EATER, kind: 'T13', words: ['再见'], line: '再见', next: 'bo_end', aside: true, at: () => ({ x: 0, z: -.6 }), focus: () => ({ x: 0, y: 1, z: -.6, d: 6, side: .2, yaw: 0, pitch: .14, tall: { y: .3, d: 6.4 } }),
    pad: { text: '再见', rounds: ['blank'] }, enter: () => { meet('bo_bye', 'half', 2.6, 1.2); },
    say: V('Tới lúc về rồi. Nó đứng ở cửa, một tay giơ lưng chừng, không nói gì. Bạn nói gì với nó? Viết từ trí nhớ.', 'Time to go. It stands at the door with one paw half raised and says nothing. What do you say to it? Write it from memory.'),
    after: V('Nó giơ cao tay vẫy lại, cười hết cỡ: “再见！” Hẹn gặp lại!', 'Up goes the paw. It waves back with the biggest grin: “再见！” See you again!'),
    onSolved: () => { scenery.small = { x: 0, z: -.6, r: .1, mood: 'cheer' }; put('boss_done', 1); store(); },
  },
  bo_end: { who: 'wukong', read: true, card: () => wonCard([...new Set(['再见', ...(save.at.boss_red ?? '').split(' ').filter(w => dealtWords().includes(w)), ...dealtWords()])].slice(0, 12), g), next: () => { leave(); return ''; }, enter: () => { meet('bo_end', 'cheer'); put('boss_done', 1); store(); sfx.win(); }, say: V('Hết Vùng 1! Miệng Quỷ trong làng giờ là một rạp phim bé xíu. Ghé chơi nhé: nó thích có khách lắm.', 'The end of Land 1! The mouth in the village is a tiny cinema now. Do drop in: it loves having guests.') },
  bo_lobby: {
    ...TELL, line: '你好', next: 'bo_film', enter: () => { meet('bo_lobby', 'cheer'); later(.5, () => say('你好')); tell(V('“Bạn quay lại thật kìa!” Xem lại phim, hay chơi trò nuốt chữ lần nữa? (Chơi lại thì không mất chữ nào.)', '“You really came back!” Watch the film again, or play the word-eating game once more? (You cannot lose any words this time.)')); },
    buttons: () => [{ text: V('Đấu lại', 'Fight again'), key: 'G', press: fightAgain }, { text: V('Về làng', 'To the village'), key: 'N', press: leave }],
  },
  ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`bo_f${i + 1}`, scene(i)])),
};
addSteps(STEPS, 'boss');
/** The test is dealt at each visit, so that no order can be learned, and not before: a draw while the page loads would change every seeded check. */
function dealGreeting(): void { addSteps({ bo_try: greeting() }, 'boss'); }
onShow({
  tick: dt => { if (reel) reel.t += dt; if (q.id === 'bo_roll') credits += dt; if (coming) coming.t += dt; },
  draw: t => {
    if (reel) { const r = reel; drawFilm(r.i, { t: r.t, said: r.list.lines.map((_, k) => r.at[k] >= 0 ? r.t - r.at[k] : -1), wrong: r.wrong, fell: fell() }, t); }
    if (q.id === 'bo_roll') { const red = new Set((save.at.boss_red ?? '').split(' ')); drawCredits(dealtWords().map(w => ({ w, red: red.has(w) })), credits, t); }
    scenery.guest = coming && q.id === 'bo_try' ? { come: coming.come, k: Math.min(1, coming.t % 4.6 / 3) } : null;
  },
  visit: () => { reel = null; dealGreeting(); },
});
