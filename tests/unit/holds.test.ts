import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { holds } from '../../src/game/holds';
import type { Word } from '../../src/game/words';

/** Each word once: some, such as 只, are in two lists with two readings. */
const vocab = [...new Set(readdirSync('assets/data/chinese').filter(f => /^words_hsk[1234]_/.test(f)).flatMap(f => JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as Word[]).map(w => w.hanzi))];

describe('words that could both be true', () => {
  it('never stand against each other, whichever is asked for', () => {
    for (const [a, b] of [['它', '他'], ['它', '她'], ['只', '个'], ['非常', '很'], ['有的', '有些'], ['有些', '一些'], ['有的', '有'], ['事', '东西'], ['事', '问题'], ['吧', '吗'], ['唱', '歌'], ['下雨', '雨'], ['天气', '天'], ['玩', '好玩儿'], ['儿子', '孩子'], ['女儿', '孩子'], ['您', '你'], ['见', '看见'], ['听见', '听'], ['男朋友', '朋友'], ['女朋友', '朋友'], ['先生', '老师'], ['女士', '女'], ['家人', '家'], ['住', '家'], ['出租车', '车'], ['喂', '你好'], ['孩子', '小朋友'], ['小朋友', '朋友'], ['我们', '大家'], ['他们', '她们'], ['它们', '他们'], ['们', '你们'], ['你', '朋友'], ['苹果', '水果'], ['少', '一点儿'], ['这儿', '这里'], ['这边', '这'], ['那里', '那儿'], ['哪里', '哪儿'], ['不客气', '没关系'], ['边', '那边'], ['外', '外边'], ['店', '商店'], ['商店', '超市'], ['几', '多少'], ['真', '很'], ['漂亮', '好看'], ['元', '块'], ['件', '个'], ['这', '这些'], ['哪', '哪个'], ['汉语', '中文'], ['学生', '同学'], ['学习', '读书'], ['上学', '上课'], ['课', '上课'], ['同学', '朋友'], ['本', '书'], ['读', '看'], ['问题', '问'], ['能', '可以'], ['能', '会'], ['病', '生病'], ['生病', '看病'], ['怎么', '怎么样'], ['有点儿', '一点儿'], ['休息', '睡觉'], ['没事', '没关系'], ['呢', '吗'], ['时候', '时间'], ['小时', '点'], ['分', '分钟'], ['星期日', '星期天'], ['星期', '星期天'], ['白天', '上午'], ['正在', '在'], ['还', '再'], ['一半', '半'], ['车站', '站'], ['公交车', '车'], ['打车', '车'], ['路', '路上'], ['走', '走路'], ['走', '去'], ['别', '不要'], ['告诉', '说'], ['男孩儿', '小孩儿'], ['小孩儿', '孩子'], ['球', '篮球'], ['球', '足球'], ['跑', '跑步'], ['高', '个子'], ['得', '地'], ['门', '门口'], ['出', '出来'], ['出', '出去'], ['出', '出门'], ['出去', '出门'], ['进', '进来'], ['进', '进去'], ['里', '里面'], ['外', '外面'], ['外边', '外面'], ['前', '前面'], ['后', '后面'], ['右', '右边'], ['左', '左边'], ['上', '上面'], ['下', '下面'], ['间', '房间'], ['酒店', '饭店'], ['打开', '开'], ['起来', '起床'], ['回', '回来'], ['回', '回去'], ['不好意思', '对不起'], ['帮', '帮忙'], ['位', '个'], ['颜色', '红色'], ['裤子', '衣服'], ['条', '件'], ['商场', '商店'], ['饭馆', '饭店'], ['肉', '菜'], ['鱼', '饭'], ['红茶', '茶'], ['奶茶', '牛奶'], ['面', '面条儿'], ['不错', '好'], ['年', '今年'], ['年', '岁'], ['国', '中国'], ['会', '想']]) { expect(holds(a, b), a + b).toBe(true); expect(holds(b, a), b + a).toBe(true); }
  });
  it('are few: every word keeps many others to be asked against', () => {
    for (const w of vocab) expect(vocab.filter(x => holds(w, x)).length, w).toBeLessThanOrEqual(7);
    expect(holds('今年', '去年')).toBe(false); expect(holds('小学', '中学')).toBe(false); expect(holds('工作', '公司')).toBe(false); expect(holds('下雨', '雪')).toBe(false); expect(holds('唱', '听')).toBe(false); expect(holds('给', '买')).toBe(false); expect(holds('玩', '睡觉')).toBe(false); expect(holds('儿子', '女儿')).toBe(false); expect(holds('先生', '女士')).toBe(false); expect(holds('男朋友', '女朋友')).toBe(false); expect(holds('孩子', '名字')).toBe(false); expect(holds('我', '我们')).toBe(false); expect(holds('这儿', '那儿')).toBe(false); expect(holds('那里', '哪里')).toBe(false); expect(holds('前', '后')).toBe(false); expect(holds('很', '很')).toBe(false); expect(holds('这个', '这些')).toBe(false); expect(holds('那个', '哪个')).toBe(false); expect(holds('千', '百')).toBe(false); expect(holds('超市', '饭店')).toBe(false); expect(holds('老师', '学生')).toBe(false); expect(holds('上课', '下课')).toBe(false); expect(holds('读', '写')).toBe(false); expect(holds('第', '本')).toBe(false); expect(holds('医生', '医院')).toBe(false); expect(holds('医生', '老师')).toBe(false); expect(holds('医院', '学校')).toBe(false); expect(holds('有点儿', '很')).toBe(false); expect(holds('休息', '上班')).toBe(false); expect(holds('分钟', '小时')).toBe(false); expect(holds('白天', '晚上')).toBe(false); expect(holds('号', '星期')).toBe(false);
    expect(holds('公交车', '地铁')).toBe(false); expect(holds('近', '远')).toBe(false); expect(holds('车站', '学校')).toBe(false); expect(holds('打车', '走路')).toBe(false);
    expect(holds('男孩儿', '女孩儿')).toBe(false); expect(holds('篮球', '足球')).toBe(false); expect(holds('打', '踢')).toBe(false); expect(holds('快', '慢')).toBe(false); expect(holds('跑', '走')).toBe(false);
    expect(holds('出来', '出去')).toBe(false); expect(holds('进来', '进去')).toBe(false); expect(holds('里面', '外面')).toBe(false); expect(holds('前面', '后面')).toBe(false); expect(holds('左', '右')).toBe(false); expect(holds('左边', '右边')).toBe(false); expect(holds('过来', '过去')).toBe(false);
    expect(holds('红色', '绿色')).toBe(false); expect(holds('红茶', '绿茶')).toBe(false); expect(holds('肉', '鱼')).toBe(false); expect(holds('面', '米饭')).toBe(false);
    expect(holds('上来', '上去')).toBe(false); expect(holds('下来', '下去')).toBe(false); expect(holds('上面', '下面')).toBe(false); expect(holds('回来', '回去')).toBe(false); expect(holds('床', '桌子')).toBe(false);
    for (const [a, b] of [['考', '考试'], ['姓', '姓名'], ['题', '问题'], ['词', '字'], ['懂', '知道'], ['本子', '书'], ['高中', '学校'], ['开学', '上学'], ['名', '名字'], ['错', '不对']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    expect(holds('高中', '小学')).toBe(false); expect(holds('教', '学')).toBe(false); expect(holds('本子', '笔')).toBe(false); expect(holds('画', '写')).toBe(false);
  });
  it('know the words of the pharmacy (Stage 25)', () => {
    for (const [a, b] of [['药', '药店'], ['洗', '洗手间'], ['一会儿', '一下'], ['时', '时候'], ['正', '正在'], ['快要', '要'], ['可能', '可以'], ['啊', '吧']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['手', '头'], ['疼', '累'], ['疼', '舒服'], ['已经', '快要'], ['正', '已经'], ['手表', '手']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the kitchen (Stage 26)', () => {
    for (const [a, b] of [['从小', '小时候'], ['快乐', '高兴'], ['周', '星期'], ['事情', '事'], ['每', '经常'], ['记得', '知道']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['奶奶', '爷爷'], ['妻子', '丈夫'], ['记得', '忘'], ['生日', '过年'], ['经常', '有时候']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the airport (Stage 27)', () => {
    for (const [a, b] of [['游', '游泳'], ['运动', '游泳'], ['爱好', '喜欢'], ['旅游', '出国'], ['机票', '票'], ['门票', '票'], ['上网', '网上'], ['有意思', '好看']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['晴', '阴'], ['鸟', '飞'], ['机票', '门票'], ['有意思', '没意思'], ['外国', '中国'], ['万', '千'], ['机场', '车站']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the birthday (Stage 28)', () => {
    for (const [a, b] of [['但', '但是'], ['这么', '这样'], ['那么', '那样'], ['开始', '开'], ['希望', '想']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['因为', '所以'], ['虽然', '但是'], ['这么', '那么'], ['这样', '那样'], ['开始', '完'], ['自己', '一起']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the sorting hall (Stage 29)', () => {
    for (const [a, b] of [['收', '收到'], ['丢', '不见'], ['地点', '地方'], ['信', '邮件'], ['箱子', '行李']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['收', '发'], ['张', '封'], ['纸', '信'], ['接', '带'], ['邮箱', '邮件']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the map (Stage 31)', () => {
    for (const [a, b] of [['市', '城市'], ['东', '东方'], ['东北', '北'], ['附近', '近'], ['向', '往']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['东', '西'], ['东北', '西北'], ['东北', '东南'], ['南方', '北方'], ['附近', '远'], ['中间', '左边']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the crossing (Stage 32)', () => {
    for (const [a, b] of [['街', '马路'], ['汽车', '车'], ['自行车', '车'], ['小心', '注意'], ['路边', '旁边'], ['遇到', '见'], ['离开', '走']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['路口', '路边'], ['汽车', '自行车'], ['先', '然后'], ['遇到', '离开'], ['米', '段'], ['安全', '小心'], ['司机', '医生']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the hotel (Stage 33)', () => {
    for (const [a, b] of [['宾馆', '酒店'], ['客人', '人'], ['层', '楼'], ['室', '房间'], ['灯', '电'], ['关', '关机'], ['开', '开机'], ['满意', '高兴'], ['服务', '帮忙']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['电梯', '楼梯'], ['开机', '关机'], ['开', '关'], ['服务', '员'], ['客人', '员'], ['方便', '满意'], ['灯', '空调'], ['卡', '票']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the house in the suitcase (Stage 34)', () => {
    for (const [a, b] of [['搬', '搬家'], ['房子', '屋子'], ['屋子', '房间'], ['扫', '打扫'], ['帮助', '帮忙'], ['沙发', '椅子']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['把', '被'], ['脏', '干净'], ['冰箱', '洗衣机'], ['放', '搬'], ['邻居', '小区']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the market (Stage 36)', () => {
    for (const [a, b] of [['角', '毛'], ['斤', '公斤'], ['银行卡', '信用卡'], ['甜', '好吃'], ['差不多', '一样']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['香蕉', '西瓜'], ['冰', '糖'], ['蛋糕', '冰激凌'], ['角', '斤'], ['银行', '商店']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the tailor (Stage 37)', () => {
    for (const [a, b] of [['衬衫', '上衣'], ['大衣', '上衣'], ['短裤', '裤子'], ['身高', '高'], ['像', '一样'], ['头发', '头'], ['双', '两']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['胖', '瘦'], ['短', '矮'], ['短裤', '裙子'], ['黄色', '蓝'], ['脸', '头发'], ['难看', '像']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the animal park (Stage 38)', () => {
    for (const [a, b] of [['动物', '马'], ['草', '草地'], ['公园', '园'], ['花园', '公园'], ['喜爱', '喜欢'], ['害怕', '怕'], ['可爱', '好看']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['马', '牛'], ['牛', '羊'], ['草', '树'], ['爬', '跳'], ['常见', '喜爱'], ['养', '吃']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the four seasons (Stage 39)', () => {
    for (const [a, b] of [['四季', '季节'], ['季', '季节'], ['开花', '花'], ['雨衣', '衣服'], ['变', '变成'], ['凉快', '冷']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['春天', '秋天'], ['夏天', '冬天'], ['太阳', '月亮'], ['伞', '雨衣'], ['刮', '照']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the school campus (Stage 40)', () => {
    for (const [a, b] of [['校园', '学校'], ['班级', '年级'], ['初中', '中学'], ['男生', '男孩儿'], ['女生', '女孩儿'], ['放学', '下课'], ['放假', '假期'], ['课本', '书'], ['铅笔', '笔'], ['笔记', '笔记本']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['放学', '放假'], ['男生', '女生'], ['初中', '高中'], ['请假', '放假'], ['课本', '笔记本'], ['校园', '校长']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the library (Stage 41)', () => {
    for (const [a, b] of [['字典', '词典'], ['电子书', '书'], ['句', '句子'], ['遍', '次'], ['记', '写'], ['讲', '说'], ['对话', '说话'], ['语言', '外语'], ['查', '找']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['借', '还'], ['页', '句'], ['故事', '历史'], ['文化', '语言'], ['图书馆', '学校'], ['外语', '汉语']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the gym (Stage 42)', () => {
    for (const [a, b] of [['体育', '体育馆'], ['练', '练习'], ['练习', '锻炼'], ['得分', '得:hsk3_0083'], ['得到', '得分'], ['运动会', '比赛']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['羽毛球', '网球'], ['球场', '体育馆'], ['提高', '水平'], ['参加', '得分'], ['运动员', '运动会']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the clinic (Stage 43)', () => {
    for (const [a, b] of [['病人', '病'], ['腿', '脚'], ['牙', '牙刷'], ['洗澡', '洗'], ['需要', '要'], ['刚', '刚刚']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['住院', '出院'], ['担心', '放心'], ['发烧', '感冒'], ['嘴', '牙'], ['感冒', '健康'], ['刷', '洗澡']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the photo studio (Stage 44)', () => {
    for (const [a, b] of [['面前', '前面'], ['表演', '节目'], ['声', '声音'], ['难过', '哭'], ['感到', '觉得'], ['身边', '旁边'], ['发现', '看见']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['面前', '后面'], ['身边', '面前'], ['耳朵', '耳机'], ['难过', '生气'], ['哭', '生气'], ['难听', '好听'], ['好像', '突然'], ['照相', '画']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the family album (Stage 45)', () => {
    for (const [a, b] of [['阿姨', '女人'], ['叔叔', '男人'], ['老人', '老'], ['姐妹', '姐姐'], ['夫妻', '爱人'], ['前天', '以前'], ['后年', '以后'], ['旧', '老']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['男人', '女人'], ['阿姨', '叔叔'], ['年轻', '老'], ['前年', '前天'], ['后年', '后天'], ['以前', '以后'], ['结婚', '出生'], ['旧', '新'], ['夫妻', '姐妹']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the newspaper (Stage 46)', () => {
    for (const [a, b] of [['报纸', '新闻'], ['关于', '有关'], ['以为', '认为'], ['以为', '觉得'], ['听说', '听'], ['后来', '以后'], ['刚才', '刚'], ['不久', '马上'], ['发展', '变化']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['报纸', '网站'], ['刚才', '后来'], ['相信', '以为'], ['清楚', '其实'], ['最近', '近']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the town office (Stage 47)', () => {
    for (const [a, b] of [['会议', '开会'], ['办法', '方法'], ['办', '干'], ['决定', '打算'], ['完成', '结束'], ['难题', '问题']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['经理', '同事'], ['办法', '难题'], ['名单', '办公室'], ['要求', '完成'], ['休假', '工作日']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the ferry dock (Stage 49)', () => {
    for (const [a, b] of [['常', '常常'], ['总', '总是'], ['一直', '总是'], ['久', '好久'], ['遇见', '见面'], ['周末', '星期天']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['河', '海'], ['山', '河'], ['环境', '生活'], ['一直', '直到'], ['平时', '周末'], ['船', '车']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the old classroom (Stage 50)', () => {
    for (const [a, b] of [['容易', '简单'], ['更', '比较'], ['大概', '几乎'], ['以上', '以下'], ['除了', '以外']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['难', '容易'], ['数学', '认真'], ['更', '以上'], ['比如', '用'], ['回答', '复习']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the print room (Stage 51)', () => {
    for (const [a, b] of [['聊', '聊天儿'], ['了解', '认识'], ['认得', '认识'], ['明白', '懂'], ['别的', '其他'], ['受', '受到'], ['又', '再']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['一样', '不同'], ['认得', '忘记'], ['别人', '别的'], ['不但', '而且'], ['关系', '影响'], ['好多', '少']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the paper theatre (Stage 52)', () => {
    for (const [a, b] of [['选', '选择'], ['或', '或者'], ['如果', '的话'], ['可', '可是'], ['可是', '但是'], ['行', '可以'], ['怎样', '怎么样']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['不行', '不用'], ['行', '不行'], ['只能', '只是'], ['怕', '有用'], ['怎么办', '怎样']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the last picture (Stage 53)', () => {
    for (const [a, b] of [['该', '应该'], ['起', '起床'], ['愿意', '想'], ['为', '为了'], ['咱们', '我们'], ['一块儿', '一起'], ['终于', '最后']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['中', '子'], ['咱们', '他们'], ['当然', '愿意'], ['为了', '重要'], ['一块儿', '最后'], ['最好', '一定']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the footprints (Stage 54)', () => {
    for (const [a, b] of [['底下', '底'], ['查看', '查找'], ['忽然', '突然'], ['消息', '信'], ['查看', '看']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['步', '片'], ['老虎', '熊'], ['土', '底'], ['响', '发出'], ['到底', '底下'], ['地址', '联系']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the atlas (Stage 55)', () => {
    for (const [a, b] of [['大约', '左右'], ['大约', '大概'], ['家乡', '老家'], ['城', '城市'], ['周围', '附近'], ['距离', '离']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['东部', '西部'], ['南部', '北部'], ['市区', '郊区'], ['城', '村'], ['周围', '对面'], ['公里', '大约'], ['眼前', '周围']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the last bus (Stage 56)', () => {
    for (const [a, b] of [['乘坐', '乘'], ['大巴', '公交车'], ['乘客', '旅客'], ['座位', '座'], ['动车', '高铁'], ['趟', '次'], ['通知', '告诉']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['入口', '出口'], ['乘客', '售票员'], ['换乘', '排队'], ['大巴', '动车'], ['目的地', '时间表'], ['列', '趟']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the fast clock (Stage 57)', () => {
    for (const [a, b] of [['表', '手表'], ['准', '准确'], ['准时', '按时'], ['迟', '晚'], ['赶紧', '赶快'], ['赶', '赶上'], ['等到', '等']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['来得及', '来不及'], ['赶上', '错过'], ['提前', '推迟'], ['准时', '迟到'], ['推迟', '取消'], ['秒', '分']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the circular detour (Stage 58)', () => {
    for (const [a, b] of [['道路', '路'], ['道路', '公路'], ['十字路口', '路口'], ['车速', '速度'], ['前方', '前面'], ['停车', '停'], ['加油站', '加油']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['堵车', '停车'], ['路过', '错过'], ['加油', '停车'], ['前方', '旁边'], ['高速', '慢'], ['桥', '路']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the suitcase in the sky (Stage 59)', () => {
    for (const [a, b] of [['航班', '飞机'], ['身份证', '证件'], ['身份证', '证'], ['签证', '证件'], ['背包', '背'], ['背包', '书包']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['国籍', '国际'], ['重', '重:hsk4_0955'], ['降落', '登机'], ['身份证', '签证'], ['首都', '亚洲'], ['减轻', '重:hsk4_0955']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the inn with twenty keys (Stage 60)', () => {
    for (const [a, b] of [['旅馆', '酒店'], ['窗', '窗户'], ['牌子', '牌'], ['出租', '租'], ['家具', '沙发']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['空', '空:hsk4_0436'], ['订', '定'], ['满', '空:hsk4_0436'], ['大厅', '客厅'], ['房东', '房租'], ['出租', '入住']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the parcels that came back (Stage 61)', () => {
    for (const [a, b] of [['寄', '发送'], ['修', '修理'], ['回复', '回答'], ['取', '拿'], ['盒子', '箱子']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['推', '拉'], ['寄', '取'], ['袋子', '盒子'], ['短信', '回信'], ['掉', '破'], ['弄', '修']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the waterfall on the stamp (Stage 62)', () => {
    for (const [a, b] of [['旅行', '旅游'], ['美', '美丽'], ['风景', '景色'], ['著名', '有名'], ['假日', '节假日']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['导游', '游玩'], ['图', '拍'], ['印象', '难忘'], ['参观', '旅行'], ['美丽', '景点']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the market prices (Stage 66)', () => {
    for (const [a, b] of [['价格', '价钱'], ['打折', '降价'], ['支付', '付'], ['商品', '货'], ['购买', '买']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['高价', '低价'], ['现金', '支付'], ['顾客', '商品'], ['打折', '高价'], ['市场', '生意']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the manual (Stage 69)', () => {
    for (const [a, b] of [['用来', '用于'], ['作用', '效果'], ['按', '按照'], ['重', '重新'], ['重新', '再']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['首先', '其次'], ['重', '改'], ['错误', '效果'], ['重新', '改']]) expect(holds(a, b), a + b).toBe(false);
    // 重 here is chóng, again: zhòng, heavy, is another word.
    expect(holds('重', '重:hsk4_0955')).toBe(false);
  });
  it('know the words of the uniform shop (Stage 70)', () => {
    for (const [a, b] of [['戴', '穿'], ['外套', '衣服'], ['皮鞋', '鞋'], ['帅', '漂亮'], ['姑娘', '女孩儿']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['眼镜', '帽子'], ['袜子', '皮鞋'], ['粗', '细'], ['姑娘', '小伙子'], ['挂', '擦'], ['轻', '厚']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the night shift (Stage 68)', () => {
    for (const [a, b] of [['厂', '工厂'], ['工资', '收入'], ['干活儿', '工作'], ['负责', '管理'], ['细心', '小心']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['细心', '粗心'], ['工厂', '工人'], ['工资', '加班'], ['质量', '标准'], ['赚', '花']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the courtyard bell (Stage 73)', () => {
    for (const [a, b] of [['收拾', '整理'], ['平常', '日常'], ['早晨', '早上'], ['梦', '做梦'], ['厕所', '洗手间']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['毛巾', '纸巾'], ['卫生', '散步'], ['醒', '困'], ['着:hsk4_0920', '着'], ['晚安', '早晨']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the two ways of saying home (Stage 75)', () => {
    for (const [a, b] of [['仅', '仅仅'], ['例如', '比如'], ['答', '回答'], ['解释', '说明'], ['理解', '懂']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['口语', '文字'], ['听力', '语法'], ['答案', '例子'], ['区别', '说法'], ['交流', '流利'], ['理解', '区别']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the old classroom (Stage 74)', () => {
    for (const [a, b] of [['教师', '老师'], ['课堂', '教室'], ['功课', '作业'], ['入学', '上学'], ['基础', '基本']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['寒假', '暑假'], ['预习', '自习'], ['自习', '自学'], ['课程', '课堂'], ['学费', '学院'], ['点名', '入学']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the anniversary dinner (Stage 72)', () => {
    for (const [a, b] of [['聚', '聚会'], ['邀请', '请'], ['庆祝', '祝贺'], ['祝', '祝贺'], ['感谢', '谢谢']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['白酒', '葡萄酒'], ['祝贺', '感谢'], ['点头', '打招呼'], ['爱情', '约会'], ['陪', '邀请']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the exam file (Stage 76)', () => {
    for (const [a, b] of [['报考', '报名'], ['获得', '取得'], ['获得', '得到'], ['取得', '得到'], ['优秀', '好']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['期中', '期末'], ['批评', '表扬'], ['成功', '失败'], ['笔试', '试题']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the scale (Stage 67)', () => {
    for (const [a, b] of [['千克', '公斤'], ['数', '数字'], ['加上', '加'], ['共', '一共'], ['大量', '多']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['克', '千克'], ['达到', '超过'], ['减', '加上'], ['够', '不够'], ['少量', '大量'], ['剩', '至少']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the tea stall (Stage 65)', () => {
    for (const [a, b] of [['味', '味道'], ['鲜', '新鲜'], ['零食', '小吃'], ['饼干', '零食'], ['咸', '盐']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['酸', '辣'], ['盐', '油'], ['果汁', '汽水'], ['茶叶', '饼干'], ['酸奶', '果汁']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the weather station (Stage 63)', () => {
    for (const [a, b] of [['气温', '温度'], ['降温', '降'], ['下降', '降'], ['低于', '低'], ['寒冷', '冷']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['低温', '高温'], ['低于', '高于'], ['寒冷', '暖和'], ['云', '阳光'], ['吹', '凉']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the breakfast stall (Stage 64)', () => {
    for (const [a, b] of [['早餐', '早饭'], ['餐厅', '饭馆'], ['小吃', '美食'], ['馒头', '包子'], ['厨师', '师傅']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['早餐', '晚餐'], ['餐厅', '厨房'], ['汤', '馒头'], ['刀', '烤'], ['倒', '垃圾']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the family badges (Stage 71)', () => {
    for (const [a, b] of [['父亲', '爸爸'], ['母亲', '妈妈'], ['父母', '父亲'], ['父女', '父亲'], ['儿童', '小朋友'], ['俩', '两'], ['兄弟', '弟弟']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['父女', '母女'], ['父子', '父女'], ['孙女', '孙子'], ['少年', '青年'], ['中年', '老年'], ['父亲', '母亲']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the interview (Stage 77)', () => {
    for (const [a, b] of [['毕业', '毕业生'], ['经验', '经历'], ['理想', '梦想'], ['职业', '工作'], ['将来', '以后']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['本科', '硕士'], ['招聘', '应聘'], ['专业', '职业'], ['面试', '能力'], ['经验', '能力']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the counter (Stage 78)', () => {
    for (const [a, b] of [['办公', '上班'], ['办理', '办事'], ['资料', '材料'], ['表格', '表'], ['符合', '适合'], ['抱歉', '对不起'], ['打扰', '麻烦']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['打印', '复印'], ['打印', '打印机'], ['部门', '办公'], ['申请', '证明'], ['正式', '符合'], ['抱歉', '打扰']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the magazine (Stage 79)', () => {
    for (const [a, b] of [['作者', '作家'], ['文章', '作文'], ['阅读', '读书'], ['不光', '不仅'], ['不仅', '不但']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['小说', '杂志'], ['读者', '作者'], ['内容', '重点'], ['既', '不仅'], ['幅', '篇'], ['存', '获取']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the two teams (Stage 80)', () => {
    for (const [a, b] of [['队', '球队'], ['打败', '赢'], ['参赛', '比赛'], ['奖', '奖金'], ['赢得', '获奖']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['打败', '输'], ['赢', '输'], ['队长', '教练'], ['排球', '乒乓球'], ['奖金', '鼓励']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the concert hall (Stage 81)', () => {
    for (const [a, b] of [['钢琴', '琴'], ['观看', '看'], ['兴奋', '激动'], ['厉害', '棒'], ['得意', '骄傲']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['歌手', '歌声'], ['观众', '演出'], ['台', '首'], ['弹', '喊'], ['激动', '厉害'], ['骄傲', '棒']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the jar of rain (Stage 96)', () => {
    for (const [a, b] of [['感动', '感人'], ['感受', '感觉'], ['人生', '一生'], ['信心', '自信'], ['困难', '难'], ['失去', '丢']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['感动', '感觉'], ['放弃', '失去'], ['幸福', '羡慕'], ['面对', '困难'], ['笨', '可惜'], ['院长', '爱心']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the theatre (Stage 82)', () => {
    for (const [a, b] of [['举办', '举行'], ['有趣', '好笑'], ['好笑', '幽默'], ['笑话', '开玩笑'], ['加入', '参加']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['部', '场'], ['话剧', '京剧'], ['话剧', '电视剧'], ['艺术', '动作'], ['活泼', '幽默'], ['活动', '加入']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the radio station (Stage 83)', () => {
    for (const [a, b] of [['收听', '听'], ['网址', '地址'], ['网页', '网站'], ['网购', '购物'], ['线上', '网上'], ['信息', '消息'], ['转发', '发送'], ['判断', '决定']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['线上', '线下'], ['记者', '听众'], ['网页', '网址'], ['网友', '网购'], ['密码', '扫码'], ['假', '真'], ['广播', '广告']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the wood on the wire (Stage 86)', () => {
    for (const [a, b] of [['大自然', '自然'], ['森林', '树林'], ['植物', '树'], ['鲜花', '花'], ['身', '身体'], ['亮', '光'], ['多数', '多']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['种:hsk4_0954', '种'], ['活', '死'], ['少见', '多数'], ['叶子', '棵'], ['生命', '保护'], ['落', '吸引']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the river (Stage 87)', () => {
    for (const [a, b] of [['海洋', '海'], ['江', '河'], ['地球', '世界'], ['减少', '降低'], ['增长', '增加']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['增加', '减少'], ['增长', '降低'], ['节约', '浪费'], ['江', '海洋'], ['污染', '环保'], ['扔', '桶']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the law office (Stage 90)', () => {
    for (const [a, b] of [['法', '法律'], ['管', '管理'], ['费', '费用'], ['看法', '意见'], ['对于', '对']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['支持', '反对'], ['接受', '拒绝'], ['免费', '收费'], ['律师', '法律'], ['尊重', '支持']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the echo in the wire (Stage 101)', () => {
    for (const [a, b] of [['由于', '因为'], ['因此', '所以'], ['使', '让'], ['将', '将要'], ['与', '和'], ['改变', '变化']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['由于', '因此'], ['原因', '引起'], ['由', '与'], ['加快', '将要'], ['直接', '正常'], ['乱', '改变']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the night dock (Stage 102)', () => {
    for (const [a, b] of [['夜', '夜晚'], ['仍', '仍然'], ['留', '留下'], ['进入', '入'], ['愉快', '高兴'], ['再次', '再']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['暂停', '继续'], ['星星', '夜'], ['暂时', '暂停'], ['流行', '热闹'], ['整', '再次'], ['约', '留']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the quiet line (Stage 97)', () => {
    for (const [a, b] of [['也许', '可能'], ['要是', '如果'], ['不管', '无论'], ['不必', '不用'], ['却', '然而'], ['尽管', '虽然']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['要是', '尽管'], ['通', '恐怕'], ['无法', '只好'], ['任何', '不论'], ['是否', '再说'], ['不必', '却']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the meeting (Stage 91)', () => {
    for (const [a, b] of [['小组', '组'], ['目标', '目的'], ['商量', '讨论'], ['提到', '提'], ['意见', '想法'], ['共同', '一起']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['任务', '目标'], ['计划', '目的'], ['提到', '建议'], ['建议', '决定'], ['考虑', '主意'], ['积极', '共同']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the canteen (Stage 92)', () => {
    for (const [a, b] of [['各', '各个'], ['食品', '食物'], ['缺', '缺少'], ['食堂', '餐厅'], ['适应', '习惯']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['适合', '适应'], ['各地', '各种'], ['社会', '民族'], ['提供', '缺'], ['食堂', '食物'], ['起到', '有着']]) expect(holds(a, b), a + b).toBe(false);
  });
  it('know the words of the meeting (Stage 100)', () => {
    for (const [a, b] of [['并且', '并'], ['并且', '而且'], ['连', '甚至'], ['尤其', '特别'], ['十分', '非常'], ['于是', '所以'], ['为:hsk4_0767', '是'], ['各位', '大家'], ['大家', '他们']]) expect(holds(a, b) && holds(b, a), a + b).toBe(true);
    for (const [a, b] of [['为:hsk4_0767', '为:hsk3_0373'], ['并且', '而'], ['多么', '竟然'], ['连', '尤其']]) expect(holds(a, b), a + b).toBe(false);
  });
});
