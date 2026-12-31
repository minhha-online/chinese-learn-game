-- What to look at while accounts are piloted (docs/accounts-pilot.md). It only reads. Run it as the database's owner:
--   psql "$DATABASE_URL" -f supabase/pilot.sql
-- Counts come with every share: a share of three tries says nothing. No mail address or name is read.

\echo '== Size: players, saves and the whole database'
select count(*) as players, pg_size_pretty(pg_database_size(current_database())) as database from game.saves;
select percentile_disc(0.5) within group (order by octet_length(snapshot::text)) as save_bytes_median,
       max(octet_length(snapshot::text)) as save_bytes_max,
       max(pg_column_size(snapshot)) as stored_bytes_max from game.saves;

\echo '== Trouble: copies kept because two devices went different ways, and replaced saves by reason'
select reason, count(*) as branches, count(*) filter (where resolved_at is null) as unresolved from game.save_branches group by reason order by reason;
select reason, count(*) as recovery_points from game.save_history group by reason order by reason;

\echo '== Start: players with a save who finished the village story (first-session completion)'
select count(*) as players, count(*) filter (where snapshot -> 'game' -> 'at' ->> 'square' = 'free') as finished_village from game.saves;

\echo '== Return: of players first seen at least 7 days ago, those who answered again on a later day within the week'
with days as (
  select user_id, (body ->> 'day')::bigint as day from game.learning_events where jsonb_typeof(body -> 'day') = 'number' group by 1, 2
), first as (select user_id, min(day) as day from days group by 1)
select count(*) as started,
       count(*) filter (where exists (select 1 from days d where d.user_id = f.user_id and d.day between f.day + 1 and f.day + 7)) as came_back
from first f where f.day <= floor(extract(epoch from now()) / 86400) - 7;

\echo '== Recall: graded tries from memory with no help, 7 or more days after the word was first tried in that skill'
with tries as (
  select user_id, body ->> 'word' as word, body ->> 'skill' as skill, (body ->> 'day')::bigint as day,
         (body ->> 'ok')::boolean as ok, coalesce((body ->> 'assisted')::boolean, false) as helped
  from game.learning_events where body ->> 'type' = 'first' and jsonb_typeof(body -> 'day') = 'number'
), met as (select user_id, word, skill, min(day) as day from tries group by 1, 2, 3)
select t.skill, count(*) as tries, count(*) filter (where t.ok) as right, round(100.0 * count(*) filter (where t.ok) / count(*), 1) as percent
from tries t join met m using (user_id, word, skill) where not t.helped and t.day >= m.day + 7 group by t.skill order by t.skill;

\echo '== Repeated failure: a word and skill one player has missed three times or more'
select body ->> 'word' as word, body ->> 'skill' as skill, count(*) as players
from (select user_id, body from game.learning_events where body ->> 'type' = 'first' and body ->> 'ok' = 'false') missed
group by user_id, body ->> 'word', body ->> 'skill' having count(*) >= 3 order by players desc, word limit 20;

\echo '== Activities: answers given inside each one, and what became of the suggestions of the latest route'
select body ->> 'mission' as mission, count(distinct user_id) as players, count(*) as answers,
       count(*) filter (where body ->> 'ok' = 'true') as right
from game.learning_events where body ->> 'source' = 'mission' and body ->> 'type' = 'first' group by 1 order by 1;
select item ->> 'mission' as mission, item ->> 'status' as status, item -> 'reason' ->> 'code' as reason, count(*) as players
from game.saves s cross join lateral jsonb_array_elements(case when jsonb_typeof(s.snapshot -> 'route' -> 'items') = 'array' then s.snapshot -> 'route' -> 'items' else '[]'::jsonb end) item
group by 1, 2, 3 order by 1, 2, 3;
