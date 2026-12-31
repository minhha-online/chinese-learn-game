// Which way the hands of An's watch turn (design/stage-25-plan.md): the watch is never broken, the road is what takes the minutes back.

/** aboard: the watch is on the bus. folding: a stop of the paper road is folding up right now. held: the player stopped every clock to look at it. */
export interface Watch { aboard: boolean; folding: boolean; held: boolean }

/** 1 forwards, -1 backwards, 0 still. Backwards only on board, and only while the paper folds. */
export const turn = (w: Readonly<Watch>): 1 | -1 | 0 => w.held ? 0 : w.aboard && w.folding ? -1 : 1;
