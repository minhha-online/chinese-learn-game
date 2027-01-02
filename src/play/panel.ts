// The words on the screen: who speaks, what they say, the buttons and the paper card.
// Painted only when something changed.
import * as THREE from 'three';
import './aside.css';
import { canHear, muted, say, setMuted, startAudio } from '../audio';
import { about, HZ } from '../content/content';
import { clamp } from '../game/math';
import type { Both } from '../game/types';
import { spelled } from '../game/words';
import type { Who } from '../world/models';
import { cam } from '../world/scene';
import { busy, choose, deaf, dist, g, goOn, help, kindName, me, peek, plug, q, save, step, store, T, targets, V, waits, type Target } from './play';
import { drawOne, inkShows } from './pad';

const $ = (id: string): HTMLElement => document.getElementById(id)!;
const NAMES: Record<Who, Both> = { wukong: V('Ngộ Không', 'Wukong'), pigsy: V('Bát Giới', 'Pigsy'), tripitaka: V('Đường Tăng', 'Tripitaka'), sandy: V('Sa Tăng', 'Sandy'), villager: V('Ông lão', 'Old villager') };
export const nameOf = (w: Who): string => T(NAMES[w]);

/** One character drawn from its strokes, so it looks the same on every device. */
export const svg = (ch: string): string => `<svg class="hz" viewBox="0 -900 1024 1024" role="img" aria-label="${ch}"><g transform="scale(1,-1)">${HZ[ch].s.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
const safe = (c: string): string => c === '<' ? '&lt;' : c === '&' ? '&amp;' : c;
/** The same for a narrow card or note, where a row may break beside any character. */
export const drawn = (s: string | Both): string => [...T(s)].map(ch => HZ[ch] ? svg(ch) : ch === '。' ? '<span lang="zh">.</span>' : ch === '！' ? '!' : ch === '，' ? ', ' : ch === '？' ? '?' : safe(ch)).join('');
/** A text with its Chinese characters drawn. A browser may break a row beside any drawing, so a Chinese word of up to four characters stays in one piece, and the marks around it stay with it. */
export const rich = (s: string | Both): string => T(s).split(/([“(]*\p{Script=Han}+[。！？，.,!?:;”…)]*)/u).map((part, i) => {
  if (i % 2 === 0) return drawn(part);
  const [, start, han, end] = /^([“(]*)(\p{Script=Han}+)(.*)$/u.exec(part)!, chars = [...han], cut = chars.length > 4 ? chars.length - 1 : 0, kept = (cut ? '' : start) + chars.slice(cut).join('') + end;
  return (cut ? drawn(start + chars.slice(0, cut).join('')) : '') + ([...kept].length > 1 ? `<span style="white-space:nowrap">${drawn(kept)}</span>` : drawn(kept));
}).join('');

/** A line on its own: no word is torn in two, and a full stop never stands alone at the start of a row. */
const whole = (zh: string, line = zh): string => {
  const words = (about(line)?.words ?? []).filter(w => w.length > 1 && w.length < 5).sort((a, b) => b.length - a.length);
  return (zh.match(new RegExp(`(?:${[...words, '[^。！？，]'].join('|')})[。！？，]|${[...words, '.'].join('|')}`, 'gu')) ?? [])
    // Two single characters between longer words, such as 住 and 在, read as one word: they stay together too.
    .reduce<string[][]>((runs, p) => { const run = runs.at(-1); if (p.length === 1 && run?.[0].length === 1) run.push(p); else runs.push([p]); return runs; }, [])
    .flatMap(run => run.length === 2 ? [run.join('')] : run)
    .map(p => p.length > 1 ? `<span style="white-space:nowrap">${rich(p)}</span>` : rich(p)).join('');
};
/** A line of the film: a part between two marks stays in one row. A part of more than eight characters is too wide for a phone, and may break between its words. */
const parted = (zh: string): string => (zh.match(/“?[^，。！？：…“]+[，。！？：…”]*/gu) ?? []).map(p => (p.match(/\p{Script=Han}/gu) ?? []).length > 8 ? whole(p, zh) : `<span style="white-space:nowrap">${rich(p)}</span>`).join('<wbr>');
type Help = { mean: boolean; py: boolean };
let filtered = (_zh: string, h: Help): Help => h;
/** Lets a learner's own choice change what help a line shows (I04). */
export function helpFilter(f: (zh: string, h: Help) => Help): void { filtered = f; }
/** A Chinese text with as much help as the player still needs. */
function shown(zh: string): { html: string; hidden: boolean } {
  const a = about(zh), h = a ? filtered(zh, help(zh)) : help(zh);
  if (!a) return { html: `<div class="line" style="text-wrap:balance">${step().clauses ? parted(spelled(zh)) : whole(spelled(zh))}</div>`, hidden: false };
  return { html: `${h.py ? `<div class="py">${a.py}</div>` : ''}<div class="line" style="text-wrap:balance">${step().clauses ? parted(spelled(zh)) : whole(spelled(zh))}</div>${h.mean ? `<div>${safe2(T(a.mean))}</div>` : ''}`, hidden: !h.py || !h.mean };
}
const safe2 = (s: string): string => [...s].map(safe).join('');

let near: Target | null = null;
/** What each key does now. */
export let keyed: Record<string, () => void> = {};
const CODES: Record<string, string> = { F: 'KeyF', H: 'KeyH', V: 'KeyV', N: 'KeyN', G: 'KeyG', R: 'KeyR', B: 'KeyB', T: 'KeyT', 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' };

export function toggleLang(): void { save.lang = save.lang === 'vi' ? 'en' : 'vi'; store(); refresh(); paintPanel(); }
export function toggleSound(): void { startAudio(); setMuted(!muted); paintPanel(); }
let refresh = (): void => {};
/** Called when the help language changes, for text painted in the world. */
export function onLang(f: () => void): void { refresh = f; }

let title = V('Quảng trường làng', 'The Village Square'), start = V('Bắt đầu', 'Start');
/** The name of the place, and what the start button says. */
export function setTitles(o: { place?: Both; start?: Both }): void { title = o.place ?? title; start = o.start ?? start; }

/** Keeps a card clear of the panel, so that it never hides Continue; what does not fit can be scrolled. */
function fit(card: HTMLElement): void {
  card.style.maxHeight = ''; if (innerHeight <= 480) return;
  const r = card.getBoundingClientRect(), low = $('panel').getBoundingClientRect().top - 8;
  if (r.bottom > low) card.style.maxHeight = `${Math.max(160, innerWidth <= 640 ? low - r.top : 2 * (low - (r.top + r.bottom) / 2))}px`;
}

const painted: (() => void)[] = [];
/** Called after every repaint, for what lives beside the panel. */
export function onPaint(f: () => void): void { painted.push(f); }

/** A row of small buttons on the panel's top edge, for what is optional: it takes no room inside the panel (aside.css). */
export const aside = Object.assign(document.createElement('div'), { className: 'aside' });
const asideButtons = document.createElement('div');
aside.append(asideButtons);
$('panel').append(aside);
const added: ((line: boolean) => { text: Both; press: () => void }[])[] = [];
type Extra = { text: Both; press: () => void; walk?: boolean };
/** More buttons in the row on the panel's edge. line: a Chinese line with its help is on the screen. walk: it leads to
 *  one of the village's optional walks; more than three of those fold into one button, so the row fits a phone. */
export function addButtons(f: (line: boolean) => Extra[]): void { added.push(f); }
/** The step on which the list of walks is unfolded: any other step folds it again. */
let unfolded = '';
const fold = (on: string): void => { unfolded = on; paintPanel(); };
function folded(all: Extra[]): Extra[] {
  const walks = all.filter(o => o.walk);
  if (walks.length <= 3) { unfolded = ''; return all; }
  if (unfolded !== q.id) return [...all.filter(o => !o.walk), { text: V('Dạo làng ▴', 'Village walks ▴'), press: () => fold(q.id) }];
  return [...walks.map(o => ({ ...o, press: () => { unfolded = ''; o.press(); } })), { text: V('Thu gọn ▾', 'Fold up ▾'), press: () => fold('') }];
}

export function paintPanel(): void {
  for (const f of painted) f();
  const inPlay = g.scene === 'play';
  document.documentElement.lang = save.lang;
  document.body.classList.toggle('writing', inPlay && !!q.pad);
  $('title').hidden = inPlay; $('panel').hidden = $('place').hidden = !inPlay;
  $('place').innerHTML = rich(title);
  $('bLang').textContent = save.lang === 'vi' ? 'VI | en' : 'vi | EN';
  $('bMute').textContent = T(muted ? V('Bật tiếng', 'Sound on') : V('Tắt tiếng', 'Mute'));
  if (!inPlay) {
    $('title').querySelector('h1')!.innerHTML = `${svg('西')}${svg('游')}<span style="display:block">${T(V('Những chữ bị đánh cắp', 'The Stolen Words'))}</span>`;
    $('bStart').textContent = T(start); $('bStart').hidden = false;
    $('how').textContent = T(V('Chạm nơi muốn đến, hoặc dùng WASD / phím mũi tên  ·  Kéo để xoay góc nhìn', 'Tap where to go, or use WASD / arrow keys  ·  Drag to turn the view'));
    return;
  }
  const s = step(), el = $('say'), big = q.done ? q.reveal : s.talk ? s.line : q.note?.word, cont = waits();
  const other = s.name?.();
  $('who').textContent = (other ? T(other) : nameOf(s.who)) + (s.kind ? `  ·  ${T(s.label ?? kindName(s.kind))}` : '');
  const parts = big ? shown(big) : null, text = typeof s.say === 'function' ? s.say() : s.say;
  el.className = parts ? 'big' : '';
  if (parts) el.innerHTML = (q.failed ? `<div class="tag">${T(V('Đáp án', 'The answer'))}</div>` : '') + parts.html + (q.done && !q.failed && s.after ? `<div class="after">${rich(s.after)}</div>` : '') + (!q.done && q.note ? `<div class="after">${rich(q.note.text)}</div>` : '');
  else el.innerHTML = rich(q.note?.text ?? text ?? '') + (deaf() ? `<div class="py">${T(V('Thử thách này phải nghe. Bật tiếng lên nhé!', 'This one is all about listening. Turn the sound on!'))}</div>` : s.hear && !s.ears && s.line && !canHear(s.line) ? `<div class="py">${about(s.line)?.py ?? ''}</div>` : '') + (q.pad && !q.done ? ` <span class="py">${q.pad.cur}/${q.pad.todo.length}</span>` : '');
  if (s.film) { const f = s.film(); el.className = 'big film'; el.innerHTML = f.zh.map(zh => { const a = about(zh); return (f.open && a ? `<div class="py">${a.py}</div>` : '') + `<div class="line">${parted(zh)}</div>` + (f.open && a ? `<div>${safe2(T(a.mean))}</div>` : ''); }).join('') + (text ? `<div class="after">${rich(text)}</div>` : ''); }
  $('msg').innerHTML = q.msg ? rich(q.msg) : '';

  const list: { text: Both; key: string; press: () => void; hot?: boolean }[] = [];
  if (cont && s.next) list.push({ text: V('Tiếp tục', 'Continue'), key: 'Enter', press: goOn, hot: true });
  if (deaf()) list.push({ text: V('Bật tiếng', 'Sound on'), key: 'M', press: toggleSound, hot: true });
  if (near && !cont) { const o = near; list.push({ text: o.button ?? V('Chọn cái này', 'Choose this'), key: 'Enter', press: () => choose(o), hot: true }); }
  const hear = s.film ? undefined : q.done ? q.reveal : s.hear || s.talk ? s.line : q.note?.word;
  if (hear) list.push({ text: V('Nghe lại', 'Hear again'), key: 'Space', press: () => say(hear) }, { text: V('Nghe chậm', 'Slowly'), key: 'F', press: () => say(hear, true) });
  if (parts?.hidden) list.push({ text: V('Xem nghĩa', 'Show help'), key: 'V', press: peek });
  if (q.pad && !q.done && !s.once && !inkShows(q.pad) && !(s.bitten && !q.miss)) list.push({ text: V('Vẽ giúp một nét', 'Draw one for me'), key: 'H', press: drawOne });
  list.push(...s.buttons?.() ?? []);
  const box = $('btns'); box.innerHTML = ''; keyed = {};
  for (const o of list) {
    const b = document.createElement('button'), m = document.createElement('small');
    b.textContent = T(o.text); if (o.hot) b.className = 'hot'; m.textContent = o.key; b.append(m); b.onclick = o.press; box.append(b);
    keyed[CODES[o.key] ?? o.key] = o.press;
  }
  asideButtons.replaceChildren(...folded(added.flatMap(f => f(!!parts && !s.film))).map(o => Object.assign(document.createElement('button'), { type: 'button', textContent: T(o.text), onclick: o.press })));
  const sheet = $('sheet');
  if (s.card && (!s.pad || q.done && q.t >= (s.cardAfter ?? 0))) { sheet.className = 'cards'; sheet.hidden = false; sheet.innerHTML = s.card(); fit(sheet); }
  else { sheet.style.maxHeight = ''; if (!q.pad) sheet.hidden = true; }
}

const looked: (() => void)[] = [];
/** Called once for every step of the game that is not stood still by a window. */
export function onLook(f: () => void): void { looked.push(f); }
/** Notices what the player stands at, and paints when it changed. */
export function lookAround(): void {
  for (const f of looked) f();
  const now = g.scene !== 'play' || busy() ? null : targets().filter(o => dist(o) < o.reach + .5).sort((a, b) => dist(a) - dist(b))[0] ?? null;
  const name = (o: Target | null): string => o ? o.follow ? `${o.id}` : `${o.id ?? ''}@${o.x},${o.z}` : '';
  const changed = name(now) !== name(near); near = now;
  if (changed) paintPanel();
}

const arrows = [...document.querySelectorAll<HTMLElement>('.arrow')];
arrows.forEach((b, i) => { b.setAttribute('aria-label', 'Go'); b.onclick = () => { const o = targets()[i]; if (o && !busy()) me.goal = { x: o.x, z: o.z, o }; b.blur(); }; });
/** An arrow at the edge of the screen for every marked place that is out of sight. It never says which one is right. */
export function pointers(w: number, h: number): void {
  const ts = g.scene !== 'play' || busy() ? [] : targets(), low = h - $('panel').offsetHeight - aside.offsetHeight - 52, v = new THREE.Vector3(), used: number[][] = [];
  arrows.forEach((b, i) => {
    const o = ts[i]; if (!o || o.quiet) { b.hidden = true; return; }
    v.set(o.x, 1, o.z).applyMatrix4(cam.matrixWorldInverse); const front = v.z < -1, vx = v.x, vz = v.z; v.applyMatrix4(cam.projectionMatrix);
    const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; b.hidden = front && x > 12 && x < w - 12 && y > 30 && y < low + 30; if (b.hidden) return;
    const left = vx < 0, ex = left ? 38 : w - 38; let ey = 100 + (low - 100) * clamp(Math.abs(Math.atan2(vx, -vz)) / Math.PI * 1.1, 0, 1);
    // Arrows on one side stack upwards, and then downwards: never under the place's name and the buttons at the top, and
    // never on the panel. With no room left, the last ones share a spot.
    const taken = (): boolean => used.some(u => u[0] === ex && Math.abs(u[1] - ey) < 58), own = ey;
    while (taken() && ey - 60 >= 100) ey -= 60;
    if (taken()) { ey = own; while (taken() && ey + 60 <= low) ey += 60; }
    used.push([ex, ey]); b.style.left = ex + 'px'; b.style.top = ey + 'px'; b.className = left ? 'arrow left' : 'arrow';
  });
}
$('bLang').onclick = toggleLang; $('bMute').onclick = toggleSound;
plug({ paint: paintPanel });
