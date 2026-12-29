// Words that never stand against each other in a test, though they are not the same word: a sign with either one could be true.

/** Pairs where one meaning holds the other: an apple is a fruit. 你 and 朋友 are both "bạn" in Vietnamese. */
const HOLDS = [['苹果', '水果'], ['米饭', '饭'], ['菜', '饭'], ['做', '做饭'], ['少', '一点儿'], ['少', '一些'], ['少', '些'], ['一点儿', '一些'], ['一点儿', '些'], ['一些', '些'],
  ['小朋友', '朋友'], ['小朋友', '孩子'], ['你', '朋友'], ['你们', '朋友'], ['叫', '名字'], ['认识', '知道'], ['很', '太']];
/** Whoever is meant by one of these may be meant by another. */
const MANY = ['们', '我们', '你们', '他们', '她们', '它们', '大家'];

/** Could a sign with either word be true of the same thing? */
export const holds = (a: string, b: string): boolean => a !== b && (MANY.includes(a) && MANY.includes(b) || HOLDS.some(p => p.includes(a) && p.includes(b)));
