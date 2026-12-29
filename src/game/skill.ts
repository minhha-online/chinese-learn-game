// How much support a player needs, by skill (design/stage-9-plan.md). It never changes the story, the goal or the ending.
import type { Skill } from './kinds';
import type { Save } from './progress';

/** more: the player often misses here. unknown: too little to go by, so the usual version. less: strong here. */
export type Support = 'more' | 'unknown' | 'usual' | 'less';
/** The numbers, from data/config.json. few: under this many tries nothing is known. weak, strong: shares of right answers. sure: the tries that "strong" needs. */
export interface SkillRules { window: number; few: number; sure: number; weak: number; strong: number }

/** Keeps the result of one try: '1' right at the first try and alone, '0' missed. Only the newest ones count, so nobody is stuck with an old label. */
export function noteTry(save: Save, skill: Skill, ok: boolean, rules: SkillRules): void { save.skills[skill] = (save.skills[skill] + (ok ? '1' : '0')).slice(-rules.window); }

/** What the newest tries of one skill say. The other skills never come into it. */
export function supportFor(tries: string, rules: SkillRules): Support {
  const n = tries.length; if (n < rules.few) return 'unknown';
  const share = [...tries].filter(c => c === '1').length / n;
  return share <= rules.weak ? 'more' : share >= rules.strong && n >= rules.sure ? 'less' : 'usual';
}

/** How the last listening of this visit went. asked: the player had the speaker say it in a shorter way. */
export type Ear = 'ok' | 'slip' | 'asked' | '';
/** short: only what is liked. contrast: what is liked and what is not. order: two things at once, and one that is not wanted. */
export type Speech = 'short' | 'contrast' | 'order';
const SPEECH: Speech[] = ['short', 'contrast', 'order'];

/** Everything that changes with the player, for one visit. */
export interface Fit {
  /** The first request, and a later one after the last listening went like this. */
  first: Speech; later: (last: Ear) => Speech;
  /** The game itself points out that one may ask again. */
  early: boolean;
  /** The note is read with nothing under it, and with one more hamper to choose from. */
  bare: boolean;
  /** half: the right side of 奶 from memory. whole: all of it. once: only written over the guide. word: all of 牛奶, on a later visit. */
  ink: 'half' | 'whole' | 'once' | 'word';
  /** One more character to write without a guide, at the end. */
  extra: boolean;
}

/** Fits the picnic to the player. again: it was finished before. */
export function fitFor(skills: Save['skills'], again: boolean, rules: SkillRules): Fit {
  const listen = supportFor(skills.listen, rules), read = supportFor(skills.read, rules), write = supportFor(skills.write, rules);
  const knows = listen === 'less' && read === 'less', all = knows && write === 'less';
  const first: Speech = listen === 'less' ? 'contrast' : 'short';
  return {
    first,
    later: last => {
      if (listen === 'more') return 'short';
      const usual = all ? 2 : listen === 'less' || last === 'ok' ? 1 : 0;
      return SPEECH[Math.max(0, usual - Number(last === 'slip' || last === 'asked'))]; // a slip makes the next request easier, and no more than that
    },
    early: listen === 'more', bare: read === 'less',
    ink: all ? again ? 'word' : 'once' : knows || write === 'less' ? 'whole' : 'half',
    extra: knows && write === 'more',
  };
}
