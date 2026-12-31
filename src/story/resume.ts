// Where a saved story goes on from. No state and no stage imports: the caller says which steps there are.

/** Where the story begins: a new player, or a saved step that no stage knows, starts here. */
export const FIRST_STEP = 'pc_intro';

/** Step names that were renamed or taken out, each with the step such a save goes on from. Never remove a line: old saves keep the name. */
export const RETIRED: ReadonlyMap<string, string> = new Map();

/** A saved step name as it is called today. */
export const current = (saved: string, retired = RETIRED): string => retired.get(saved) ?? saved;

/** The step to go on with. saved: save.at.picnic, if there is one. known: is there such a step now? */
export function resumeStep(saved: string | undefined, known: (id: string) => boolean, retired = RETIRED): string {
  const id = saved && current(saved, retired);
  return id && known(id) ? id : FIRST_STEP;
}
