// What may be read while something is written from memory.
/** The text with every character of need turned into an empty box, so that no other board gives the answer away. */
export const masked = (text: string, need: Iterable<string>): string => { const gone = new Set(need); return [...text].map(c => gone.has(c) ? '□' : c).join(''); };
