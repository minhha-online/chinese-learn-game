import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { holds } from '../../src/game/holds';
import type { Word } from '../../src/game/words';

const vocab = [...new Set(readdirSync('assets/data/chinese').filter(f => /^words_hsk[123]_/.test(f)).flatMap(f => JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as Word[]).map(w => w.hanzi))];

describe('words that could both be true', () => {
  it('never stand against each other, whichever is asked for', () => {
    for (const [a, b] of [['它', '他'], ['它', '她'], ['只', '个'], ['非常', '很'], ['有的', '有些'], ['有些', '一些'], ['有的', '有'], ['事', '东西'], ['事', '问题'], ['吧', '吗'], ['唱', '歌'], ['下雨', '雨'], ['天气', '天'], ['玩', '好玩儿'], ['儿子', '孩子'], ['女儿', '孩子'], ['您', '你'], ['见', '看见'], ['听见', '听'], ['男朋友', '朋友'], ['女朋友', '朋友'], ['先生', '老师'], ['女士', '女'], ['家人', '家'], ['住', '家'], ['出租车', '车'], ['喂', '你好'], ['孩子', '小朋友'], ['小朋友', '朋友'], ['我们', '大家'], ['他们', '她们'], ['它们', '他们'], ['们', '你们'], ['你', '朋友'], ['苹果', '水果'], ['少', '一点儿'], ['这儿', '这里'], ['这边', '这'], ['那里', '那儿'], ['哪里', '哪儿'], ['不客气', '没关系'], ['边', '那边'], ['外', '外边'], ['店', '商店'], ['商店', '超市'], ['几', '多少'], ['真', '很'], ['漂亮', '好看'], ['元', '块'], ['件', '个'], ['这', '这些'], ['哪', '哪个'], ['汉语', '中文'], ['学生', '同学'], ['学习', '读书'], ['上学', '上课'], ['课', '上课'], ['同学', '朋友'], ['本', '书'], ['读', '看'], ['问题', '问'], ['能', '可以'], ['能', '会'], ['病', '生病'], ['生病', '看病'], ['怎么', '怎么样'], ['有点儿', '一点儿'], ['休息', '睡觉'], ['没事', '没关系'], ['呢', '吗'], ['时候', '时间'], ['小时', '点'], ['分', '分钟'], ['星期日', '星期天'], ['星期', '星期天'], ['白天', '上午'], ['正在', '在'], ['还', '再'], ['一半', '半'], ['车站', '站'], ['公交车', '车'], ['打车', '车'], ['路', '路上'], ['走', '走路'], ['走', '去'], ['别', '不要'], ['告诉', '说'], ['门', '门口'], ['出', '出来'], ['出', '出去'], ['出', '出门'], ['出去', '出门'], ['进', '进来'], ['进', '进去'], ['里', '里面'], ['外', '外面'], ['外边', '外面'], ['前', '前面'], ['后', '后面'], ['右', '右边'], ['左', '左边'], ['上', '上面'], ['下', '下面'], ['间', '房间'], ['酒店', '饭店'], ['打开', '开'], ['起来', '起床'], ['回', '回来'], ['回', '回去'], ['不好意思', '对不起'], ['帮', '帮忙'], ['位', '个'], ['年', '今年'], ['年', '岁'], ['国', '中国'], ['会', '想']]) { expect(holds(a, b), a + b).toBe(true); expect(holds(b, a), b + a).toBe(true); }
  });
  it('are few: every word keeps many others to be asked against', () => {
    for (const w of vocab) expect(vocab.filter(x => holds(w, x)).length, w).toBeLessThanOrEqual(7);
    expect(holds('今年', '去年')).toBe(false); expect(holds('小学', '中学')).toBe(false); expect(holds('工作', '公司')).toBe(false); expect(holds('下雨', '雪')).toBe(false); expect(holds('唱', '听')).toBe(false); expect(holds('给', '买')).toBe(false); expect(holds('玩', '睡觉')).toBe(false); expect(holds('儿子', '女儿')).toBe(false); expect(holds('先生', '女士')).toBe(false); expect(holds('男朋友', '女朋友')).toBe(false); expect(holds('孩子', '名字')).toBe(false); expect(holds('我', '我们')).toBe(false); expect(holds('这儿', '那儿')).toBe(false); expect(holds('那里', '哪里')).toBe(false); expect(holds('前', '后')).toBe(false); expect(holds('很', '很')).toBe(false); expect(holds('这个', '这些')).toBe(false); expect(holds('那个', '哪个')).toBe(false); expect(holds('千', '百')).toBe(false); expect(holds('超市', '饭店')).toBe(false); expect(holds('老师', '学生')).toBe(false); expect(holds('上课', '下课')).toBe(false); expect(holds('读', '写')).toBe(false); expect(holds('第', '本')).toBe(false); expect(holds('医生', '医院')).toBe(false); expect(holds('医生', '老师')).toBe(false); expect(holds('医院', '学校')).toBe(false); expect(holds('有点儿', '很')).toBe(false); expect(holds('休息', '上班')).toBe(false); expect(holds('分钟', '小时')).toBe(false); expect(holds('白天', '晚上')).toBe(false); expect(holds('号', '星期')).toBe(false);
    expect(holds('公交车', '地铁')).toBe(false); expect(holds('近', '远')).toBe(false); expect(holds('车站', '学校')).toBe(false); expect(holds('打车', '走路')).toBe(false);
    expect(holds('出来', '出去')).toBe(false); expect(holds('进来', '进去')).toBe(false); expect(holds('里面', '外面')).toBe(false); expect(holds('前面', '后面')).toBe(false); expect(holds('左', '右')).toBe(false); expect(holds('左边', '右边')).toBe(false); expect(holds('过来', '过去')).toBe(false);
    expect(holds('上来', '上去')).toBe(false); expect(holds('下来', '下去')).toBe(false); expect(holds('上面', '下面')).toBe(false); expect(holds('回来', '回去')).toBe(false); expect(holds('床', '桌子')).toBe(false);
    for (const [a, b] of [['考', '考试'], ['姓', '姓名'], ['题', '问题'], ['词', '字'], ['懂', '知道'], ['本子', '书'], ['高中', '学校'], ['开学', '上学'], ['名', '名字'], ['错', '不对']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    expect(holds('高中', '小学')).toBe(false); expect(holds('教', '学')).toBe(false); expect(holds('本子', '笔')).toBe(false); expect(holds('画', '写')).toBe(false);
  });
  it('know the words of the airport (Stage 27)', () => {
    for (const [a, b] of [['游', '游泳'], ['运动', '游泳'], ['爱好', '喜欢'], ['旅游', '出国'], ['机票', '票'], ['门票', '票'], ['上网', '网上'], ['有意思', '好看']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['晴', '阴'], ['鸟', '飞'], ['机票', '门票'], ['有意思', '没意思'], ['外国', '中国'], ['万', '千'], ['机场', '车站']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the sorting hall (Stage 29)', () => {
    for (const [a, b] of [['收', '收到'], ['丢', '不见'], ['地点', '地方'], ['信', '邮件'], ['箱子', '行李']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['收', '发'], ['张', '封'], ['纸', '信'], ['接', '带'], ['邮箱', '邮件']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the map (Stage 31)', () => {
    for (const [a, b] of [['市', '城市'], ['东', '东方'], ['东北', '北'], ['附近', '近'], ['向', '往']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['东', '西'], ['东北', '西北'], ['东北', '东南'], ['南方', '北方'], ['附近', '远'], ['中间', '左边']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the market (Stage 36)', () => {
    for (const [a, b] of [['角', '毛'], ['斤', '公斤'], ['银行卡', '信用卡'], ['甜', '好吃'], ['差不多', '一样']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['香蕉', '西瓜'], ['冰', '糖'], ['蛋糕', '冰激凌'], ['角', '斤'], ['银行', '商店']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the clinic (Stage 43)', () => {
    for (const [a, b] of [['病人', '病'], ['腿', '脚'], ['牙', '牙刷'], ['洗澡', '洗'], ['需要', '要'], ['刚', '刚刚']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['住院', '出院'], ['担心', '放心'], ['发烧', '感冒'], ['嘴', '牙'], ['感冒', '健康'], ['刷', '洗澡']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the ferry dock (Stage 49)', () => {
    for (const [a, b] of [['常', '常常'], ['总', '总是'], ['一直', '总是'], ['久', '好久'], ['遇见', '见面'], ['周末', '星期天']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['河', '海'], ['山', '河'], ['环境', '生活'], ['一直', '直到'], ['平时', '周末'], ['船', '车']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the animal park (Stage 38)', () => {
    for (const [a, b] of [['动物', '马'], ['草', '草地'], ['公园', '园'], ['花园', '公园'], ['喜爱', '喜欢'], ['害怕', '怕'], ['可爱', '好看']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['马', '牛'], ['牛', '羊'], ['草', '树'], ['爬', '跳'], ['常见', '喜爱'], ['养', '吃']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the print room (Stage 51)', () => {
    for (const [a, b] of [['聊', '聊天儿'], ['了解', '认识'], ['认得', '认识'], ['明白', '懂'], ['别的', '其他'], ['受', '受到'], ['又', '再']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['一样', '不同'], ['认得', '忘记'], ['别人', '别的'], ['不但', '而且'], ['关系', '影响'], ['好多', '少']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the last picture (Stage 53)', () => {
    for (const [a, b] of [['该', '应该'], ['起', '起床'], ['愿意', '想'], ['为', '为了'], ['咱们', '我们'], ['一块儿', '一起'], ['终于', '最后']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['中', '子'], ['咱们', '他们'], ['当然', '愿意'], ['为了', '重要'], ['一块儿', '最后'], ['最好', '一定']]) expect(holds(a, b), a + b).toBe(false);
  });
});
