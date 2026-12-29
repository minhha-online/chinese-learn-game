// Paper cards for words: what they mean, how far they have come, and the picture inside each character.
import { tune } from '../config';
import { book, hanVietOf } from '../content/content';
import type { Both } from '../game/types';
import { learned } from '../game/progress';
import { RULES, T, V, save } from './play';
import { rich, svg } from './panel';

/** real: where the character comes from. Anything else is a memory trick, and says so. draw: SVG lines in a 100 by 100 box. */
interface Picture { draw: string; real: boolean; text: Both; /** The picture is of the whole word, and the text tells what it is made of. */ whole?: boolean }
const P = (draw: string, vi: string, en: string, real = true): Picture => ({ draw, real, text: V(vi, en) });
const W = (draw: string, vi: string, en: string): Picture => ({ ...P(draw, vi, en, false), whole: true });
/** The pictures of Stage 1. */
export const PICTURES: Record<string, Picture> = {
  人: P('<circle cx="50" cy="20" r="9"/><path d="M50 30V52L24 88M50 52L76 88"/>', 'một người đang đứng.', 'a person, standing.'),
  大: P('<circle cx="50" cy="15" r="9"/><path d="M12 38H88M50 25V54L22 90M50 54L78 90"/>', 'một người dang rộng hai tay: to thế này!', 'a person with arms spread wide: this big!'),
  口: P('<path d="M18 30Q50 14 82 30Q92 52 78 74Q50 92 22 74Q8 52 18 30ZM30 44Q50 36 70 44"/>', 'một cái miệng mở. Ngày nay khi nói, người ta gọi miệng là 嘴.', 'an open mouth. In speech today, people call a mouth 嘴.'),
  小: P('<path d="M50 18V40M26 52L20 66M74 52L80 66"/>', 'ba hạt bé tí.', 'three tiny grains.'),
  一: P('<path d="M14 50H86"/>', 'một que.', 'one stick.'),
  二: P('<path d="M24 34H76M14 68H86"/>', 'hai que.', 'two sticks.'),
  三: P('<path d="M22 24H78M27 50H73M12 78H88"/>', 'ba que.', 'three sticks.'),
  上: P('<path d="M12 76H88M50 76V44"/><circle cx="50" cy="30" r="5"/>', 'một dấu nằm trên vạch ngang.', 'a mark above a line.'),
  下: P('<path d="M12 24H88M50 24V56"/><circle cx="50" cy="70" r="5"/>', 'một dấu nằm dưới vạch ngang.', 'a mark below a line.'),
  日: P('<circle cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="4"/>', 'mặt trời có một chấm ở giữa. Ngày nay khi nói, mặt trời là 太阳.', 'the sun with a dot inside. In speech today, the sun is 太阳.'),
  月: P('<path d="M64 12A40 40 0 1 0 64 88A32 40 0 0 1 64 12Z"/>', 'trăng lưỡi liềm. Ngày nay khi nói, mặt trăng là 月亮.', 'a crescent moon. In speech today, the moon is 月亮.'),
  天: P('<path d="M16 10H84"/><circle cx="50" cy="26" r="8"/><path d="M14 46H86M50 35V58L24 92M50 58L76 92"/>', 'một người 大, phía trên đỉnh đầu là trời.', 'a person 大, and above the top of the head, the sky.'),
  水: P('<path d="M50 8Q40 30 50 50T50 92M28 26Q20 40 26 54M22 66Q16 76 20 88M72 26Q80 40 74 54M78 66Q84 76 80 88"/>', 'dòng nước chảy, hai bên là những giọt bắn ra.', 'a flowing stream with drops on both sides.'),
  睡: P('<path d="M10 40Q50 66 90 40M20 52L14 66M38 60L35 75M62 60L65 75M80 52L86 66"/>', 'con mắt ở bên trái, và mí mắt rủ xuống ở bên phải.', 'an eye on the left, and drooping lids on the right.'),
  喝: P('<path d="M12 36Q32 22 52 36Q58 56 46 70Q32 80 18 70Q6 56 12 36ZM94 24L62 50M94 24V46M94 24H74"/>', 'cái miệng ở bên trái. Phần bên phải chỉ cho biết âm đọc.', 'a mouth on the left. The right side only gives the sound.'),
  我: P('<path d="M58 8V70Q58 90 80 88M24 34H84M58 60L84 48M34 34V84L20 78M18 60L46 52"/>', 'ngày xưa vẽ một món vũ khí có răng cưa. Sau đó người ta mượn chữ này để nói “tôi”.', 'once a picture of a weapon with teeth. Later it was borrowed to say “I”.'),
  你: P('<circle cx="30" cy="20" r="9"/><path d="M30 30V56L14 88M30 56L44 88M58 48H88M78 36L90 48L78 60"/>', 'một người ở bên trái. Bên phải là 尔, tiếng xưa cũng nghĩa là “bạn”.', 'a person on the left. The right side, 尔, is an old word for “you”.'),
  要: P('<circle cx="50" cy="16" r="9"/><path d="M50 26V58L30 92M50 58L70 92M50 34L22 44L42 58M50 34L78 44L58 58"/>', 'ngày xưa vẽ một người chống hai tay vào eo. Sau đó mượn để nói “muốn”.', 'once a person with both hands on the waist. Later borrowed to say “want”.'),
  不: P('<path d="M12 24H88M50 24V88M50 42L22 66M50 42L78 66"/>', 'mầm cây bị chặn dưới mặt đất: không lên được! 不 + 要 = 不要.', 'a shoot stuck below the ground: it can not come up! 不 + 要 = 不要.', false),
  雨: P('<path d="M12 16H88M20 40Q50 22 80 40M30 54V66M50 50V62M70 54V66M30 78V90M50 74V86M70 78V90"/>', 'những giọt nước rơi từ trên trời.', 'drops falling from the sky.'),
  雪: P('<path d="M12 16H88M50 34V92M25 48L75 78M75 48L25 78"/>', 'phía trên là mưa 雨: tuyết cũng rơi từ trời xuống.', 'the top is rain 雨: snow falls from the sky too.'),
  学: P('<path d="M12 42L50 14L88 42M50 66V92M32 74H68"/><circle cx="50" cy="56" r="10"/>', 'một đứa trẻ 子 ngồi học dưới mái nhà.', 'a child 子 learning under a roof.'),
  四: P('<path d="M16 20H84M16 40H84M16 60H84M16 80H84"/>', 'ngày xưa viết bằng bốn vạch. Dễ nhầm quá, nên người ta đổi sang chữ khác.', 'once written as four lines. Too easy to miscount, so another character took over.'),
  十: P('<path d="M50 10V90"/><circle cx="50" cy="50" r="8"/>', 'ban đầu là một vạch đứng, sau có thêm một chấm ở giữa, rồi chấm dài ra thành vạch ngang.', 'at first one upright line, then a dot in the middle, and the dot grew into a line across.'),
  冷: P('<path d="M50 8V92M14 29L86 71M86 29L14 71M50 24L40 14M50 24L60 14M50 76L40 86M50 76L60 86"/>', 'hai chấm bên trái là băng. Phần bên phải cho biết âm đọc.', 'the two dots on the left are ice. The right side gives the sound.'),
  热: P('<path d="M50 8Q82 40 74 66Q68 90 50 90Q32 90 26 66Q22 50 38 34Q42 50 50 50Q58 34 50 8Z"/>', 'bốn chấm ở dưới là ngọn lửa.', 'the four dots at the bottom are a fire.'),
  家: P('<path d="M8 42L50 10L92 42M20 34V44M80 34V44"/><ellipse cx="48" cy="66" rx="24" ry="14"/><path d="M36 78V90M60 78V90M70 60Q82 56 82 66M26 58L18 54"/>', 'một con lợn 豕 dưới mái nhà 宀.', 'a pig 豕 under a roof 宀.'),
  女: P('<circle cx="50" cy="18" r="9"/><path d="M50 28Q40 48 50 66Q64 84 84 86M50 66Q36 84 18 86M24 46Q50 62 76 42"/>', 'một người phụ nữ ngồi, hai tay đan trước người.', 'a woman sitting with her arms crossed in front of her.'),
  男: P('<path d="M26 10H74V46H26ZM50 10V46M26 28H74M20 60H78Q78 82 62 92M48 50Q44 80 22 92"/>', 'ruộng 田 ở trên, sức lực 力 ở dưới: người làm đồng.', 'a field 田 above, strength 力 below: the one who works the field.'),
  好: P('<circle cx="34" cy="18" r="9"/><path d="M34 28Q26 50 36 66L52 88M36 66L16 88M20 44Q36 54 56 48"/><circle cx="72" cy="44" r="7"/><path d="M72 52V88M58 62H88"/>', 'người phụ nữ 女 bên đứa trẻ 子.', 'a woman 女 beside a child 子.'),
  字: P('<path d="M8 40L50 10L92 40"/><circle cx="50" cy="48" r="8"/><path d="M50 56V92M30 68H70"/>', 'đứa trẻ 子 dưới mái nhà 宀. Ngày xưa nghĩa là sinh con, rồi thành “chữ”: chữ này sinh ra chữ kia.', 'a child 子 under a roof 宀. Once it meant to bear a child, then “character”: one gives birth to the next.'),
  他: P('<circle cx="34" cy="18" r="9"/><path d="M34 28V56L18 90M34 56L48 90M62 40Q88 30 86 52Q84 70 74 66M66 28V74Q68 88 92 84"/>', 'một người 亻 ở bên trái. Phần bên phải là 也.', 'a person 亻 on the left. The right side is 也.'),
  她: P('<circle cx="34" cy="18" r="9"/><path d="M34 28Q26 50 36 66L50 88M36 66L16 88M20 44Q36 54 52 48M62 40Q88 30 86 52Q84 70 74 66M66 28V74Q68 88 92 84"/>', 'giống 他, nhưng người đổi thành phụ nữ 女. Cách viết riêng này mới có khoảng một trăm năm!', 'like 他, but the person became a woman 女. Writing it this way is only about a hundred years old!'),
  妈: P('<circle cx="24" cy="24" r="8"/><path d="M24 32V60L12 88M24 60L36 88M10 44H38M50 60Q52 40 74 40L80 24L92 34L86 46V88M54 60V88M54 64H84M50 60L42 74"/>', '女 cho biết nghĩa. 马 là con ngựa, đọc mǎ, ở đây chỉ cho biết âm.', '女 gives the meaning. 马 is a horse, said mǎ, and here it only gives the sound.'),
  爸: P('<path d="M34 10L16 32M66 10L84 32M74 26L22 58M26 26L78 58M30 66H70V80H30ZM30 66V92H78"/>', '父 ở trên là cha. 巴 đọc bā, ở dưới, chỉ cho biết âm.', '父 on top is father. 巴, said bā, below, only gives the sound.'),
  哥: P('<path d="M14 14H86M28 26H56V42H28ZM74 14V46M8 56H92M28 66H56V82H28ZM74 56V92"/>', 'hai chữ 可 chồng lên nhau. Ngày xưa là tiếng hát, sau mượn để gọi anh.', 'two 可, one on the other. Once it meant song; later it was borrowed for an older brother.'),
  弟: P('<path d="M50 8V92M26 26H74Q74 42 50 44Q26 46 26 60H74Q74 76 54 78"/>', 'sợi dây quấn quanh cái cọc theo thứ tự, vòng sau vòng trước. Em thì đến sau!', 'a cord wound around a stake in order, one turn after another. The younger one comes later!'),
  姐: P('<circle cx="28" cy="20" r="9"/><path d="M28 30V60L14 90M28 60L42 90M12 44H44M60 20H86V80H60ZM60 40H86M60 60H86M52 80H94"/>', '女 cho biết là con gái. 且 bên phải cho biết âm.', '女 says she is a girl. 且 on the right gives the sound.'),
  妹: P('<circle cx="28" cy="38" r="8"/><path d="M28 46V68L16 90M28 68L40 90M14 56H42M56 26H92M50 46H96M74 12V92M74 48L54 76M74 48L94 76"/>', '女 cho biết là con gái. 未 bên phải cho biết âm.', '女 says she is a girl. 未 on the right gives the sound.'),
  爱: P('<path d="M50 88Q10 60 12 36Q16 16 34 18Q46 20 50 34Q54 20 66 18Q84 16 88 36Q90 60 50 88Z"/>', 'chữ xưa là 愛, có trái tim 心 ở giữa. Chữ ngày nay thay bằng 友, người bạn.', 'the old form is 愛, with a heart 心 inside. Today a friend 友 stands there instead.'),
  谢: P('<path d="M12 24Q30 12 48 24Q54 42 42 54L30 66L28 54Q8 46 12 24ZM60 44Q88 30 88 60M58 88L74 60L90 88"/>', '讠 bên trái là lời nói: cảm ơn thì phải nói ra! Phần 射 cho biết âm.', '讠 on the left is speech: thanks must be spoken! The part 射 gives the sound.'),
  是: P('<circle cx="50" cy="26" r="16"/><path d="M50 2V6M22 26H28M72 26H78M14 54H86M50 54V88M50 70H74M30 66L14 92M26 80L88 92"/>', 'mặt trời 日 ở trên cao, ai cũng thấy: đúng là nó!', 'the sun 日 up high, plain for all to see: that is it!', false),
  吃: P('<path d="M10 34Q30 20 50 34Q56 54 44 68Q30 78 16 68Q4 54 10 34ZM66 14L54 36M58 28H92M58 48H88L60 76Q56 90 72 90H92V78"/>', 'cái miệng 口 ở bên trái. Phần bên phải 乞 cho biết âm.', 'a mouth 口 on the left. The right side 乞 gives the sound.'),
  茶: P('<path d="M10 20H90M34 8V32M66 8V32M50 34L14 62M50 34L86 62M26 66H74M50 54V94M44 76L28 90M56 76L72 90"/>', 'lá 艹 ở trên, cây 木 ở dưới, một người 人 đứng giữa hái trà.', 'leaves 艹 above, a tree 木 below, and a person 人 in the middle picking tea.', false),
  包: P('<path d="M50 14Q86 22 86 56Q84 88 50 88Q16 88 14 56Q14 22 50 14ZM50 14Q44 6 50 4Q56 6 50 14"/><circle cx="50" cy="54" r="12"/>', 'ngày xưa vẽ một em bé được bọc kín bên trong. 包 là bọc: bánh bao thì bọc nhân!', 'once a picture of a baby wrapped up inside. 包 is to wrap: a bun wraps its filling!'),
  鸡: P('<circle cx="62" cy="28" r="14"/><path d="M76 28L92 34L76 38M54 14L50 4M62 13V3M70 14L76 6M50 36Q14 40 12 66Q30 84 58 74Q76 66 72 40M36 78V94M54 76V94"/>', '鸟 bên phải là con chim: 鸡 là gà. 蛋 là trứng, ghép lại là trứng gà.', '鸟 on the right is a bird: 鸡 is a chicken. 蛋 is an egg.'),
  买: P('<path d="M12 14H88V40H12ZM38 14V40M62 14V40M50 48Q82 50 78 74Q64 88 50 88Q36 88 22 74Q18 50 50 48ZM50 48V88M36 52L34 84M64 52L66 84"/>', 'chữ xưa là 買: cái lưới ở trên, vỏ sò 贝 ở dưới. Ngày xưa vỏ sò là tiền!', 'the old form is 買: a net above, a shell 贝 below. Long ago shells were money!'),
  卖: P('<path d="M50 4V26M36 14H64M12 34H88V52H12ZM38 34V52M62 34V52M50 58Q80 60 76 78Q64 92 50 92Q36 92 24 78Q20 60 50 58ZM50 58V92"/>', '买 mà đội thêm 十 trên đầu là 卖: có tới mười món thì đem bán!', '买 with a 十 on its head is 卖: with ten of a thing, you sell!', false),
  个: P('<circle cx="50" cy="16" r="9"/><path d="M50 26L16 56M50 26L84 56M50 46V92"/>', 'một người 人 cầm một cái que chỉ từng thứ mà đếm: một cái, hai cái...', 'a person 人 with a stick, pointing and counting: one of them, two of them...', false),
  两: P('<path d="M10 14H90M18 30V92M18 30H82V92M50 14V30M36 42V54L26 74M36 54L46 74M64 42V54L54 74M64 54L74 74"/>', 'hai người 人 ngồi chung một khung. 两 là hai khi đếm đồ vật: 两个.', 'two people 人 share one frame. 两 is two when you count things: 两个.', false),
  五: P('<path d="M14 14H86M14 86H86M24 14L76 86M76 14L24 86"/>', 'ngày xưa là hai vạch, ở giữa bắt chéo nhau.', 'once two lines with a cross between them.'),
  六: P('<path d="M50 8V22M12 44L50 22L88 44M28 44V90M72 44V90"/>', 'ngày xưa vẽ một túp lều, rồi mượn để viết số sáu.', 'once a picture of a hut, later borrowed for the number six.'),
  七: P('<path d="M12 46H88M50 10V90"/>', 'ngày xưa là hai vạch cắt nhau. Dễ nhầm với 十, nên người ta uốn cong cái đuôi.', 'once two lines that cut each other. It looked like 十, so its tail was bent.'),
  八: P('<path d="M38 20Q36 60 12 88M62 20Q64 60 88 88"/>', 'một thứ chia làm hai nửa rời nhau, rồi mượn để viết số tám.', 'a thing split into two halves, later borrowed for the number eight.'),
  九: P('<path d="M30 8Q34 50 12 86M14 34H66V74Q68 88 90 84V70"/>', 'ngày xưa vẽ một cánh tay gập lại, rồi mượn để viết số chín.', 'once a bent arm, later borrowed for the number nine.'),
  百: P('<path d="M12 12H88M50 12L40 30M24 32H76V90H24ZM24 60H76"/>', '白 bái cho biết âm. Thêm một vạch 一 ở trên: một trăm.', '白, said bái, gives the sound. One line 一 on top: one hundred.'),
  钱: P('<circle cx="50" cy="50" r="38"/><path d="M36 36H64V64H36Z"/>', '钅 bên trái là kim loại: đồng tiền đúc. 戋 bên phải cho biết âm.', '钅 on the left is metal: coins. 戋 on the right gives the sound.'),
  块: P('<path d="M16 78L24 40L50 24L80 36L88 74L60 88ZM24 40L52 52L80 36M52 52L60 88"/>', '土 bên trái là đất: ban đầu là một cục đất, giờ là một miếng, một đồng.', '土 on the left is earth: first a lump of earth, now a piece, or one yuan.'),
  多: P('<path d="M46 6L20 30M38 14H66Q60 40 22 50M40 26L50 36M54 46L24 74M44 56H78Q70 86 18 96M44 68L56 80"/>', '多 là nhiều: hai miếng 夕 chồng lên nhau. 少 là ít. Nhiều hay ít? Bao nhiêu!', '多 is many: two 夕, one on the other. 少 is few. Many or few? How many!'),
  太: P('<circle cx="50" cy="12" r="8"/><path d="M10 34H90M50 20V48L20 86M50 48L80 86"/><circle cx="50" cy="82" r="6"/>', '大 là to, thêm một chấm nữa: to quá!', '大 is big, and one dot more: too big!'),
  贵: P('<path d="M50 6V34M26 12H74V26H26ZM10 38H90M50 44Q80 46 76 70Q64 84 50 84Q36 84 24 70Q20 46 50 44ZM50 44V84M36 48L34 80M64 48L66 80"/>', '贝 ở dưới là vỏ sò, tiền ngày xưa: thứ này tốn nhiều vỏ sò lắm!', '贝 below is a shell, the money of old: this one costs many shells!'),
  便: P('<circle cx="26" cy="20" r="9"/><path d="M26 30V60L12 92M26 60L40 92M52 40L74 22L96 40M58 40V90H90V40M74 58V74"/>', 'một người 亻 tìm được món hời dưới mái nhà 宀. 便 thường đọc là biàn, chỉ trong từ này mới đọc là pián.', 'a person 亻 finds a bargain under a roof 宀. 便 is mostly said biàn, and only in this word pián.', false),
  // Stage 7, Who Ate the Egg?
  猫: P('<path d="M22 44L18 10L40 26M78 44L82 10L60 26M40 26Q50 23 60 26M22 44Q14 84 50 88Q86 84 78 44M36 50V56M64 50V56M50 64V70M8 58L26 62M8 74L26 70M92 58L74 62M92 74L74 70"/>', '犭 bên trái là con thú. Phần bên phải 苗 đọc miáo, nghe như tiếng mèo kêu, và cho biết âm.', '犭 on the left is an animal. The right side 苗, said miáo like a miaow, gives the sound.'),
  狗: P('<path d="M28 26Q8 26 12 60Q22 64 28 44M72 26Q92 26 88 60Q78 64 72 44M28 26Q50 12 72 26V56Q70 86 50 88Q30 86 28 56ZM40 42V47M60 42V47M44 62H56L50 68ZM50 68V76"/>', '犭 bên trái là con thú, giống chữ con mèo. Phần bên phải 句 cho biết âm.', '犭 on the left is an animal, as in the cat. The right side 句 gives the sound.'),
  桌: P('<path d="M8 34H92V46H8ZM18 46V92M82 46V92M50 34V14M50 22H66"/>', '木 ở dưới là gỗ. Phần trên là 卓, “cao”: đồ gỗ đứng cao!', '木 below is wood. The top comes from 卓, “tall”: wood that stands tall!'),
  椅: P('<path d="M28 8V92M28 54H76V92M28 54V60M28 20H34M28 34H34M76 54L70 48H28"/>', '木 bên trái là gỗ. Phần bên phải 奇 cho biết âm.', '木 on the left is wood. The right side 奇 gives the sound.'),
  在: P('<path d="M10 88H90M50 88V34M50 50L30 34M50 60L70 44"/><circle cx="50" cy="22" r="10"/>', '土 là đất: ở yên một chỗ trên mặt đất. Phần còn lại 才 cho biết âm.', '土 is the ground: to be in one place on it. The rest, 才, gives the sound.'),
  里: P('<path d="M20 10H80V52H20ZM50 10V52M20 31H80M50 52V88M26 70H74M12 88H88"/>', 'ruộng 田 trên đất 土: một ngôi làng. Sau này chữ dùng thay cho 裡, “bên trong”.', 'a field 田 on the earth 土: a village. Later it took over from 裡, “inside”.'),
  外: P('<path d="M10 90V24L44 10V90M44 90H10M36 50V56M58 90H94"/><circle cx="74" cy="34" r="8"/><path d="M74 42V66L64 88M74 66L84 88M60 52L88 56"/>', '夕 là buổi tối, 卜 như một người đứng bên cạnh: tối rồi mà còn ở ngoài!', '夕 is evening, and 卜 looks like someone standing beside it: evening, and still outside!', false),
  杯: P('<path d="M20 20H72L64 86H28ZM72 34Q94 36 88 54Q84 66 68 64M36 10Q42 4 36 -2M54 10Q60 4 54 -2"/>', '木 bên trái là gỗ: chiếc cốc ngày xưa. 不 bên phải cho biết âm.', '木 on the left is wood: a cup of old. 不 on the right gives the sound.'),
  有: P('<path d="M8 30H92M46 6Q40 48 12 74M36 48H78V92M36 48V92M36 62H78M36 76H78"/>', 'một bàn tay cầm miếng thịt 月: có rồi!', 'a hand holding a piece of meat 月: got it!'),
  没: P('<path d="M8 40Q22 30 36 40T64 40T92 40M8 58Q22 48 36 58T64 58T92 58M42 30V10M42 10L54 22M50 72V90M42 82L50 90L58 82"/>', '氵 là nước: ban đầu nghĩa là chìm xuống nước. Chìm mất rồi thì không còn gì!', '氵 is water: first it meant to sink. What has sunk is no longer there!'),
  东: P('<path d="M50 4V96M50 18Q88 30 80 56Q74 78 50 82Q26 78 20 56Q12 30 50 18ZM22 44H78M22 60H78M38 10L62 10M38 90L62 90"/>', 'chữ xưa 東 vẽ cái túi buộc hai đầu, rồi mượn để nói “phía đông”. 东西 là đồ vật.', 'the old form 東 was a bag tied at both ends, later borrowed for “east”. 东西 is a thing.'),
  这: P('<circle cx="34" cy="16" r="8"/><path d="M34 24V56L22 88M34 56L48 88M34 36L58 46L62 74M56 68L62 76L70 68M52 88H90"/>', '辶 là bước đi: bước tới tận nơi, ngay ĐÂY!', '辶 is walking: walk right up to it, HERE!', false),
  那: P('<circle cx="20" cy="50" r="7"/><path d="M20 57V80L12 94M20 80L28 94M20 64L46 48M56 42L64 36M70 32L78 27M78 10H94V26H78ZM72 26H98"/>', 'ngày xưa là tên một vùng đất xa, rồi người ta mượn để nói “kia”.', 'once the name of a land, later borrowed to say “that”.'),
  谁: P('<path d="M50 36Q34 34 34 20Q36 6 50 6Q66 6 66 20Q66 30 56 34Q50 38 50 48M50 58V62M14 92Q14 72 30 72Q42 72 44 92M56 92Q58 72 70 72Q86 72 86 92"/>', '讠 bên trái là lời nói: mở miệng hỏi. 隹 bên phải cho biết âm.', '讠 on the left is speech: open your mouth and ask. 隹 on the right gives the sound.'),
  什: P('<circle cx="28" cy="18" r="9"/><path d="M28 28V58L14 90M28 58L42 90M72 24V84M50 54H94"/>', 'người 亻 và 十, mười: ban đầu là một nhóm mười người. Sau mượn để hỏi “cái gì”.', 'a person 亻 and 十, ten: first a group of ten. Later borrowed to ask “what”.'),
  哪: P('<path d="M8 36H40V72H8ZM64 34Q52 32 52 20Q54 8 68 8Q82 10 82 22Q80 34 68 40V56M68 68V72"/>', '口 là cái miệng, thêm vào 那 “kia” thành câu hỏi: cái nào, chỗ nào?', '口 is a mouth. Added to 那, “that”, it makes a question: which one, which place?'),
  吗: P('<path d="M8 36H40V72H8ZM64 34Q52 32 52 20Q54 8 68 8Q82 10 82 22Q80 34 68 40V56M68 68V72M50 88H90"/>', '口 là cái miệng: thêm vào cuối câu để hỏi. 马 chỉ cho biết âm.', '口 is a mouth: put it at the end to ask. 马 only gives the sound.'),
  了: P('<path d="M20 74Q50 94 80 74M12 66H88M32 42L38 46M58 52L64 48M46 58L50 54"/><circle cx="50" cy="28" r="4"/>', 'như chữ con 子 mà mất hai tay: xong rồi, buông tay thôi!', 'like a child 子 with no arms: all done, hands down!', false),
  知: P('<path d="M6 78L48 20M48 20L30 26M48 20L46 40M12 60L22 66M58 46H92V80H58Z"/>', 'mũi tên 矢 và cái miệng 口: biết rồi thì nói trúng ngay như tên bắn!', 'an arrow 矢 and a mouth 口: who knows, hits the mark when they speak!'),
  问: P('<path d="M12 94V10H88V94M34 44H66V76H34Z"/>', 'cái miệng 口 ở giữa cánh cửa 门: ghé vào hỏi! 门 cũng cho biết âm.', 'a mouth 口 in a door 门: someone asking! 门 gives the sound too.'),
  说: P('<path d="M10 44Q10 22 34 22Q56 22 56 44Q56 62 34 64L20 78L22 60Q10 56 10 44ZM68 30Q78 42 68 56M80 20Q96 42 80 66"/>', '讠 bên trái là lời nói. Phần bên phải là 兑.', '讠 on the left is speech. The right side is 兑.'),
  对: P('<path d="M10 52L32 74L90 16"/>', '又 và 寸 đều là hình bàn tay: hai bàn tay khớp nhau, đúng rồi!', '又 and 寸 are both hands: two hands that match, just right!', false),
  // Lightning Workshop: words that snap together, then single characters.
  电话: W('<path d="M14 40Q14 14 50 14Q86 14 86 40L70 46L66 32H34L30 46ZM26 86L34 50H66L74 86Z"/><circle cx="50" cy="68" r="10"/>', '电 điện + 话 lời nói: lời nói chạy bằng điện. Tiếng Việt cũng gọi là điện thoại!', '电 electric + 话 speech: speech that runs on electricity.'),
  电视: W('<path d="M10 26H90V80H10ZM34 8L50 26L66 8M26 80L20 92M74 80L80 92"/><path d="M28 54Q50 34 72 54Q50 74 28 54Z"/>', '电 điện + 视 nhìn (như thị giác): nhìn bằng điện.', '电 electric + 视 to see: seeing by electricity.'),
  电脑: W('<path d="M16 12H84V64H16ZM40 64V78M60 64V78M8 90H92L84 78H16Z"/><path d="M34 44Q26 28 42 26Q50 18 60 26Q74 30 66 46Q50 54 34 44M50 24V48"/>', '电 điện + 脑 não: bộ não chạy bằng điện.', '电 electric + 脑 brain: a brain that runs on electricity.'),
  电影: W('<path d="M36 12H94V62H36ZM6 74L36 50M6 74L36 92"/><circle cx="66" cy="28" r="7"/><path d="M66 35V46L56 58M66 46L76 58M52 40L80 34"/>', '电 điện + 影 bóng: những cái bóng bằng điện. Tiếng Việt: điện ảnh!', '电 electric + 影 shadow: electric shadows. That is a film!'),
  好看: W('<path d="M8 40Q50 4 92 40Q50 76 8 40Z"/><circle cx="50" cy="40" r="12"/><path d="M30 84Q50 98 70 84"/>', '好 tốt + 看 nhìn: nhìn thấy thích. Đẹp, hoặc phim hay.', '好 good + 看 to look: good to look at.'),
  好听: W('<path d="M36 74V18L82 8V62"/><circle cx="26" cy="76" r="10"/><circle cx="72" cy="64" r="10"/>', '好 tốt + 听 nghe: nghe thấy thích.', '好 good + 听 to listen: good to listen to.'),
  说话: W('<path d="M8 14H70V52H36L20 68V52H8ZM80 34H94V74H84V88L68 74H40V62"/>', '说 nói + 话 lời: nói ra lời. Hai chữ đều có 讠, lời nói.', '说 to speak + 话 words: to talk. Both have 讠, speech.'),
  打电话: W('<path d="M10 30Q10 10 40 10Q70 10 70 30L58 36L54 24H26L22 36ZM18 74L26 40H54L62 74Z"/><path d="M92 34L60 58M92 52L66 66M94 70L66 76"/>', '打 đánh, có bàn tay 扌. Tay bấm số 电话: gọi điện!', '打 is really “to hit”, with a hand 扌 on the left. A hand at the 电话: to call!'),
  飞机: W('<path d="M50 8Q58 16 58 36L94 56V66L58 56V76L70 86V92L50 88L30 92V86L42 76V56L6 66V56L42 36Q42 16 50 8Z"/>', '飞 bay + 机 máy: máy biết bay.', '飞 to fly + 机 machine: a machine that flies.'),
  火车: W('<path d="M8 40H64V74H8ZM64 24H90V74H64ZM18 40V20H32V40"/><circle cx="24" cy="80" r="9"/><circle cx="48" cy="80" r="9"/><circle cx="78" cy="80" r="9"/>', '火 lửa + 车 xe: ngày xưa tàu chạy bằng lửa đốt than!', '火 fire + 车 vehicle: the first trains ran on fire.'),
  饭店: W('<path d="M14 44H86Q82 80 50 80Q18 80 14 44ZM36 88H64M34 32Q28 24 34 16M50 32Q44 24 50 16M66 32Q60 24 66 16"/>', '饭 cơm + 店 cửa hàng: nơi bán cơm.', '饭 meals + 店 shop: a place that sells meals.'),
  电影院: W('<path d="M8 34L50 8L92 34V92H8ZM22 44H78V70H22ZM22 84H78"/>', '电影 phim + 院 viện, như bệnh viện: tòa nhà để xem phim.', '电影 film + 院 a public building: a house for films.'),
  看: P('<path d="M10 28Q50 4 90 28M14 58Q50 30 86 58Q50 86 14 58Z"/><circle cx="50" cy="58" r="10"/>', 'bàn tay 手 che trên con mắt 目 để nhìn xa. Khán giả là người xem!', 'a hand 手 over an eye 目, looking far.'),
  听: P('<path d="M30 60Q18 14 54 12Q88 14 78 48Q72 62 62 70Q58 92 40 86M42 46Q42 28 56 30Q68 34 60 48Q50 54 54 64"/>', 'xưa viết là 聽, bên trong có cái tai 耳. Thính giả là người nghe!', 'the old form is 聽, with an ear 耳 inside. Today it is written shorter, with 口.'),
  车: P('<path d="M50 6V94M26 38H74V62H26Z"/><path d="M12 24V76M88 24V76M12 50H26M74 50H88"/>', 'chữ xưa là 車: cỗ xe nhìn từ trên xuống, hai bên là bánh xe.', 'the old form is 車: a cart seen from above, with a wheel on each side.'),
  开: P('<path d="M10 10V90M90 10V90M10 14L38 24V84L10 90M90 14L62 24V84L90 90M38 50H62"/>', 'chữ xưa là 開: hai tay kéo then cửa. Mở cửa, mở máy, và cả lái xe!', 'the old form is 開: two hands lift the bar of a gate. To open, to turn on, and to drive!'),
  书: P('<path d="M12 22Q32 12 50 24Q68 12 88 22V82Q68 72 50 84Q32 72 12 82ZM50 24V84M24 36L40 38M24 50L40 52M60 38L76 36M60 52L76 50"/>', 'chữ xưa là 書: bàn tay cầm bút lông đang viết. Hán Việt là thư, như thư viện.', 'the old form is 書: a hand with a brush, writing.'),
  // Stage 6, The Stuck Day.
  早: P('<circle cx="50" cy="32" r="20"/><path d="M50 2V6M18 32H12M88 32H82M16 66H84M50 54V94"/>', 'mặt trời 日 vừa nhô lên khỏi ngọn cỏ: còn sớm!', 'the sun 日 has just cleared the tip of the grass: it is early!', false),
  晚: P('<path d="M12 28H38V76H12ZM12 52H38M88 18A34 34 0 1 0 90 78A26 34 0 0 1 88 18Z"/>', 'mặt trời 日 ở bên trái. 免 bên phải cho biết âm.', 'the sun 日 on the left. 免 on the right gives the sound.'),
  起: P('<circle cx="46" cy="14" r="8"/><path d="M46 22L40 50L18 62M40 50L58 66L52 92M42 30L64 40L74 30M42 30L24 42"/>', '走 bên trái là đi, chạy: bật dậy! 己 cho biết âm. 起 + 床 cái giường = 起床.', '走 on the left is to walk or run: up you get! 己 gives the sound. 起 + 床 a bed = 起床.'),
  中: P('<path d="M50 4V96M22 34H78V64H22ZM50 8Q72 4 84 14Q72 22 50 20"/>', 'một cây cờ cắm ngay chính giữa.', 'a flagpole right through the middle.'),
  午: P('<path d="M50 6V94M38 12Q50 2 62 12V34Q54 44 54 52M38 12V34Q46 44 46 52M20 60H80M26 60Q28 90 50 94Q72 90 74 60"/>', 'ngày xưa vẽ cái chày, sau mượn để ghi giờ Ngọ: 12 giờ trưa.', 'once a picture of a pestle, later borrowed for the hour of noon.'),
  饭: P('<path d="M16 48H84Q82 82 50 86Q18 82 16 48ZM24 48Q30 26 50 26Q70 26 76 48M40 18Q36 12 40 6M58 18Q54 12 58 6"/>', '饣 bên trái là đồ ăn. 反 bên phải cho biết âm.', '饣 on the left is food. 反 on the right gives the sound.'),
  点: P('<circle cx="50" cy="50" r="40"/><path d="M50 50V22M50 50L70 60"/><circle cx="50" cy="50" r="4"/>', 'chữ xưa là 點: 黑 là đen, 占 cho biết âm. Một chấm đen, rồi một điểm giờ trên đồng hồ.', 'the old form is 點: 黑 is black, 占 gives the sound. A black dot, then a point on the clock.'),
  半: P('<path d="M50 14V94M50 40Q18 38 16 62Q18 84 44 86M50 40Q82 38 84 62Q82 84 56 86M24 30L12 10M76 30L88 10"/>', 'con bò 牛 bị chia đôi 八: một nửa.', 'an ox 牛 divided 八 in two: a half.'),
  现: P('<path d="M10 24H40M10 50H40M8 78H42M25 24V78M58 30Q74 14 92 30Q74 46 58 30ZM68 50L56 84M80 50V78Q82 86 94 82"/><circle cx="75" cy="30" r="5"/>', '王 là viên ngọc 玉. 见 là thấy, và cũng cho biết âm: ánh ngọc hiện ra ngay trước mắt.', '王 is a piece of jade 玉. 见 is to see, and gives the sound: the gleam appears before your eyes.'),
  班: P('<path d="M8 20H34M8 48H34M6 78H36M21 20V78M64 20H92M64 48H92M62 78H94M78 20V78M54 12Q54 60 42 90M42 24L46 34"/>', 'con dao 刂 chia đôi hai viên ngọc 王: chia nhóm, chia ca làm việc.', 'a knife 刂 parts two pieces of jade 王: to split into groups, and into shifts.'),
  忙: P('<path d="M30 40Q12 14 6 38Q6 58 30 82Q54 58 54 38Q48 14 30 40ZM64 22L78 12M64 48H94M68 74L82 86"/>', '忄 bên trái là trái tim: tim đập thình thịch vì bận! 亡 cho biết âm.', '忄 on the left is a heart, beating fast! 亡 gives the sound.'),
  来: P('<path d="M50 6V94M50 30Q30 28 22 14M50 30Q70 28 78 14M50 52Q26 50 16 34M50 52Q74 50 84 34M50 70L24 92M50 70L76 92"/>', 'ngày xưa vẽ một cây lúa mì, sau mượn để nói “đến”.', 'once a picture of a wheat plant, later borrowed to say “come”.'),
  去: P('<circle cx="44" cy="14" r="8"/><path d="M44 22L40 48L24 66M40 48L56 66M44 30L62 40M10 84H60M64 84H92M80 72L92 84L80 96"/>', 'một người rời khỏi mặt đất 土 và đi mất.', 'someone leaves the ground 土 behind, and is off.', false),
  昨: P('<path d="M10 24H38V80H10ZM10 52H38M90 30Q60 20 58 50Q60 78 90 72M90 30L78 22M90 30L80 42"/>', '日 bên trái là ngày. 乍 bên phải cho biết âm.', '日 on the left is a day. 乍 on the right gives the sound.'),
  今: P('<path d="M8 46L50 10L92 46M34 46H66M32 66H70L56 92"/>', 'một người 人 đứng dưới mái nhà, ngay lúc này: hôm nay.', 'a person 人 under a roof, right at this moment: today.', false),
  明: P('<circle cx="28" cy="50" r="18"/><path d="M28 20V24M28 76V80M4 50H2M86 22A32 32 0 1 0 88 78A26 32 0 0 1 86 22Z"/>', 'mặt trời 日 và mặt trăng 月 cùng tỏa sáng. Trăng lặn, mặt trời mọc: ngày mai.', 'the sun 日 and the moon 月 shine together. The moon goes, the sun comes: tomorrow.'),
  // The Boss (Stage 8)
  再见: W('<path d="M10 40Q50 6 90 40Q50 74 10 40Z"/><circle cx="50" cy="40" r="11"/><path d="M42 62V74Q38 88 22 92M58 62V84Q60 92 82 88V80"/>', '再 lại + 见 gặp: “gặp lại nhé!” Chữ xưa của 见 là 見: con mắt 目 trên một người.', '再 again + 见 to see: “see you again!” The old form of 见 is 見: an eye 目 on top of a person.'),
  // Stage 9, The Empty Seat
  牛奶: W('<path d="M34 10H66V26L76 42V92H24V42L34 26Z"/><path d="M24 58H76M36 72Q50 82 64 72"/>', '牛 con bò + 奶 sữa. 奶 có 女, người phụ nữ, ở bên trái; 乃 bên phải cho biết âm.', '牛 cow + 奶 milk. 奶 has 女, a woman, on the left; 乃 on the right gives the sound.'),
  苹果: W('<path d="M50 32Q26 18 16 42Q10 74 38 92Q50 86 62 92Q90 74 84 42Q74 18 50 32ZM50 32Q48 16 58 6M58 14Q74 4 82 14Q70 24 58 14"/>', '苹 có 艹, cỏ cây, ở trên + 果 quả trên cây.', '苹 has 艹, plants, on top + 果 a fruit on a tree.'),
  水果: W('<path d="M50 40Q32 28 22 46Q18 72 40 88Q50 84 60 88Q82 72 78 46Q68 28 50 40ZM50 40V22M12 18L6 32M88 18L94 32M50 6V10"/>', '水 nước + 果 quả: thứ quả mọng nước!', '水 water + 果 fruit of a tree: juicy fruit!'),
  喜欢: W('<path d="M50 88Q10 60 12 36Q16 16 34 18Q46 20 50 34Q54 20 66 18Q84 16 88 36Q90 60 50 88ZM36 48V52M64 48V52M38 62Q50 72 62 62"/>', '喜 vui + 欢 mừng: thấy vui thì là thích.', '喜 joy + 欢 merry: what gives you joy, you like.'),
  // Stage 9, the feast. 饭, 多 and 点 have theirs above.
  米饭: W('<path d="M14 50H86Q82 86 50 88Q18 86 14 50ZM22 50Q26 24 50 24Q74 24 78 50M40 38V42M52 34V38M62 40V44"/>', '米 hạt gạo: mấy hạt nhỏ quanh một cái cây 木 + 饭 bữa ăn.', '米 grains of rice: small grains around a plant 木 + 饭 a meal.'),
  面包: W('<path d="M12 56Q12 30 50 30Q88 30 88 56V74H12ZM32 34L26 50M52 32L46 48M72 36L66 52"/>', '面 bột mì + 包 bọc. 面包 là bánh mì, đảo lại thành 包子 là bánh bao!', '面 flour + 包 to wrap. 面包 is bread; do not mix it up with 包子, a bun!'),
  面条儿: W('<path d="M14 52H86Q82 86 50 88Q18 86 14 52ZM26 52Q30 30 38 52Q44 28 52 52Q58 30 66 52M58 8L70 50M72 8L78 50"/>', '面 bột mì + 条 sợi dài + 儿 uốn lưỡi ở cuối.', '面 flour + 条 a long strip + 儿, a curl of the tongue at the end.'),
  饺子: W('<path d="M10 62Q50 10 90 62Q50 82 10 62ZM26 50L30 60M42 42L44 54M58 42L56 54M74 50L70 60"/>', '饣 đồ ăn + 交 cho biết âm. 子 chỉ là cái đuôi, như trong 包子.', '饣 food + 交, which gives the sound. 子 is only a tail, as in 包子.'),
  菜: P('<path d="M10 62H90Q80 86 50 86Q20 86 10 62ZM30 62Q16 40 34 30Q46 42 38 62M50 62Q42 30 56 20Q68 34 60 62M70 62Q70 46 84 38"/>', '艹 cây cỏ ở trên; 采 hái ở dưới, cũng cho biết âm. Rau hái về thành món ăn!', '艹 plants on top; 采 to pick below, which gives the sound too. Picked greens become a dish!'),
  做: P('<circle cx="30" cy="18" r="9"/><path d="M30 28V60M30 38L58 48M30 60L18 90M30 60L42 90M52 52H92Q90 74 72 76Q54 74 52 52M62 42V34M74 42V32M84 42V34"/>', '亻 là một người. Có người bắt tay vào thì việc mới được làm!', '亻 is a person. Nothing gets made until somebody sets to work!', false),
  少: P('<path d="M50 14V34M28 40L22 54M72 40L78 54M66 62L30 90"/>', '小 nhỏ, thêm một nét gạt đi: đã nhỏ lại còn bớt, thế là ít.', '小 small, and one more stroke sweeps some away: little is left.', false),
  些: P('<circle cx="30" cy="36" r="11"/><circle cx="58" cy="30" r="11"/><circle cx="72" cy="54" r="11"/><path d="M26 74H74M14 90H86"/>', '此 ở trên, 二 hai ở dưới: không chỉ một, mà là một vài.', '此 on top, 二 two below: not just one, but some.', false),
  一点儿: W('<circle cx="50" cy="42" r="9"/><path d="M22 76L18 86M42 76L40 86M60 76L62 86M80 76L84 86"/>', '一 một + 点 chấm + 儿 uốn lưỡi: chỉ một chấm thôi, một chút.', '一 one + 点 dot + 儿, a curl of the tongue: just a dot, a little.'),
  一些: W('<circle cx="30" cy="36" r="11"/><circle cx="58" cy="30" r="11"/><circle cx="72" cy="54" r="11"/><path d="M26 74H74M14 90H86"/>', '一 một + 些 vài. 些 có 二 hai ở dưới: hơn một cái rồi.', '一 one + 些 some. 些 has 二 two below: already more than one.'),
  坐: P('<circle cx="28" cy="24" r="8"/><circle cx="72" cy="24" r="8"/><path d="M28 34V58H42M72 34V58H58M50 30V84M12 84H88M30 64H70"/>', 'hai người 人人 ngồi trên đất 土.', 'two people 人人 sitting on the ground 土.'),
  都: P('<circle cx="24" cy="34" r="8"/><circle cx="50" cy="26" r="8"/><circle cx="76" cy="34" r="8"/><path d="M12 62Q14 44 24 44Q36 44 36 62M38 56Q40 36 50 36Q60 36 62 56M64 62Q66 44 76 44Q88 44 88 62M10 74H90V90H10Z"/>', '阝 bên phải là một thành phố. Cả thành phố, tất cả đều ở đó!', '阝 on the right is a town. The whole town, all of them!', false),
};

/** The strokes that carry the meaning, in characters too long to write whole from memory. */
export const PARTS: Record<string, number[]> = { 睡: [0, 1, 2, 3, 4], 喝: [0, 1, 2], 雪: [0, 1, 2, 3, 4, 5, 6, 7], 学: [5, 6, 7], 冷: [0, 1], 热: [6, 7, 8, 9], 家: [0, 1, 2], 爸: [0, 1, 2, 3], 哥: [5, 6, 7, 8, 9], 姐: [3, 4, 5, 6, 7], 妹: [3, 4, 5, 6, 7], 爱: [6, 7, 8, 9], 谢: [0, 1], 是: [0, 1, 2, 3], 鸡: [2, 3, 4, 5, 6], 蛋: [5, 6, 7, 8, 9, 10], 钱: [0, 1, 2, 3, 4], 块: [0, 1, 2], 贵: [5, 6, 7, 8], 便: [0, 1], 宜: [0, 1, 2],
  // Stage 7: the part that tells the word from its neighbours, as 猫 and 狗 share 犭, and 桌 and 椅 share 木.
  猫: [3, 4, 5, 6, 7, 8, 9, 10], 桌: [0, 1, 2, 3, 4, 5], 椅: [4, 5, 6, 7, 8, 9, 10, 11], 谁: [2, 3, 4, 5, 6, 7, 8, 9], 道: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  /* Lightning Workshop */ 脑: [0, 1, 2, 3], 影: [12, 13, 14], 视: [4, 5, 6, 7],
  /* Stage 6: 日 is also in 早, so of 晚 it is 免 that is written */ 晚: [4, 5, 6, 7, 8, 9, 10], 起: [0, 1, 2, 3, 4, 5, 6], 班: [0, 1, 2, 3], 觉: [5, 6, 7, 8],
  /* Stage 9: 女 is in many characters, so of 奶 it is 乃 that is written */ 奶: [3, 4],
  /* The feast: 艹 is also in 茶, so of 菜 it is 采 that is written */ 菜: [3, 4, 5, 6, 7, 8, 9, 10], 做: [0, 1], 都: [8, 9] };

/** A meaning without the remarks in brackets, for cards that are full. */
const few = (s: string): string => s.replace(/\s*\([^)]*\)/g, '');
/** Meanings too long for a full card. */
const SHORT: Record<string, Both> = { 了: V('', 'done'), 吗: V('', '...?') };
/** The words won, and how far each one has come: the card at the end of a stage. */
export function wonCard(words: readonly string[], o: { clean: number; asked: number }): string {
  const one = (w: string): string => {
    const e = book.get(w), r = save.words[e.id], hv = hanVietOf(w), dots = Array.from({ length: tune.learn_kinds }, (_, i) => `<i class="${r && i < r.kinds.length ? 'on' : ''}"></i>`).join('');
    return `<div class="card"><b${words.length <= 8 && w.length > 2 ? ' style="font-size:34px;white-space:nowrap"' : ''}>${rich(w)}</b><span class="p">${e.pinyin}</span><span class="m">${words.length > 18 ? T(SHORT[w] ?? V('', '')) || few(T(e.meaning)).split(';')[0] : few(T(e.meaning))}</span>${save.lang === 'vi' && hv ? `<span class="v">Hán Việt: ${hv}</span>` : ''}<span class="dots">${dots}</span>${learned(r, RULES) ? `<span class="v">${T(V('Đã thuộc', 'Learned'))}</span>` : ''}</div>`;
  };
  return `<h2>${T(V('Những chữ vừa giành lại', 'Words you won back'))}</h2><div class="grid${words.length > 8 ? ' many' : ''}">${words.map(one).join('')}</div><p>${o.asked ? `${T(V('Đúng ngay lần đầu', 'Right first time'))}: ${o.clean}/${o.asked}. ` : ''}${T(V(`Qua đủ ${tune.learn_kinds} kiểu thử thách khác nhau, trong đó có viết từ trí nhớ, là thuộc một chữ.`, `A word is learned after ${tune.learn_kinds} different kinds of test, one of them from memory.`))}</p>`;
}

/** New words, each with the picture that turns into its (first) character. by: another character to show for a word. */
export function pictureCard(words: readonly string[], by: Record<string, string> = {}): string {
  const one = (w: string): string => {
    const e = book.get(w), ch = by[w] ?? (PICTURES[w] ? w : [...w][0]), p = PICTURES[ch], hv = hanVietOf(w);
    return `<div class="card"><div class="pic"><svg class="draw" viewBox="0 0 100 100" aria-hidden="true">${p.draw}</svg>${p.whole ? `<b style="display:flex;justify-content:center;align-items:center;width:auto;font-size:${ch.length > 2 ? 28 : 42}px">${[...ch].map(svg).join('')}</b>` : svg(ch)}</div><span class="p">${e.pinyin}</span><span class="m">${words.length > 3 ? few(T(e.meaning)) : T(e.meaning)}</span>${save.lang === 'vi' && hv ? `<span class="v">Hán Việt: ${hv}</span>` : ''}<span class="o"><b>${T(p.whole ? V('Ghép từ:', 'Made of:') : p.real ? V('Gốc chữ:', 'Real origin:') : V('Mẹo nhớ:', 'Memory trick:'))}</b> ${rich(p.text)}</span></div>`;
  };
  return `<h2>${T(V('Bạn có thấy hình trong chữ không?', 'Can you see the picture inside?'))}</h2><div class="grid pics">${words.map(one).join('')}</div>`;
}
