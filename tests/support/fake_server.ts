// A stand-in for the database's functions, in memory, for checks without a database. supabase/tests/contract.test.ts runs
// the same requests against it and against the real one, so that they cannot drift apart.

import { reduce } from '../../src/learning/mastery';

type Json = Record<string, unknown>;
export interface Refusal { status: number; message: string }
export type Answer = { data: unknown } | { error: Refusal };

interface Account {
  head: { revision: number; snapshot: Json; updatedAt: string } | null;
  history: { revision: number; snapshot: Json; reason: string; createdAt: string }[];
  receipts: Map<string, { print: string; revision: number }>;
  branches: Map<string, { baseRevision: number; snapshot: Json; events: Json[]; reason: string; createdAt: string; resolved: boolean }>;
  events: Map<string, Json>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
class Refused extends Error { constructor(readonly refusal: Refusal) { super(refusal.message); } }
const refuse = (message: string, status = 400): never => { throw new Refused({ status, message }); };

function checkSnapshot(s: unknown): Json {
  if (!isObject(s) || JSON.stringify(s).length > 1_500_000 || s.schema !== 1 || !isObject(s.game) || s.game.v !== 1
    || !isObject(s.game.words) || !isObject(s.game.at) || Object.keys(s.game.words).some(k => !/^hsk\d_\d{4}$/.test(k))) refuse('invalid_snapshot');
  return s as Json;
}
function checkEvents(e: unknown): Json[] {
  if (!Array.isArray(e) || e.length > 2000 || JSON.stringify(e).length > 1_500_000
    || e.some(v => !isObject(v) || JSON.stringify(v).length > 4000 || !UUID.test(String(v.eventId ?? '')))) refuse('invalid_events');
  return e as Json[];
}
const summary = (s: Json): Json => {
  const game = s.game as { at: Record<string, string>; words: object; favorites?: unknown[]; day?: number | null };
  return { step: game.at.picnic ?? null, here: game.at.here ?? null, words: Object.keys(game.words).length, favorites: game.favorites?.length ?? 0, day: game.day ?? null };
};

export class FakeServer {
  readonly accounts = new Map<string, Account>();
  readonly deleted = new Set<string>();
  /** When each player last signed in, in seconds; without one the sign-in counts as old. */
  readonly signedIn = new Map<string, number>();
  constructor(readonly now: () => Date = () => new Date()) {}

  account(user: string): Account {
    let a = this.accounts.get(user);
    if (!a) this.accounts.set(user, a = { head: null, history: [], receipts: new Map(), branches: new Map(), events: new Map() });
    return a;
  }

  /** As POST /rest/v1/rpc/<name> would answer for this signed-in user; null for nobody. */
  rpc(user: string | null, name: string, args: Json): Answer {
    try {
      if (!user) refuse('not_authenticated', 401);
      if (this.deleted.has(user!)) refuse('account_deleted', 403);
      if (name === 'delete_account') {
        const at = this.signedIn.get(user!);
        if (at === undefined || at < this.now().getTime() / 1000 - 600) refuse('reauth_required', 403);
        this.deleted.add(user!);
        this.accounts.delete(user!);
        return { data: { state: 'deleted' } };
      }
      // What went over a wire is a copy: nothing the caller does later reaches in here.
      return { data: structuredClone(this.run(this.account(user!), name, structuredClone(args))) };
    } catch (e) {
      if (e instanceof Refused) return { error: e.refusal };
      throw e;
    }
  }

  private archive(a: Account, reason: string): void {
    a.history.push({ revision: a.head!.revision, snapshot: a.head!.snapshot, reason, createdAt: this.now().toISOString() });
    const rolling = a.history.filter(h => h.reason === 'replaced').sort((x, y) => y.revision - x.revision), days = new Set<string>();
    const drop = new Set(rolling.filter((h, i) => {
      const day = h.createdAt.slice(0, 10), first = !days.has(day);
      days.add(day);
      return i >= 10 && (!first || this.now().getTime() - Date.parse(h.createdAt) > 30 * 86_400_000);
    }));
    a.history = a.history.filter(h => !drop.has(h));
  }

  private run(a: Account, name: string, args: Json): unknown {
    const iso = this.now().toISOString(), current = a.head?.revision ?? 0;
    switch (name) {
      case 'load_progress':
        return a.head ? { state: 'present', revision: a.head.revision, snapshot: a.head.snapshot, updatedAt: a.head.updatedAt, serverTime: iso } : { state: 'absent', revision: 0, serverTime: iso };
      case 'commit_progress': {
        const op = String(args.operation_id ?? ''), expected = args.expected_revision, reason = args.reason ?? 'replaced';
        if (!UUID.test(op) || typeof expected !== 'number' || expected < 0 || !['replaced', 'conflict', 'import'].includes(String(reason))) refuse('invalid_input');
        const snapshot = checkSnapshot(args.snapshot), events = checkEvents(args.events ?? []);
        const print = JSON.stringify([expected, snapshot, events]), receipt = a.receipts.get(op);
        if (receipt) {
          if (receipt.print !== print) refuse('id_reused');
          return { state: 'duplicate', revision: receipt.revision, head: current };
        }
        if (expected !== current) return { state: 'conflict', revision: current };
        if (a.head) this.archive(a, String(reason));
        for (const e of events) if (!a.events.has(String(e.eventId))) a.events.set(String(e.eventId), e);
        a.head = { revision: current + 1, snapshot, updatedAt: iso };
        a.receipts.set(op, { print, revision: current + 1 });
        return { state: 'applied', revision: current + 1, updatedAt: iso };
      }
      case 'preserve_branch': {
        const id = String(args.branch_id ?? ''), base = args.base_revision, reason = String(args.reason ?? 'conflict');
        if (!UUID.test(id) || typeof base !== 'number' || base < 0 || !/^[a-z-]{1,32}$/.test(reason)) refuse('invalid_input');
        const snapshot = checkSnapshot(args.snapshot), events = checkEvents(args.events ?? []);
        if (!a.branches.has(id)) {
          if ([...a.branches.values()].filter(b => !b.resolved).length >= 20) refuse('too_many_branches', 500);
          a.branches.set(id, { baseRevision: base as number, snapshot, events, reason, createdAt: iso, resolved: false });
        }
        return { state: 'kept' };
      }
      case 'resolve_branch': {
        const b = a.branches.get(String(args.branch_id));
        if (b) b.resolved = true;
        return { state: b ? 'resolved' : 'absent' };
      }
      case 'list_recovery_points':
        return {
          history: [...a.history].sort((x, y) => y.revision - x.revision).map(h => ({ revision: h.revision, reason: h.reason, createdAt: h.createdAt, summary: summary(h.snapshot) })),
          branches: [...a.branches].reverse().map(([branchId, b]) => ({ branchId, baseRevision: b.baseRevision, reason: b.reason, createdAt: b.createdAt, resolved: b.resolved, summary: summary(b.snapshot) })),
        };
      case 'get_recovery_point': {
        const b = args.branch_id ? a.branches.get(String(args.branch_id)) : undefined, h = args.branch_id ? undefined : a.history.find(x => x.revision === args.revision);
        const found = b ?? h;
        return found ? { state: 'present', snapshot: found.snapshot, events: b?.events ?? [] } : { state: 'absent' };
      }
      case 'load_learning': {
        const sums = reduce([...a.events.values()] as never, {}, Math.floor(this.now().getTime() / 86_400_000));
        return { rows: Object.entries(sums).sort(([x], [y]) => x < y ? -1 : 1).map(([k, data]) => ({ word: k.split(' ')[0], skill: k.split(' ')[1], data })), sequence: a.events.size };
      }
      case 'export_account':
        return {
          exportedAt: iso,
          save: a.head ? { revision: a.head.revision, snapshot: a.head.snapshot, updatedAt: a.head.updatedAt } : null,
          history: [...a.history].sort((x, y) => x.revision - y.revision).map(h => ({ revision: h.revision, reason: h.reason, createdAt: h.createdAt, snapshot: h.snapshot })),
          branches: [...a.branches].map(([branchId, b]) => ({ branchId, baseRevision: b.baseRevision, reason: b.reason, createdAt: b.createdAt, snapshot: b.snapshot, events: b.events })),
          events: [...a.events.values()],
        };
      case 'restore_progress': {
        const op = String(args.operation_id ?? '');
        if (!UUID.test(op) || typeof args.revision !== 'number' || typeof args.expected_revision !== 'number') refuse('invalid_input');
        const print = `restore:${args.revision}:${args.expected_revision}`, receipt = a.receipts.get(op);
        if (receipt) {
          if (receipt.print !== print) refuse('id_reused');
          return { state: 'duplicate', revision: receipt.revision, head: current };
        }
        if (current !== args.expected_revision) return { state: 'conflict', revision: current };
        const old = a.history.find(h => h.revision === args.revision);
        if (!old) return { state: 'absent' };
        this.archive(a, 'before-restore');
        a.head = { revision: current + 1, snapshot: old.snapshot, updatedAt: iso };
        a.receipts.set(op, { print, revision: current + 1 });
        return { state: 'applied', revision: current + 1, snapshot: old.snapshot };
      }
      default: return refuse('unknown function', 404);
    }
  }
}
