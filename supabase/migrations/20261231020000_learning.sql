-- Accounts, task L1 (docs/accounts-and-personal-paths.md): what the learning events say about each word and skill, kept up as
-- they arrive. The same sums as src/learning/mastery.ts (ALGORITHM 1); supabase/tests/learning.test.ts holds them alike.
-- Adds only. The events stay, so these rows can be built again.

create table game.word_skill_summary (
  user_id uuid not null references auth.users (id) on delete cascade,
  word_id text not null,
  skill text not null check (skill in ('listen', 'read', 'write')),
  data jsonb not null,
  through_sequence bigint not null,
  algorithm integer not null default 1,
  primary key (user_id, word_id, skill)
);
alter table game.word_skill_summary enable row level security;
revoke all on game.word_skill_summary from public, anon, authenticated;

/* One event added to a summary. A day too far ahead is a wrong clock, and is taken as today. */
create function game.apply_event(data jsonb, e jsonb) returns jsonb language plpgsql stable set search_path = '' as $$
declare
  s jsonb := coalesce(data, '{"attempts":0,"unaided":0,"assisted":0,"lastAssisted":null,"lastIndependent":null,"days":[],"recent":[]}'::jsonb);
  utc_today bigint := floor(extract(epoch from now()) / 86400);
  day bigint := (e ->> 'day')::bigint;
  ok boolean := coalesce((e ->> 'ok')::boolean, false);
  -- The greater of a stored day, which may be null, and this one: greatest() leaves nulls out.
begin
  if day > utc_today + 1 then day := utc_today; end if;
  if e ->> 'type' = 'hint' then
    return jsonb_set(s, '{lastAssisted}', to_jsonb(greatest((s ->> 'lastAssisted')::bigint, day)));
  end if;
  if exists (select 1 from jsonb_array_elements(s -> 'recent') o where o ->> 'id' = e ->> 'eventId') then return s; end if;
  s := jsonb_set(s, '{attempts}', to_jsonb((s ->> 'attempts')::int + 1));
  if coalesce((e ->> 'assisted')::boolean, false) then
    s := jsonb_set(s, '{assisted}', to_jsonb((s ->> 'assisted')::int + 1));
    return jsonb_set(s, '{lastAssisted}', to_jsonb(greatest((s ->> 'lastAssisted')::bigint, day)));
  end if;
  if ok then
    s := jsonb_set(s, '{unaided}', to_jsonb((s ->> 'unaided')::int + 1));
    s := jsonb_set(s, '{lastIndependent}', to_jsonb(greatest((s ->> 'lastIndependent')::bigint, day)));
    if coalesce((e ->> 'memory')::boolean, false) then
      s := jsonb_set(s, '{days}', (
        select coalesce(jsonb_agg(d order by d), '[]'::jsonb) from (
          select d from (select (x #>> '{}')::bigint as d from jsonb_array_elements(s -> 'days') x union select day) all_days
          order by d desc limit 30) newest));
    end if;
  end if;
  return jsonb_set(s, '{recent}', (
    select coalesce(jsonb_agg(o order by (o ->> 'd')::bigint, (o ->> 'at')::numeric, (o ->> 'id') collate "C"), '[]'::jsonb) from (
      select o from jsonb_array_elements((s -> 'recent') || jsonb_build_object('d', day, 'at', (e -> 'at'), 'id', e ->> 'eventId', 'ok', case when ok then 1 else 0 end)) o
      order by (o ->> 'd')::bigint desc, (o ->> 'at')::numeric desc, (o ->> 'id') collate "C" desc limit 12) newest));
end $$;

/* Keeps each event once, and adds what is new to the sums. What is not a graded outcome or a hint is only kept. */
create or replace function game.take_events(who uuid, e jsonb) returns void language plpgsql set search_path = '' as $$
declare one record;
begin
  for one in
    with taken as (
      insert into game.learning_events (user_id, event_id, body)
      select who, (v ->> 'eventId')::uuid, v from jsonb_array_elements(e) with ordinality as t(v, n) order by n
      on conflict (user_id, event_id) do nothing
      returning body, accepted
    ) select body, accepted from taken
      order by case when jsonb_typeof(body -> 'day') = 'number' then (body ->> 'day')::numeric end,
               case when jsonb_typeof(body -> 'at') = 'number' then (body ->> 'at')::numeric end, (body ->> 'eventId') collate "C"
  loop
    continue when one.body ->> 'type' not in ('first', 'hint') or coalesce(one.body ->> 'skill', '') not in ('listen', 'read', 'write')
      or coalesce(one.body ->> 'word', '') !~ '^hsk[0-9]_[0-9]{4}$'
      or jsonb_typeof(one.body -> 'day') is distinct from 'number' or (one.body ->> 'day') !~ '^[0-9]{1,6}$'
      or jsonb_typeof(one.body -> 'at') is distinct from 'number'
      or jsonb_typeof(coalesce(one.body -> 'ok', 'false')) <> 'boolean'
      or jsonb_typeof(coalesce(one.body -> 'assisted', 'false')) <> 'boolean'
      or jsonb_typeof(coalesce(one.body -> 'memory', 'false')) <> 'boolean';
    insert into game.word_skill_summary as s (user_id, word_id, skill, data, through_sequence)
      values (who, one.body ->> 'word', one.body ->> 'skill', game.apply_event(null, one.body), one.accepted)
      on conflict (user_id, word_id, skill) do update
        set data = game.apply_event(s.data, one.body), through_sequence = greatest(s.through_sequence, excluded.through_sequence);
  end loop;
end $$;

/* The player's sums. since: only those an event after that one has changed. */
create function public.load_learning(since bigint default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare who uuid := game.me();
begin
  return jsonb_build_object(
    'rows', coalesce((select jsonb_agg(jsonb_build_object('word', s.word_id, 'skill', s.skill, 'data', s.data) order by s.word_id, s.skill)
                      from game.word_skill_summary s where s.user_id = who and s.through_sequence > coalesce(load_learning.since, 0)), '[]'::jsonb),
    'sequence', coalesce((select max(s.through_sequence) from game.word_skill_summary s where s.user_id = who), 0));
end $$;

revoke execute on function public.load_learning(bigint) from public, anon;
grant execute on function public.load_learning(bigint) to authenticated;
revoke execute on all functions in schema game from public, anon, authenticated;
