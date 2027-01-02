// The running story: which step the player is on, and what a right or a wrong answer does.
// A stage is a list of steps (src/stages/); tests are steps too (src/play/ask.ts).
import { CONFIG, tune } from '../config';
import { params } from '../hook';
import { book, about } from '../content/content';
import { clamp } from '../game/math';
import { KINDS, type KindId } from '../game/kinds';
import { blamed } from '../game/order';
import { noteTry, type SkillRules } from '../game/skill';
import { adopt, dayOf, helpGone, meet, miss, newSave, right, type Rules, type Save } from '../game/progress';
import type { Both } from '../game/types';
import { makeKeeper } from '../storage/keeper';
import { deviceZone, account } from '../account/active';
import { localDay } from '../learning/events';
import { noteSum } from '../learning/local';
import { makeRecorder, type Asked } from '../learning/recorder';
import { choiceOf, type Choice } from '../upgrades/integration/x01/choice';
import { noteRecent } from '../upgrades/integration/x04/recent';
import { newId, sandboxOf } from '../storage/scope';
import { CONTENT_VERSION } from '../storage/types';
import { muted, say, sfx } from '../audio';
import { burst, clearProps, rng } from '../world/scene';
import type { Who } from '../world/models';
import type { Pad, PadPlan } from './pad';

/** Both help languages at once. */
export const V = (vi: string, en: string): Both => ({ vi, en });

/** A place to walk to. no: what a wrong choice says. act: what happens there, right or wrong. words: the ones a wrong choice
 *  mixes up, the step's own if left out. follow: it moves, and the walk goes after it. plain: no beam of light over it.
 *  quiet: no arrow at the edge of the screen while it is out of sight.
 *  poor: allowed, but it leads to a wrong answer (the checks read this). */
export interface Target { x: number; z: number; reach: number; y: number; id?: string; button?: Both; no?: Both; act?: () => void; words?: string[]; follow?: { x: number; z: number }; plain?: boolean; quiet?: boolean; poor?: boolean;
  /** The id of the word this place stands for, where the places are a choice among words (noted with the answer). */
  pick?: string }

/** What the camera frames instead of following. tall: changes for an upright phone, where the sheet is above and the panel below. */
export interface Focus { tall?: { y?: number; d?: number }; x: number; y: number; z: number; d: number; side?: number; up?: number; yaw?: number; pitch?: number }

export interface Step {
  who: Who;
  /** Who speaks now, when it is none of the five. */
  name?: () => Both | null;
  /** What the kind of test is called here, when its own name does not fit the story. */
  label?: Both;
  /** Help text. A function when it depends on what happened. */
  say?: Both | (() => Both);
  /** The Chinese this step is about: heard at the start when hear is set, shown when it is solved. */
  line?: string;
  hear?: boolean;
  /** Nothing can be chosen while the sound is off: the words on the screen would give the answer away. */
  ears?: boolean;
  /** Shown at once in full, as someone is saying it. */
  talk?: boolean;
  /** A row of the line may only end at a mark. */
  clauses?: boolean;
  /** The test this is, and the words it is about. A step with words and no kind teaches and tests nothing. */
  kind?: KindId;
  words?: string[];
  /** An optional activity of today's route (src/missions/). */
  mission?: { id: string; variant: string };
  /** Shows words for the first time: nothing is counted, right or wrong. */
  teach?: boolean;
  /** A first guess at a word nobody taught yet: right counts, wrong costs nothing. */
  guess?: boolean;
  go?: () => Target[];
  /** Marked places at once, three if left out. */
  max?: number;
  focus?: () => Focus;
  /** What the camera turns to for a moment while the player can still walk. */
  watch?: () => Focus | null;
  /** The friends line up beside Wukong, out of the picture. */
  aside?: boolean;
  /** The friends stand far to both sides, so nothing in the middle is hidden. */
  apart?: boolean;
  /** How far down the camera looks, instead of the usual angle. */
  pitch?: number;
  enter?: () => void;
  pad?: PadPlan;
  /** Said under the answer. */
  after?: Both;
  next?: string | (() => string);
  /** Waits for Continue, though it has an enter. */
  read?: boolean;
  /** One try: a miss shows the answer and goes on (the Morning Gate). */
  once?: boolean;
  /** What a slip sets off, besides the message. */
  onMiss?: () => void;
  /** Words that have paid for a slip already: another one costs them nothing more. */
  spare?: readonly string[];
  /** Sentences to read in Chinese only, large; open: their meaning was asked for. */
  film?: () => { zh: string[]; open: boolean };
  /** The help on the writing sheet is gone, until the first miss. */
  bitten?: boolean;
  /** Extra buttons. */
  buttons?: () => { text: Both; key: string; press: () => void }[];
  onSolved?: () => void;
  /** A paper card over the scene, as HTML (our own text only). After a writing test it takes the sheet's place, cardAfter seconds later. */
  card?: () => string;
  cardAfter?: number;
  /** Where the bright bits fly from when it is solved. */
  at?: () => { x: number; z: number };
}

// ---- Save ---------------------------------------------------------------------------------------------------
const KEY = 'stolen-words';
/** Days ahead, for a trial: ?day=1, or #day-1 where a page is given no query. */
const AHEAD = Number(params.get('day') ?? /^#day-(\d{1,3})$/.exec(location.hash)?.[1]) || 0;
let slot = KEY;
/** Reads and writes the save, and knows when that fails (src/storage/keeper.ts). The warning on the screen watches it. */
export const keeper = makeKeeper(() => localStorage);
/** Signed in, the account's save was made ready before this page's game was loaded (src/boot.ts), and the guest's is left alone. */
export const save = account?.game ?? keeper.load(slot) ?? newSave();
if (params.get('lang')) save.lang = params.get('lang') === 'en' ? 'en' : 'vi';
/** Writes the save. If there is nowhere to write, play goes on and src/play/savewarn.ts says so. A trial day starts from the real save but writes elsewhere. */
export function store(): void { if (account) account.changed(save); else keeper.write(AHEAD ? `${slot}-trial` : slot, save); }
/** Is this a trial, on a save of its own, and not the player's game? */
export const onTrial = (): boolean => slot !== KEY;
/** Plays on another save, so that a trial never touches the player's own. It goes on where it was left, or begins as `first` says. */
export function openSlot(name: string, first: Save): void { const lang = save.lang; slot = `${KEY}-${name}`; Object.assign(save, keeper.load(slot) ?? first, { lang }); }
// Every tab writes the whole save, so a tab first takes over what another one wrote: at once, or when Back brings the page out of
// the browser's cache. A trial day keeps its own.
if (account) addEventListener('pageshow', e => { if (e.persisted) account!.returned(); });
else if (!AHEAD) {
  addEventListener('storage', e => { if (e.key === slot) adopt(save, keeper.changed(slot)); });
  addEventListener('pageshow', e => { if (e.persisted) adopt(save, keeper.changed(slot)); });
}

export const RULES: Rules = {
  reviewDays: CONFIG.review_days,
  get helpEvery() { return tune.help_fades_every; },
  get learnKinds() { return tune.learn_kinds; },
};
export const SKILLS: SkillRules = {
  get window() { return tune.skill_window; }, get few() { return tune.skill_few; }, get sure() { return tune.skill_sure; }, get weak() { return tune.skill_weak; }, get strong() { return tune.skill_strong; },
};
/** Notes how a test went for its skill: right alone, or missed. With help and no miss it says nothing, and a first guess never counts. */
function noteSkill(s: Step): void { if (s.kind && !s.guess && s.words?.length && (q.slips || !q.miss)) noteTry(save, KINDS[s.kind].skill, !q.slips, SKILLS); }
/** Today, or the trial day: 1 is tomorrow, so the Morning Gate can be tried without waiting. */
export const today = (): number => dayOf(new Date()) + AHEAD;

export const T = (o: string | Both): string => typeof o === 'string' ? o : o[save.lang];

// ---- Records of learning (src/learning/) -----------------------------------------------------------------------
/** A simulated day or a trial leaves none. */
const sandbox = sandboxOf({ search: location.search, hash: location.hash, protocol: location.protocol, mode: import.meta.env.MODE });
export const recorder = makeRecorder({
  newId, content: CONTENT_VERSION, now: () => Date.now(), day: at => localDay(at, account?.timeZone ?? deviceZone()),
  emit: e => {
    if (sandbox === 'day' || sandbox === 'trial' || onTrial()) return;
    // All go with the next save: an account's events beside it, a guest's sums and the recent answers among its flags.
    if (account) account.record(e); else noteSum(save, e);
    noteRecent(save, e);
  },
});

// ---- The state ----------------------------------------------------------------------------------------------
export interface Quest {
  /** Words of this step that were missed or helped with: they earn nothing here. */
  spoiled: string[];
  /** Real misses. Asking for something to be said again in a simpler way is help, not a miss. */
  slips: number;
  id: string; t: number; miss: number; done: boolean; failed: boolean; gone: string[]; msg: Both | null; spoke: boolean;
  /** Turn the camera to this angle, until the player walks or turns it. */
  look: number | null; hurt: number; pad: Pad | null; reveal: string | undefined; peek: boolean;
  /** Something the panel shows about the place the player stands at. */
  note: { text: Both; word?: string; x: number; z: number; reach: number } | null;
}
export interface Runner { x: number; z: number; r: number; walk: number; stuck: number; goal: { x: number; z: number; o?: Target } | null }

export const g = {
  scene: 'title' as 'title' | 'play' | 'figures',
  t: 0,
  /** Won words, clean answers and questions of this visit. */
  won: [] as string[], clean: 0, asked: 0,
};
const fresh = (id: string): Quest => ({ id, spoiled: [], slips: 0, t: 0, miss: 0, done: false, failed: false, gone: [], msg: null, spoke: false, look: null, hurt: 0, pad: null, reveal: undefined, peek: false, note: null });
export let q: Quest = fresh('intro');
export const me: Runner = { x: 0, z: 13.4, r: Math.PI, walk: 0, stuck: 0, goal: null };

const steps: Record<string, Step> = {}, owners: Record<string, unknown> = {};
/** Adds steps by name. All stages share one table, so a name that is taken is an error. by: a name for the owner, who may add its own
 *  steps again: a test made on the way replaces the one before it. */
export function addSteps(more: Record<string, Step>, by: unknown = {}): void {
  for (const id of Object.keys(more)) { if (id in steps && owners[id] !== by) throw new Error(`Two stages have a step called ${id}`); owners[id] = by; }
  Object.assign(steps, more);
}
export const step = (): Step => steps[q.id];
/** Every step there is now, by name (My Words reads which words each stage is about). */
export const allSteps = (): [string, Step][] => Object.entries(steps);
export const hasStep = (id: string): boolean => id in steps;

type Hook = () => void;
let repaint: Hook = () => {}, openPad: (plan: PadPlan) => Pad = () => { throw new Error('no pad'); };
const onEnter: ((id: string) => void)[] = [];
/** The panel and the pad plug themselves in here, so the rules above never import the page. */
export function plug(o: { paint?: Hook; pad?: typeof openPad; enter?: (id: string) => void }): void {
  if (o.paint) repaint = o.paint;
  if (o.pad) openPad = o.pad;
  if (o.enter) onEnter.push(o.enter);
}
export const paint = (): void => repaint();

/** Opens a sheet in the middle of a step. Its plan says what follows (done). */
export function openSheet(plan: PadPlan): void { me.goal = null; q.pad = openPad(plan); paint(); }

/** Goes to a step. */
export function to(id: string): void {
  q = fresh(id);
  recorder.open();
  me.goal = null;
  clearProps();
  const s = step();
  if (s.pad) q.pad = openPad(s.pad);
  s.enter?.();
  for (const f of onEnter) f(id);
  sfx.tap();
  paint();
}

const GOOD = [0xf2b32c, 0xfff1cf, 0xd8342b, 0x2fb58c];
const idOf = (hanzi: string): string => book.get(hanzi).id;
/** Notes that a word was seen, without testing it. */
export function seen(hanzi: string): void { meet(save, idOf(hanzi)); recorder.exposure([idOf(hanzi)], { kind: null, source: 'story' }); store(); }

/** The word chosen just now, among which: set only while choose() runs. */
let picked: Choice | undefined;
/** The question the running step asks, for its record. */
const asked = (s: Step): Asked => ({ kind: s.kind ?? null, source: s.mission ? 'mission' : /^gate\d+$/.test(q.id) ? 'gate' : 'story', mission: s.mission?.id, variant: s.mission?.variant, teach: s.teach, guess: s.guess, deaf: !!s.ears && muted, choice: picked });

function win(words: readonly string[]): void { for (const w of words) if (!g.won.includes(w)) g.won.push(w); }

/** The step is answered. reveal: the Chinese to show and say, the step's own line if left out. */
export function solved(reveal?: string): void {
  if (q.done) return;
  const s = step(), words = s.words ?? [], at = s.at?.() ?? me;
  q.done = true; q.t = 0; q.msg = null; q.reveal = reveal ?? s.line;
  recorder.solved(words.map(idOf), q.spoiled.map(idOf), asked(s));
  if (words.length && s.teach) for (const w of words) meet(save, idOf(w));
  else if (words.length) {
    g.asked++;
    if (!q.miss) g.clean++;
    for (const w of words) if (!q.spoiled.includes(w)) right(save, idOf(w), s.kind ?? null, today(), RULES);
    win(words); noteSkill(s);
  }
  s.onSolved?.();
  store();
  sfx.good(); burst(at.x, 1.4, at.z, 36, GOOD);
  if (q.reveal && !(s.hear && !s.once && !reveal)) say(q.reveal);
  paint();
}

/** The words a slip is about (src/game/order.ts), but for those that are lost already. */
const blame = (words?: string[]): string[] => blamed(step().words ?? [], words).filter(w => !q.spoiled.includes(w));

/** Words slipped on since the page was opened, so the card after a lesson can offer them again. */
export const slipped = new Set<string>();

/** A miss. The first one on a word is the one that counts; the player tries again, or sees the answer when there is one try. */
export function missed(msg: Both, id?: string, words?: string[]): void {
  if (q.done) return;
  const s = step();
  if (!s.teach) { const lost = blame(words); q.spoiled.push(...lost); for (const w of lost) slipped.add(w); if (!s.guess) for (const w of lost) if (!s.spare?.includes(w)) miss(save, idOf(w), s.kind ?? null, today(), RULES); recorder.missed(lost.filter(w => !s.spare?.includes(w)).map(idOf), asked(s)); if (lost.length) store(); }
  q.miss++; q.slips++; q.msg = msg; q.hurt = 1; me.goal = null;
  if (id) q.gone.push(id);
  sfx.bad();
  if (s.once) {
    q.done = q.failed = true; q.t = 0; q.reveal = s.line; g.asked++; noteSkill(s); store();
    if (q.reveal) say(q.reveal);
  } else if (s.hear) { q.spoke = false; q.t = -.8; }
  s.onMiss?.();
  paint();
}

/** The player asked for help: the answer still counts, but not as a first try. slip: it shows that the word was not known. */
export function helped(words?: string[], slip = false): void { if (!q.done) recorder.hint(blame(words).map(idOf), asked(step())); if (!q.miss) q.miss = 1; if (slip) { q.slips++; for (const w of blame(words)) slipped.add(w); } q.spoiled.push(...blame(words)); }

/** One round of a longer test is right, and the next begins. */
export function nextRound(msg: Both): void { q.spoke = false; q.t = -.9; q.gone = []; q.msg = msg; sfx.good(); burst(me.x, 1.6, me.z, 20, [0x35d0a0, 0xfff1cf]); paint(); }

export function choose(o: Target | null): void {
  if (!o || q.done) return;
  const s = step();
  if (o.pick) picked = choiceOf(o.pick, (s.go?.() ?? []).map(t => t.pick), `${asked(s).source}.${s.kind}`);
  try { if (o.no) missed(o.no, o.id, o.words); o.act?.(); } finally { picked = undefined; }
}

/** Does the step wait for Continue? */
export const waits = (): boolean => { const s = step(); return q.done || (!!s.next && !s.go && !s.pad && (!s.enter || !!s.read)); };
export function goOn(): void { const s = step(), n = typeof s.next === 'function' ? s.next() : s.next; if (waits() && n) to(n); }

/** Can the player walk now? */
export const busy = (): boolean => !!step().focus || !!q.pad || waits();
export const dist = (o: { x: number; z: number }): number => Math.hypot(me.x - o.x, me.z - o.z);
/** Is this a listening test with the sound off? */
export const deaf = (): boolean => !!step().ears && muted && !q.done;
/** The marked places, three at most unless the step says more. */
export const targets = (): Target[] => g.scene === 'play' && !q.done && step().go && !deaf() ? step().go!().filter(o => !o.id || !q.gone.includes(o.id)).slice(0, step().max ?? 3) : [];

/** For the checks: what a slip could name now that is no word of the step, so that it would cost all of them. */
export const stray = (): string[] => { const all = step()?.words ?? [], names = [...targets().flatMap(o => o.no && o.words || []), ...q.pad ? [q.pad.ch] : []]; return step()?.teach || !all.length ? [] : names.filter(x => !all.some(w => w.includes(x))); };

/** How much help to show for a Chinese text: that of its least known word. */
export function help(zh: string): { mean: boolean; py: boolean } {
  if (q.peek) return { mean: true, py: true };
  const words = about(zh)?.words ?? [], gone = words.length ? Math.min(...words.map(w => helpGone(save.words[book.find(w)?.id ?? ''], RULES))) : 0;
  return { mean: gone < 1, py: gone < 2 };
}
/** Shows the hidden help again. */
export function peek(): void { q.peek = true; paint(); }

/** One step of the story's clock. */
export function tickQuest(dt: number): void {
  const s = step();
  q.t += dt; q.hurt = clamp(q.hurt - dt * 1.4, 0, 1);
  if (s.hear && s.line && !q.spoke && !q.done && q.t > .45) { q.spoke = true; say(s.line); }
  if (q.note && dist(q.note) > q.note.reach + 1.6) { q.note = null; paint(); }
}
/** The name of a kind of test, for the panel. */
export const kindName = (id: KindId): Both => KINDS[id].name;
export { rng };
