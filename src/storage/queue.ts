// What a commit, a send and an answer do to a device's record (docs/accounts-and-personal-paths.md, A1 and A4).
// Pure: each takes a record and gives a new one, so the database can apply it in one transaction.
import { SCHEMA, type ImportReceipt, type LearningEvent, type Pending, type Scope, type ScopeRecord, type Snapshot } from './types';

/** The record was written by someone else since this writer read it. */
export class Stale extends Error { constructor() { super('stale'); this.name = 'Stale'; } }
/** Newer work is waiting to be sent, so the server's copy may not replace it. */
export class Unsent extends Error { constructor() { super('unsent'); this.name = 'Unsent'; } }
/** The server has less than it once confirmed: something was lost or restored there. */
export class Behind extends Error { constructor() { super('behind'); this.name = 'Behind'; } }

/** A change that carries this many events is full; the next one is queued behind it (the server takes at most 2000). */
export const MAX_EVENTS = 500;

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const join = (old: LearningEvent[], more: LearningEvent[]): LearningEvent[] => { const known = new Set(old.map(e => e.eventId)); return [...old, ...more.filter(e => !known.has(e.eventId) && known.add(e.eventId))]; };

export interface Change { snapshot: Snapshot; events: LearningEvent[]; deviceId: string; newId: () => string }

/** Takes in a new checkpoint and its events. Changes that are not yet being sent are gathered into one, on the same base. */
export function commit(scope: Scope, record: ScopeRecord | null, { snapshot, events, deviceId, newId }: Change): ScopeRecord {
  const now: ScopeRecord = record ?? { format: SCHEMA, scope, sequence: 0, snapshot, base: { revision: 0, snapshot: null }, pending: [], sent: null, imports: [] };
  if (record && !events.length && same(record.snapshot, snapshot)) return record;
  const sequence = now.sequence + 1, last = now.pending.at(-1);
  const open = last && last.operationId !== now.sent && last.events.length + events.length <= MAX_EVENTS ? last : null;
  const op: Pending = open
    ? { ...open, localSequence: sequence, snapshot, events: join(open.events, events) }
    : { scope, operationId: newId(), deviceId, localSequence: sequence, baseRevision: last ? last.baseRevision : now.base.revision, snapshot, events: join([], events) };
  return { ...now, sequence, snapshot, pending: [...open ? now.pending.slice(0, -1) : now.pending, op] };
}

/** Marks the oldest change as being sent. Sent again after a crash, it is the same ID with the same contents. */
export function freeze(record: ScopeRecord): { record: ScopeRecord; op: Pending | null } {
  const op = record.pending[0] ?? null;
  return { record: op && record.sent !== op.operationId ? { ...record, sent: op.operationId } : record, op };
}

/** The server has confirmed an operation. A late or repeated answer changes nothing, and newer local work stays as it is. */
export function acknowledge(record: ScopeRecord, operationId: string, revision: number): ScopeRecord {
  const [op, ...rest] = record.pending;
  if (op?.operationId !== operationId) return record;
  return { ...record, base: { revision, snapshot: op.snapshot }, sent: null, pending: rest.map(p => ({ ...p, baseRevision: revision })) };
}

/** Takes the server's copy, when nothing here is waiting. */
export function adoptRemote(scope: Scope, record: ScopeRecord | null, revision: number, snapshot: Snapshot): ScopeRecord {
  if (record?.pending.length) throw new Unsent();
  if (record && revision < record.base.revision) throw new Behind();
  if (record && record.base.revision === revision && same(record.snapshot, snapshot)) return record;
  return { ...record, format: SCHEMA, scope, sequence: (record?.sequence ?? 0) + 1, snapshot, base: { revision, snapshot }, pending: [], sent: null, imports: record?.imports ?? [] };
}

/** Sets the waiting work aside and goes on from the server's copy (a conflict, or a recovery). The caller keeps `aside` as a copy. */
export function setAside(record: ScopeRecord, revision: number, snapshot: Snapshot): { record: ScopeRecord; aside: { baseRevision: number; snapshot: Snapshot; events: LearningEvent[] } } {
  const aside = { baseRevision: record.base.revision, snapshot: record.snapshot, events: record.pending.reduce<LearningEvent[]>((all, p) => join(all, p.events), []) };
  return { record: { ...record, sequence: record.sequence + 1, snapshot, base: { revision, snapshot }, pending: [], sent: null }, aside };
}

/** Puts everything that waits, and the checkpoint as it stands, into one change on top of the server's revision: the player
 *  chose this device's journey over the server's (a conflict, or a recovery). */
export function rebase(record: ScopeRecord, revision: number, remote: Snapshot | null, o: { deviceId: string; newId: () => string }): ScopeRecord {
  const sequence = record.sequence + 1;
  const events = record.pending.reduce<LearningEvent[]>((all, p) => join(all, p.events), []);
  const op: Pending = { scope: record.scope, operationId: o.newId(), deviceId: o.deviceId, localSequence: sequence, baseRevision: revision, snapshot: record.snapshot, events, reason: 'conflict' };
  return { ...record, sequence, base: { revision, snapshot: remote }, pending: [op], sent: null };
}

export const imported = (record: ScopeRecord, receipt: ImportReceipt): ScopeRecord => ({ ...record, imports: [...record.imports.filter(r => r.fingerprint !== receipt.fingerprint), receipt] });
