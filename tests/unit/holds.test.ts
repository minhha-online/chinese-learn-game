import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { holds } from '../../src/game/holds';
import type { Word } from '../../src/game/words';

const vocab = readdirSync('assets/data/chinese').filter(f => /^words_hsk[12]_/.test(f)).flatMap(f => JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as Word[]).map(w => w.hanzi);

describe('words that could both be true', () => {
  it('never stand against each other, whichever is asked for', () => {
    for (const [a, b] of [['它', '他'], ['它', '她'], ['只', '个'], ['非常', '很'], ['有的', '有些'], ['有些', '一些'], ['有的', '有'], ['事', '东西'], ['事', '问题'], ['吧', '吗'], ['唱', '歌'], ['下雨', '雨'], ['天气', '天'], ['玩', '好玩儿'], ['儿子', '孩子'], ['女儿', '孩子'], ['您', '你'], ['见', '看见'], ['听见', '听'], ['男朋友', '朋友'], ['女朋友', '朋友'], ['先生', '老师'], ['女士', '女'], ['家人', '家'], ['住', '家'], ['出租车', '车'], ['喂', '你好'], ['孩子', '小朋友'], ['小朋友', '朋友'], ['我们', '大家'], ['他们', '她们'], ['它们', '他们'], ['们', '你们'], ['你', '朋友'], ['苹果', '水果'], ['少', '一点儿'], ['这儿', '这里'], ['这边', '这'], ['那里', '那儿'], ['哪里', '哪儿'], ['不客气', '没关系'], ['边', '那边'], ['外', '外边'], ['店', '商店'], ['商店', '超市'], ['几', '多少'], ['真', '很'], ['漂亮', '好看'], ['元', '块'], ['件', '个'], ['这', '这些'], ['哪', '哪个'], ['汉语', '中文'], ['学生', '同学'], ['学习', '读书'], ['上学', '上课'], ['课', '上课'], ['同学', '朋友'], ['本', '书'], ['读', '看'], ['问题', '问'], ['能', '可以'], ['能', '会'], ['病', '生病'], ['生病', '看病'], ['怎么', '怎么样'], ['有点儿', '一点儿'], ['休息', '睡觉'], ['没事', '没关系'], ['呢', '吗'], ['时候', '时间'], ['小时', '点'], ['分', '分钟'], ['星期日', '星期天'], ['星期', '星期天'], ['白天', '上午'], ['正在', '在'], ['还', '再'], ['一半', '半'], ['车站', '站'], ['公交车', '车'], ['打车', '车'], ['路', '路上'], ['走', '走路'], ['走', '去'], ['别', '不要'], ['告诉', '说'], ['年', '今年'], ['年', '岁'], ['国', '中国'], ['会', '想']]) { expect(holds(a, b), a + b).toBe(true); expect(holds(b, a), b + a).toBe(true); }
  });
  it('are few: every word keeps many others to be asked against', () => {
    for (const w of vocab) expect(vocab.filter(x => holds(w, x)).length, w).toBeLessThanOrEqual(7);
    expect(holds('今年', '去年')).toBe(false); expect(holds('小学', '中学')).toBe(false); expect(holds('工作', '公司')).toBe(false); expect(holds('下雨', '雪')).toBe(false); expect(holds('唱', '听')).toBe(false); expect(holds('给', '买')).toBe(false); expect(holds('玩', '睡觉')).toBe(false); expect(holds('儿子', '女儿')).toBe(false); expect(holds('先生', '女士')).toBe(false); expect(holds('男朋友', '女朋友')).toBe(false); expect(holds('孩子', '名字')).toBe(false); expect(holds('我', '我们')).toBe(false); expect(holds('这儿', '那儿')).toBe(false); expect(holds('那里', '哪里')).toBe(false); expect(holds('前', '后')).toBe(false); expect(holds('很', '很')).toBe(false); expect(holds('这个', '这些')).toBe(false); expect(holds('那个', '哪个')).toBe(false); expect(holds('千', '百')).toBe(false); expect(holds('超市', '饭店')).toBe(false); expect(holds('老师', '学生')).toBe(false); expect(holds('上课', '下课')).toBe(false); expect(holds('读', '写')).toBe(false); expect(holds('第', '本')).toBe(false); expect(holds('医生', '医院')).toBe(false); expect(holds('医生', '老师')).toBe(false); expect(holds('医院', '学校')).toBe(false); expect(holds('有点儿', '很')).toBe(false); expect(holds('休息', '上班')).toBe(false); expect(holds('分钟', '小时')).toBe(false); expect(holds('白天', '晚上')).toBe(false); expect(holds('号', '星期')).toBe(false);
    expect(holds('公交车', '地铁')).toBe(false); expect(holds('近', '远')).toBe(false); expect(holds('车站', '学校')).toBe(false); expect(holds('打车', '走路')).toBe(false);
    for (const [a, b] of [['考', '考试'], ['姓', '姓名'], ['题', '问题'], ['词', '字'], ['懂', '知道'], ['本子', '书'], ['高中', '学校'], ['开学', '上学'], ['名', '名字'], ['错', '不对']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    expect(holds('高中', '小学')).toBe(false); expect(holds('教', '学')).toBe(false); expect(holds('本子', '笔')).toBe(false); expect(holds('画', '写')).toBe(false);
  });
});
