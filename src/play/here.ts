// Which place the player is in, so the clock and the picture ask that place and no other.

/** How Wukong is drawn while he is something else. arms and legs: 0 to 1, how wide he stands. */
export interface Hero { hide?: boolean; x: number; y: number; z: number; r: number; size: number; pose?: { arms: number; legs: number } }

export interface Here {
  /** One step of the place's own clock. */
  tick: (dt: number) => void;
  /** Puts its moving things where they are now. */
  draw: (t: number) => void;
  /** Wukong, when he is not simply walking about. */
  hero?: () => Hero | null;
  /** What the checks read about the place, as state.place. */
  probe?: () => unknown;
}

let now: Here = { tick: () => {}, draw: () => {} };
export const here = (): Here => now;
export function setHere(h: Here): void { now = h; }
