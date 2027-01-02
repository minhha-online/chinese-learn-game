// P3.3 (docs/word-review-plan.md): a clue of the lantern's secrets (E07), walked to in the real village. The quest's own rules
// say what is found, as its place buttons do. It writes nothing to the save, and never asks the old tree's daily question.
import { sfx } from '../audio';
import { act, type State, type World } from '../efficiency/e07a/quest';
import { chains } from '../efficiency/i03/data';
import { plugWalk, reopenQuest } from '../efficiency/i03/host';
import type { Both } from '../game/types';
import { standAt } from '../play/move';
import { V, addSteps, me, paint, q, to, type Step, type Target } from '../play/play';
import { switchedOn } from './flag';
import { PLACES, WALK_VIEW, upright, type PlaceId } from './places';

/** The quest's places that stand in the village. Its bench does not, so a clue to it keeps to the buttons. */
const REAL: Readonly<Record<string, PlaceId>> = { well: 'well', 'tea-stall': 'tea', 'old-tree': 'old-tree' };

/** The clue in hand: kept for this page only. */
let now: { chain: number; world: World; state: State; from: { x: number; z: number; r: number } } | null = null;

const clue = () => now!.world.clues.find(c => c.id === now!.state.clueId)!;

function walk(chain: number, world: World, state: State): void {
  now = { chain, world, state, from: { x: me.x, z: me.z, r: me.r } };
  to('walk_clue');
}
/** Leaves the walk. back: to where it began. */
function leave(back: boolean): void {
  if (back && now) standAt(now.from.x, now.from.z, now.from.r);
  now = null;
  to('free');
}
/** The same clue again with the place buttons, from where the player stands. */
function buttonsInstead(): void {
  const { chain, state } = now!;
  leave(false);
  reopenQuest(chain, { ...state, outcome: null });
}
function arrive(landmark: string): void {
  now!.state = act(now!.world, now!.state, 'go', landmark);
  const { outcome, step } = now!.state;
  if (outcome === 'wrong-place') { q.msg = V('Không phải chỗ này.', 'Not here.'); sfx.bite(); paint(); return; }
  sfx.good();
  // The world may have changed under the quest: it then ends where it began.
  if (step === 'found') to('walk_clue_found'); else if (step === 'ended') to('walk_clue_done'); else leave(true);
}
function next(): void {
  now!.state = act(now!.world, now!.state, 'next');
  if (REAL[clue().landmark]) to('walk_clue'); else buttonsInstead();
}

const places = (): Target[] => now!.world.landmarks.filter(l => REAL[l]).map(l => {
  const p = PLACES[REAL[l]];
  return { id: REAL[l], x: p.x, z: p.z, reach: p.reach, y: p.y, poor: l !== clue().landmark, act: () => arrive(l) };
});

const back = (): { text: Both; key: string; press: () => void } => ({ text: V('Về chỗ cũ', 'Back to where I was'), key: 'B', press: () => leave(true) });
const STEPS: Record<string, Step> = {
  walk_clue: {
    who: 'wukong',
    // Chinese only, as the window shows it: the hint is there when asked for.
    film: () => ({ zh: [clue().zh], open: false }),
    say: () => now!.state.hinted ? clue().hint : V('Đi tới nơi câu này nói đến.', 'Walk to the place this speaks of.'),
    go: places,
    buttons: () => [
      ...now!.state.hinted ? [] : [{ text: V('Gợi ý', 'Hint'), key: 'H', press: () => { now!.state = act(now!.world, now!.state, 'hint'); paint(); } }],
      { text: V('Chọn bằng nút', 'Use place buttons'), key: 'V', press: buttonsInstead },
      { text: V('Thôi, để sau', 'Not now'), key: 'N', press: () => leave(true) },
    ],
    watch: () => upright() && now && REAL[clue().landmark] !== 'old-tree' && Math.hypot(me.x - WALK_VIEW.x, me.z - WALK_VIEW.z) < 12 ? WALK_VIEW : null,
  },
  walk_clue_found: {
    who: 'wukong', say: V('Tìm thấy rồi!', 'You found it!'),
    buttons: () => [{ text: V('Đầu mối tiếp', 'Next clue'), key: 'G', press: next }, back()],
  },
  walk_clue_done: {
    who: 'wukong', read: true, next: 'free',
    say: () => { const end = chains[now?.chain ?? 0].ending; return V(`🏮 Bạn đã tìm ra bí mật! ${end.vi}`, `🏮 You found the secret! ${end.en}`); },
    buttons: () => [back()],
  },
};

if (switchedOn('clues')) {
  addSteps(STEPS, 'walk_clue');
  plugWalk({ can: landmark => !!REAL[landmark], go: walk });
}
