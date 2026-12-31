// Sends the device's changes to the server and takes the server's in (docs/accounts-and-personal-paths.md, A4).
// The server's revision decides what is newer; a device's clock never does.
import type { Coordinator } from '../storage/coordinator';
import { acknowledge, adoptRemote, freeze, rebase, setAside } from '../storage/queue';
import { newId } from '../storage/scope';
import { parseSnapshot, type Snapshot } from '../storage/types';
import { SyncError, type Head, type Transport } from './transport';

/** confirmed: the server has everything that is here. pending: not sent yet. offline: the server cannot be reached now.
 *  auth: paused until the player signs in again. conflict: two journeys, the player chooses. recovery: the server has less
 *  than it once confirmed. rejected: the server or this build cannot read the other. deleted: the account is gone. */
export type SyncState = 'confirmed' | 'pending' | 'offline' | 'auth' | 'conflict' | 'recovery' | 'rejected' | 'deleted';

export interface Timers { set(f: () => void, ms: number): unknown; clear(t: unknown): void }

export interface Engine {
  state(): SyncState;
  /** When the server last confirmed, in ms; null: not since this page was opened. */
  confirmedAt(): number | null;
  /** Brings device and server together at startup, or after being away. */
  reconcile(): Promise<void>;
  /** Sends what waits, now. */
  push(): Promise<void>;
  /** Something was written on the device: send it soon, or at once at a checkpoint of the story. */
  changed(urgent: boolean): void;
  /** The server's copy, to show beside this device's before the player chooses. */
  other(): Promise<{ revision: number; snapshot: Snapshot | null; updatedAt: string | null }>;
  /** Goes on from this device's journey or from the account's; the other is kept. again: the server moved, choose once more. */
  resolve(choice: 'device' | 'account'): Promise<'done' | 'again'>;
  /** Sends nothing more. */
  stop(): void;
  watch(f: () => void): void;
}

/** After a change, how long to wait for more; after a failure, how long before the next try. */
const IDLE_MS = 4000, BACKOFF_MS = [2000, 4000, 8000, 16_000, 32_000, 60_000, 120_000, 300_000], RATE_MS = 60_000;

export interface EngineOptions { coordinator: Coordinator; transport: Transport; deviceId: string; timers?: Timers; random?: () => number; now?: () => number }

export function makeEngine({ coordinator, transport, deviceId, timers = { set: (f, ms) => setTimeout(f, ms), clear: t => clearTimeout(t as ReturnType<typeof setTimeout>) }, random = Math.random, now = Date.now }: EngineOptions): Engine {
  const watchers: (() => void)[] = [];
  /** What stopped the sending, until something is done about it. */
  let halt: 'offline' | 'auth' | 'conflict' | 'recovery' | 'rejected' | 'deleted' | null = null;
  let confirmed: number | null = null, confirmations = 0, timer: unknown = null, failures = 0, stopped = false, told = '';
  let line: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => { const next = line.then(work, work); line = next.catch(() => {}); return next; };

  const state = (): SyncState => halt ?? (coordinator.record()?.pending.length || coordinator.state() !== 'saved' ? 'pending' : 'confirmed');
  /** The server has just said it has what is here. Counted too: a clock may read the same twice. */
  const sure = (): void => { confirmed = now(); confirmations++; };
  const tell = (): void => { const s = `${state()} ${confirmations}`; if (s !== told) { told = s; for (const f of watchers) f(); } };
  const later = (ms: number): void => { if (timer !== null) timers.clear(timer); timer = stopped ? null : timers.set(() => { timer = null; void push(); }, ms); };

  function failed(e: unknown): void {
    if (!(e instanceof SyncError)) throw e;
    if (e.code === 'account_deleted') halt = 'deleted';
    else if (e.kind === 'auth') halt = 'auth';
    else if (e.kind === 'rejected') halt = 'rejected';
    else {
      halt = 'offline';
      // Spread out, so that many devices coming back do not all ask at once.
      later(e.kind === 'rate' ? RATE_MS : BACKOFF_MS[Math.min(failures, BACKOFF_MS.length - 1)] * (.7 + random() * .6));
      failures++;
    }
  }
  const reached = (): void => { failures = 0; if (halt === 'offline' || halt === 'auth') halt = null; };

  async function headOf(head: Head): Promise<Snapshot | null> {
    if (head.state === 'absent') return null;
    const parsed = parseSnapshot(head.snapshot);
    if (parsed.state !== 'ok') { halt = 'rejected'; throw new SyncError('rejected', 'unreadable'); }
    return parsed.snapshot;
  }

  /** Takes the server's copy in when nothing waits here. */
  async function pull(): Promise<void> {
    const head = await transport.load(), remote = await headOf(head);
    reached();
    const record = coordinator.record(), revision = head.state === 'present' ? head.revision : 0;
    if (record?.pending.length) return;
    if (revision < (record?.base.revision ?? 0)) { halt = 'recovery'; return; }
    if (remote) await coordinator.apply(r => ({ record: adoptRemote(coordinator.scope, r, revision, remote) }));
    sure();
  }

  async function send(): Promise<void> {
    await coordinator.flush();
    while (!stopped && coordinator.record()?.pending.length) {
      let op = coordinator.record()!.pending[0];
      // Marked as being sent, and stored so, before it leaves: after a crash the same request is made again.
      await coordinator.apply(r => ({ record: freeze(r!).record }));
      op = coordinator.record()!.pending[0];
      const got = await transport.commit({ operationId: op.operationId, expectedRevision: op.baseRevision, snapshot: op.snapshot, events: op.events, ...op.reason ? { reason: op.reason } : {} });
      reached();
      if (got.state === 'conflict') { halt = got.revision < op.baseRevision ? 'recovery' : 'conflict'; return; }
      await coordinator.apply(r => ({ record: acknowledge(r!, op.operationId, got.revision) }));
      sure();
      // It had been applied before, and others have written since.
      if (got.state === 'duplicate' && got.head !== got.revision && !coordinator.record()!.pending.length) await pull();
    }
  }

  const push = (): Promise<void> => inTurn(async () => {
    if (stopped || halt === 'conflict' || halt === 'recovery' || halt === 'rejected' || halt === 'deleted') return;
    if (coordinator.state() === 'reading' || coordinator.state() === 'stale' || coordinator.state() === 'blocked') return;
    try { await send(); } catch (e) { failed(e); }
    tell();
  });

  return {
    state,
    confirmedAt: () => confirmed,
    push,

    reconcile: () => inTurn(async () => {
      if (stopped) return;
      if (halt === 'offline' || halt === 'auth') halt = null;
      try {
        // Waiting work goes first: the server says itself whether it was taken before, or no longer fits.
        if (coordinator.record()?.pending.length) await send();
        if (!halt) await pull();
      } catch (e) { failed(e); }
      tell();
    }),

    changed(urgent) {
      if (stopped) return;
      // While the server cannot be reached the wait set by the failures stands.
      if (halt !== 'offline') later(urgent ? 0 : IDLE_MS);
      tell();
    },

    async other() {
      const head = await transport.load();
      return head.state === 'present' ? { revision: head.revision, snapshot: await headOf(head), updatedAt: head.updatedAt } : { revision: 0, snapshot: null, updatedAt: null };
    },

    resolve: choice => inTurn(async () => {
      await coordinator.flush();
      const record = coordinator.record();
      if (!record) return 'done';
      const head = await transport.load(), remote = await headOf(head), revision = head.state === 'present' ? head.revision : 0, at = new Date(now()).toISOString();
      if (choice === 'account') {
        if (!remote) return 'done';
        // The server takes this device's journey for safe keeping before it leaves the device.
        const id = record.pending[0]?.operationId ?? newId();
        const { aside } = setAside(record, revision, remote);
        await transport.preserveBranch({ branchId: id, ...aside, reason: 'conflict' });
        await coordinator.apply(r => ({ record: setAside(r!, revision, remote).record, copies: [{ scope: coordinator.scope, id, reason: 'conflict', at, ...aside }] }));
        halt = null;
        // What was learned here counts too: its events go up with the chosen checkpoint.
        if (aside.events.length) coordinator.change(remote, aside.events);
      } else {
        const copies = remote ? [{ scope: coordinator.scope, id: newId(), reason: 'conflict-account', at, baseRevision: revision, snapshot: remote, events: [] }] : [];
        await coordinator.apply(r => ({ record: rebase(r!, revision, remote, { deviceId, newId }), copies }));
        halt = null;
      }
      try { await send(); } catch (e) { failed(e); }
      tell();
      return (halt as string | null) === 'conflict' ? 'again' : 'done';
    }),

    stop() { stopped = true; if (timer !== null) timers.clear(timer); timer = null; },
    watch(f) { watchers.push(f); },
  };
}
