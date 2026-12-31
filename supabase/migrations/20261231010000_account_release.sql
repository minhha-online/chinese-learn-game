-- Accounts, task A5 (docs/accounts-and-personal-paths.md): a player can take everything away and delete the account, and a
-- deleted account is refused from then on, whatever token a device still holds. Adds only.

/* Which accounts were deleted, so that a database brought back from a backup can have them deleted again
   (docs/accounts-runbook.md). It holds the random ID and the time, nothing else, and has no link to auth.users. */
create table game.deletions (
  user_id uuid primary key,
  deleted_at timestamptz not null default now()
);
alter table game.deletions enable row level security;
revoke all on game.deletions from public, anon, authenticated;

/* The signed-in player, or an error. A token stays valid for a while after its account is gone, so the account is looked for. */
create or replace function game.me() returns uuid language plpgsql stable set search_path = '' as $$
declare who uuid := auth.uid();
begin
  if who is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not exists (select 1 from auth.users u where u.id = who) then raise exception 'account_deleted' using errcode = '28000'; end if;
  return who;
end $$;

/* Everything the server holds about the player, for them to keep. */
create function public.export_account() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare who uuid := game.me();
begin
  return jsonb_build_object(
    'exportedAt', now(),
    'save', (select jsonb_build_object('revision', s.revision, 'snapshot', s.snapshot, 'updatedAt', s.updated_at) from game.saves s where s.user_id = who),
    'history', coalesce((select jsonb_agg(jsonb_build_object('revision', h.revision, 'reason', h.reason, 'createdAt', h.created_at, 'snapshot', h.snapshot) order by h.revision)
                         from game.save_history h where h.user_id = who), '[]'::jsonb),
    'branches', coalesce((select jsonb_agg(jsonb_build_object('branchId', b.branch_id, 'baseRevision', b.base_revision, 'reason', b.reason, 'createdAt', b.created_at, 'snapshot', b.snapshot, 'events', b.events) order by b.created_at)
                          from game.save_branches b where b.user_id = who), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(e.body order by e.accepted) from game.learning_events e where e.user_id = who), '[]'::jsonb));
end $$;

/*
 * Deletes the account and, by the cascades, every row about it: save, history, receipts, branches and events. Only within ten
 * minutes of signing in: an old session on a device left open cannot do it. A refresh of a token is not a sign-in.
 */
create function public.delete_account() returns jsonb language plpgsql security definer set search_path = '' as $$
declare who uuid := game.me(); last_sign_in bigint;
begin
  select max((m ->> 'timestamp')::bigint) into last_sign_in
    from jsonb_array_elements(case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end) m
    where m ->> 'method' is distinct from 'token_refresh';
  if last_sign_in is null or last_sign_in < extract(epoch from now()) - 600 then
    raise exception 'reauth_required' using errcode = '28000';
  end if;
  insert into game.deletions (user_id) values (who) on conflict (user_id) do nothing;
  delete from auth.users u where u.id = who;
  return jsonb_build_object('state', 'deleted');
end $$;

revoke execute on function public.export_account() from public, anon;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.export_account() to authenticated;
grant execute on function public.delete_account() to authenticated;
revoke execute on all functions in schema game from public, anon, authenticated;
