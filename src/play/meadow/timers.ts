// What the meadow does a little later, counted in the game's own time. No stage and no screen imports.

let waiting: { t: number; f: () => void }[] = [];

/** Calls f after t seconds of play on the meadow. */
export const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };
/** Takes back every call of f that still waits. */
export const drop = (f: () => void): void => { waiting = waiting.filter(x => x.f !== f); };
/** Takes back everything that waits: a chapter begins, or the player leaves. */
export const clearTimers = (): void => { waiting = []; };
/** dt seconds have passed. did: called after each call that was due. A call that waited may take others back or add new ones. */
export function runTimers(dt: number, did: () => void): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); did(); }
}
