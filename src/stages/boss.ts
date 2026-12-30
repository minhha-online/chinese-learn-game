// The Boss (design/land-1-spec.md, design/land-1-plan.md Session 8): the fight in the belly of the Word-Eater.
// Each round it bites away what the player needs just then, and three words bring it back. Which words, and how each is asked, is dealt by
// src/game/boss.ts; src/play/summon.ts puts one into the hall. Three slips lose a round, and nothing else.
import { say, sfx, swallow } from '../audio';
import { tune } from '../config';
import { book, lineOf } from '../content/content';
import { ALL, askable, classOf, deal, dealAgain, readDeal, unfinished, weakness, written, type Bite, type Stage } from '../game/boss';
import { clamp } from '../game/math';
import type { KindId } from '../game/kinds';
import { taught } from '../game/progress';
import type { Both } from '../game/types';
import { drawEar, tickEar, type Craft } from '../play/craft';
import { setHere, type Hero } from '../play/here';
import { feeling, gentle, shake, stand as standStill } from '../play/feel';
import { standAt } from '../play/move';
import { setTitles } from '../play/panel';
import { V, addSteps, deaf, g, helped, me, paint, plug, q, rng, save, step as running, store, targets, to, today, type Focus, type Step } from '../play/play';
import { brief, facts, summon } from '../play/summon';
import { bar } from '../world/cloud';
import { REST, clearHall, hall, putFlying, putSplash, flying, scenery, type Hall } from '../world/boss';
import { burst, cast, clearProps, setSky, showPlace } from '../world/scene';
import type { Who } from '../world/models';

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], INK = [0x3a2a7a, 0x1a1238, 0x7a6ad0];

// ---- The hall now ---------------------------------------------------------------------------------------------------------------
let goal: Hall = { ...REST }, now: Hall = { ...REST }, inside = false, waiting: { t: number; f: () => void }[] = [];
/** Does something after t seconds, unless the step is over. */
export const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };
/** What the ending adds: its clock, its pictures, and what it deals at each visit. */
let show: { tick: (dt: number) => void; draw: (t: number) => void; visit: () => void } = { tick: () => {}, draw: () => {}, visit: () => {} };
export function onShow(o: typeof show): void { show = o; }
/** Wukong as a character on its way to the bridge. */
let dive: { ch: string; right: boolean; t: number; x: number; z: number; then: () => void } | null = null;
let rings: { x: number; z: number; t: number } | null = null;
/** Wukong, spat out again: how far he has flown. */
let toss: number | null = null;

function tick(dt: number): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  for (const k of Object.keys(now) as (keyof Hall)[]) { const pace = k === 'open' || k === 'out' ? 3.4 : k === 'dark' ? 1.4 : 1.6; now[k] += clamp(goal[k] - now[k], -dt * pace, dt * pace); }
  scenery.jolt = Math.max(0, scenery.jolt - dt * 1.6); scenery.gentle = gentle();
  if (scenery.reel && (scenery.reel += dt / tune.reel_seconds) >= 1) scenery.reel = 0;
  if (scenery.out && (scenery.out.k += dt / tune.lamp_out_seconds) >= 1) scenery.out = null;
  if (scenery.shrink !== null && (scenery.shrink += dt / tune.shrink_seconds) >= 1.5) scenery.shrink = null;
  if (dive && (dive.t += dt / 1.15) >= 1) { const d = dive; if (!d.right && !rings) { rings = { x: d.x, z: d.z, t: 0 }; burst(d.x, .4, d.z, 40, INK, 7); sfx.thud(); } if (d.t >= (d.right ? 1.25 : 1.9)) { dive = null; flying.visible = false; d.then(); } }
  show.tick(dt);
  if (rings && (rings.t += dt / 1.3) >= 1) rings = null;
  if (toss !== null && (toss += dt / 1.1) >= 1) { toss = null; burst(me.x, .5, me.z, 50, INK, 6); sfx.thud(); }
  tickEar(dt);
}
function hero(): Hero | null {
  if (toss !== null) { const k = Math.max(0, toss); return { hide: toss < 0, x: me.x * k, y: 2.6 * (1 - k) + Math.sin(k * Math.PI) * 2.4, z: -6 + (me.z + 6) * k, r: k * 9, size: 1 }; }
  return dive ? { hide: true, x: me.x, y: 0, z: me.z, r: me.r, size: 1 } : null;
}
function draw(t: number): void {
  if (!inside) return;
  setSky(-.12, now.dark); show.draw(t); hall().draw(now, t); drawEar(t);
  if (dive) { const k = clamp(dive.t, 0, 1), e = k * k * (3 - 2 * k); putFlying(dive.ch, dive.x * e, 1.6 + Math.sin(k * Math.PI) * 3.2 - e * (dive.right ? 1.35 : 2.4), 1 + (dive.z - 1) * e, 1.9, dive.right ? -e * Math.PI / 2 : 0, dive.right ? 0 : e * 5); if (k >= 1 && !dive.right) flying.visible = false; }
  putSplash(rings?.x ?? 0, rings?.z ?? 0, rings ? rings.t : 1);
}
/** It loses all its air: a held breath, then down to the size of a cat. landed: when it is there. */
export function deflate(landed: () => void): void { scenery.shrink = 0; standStill(tune.beat_freeze); later(tune.shrink_seconds, landed); }
/** Every movement that was still going on is over. */
const still = (): void => { scenery.reel = 0; scenery.out = null; scenery.shrink = null; };
const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };
/** What the fight and the ending lend to their tests. */
export const craft: Craft = { later, settle: () => { clearProps(); clearHall(); }, place };
const plank = (ch: string, right: boolean, then: () => void): void => { rings = null; dive = { ch, right, t: 0, x: right ? 0 : 3.2, z: [-4.75, -6.6, -8.45][Math.min(2, Math.round(goal.planks))], then }; };

// ---- The fight as it stands, in the save ----------------------------------------------------------------------------------------------
const num = (k: string): number => Number(save.at[k]) || 0;
/** Notes something about the fight in the save. */
export const put = (k: string, v: string | number): void => { save.at[k] = String(v); };
const list = (k: string): string[] => (save.at[k] ?? '').split(' ').filter(Boolean);
/** The words the player has been asked about before. */
const met = (): string[] => ALL.filter(w => { const r = record(w); return !!r && taught(r); });
let known = new Set<string>(), dealt: Bite[][] = [], can = (_: string): readonly KindId[] => [];
const record = (w: string) => save.words[book.get(w).id];
function newDeal(): void {
  const recs = [...known], silent = save.at.boss_silent === '1';
  const k = { escaped: tune.bite_escaped, miss: tune.bite_miss, due: tune.bite_due, kind: tune.bite_kind, memory: tune.bite_memory, day: tune.bite_day, streak: tune.bite_streak };
  dealt = deal({ known: recs, can, weak: w => weakness(record(w), today(), tune.learn_kinds, k), missedIn: w => record(w).missed_in, lost: w => record(w).escaped || record(w).misses > 0, rng, silent });
  put('boss_deal', written(dealt)); put('boss_falls', 0); put('boss_fell', 0); put('boss_hit', ''); put('boss_red', ''); put('boss_kinds', ''); put('boss_lamps', tune.boss_lamps); store();
}
/** Lamps at the start of a round: two more from the second fall on. */
const lampsFor = (): number => Math.min(5, tune.boss_lamps + (num('boss_falls') > 1 ? 2 : 0));
/** The words won before this place in the fight. */
const wonBefore = (r: number, i: number): string[] => dealt.flatMap((x, a) => x.filter((_, b) => a < r || a === r && b < i)).map(b => b.w);
const HELPERS: Who[] = ['pigsy', 'tripitaka', 'sandy'];

// ---- What the Word-Eater does with a wrong word -------------------------------------------------------------------------------------------
type Gag = (vi: string, en: string) => Both;
const GAGS: Record<string, Gag> = {
  people: (v, e) => V(`Quỷ đội tóc giả, bắt chước “${v}”. Giống ra phết!`, `The Word-Eater puts on a wig and plays “${e}”. Not bad at all!`),
  numbers: (v, e) => V(`Quỷ đếm răng của nó tới “${v}”, quên mất, đếm lại từ đầu.`, `The Word-Eater counts its teeth up to “${e}”, loses count and starts again.`),
  food: (v, e) => V(`Quỷ nuốt chửng “${v}” rồi ợ một cái, cả bụng rung lên.`, `The Word-Eater gulps down “${e}” and burps. The whole belly shakes.`),
  hands: (v, e) => V(`Quỷ hăng hái làm ngay: “${v}”. Khổ nỗi nó làm gì có tay!`, `The Word-Eater sets to it at once: “${e}”. If only it had hands!`),
  days_work: (v, e) => V(`“${v}” à? Quỷ làm thật, ngay tại chỗ, và cả bụng nghiêng theo.`, `“${e}”? The Word-Eater really does it, and the whole belly tilts.`),
  qualities: (v, e) => V(`Quỷ soi mình xuống vũng mực: “${v}”? Nó gật gù, tự hào lắm.`, `The Word-Eater looks at itself in the ink: “${e}”? It nods, very proud.`),
  times: (v, e) => V(`Quỷ ngó lên tìm “${v}”. Trong bụng nó thì làm gì có mặt trời!`, `The Word-Eater looks up for “${e}”. There is no sun in its own belly!`),
  places: (v, e) => V(`Quỷ đòi tới “${v}”, và đâm sầm vào xương sườn của chính mình.`, `The Word-Eater sets off for “${e}”, and runs into its own ribs.`),
  things: (v, e) => V(`Quỷ nhai “${v}” rôm rốp, rồi nhè ra một cái đinh ốc.`, `The Word-Eater crunches “${e}” and spits out a screw.`),
  asking: (v, e) => V(`“${v}”? Quỷ nghiêng đầu ngẫm nghĩ. Nó cũng không biết.`, `“${e}”? The Word-Eater tilts its head. It does not know either.`),
  sky: (v, e) => V(`Bộp! “${v}” rơi trúng mũi Quỷ.`, `Plop! “${e}” lands on the Word-Eater’s nose.`),
  having: (v, e) => V(`“${v}”? Quỷ lục khắp các túi. Nó làm gì có túi.`, `“${e}”? The Word-Eater turns out its pockets. It has no pockets.`),
  greetings: (v, e) => V(`Quỷ giật mình: chưa ai nói “${v}” với nó bao giờ.`, `The Word-Eater starts: nobody ever said “${e}” to it before.`),
  small: (v, e) => V(`Quỷ ngậm “${v}” trong miệng, chẳng biết nhai kiểu gì.`, `The Word-Eater holds “${e}” in its mouth and has no idea how to chew it.`),
};
/** Classes whose joke was told in this round: the second time it is short. */
let told = new Set<string>();
function gag(w: string): Both {
  const m = brief(w), k = classOf(w), full = !told.has(k); told.add(k);
  const plain = V(`${w} là “${m.vi}”.`, `${w} means “${m.en}”.`), joke = full ? GAGS[k](m.vi, m.en) : V('Nhoàm!', 'Gulp!');
  return V(`${plain.vi} ${joke.vi}`, `${plain.en} ${joke.en}`);
}
/** It snaps at what the player chose. */
function snap(): void { goal.open = 1; goal.out = .35; sfx.bite(); later(.45, () => { goal.open = 0; scenery.jolt = 1; shake(.45); }); later(1.3, () => { goal.out = 0; goal.open = REST.open; }); }

// ---- The steps ---------------------------------------------------------------------------------------------------------------------------------
/** What each round takes, and why the player needs it now. */
const BITTEN: { say: Both; does: () => void }[] = [
  { say: V('Phụt! Nó cắn mất ánh sáng. Tối om, chẳng thấy đường: giờ chỉ còn đôi tai. Giành lại ba chữ để thắp lại ba ngọn đèn!', 'Snap! It has bitten off the light. You cannot see the way: only your ears are left. Win back three words to light the three lamps!'), does: () => { goal.dark = .8; goal.lit = 0; } },
  { say: V('Rắc! Nó cắn nát cây cầu trước mặt. Bên dưới toàn là mực. Mỗi chữ giành lại là một tấm ván!', 'Crack! It has bitten up the bridge in front of you, and below is nothing but ink. Each word you win back is a plank!'), does: () => { goal.planks = 0; } },
  { say: V('Ực! Lần này nó nuốt mất tiếng. Bạn nói gì cũng không ai nghe, nên phải đọc thôi. (Điện thoại của bạn không sao cả! Đúng một câu là tiếng quay về.)', 'Gulp! This time it swallowed the sound. Nobody can hear you, so you must read. (Nothing is wrong with your phone! Each right answer brings the sound back.)'), does: () => { scenery.note = true; } },
  { say: V('Nhoàm! Bát Giới, Đường Tăng, Sa Tăng biến mất trong miệng nó. Cánh cổng cuối phải bốn người mới đẩy nổi. Mỗi chữ cứu một người!', 'Gulp! Pigsy, Tripitaka and Sandy have vanished into its mouth. The last gate needs four to push it. Each word saves one of them!'), does: () => { scenery.gone = [...HELPERS]; } },
  { say: V('Rột roạt! Nó gặm mất nút giúp đỡ. Giờ chỉ còn trí nhớ của bạn. (Sai một lần, nút sẽ mọc lại.)', 'Crunch! It has gnawed off the help button. Only your memory is left. (After one slip, the button grows back.)'), does: () => {} },
  { say: V('Ợ... Bụng nó căng tròn. Nó nấc, và chữ bay ra từng cái một. Hứng lấy, trước khi nó nuốt lại!', 'Hic... Its belly is as round as a drum. It hiccups, and out fly the words. Catch them before it swallows them again!'), does: () => { goal.fat = 1; } },
];
/** How the hall stands in a round when n of its words are won. */
function stand(r: number, n: number): void {
  goal = { ...REST, fat: .3 + r * .08 }; scenery.note = false; scenery.gone = [];
  if (r === 0) Object.assign(goal, { lit: n, dark: .52 - n * .12 });
  if (r === 1) goal.planks = n;
  if (r === 2) scenery.note = n < 3;
  if (r === 3) scenery.gone = HELPERS.slice(n);
  if (r === 5) goal.fat = 1 - n * .3;
}
const title = (r?: number): void => { const n = scenery.lamps; setTitles({ place: r === undefined ? V('Trong bụng Quỷ Nuốt Chữ', 'Inside the Word-Eater') : V(`Vòng ${r + 1}/6 · Đèn: ${'●'.repeat(n)}${'○'.repeat(Math.max(0, scenery.most - n))}`, `Round ${r + 1}/6 · Lamps: ${'●'.repeat(n)}${'○'.repeat(Math.max(0, scenery.most - n))}`) }); };
/** Every step begins from a hall in order. */
function begin(id: string): void {
  waiting = []; dive = null; rings = null; toss = null; craft.settle(); fallen = false; spentOn = ''; still();
  if (!inside) { inside = true; showPlace(hall()); standAt(0, 5, Math.PI); now = { ...REST }; }
  save.at.boss = id; save.at.here = 'boss'; store();
}
let goHome: () => void = () => {};
/** What happens when the player leaves the belly. */
export function onLeaveBoss(f: () => void): void { goHome = f; }
let goOut: () => void = () => {};
/** What happens when the player goes straight on with the story, from the end of the fight. */
export function onAfterBoss(f: () => void): void { goOut = f; }
/** Out of the belly and on with the story. */
export function goOn(): void { leave(goOut); }
/** Back to the village; the fight waits where it is. */
export const goBack = (): void => leave(goHome);
function leave(go: () => void): void { inside = false; still(); scenery.small = scenery.guest = null; scenery.head = true; waiting = []; dive = null; swallow(false); clearProps(); clearHall(); scenery.lamps = 0; for (const w of HELPERS) cast[w].visible = true; bar.visible = false; save.at.here = 'square'; store(); go(); }
const rest: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: goBack }];

/** The hall without its fight: only the small Word-Eater is left. */
export function empty(id: string): void { begin(id); goal = { ...REST, dark: .18, fat: 0 }; scenery.head = false; scenery.gone = []; scenery.note = false; scenery.lamps = scenery.most = 0; }
export const setTitle = (place: Both): void => setTitles({ place });
/** The words of this fight. */
export const dealtWords = (): string[] => dealt.flat().map(b => b.w);
/** Another fight, for a player who has won already: nothing can be lost in it. */
export function fightAgain(): void { to('bo_intro'); }

/** The round is being lost: nothing can be chosen any more. */
let fallen = false, spent = -9, spentOn = '';
/** A slip puts out one lamp: never two for one slip, and on the sheet one for each character. */
function slip(r: number, w: string): void {
  const on = q.pad ? `${q.id}:${q.pad.at}` : ''; if (fallen || g.t - spent < 1 || on && on === spentOn) return;
  spent = g.t; spentOn = on; if (!q.pad) snap(); else { scenery.jolt = 1; }
  for (const k of ['boss_hit', 'boss_red']) put(k, [...new Set([...list(k), ...q.spoiled, w])].join(' '));
  scenery.lamps = Math.max(0, scenery.lamps - 1); scenery.out = { i: scenery.lamps, k: 0 }; put('boss_lamps', scenery.lamps); store(); title(r);
  if (scenery.lamps) return;
  fallen = true; me.goal = null; put('boss_falls', num('boss_falls') + 1); put('boss_fell', num('boss_fell') + 1); put('boss_round', r); q.pad = null;
  dealt[r] = dealAgain({ r, round: dealt[r], can, missed: new Set(list('boss_hit')), before: running().kind ?? null, after: dealt[r + 1]?.[0].k ?? null, silent: save.at.boss_silent === '1' });
  put('boss_deal', written(dealt)); put('boss_lamps', lampsFor()); store();
  later(1.6, () => to('bo_fall'));
}

const HEAD: Focus = { x: 0, y: 2.7, z: -5, d: 11.5, yaw: 0, pitch: .1, tall: { y: 1.4, d: 17 } };
/** Its name, when it speaks. */
export const EATER = (): Both => V('Quỷ Nuốt Chữ', 'The Word-Eater');
const TALK: Pick<Step, 'talk' | 'read' | 'watch' | 'apart' | 'name'> = { name: EATER, talk: true, read: true, watch: () => HEAD, apart: true };
/** Something is told while the big head has its say. */
const tell = (text: Both): void => { place(0, 3.6); q.look = 0; q.note = { text, x: 0, z: 3.6, reach: 99 }; };
/** The bite that opens a round. */
const biteStep = (r: number): Step => ({
  ...TALK, who: 'wukong', line: lineOf('bo_gone'), next: () => ready(r, 0), buttons: r === 2 || r === 4 ? rest : undefined,
  enter: () => {
    begin(`bo_b${r + 1}`); told = new Set(); put('boss_hit', ''); put('boss_falls', 0); scenery.most = scenery.lamps = lampsFor(); put('boss_lamps', scenery.lamps); store();
    goal = { ...REST, fat: .3 + r * .08 }; scenery.note = false; scenery.gone = []; title(r); tell(BITTEN[r].say);
    later(.5, () => { goal.open = 1; goal.out = 1; }); later(1.05, () => { goal.open = 0; sfx.bite(); scenery.jolt = 1; shake(.8); BITTEN[r].does(); burst(0, 2.4, -3.4, 50, INK, 6); }); later(1.5, () => { say(lineOf('bo_gone')); goal.out = 0; }); later(2.6, () => { goal.open = REST.open; });
  },
});

/** One test of the fight, made when it is reached. */
function ready(r: number, i: number): string {
  const b = dealt[r][i], id = `bo_${r + 1}_${i + 1}`, falls = num('boss_falls'), first = !list('boss_kinds').includes(b.k); let tip = false;
  const s = summon(b, wonBefore(r, i), {
    craft, known, gag, plank, tip: () => tip, full: () => first || q.miss > 0 || falls > 1, who: r === 3 && i > 1 ? 'tripitaka' : r === 3 && i ? 'pigsy' : 'wukong',
    next: () => i < 2 ? ready(r, i + 1) : r < 5 ? `bo_b${r + 2}` : 'bo_full',
  }, falls || record(b.w).streak < tune.help_fades_every ? 3 : 4);
  const { enter, onSolved, go, buttons } = s, step = Object.defineProperties({}, Object.getOwnPropertyDescriptors(s)) as Step;
  Object.assign(step, {
    spare: save.at.boss_done === '1' ? ALL : list('boss_hit'), bitten: r === 4, onMiss: () => slip(r, b.w), after: V(`Quỷ nhăn mặt nhè chữ ra: “${lineOf('bo_yuck')}”`, `The Word-Eater pulls a face and spits it out: “${lineOf('bo_yuck')}”`),
    enter: () => {
      begin(id); stand(r, i); if (b.k === 'T10') goal.dark = Math.max(goal.dark, .6);
      scenery.most = lampsFor(); scenery.lamps = clamp(num('boss_lamps') || scenery.most, 1, scenery.most); title(r); swallow(r === 2);
      if (first) { put('boss_kinds', [...list('boss_kinds'), b.k].join(' ')); store(); }
      enter?.(); if (falls > 2) lessWrong();
    },
    onSolved: () => { onSolved?.(); fallen = false; swallow(false); stand(r, i + 1); goal.open = 1; scenery.jolt = .6; const all = i === 2; burst(0, 2.6, -6, all ? 90 : 60, GOLD, all ? 10 : 7); if (all) { scenery.reel = .001; sfx.round(); if (!gentle()) [-1, 1].forEach((s, n) => later(.4 + n * .22, () => burst(s * 4.6, 3.6, -5, 45, GOLD, 7))); } later(all ? 1 : .6, () => { goal.open = REST.open; }); },
    go: go && (() => fallen ? [] : go()),
    buttons: () => {
      if (q.done || fallen) return [];
      if (deaf()) return [{ text: V('Chơi không cần tiếng', 'Play without sound'), key: 'G', press: silence }];
      const more = buttons?.() ?? []; if (q.pad || tip) return more;
      return [...more, { text: V('Gợi ý', 'Hint'), key: 'G', press: () => { tip = true; helped(running().words); lessWrong(); paint(); } }];
    },
  } satisfies Partial<Step>);
  addSteps({ [id]: step }, 'boss'); return id;
}
/** Takes one wrong choice away, while more than two stand there. */
function lessWrong(): void { const all = targets(), wrong = all.filter(t => t.id && (t.no || t.poor)); if (all.length > 2 && wrong.length) q.gone.push(wrong[Math.floor(rng() * wrong.length)].id!); }
/** Goes on without anything that has to be heard, from the start of this round. */
function silence(): void {
  put('boss_silent', '1'); const r = Number(q.id.split('_')[1]) - 1;
  for (let i = r; i < 6; i++) dealt[i] = dealAgain({ r: i, round: dealt[i], can, missed: new Set(), before: i ? dealt[i - 1][2].k : null, after: null, silent: true });
  put('boss_deal', written(dealt)); store(); to(ready(r, 0));
}

const STEPS: Record<string, Step> = {
  bo_intro: {
    ...TALK, who: 'wukong', line: lineOf('bo_eat'), next: 'bo_b1', buttons: rest,
    enter: () => {
      begin('bo_intro'); put('boss_silent', ''); newDeal(); goal = { ...REST, dark: .2 }; scenery.head = true; scenery.small = null; scenery.gone = []; scenery.note = false; scenery.most = scenery.lamps = tune.boss_lamps; title();
      tell(V(`Bạn đang ở trong bụng Quỷ Nuốt Chữ! Nó sẽ cắn mất đúng thứ bạn cần nhất, và chỉ có chữ mới đòi lại được. Quanh Ngộ Không có ${tune.boss_lamps} ngọn đèn: mỗi lần sai, một ngọn tắt. Tắt hết thì chơi lại vòng đó thôi.`, `You are inside the Word-Eater! It bites off just what you need most, and only words can bring it back. ${tune.boss_lamps} lamps float around Wukong: each slip puts one out. When all are out, you play that round again.`));
      later(.8, () => { goal.open = .9; say(lineOf('bo_eat')); }); later(2.4, () => { goal.open = REST.open; });
    },
  },
  bo_fall: {
    ...TALK, who: 'pigsy', line: lineOf('bo_yuck'), next: () => ready(num('boss_round'), 0), buttons: rest,
    enter: () => {
      begin('bo_fall'); stand(num('boss_round'), 0); goal.dark = Math.min(goal.dark, .3); scenery.gone = []; scenery.most = scenery.lamps = lampsFor(); title(num('boss_round'));
      tell(num('boss_falls') > 1 ? V('Lại bị nuốt! Bát Giới vớ được hai ngọn đèn nữa trong bụng nó. Vẫn ba chữ ấy, nhưng hỏi kiểu khác, và lần này có chỉ dẫn đầy đủ.', 'Swallowed again! Pigsy grabbed two more lamps in there. The same three words, asked in other ways, and this time with all the help.')
        : V('Ực! Nó nuốt bạn, nhai hai cái, nhăn mặt, rồi phun ra, đen thui mực. Bát Giới chép miệng: “Ta bảo mà, khỉ dai lắm!” Chơi lại vòng này: vẫn ba chữ ấy, nhưng hỏi kiểu khác.', 'Gulp! It swallows you, chews twice, pulls a face, and spits you out, black with ink. “Told you,” says Pigsy, “monkeys are tough!” Play this round again: the same three words, asked in other ways.'));
      toss = -1.4; goal.open = 0; goal.out = .3; later(1.4, () => { goal.open = 1; scenery.jolt = 1; shake(.6); sfx.bite(); say(lineOf('bo_yuck')); }); later(2.4, () => { goal.open = REST.open; goal.out = 0; });
    },
  },
  ...Object.fromEntries(BITTEN.map((_, r) => [`bo_b${r + 1}`, biteStep(r)])),
};
addSteps(STEPS, 'boss');
// The sound comes back whatever the player does next: only the tests of round 3 keep it.
plug({ enter: id => { if (!/^bo_3_/.test(id)) swallow(false); } });

// ---- The way in ------------------------------------------------------------------------------------------------------------------------------
/** The doors that still have to be finished before the mouth opens. Once open, it stays open. */
export function shutBy(): Stage[] { if (save.at.boss_open === '1') return []; const left = unfinished(save.at, w => { const r = record(w); return !!r && taught(r); }); if (!left.length) { save.at.boss_open = '1'; store(); } return left; }

/** Goes in through the mouth, to the step the player left. */
export function enterBoss(): void {
  known = new Set(met()); const memo = new Map<string, readonly KindId[]>(); can = w => { let l = memo.get(w); if (!l) memo.set(w, l = askable(w, known, facts)); return l; };
  if (known.size < tune.boss_words_needed) { save.at.here = 'square'; store(); goHome(); return; } // nothing to deal from
  setHere({ tick, draw, hero, probe: () => ({ ...feeling(), reel: scenery.reel, shrink: scenery.shrink, out: scenery.out?.i ?? null }) });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.boss ?? '', old = readDeal(save.at.boss_deal), m = /^bo_(\d)_(\d)$/.exec(id), won = save.at.boss_done === '1', fits = !!old && old.flat().every(b => known.has(b.w) && can(b.w).includes(b.k));
  if (old) dealt = old;
  show.visit(); scenery.small = scenery.guest = null; scenery.head = true;
  // After the fight every step stands by itself; in it, the deal must still fit the words the player has.
  const ending = /^bo_(full|guess|teach|try|film|f\d+|roll|bye|end|lobby)$/.test(id) && !!old;
  if (won && (!id || /^bo_(full|guess|teach|try|bye|end|lobby)$/.test(id))) to('bo_lobby');
  else if (ending) to(id);
  else to(!fits || !(id in STEPS || m) ? 'bo_intro' : m ? ready(Number(m[1]) - 1, Number(m[2]) - 1) : id);
}
