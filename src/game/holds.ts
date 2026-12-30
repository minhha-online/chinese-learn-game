// Words that never stand against each other in a test, though they are not the same word: a sign with either one could be true.

/** Pairs where one meaning holds the other: an apple is a fruit. 你 and 朋友 are both "bạn" in Vietnamese. */
const HOLDS = [['苹果', '水果'], ['米饭', '饭'], ['菜', '饭'], ['做', '做饭'], ['少', '一点儿'], ['少', '一些'], ['少', '些'], ['一点儿', '一些'], ['一点儿', '些'], ['一些', '些'],
  ['小朋友', '朋友'], ['小朋友', '孩子'], ['你', '朋友'], ['你们', '朋友'], ['叫', '名字'], ['认识', '知道'], ['很', '太'],
  ['哪里', '哪儿'], ['边', '这边'], ['边', '那边'], ['边', '外边'], ['外', '外边'], ['请问', '问'], ['请问', '请'], ['不客气', '没关系'], ['不客气', '没事'], ['没关系', '没事'], ['到', '来'], ['到', '去'],
  ['店', '商店'], ['店', '书店'], ['店', '饭店'], ['店', '超市'], ['商店', '超市'], ['商店', '书店'], ['几', '多少'], ['几', '一些'], ['几', '些'], ['真', '很'], ['真', '太'], ['漂亮', '好看'], ['元', '块'], ['件', '个'],
  ['这', '这个'], ['这', '这些'], ['那', '那个'], ['那', '那些'], ['哪', '哪个'], ['哪', '哪些'],
  ['汉语', '中文'], ['汉字', '字'], ['汉字', '中文'], ['学习', '学'], ['学习', '读书'], ['学习', '上学'], ['学习', '上课'], ['上学', '上课'], ['上学', '读书'], ['上学', '学'], ['读书', '学'], ['读书', '读'], ['读', '看'], ['课', '上课'],
  ['学生', '同学'], ['学生', '孩子'], ['学生', '小朋友'], ['学生', '大学生'], ['学生', '中学生'], ['学生', '小学生'], ['同学', '朋友'], ['同学', '小朋友'], ['学校', '大学'], ['学校', '中学'], ['学校', '小学'], ['本', '书'], ['本', '个'], ['问题', '问']];
/** Whoever is meant by one of these may be meant by another. */
const MANY = ['们', '我们', '你们', '他们', '她们', '它们', '大家'];

/** Three ways to say here, and three to say there: which one it is, only says where somebody comes from. */
const NEAR = ['这儿', '这里', '这边', '这'], FAR = ['那儿', '那里', '那边', '那'];

/** Could a sign with either word be true of the same thing? */
export const holds = (a: string, b: string): boolean => a !== b && ([MANY, NEAR, FAR].some(l => l.includes(a) && l.includes(b)) || HOLDS.some(p => p.includes(a) && p.includes(b)));
