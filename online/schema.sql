begin;
create table if not exists public.ember_online_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 0,
 state jsonb not null check(jsonb_typeof(state)='object'),
 last_request uuid,
 last_response jsonb,
 updated_at timestamptz not null default now()
);
alter table public.ember_online_state enable row level security;
revoke all on public.ember_online_state from public,anon,authenticated;
grant select,insert,update on public.ember_online_state to service_role;
create table if not exists public.ember_legacy_archive (
 user_id uuid primary key references auth.users(id) on delete cascade,
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=200000),
 created_at timestamptz not null default now()
);
alter table public.ember_legacy_archive enable row level security;
revoke all on public.ember_legacy_archive from public,anon,authenticated;
grant select,insert on public.ember_legacy_archive to service_role;

-- Only the authenticated Edge Function's service role may call this.
-- A single atomic compare-and-swap prevents duplicated rewards, lost updates and stale clients.
create or replace function public.ember_commit(p_user uuid,p_version bigint,p_request uuid,p_state jsonb,p_response jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.ember_online_state;
begin
 select * into r from public.ember_online_state where user_id=p_user for update;
 if not found then raise exception 'Missing account'; end if;
 if r.last_request=p_request then
  return jsonb_build_object('revision',r.revision,'state',r.state,'result',r.last_response,'replayed',true);
 end if;
 if r.revision<>p_version then
  return jsonb_build_object('revision',r.revision,'state',r.state,'conflict',true);
 end if;
 update public.ember_online_state set revision=revision+1,state=p_state,last_request=p_request,last_response=p_response,updated_at=now()
 where user_id=p_user returning * into r;
 return jsonb_build_object('revision',r.revision,'state',r.state,'result',r.last_response);
end;
$$;
revoke all on function public.ember_commit(uuid,bigint,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.ember_commit(uuid,bigint,uuid,jsonb,jsonb) to service_role;

create or replace function public.ember_ranking()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(r) order by r.place),'[]'::jsonb)
 from (select row_number() over(order by (state->>'verifiedWins')::bigint desc, user_id) as place,
 'Игрок '||upper(substr(user_id::text,1,8)) as name,
 (state->>'verifiedWins')::bigint as wins
 from public.ember_online_state where (state->>'verifiedWins')::bigint>0
 order by (state->>'verifiedWins')::bigint desc,user_id limit 100) r;
$$;
revoke all on function public.ember_ranking() from public,anon,authenticated;
grant execute on function public.ember_ranking() to service_role;
commit;
