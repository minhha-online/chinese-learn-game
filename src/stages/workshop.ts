// Placeholder for door 五, Lightning Workshop: nothing is built yet, so the door stays closed.
let goHome: () => void = () => {};
/** What happens when the player leaves. */
export function onLeaveWorkshop(f: () => void): void { goHome = f; }
/** Goes in through door 五. */
export function enterWorkshop(): void { goHome(); }
