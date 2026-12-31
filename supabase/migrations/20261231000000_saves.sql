-- Accounts, task A2 (docs/accounts-and-personal-paths.md): one current save per player, its history, and the functions that
-- are the only way in. Migrations only add: a column or table is never dropped or renamed once it has run anywhere.

-- The tables live in a schema the API does not serve. Players reach them only through the functions below, which find the
-- owner from the signed-in session and never take it as an argument.
create schema if not exists game;
revoke all on schema game from public, anon, authenticated;

create table game.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision bigint not null check (revision >= 1),
  schema_version integer not null,
  snapshot jsonb not null,
  updated_at timestamptz not null default now()
);

create table game.save_history (
  user_id uuid not null references auth.users (id) on delete cascade,
  revision bigint not null,
  snapshot jsonb not null,
  -- 'replaced' is a rolling checkpoint; anything else is a recovery point with a name and is not pruned with them.
  reason text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, revision)
);

create table game.sync_receipts (
  user_id uuid not null references auth.users (id) on delete cascade,
  operation_id uuid not null,
  fingerprint text not null,
  applied_revision bigint not null,
  created_at timestamptz not null default now(),
  primary key (user_id, operation_id)
);
create index sync_receipts_recent on game.sync_receipts (user_id, created_at);

create table game.save_branches (
  user_id uuid not null references auth.users (id) on delete cascade,
  branch_id uuid not null,
  base_revision bigint not null,
  snapshot jsonb not null,
  events jsonb not null,
  reason text not null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  primary key (user_id, branch_id)
);

create table game.learning_events (
  user_id uuid not null references auth.users (id) on delete cascade,
  event_id uuid not null,
  body jsonb not null,
  -- The order the server took them in, for reading only what is new.
  accepted bigint generated always as identity,
  received_at timestamptz not null default now(),
  primary key (user_id, event_id)
);
create index learning_events_order on game.learning_events (user_id, accepted);

-- Nothing reaches these tables but the functions. Row security is on as a second lock, should a grant ever be added by mistake.
alter table game.saves enable row level security;
alter table game.save_history enable row level security;
alter table game.sync_receipts enable row level security;
alter table game.save_branches enable row level security;
alter table game.learning_events enable row level security;
revoke all on all tables in schema game from public, anon, authenticated;

-- ---- Checks -------------------------------------------------------------------------------------------------------------

/* The signed-in player, or an error. */
create function game.me() returns uuid language plpgsql stable set search_path = '' as $$
declare who uuid := auth.uid();
begin
  if who is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  return who;
end $$;

/* A snapshot the game can read back, and no larger than a long game needs. Errors never repeat what was sent. */
create function game.check_snapshot(s jsonb) returns void language plpgsql immutable set search_path = '' as $$
begin
  if s is null or jsonb_typeof(s) <> 'object' or octet_length(s::text) > 1500000
     or jsonb_typeof(s -> 'schema') is distinct from 'number' or (s ->> 'schema') <> '1'
     or jsonb_typeof(s -> 'game') is distinct from 'object' or (s -> 'game' ->> 'v') is distinct from '1'
     or jsonb_typeof(s -> 'game' -> 'words') is distinct from 'object'
     or jsonb_typeof(s -> 'game' -> 'at') is distinct from 'object'
     or (select count(*) from jsonb_object_keys(s -> 'game' -> 'words')) > 12000
     or exists (select 1 from jsonb_object_keys(s -> 'game' -> 'words') k where k !~ '^hsk[0-9]_[0-9]{4}$')
  then raise exception 'invalid_snapshot' using errcode = '22023'; end if;
end $$;

create function game.check_events(e jsonb) returns void language plpgsql immutable set search_path = '' as $$
begin
  if e is null or jsonb_typeof(e) <> 'array' then raise exception 'invalid_events' using errcode = '22023'; end if;
  if jsonb_array_length(e) > 2000 or octet_length(e::text) > 1500000
     or exists (select 1 from jsonb_array_elements(e) v where jsonb_typeof(v) <> 'object' or octet_length(v::text) > 4000
                or coalesce(v ->> 'eventId', '') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
  then raise exception 'invalid_events' using errcode = '22023'; end if;
end $$;

/* Keeps each event once. */
create function game.take_events(who uuid, e jsonb) returns void language sql set search_path = '' as $$
  insert into game.learning_events (user_id, event_id, body)
  select who, (v ->> 'eventId')::uuid, v from jsonb_array_elements(e) with ordinality as t(v, n) order by n
  on conflict (user_id, event_id) do nothing;
$$;

/* Rolling checkpoints: the last 10, and the last of each day for 30 days. Named recovery points: the newest 50. */
create function game.prune(who uuid) returns void language sql set search_path = '' as $$
  with rolling as (
    select revision, created_at,
           row_number() over (order by revision desc) as newest,
           row_number() over (partition by date_trunc('day', created_at at time zone 'UTC') order by revision desc) as of_day
    from game.save_history where user_id = who and reason = 'replaced'
  ), named as (
    select revision, row_number() over (order by revision desc) as newest from game.save_history where user_id = who and reason <> 'replaced'
  )
  delete from game.save_history h where h.user_id = who and h.revision in (
    select revision from rolling where newest > 10 and (of_day > 1 or created_at < now() - interval '30 days')
    union all select revision from named where newest > 50);
  -- A retry older than this meets a newer revision and is taken for a conflict, so it still cannot be applied twice.
  delete from game.sync_receipts where user_id = who and created_at < now() - interval '180 days';
$$;

-- ---- What the game may call ---------------------------------------------------------------------------------------------

/* The current save, or that there is certainly none. Anything else that can go wrong is an error, never "none". */
create function public.load_progress() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare who uuid := game.me(); head game.saves;
begin
  select * into head from game.saves where user_id = who;
  if not found then return jsonb_build_object('state', 'absent', 'revision', 0, 'serverTime', now()); end if;
  return jsonb_build_object('state', 'present', 'revision', head.revision, 'snapshot', head.snapshot, 'updatedAt', head.updated_at, 'serverTime', now());
end $$;

/*
 * Replaces the save, if it is still the one the caller built on. One transaction: the old head goes to the history, events are
 * kept once, the head moves and a receipt is written, or nothing happens.
 *   applied:   done, at the revision given.
 *   duplicate: this operation was applied before, at the revision given; head is where the save is now.
 *   conflict:  the save moved on; nothing changed.
 */
create function public.commit_progress(operation_id uuid, expected_revision bigint, snapshot jsonb, events jsonb default '[]'::jsonb, reason text default 'replaced')
returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  who uuid := game.me(); head game.saves; current_revision bigint; receipt game.sync_receipts; print text;
begin
  if commit_progress.operation_id is null or commit_progress.expected_revision is null or commit_progress.expected_revision < 0
     or commit_progress.reason is null or commit_progress.reason not in ('replaced', 'conflict', 'import') then
    raise exception 'invalid_input' using errcode = '22023';
  end if;
  perform game.check_snapshot(commit_progress.snapshot);
  perform game.check_events(commit_progress.events);
  print := encode(sha256(convert_to(commit_progress.expected_revision::text || commit_progress.snapshot::text || commit_progress.events::text, 'UTF8')), 'hex');

  -- One writer per player at a time, also before there is a row to lock.
  perform pg_advisory_xact_lock(hashtextextended(who::text, 0));

  select * into receipt from game.sync_receipts r where r.user_id = who and r.operation_id = commit_progress.operation_id;
  select * into head from game.saves s where s.user_id = who;
  current_revision := coalesce(head.revision, 0);
  if receipt.operation_id is not null then
    if receipt.fingerprint <> print then raise exception 'id_reused' using errcode = '22023'; end if;
    return jsonb_build_object('state', 'duplicate', 'revision', receipt.applied_revision, 'head', current_revision);
  end if;

  if (select count(*) from game.sync_receipts r where r.user_id = who and r.created_at > now() - interval '1 minute') >= 60 then
    raise exception 'rate_limited' using errcode = 'PT429';
  end if;

  if commit_progress.expected_revision <> current_revision then
    return jsonb_build_object('state', 'conflict', 'revision', current_revision);
  end if;

  if current_revision > 0 then
    insert into game.save_history (user_id, revision, snapshot, reason) values (who, head.revision, head.snapshot, commit_progress.reason);
  end if;
  perform game.take_events(who, commit_progress.events);
  insert into game.saves as s (user_id, revision, schema_version, snapshot, updated_at)
    values (who, current_revision + 1, 1, commit_progress.snapshot, now())
    on conflict (user_id) do update set revision = excluded.revision, schema_version = excluded.schema_version, snapshot = excluded.snapshot, updated_at = excluded.updated_at;
  insert into game.sync_receipts (user_id, operation_id, fingerprint, applied_revision) values (who, commit_progress.operation_id, print, current_revision + 1);
  perform game.prune(who);
  return jsonb_build_object('state', 'applied', 'revision', current_revision + 1, 'updatedAt', now());
end $$;

/* Keeps a path that diverged, until the player resolves or removes it. Sending the same branch again changes nothing. */
create function public.preserve_branch(branch_id uuid, base_revision bigint, snapshot jsonb, events jsonb default '[]'::jsonb, reason text default 'conflict')
returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare who uuid := game.me();
begin
  if preserve_branch.branch_id is null or preserve_branch.base_revision is null or preserve_branch.base_revision < 0
     or preserve_branch.reason is null or preserve_branch.reason !~ '^[a-z-]{1,32}$' then
    raise exception 'invalid_input' using errcode = '22023';
  end if;
  perform game.check_snapshot(preserve_branch.snapshot);
  perform game.check_events(preserve_branch.events);
  perform pg_advisory_xact_lock(hashtextextended(who::text, 0));
  if not exists (select 1 from game.save_branches b where b.user_id = who and b.branch_id = preserve_branch.branch_id)
     and (select count(*) from game.save_branches b where b.user_id = who and b.resolved_at is null) >= 20 then
    raise exception 'too_many_branches' using errcode = '54000';
  end if;
  insert into game.save_branches (user_id, branch_id, base_revision, snapshot, events, reason)
    values (who, preserve_branch.branch_id, preserve_branch.base_revision, preserve_branch.snapshot, preserve_branch.events, preserve_branch.reason)
    on conflict (user_id, branch_id) do nothing;
  return jsonb_build_object('state', 'kept');
end $$;

/* Marks a diverged path as dealt with. It stays readable. */
create function public.resolve_branch(branch_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare who uuid := game.me();
begin
  update game.save_branches b set resolved_at = coalesce(b.resolved_at, now()) where b.user_id = who and b.branch_id = resolve_branch.branch_id;
  return jsonb_build_object('state', case when found then 'resolved' else 'absent' end);
end $$;

/* What a checkpoint holds, in a few facts, so that the player can tell two apart. */
create function game.summary(s jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object(
    'step', s -> 'game' -> 'at' ->> 'picnic',
    'here', s -> 'game' -> 'at' ->> 'here',
    'words', (select count(*) from jsonb_object_keys(s -> 'game' -> 'words')),
    'favorites', coalesce(jsonb_array_length(s -> 'game' -> 'favorites'), 0),
    'day', s -> 'game' -> 'day');
$$;

/* The history and the branches, newest first, without their contents. */
create function public.list_recovery_points() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare who uuid := game.me();
begin
  return jsonb_build_object(
    'history', coalesce((select jsonb_agg(jsonb_build_object('revision', h.revision, 'reason', h.reason, 'createdAt', h.created_at, 'summary', game.summary(h.snapshot)) order by h.revision desc)
                         from game.save_history h where h.user_id = who), '[]'::jsonb),
    'branches', coalesce((select jsonb_agg(jsonb_build_object('branchId', b.branch_id, 'baseRevision', b.base_revision, 'reason', b.reason, 'createdAt', b.created_at, 'resolved', b.resolved_at is not null, 'summary', game.summary(b.snapshot)) order by b.created_at desc)
                          from game.save_branches b where b.user_id = who), '[]'::jsonb));
end $$;

/* One kept checkpoint in full, by revision or by branch. */
create function public.get_recovery_point(revision bigint default null, branch_id uuid default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare who uuid := game.me(); found_snapshot jsonb; found_events jsonb := '[]'::jsonb;
begin
  if get_recovery_point.branch_id is not null then
    select b.snapshot, b.events into found_snapshot, found_events from game.save_branches b where b.user_id = who and b.branch_id = get_recovery_point.branch_id;
  else
    select h.snapshot into found_snapshot from game.save_history h where h.user_id = who and h.revision = get_recovery_point.revision;
  end if;
  if found_snapshot is null then return jsonb_build_object('state', 'absent'); end if;
  return jsonb_build_object('state', 'present', 'snapshot', found_snapshot, 'events', found_events);
end $$;

/*
 * Brings a checkpoint of the history back as a new revision; the revision never goes down. The head it replaces is kept.
 * The learning events stay: restoring returns the story and practice state, not what was learned about the player.
 */
create function public.restore_progress(operation_id uuid, revision bigint, expected_revision bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare who uuid := game.me(); head game.saves; receipt game.sync_receipts; old jsonb; print text;
begin
  if restore_progress.operation_id is null or restore_progress.revision is null or restore_progress.expected_revision is null then
    raise exception 'invalid_input' using errcode = '22023';
  end if;
  print := 'restore:' || restore_progress.revision || ':' || restore_progress.expected_revision;
  perform pg_advisory_xact_lock(hashtextextended(who::text, 0));
  select * into receipt from game.sync_receipts r where r.user_id = who and r.operation_id = restore_progress.operation_id;
  select * into head from game.saves s where s.user_id = who;
  if receipt.operation_id is not null then
    if receipt.fingerprint <> print then raise exception 'id_reused' using errcode = '22023'; end if;
    return jsonb_build_object('state', 'duplicate', 'revision', receipt.applied_revision, 'head', head.revision);
  end if;
  if coalesce(head.revision, 0) <> restore_progress.expected_revision then
    return jsonb_build_object('state', 'conflict', 'revision', coalesce(head.revision, 0));
  end if;
  select h.snapshot into old from game.save_history h where h.user_id = who and h.revision = restore_progress.revision;
  if old is null then return jsonb_build_object('state', 'absent'); end if;
  insert into game.save_history (user_id, revision, snapshot, reason) values (who, head.revision, head.snapshot, 'before-restore');
  update game.saves s set revision = head.revision + 1, snapshot = old, updated_at = now() where s.user_id = who;
  insert into game.sync_receipts (user_id, operation_id, fingerprint, applied_revision) values (who, restore_progress.operation_id, print, head.revision + 1);
  perform game.prune(who);
  return jsonb_build_object('state', 'applied', 'revision', head.revision + 1, 'snapshot', old);
end $$;

-- Only a signed-in player may call them. Supabase grants new functions to anon by default, so it is taken away by name.
revoke execute on all functions in schema game from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array['load_progress()', 'commit_progress(uuid, bigint, jsonb, jsonb, text)', 'preserve_branch(uuid, bigint, jsonb, jsonb, text)',
                           'resolve_branch(uuid)', 'list_recovery_points()', 'get_recovery_point(bigint, uuid)', 'restore_progress(uuid, bigint, bigint)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
