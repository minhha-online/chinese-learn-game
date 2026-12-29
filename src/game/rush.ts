// Order Rush (T7): each customer waits a little less long than the one before. Being late costs nothing; they only call again.

/** The seconds customer number n (from 0) waits before calling again. Never less than least. */
export const patience = (n: number, o: { first: number; shorter: number; least: number }): number => Math.max(o.least, o.first * o.shorter ** n);
