// Shared types for the rules. Nothing here touches the browser.

/** Objects the code builds field by field (figures' joints, scenery, the running step). Typing still to do. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Loose = any;

/** A text in both help languages. */
export interface Both { vi: string; en: string }

/** A point in stroke space: 1024 wide, y up. */
export type Pt = [number, number];
