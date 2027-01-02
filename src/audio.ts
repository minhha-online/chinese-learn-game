// Sound: plucked notes made here, and the recorded Chinese voice (tools/voice/make_voice.py).
import { audioContext } from './hook';
import { tune } from './config';
import { about } from './content/content';

/** What was said and what failed, for the checks. */
export const events: string[] = [];

const FILES = import.meta.glob<string>('../assets/audio/voice/*.mp3', { query: '?url', import: 'default', eager: true });
const fileOf = (zh: string, slow?: boolean): string | undefined => { const a = about(zh); return a ? FILES[`../assets/audio/voice/${a.voice}${slow ? '_slow' : ''}.mp3`] : undefined; };

let audio: { ac: AudioContext; out: GainNode } | null = null, device: SpeechSynthesisVoice | null = null;
export let muted = false;

/** Sound may start only after the player's first tap or key. */
export function startAudio(): void {
  if (!audio) {
    const ac = audioContext(), out = ac.createGain();
    out.gain.value = muted ? 0 : tune.volume;
    out.connect(ac.destination);
    audio = { ac, out };
  }
  // Not only 'suspended': an iPhone calls a context 'interrupted' after a call.
  if (audio.ac.state !== 'running') audio.ac.resume?.()?.catch(() => {});
}
// Leaving the game (another app, the lock button) stops what is being said and holds the sound until the game is back.
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  const hidden = document.visibilityState === 'hidden';
  if (hidden) hush();
  if (audio) (hidden ? audio.ac.suspend?.() : audio.ac.resume?.())?.catch(() => {});
});

/** Turns all sound off or on. */
export function setMuted(m: boolean): void {
  muted = m;
  if (audio) audio.out.gain.value = m ? 0 : tune.volume;
  if (m) hush();
}
addEventListener('tune', () => setMuted(muted));

let swallowed = false;
/** The Word-Eater has the voice in its teeth (Stage 8): nothing sounds, whatever the player chose. Never touches the mute button. */
export function swallow(on: boolean): void { if (on !== swallowed) events.push(on ? 'sound bitten' : 'sound back'); swallowed = on; if (on) hush(); }

/** One plucked string note. */
export function pluck(f: number, dur = .5, type: OscillatorType = 'triangle', vol = .3, wait = 0): void {
  if (!audio || muted || swallowed) return;
  const t = audio.ac.currentTime + wait;
  for (const [m, v] of [[1, vol], [2.01, vol * .3]]) {
    const o = audio.ac.createOscillator(), g = audio.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f * m * 1.015, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .05);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur / m);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur);
  }
}

const PENTA = [392, 440, 523, 587, 659, 784, 880, 1047];
/** Each line of the song: which note, and for how many beats. One note for a syllable. */
const SONG: [number, number][][] = [
  [[2, 1], [2, 1], [4, 2], [4, 1], [3, 1], [2, 2]], [[4, 1], [4, 1], [5, 2], [4, 1], [3, 1], [4, 2]],
  [[5, 1], [4, 1], [5, 2], [4, 1], [3, 1], [4, 2]], [[2, 1], [3, 1], [4, 1], [3, 1], [2, 1], [1, 1], [2, 3]],
];
export const sfx = {
  tap: () => pluck(330, .12, 'triangle', .15),
  stroke: (i: number) => pluck(PENTA[i % 8], .45),
  good: () => [2, 4, 5, 7].forEach((n, i) => pluck(PENTA[n], .7, 'triangle', .28, i * .09)),
  bad: () => { pluck(130, .25, 'square', .1); pluck(98, .35, 'triangle', .3, .08); },
  gong: () => { pluck(98, 2.2, 'sine', .5); pluck(147, 1.8, 'sine', .22); pluck(233, 1.2, 'sine', .1); },
  bite: () => { pluck(70, .5, 'sawtooth', .2); pluck(55, .7, 'sine', .5); },
  poof: () => [6, 4, 7].forEach((n, i) => pluck(PENTA[n] * 1.5, .16, 'triangle', .14, i * .04)),
  thud: () => { pluck(62, .4, 'sine', .5); pluck(88, .2, 'square', .08); },
  crow: () => [[523, .14, 0], [659, .14, .16], [784, .5, .32], [587, .4, .7]].forEach(([f, d, w]) => pluck(f, d, 'sawtooth', .1, w)),
  /** A round won: comes after the four notes of a right answer, and carries them up. */
  round: () => { pluck(196, 1.6, 'sine', .4, .4); [4, 5, 7].forEach((n, i) => pluck(PENTA[n], .5, 'triangle', .28, .4 + i * .11)); [523, 659, 784, 1047].forEach(f => pluck(f, 1.5, 'triangle', .16, .78)); },
  /** The old song of Stage 18, one of its four lines, softly under the voice. */
  song: (line: number, wait = 0) => SONG[line].forEach(([n, beat], i, all) => pluck(PENTA[n], .8, 'sine', .2, wait + all.slice(0, i).reduce((t, [, b]) => t + b, 0) * .34)),
  win: () => [0, 2, 3, 4, 5, 6, 7].forEach((n, i) => pluck(PENTA[n], .9, 'triangle', .3, i * .12)),
};

function findDevice(): void {
  const rank = (v: SpeechSynthesisVoice): number => (/CN|Hans/i.test(v.lang) ? 2 : 0) + (v.localService ? 1 : 0);
  device = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang + v.name)).sort((a, b) => rank(b) - rank(a))[0] ?? null;
}
if (window.speechSynthesis) { findDevice(); speechSynthesis.addEventListener?.('voiceschanged', findDevice); }

/** Whether this text can be heard right now: recorded, or read by the device. */
export const canHear = (zh: string): boolean => !muted && (!!fileOf(zh) || !!device);

/** Whether there is a recording, sound on or off: a listening test needs one. */
export const recorded = (zh: string): boolean => !!fileOf(zh);

const clips = new Map<string, AudioBuffer>();
let playing: { stop?: () => void } | null = null;
export function hush(): void { playing?.stop?.(); playing = null; if (window.speechSynthesis) speechSynthesis.cancel(); }

async function bytes(url: string): Promise<ArrayBuffer> {
  // The single file carries its sound inside; a page may be refused fetch() on that, so it is unpacked here.
  if (url.startsWith('data:')) return Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0)).buffer;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.arrayBuffer();
}

async function playClip(url: string, zh: string): Promise<void> {
  if (!audio) return;
  const au = audio, ask: { stop?: () => void } = playing = {};
  try {
    let buf = clips.get(url);
    if (!buf) { buf = await au.ac.decodeAudioData(await bytes(url)); clips.set(url, buf); }
    if (playing !== ask || muted) return; // a newer line replaced this one while it was loading
    const s = au.ac.createBufferSource(), g = au.ac.createGain();
    g.gain.value = 2; s.buffer = buf; s.connect(g).connect(au.out); s.start();
    ask.stop = () => s.stop();
  } catch (e) { events.push(`novoice ${zh} ${String(e)}`); }
}

/** Seconds a mouth or an ear keeps moving. */
export const talk = { t: 0 };

/** Says a Chinese text: the recording, else the device's own voice. */
export function say(zh: string, slow?: boolean): void {
  talk.t = .5 + [...zh].length * .28 * (slow ? 1.6 : 1);
  events.push('say ' + zh);
  hush();
  if (muted || swallowed) return;
  const url = fileOf(zh, slow);
  if (url) { void playClip(url, zh); return; }
  if (!device) return;
  const u = new SpeechSynthesisUtterance(zh);
  u.voice = device; u.lang = device.lang; u.rate = slow ? .55 : .85;
  speechSynthesis.speak(u);
}
