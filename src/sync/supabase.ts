// The transport over Supabase's database functions (supabase/migrations/).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Summaries } from '../learning/mastery';
import { SyncError, type Failure, type Transport } from './transport';

/** A request that has had no answer for this long is taken as offline. */
const TIMEOUT_MS = 15_000;
const REFUSED = new Set(['invalid_input', 'invalid_snapshot', 'invalid_events', 'id_reused', 'too_many_branches', 'account_deleted', 'reauth_required']);

function failure(status: number, message: string): SyncError {
  const kind: Failure = !status ? 'offline' : status === 401 || status === 403 || message === 'not_authenticated' ? 'auth'
    : status === 429 || message === 'rate_limited' ? 'rate' : REFUSED.has(message) || status === 400 || status === 404 || status === 413 ? 'rejected' : 'server';
  return new SyncError(kind, REFUSED.has(message) ? message : status ? String(status) : '');
}

export function supabaseTransport(client: Pick<SupabaseClient, 'rpc'>): Transport {
  async function call<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
    let got: { data: unknown; error: { message: string } | null; status: number };
    try { got = await client.rpc(name, args).abortSignal(AbortSignal.timeout(TIMEOUT_MS)); } catch (e) { throw e instanceof SyncError ? e : new SyncError('offline'); }
    if (got.error) throw failure(got.status, got.error.message);
    // A proxy or a captive portal can answer 200 with something else. That is never "there is no save".
    if (typeof got.data !== 'object' || got.data === null) throw new SyncError('server', 'no data');
    return got.data as T;
  }
  return {
    async load() {
      const head = await call<{ state: string }>('load_progress');
      if (head.state !== 'absent' && head.state !== 'present') throw new SyncError('server', 'no data');
      return head as Awaited<ReturnType<Transport['load']>>;
    },
    commit: o => call('commit_progress', { operation_id: o.operationId, expected_revision: o.expectedRevision, snapshot: o.snapshot, events: o.events, ...o.reason ? { reason: o.reason } : {} }),
    async preserveBranch(o) { await call('preserve_branch', { branch_id: o.branchId, base_revision: o.baseRevision, snapshot: o.snapshot, events: o.events, reason: o.reason }); },
    async resolveBranch(branchId) { await call('resolve_branch', { branch_id: branchId }); },
    recoveryPoints: () => call('list_recovery_points'),
    async recoveryPoint(of) {
      const got = await call<{ state: string; snapshot?: unknown; events?: [] }>('get_recovery_point', 'revision' in of ? { revision: of.revision } : { branch_id: of.branchId });
      return got.state === 'present' ? { snapshot: got.snapshot, events: got.events ?? [] } : null;
    },
    restore: o => call('restore_progress', { operation_id: o.operationId, revision: o.revision, expected_revision: o.expectedRevision }),
    async loadLearning() {
      const got = await call<{ rows: { word: string; skill: string; data: Summaries[string] }[] }>('load_learning');
      return Object.fromEntries(got.rows.map(r => [`${r.word} ${r.skill}`, r.data]));
    },
    exportAccount: () => call('export_account'),
    async deleteAccount() { await call('delete_account'); },
  };
}
