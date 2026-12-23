-- Jalankan selepas supabase.sql dan tambahan.sql.
-- Link khas setiap video: imranwafi.my/luno/t3
create table if not exists public.video_links (id bigint generated always as identity primary key, code text generated always as (left(platform, 1) || id::text) stored unique, app_id text references public.apps(id) on delete set null, platform text not null check (platform in ('youtube','tiktok','lain')), title text not null check (char_length(title) between 1 and 90), created_at timestamptz not null default now());
alter table public.video_links enable row level security;
drop policy if exists "admin urus link video" on public.video_links;
create policy "admin urus link video" on public.video_links for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.video_links from anon, authenticated;
grant select, insert (app_id, platform, title), delete on public.video_links to authenticated;

alter table public.events add column if not exists via text;
create or replace function public.track(e jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := left(e->>'visitor', 40); c text; k text := e->>'via';
begin
  if v is null or coalesce(e->>'action','') not in
    ('view','detail','copy','link','share','video_youtube','video_tiktok','youtube','tiktok','telegram','whatsapp') then return; end if;
  if e->>'app' is not null and not exists (select 1 from public.apps where id = e->>'app') then return; end if;
  if (select count(*) from public.events where visitor = v and at > now() - interval '1 minute') >= 40 then return; end if;
  if k is not null and not exists (select 1 from public.video_links where code = k) then k := null; end if;
  begin c := upper(current_setting('request.headers', true)::json->>'cf-ipcountry'); exception when others then c := null; end;
  insert into public.events (action, app, place, source, device, country, visitor, via)
  values (e->>'action', e->>'app', left(e->>'place',20), left(e->>'source',20), left(e->>'device',20), left(c,2), v, k);
end $$;
create or replace function public.stats(days int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare n int := least(greatest(days,1),366); d0 date := (now() at time zone 'Asia/Kuala_Lumpur')::date - n + 1; t0 timestamptz := d0::timestamp at time zone 'Asia/Kuala_Lumpur';
begin
  if not public.is_admin() then raise exception 'Akaun ini bukan admin laman ini.' using errcode = '42501'; end if;
  return jsonb_build_object(
    'rows', coalesce((select jsonb_agg(x) from (
      select (at at time zone 'Asia/Kuala_Lumpur')::date as d, action, app, place, source, device, country, via, count(*)::int as n
      from public.events where at >= t0 group by 1,2,3,4,5,6,7,8) x), '[]'::jsonb),
    'visitors', (select count(distinct visitor) from public.events where at >= t0),
    'prev_clicks', (select count(*) from public.events where at >= t0 - make_interval(days => n) and at < t0 and action <> 'view'));
end $$;

-- "Berjaya guna kod ini?" Satu jawapan setiap penonton. Hanya jawapan untuk kod semasa dikira.
create table if not exists public.code_votes (app_id text not null references public.apps(id) on delete cascade, visitor text not null, net text not null, ok boolean not null, code text not null, at timestamptz not null default now(), primary key (app_id, visitor));
create index if not exists code_votes_net on public.code_votes (net, at);
alter table public.code_votes enable row level security;
drop policy if exists "admin baca undian kod" on public.code_votes;
drop policy if exists "admin buang undian kod" on public.code_votes;
create policy "admin baca undian kod" on public.code_votes for select to authenticated using ((select public.is_admin()));
create policy "admin buang undian kod" on public.code_votes for delete to authenticated using ((select public.is_admin()));
revoke all on public.code_votes from anon, authenticated;
grant select, delete on public.code_votes to authenticated;

create or replace function public.code_counts() returns table (app text, yes int, yes14 int, no14 int)
language sql stable security definer set search_path = '' as $$
  select v.app_id, count(*) filter (where v.ok)::int, count(*) filter (where v.ok and v.at > now() - interval '14 days')::int, count(*) filter (where not v.ok and v.at > now() - interval '14 days')::int
  from public.code_votes v join public.apps a on a.id = v.app_id and coalesce(nullif(a.data->>'code',''), a.data->>'link', '') = v.code
  where a.published or (select public.is_admin()) group by 1 $$;
create or replace function public.vote_code(aid text, visitor text, worked boolean) returns int
language plpgsql security definer set search_path = '' as $$
declare v text := left(visitor, 40); n text; k text;
begin
  if v is null or char_length(v) < 8 or worked is null then return null; end if;
  select coalesce(nullif(data->>'code',''), data->>'link', '') into k from public.apps where id = aid and published; if k is null then return null; end if;
  begin n := md5(split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for',''), ',', 1)); exception when others then n := ''; end;
  if (select count(*) from public.code_votes c where c.net = n and c.at > now() - interval '1 day' and (c.app_id, c.visitor) is distinct from (aid, v)) >= 60
    or (select count(*) from public.code_votes c where c.net = n and c.app_id = aid and c.visitor <> v and c.at > now() - interval '1 day') >= 8 then return null; end if;
  insert into public.code_votes (app_id, visitor, net, ok, code) values (aid, v, n, worked, k)
    on conflict on constraint code_votes_pkey do update set ok = excluded.ok, code = excluded.code, net = excluded.net, at = now();
  return (select count(*)::int from public.code_votes c where c.app_id = aid and c.ok and c.code = k);
end $$;
revoke all on function public.track(jsonb), public.stats(int), public.vote_code(text, text, boolean), public.code_counts() from public, anon, authenticated;
grant execute on function public.track(jsonb), public.vote_code(text, text, boolean), public.code_counts() to anon, authenticated;
grant execute on function public.stats(int) to authenticated;
