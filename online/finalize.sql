begin;
-- Old snapshots remain available for audit and migration, but cannot be edited via browser.
revoke insert,update,delete,truncate,references,trigger on public.player_progress from public,anon,authenticated;
drop policy if exists players_insert_own_progress on public.player_progress;
drop policy if exists players_update_own_progress on public.player_progress;
commit;
