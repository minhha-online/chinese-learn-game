// The journal: the stage the player is on, what to do now, and the stages behind them. Nothing ahead of them is named.
import { CONFIG } from '../config';
import { chapterBook, openActivity } from '../efficiency/i02/host';
import { counts, currentStage, skillShares } from '../game/journey';
import { ribbons } from '../game/ribbons';
import RECAPS from '../../data/recaps.json';
import type { Both } from '../game/types';
import { drawn } from '../play/panel';
import { RULES, SKILLS, T, V, allSteps, g, q, save, step, today } from '../play/play';
import { weeklyReport } from '../upgrades/integration/x04/report';
import { setUp } from './practice';
import { stageOfStep, stagesSoFar, type Stage } from './stages';
import { dialog, el, esc, own } from './ui';

const SKILL_NAMES: Record<string, Both> = { listen: V('Nghe', 'Listening'), read: V('Đọc', 'Reading'), write: V('Viết', 'Writing') };

/** The story so far in a sentence: written for the village and its doors, and told by its own first step for a later stage. */
function recap(n: number): string {
  const written = (RECAPS as Record<string, Both>)[n];
  if (written) return T(written);
  const first = allSteps().find(([id]) => id.endsWith('_intro') && stageOfStep(id) === n)?.[1];
  try { const say = first && (typeof first.say === 'function' ? first.say() : first.say); return say ? T(say) : ''; } catch { return ''; }
}

/** Sections other parts of the game add to the journal, such as a box of keepsakes. null: nothing to show. */
const sections: (() => HTMLElement | null)[] = [];
export function addSection(f: () => HTMLElement | null): void { sections.push(f); }

/** What to do right now: what the panel says in the game. */
function objective(): string {
  if (g.scene !== 'play') return T(V('Bấm Chơi tiếp để đi tiếp câu chuyện.', 'Press Continue to go on with the story.'));
  const s = step(), say = q.note?.text ?? (typeof s.say === 'function' ? s.say() : s.say);
  return say ? T(say) : T(V('Đọc lời thoại rồi bấm Tiếp tục.', 'Read what is said, then press Continue.'));
}

const tally = (ids: Iterable<string>): string => {
  const c = counts(save, ids, RULES, CONFIG.retained_days);
  return T(V(`Đã gặp ${c.discovered} · đang luyện ${c.practicing} · thuộc ${c.learned} · nhớ lâu ${c.retained}`, `Met ${c.discovered} · practicing ${c.practicing} · learned ${c.learned} · retained ${c.retained}`));
};
const label = (s: Stage): string => `${s.n ? `${T(V('Chặng', 'Stage'))} ${s.n} · ` : ''}${T(s.name)}`;

/** The weekly report, on a page of its own inside the journal. */
function week(o: Parameters<typeof journey>[0]): void {
  const body = el('div', '', { className: 'one journey' });
  weeklyReport(body, { save, today: today(), rules: RULES, retainedDays: CONFIG.retained_days, practise: ids => setUp(ids, () => week(o)) });
  body.append(own(esc(T(V('Về Hành trình', 'Back to the journey'))), () => journey(o), 'back'));
  dialog.replaceChildren(o.head(T(V('Hành trình', 'Journey'))), body);
  body.querySelector<HTMLElement>('button')?.focus();
}

/** view: opens the list of one stage's words. back: the list. head: the window's head, as book.ts makes it. */
export function journey(o: { head: (title: string, left?: HTMLButtonElement) => HTMLElement; view: (stage: number) => void; back: () => void }): void {
  const stages = stagesSoFar(), here = currentStage(save.at, stageOfStep), now = stages.find(s => s.n === here) ?? stages[0];
  const body = el('div', '', { className: 'one journey' }), current = el('section', '', { className: 'now' });
  current.append(el('h3', esc(T(V('Đang ở đây', 'You are here')))), el('div', esc(label(now)), { className: 'm' }), el('p', drawn(objective()), { className: 'objective' }));
  const told = recap(now.n);
  if (told) current.append(el('p', drawn(told), { className: 'note recap' }));
  body.append(current);
  const met = Object.keys(save.words);
  body.append(el('p', esc(tally(met)), { className: 'count totals' }));
  const skills = skillShares(save, SKILLS);
  if (skills.length) body.append(el('p', esc(skills.map(s => `${T(SKILL_NAMES[s.skill])}: ${Math.round(s.share * 100)}% (${s.tries} ${T(V('lần gần đây', 'recent tries'))})`).join(' · ')), { className: 'note skills' }));
  body.append(own(esc(T(V('Bảy ngày vừa qua', 'Your last seven days'))), () => week(o), 'week'));
  body.append(el('p', esc(T(V(`Ruy băng trên cây cổ thụ: ${ribbons(save)}. Mỗi ngày ôn tập thêm một dải.`, `Ribbons on the old tree: ${ribbons(save)}. Each day you practice adds one.`))), { className: 'note ribbons' }));
  for (const f of sections) { const section = f(); if (section) body.append(section); }
  body.append(el('h3', esc(T(V('Những chặng đã đi', 'Where you have been')))));
  const list = el('ul', '', { className: 'stages' });
  for (const s of [...stages].reverse()) {
    const ids = [...s.ids].filter(id => save.words[id]);
    if (!ids.length) continue;
    // Story progress, on its own: it says nothing of how well the words are known.
    const state = s.n === here ? T(V('đang chơi', 'in progress')) : s.n < here ? T(V('đã qua', 'finished')) : T(V('đã ghé', 'visited'));
    const li = el('li', `<div class="m">${esc(label(s))}</div><div class="note">${esc(state)} · ${esc(tally(ids))}</div>`);
    li.dataset.stage = String(s.n);
    li.append(own(esc(T(V('Xem chữ', 'View words'))), () => o.view(s.n), 'view'), own(esc(T(V('Ôn thẻ', 'Flashcards'))), () => setUp(ids, () => journey(o)), 'cards'));
    // I02: a finished chapter may be read again as a little book. Switched off unless asked for.
    const read = chapterBook(s.n, s.n < here);
    if (read) li.append(own(esc(T(V('Đọc truyện', 'Read'))), () => openActivity({ head: o.head, title: label(s), back: esc(T(V('← Quay lại', '← Back'))), lang: save.lang, mount: read, restore: () => journey(o), focus: `li[data-stage="${s.n}"] .read` }), 'read'));
    list.append(li);
  }
  body.append(list, own(esc(T(V('Xem sổ từ', 'See the book'))), o.back));
  dialog.replaceChildren(o.head(T(V('Hành trình', 'Journey'))), body);
  body.querySelector<HTMLElement>('button')?.focus();
}
