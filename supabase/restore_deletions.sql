-- After a restore, the accounts deleted since the backup are deleted again (docs/accounts-runbook.md, "Restore").
-- deletions.csv comes from the database as it was before the restore:
--   psql "$BEFORE" -c "\copy game.deletions to 'deletions.csv' csv"
-- then, against the restored one, from the folder holding that file:
--   psql "$RESTORED" -v ON_ERROR_STOP=1 -f restore_deletions.sql
begin;
create temporary table gone (user_id uuid primary key, deleted_at timestamptz not null) on commit drop;
\copy gone from 'deletions.csv' csv
insert into game.deletions select * from gone on conflict (user_id) do nothing;
delete from auth.users u using gone g where u.id = g.user_id;
commit;
