// Placeholder for door 六, The Stuck Day: nothing is built yet, so the door stays closed.
let goHome: () => void = () => {};
/** What happens when the player leaves. */
export function onLeaveDay(f: () => void): void { goHome = f; }
/** Goes in through door 六. */
export function enterDay(): void { goHome(); }
