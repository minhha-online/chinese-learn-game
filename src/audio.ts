// Sound: plucked notes made here, and the recorded Chinese voice.
import { audioContext } from './hook';
import { tune } from './config';
import { VOICE } from './voice';

/** What was said and what failed, for the checks. */
export const events: string[] = [];

// ---- Sound, the recorded Chinese voice (voice.js), and the device's own voice for a word with no recording ------------------------------------------------
let audio: { ac: AudioContext; out: GainNode } | null = null, voice: SpeechSynthesisVoice | null = null;
export let muted = false;
/** Sound may start only after the player's first tap or key. */
export function startAudio(): void {
  if (!audio) { const ac = audioContext(); const out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination); audio = { ac, out }; }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
/** Turns all sound off or on. */
export function setMuted(m: boolean): void { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; if (m && playing && playing.stop) { playing.stop(); playing = null; } if (m && window.speechSynthesis) speechSynthesis.cancel(); }
addEventListener('tune', () => setMuted(muted));
/** One plucked string note. */
export function pluck(f: number, dur = .5, type: OscillatorType = 'triangle', vol = .3, wait = 0): void {
  if (!audio || muted) return; const t = audio.ac.currentTime + wait;
  for (const [m, v] of [[1, vol], [2.01, vol * .3]]) { const o = audio.ac.createOscillator(), g = audio.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f * m * 1.015, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .05); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur / m); o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur); }
}
const PENTA = [392, 440, 523, 587, 659, 784, 880, 1047];
export const sfx = {
  tap: () => pluck(330, .12, 'triangle', .15), stroke: (i: number) => pluck(PENTA[i % 8], .45), good: () => [2, 4, 5, 7].forEach((n, i) => pluck(PENTA[n], .7, 'triangle', .28, i * .09)),
  bad: () => { pluck(130, .25, 'square', .1); pluck(98, .35, 'triangle', .3, .08); }, gong: () => { pluck(98, 2.2, 'sine', .5); pluck(147, 1.8, 'sine', .22); pluck(233, 1.2, 'sine', .1); },
  bite: () => { pluck(70, .5, 'sawtooth', .2); pluck(55, .7, 'sine', .5); }, win: () => [0, 2, 3, 4, 5, 6, 7].forEach((n, i) => pluck(PENTA[n], .9, 'triangle', .3, i * .12)),
};
function findVoice(): void {
  if (!window.speechSynthesis) return; const v = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang + v.name));
  const rank = (v: SpeechSynthesisVoice) => (/CN|Hans/i.test(v.lang) ? 2 : 0) + (v.localService ? 1 : 0); voice = v.sort((a, b) => rank(b) - rank(a))[0] || null;
}
if (window.speechSynthesis) { findVoice(); speechSynthesis.addEventListener?.('voiceschanged', findVoice); }
/** Whether this line can be heard right now. */
export const canHear = (hz: string): boolean => !muted && (hz in VOICE || !!voice);
const clips: Record<string, AudioBuffer> = {}; let playing: { stop?: () => void } | null = null; // decoded recordings, and the one now sounding
function playClip(hz: string, slow?: boolean): void {
  if (!audio) return; const au = audio, key = hz + (slow ? '/slow' : ''), ask: { stop?: () => void } = playing = {}, start = (buf: AudioBuffer): void => { // a newer line replaces an older one still decoding
    if (playing !== ask || muted) return; const s = au.ac.createBufferSource(), g = au.ac.createGain(); g.gain.value = 1.8; s.buffer = buf; s.connect(g).connect(au.out); s.start(); ask.stop = () => s.stop(); };
  if (clips[key]) return start(clips[key]);
  const raw = Uint8Array.from(atob(VOICE[hz][slow ? 1 : 0]), c => c.charCodeAt(0)).buffer;
  au.ac.decodeAudioData(raw, buf => { clips[key] = buf; start(buf); }, () => events.push('novoice ' + hz));
}
export const talk = { t: 0 }; // seconds a mouth or an ear keeps moving
/** Says a line of Chinese: the recording, else the device's own voice. */
export function say(hz: string, slow?: boolean): void {
  talk.t = .5 + [...hz].length * .28 * (slow ? 1.6 : 1); events.push('say ' + hz); if (playing && playing.stop) playing.stop(); playing = null; if (!canHear(hz)) return;
  if (hz in VOICE) return playClip(hz, slow);
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(hz); u.voice = voice; u.lang = voice!.lang; u.rate = slow ? .55 : .85; speechSynthesis.speak(u);
}
