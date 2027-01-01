// "Today's practice", opened in the village: the goal and daily minutes, the optional activities and the short check
// (docs/accounts-and-personal-paths.md, L2). Nothing here changes the story: it can always be left for the next step of it.
import './path.css';
import { muted } from '../audio';
import { book } from '../content/content';
import type { Both } from '../game/types';
import { account } from '../account/active';
import { el, own } from '../book/ui';
import { toggleLang } from '../play/panel';
import { SKILLS, T, V, save, store, today } from '../play/play';
import { CATALOGUE, CHECK, isActivity, missionOf, type ActivityId, type Mission, type MissionId, type Player } from './catalogue';
import { FRIENDS, companionHidden, hideCompanion } from '../upgrades/integration/x03/memory';
import { runActivity, type End } from '../upgrades/integration/x02/activity';
import { missedOfPair } from '../upgrades/integration/x02/rules';
import { keepRoute, keptRoute, mark } from './kept';
import { next, offerCheck, recommend, type Input, type Item, type Reason, type WordState } from '../learning/recommend';
import { isDue, scheduleOf } from '../game/review';
import { DEFAULT_MINUTES, GOALS, chosenIn, doneOn, markDone, minutesOf, writeChosen, type Chosen } from './prefs';
import { check, checkedSoFar, launch, learned } from './village';
import { dayLines, noteFor } from '../upgrades/integration/x04/story';
import type { Goal } from '../storage/types';

const chosen = (): Chosen => account ? account.chosen() : chosenIn(save) ?? { goal: null, minutes: DEFAULT_MINUTES };
/** Keeps a change. The window is drawn anew by whoever asked. */
function keep(change: Partial<Chosen>): void {
  const c = { ...chosen(), ...change };
  if (account) account.choose(c); else { writeChosen(save, c); store(); }
}
const choose = (change: Partial<Chosen>): void => { keep(change); draw(); };

/** What the player can be offered now. Only words already met: nothing here teaches a new one. */
export function player(): Player {
  return {
    met: new Set(Object.keys(save.words).flatMap(id => book.byId.get(id)?.hanzi ?? [])),
    // Only the village's own last step opens this window, and it comes after the well.
    story: { tutorial: true, picnic: save.at.boss_done === '1' ? save.at.picnic_done === '1' ? 'done' : 'open' : 'closed' },
    can: { audio: !muted, writing: true },
    mixedUp: missedOfPair(save, today()) !== null,
  };
}

const GOAL_NAMES: Record<Goal, Both> = { everyday: V('Hằng ngày', 'Everyday'), travel: V('Du lịch', 'Travel'), exam: V('Thi cử', 'Exam'), writing: V('Viết chữ', 'Writing') };
const MINUTES = [5, 10, 15, 30];

const dialog = el('dialog', '', { id: 'path' });
dialog.setAttribute('aria-labelledby', 'pathTitle');
dialog.dataset.own = '';
document.body.append(dialog);
export const pathOpen = (): boolean => dialog.open;
let story: () => void = () => {};

const text = <K extends keyof HTMLElementTagNameMap>(tag: K, b: Both | string, className = ''): HTMLElementTagNameMap[K] => el(tag, '', { textContent: typeof b === 'string' ? b : T(b), className } as Partial<HTMLElementTagNameMap[K]>);
const button = (b: Both | string, press: () => void, o: { id?: string; hot?: boolean; on?: boolean } = {}): HTMLButtonElement => {
  const e = own('', press, o.hot ? 'hot' : '');
  e.textContent = typeof b === 'string' ? b : T(b);
  if (o.id) e.id = o.id;
  if (o.on !== undefined) e.setAttribute('aria-pressed', String(o.on));
  return e;
};
const leave = (go: () => void): void => { dialog.close(); go(); };

/** What the recommendation is made from. */
function input(): Input {
  const day = today(), c = chosen();
  const words: Record<string, WordState> = {};
  for (const [id, r] of Object.entries(save.words)) {
    const w = book.byId.get(id);
    if (w) words[w.hanzi] = { id, due: isDue(save, id, day) ? scheduleOf(save, id).due : null, practised: r.last === day };
  }
  return { player: player(), words, summaries: learned(), goal: c.goal, minutes: c.minutes, day, done: doneOn(save, day), gateWords: save.gates.filter(g => g.day === day).reduce((n, g) => n + g.asked, 0), checked: checkedSoFar(), rules: SKILLS };
}

const MEANS: Record<string, Both> = { 水: V('nước', 'water'), 茶: V('trà', 'tea'), 包子: V('bánh bao', 'buns') };
/** Why this one. It never shows the characters or says which thing will be right: the activity still asks. */
function why(r: Reason, goal: Goal | null): Both {
  if (r.code === 'due') return V('Có chữ đã đến lúc ôn lại.', 'A word is due for a review.');
  if (r.code === 'weak' && r.skill === 'write') {
    const m = MEANS[r.word ?? ''];
    if (!m) return V('Viết còn khó. Tập thêm một lần nhé.', 'Writing is still hard. Give it one more go.');
    if (r.knows === 'listen') return V(`Bạn nghe hiểu chữ “${m.vi}” rồi. Thử tự viết nó ra.`, `You understand the word for “${m.en}” when you hear it. Try writing it from memory.`);
    if (r.knows === 'read') return V(`Bạn đọc được chữ “${m.vi}” rồi. Thử tự viết nó ra.`, `You can read the word for “${m.en}”. Try writing it from memory.`);
    return V(`Chữ “${m.vi}” còn khó viết. Tập thêm một lần nhé.`, `The word for “${m.en}” is still hard to write. Give it one more go.`);
  }
  if (r.code === 'weak') return r.skill === 'listen' ? V('Nghe còn khó. Nghe thêm một lần nhé.', 'Listening is still hard. Hear it once more.') : V('Đọc còn khó. Đọc biển thêm một lần nhé.', 'Reading is still hard. Read the signs once more.');
  if (r.code === 'goal' && goal) return V(`Hợp với mục tiêu: ${GOAL_NAMES[goal].vi}.`, `It suits your goal: ${GOAL_NAMES[goal].en}.`);
  if (r.code === 'probe') return r.skill === 'listen' ? V('Thử xem tai bạn nghe được tới đâu.', 'See how far your ear gets.') : r.skill === 'write' ? V('Thử xem tay bạn viết được tới đâu.', 'See how far your writing gets.') : V('Thử xem mắt bạn đọc được tới đâu.', 'See how far your reading gets.');
  return V('Đổi món một chút.', 'A change from the last one.');
}

/** What takes the running activity away, when the window is closed in the middle of it. */
let stop: (() => void) | null = null;
function halt(): void { stop?.(); stop = null; dialog.classList.remove('activity'); }
dialog.addEventListener('close', halt);

/** One of the two activities that play in this window. Done or put off, the window comes back with what is next. */
function activity(id: ActivityId, word?: string): void {
  const host = el('div', '');
  // Typing an answer is not walking the village.
  host.onkeydown = e => e.stopPropagation();
  const over: End = how => {
    stop = null;
    if (how === 'done') markDone(save, today(), id);
    mark(id, how);
    store(); draw(); focusCard();
  };
  dialog.replaceChildren(host);
  dialog.classList.add('activity');
  if (!dialog.open) dialog.showModal();
  mark(id, 'started');
  stop = runActivity(id, host, word, over);
  // It cannot be played now: nothing was recorded, and it is put off.
  if (!stop) { mark(id, 'skipped'); draw(); focusCard(); }
}
const begin = (id: MissionId, item?: Item): void => { if (isActivity(id)) activity(id, item?.word); else leave(() => launch(id, story, item)); };

const startButton = (id: string, label: Both, item?: Item, hot = false): HTMLButtonElement => {
  const m = missionOf(id)!;
  const b = button(label, () => begin(m.id, item), { hot });
  b.dataset.mission = m.id;
  return b;
};

/** Whether the suggestion is shown (docs/accounts-pilot.md). shadow, the default: the route is chosen and kept, so that it
 *  can be looked into, and nothing of it is shown. on: everybody sees it. off: nothing is chosen. A tester may look at it
 *  with ?suggest=on while it is in shadow. */
export function suggesting(setting = import.meta.env.VITE_SUGGESTIONS, search = location.search): 'on' | 'shadow' | 'off' {
  if (setting === 'off') return 'off';
  return setting === 'on' || new URLSearchParams(search).get('suggest') === 'on' ? 'on' : 'shadow';
}

/** The one recommended activity, with its reason, and the one beside it. null: nothing is to be shown. */
function suggestion(i: Input): HTMLElement | null {
  const mode = suggesting();
  if (mode === 'off') return null;
  const route = recommend(i, keptRoute());
  if (JSON.stringify(route) !== JSON.stringify(keptRoute())) keepRoute(route);
  if (mode === 'shadow') return null;
  const box = el('div', '', { className: 'first', id: 'pathFirst' });
  const [first, second] = next(route);
  if (offerCheck(i) && first?.status !== 'started') {
    box.append(text('h3', V('Bắt đầu thế nào?', 'Where to begin?')), text('p', V('Cứ đi tiếp câu chuyện, hoặc thử nhanh vài câu để trò chơi hiểu bạn hơn.', 'Just go on with the story, or try a few quick questions so the game knows you better.')));
    return box;
  }
  if (!first) {
    box.append(text('h3', V('Hôm nay vậy là đủ', 'That is enough for today')), text('p', V('Nghỉ, xem lại Sổ từ, hoặc đi tiếp câu chuyện.', 'Rest, look through My Words, or go on with the story.')));
    // What the day held, told back.
    for (const line of dayLines(route, id => missionOf(id)?.title, save.lang)) box.append(text('p', line, 'small'));
    return box;
  }
  const m = missionOf(first.mission)!, begun = first.status === 'started';
  const ways = el('div', '', { className: 'btns' });
  ways.append(startButton(first.mission, begun ? V('Làm tiếp', 'Go on') : V('Bắt đầu', 'Start'), first, true), button(V('Bỏ qua hôm nay', 'Not today'), () => { mark(first.mission, 'skipped'); draw(); focusCard(); }, { id: 'pathSkip' }));
  const note = noteFor(first.mission);
  box.append(text('h3', V('Gợi ý cho bạn', 'Suggested for you')), text('p', V(`${m.title.vi} · khoảng ${m.minutes} phút`, `${m.title.en} · about ${m.minutes} minutes`)),
    ...note ? [text('p', note, 'story')] : [], text('p', begun ? V('Bạn đang làm dở.', 'You were in the middle of it.') : why(first.reason, i.goal), 'small'), ways);
  const other = second && missionOf(second.mission);
  if (other) box.append(text('p', V(`Hoặc: ${other.title.vi} (khoảng ${other.minutes} phút)`, `Or: ${other.title.en} (about ${other.minutes} minutes)`), 'small'));
  return box;
}

/** After the card is drawn anew, the keyboard and a screen reader stay on it. */
function focusCard(): void {
  const card = dialog.querySelector<HTMLElement>('#pathFirst');
  if (!card) return;
  card.tabIndex = -1;
  (card.querySelector<HTMLElement>('[data-mission]') ?? card).focus();
}

const row = (m: Mission): HTMLElement => {
  const li = el('li'), name = text('span', m.title);
  name.append(text('small', V(`khoảng ${m.minutes} phút`, `about ${m.minutes} minutes`)));
  const start = button(V('Bắt đầu', 'Start'), () => begin(m.id));
  start.dataset.pick = m.id;
  li.append(name, start);
  return li;
};

function draw(): void {
  halt();
  const c = chosen(), p = player(), offered = CATALOGUE.filter(m => m.eligible(p)), checked = checkedSoFar();
  const head = el('header');
  head.append(text('h2', V('Luyện hôm nay', 'Today’s practice')), button(save.lang === 'vi' ? 'VI | en' : 'vi | EN', () => { toggleLang(); draw(); }), button(V('Đóng', 'Close'), () => dialog.close(), { id: 'pathClose' }));
  head.firstElementChild!.id = 'pathTitle';

  const goals = el('div', '', { className: 'chips' });
  goals.append(button(V('Cân bằng', 'A bit of all'), () => choose({ goal: null }), { on: c.goal === null }), ...GOALS.map(g => button(GOAL_NAMES[g], () => choose({ goal: g }), { on: c.goal === g })));
  const minutes = el('div', '', { className: 'chips' });
  const other = el('input', '', { type: 'number', min: '1', max: '180', name: 'minutes', value: MINUTES.includes(c.minutes) ? '' : String(c.minutes), placeholder: T(V('khác', 'other')) });
  other.setAttribute('aria-label', T(V('Số phút khác', 'Another number of minutes')));
  // Not drawn anew when the field is merely left: the press that took the focus away would be lost with the old buttons.
  other.onchange = () => { if (other.value) keep({ minutes: minutesOf(other.value) }); };
  other.onkeydown = e => { if (e.key === 'Enter' && other.value) choose({ minutes: minutesOf(other.value) }); };
  minutes.append(...MINUTES.map(n => button(V(`${n} phút`, `${n} min`), () => choose({ minutes: n }), { on: c.minutes === n })), other);

  const list = el('ul');
  list.append(...offered.map(row));
  const extra: HTMLElement[] = [];
  if (checked < CHECK.length) {
    const b = button(checked ? V('Làm tiếp bài thử', 'Go on with the quick check') : V(`Thử nhanh ${CHECK.length} câu`, `A quick check of ${CHECK.length} questions`), () => leave(() => check()), { id: 'pathCheck' });
    extra.push(b, text('p', V('Không bắt buộc, câu nào cũng bỏ qua được. Đây chỉ là ý ban đầu, không phải điểm thi.', 'Optional, and any question can be skipped. It is only a first idea, not an exam score.'), 'small'));
  }
  const ways = el('div', '', { className: 'btns' });
  if (save.at.boss_done === '1') ways.append(button(V('Đi tiếp câu chuyện', 'Continue the story'), () => leave(story), { id: 'pathStory', hot: true }));
  ways.append(button(V('Dạo quanh làng', 'Wander the village'), () => dialog.close()));
  // The way back for a companion that was put away (x03).
  if (FRIENDS && companionHidden(save)) ways.append(button(V('Hiện bạn đồng hành', 'Show the companion'), () => { hideCompanion(save, false); store(); draw(); }, { id: 'pathFriend' }));

  dialog.lang = save.lang;
  const first = suggestion(input());
  dialog.replaceChildren(head, ...first ? [first] : [],
    text('h3', V('Bạn học để làm gì?', 'What are you learning for?')), goals,
    text('h3', V('Mỗi ngày bao lâu?', 'How long each day?')), minutes,
    text('h3', V('Hoạt động thêm', 'Extra activities')), offered.length ? list : text('p', V('Chưa có hoạt động nào hợp lúc này. Cứ đi tiếp câu chuyện nhé.', 'Nothing fits right now. Just go on with the story.')),
    ...extra, ways);
}

/** Opens the window. next: the way on in the story. */
export function showPath(next: () => void): void {
  story = next;
  draw();
  if (!dialog.open) dialog.showModal();
}
