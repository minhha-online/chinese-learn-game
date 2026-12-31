// What the game asks of the server (docs/accounts-and-personal-paths.md, A2). src/sync/supabase.ts speaks to the database;
// tests/support/fake_server.ts stands in for it, and supabase/tests/contract.test.ts holds the two to the same answers.
import type { Summaries } from '../learning/mastery';
import type { LearningEvent, Snapshot } from '../storage/types';

/** absent is only ever said when the server is sure there is nothing: every failure is a SyncError. */
export type Head = { state: 'absent' } | { state: 'present'; revision: number; snapshot: unknown; updatedAt: string };

export type Committed =
  | { state: 'applied'; revision: number }
  | { state: 'duplicate'; revision: number; head: number }
  | { state: 'conflict'; revision: number };

export type Restored = Committed | { state: 'absent' };

export interface Summary { step: string | null; here: string | null; words: number; favorites: number; day: number | null }
export interface Point { revision: number; reason: string; createdAt: string; summary: Summary }
export interface Branch { branchId: string; baseRevision: number; reason: string; createdAt: string; resolved: boolean; summary: Summary }

export interface Commit { operationId: string; expectedRevision: number; snapshot: Snapshot; events: LearningEvent[]; reason?: 'replaced' | 'conflict' | 'import' }

export interface Transport {
  load(): Promise<Head>;
  commit(o: Commit): Promise<Committed>;
  preserveBranch(o: { branchId: string; baseRevision: number; snapshot: Snapshot; events: LearningEvent[]; reason: string }): Promise<void>;
  resolveBranch(branchId: string): Promise<void>;
  recoveryPoints(): Promise<{ history: Point[]; branches: Branch[] }>;
  recoveryPoint(of: { revision: number } | { branchId: string }): Promise<{ snapshot: unknown; events: LearningEvent[] } | null>;
  restore(o: { operationId: string; revision: number; expectedRevision: number }): Promise<Restored>;
  /** The server's sums of learning, by word and skill (src/learning/mastery.ts). */
  loadLearning(): Promise<Summaries>;
  /** Everything the server holds about this player. */
  exportAccount(): Promise<unknown>;
  /** Removes the account and every row about it. Only right after a sign-in: else SyncError auth, code reauth_required. */
  deleteAccount(): Promise<void>;
}

/** offline: no answer, try again. auth: sign in again before anything is sent. rate: wait. rejected: the server will not
 *  take this, and sending it again cannot help. server: its own fault, try again later. */
export type Failure = 'offline' | 'auth' | 'rate' | 'rejected' | 'server';

export class SyncError extends Error {
  constructor(readonly kind: Failure, readonly code = '') { super(`${kind}${code ? `: ${code}` : ''}`); this.name = 'SyncError'; }
}
