// What went wrong in an order put together from boards (Do As I Say).
/** The characters of the slots that were chosen wrongly: the words the slip is about. */
export const slips = (got: readonly string[], want: readonly string[]): string[] => want.flatMap((w, i) => got[i] === w ? [] : [...w]);
