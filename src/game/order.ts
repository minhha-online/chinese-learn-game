// What went wrong in an order put together from boards (Do As I Say).
/** The characters of the slots that were chosen wrongly: the words the slip is about. */
export const slips = (got: readonly string[], want: readonly string[]): string[] => want.flatMap((w, i) => got[i] === w ? [] : [...w]);
/** Which of a step's words a slip costs. A name that is itself a word of the step means that word alone (车 is not 火车); any other
 *  name means the words that hold it. When none is meant, the slip costs all of them. */
export function blamed(all: readonly string[], names: readonly string[] = []): string[] {
  const some = all.filter(w => names.some(x => all.includes(x) ? w === x : w.includes(x)));
  return some.length ? some : [...all];
}
/** The words of a step that hold a character: all of them are missed when it cannot be written. */
export const holding = (all: readonly string[], ch: string): string[] => all.filter(w => w.includes(ch));
