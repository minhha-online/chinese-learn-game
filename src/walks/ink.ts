// P11.2 (docs/word-review-plan.md): the ink companion in the player's room (P11.1). It can be greeted, asks the player to
// find a thing in the room, and can wear any form already earned. Its own growth rules and hide setting hold, nothing is
// asked for again after time away, and the room works the same without it. On for everyone since 2027-01-02 (?ink=off hides it;
// it needs the room, so ?home=off does too). It writes one key, at.ink_look, for the chosen look.
import { say, sfx } from '../audio';
import { CONFIG } from '../config';
import { counts } from '../game/journey';
import type { Both } from '../game/types';
import { addButtons, aside, onLook } from '../play/panel';
import { RULES, V, addSteps, paint, q, save, store, to, type Step } from '../play/play';
import { mountCompanion, type Companion } from '../upgrades/companion/view';
import { STEPS as FORMS, type Form } from '../upgrades/companion/evolution';
import { companionHidden, companionLook, companionNow, formsEarned, hideCompanion } from '../upgrades/integration/x03/memory';
import { switchedOn } from './flag';
import { roomView } from './home';

export interface Wanted { zh: string; thing: '桌子' | '椅子' | '窗户'; name: Both }
export const WANTED: readonly Wanted[] = [
  { zh: '椅子在哪儿？', thing: '椅子', name: V('cái ghế', 'the chair') },
  { zh: '窗户在哪儿？', thing: '窗户', name: V('cửa sổ', 'the window') },
  { zh: '桌子在哪儿？', thing: '桌子', name: V('cái bàn', 'the table') },
];
const THINGS: readonly { thing: Wanted['thing']; text: Both }[] = [{ thing: '桌子', text: V('Cái bàn', 'The table') }, { thing: '窗户', text: V('Cửa sổ', 'The window') }, { thing: '椅子', text: V('Cái ghế', 'The chair') }];

/** For this visit only: which thing is asked for, and whether it was found. */
let turn = 0, found = false, hinted = false;
const wanted = (): Wanted => WANTED[turn % WANTED.length];

const form = (): Form => {
  const words = Object.keys(save.words), { form: newest, changed } = companionNow(save, words.length > 0, counts(save, words, RULES, CONFIG.retained_days).retained);
  if (changed) store();
  return companionLook(save, newest);
};
/** Is there a companion to be with? Not when it is hidden, nor before it wakes. */
const here = (): boolean => !companionHidden(save) && formsEarned(save).length > 0;

function greet(): void { say('你好'); q.msg = V('Bạn mực: 你好！Bạn về rồi.', 'The ink spirit: 你好! You are home.'); companion?.pose('greet'); paint(); }
function ask(): void { found = false; hinted = false; q.msg = null; to('walk_home_find'); say(wanted().zh); }
function pick(thing: Wanted['thing']): void {
  if (found) return;
  if (thing !== wanted().thing) { q.msg = V('Không phải cái đó. Nghe lại nhé.', 'Not that one. Listen again.'); sfx.bite(); say(wanted().zh); paint(); return; }
  found = true; sfx.good(); companion?.pose('celebrate'); q.msg = V(`Đúng rồi, ${wanted().name.vi} đây!`, `Yes, there is ${wanted().name.en}!`); paint();
}
function dress(): void {
  const all = formsEarned(save), now = all.indexOf(form());
  save.at.ink_look = all[(now + 1) % all.length]; store();
  companion?.evolve(form()); sfx.good();
  const name = FORMS.find(f => f.form === form())!;
  q.msg = V(`Dáng: ${name.vi}.`, `Look: ${name.en}.`); paint();
}

const STEP: Step = {
  who: 'wukong', apart: true,
  film: () => ({ zh: [wanted().zh], open: false }),
  say: () => hinted ? V(`Bạn mực muốn tìm ${wanted().name.vi}.`, `The ink spirit is looking for ${wanted().name.en}.`) : V('Bạn mực hỏi một món trong phòng. Chỉ cho nó nhé.', 'The ink spirit asks for something in the room. Show it which.'),
  watch: roomView,
  buttons: () => [
    ...found ? [{ text: V('Hỏi nữa đi', 'Ask again'), key: 'G', press: () => { turn++; ask(); } }] : [
      ...THINGS.map((t, i) => ({ text: t.text, key: String(i + 1), press: () => pick(t.thing) })),
      { text: V('Gợi ý', 'Hint'), key: 'F', press: () => { hinted = true; paint(); } },
    ],
    { text: V('Nghe lại', 'Hear again'), key: 'H', press: () => say(wanted().zh) },
    { text: V('Xong', 'Done'), key: 'B', press: () => { q.msg = null; to('walk_home'); } },
  ],
};

let holder: HTMLElement | null = null, companion: Companion | null = null, lang = save.lang;
const inRoom = (): boolean => q.id === 'walk_home' || q.id === 'walk_home_find';
function dismiss(): void { companion?.dispose(); companion = null; holder?.remove(); holder = null; }
/** The companion sits just above the panel, as it does in the village, and gives way on a short screen. */
function show(): void {
  if (!inRoom() || !here() || lang !== save.lang) { dismiss(); lang = save.lang; if (!inRoom() || !here()) return; }
  if (!companion) {
    holder = document.createElement('div');
    holder.className = 'x03friend';
    document.body.append(holder);
    companion = mountCompanion(holder, {
      form: form(), lang: save.lang, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      onAction: a => {
        if (a === 'hint') { if (q.id === 'walk_home_find') { hinted = true; paint(); } else greet(); }
        if (a === 'hide') { hideCompanion(save, true); store(); dismiss(); paint(); }
      },
    });
    holder.querySelectorAll('button').forEach(b => { b.dataset.own = ''; });
  }
  const panel = document.getElementById('panel')!;
  holder!.style.bottom = `${Math.max(8, innerHeight - (aside.offsetHeight ? aside : panel).getBoundingClientRect().top + 6)}px`;
  companion.context({ activity: 'explore', width: innerWidth, height: innerHeight, hidden: false });
}

if (switchedOn('ink') && switchedOn('home')) {
  addSteps({ walk_home_find: STEP }, 'walk_home_find');
  addButtons(() => q.id === 'walk_home' && here() ? [
    { text: V('Chào bạn mực', 'Greet the ink spirit'), press: greet },
    { text: V('Bạn mực nhờ tìm đồ', 'Find something for it'), press: ask },
    ...formsEarned(save).length > 1 ? [{ text: V('Đổi dáng', 'Change its look'), press: dress }] : [],
  ] : []);
  onLook(show);
}
