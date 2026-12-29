// Word Forge (T3): which two parts make which character. Only the rules; src/play/forge.ts puts them in the world.

/** Characters made of two parts that stand on their own. */
export const SPLIT: Readonly<Record<string, readonly [string, string]>> = {
  家: ['宀', '豕'], 好: ['女', '子'], 字: ['宀', '子'], 男: ['田', '力'], 他: ['亻', '也'], 她: ['女', '也'], 你: ['亻', '尔'],
  妈: ['女', '马'], 爸: ['父', '巴'], 姐: ['女', '且'], 妹: ['女', '未'], 安: ['宀', '女'], 吗: ['口', '马'],
  问: ['门', '口'], 说: ['讠', '兑'], 哪: ['口', '那'], 知: ['矢', '口'], 明: ['日', '月'],
};

/** The character two parts make, whichever is picked up first; null when the forge knows none. */
export function joinOf(a: string, b: string): string | null {
  for (const [ch, [x, y]] of Object.entries(SPLIT)) if ((a === x && b === y) || (a === y && b === x)) return ch;
  return null;
}

/** Parts to lie beside the right two, never one that is needed. turn makes the choice differ from word to word. */
export function strayParts(ch: string, n: number, turn: number): string[] {
  const need = SPLIT[ch], all = [...new Set(Object.values(SPLIT).flat())].filter(p => !need.includes(p));
  return Array.from({ length: Math.min(n, all.length) }, (_, i) => all[(turn * 3 + i * 5) % all.length]).filter((p, i, l) => l.indexOf(p) === i);
}
