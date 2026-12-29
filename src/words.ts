// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does using Chinese to solve small story problems feel like play rather than a quiz?
// Date: 2026-12-29
// Placeholder words and lines. The real HSK lists (assets/data/chinese/) replace these later.
// w: the character written by hand for this word (null: too many strokes for a beginner).
// hv: the Sino-Vietnamese reading. avoid: words too close in meaning or sound to sit beside it.
export const WORDS: Record<string, { py: string; vi: string; en: string; hv: string; w: string | null; avoid?: string[] }> = {
  '我':   { py: 'wǒ', vi: 'tôi', en: 'I, me', hv: 'ngã', w: '我' },
  '想':   { py: 'xiǎng', vi: 'muốn (làm gì)', en: 'would like to', hv: 'tưởng', w: null, avoid: ['要'] },
  '喝':   { py: 'hē', vi: 'uống', en: 'to drink', hv: 'hát', w: null },
  '水':   { py: 'shuǐ', vi: 'nước', en: 'water', hv: 'thủy', w: '水' },
  '火':   { py: 'huǒ', vi: 'lửa', en: 'fire', hv: 'hỏa', w: '火' },
  '请':   { py: 'qǐng', vi: 'mời, xin', en: 'please', hv: 'thỉnh', w: '请', avoid: ['清', '晴', '青'] },
  '谢谢': { py: 'xièxie', vi: 'cảm ơn', en: 'thank you', hv: 'tạ', w: null },
  '你好': { py: 'nǐ hǎo', vi: 'xin chào', en: 'hello', hv: 'nhĩ hảo', w: '好' },
  '米饭': { py: 'mǐfàn', vi: 'cơm', en: 'rice', hv: 'mễ phạn', w: '米' },
  '鱼':   { py: 'yú', vi: 'cá', en: 'fish', hv: 'ngư', w: '鱼' },
  '茶':   { py: 'chá', vi: 'trà', en: 'tea', hv: 'trà', w: '茶' },
  '两':   { py: 'liǎng', vi: 'hai', en: 'two', hv: 'lưỡng', w: '两' },
  '碗':   { py: 'wǎn', vi: 'cái bát', en: 'bowl', hv: 'oản', w: null },
  '要':   { py: 'yào', vi: 'cần, lấy', en: 'to want', hv: 'yếu', w: null, avoid: ['想'] },
  '不':   { py: 'bù', vi: 'không', en: 'not', hv: 'bất', w: '不' },
  '吃':   { py: 'chī', vi: 'ăn', en: 'to eat', hv: 'ngật', w: '吃' },
  '走':   { py: 'zǒu', vi: 'đi', en: 'to go, walk', hv: 'tẩu', w: '走' },
  '左边': { py: 'zuǒbian', vi: 'bên trái', en: 'left side', hv: 'tả biên', w: '左' },
  '右边': { py: 'yòubian', vi: 'bên phải', en: 'right side', hv: 'hữu biên', w: '右' },
  '山':   { py: 'shān', vi: 'núi', en: 'mountain', hv: 'sơn', w: '山' },
  '月':   { py: 'yuè', vi: 'mặt trăng', en: 'moon', hv: 'nguyệt', w: '月' },
  '门':   { py: 'mén', vi: 'cửa', en: 'door, gate', hv: 'môn', w: '门' },
  '开':   { py: 'kāi', vi: 'mở', en: 'to open', hv: 'khai', w: '开' },
  '青':   { py: 'qīng', vi: 'màu xanh', en: 'blue-green', hv: 'thanh', w: '青', avoid: ['清', '晴', '请'] },
  '清':   { py: 'qīng', vi: 'trong (nước)', en: 'clear (water)', hv: 'thanh', w: '清', avoid: ['青', '晴', '请'] },
  '晴':   { py: 'qíng', vi: 'trời nắng', en: 'sunny', hv: 'tình', w: '晴', avoid: ['青', '清', '请'] },
  '天':   { py: 'tiān', vi: 'trời', en: 'sky', hv: 'thiên', w: '天', avoid: ['晴'] },
  '很':   { py: 'hěn', vi: 'rất', en: 'very', hv: 'ngận', w: null },
};
export const LINES: Record<string, { py: string; vi: string; en: string }> = {
  '我想喝水。': { py: 'Wǒ xiǎng hē shuǐ.', vi: 'Tôi muốn uống nước.', en: 'I would like to drink water.' },
  '请喝水。': { py: 'Qǐng hē shuǐ.', vi: 'Mời uống nước.', en: 'Please drink some water.' },
  '谢谢！': { py: 'Xièxie!', vi: 'Cảm ơn!', en: 'Thank you!' },
  '你好！请吃！': { py: 'Nǐ hǎo! Qǐng chī!', vi: 'Xin chào! Mời ăn!', en: 'Hello! Please eat!' },
  '我要两碗米饭。': { py: 'Wǒ yào liǎng wǎn mǐfàn.', vi: 'Tôi muốn hai bát cơm.', en: 'I want two bowls of rice.' },
  '我不要鱼，我要茶。': { py: 'Wǒ bú yào yú, wǒ yào chá.', vi: 'Tôi không lấy cá, tôi lấy trà.', en: "I don't want fish, I want tea." },
  '我要吃鱼。': { py: 'Wǒ yào chī yú.', vi: 'Tôi muốn ăn cá.', en: 'I want to eat fish.' },
  '我要茶。': { py: 'Wǒ yào chá.', vi: 'Tôi muốn trà.', en: 'I want tea.' },
  '走左边。': { py: 'Zǒu zuǒbian.', vi: 'Đi bên trái.', en: 'Go on the left.' },
  '走右边。': { py: 'Zǒu yòubian.', vi: 'Đi bên phải.', en: 'Go on the right.' },
  '请开门。': { py: 'Qǐng kāi mén.', vi: 'Xin mở cửa.', en: 'Please open the gate.' },
  '水很清。': { py: 'Shuǐ hěn qīng.', vi: 'Nước rất trong.', en: 'The water is very clear.' },
  '天晴了。': { py: 'Tiān qíng le.', vi: 'Trời nắng rồi.', en: 'The sky has cleared.' },
};
