// The journal's numbers (docs/word-review-plan.md, P1.2): where the player is, and how their words are getting on.
// Finishing a stage and knowing its words are separate things, and are told apart here.
import { learned, retained, type Rules, type Save } from './progress';
import { supportFor, type SkillRules } from './skill';

export interface Counts { discovered: number; practicing: number; learned: number; retained: number }

/** Of these words, how many are met, still being practiced, learned, and retained over days. */
export function counts(save: Save, ids: Iterable<string>, rules: Rules, days: number): Counts {
  const c: Counts = { discovered: 0, practicing: 0, learned: 0, retained: 0 };
  for (const id of ids) {
    const r = save.words[id];
    if (!r) continue;
    c.discovered++;
    if (learned(r, rules)) c.learned++; else c.practicing++;
    if (retained(r, rules, days)) c.retained++;
  }
  return c;
}

/** The share right of each skill's newest first tries, only where there are enough of them to say. */
export function skillShares(save: Save, rules: SkillRules): { skill: keyof Save['skills']; share: number; tries: number }[] {
  return (['listen', 'read', 'write'] as const).flatMap(skill => {
    const t = save.skills[skill];
    return supportFor(t, rules) === 'unknown' ? [] : [{ skill, share: [...t].filter(c => c === '1').length / t.length, tries: t.length }];
  });
}

/** The stage the player is on. stageOfStep: by a meadow step's name. A door of the village is named by at.here. */
export function currentStage(at: Record<string, string>, stageOfStep: (step: string) => number | undefined): number {
  const door = ['mountain', 'cloud', 'house', 'market', 'workshop', 'day', 'egg', 'boss'].indexOf(at.here ?? '');
  if (door >= 0) return door + 1;
  return at.picnic ? stageOfStep(at.picnic) ?? 0 : 0;
}

