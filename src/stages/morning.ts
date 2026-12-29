// The Morning Gate: the first time the player comes back on a later day, the village gate asks after
// the words of the days before. One try each, no help, and it never blocks the way.
import { sfx } from '../audio';
import { tune } from '../config';
import { book } from '../content/content';
import { gateIsDue, planGate, wordsForGate, type Question } from '../game/gate';
import { alike, ask, kindsFor, pool } from '../play/ask';
import { standAt } from '../play/move';
import { rich, setTitles } from '../play/panel';
import { T, V, addSteps, me, q, rng, save, store, to, today, type Step } from '../play/play';
import { hangLanterns } from '../world/scene';

const HOME = { x: 0, z: 28.9 }, SPOT = { x: 0, z: 25.4, px: HOME.x, pz: HOME.z };
let questions: Question[] = [], results: boolean[] = [], after: () => void = () => {};

/** Is there a gate to walk through before today's play? */
export const gateWaits = (): boolean => gateIsDue(save, today());
/** Notes that the player was here today. */
export function markDay(): void { save.day = today(); store(); }

const leave = (): void => { markDay(); hangLanterns(save.gates.length); after(); };
const skip: Step['buttons'] = () => [{ text: V('Để sau, vào làng', 'Not now, go in'), key: 'G', press: leave }];

function card(): string {
  const right = results.filter(Boolean).length, good = right >= Math.ceil(results.length * tune.gate_good);
  const list = questions.map((x, i) => `<div class="card ${results[i] ? '' : 'miss'}"><b>${rich(book.byId.get(x.id)!.hanzi)}</b><span class="m">${T(book.byId.get(x.id)!.meaning)}</span><span class="v">${T(results[i] ? V('Còn nhớ', 'Remembered') : V('Trốn mất', 'Got away'))}</span></div>`).join('');
  return `<h2>${T(V(`Bạn nhớ ${right} trên ${results.length} chữ`, `You remembered ${right} of ${results.length} words`))}</h2><div class="grid">${list}</div><p>${T(good ? V('Giỏi lắm! Cổng làng treo thêm một chiếc đèn lồng tặng bạn.', 'Well done! The gate hangs up a new lantern for you.') : V('Cổng làng vẫn tặng bạn một chiếc đèn lồng. Những chữ trốn mất đang nấp trong làng.', 'The gate still gives you a lantern. The words that got away are hiding in the village.'))}</p>`;
}

/** Walks up to the gate. done is called when the player goes through. */
export function enterGate(done: () => void): void {
  after = done; results = [];
  const all = pool(), ids = wordsForGate(save, today(), id => book.byId.has(id) && kindsFor(id, all.length).length > 0, tune.gate_size, tune.gate_new);
  questions = planGate({ ids, can: id => kindsFor(id, all.length), pool: all, alike, easierAfter: tune.easier_after, save, rng });
  if (!questions.length) { leave(); return; }
  const steps: Record<string, Step> = {
    gate: { who: 'tripitaka', say: V(`Chào buổi sáng! Cổng làng muốn hỏi thăm ${questions.length} chữ cũ. Mỗi chữ một lần thôi, sai cũng vào được.`, `Good morning! The village gate asks after ${questions.length} of your words. One try each, and you may go in either way.`), next: 'gate0', buttons: skip },
    gateEnd: { who: 'tripitaka', say: V('Mời vào làng!', 'Come on in!'), card, enter: () => { save.gates.push({ day: today(), asked: results.length, right: results.filter(Boolean).length }); markDay(); hangLanterns(save.gates.length); sfx.win(); }, read: true, next: 'gateOut' },
    gateOut: { who: 'tripitaka', enter: () => after() },
  };
  questions.forEach((question, i) => {
    const s = ask(question, SPOT, { who: i % 2 ? 'pigsy' : 'tripitaka', once: true, buttons: skip, next: () => { results[i] = !q.failed; return i < questions.length - 1 ? `gate${i + 1}` : 'gateEnd'; } });
    steps[`gate${i}`] = { ...s, enter: () => { Object.assign(me, HOME, { r: Math.PI }); q.look = 0; s.enter?.(); } };
  });
  addSteps(steps, 'gate');
  setTitles({ place: V('Cổng làng buổi sáng', 'The Morning Gate') });
  standAt(HOME.x, HOME.z, Math.PI);
  to('gate');
}
