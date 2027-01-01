// What the optional activities of the village do (the catalogue is catalogue.ts). Each is a step like any other test, made
// when it is started: the save's own counters take the answer once, and the story's rewards and flags are never touched.
// A step that is left goes back to the village, and so does a reload (the save still says the player is there).
import { muted } from '../audio';
import { book, lineOf } from '../content/content';
import { shuffle } from '../game/math';
import type { KindId } from '../game/kinds';
import type { Both } from '../game/types';
import { supportOf, type Summaries } from '../learning/mastery';
import { readSums } from '../learning/local';
import { account } from '../account/active';
import { standAt } from '../play/move';
import { SKILLS, V, addSteps, me, nextRound, paint, q, recorder, rng, save, solved, store, to, today, type Step, type Target } from '../play/play';
import { putBoard, things } from '../world/scene';
import { CHECK, type ActivityId, type MissionId } from './catalogue';
import { mark } from './kept';
import { markDone } from './prefs';

type Word = '水' | '茶' | '包子';
const WORDS: readonly Word[] = ['茶', '水', '包子'];
/** The thing in the village each word names, and how near the player must come. */
const THING: Record<Word, { key: 'tea' | 'bucket' | 'buns'; reach: number; y: number }> = { 茶: { key: 'tea', reach: 2.2, y: 2.4 }, 水: { key: 'bucket', reach: 1.7, y: 1.9 }, 包子: { key: 'buns', reach: 2, y: 2.4 } };
const spot = (w: Word): Pick<Target, 'x' | 'z' | 'reach' | 'y' | 'id'> => { const t = THING[w], o = things[t.key]; return { x: o.position.x, z: o.position.z, reach: t.reach, y: t.y, id: t.key }; };
const NAMED: Record<Word, Both> = { 茶: V('Đây là trà.', 'This is the tea.'), 水: V('Đây là gàu nước.', 'This is the bucket of water.'), 包子: V('Đây là hàng bánh bao.', 'This is the bun stall.') };
const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)];
const idOf = (w: string): string => book.get(w).id;
const MIDDLE = { x: 0, z: 1 }, START = { x: 0, z: 9.4 };

/** Sums of what this player has shown so far. An account adds its own to what it brought along as a guest. */
export const learned = (): Summaries => account ? { ...readSums(save), ...account.learning() } : readSums(save);

/** A way out that costs nothing. */
const leave = { text: V('Thôi, về làng', 'Leave, back to the village'), key: 'G', press: () => to('free') };
const out = (): NonNullable<Step['buttons']> => () => q.done ? [] : [leave];
const finished = (id: MissionId) => (): void => { markDone(save, today(), id); mark(id, 'done'); };

/** What today's route settled for an activity, so that a reload gets the same one again. */
export interface Settled { word?: string; variant?: string }

function listen(o: Settled): Step {
  const known = new Set(Object.keys(save.words)), can: Word[] = known.has(idOf('茶')) ? ['水', '茶'] : ['水'];
  const target: Word = can.find(w => w === o.word) ?? pick(can);
  const s: Step = {
    who: 'pigsy', kind: 'T10', label: V('Nghe và chọn', 'Listen and choose'), words: [target], line: lineOf(target === '水' ? 'want_water' : 'please_tea'), hear: true, ears: true, next: 'free',
    mission: { id: 'village.water.listen', variant: 'base' }, at: () => things[THING[target].key].position,
    say: V('Nghe xem khách cần món nào, rồi đi tới món đó.', 'Listen for what the guest wants, then walk to it.'),
    go: () => WORDS.map(w => w === target ? { ...spot(w), act: () => solved() }
      : { ...spot(w), no: V(`${NAMED[w].vi} Nghe lại nhé, lần này ngắn hơn.`, `${NAMED[w].en} Listen again, it is shorter now.`), act: () => { s.line = target; paint(); } }),
    buttons: out(), onSolved: finished('village.water.listen'),
    after: V('Đúng món khách cần!', 'Just what the guest wanted!'),
  };
  return s;
}

function write(o: Settled): Step {
  const support = supportOf(learned(), idOf('水'), 'write', SKILLS), trace = o.variant ? o.variant === 'trace' : support === 'more' || support === 'unknown';
  return {
    who: 'wukong', kind: trace ? 'T8' : 'T13', words: ['水'], line: '水', next: 'free', mission: { id: 'village.water.write', variant: trace ? 'trace' : 'blank' }, at: () => MIDDLE,
    focus: () => ({ x: 0, y: 1.3, z: 0, d: 7.4, side: .22, yaw: me.r + Math.PI + .95 }),
    pad: { text: '水', rounds: trace ? ['trace', 'blank'] : ['blank'], splash: () => MIDDLE },
    say: () => q.pad?.mode === 'blank' ? V('Viết chữ “nước” vào giếng, không có mẫu.', 'Write “water” into the well, with nothing to copy.') : V('Tô chữ “nước” theo mẫu trước, rồi viết lại không mẫu.', 'Trace “water” first, then write it again with nothing to copy.'),
    buttons: out(), onSolved: finished('village.water.write'),
    after: V('Giếng nhận chữ của bạn!', 'The well takes your word!'),
  };
}

/** The three boards: one behind each thing. */
const BOARDS: Record<Word, { board: number; x: number; z: number }> = { 茶: { board: 0, x: 9.1, z: 6.9 }, 水: { board: 1, x: 6.5, z: 1.9 }, 包子: { board: 2, x: -7, z: 5.3 } };

function signs(o: Settled): Step {
  const asked = WORDS.find(w => w === o.word) ?? pick(WORDS), liar = pick(WORDS), shown = pick(WORDS.filter(w => w !== liar));
  let round = 0;
  const hang = (): void => { for (const w of WORDS) { const b = BOARDS[w]; putBoard(b.board, { hz: w === liar ? shown : w }, b.x, b.z, 0, 1); } };
  const step: Step = {
    who: 'tripitaka', kind: 'T5', label: V('Đọc biển hiệu', 'Read the signs'), words: [...WORDS], next: 'free', mission: { id: 'village.signs.read', variant: 'base' }, at: () => things[THING[liar].key].position,
    // The first board stands by itself, so that where it is says nothing.
    enter: () => putBoard(0, { hz: asked }, 0, 4, START.x, START.z),
    say: () => round ? V('Giờ mỗi món có một tấm biển, nhưng một tấm nói dối. Đi tới món có biển sai.', 'Now each thing has a sign, but one of them lies. Walk to the thing with the wrong sign.') : V('Tấm biển giữa làng chỉ món nào? Đi tới món đó.', 'Which thing does the sign in the middle name? Walk to it.'),
    go: () => WORDS.map(w => {
      if (!round) return w === asked
        ? { ...spot(w), act: () => { round = 1; hang(); standAt(START.x, START.z, Math.PI); nextRound(V('Đúng rồi!', 'That is it!')); } }
        : { ...spot(w), no: V(`${NAMED[w].vi} Đọc lại biển nhé.`, `${NAMED[w].en} Read the sign again.`), words: [asked] };
      return w === liar ? { ...spot(w), act: () => solved() } : { ...spot(w), no: V(`${NAMED[w].vi} Biển này nói thật.`, `${NAMED[w].en} This sign is honest.`), words: [w] };
    }),
    buttons: out(), onSolved: finished('village.signs.read'),
    after: V('Bắt được tấm biển nói dối!', 'You caught the lying sign!'),
  };
  return step;
}

const MAKE: Record<Exclude<MissionId, 'picnic.adaptive' | ActivityId>, (o: Settled) => Step> = { 'village.water.listen': listen, 'village.water.write': write, 'village.signs.read': signs };

function run(name: string, step: Step): void {
  addSteps({ [name]: step }, MAKE);
  standAt(START.x, START.z, Math.PI);
  to(name);
}

/** Starts an activity from the village. story: the way on in the story, which the picnic's own variant is. */
export function launch(id: Exclude<MissionId, ActivityId>, story: () => void, settled: Settled = {}): void {
  if (id === 'picnic.adaptive') { story(); return; }
  mark(id, 'started');
  run(`mission_${id.split('.').pop()}`, MAKE[id](settled));
}

// ---- The optional short check -----------------------------------------------------------------------------------------
const meaning: Record<Word, Both> = { 茶: V('trà', 'tea'), 水: V('nước', 'water'), 包子: V('bánh bao', 'buns') };

/** Where the check goes on: the number of prompts already answered or passed over. */
export const checkedSoFar = (): number => Number(save.at.path_check) || 0;

/** One prompt of the check. Its answer is kept as a first idea of the skill: no word counts as retained by it. */
export function check(i = checkedSoFar()): void {
  // With the sound off, listening stays unknown.
  while (i < CHECK.length && CHECK[i].skill === 'listen' && muted) i++;
  save.at.path_check = String(i); store();
  if (i >= CHECK.length) { to('free'); return; }
  const { skill, word } = CHECK[i], kind: KindId = skill === 'listen' ? 'T10' : skill === 'read' ? 'T5' : 'T13';
  const keep = (ok: boolean): void => { recorder.probed(idOf(word), kind, ok); save.at.path_check = String(i + 1); store(); };
  const choices = shuffle(WORDS, rng).map(w => w === word ? { ...spot(w), act: () => solved() } : { ...spot(w), no: V('Chưa phải. Không sao, đây chỉ là thử.', 'Not that one. No harm done, this is only a check.') });
  const step: Step = {
    who: 'tripitaka', kind, label: V(`Thử nhanh ${i + 1}/${CHECK.length}`, `Quick check ${i + 1}/${CHECK.length}`), mission: { id: 'check', variant: skill }, at: () => things[THING[word].key].position,
    onSolved: () => keep(!q.miss),
    after: V('Đã ghi lại.', 'Noted.'),
    buttons: () => q.done
      ? [{ text: i + 1 < CHECK.length ? V('Câu tiếp', 'Next one') : V('Xong, về làng', 'Done, back to the village'), key: 'Enter', press: () => check(i + 1) }]
      : [{ text: V('Bỏ qua câu này', 'Skip this one'), key: 'N', press: () => check(i + 1) }, { ...leave, text: V('Dừng, làm sau', 'Stop for now') }],
    ...skill === 'write'
      ? { words: undefined, pad: { text: word, rounds: ['blank' as const], splash: () => MIDDLE }, say: V(`Viết chữ “${meaning[word].vi}” nếu bạn biết.`, `Write “${meaning[word].en}” if you know it.`) }
      : {
        once: true, onMiss: () => keep(false), go: () => choices,
        ...skill === 'listen' ? { line: word, hear: true, ears: true, say: V('Nghe, rồi đi tới món bạn vừa nghe.', 'Listen, then walk to what you heard.') }
          : { enter: () => putBoard(0, { hz: word }, 0, 4, START.x, START.z), say: V('Tấm biển giữa làng chỉ món nào?', 'Which thing does the sign in the middle name?') },
      },
  };
  run(`mission_check${i}`, step);
}
