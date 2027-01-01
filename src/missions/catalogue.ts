// The optional activities and the story's adaptive one (docs/accounts-and-personal-paths.md, L2). Data and rules only:
// what each one needs, what it trains and when it may be offered. What it does on screen is in village.ts.
// Stable ids: a saved route points at them. Never reuse one; a retired id gets an entry in ALIASES.
import type { Skill } from '../game/kinds';
import type { Both } from '../game/types';
import type { Goal } from '../storage/types';

export const CATALOGUE_VERSION = '2';

/** The two activities that play in the window itself, not in the village (src/upgrades/integration/x02/). */
export type ActivityId = 'village.market.buysell' | 'village.listen.recall';
export type MissionId = 'village.water.listen' | 'village.water.write' | 'village.signs.read' | 'picnic.adaptive' | ActivityId;
export const isActivity = (id: string): id is ActivityId => id === 'village.market.buysell' || id === 'village.listen.recall';
/** story: the next step of the story itself. practice: an optional replay. challenge: a harder optional one. */
export type Tag = 'story' | 'practice' | 'challenge';
/** An id that was retired, and the one that stands in for it. */
export const ALIASES: Record<string, MissionId> = {};
/** false: the two activities of X02 are not offered. */
export const ACTIVITIES = true;

export interface Player {
  /** Words the player has met, in characters. */
  met: ReadonlySet<string>;
  story: { tutorial: boolean; picnic: 'closed' | 'open' | 'done' };
  can: { audio: boolean; writing: boolean };
  /** 买 and 卖 are being taken for each other (the mistake finder). */
  mixedUp?: boolean;
}

export interface Mission {
  id: MissionId;
  title: Both;
  tag: Tag;
  /** The goals it serves. */
  topics: readonly Goal[];
  /** The words it may ask about. */
  words: readonly string[];
  skills: readonly Skill[];
  /** How long it takes a player who is in no hurry. An estimate to be checked in the pilot. */
  minutes: number;
  variants: readonly string[];
  /** Recordings it plays: line keys of data/stages/*_lines.json, or words. */
  voices: readonly string[];
  /** Characters written, which need stroke data. */
  strokes: readonly string[];
  /** Missions that are done before this one is offered. */
  after: readonly MissionId[];
  /** The safe place it returns to. */
  back: 'village' | 'story';
  /** Offered instead when this one cannot be. null: Continue. */
  fallback: MissionId | null;
  eligible(p: Player): boolean;
}

const met = (p: Player, ...words: string[]): boolean => words.every(w => p.met.has(w));
const village = (p: Player, ...words: string[]): boolean => p.story.tutorial && met(p, ...words);

export const CATALOGUE: readonly Mission[] = [
  {
    id: 'village.water.listen', title: { vi: 'Nghe rồi chọn đúng món', en: 'Listen and fetch the right thing' }, tag: 'practice', topics: ['everyday', 'travel'],
    words: ['水', '茶'], skills: ['listen'], minutes: 2, variants: ['base'], voices: ['want_water', 'please_tea', '水', '茶'], strokes: [], after: [], back: 'village', fallback: 'village.signs.read',
    eligible: p => village(p, '水') && p.can.audio,
  },
  {
    id: 'village.water.write', title: { vi: 'Viết chữ “nước” vào giếng', en: 'Write “water” into the well' }, tag: 'practice', topics: ['writing', 'exam'],
    words: ['水'], skills: ['write'], minutes: 3, variants: ['trace', 'blank'], voices: ['水'], strokes: ['水'], after: [], back: 'village', fallback: 'village.signs.read',
    eligible: p => village(p, '水') && p.can.writing,
  },
  {
    id: 'village.signs.read', title: { vi: 'Đọc biển hiệu trong làng', en: 'Read the village signs' }, tag: 'practice', topics: ['travel', 'exam'],
    words: ['水', '茶', '包子'], skills: ['read'], minutes: 2, variants: ['base'], voices: ['水', '茶', '包子'], strokes: [], after: [], back: 'village', fallback: null,
    eligible: p => village(p, '水', '茶', '包子'),
  },
  {
    // Buy apples, then sell them. Only for a player who mixes the two words up.
    id: 'village.market.buysell', title: { vi: 'Mua hay bán?', en: 'Buy or sell?' }, tag: 'practice', topics: ['everyday', 'travel'],
    words: ['买', '卖'], skills: ['read'], minutes: 2, variants: ['base'], voices: [], strokes: [], after: [], back: 'village', fallback: 'village.signs.read',
    eligible: p => ACTIVITIES && p.story.tutorial && !!p.mixedUp,
  },
  {
    // Hear a sentence and type what it means: recall, where the water errand of the village is a choice. So it is suggested
    // after that one; the list shows it at any time.
    id: 'village.listen.recall', title: { vi: 'Nghe rồi nói nghĩa', en: 'Listen and say what it means' }, tag: 'practice', topics: ['everyday', 'exam'],
    words: ['水', '咖啡'], skills: ['listen'], minutes: 2, variants: ['base'], voices: [], strokes: [], after: ['village.water.listen'], back: 'village', fallback: 'village.signs.read',
    eligible: p => ACTIVITIES && village(p, '水') && p.can.audio,
  },
  {
    // The story's own next step: src/game/skill.ts fits its speech, reading help and writing. Never offered before the story gets there.
    id: 'picnic.adaptive', title: { vi: 'Đi tiếp ở buổi dã ngoại', en: 'Go on at the picnic' }, tag: 'story', topics: ['everyday'],
    words: [], skills: ['listen', 'read', 'write'], minutes: 10, variants: ['adaptive'], voices: [], strokes: [], after: [], back: 'story', fallback: null,
    eligible: p => p.story.picnic === 'open',
  },
];

export const missionOf = (id: string): Mission | undefined => CATALOGUE.find(m => m.id === (ALIASES[id] ?? id));

/** What the files of the game hold, for the check of the catalogue. */
export interface Known { word(w: string): boolean; voice(name: string): boolean; strokes(char: string): boolean }

/** Everything that is wrong with the catalogue; nothing when it is sound. Run by the unit tests, so before every release. */
export function problems(list: readonly Mission[], known: Known): string[] {
  const out: string[] = [], ids = new Set<string>(list.map(m => m.id));
  if (ids.size !== list.length) out.push('two missions share an id');
  for (const m of list) {
    const bad = (what: string): void => { out.push(`${m.id}: ${what}`); };
    if (!m.title.vi.trim() || !m.title.en.trim()) bad('a title is missing');
    if (!(m.minutes > 0)) bad('no length in minutes');
    if (!m.variants.length || !m.skills.length) bad('no variant or no skill');
    for (const w of m.words) if (!known.word(w)) bad(`no word ${w}`);
    for (const v of m.voices) if (!known.voice(v)) bad(`no recording of ${v}`);
    for (const c of m.strokes) if (!known.strokes(c)) bad(`no stroke data for ${c}`);
    for (const a of m.after) if (!ids.has(a)) bad(`unknown prerequisite ${a}`);
    if (m.fallback && !ids.has(m.fallback)) bad(`unknown fallback ${m.fallback}`);
    if (m.tag !== 'story' && m.back !== 'village') bad('an optional mission must return to the village');
    // Neither prerequisites nor fallbacks may go round in a circle.
    for (const next of [(x: Mission) => x.after, (x: Mission) => x.fallback ? [x.fallback] : []]) {
      const seen = new Set<string>(), walk = (x: Mission): boolean => next(x).some(id => { if (id === m.id) return true; if (seen.has(id)) return false; seen.add(id); const y = list.find(z => z.id === id); return !!y && walk(y); });
      if (walk(m)) bad('its prerequisites or fallbacks go round in a circle');
    }
  }
  for (const [old, now] of Object.entries(ALIASES)) { if (ids.has(old)) out.push(`${old} is retired and still listed`); if (!ids.has(now)) out.push(`${old} points at unknown ${now}`); }
  return out;
}

/** The optional short check: validated words of the village, two prompts for each skill. It gives a first idea only. */
export const CHECK: readonly { skill: Skill; word: '水' | '茶' | '包子' }[] = [
  { skill: 'read', word: '水' }, { skill: 'listen', word: '茶' }, { skill: 'write', word: '水' },
  { skill: 'read', word: '包子' }, { skill: 'listen', word: '水' }, { skill: 'write', word: '茶' },
];
