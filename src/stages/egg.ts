// Placeholder for door 七, Who Ate the Egg?: nothing is built yet, so the door stays closed.
let goHome: () => void = () => {};
/** What happens when the player leaves. */
export function onLeaveEgg(f: () => void): void { goHome = f; }
/** Goes in through door 七. */
export function enterEgg(): void { goHome(); }
