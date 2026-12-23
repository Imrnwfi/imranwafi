-- ImranWafi: jalankan sekali dalam Supabase > SQL Editor.
-- PENTING: cipta akaun admin dahulu (Authentication > Users > Add user),
-- kerana akaun pertama itulah yang dijadikan admin di bawah.
-- Selamat dijalankan semula; data sedia ada tidak dipadam.

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.apps (
  id text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
  sort int not null default 0,
  published boolean not null default true,
  data jsonb not null default '{}'
);
create table if not exists public.settings (id int primary key check (id = 1), data jsonb not null default '{}');
create table if not exists public.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  action text not null, app text, place text, source text, device text, country text, visitor text not null
);
create index if not exists events_at on public.events (at);
create index if not exists events_visitor on public.events (visitor, at);

insert into public.admins select id from auth.users
  where not exists (select 1 from public.admins) order by created_at limit 1;
do $$ begin
  if not exists (select 1 from public.admins) then
    raise exception 'Belum ada akaun. Cipta akaun admin di Authentication > Users dahulu, kemudian jalankan semula.';
  end if;
end $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

alter table public.admins enable row level security;
alter table public.apps enable row level security;
alter table public.settings enable row level security;
alter table public.events enable row level security;

drop policy if exists "baca app" on public.apps;
drop policy if exists "admin urus app" on public.apps;
drop policy if exists "baca tetapan" on public.settings;
drop policy if exists "admin urus tetapan" on public.settings;
create policy "baca app" on public.apps for select using (published or (select public.is_admin()));
create policy "admin urus app" on public.apps for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "baca tetapan" on public.settings for select using (true);
create policy "admin urus tetapan" on public.settings for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.admins, public.events, public.apps, public.settings from anon, authenticated;
grant select on public.apps, public.settings to anon, authenticated;
grant insert, update, delete on public.apps, public.settings to authenticated;

-- Rekod satu klik. Pengunjung hanya boleh menambah melalui fungsi ini, tidak boleh membaca.
create or replace function public.track(e jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := left(e->>'visitor', 40); c text;
begin
  if v is null or coalesce(e->>'action','') not in
    ('view','detail','copy','link','share','video_youtube','video_tiktok','youtube','tiktok','telegram','whatsapp') then return; end if;
  if e->>'app' is not null and not exists (select 1 from public.apps where id = e->>'app') then return; end if;
  if (select count(*) from public.events where visitor = v and at > now() - interval '1 minute') >= 40 then return; end if;
  begin c := upper(current_setting('request.headers', true)::json->>'cf-ipcountry'); exception when others then c := null; end;
  insert into public.events (action, app, place, source, device, country, visitor)
  values (e->>'action', e->>'app', left(e->>'place',20), left(e->>'source',20), left(e->>'device',20), left(c,2), v);
end $$;

-- Statistik untuk admin sahaja, ikut hari waktu Malaysia.
create or replace function public.stats(days int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare n int := least(greatest(days,1),366); d0 date := (now() at time zone 'Asia/Kuala_Lumpur')::date - n + 1; t0 timestamptz := d0::timestamp at time zone 'Asia/Kuala_Lumpur';
begin
  if not public.is_admin() then raise exception 'Akaun ini bukan admin laman ini.' using errcode = '42501'; end if;
  return jsonb_build_object(
    'rows', coalesce((select jsonb_agg(x) from (
      select (at at time zone 'Asia/Kuala_Lumpur')::date as d, action, app, place, source, device, country, count(*)::int as n
      from public.events where at >= t0 group by 1,2,3,4,5,6,7) x), '[]'::jsonb),
    'visitors', (select count(distinct visitor) from public.events where at >= t0),
    'prev_clicks', (select count(*) from public.events where at >= t0 - make_interval(days => n) and at < t0 and action <> 'view'));
end $$;

revoke all on function public.track(jsonb), public.stats(int), public.is_admin() from public, anon, authenticated;
grant execute on function public.track(jsonb), public.is_admin() to anon, authenticated;
grant execute on function public.stats(int) to authenticated;

-- Kiraan subscriber dan follower. Diisi oleh supabase/functions/kiraan-sosial.
create table if not exists public.social (id int primary key check (id = 1), data jsonb not null default '{}', checked_at timestamptz);
alter table public.social enable row level security;
drop policy if exists "baca sosial" on public.social;
create policy "baca sosial" on public.social for select using (true);
revoke all on public.social from anon, authenticated;
grant select on public.social to anon, authenticated;
grant select, insert, update on public.social to service_role;
grant select on public.settings to service_role;
insert into public.social(id) values (1) on conflict (id) do nothing;
-- Jadual setiap 15 minit: guna pg_cron dan pg_net untuk panggil fungsi kiraan-sosial (nama tugas: kiraan-sosial-harian).

-- Video playlist setiap app. Diisi oleh supabase/functions/video-playlist (jadual setiap 20 minit).
create table if not exists public.videos (app_id text primary key references public.apps(id) on delete cascade, list text not null, total int not null default 0, data jsonb not null default '[]', checked_at timestamptz not null default now());
alter table public.videos enable row level security;
drop policy if exists "baca video" on public.videos;
create policy "baca video" on public.videos for select using (true);
revoke all on public.videos from anon, authenticated;
grant select on public.videos to anon, authenticated;
grant select, insert, update, delete on public.videos to service_role;
grant select on public.apps to service_role;

-- Semakan link, cadangan app dan tajuk video untuk carian: lihat supabase/tambahan.sql
