// Handwriting: strokes drawn with a finger or a mouse and checked one by one.
//   trace  the outline stays, and a brush shows each stroke
//   fade   the character shows for a moment, then its ink disappears
//   blank  nothing shows: from memory
import { tune } from '../config';
import { HZ } from '../content/content';
import { clamp } from '../game/math';
import { fitsCurrent, resample, strokeMatches } from '../game/strokes';
import { holding } from '../game/order';
import type { Pt } from '../game/types';
import { muted, sfx, startAudio } from '../audio';
import { burst } from '../world/scene';
import { V, g, helped, me, missed, paint, plug, q, solved, step } from './play';

export type PadMode = 'trace' | 'fade' | 'blank';
/** What to write: one character after the other, each in one or more rounds. only: just these strokes, the rest is there; by character when they differ. done: called instead of solving the step, for a sheet opened on the way; the sheet then goes. */
export interface PadPlan { text: string; rounds: PadMode[]; only?: number[] | Record<string, number[]>; reveal?: string; onStroke?: (part: number) => void; splash?: () => { x: number; z: number }; done?: () => void }

export interface Pad {
  plan: PadPlan; at: number; round: number; ch: string; mode: PadMode;
  /** The strokes to write, and how many are written. */
  todo: number[]; cur: number;
  pts: Pt[] | null; miss: number; dot: boolean; demo: number; sweep: number; age: number; shapes: Path2D[];
}

const sheet = document.getElementById('sheet')!;
let pc: CanvasRenderingContext2D | null = null;

function lay(p: Pad): void {
  p.ch = [...p.plan.text][p.at]; p.mode = p.plan.rounds[p.round];
  p.todo = (Array.isArray(p.plan.only) ? p.plan.only : p.plan.only?.[p.ch]) ?? HZ[p.ch].s.map((_, i) => i);
  Object.assign(p, { cur: 0, pts: null, miss: 0, dot: false, demo: p.mode === 'trace' ? 0 : -1, sweep: 1, age: 0, shapes: HZ[p.ch].s.map(d => new Path2D(d)) });
}

function open(plan: PadPlan): Pad {
  const p = { plan, at: 0, round: 0 } as Pad;
  lay(p);
  sheet.className = 'pad'; sheet.hidden = false;
  sheet.innerHTML = '<canvas width="640" height="640"></canvas>';
  const c = sheet.firstChild as HTMLCanvasElement;
  c.setAttribute('aria-label', plan.rounds[0] === 'trace' ? plan.text : '?');
  pc = c.getContext('2d');
  const at = (e: PointerEvent): Pt => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, 900 - (e.clientY - r.top) / r.height * 1024]; };
  c.onpointerdown = e => { if (!e.isPrimary || q.done || !q.pad || inkShows(q.pad)) return; startAudio(); try { c.setPointerCapture(e.pointerId); } catch { /* a scripted pointer */ } q.pad.pts = [at(e)]; };
  c.onpointermove = e => { if (!q.pad?.pts) return; const all = e.getCoalescedEvents?.() ?? []; for (const v of all.length ? all : [e]) q.pad.pts.push(at(v)); };
  c.onpointerup = () => { if (q.pad?.pts) endStroke(q.pad); };
  c.onpointercancel = () => { if (q.pad) q.pad.pts = null; };
  return p;
}

/** Disappearing Ink: is the character still readable? */
export const inkShows = (p: Pad): boolean => p.mode === 'fade' && p.cur === 0 && !p.miss && p.age < tune.ink_stays;

function endStroke(p: Pad): void {
  const pts = p.pts!, M = p.todo.map(i => HZ[p.ch].m[i]), ease = tune.stroke_leniency;
  p.pts = null;
  if (pts.length < 2 || resample(pts, 4).len < 30) return;
  if (fitsCurrent(pts, M, p.cur, M.length, ease)) return ink();
  let m = p.mode === 'trace' || p.dot ? V('Chưa đúng nét. Nhìn chấm đỏ rồi thử lại.', 'Not quite. Start at the red dot and try again.') : V('Chưa đúng nét này. Nhớ lại xem!', 'Not this stroke. Try to remember!');
  if (strokeMatches(pts.slice().reverse(), M[p.cur], ease)) m = V('Đúng nét, nhưng ngược chiều!', 'Right stroke, wrong way!');
  else for (let i = p.cur + 1; i < M.length; i++) if (strokeMatches(pts, M[i], ease)) { m = V('Nét đó để lát nữa. Còn một nét đi trước.', 'That stroke comes later. Another one goes first.'); break; }
  p.miss++;
  if (step().once) { if (p.miss >= tune.hint_after) { missed(V('Chữ này trốn mất rồi. Đây là cách viết:', 'This word got away. Here it is:')); return; } q.msg = m; sfx.bad(); paint(); return; }
  if (p.mode === 'trace') { p.dot = true; if (p.miss >= tune.hint_after) p.demo = 0; q.msg = m; sfx.bad(); paint(); return; } // practice: no miss
  if (p.miss >= tune.hint_after) { p.dot = true; p.demo = 0; missed(m, undefined, holding(step().words ?? [], p.ch)); } else { q.msg = m; sfx.bad(); paint(); }
}

/** The current stroke is written: by the player, or for them. */
export function ink(): void {
  const p = q.pad!;
  sfx.stroke(p.cur); p.cur++; p.sweep = 0; p.miss = 0; p.dot = false; p.demo = p.mode === 'trace' ? 0 : -1; q.msg = null;
  const s = p.plan.splash?.() ?? me;
  burst(s.x, 1.2, s.z, 10, [0x7fe0ff, 0xffffff], 4);
  if (p.cur < p.todo.length) return paint();
  const parts = [...p.plan.text].length * p.plan.rounds.length;
  p.plan.onStroke?.((p.at * p.plan.rounds.length + p.round + 1) / parts);
  if (p.round < p.plan.rounds.length - 1) { p.round++; lay(p); p.sweep = 1; sfx.bite(); q.msg = V('Quỷ Nuốt Chữ liếm sạch mực rồi! Viết lại từ trí nhớ.', 'The Word-Eater licked the ink off! Write it again from memory.'); return paint(); }
  if (p.at < [...p.plan.text].length - 1) { p.at++; p.round = 0; lay(p); return paint(); }
  if (p.plan.done) { q.pad = null; p.plan.done(); return paint(); }
  solved(p.plan.reveal);
}

/** Writes one stroke for the player. */
export function drawOne(): void { if (q.pad && !q.done && !inkShows(q.pad)) { if (q.pad.mode !== 'trace') helped(holding(step().words ?? [], q.pad.ch), true); ink(); } }

/** Moves the brush and the fading ink. */
export function tickPad(dt: number): void {
  const p = q.pad; if (!p) return;
  const shown = inkShows(p);
  p.age += dt; p.sweep = Math.min(1, p.sweep + dt * 3.2);
  if (p.demo >= 0) p.demo = (p.demo + dt * .8) % 1.5;
  if (shown && !inkShows(p)) { if (!muted) sfx.bite(); paint(); }
}

/** Draws the sheet. */
export function drawPad(): void {
  const p = q.pad, c = pc; if (!p || !c || sheet.hidden) return;
  const K = 640 / 1024, mid = HZ[p.ch].m, now = p.todo[p.cur], fade = p.mode === 'fade' ? clamp((tune.ink_stays - p.age) * 2, 0, 1) * Number(p.cur === 0 && !p.miss) : 0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff4d2'; c.fillRect(0, 0, 640, 640);
  c.strokeStyle = '#d99a7a'; c.lineWidth = 2; c.setLineDash([11, 10]); c.beginPath();
  for (const [a, b, d, e] of [[320, 0, 320, 640], [0, 320, 640, 320], [0, 0, 640, 640], [640, 0, 0, 640]]) { c.moveTo(a, b); c.lineTo(d, e); }
  c.stroke(); c.setLineDash([]); c.setTransform(K, 0, 0, -K, 0, 900 * K);
  const brush = (i: number, part: number, col: string): void => {
    const r = resample(mid[i], 24).pts; c.save(); c.clip(p.shapes[i]); c.strokeStyle = col; c.lineWidth = 190; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    r.slice(0, Math.max(2, Math.floor(part * 23) + 1)).forEach((v, k) => k ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); c.restore();
  };
  p.shapes.forEach((shape, i) => {
    const n = p.todo.indexOf(i), last = n === p.cur - 1;
    if (q.failed) { c.fillStyle = n < 0 || n < p.cur ? '#3a0c16' : '#c32738'; c.fill(shape); }
    else if (n < 0) { c.fillStyle = '#8a6a4a'; c.fill(shape); }
    else if (n < p.cur && (!last || p.sweep >= 1)) { c.fillStyle = q.done ? '#1f7fc0' : '#3a0c16'; c.fill(shape); }
    else if (last) brush(i, p.sweep, '#c32738');
    else if (fade > 0) { c.fillStyle = `rgba(58,12,22,${fade})`; c.fill(shape); }
    else if (p.mode === 'trace') { c.fillStyle = i === now ? 'rgba(200,90,60,.36)' : 'rgba(150,90,70,.17)'; c.fill(shape); }
  });
  if (!q.done && !p.pts && !(fade > 0)) {
    if (p.demo >= 0) { if (p.mode !== 'trace') { c.fillStyle = 'rgba(200,90,60,.25)'; c.fill(p.shapes[now]); } brush(now, clamp(p.demo, 0, 1), 'rgba(226,96,44,.8)'); }
    if (p.demo >= 0 || p.dot) { c.fillStyle = '#d8342b'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(...mid[now][0], 25 + Math.sin(g.t * 6) * 5, 0, 7); c.fill(); c.stroke(); }
  }
  if (p.pts && p.pts.length > 1) { c.strokeStyle = '#3a0c16'; c.lineWidth = 42; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.pts.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); }
}

plug({ pad: open });
