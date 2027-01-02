// I03 (docs/efficiency/i03/handoff.md): a lantern by the book, while the player rests in the village, opens optional things:
// a talk at the Night Market (E04), a secret to find (E07) and a short rematch (E09). They open in My Words' window, so the
// story stands still, and closing leaves the player exactly where they were.
import '../e04a/talk.css';
import '../e07a/quest.css';
import './i03.css';
import { canHear, say, startAudio } from '../../audio';
import { drill, eligible } from '../../book/drills';
import { dialog, el, esc, own } from '../../book/ui';
import { tune } from '../../config';
import { book, lineOf } from '../../content/content';
import { ALL, weakness } from '../../game/boss';
import type { KindId } from '../../game/kinds';
import type { Both } from '../../game/types';
import { down, held, hit } from '../../play/move';
import { onPaint, aside } from '../../play/panel';
import { T, V, g, q, save, today } from '../../play/play';
import { showTalk } from '../e04a/view';
import { showQuest } from '../e07a/view';
import type { State, World } from '../e07a/quest';
import { rematch } from '../e09a/rematch';
import { KIND, chains, exerciseOf, metClueWords, questOf, rematchWords, talks, type Exercise, type Met } from './data';
import { switchedOn } from './flag';

interface Extra { id: string; label: Both; open: () => void }

const TITLE = V('Việc vui trong làng', 'Extras in the village');
const TALK_NAMES: Record<string, Both> = { 'night-meal': V('Chợ đêm: mua bữa tối', 'Night Market: buy your supper'), 'night-stall': V('Chợ đêm: bạn bán bánh bao', 'Night Market: you sell the buns') };
const QUEST_NAMES: Record<string, Both> = { 'water-and-tea': V('Bí mật cái giếng', 'The secret of the well'), 'old-tree': V('Bí mật cây cổ thụ', 'The secret of the old tree') };
const PLACES: Record<string, Both> = { well: V('Giếng nước', 'the well'), 'tea-stall': V('Quán trà', 'the tea stall'), 'old-tree': V('Cây cổ thụ', 'the old tree'), bench: V('Ghế đá', 'the bench') };
const ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 2v3M7 6h10M7 18h10M12 19v3"/><path fill="currentColor" d="M7 7h10c3 3 3 7 0 10H7c-3-3-3-7 0-10z" opacity=".55"/></svg>';

const met = (): string[] => metClueWords(save.words);
const bossDone = (): boolean => save.at.boss_done === '1';

/** The words of the fight that this player has, with what the book can ask about each. */
function fighters(): Met[] {
  const k = { escaped: tune.bite_escaped, miss: tune.bite_miss, due: tune.bite_due, kind: tune.bite_kind, memory: tune.bite_memory, day: tune.bite_day, streak: tune.bite_streak };
  return ALL.flatMap(hanzi => {
    const w = book.find(hanzi), record = w && save.words[w.id];
    if (!w || !record) return [];
    return [{ id: w.id, record, weakness: weakness(record, today(), tune.learn_kinds, k), can: (Object.keys(KIND) as Exercise[]).filter(e => eligible(e, [w.id]).length && (e !== 'tone' || canHear(book.key(w)))) }];
  });
}

/** Takes down what is open in the window, sound and all. */
let leave = (): void => { };
const close = (): void => { dialog.close(); };

function head(title: string, back = false): HTMLElement {
  const h = el('header');
  if (back) h.append(own(esc(T(V('← Quay lại', '← Back'))), () => { leave(); menu(); }, 'backTo'));
  h.append(el('h2', esc(title), { id: 'bookTitle' }), own(esc(T(V('Đóng', 'Close'))), close, 'shut'));
  return h;
}

function screen(title: Both, mount: (box: HTMLElement) => void): void {
  leave();
  const box = el('div', '', { className: 'one extras' });
  dialog.replaceChildren(head(T(title), true), box);
  mount(box);
}

const talk = (i: number): void => screen(V('Chợ đêm', 'Night Market'), box => {
  const down = showTalk(box, talks[i], { locale: save.lang, play: key => { say(lineOf(key)); } });
  leave = () => { down?.(); leave = () => { }; };
});

/** Walking a clue instead of pressing its place (P3.3, src/walks/clue.ts), once that is switched on. */
export interface Walk { can: (landmark: string) => boolean; go: (chain: number, world: World, s: State) => void }
let walking: Walk | null = null;
export function plugWalk(w: Walk): void { walking = w; }

const quest = (i: number, start?: State): void => screen(V('Bí mật', 'A secret'), box => {
  const world = questOf(chains[i], save.at, met())!, place = el('div'), end = el('p', '', { className: 'note' });
  box.append(place, end);
  const walk = walking && { can: walking.can, go: (s: State): void => { close(); walking!.go(i, world, s); } };
  const take = showQuest(place, world, { locale: save.lang, start, walk: walk ?? undefined, placeName: id => T(PLACES[id]), changed: s => { end.textContent = s.outcome === 'finished' ? T(chains[i].ending) : ''; } });
  leave = () => { take(); leave = () => { }; };
});

let last: KindId[] = [], times = 0;
/** Three questions, one word at a time, asked as the book's exercises ask them. */
function fight(): void {
  const dealt = rematch({ bossComplete: bossDone(), ...rematchWords(fighters()), capabilities: { sound: true, writing: true }, priorKinds: last, seed: today() * 131 + times++ }).rounds;
  if (!dealt) { menu(); return; }
  last = dealt.map(r => r.kind);
  const next = (i: number): void => {
    const round = dealt[i];
    if (!round) {
      screen(V('Đấu lại với Quỷ Nuốt Chữ', 'Rematch with the Word-Eater'), box => { box.append(el('p', esc(T(V('Xong! Chữ của bạn vẫn còn nguyên.', 'Done! Your words are all still yours.'))))); const again = own(esc(T(V('Đấu thêm lượt', 'Once more'))), fight, 'hot'); box.append(again); again.focus(); });
      return;
    }
    drill(exerciseOf(round.kind), [round.wordId], { head: () => head(`${T(V('Đấu lại', 'Rematch'))} ${i + 1}/${dealt.length}`, true), end: () => next(i + 1) });
  };
  leave();
  next(0);
}

/** What is on offer to this player, here and now. */
export function extras(): Extra[] {
  const out: Extra[] = [];
  if (switchedOn('talk') && save.at.market === 'done') talks.forEach((t, i) => out.push({ id: t.id, label: TALK_NAMES[t.id], open: () => talk(i) }));
  if (switchedOn('quest')) chains.forEach((c, i) => { if (questOf(c, save.at, met())) out.push({ id: c.id, label: QUEST_NAMES[c.id], open: () => quest(i) }); });
  if (switchedOn('rematch') && bossDone() && fighters().some(f => f.can.length)) out.push({ id: 'rematch', label: V('Đấu lại ngắn với Quỷ Nuốt Chữ', 'A short rematch with the Word-Eater'), open: fight });
  return out;
}

function menu(): void {
  leave();
  const box = el('div', '', { className: 'one extras' });
  box.append(el('p', esc(T(V('Không bắt buộc: câu chuyện chờ bạn ở đúng chỗ này.', 'Optional: the story waits for you right here.'))), { className: 'note' }));
  for (const x of extras()) {
    const b = own(esc(T(x.label)), x.open);
    b.dataset.extra = x.id;
    box.append(b);
  }
  dialog.replaceChildren(head(T(TITLE)), box);
  box.querySelector<HTMLElement>('button')?.focus();
}

/** Opens the window over the game, which stands still, and fills it. */
function open(fill: () => void): void {
  startAudio();
  held.on = true; down.clear(); hit.clear();
  dialog.lang = save.lang;
  dialog.showModal();
  fill();
}
/** The clue in hand again, with a button for each place. */
export function reopenQuest(chain: number, s: State): void { if (!dialog.open) open(() => quest(chain, s)); }
const button = own(ICON, () => {
  if (dialog.open) return;
  button.blur();
  open(menu);
});
button.id = 'bExtras';
button.hidden = true;
// On the panel’s edge, so that it covers no arrow and takes no room from the top row.
aside.append(button);
dialog.addEventListener('close', () => leave());

onPaint(() => {
  // Only at rest in the village: never over a test, a lesson or another stage.
  const resting = g.scene === 'play' && q.id === 'free' && save.at.here === 'square';
  button.hidden = !resting || !extras().length;
  button.title = T(TITLE);
  button.setAttribute('aria-label', T(TITLE));
});
