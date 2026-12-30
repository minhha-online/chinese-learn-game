// The game's own fonts. They are ready before the game measures or paints any text, so every device shows the same rows.
import './fonts.css';

/** For text painted on a canvas (boards, signs, ribbons): the same list as the page's. */
export const FONT = '"Game Sans","Noto Sans","DejaVu Sans",sans-serif';

const FACES = ['400 20px "Game Sans"', '700 20px "Game Sans"', '700 20px "Game Serif"'];
/** One letter from each file of a face: latin, vietnamese and pinyin. */
const LETTERS = 'aếǎ';
/** With a slow or broken connection the game starts anyway, in the device's own font, and changes over when the files come. */
const PATIENCE = 4000;

await Promise.race([
  Promise.allSettled(FACES.map(f => document.fonts.load(f, LETTERS))),
  new Promise(done => { setTimeout(done, PATIENCE); }),
]);
