// The records an account keeps on a device (docs/accounts-and-personal-paths.md, A1). Stage code never imports this.
// Four numbers, never mixed up: the format of a record, the version of the game's content, the server's revision and this device's sequence.
import { newSave, type Save } from '../game/progress';
import { inspect } from './legacy';

/** Whose progress it is. A guest's stays in the browser's own store (src/storage/keeper.ts); a sandbox is never uploaded. */
export type Scope = 'guest' | `account:${string}` | `sandbox:${string}`;

/** The format of a snapshot and of a record on this device. */
export const SCHEMA = 1;
/** Raised when the game's content changes in a way a saved route must know about. */
export const CONTENT_VERSION = '1';

export type Goal = 'everyday' | 'travel' | 'exam' | 'writing';
export interface Preferences {
  goal: Goal | null;
  /** How long the player wants to play in a day. */
  minutes: number;
  /** Where a new day begins, as an IANA name. */
  timeZone: string;
}

/** One thing that happened in a test (src/learning/events.ts). Kept once, however often it is sent. */
export interface LearningEvent { eventId: string }

/** Everything an account saves at once. route: the unfinished daily route (src/learning/), none before there is one. */
export interface Snapshot {
  schema: typeof SCHEMA;
  game: Save;
  preferences: Preferences;
  route: unknown;
  contentVersion: string;
}

/** A change the server has not confirmed. */
export interface Pending {
  scope: Scope;
  /** Made once, and sent again with every retry. */
  operationId: string;
  /** A random name for this installation. */
  deviceId: string;
  localSequence: number;
  /** The server revision this change was made on top of; 0 when the server had nothing. */
  baseRevision: number;
  snapshot: Snapshot;
  events: LearningEvent[];
  /** Why the server's copy is replaced, when it is more than play going on: it is then kept as a named recovery point. */
  reason?: 'conflict' | 'import';
}

/** All a device holds for one scope. It is read and written as one piece, so a half-done write cannot be seen. */
export interface ScopeRecord {
  format: typeof SCHEMA;
  scope: Scope;
  /** Raised by every local commit. A writer that holds an older number is stale. */
  sequence: number;
  /** The latest checkpoint. */
  snapshot: Snapshot;
  /** What the server last confirmed. */
  base: { revision: number; snapshot: Snapshot | null };
  /** Oldest first. */
  pending: Pending[];
  /** The operation that is being sent: its contents may not change any more. */
  sent: string | null;
  /** Guest progress that was taken into this account (src/sync/import.ts). */
  imports: ImportReceipt[];
  /** The server's sums of learning as last fetched (src/learning/mastery.ts), for a start without a connection. */
  learning?: Record<string, unknown>;
}

export interface ImportReceipt { fingerprint: string; at: string; revision: number }

/** A recovery copy: something that was replaced, kept until it is resolved or removed. */
export interface Copy {
  scope: Scope;
  id: string;
  reason: string;
  at: string;
  baseRevision: number;
  snapshot: Snapshot;
  events: LearningEvent[];
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export const defaultTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
export const defaultPreferences = (timeZone = defaultTimeZone()): Preferences => ({ goal: null, minutes: 10, timeZone });
export const newSnapshot = (game: Save = newSave(), preferences = defaultPreferences()): Snapshot => ({ schema: SCHEMA, game, preferences, route: null, contentVersion: CONTENT_VERSION });

export type Parsed = { state: 'ok'; snapshot: Snapshot } | { state: 'future' | 'damaged' };

/** Reads a snapshot that came from a disk or a server. What it cannot read in full is never taken for a save: a future or
 *  damaged one is left where it is. Absent optional fields get their defaults. */
export function parseSnapshot(raw: unknown): Parsed {
  if (!isObject(raw)) return { state: 'damaged' };
  if (typeof raw.schema === 'number' && raw.schema > SCHEMA) return { state: 'future' };
  if (raw.schema !== SCHEMA) return { state: 'damaged' };
  const game = inspect(JSON.stringify(raw.game ?? null));
  if (game.state === 'future') return { state: 'future' };
  if (game.state !== 'ok') return { state: 'damaged' };
  const p = isObject(raw.preferences) ? raw.preferences : {}, d = defaultPreferences();
  const preferences: Preferences = {
    goal: p.goal === 'everyday' || p.goal === 'travel' || p.goal === 'exam' || p.goal === 'writing' ? p.goal : null,
    minutes: typeof p.minutes === 'number' && p.minutes >= 1 && p.minutes <= 180 ? Math.round(p.minutes) : d.minutes,
    timeZone: typeof p.timeZone === 'string' && p.timeZone ? p.timeZone : d.timeZone,
  };
  return { state: 'ok', snapshot: { schema: SCHEMA, game: game.save, preferences, route: raw.route ?? null, contentVersion: typeof raw.contentVersion === 'string' ? raw.contentVersion : CONTENT_VERSION } };
}

/** An exact copy that later changes to the game cannot touch. */
export const frozen = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
