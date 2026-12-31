// A rehearsal of bringing the database back from a backup (docs/accounts-runbook.md): what was saved is there again byte for
// byte, and an account deleted after the backup does not come back. It works inside the local database's own container.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { newSave } from '../../src/game/progress';
import { newSnapshot } from '../../src/storage/types';
import { newPlayer, type Player } from './local';

const CONTAINER = 'supabase_db_chinese-learn-game';
const COPY = 'restore_rehearsal';
const run = (args: string[], input?: string): string => execFileSync('docker', ['exec', '-i', '-w', '/tmp', CONTAINER, ...args], { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
const query = (db: string, text: string): string => run(['psql', '-U', 'supabase_admin', '-d', db, '-v', 'ON_ERROR_STOP=1', '-qtAc', text]);

const save = (p: Player, step: string) => p.db.rpc('commit_progress', { operation_id: crypto.randomUUID(), expected_revision: 0, snapshot: newSnapshot({ ...newSave(), at: { picnic: step } }), events: [{ eventId: crypto.randomUUID() }] });
/** Everything the server holds about a player, as one text. */
const all = (db: string, p: Player): string => ['saves', 'save_history', 'save_branches', 'learning_events']
  .map(t => query(db, `select coalesce(string_agg(row_to_json(x)::text, '' order by row_to_json(x)::text), '') from game.${t} x where user_id = '${p.id}'`)).join('|');

describe('a restore', () => {
  afterAll(() => { query('postgres', `drop database if exists ${COPY}`); run(['rm', '-f', 'backup.sql', 'deletions.csv']); });

  it('brings every save back, and keeps a deleted account deleted', async () => {
    const stays = await newPlayer(), leaves = await newPlayer();
    await save(stays, 'stays'); await save(leaves, 'leaves');
    const before = all('postgres', stays);
    run(['sh', '-c', 'pg_dump -U supabase_admin -d postgres --schema=extensions --schema=auth --schema=game --schema=public > backup.sql']);
    expect((await leaves.db.rpc('delete_account')).error).toBeNull();

    query('postgres', `drop database if exists ${COPY}`);
    query('postgres', `create database ${COPY}`);
    // The one complaint of a dump into an empty database is that it has a public schema already.
    run(['sh', '-c', `psql -U supabase_admin -d ${COPY} -q -f backup.sql 2>&1 | grep ERROR | grep -v 'schema "public" already exists' || true`]);
    expect(all(COPY, stays)).toBe(before);
    // The backup still has the account that was deleted after it was taken.
    expect(query(COPY, `select count(*) from auth.users where id = '${leaves.id}'`)).toBe('1');

    run(['sh', '-c', `psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -c "\\copy game.deletions to 'deletions.csv' csv"`]);
    run(['psql', '-U', 'supabase_admin', '-d', COPY, '-v', 'ON_ERROR_STOP=1', '-q', '-f', '-'], readFileSync('supabase/restore_deletions.sql', 'utf8'));
    expect(query(COPY, `select count(*) from auth.users where id = '${leaves.id}'`)).toBe('0');
    for (const t of ['saves', 'save_history', 'sync_receipts', 'learning_events']) expect(query(COPY, `select count(*) from game.${t} where user_id = '${leaves.id}'`), t).toBe('0');
    expect(all(COPY, stays)).toBe(before);
  }, 120_000);
});
