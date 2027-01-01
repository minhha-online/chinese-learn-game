// I04 (docs/efficiency/i04/handoff.md): how much help a line of talk shows (E06), and quicker returns and waits (E10), put
// into the game. Each has its own switch. A player starts with both at the game's own behaviour, and the choice lasts only
// as long as the page is open.
import { talk } from '../../audio';
import { tune } from '../../config';
import { findPath } from '../../game/path';
import { CARD_AFTER } from '../../play/craft';
import { addButtons, helpFilter, onLook } from '../../play/panel';
import { dist, g, helped, me, paint, q, step, targets, V, type Target } from '../../play/play';
import { solids } from '../../world/scene';
import { help, type Mode } from '../e06a/help';
import { pace } from '../e10a/pace';
import { cardTime } from './card';
import { switchedOn } from './flag';
import { lineType } from './line';

// ---- Help ---------------------------------------------------------------------------------------------------
let mode: Mode = 'auto';
const MODES: Record<Mode, { vi: string; en: string }> = { auto: V('Trợ giúp như cũ', 'Usual help'), pinyin: V('Chữ Hán và pinyin', 'Chinese and pinyin'), chinese: V('Chỉ chữ Hán', 'Chinese only') };
const NEXT: Record<Mode, Mode[]> = { auto: ['chinese'], chinese: ['pinyin', 'auto'], pinyin: ['chinese', 'auto'] };
const now = () => lineType({ done: q.done, teach: step().teach, kind: step().kind, words: step().words, note: !step().talk && !!q.note?.word, talk: step().talk });
const assisted = new WeakSet<object>();

if (switchedOn('help')) {
  helpFilter((_zh, h) => {
    const out = help({ mode, baseHelp: { pinyin: h.py, meaning: h.mean }, lineType: now(), testRestrictions: {}, revealed: q.peek, locale: 'vi' });
    return { py: out.showPinyin, mean: out.showMeaning };
  });
  addButtons(line => {
    // Where the game keeps its own help anyway, only the way back is offered.
    if (!line || (mode === 'auto' && now() === 'teach')) return [];
    const to = (m: Mode) => ({ text: MODES[m], press: () => { mode = m; q.peek = false; paint(); } });
    // One small button as the game starts, so that it hides as little of the scene as may be; the way back beside it afterwards.
    return now() === 'teach' ? [to('auto')] : NEXT[mode].map(to);
  });
  // Help asked for against one's own choice is still help: that answer does not count as unaided.
  onLook(() => {
    if (mode === 'auto' || !q.peek || q.done || !step().kind || assisted.has(q)) return;
    assisted.add(q); helped();
  });
}

// ---- Speed --------------------------------------------------------------------------------------------------
let fast = false, cards = 0, waited: object | null = null;
const visited = new Set<string>();
const name = (o: Target): string => `${o.id ?? ''}@${o.x},${o.z}`;

if (switchedOn('speed')) {
  addButtons(() => q.id === 'free' ? [{ text: fast ? V('Đi nhanh: đang bật', 'Quick travel: on') : V('Đi nhanh: đang tắt', 'Quick travel: off'), press: () => { fast = !fast; paint(); } }] : []);
  onLook(() => {
    if (g.scene !== 'play') return;
    const mode = fast ? 'fast' : 'normal', goal = me.goal?.o;

    // The moment between a written word and its card: the first one is left as it is.
    if (q.done && q.pad) {
      if (waited !== q) { waited = q; cards++; }
      q.t = cardTime({ mode, seen: cards > 1, voice: talk.t > 0, t: q.t, wait: CARD_AFTER });
    }

    // At rest in the village, a walk back to a place already walked to this visit.
    if (q.id !== 'free') return;
    // The place walked to counts as well: near the old tree the list of marks leaves some places out.
    for (const o of goal ? [...targets(), goal] : targets()) if (dist(o) < o.reach + .6) visited.add(name(o));
    if (!goal || goal.follow || dist(goal) < goal.reach + 1) return;
    const out = pace({ mode, actionType: 'return', alreadySeen: visited.has(name(goal)), required: false, audioActive: talk.t > 0, pendingInput: false, safeDestination: visited.has(name(goal)) ? name(goal) : null, baseMs: dist(goal) / tune.walk_speed * 1000 });
    if (out.action !== 'travel') return;
    const way = findPath(me, goal, solids, .45, goal.reach * .9), end = way.at(-1), from = way.at(-2) ?? me;
    if (!end) return;
    // The path may end on the place itself: stop a step short of it, on the side it is walked up to from.
    const short = goal.reach * .8, d = Math.hypot(from.x - goal.x, from.z - goal.z) || 1;
    const at = Math.hypot(end.x - goal.x, end.z - goal.z) >= short ? end : { x: goal.x + (from.x - goal.x) / d * short, z: goal.z + (from.z - goal.z) / d * short };
    me.x = at.x; me.z = at.z;
  });
}
