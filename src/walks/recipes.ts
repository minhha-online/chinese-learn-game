// P10.2 and P10.3 (docs/word-review-plan.md): cooking at a village stove and growing things in a small plot. Both are an
// order heard or read, some steps done in turn, and a hand-over that says what was not right, so that it can be done again.
// Optional, no clock, nothing graded or saved. On for everyone since 2027-01-02 (?cook=off hides it).
import { say, sfx } from '../audio';
import type { Both } from '../game/types';
import { standAt } from '../play/move';
import { addButtons, onLook } from '../play/panel';
import { V, addSteps, me, paint, q, save, to, type Step, type Target } from '../play/play';
import { G, M, bake, ball, box, cone, hanziGeo, mat, ring, tube, C } from '../world/models';
import { burst, solids, village } from '../world/scene';
import { switchedOn } from './flag';
import { addOffer } from './offers';
import { upright } from './places';

export interface Choice { id: string; text: Both; key: string; /** May it be done now, after these steps? */ ready?: (done: readonly string[]) => boolean }
export interface Task { zh: string; /** The steps, in the order that is right. */ steps: readonly string[]; thanks: Both }
export interface Craft {
  id: 'cook' | 'farm'; x: number; z: number; name: Both; who: Both; intro: Both; hand: Both; again: Both;
  choices: readonly Choice[]; tasks: readonly Task[];
  /** Builds the thing and gives back what shows the steps done so far. */
  draw: (x: number, z: number) => (done: readonly string[]) => void;
}

const MOST = 6;
const text = (zh: string): Both => V(zh, zh);

/** A stove with a pot; what is put in lies on top of each other. */
function stove(x: number, z: number): (done: readonly string[]) => void {
  const still = G(village, x, 0, z);
  M(still, box(1.3, .7, 1.1), C.stone, 0, .35, 0); M(still, box(.5, .3, .05), 0xff7a1a, 0, .25, .56);
  M(still, tube(.52, .42, .4, 18), C.dark, 0, .9, 0); M(still, ring(.53, .05, 24), C.ink, 0, 1.1, 0, Math.PI / 2);
  M(still, box(.6, .5, .06), C.cream, -1.05, .75, 0); M(still, hanziGeo('饭'), C.verm, -1.05, .75, .05, 0, 0, 0, .38); M(still, tube(.05, .05, .6, 8), C.wood, -1.05, .3, 0);
  bake(still);
  const COLORS: Record<string, number> = { 米饭: 0xfffaf0, 面条儿: 0xf2cf5b, 鸡蛋: 0xffb43a, 菜: 0x3f9d4a };
  const spots = [[-.2, -.14], [.2, -.1], [0, .2], [-.22, .18], [.22, .18], [0, -.24]];
  const layers = Object.entries(COLORS).map(([id, color]) => [id, spots.map(([dx, dz], i) => M(G(village, x, 0, z), ball(.17, 12), color, dx, 1.12 + i * .03, dz, 0, 0, 0, [1, .6, 1]))] as const);
  return done => { for (const [id, balls] of layers) balls.forEach((b, i) => { b.visible = done[i] === id; }); };
}

/** A square of earth: a shoot once sown, fruit or flowers once watered, and a basket for what is picked. */
function plot(x: number, z: number): (done: readonly string[]) => void {
  const still = G(village, x, 0, z);
  M(still, box(2, .14, 1.4), 0x6b4a2c, 0, .07, 0); for (const s of [-1, 1]) { M(still, box(2.2, .2, .12), C.wood, 0, .1, s * .76); M(still, box(.12, .2, 1.4), C.wood, s * 1.06, .1, 0); }
  M(still, tube(.42, .32, .35, 14), 0xc9a868, 1.6, .18, .3);
  bake(still);
  const at = [-.6, 0, .6];
  const shoots = at.map(dx => M(G(village, x, 0, z), cone(.1, .3, 6), 0x55a877, dx, .29, 0));
  const melons = at.map(dx => { const g = G(village, x + dx, 0, z); M(g, ball(.26, 16), 0x2f7d3a, 0, .36, 0, 0, 0, 0, [1.1, .9, 1]); M(g, ring(.26, .025, 20), 0x1f5a2a, 0, .36, 0); return g; });
  const flowers = at.map(dx => { const g = G(village, x + dx, 0, z); M(g, tube(.03, .03, .4, 6), 0x3f7d3a, 0, .34, 0); const head = M(g, ball(.17, 10), mat(0xd9432f), 0, .62, 0, 0, 0, 0, [1.2, .7, 1.2]); M(g, ball(.07, 8), C.gold, 0, .74, 0); return { g, head }; });
  const picked = [0, 1, 2].map(i => M(G(village, x + 1.6, 0, z + .3), ball(.17, 12), 0x2f7d3a, [-.15, .15, 0][i], .45 + (i === 2 ? .18 : 0), 0));
  return done => {
    const seed = done[0] ?? '', watered = done[1] === '水', n = done.filter(s => s === '摘').length;
    shoots.forEach(s => { s.visible = !!seed && !watered; });
    melons.forEach((m, i) => { m.visible = watered && seed === '西瓜' && i >= n; });
    flowers.forEach(f => { f.g.visible = watered && seed !== '西瓜'; f.head.material = mat(seed === '黄花' ? 0xf2c32c : 0xd9432f); });
    picked.forEach((p, i) => { p.visible = i < n && seed === '西瓜'; });
  };
}

const cook = (zh: string, a: string, b: string): Task => ({ zh, steps: [a, b], thanks: V('Đúng món, đúng thứ tự. Thơm quá!', 'The right things in the right order. It smells lovely!') });
const melons = (zh: string, n: number): Task => ({ zh, steps: ['西瓜', '水', ...Array<string>(n).fill('摘')], thanks: V('Dưa ngọt quá. Cảm ơn!', 'Such sweet melons. Thank you!') });
const flower = (zh: string, id: string): Task => ({ zh, steps: [id, '水'], thanks: V('Hoa nở đẹp quá. Cảm ơn!', 'What lovely flowers. Thank you!') });
const sown = (done: readonly string[]): boolean => done.length > 0;

export const CRAFTS: readonly Craft[] = [
  { id: 'cook', x: -6.4, z: .6, name: V('Bếp', 'The stove'), who: V('Người ăn', 'A diner'), draw: stove,
    intro: V('Bạn nấu ăn. Cho vào nồi đúng món, đúng thứ tự.', 'You are the cook. Put the right things in the pot, in the right order.'), hand: V('Bưng ra', 'Serve it'), again: V('Bớt món vừa cho', 'Take the last one out'),
    choices: [{ id: '米饭', text: text('米饭'), key: '1' }, { id: '面条儿', text: text('面条儿'), key: '2' }, { id: '鸡蛋', text: text('鸡蛋'), key: '3' }, { id: '菜', text: text('菜'), key: '4' }],
    tasks: [cook('先放米饭，然后放鸡蛋。', '米饭', '鸡蛋'), cook('先放面条儿，然后放菜。', '面条儿', '菜'), cook('先放菜，然后放鸡蛋。', '菜', '鸡蛋')] },
  { id: 'farm', x: 6.4, z: -1.6, name: V('Mảnh vườn', 'The garden plot'), who: V('Người hàng xóm', 'A neighbour'), draw: plot,
    intro: V('Gieo hạt, tưới 水, rồi hái đủ số người ta cần.', 'Sow, give it 水, then pick as many as are asked for.'), hand: V('Đưa cho khách', 'Hand it over'), again: V('Lùi một bước', 'One step back'),
    choices: [
      { id: '西瓜', text: V('种 西瓜', '种 西瓜'), key: '1', ready: d => !sown(d) }, { id: '红花', text: V('种 红色的花', '种 红色的花'), key: '2', ready: d => !sown(d) }, { id: '黄花', text: V('种 黄色的花', '种 黄色的花'), key: '3', ready: d => !sown(d) },
      { id: '水', text: text('水'), key: '4', ready: d => sown(d) && !d.includes('水') }, { id: '摘', text: V('Hái một quả', 'Pick one'), key: 'F', ready: d => d[0] === '西瓜' && d.includes('水') && d.filter(s => s === '摘').length < 3 },
    ],
    tasks: [melons('请种西瓜，我要两个。', 2), flower('请种黄色的花。', '黄花'), melons('请种西瓜，我要三个。', 3), flower('请种红色的花。', '红花')] },
];

/** For this visit only: each craft's turn, what was done and whether it was handed over. */
const now = { cook: { turn: 0, done: [] as string[], served: false }, farm: { turn: 0, done: [] as string[], served: false } };
let from = { x: 0, z: 13.4, r: Math.PI };
const atRest = (): boolean => save.at.square === 'free';
const task = (c: Craft): Task => c.tasks[now[c.id].turn % c.tasks.length];
const stand = (c: Craft): { x: number; z: number } => ({ x: c.x, z: c.z - 1.9 });

/** What is not right yet, in a few words. */
export function wrong(done: readonly string[], steps: readonly string[]): Both | null {
  if (done.join() === steps.join()) return null;
  if (!done.length) return V('Chưa làm gì cả. Nghe lại yêu cầu nhé.', 'Nothing done yet. Listen again.');
  if (done.length < steps.length && steps.join().startsWith(done.join())) return V('Còn thiếu. Làm tiếp nhé.', 'Not all of it yet. Carry on.');
  if ([...done].sort().join() === [...steps].sort().join()) return V('Đủ rồi nhưng sai thứ tự.', 'All there, but in the wrong order.');
  if (done.length > steps.length && done.join().startsWith(steps.join())) return V('Thừa rồi. Bớt đi nhé.', 'Too much. Take some back.');
  return V('Chưa đúng món. Nghe lại rồi sửa nhé.', 'Not what was asked for. Listen again and put it right.');
}

function enter(c: Craft): void {
  if (!atRest()) return;
  from = { x: me.x, z: me.z, r: me.r };
  Object.assign(now[c.id], { done: [], served: false });
  standAt(stand(c).x, stand(c).z, 0);
  to(`walk_${c.id}`);
  say(task(c).zh);
}
function leave(): void { standAt(from.x, from.z, from.r); to('free'); }
function act(c: Craft, o: Choice): void {
  const s = now[c.id];
  if (s.served || s.done.length >= MOST || o.ready?.(s.done) === false) return;
  s.done.push(o.id); q.msg = null; sfx.good(); paint();
  if (o.id !== '摘') say(o.id === '红花' || o.id === '黄花' ? '花' : o.id);
}
function back(c: Craft): void { const s = now[c.id]; if (s.served) return; s.done.pop(); q.msg = null; paint(); }
function hand(c: Craft): void {
  const s = now[c.id], t = task(c);
  if (s.served) return;
  const why = wrong(s.done, t.steps);
  if (why) { q.msg = why; sfx.bite(); say(t.zh); paint(); return; }
  s.served = true; sfx.good(); burst(c.x, 1.6, c.z, 26, [0xf2b32c, 0xffffff, 0xff8a3a]); q.msg = t.thanks; say('谢谢'); paint();
}
function next(c: Craft): void { const s = now[c.id]; s.turn++; s.done = []; s.served = false; q.msg = null; paint(); say(task(c).zh); }

const step = (c: Craft): Step => ({
  who: 'wukong', name: () => c.who, apart: true,
  film: () => ({ zh: [task(c).zh], open: false }),
  say: () => c.intro,
  focus: () => ({ x: c.x + (c.id === 'farm' ? .4 : 0), y: .8, z: c.z, d: upright() ? 8.5 : 6, yaw: 0, pitch: .72, up: upright() ? .16 : .1 }),
  buttons: () => {
    const s = now[c.id];
    return [
      ...s.served ? [{ text: V('Yêu cầu tiếp theo', 'Next order'), key: 'G', press: () => next(c) }] : [
        ...c.choices.filter(o => o.ready?.(s.done) !== false).map(o => ({ text: o.text, key: o.key, press: () => act(c, o) })),
        ...s.done.length ? [{ text: c.again, key: 'R', press: () => back(c) }] : [],
        { text: c.hand, key: 'V', press: () => hand(c) },
      ],
      { text: V('Nghe lại', 'Hear again'), key: 'H', press: () => say(task(c).zh) },
      { text: V('Thôi', 'Stop'), key: 'B', press: leave },
    ];
  },
});

for (const c of CRAFTS) {
  if (!switchedOn(c.id)) continue;
  const show = c.draw(c.x, c.z);
  solids.push([c.x, c.z, 1]);
  addSteps({ [`walk_${c.id}`]: step(c) }, `walk_${c.id}`);
  addOffer({
    looks: (): Target[] => atRest() ? [{ id: c.id, ...stand(c), reach: 1.1, y: 2.4, plain: true, quiet: true, button: c.name, act: () => enter(c) }] : [],
  });
  addButtons(() => q.id === 'free' && atRest() ? [{ text: c.name, press: () => enter(c), walk: true }] : []);
  onLook(() => show(q.id === `walk_${c.id}` ? now[c.id].done : []));
}
