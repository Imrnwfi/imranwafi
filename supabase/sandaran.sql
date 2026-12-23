-- Jalankan selepas uiux.sql. Sandaran harian: app, tetapan, link video dan cadangan. Setiap Isnin dan sandaran manual turut simpan ringkasan statistik.
create table if not exists public.backups (id bigint generated always as identity primary key, at timestamptz not null default now(), note text not null, apps int not null, data jsonb not null);
alter table public.backups enable row level security;
drop policy if exists "admin baca sandaran" on public.backups;
create policy "admin baca sandaran" on public.backups for select to authenticated using ((select public.is_admin()));
revoke all on public.backups from anon, authenticated;
grant select on public.backups to authenticated;

create or replace function public.backup_now(note text, with_stats boolean) returns bigint
language plpgsql security definer set search_path = '' as $$
declare r bigint;
begin
  insert into public.backups (note, apps, data) select backup_now.note, (select count(*) from public.apps), jsonb_build_object(
    'apps', coalesce((select jsonb_agg(to_jsonb(a) order by a.sort, a.id) from public.apps a), '[]'),
    'settings', (select s.data from public.settings s where s.id = 1),
    'video_links', coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from public.video_links v), '[]'),
    'requests', coalesce((select jsonb_agg(to_jsonb(q) order by q.id) from public.requests q), '[]'),
    'stats', case when with_stats then coalesce((select jsonb_agg(x) from (select (e.at at time zone 'Asia/Kuala_Lumpur')::date as d, e.action, e.app, e.place, e.source, e.device, e.country, e.via, count(*)::int as n from public.events e where e.at > now() - interval '400 days' group by 1,2,3,4,5,6,7,8) x), '[]') end) returning id into r;
  delete from public.backups b where b.at < now() - interval '60 days' or (b.at < now() - interval '30 days' and extract(isodow from b.at at time zone 'Asia/Kuala_Lumpur') <> 1);
  return r;
end $$;
create or replace function public.daily_backup() returns bigint language sql security definer set search_path = '' as
$$ select public.backup_now('Automatik', extract(isodow from now() at time zone 'Asia/Kuala_Lumpur') = 1) $$;
create or replace function public.admin_backup() returns bigint
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Akaun ini bukan admin laman ini.' using errcode = '42501'; end if;
  if (select count(*) from public.backups where note = 'Manual' and at > now() - interval '1 day') >= 20 then raise exception 'Had sandaran manual hari ini sudah penuh.'; end if;
  return public.backup_now('Manual', true);
end $$;
-- Pulihkan app, tetapan dan link video. App yang ditambah selepas sandaran itu dikekalkan. Keadaan semasa disimpan dahulu.
create or replace function public.restore_backup(bid bigint) returns int
language plpgsql security definer set search_path = '' as $$
declare d jsonb; c int;
begin
  if not public.is_admin() then raise exception 'Akaun ini bukan admin laman ini.' using errcode = '42501'; end if;
  select data into d from public.backups where id = bid; if d is null then raise exception 'Sandaran tidak dijumpai.'; end if;
  perform public.backup_now('Sebelum dipulihkan', false);
  insert into public.apps (id, sort, published, data, created_at)
    select x.id, x.sort, x.published, x.data, coalesce(x.created_at, now()) from jsonb_to_recordset(d->'apps') as x(id text, sort int, published boolean, data jsonb, created_at timestamptz)
    on conflict (id) do update set sort = excluded.sort, published = excluded.published, data = excluded.data;
  get diagnostics c = row_count;
  if d->'settings' is not null and d->'settings' <> 'null' then insert into public.settings (id, data) values (1, d->'settings') on conflict (id) do update set data = excluded.data; end if;
  insert into public.video_links (id, app_id, platform, title, created_at) overriding system value
    select v.id, v.app_id, v.platform, v.title, v.created_at from jsonb_to_recordset(d->'video_links') as v(id bigint, app_id text, platform text, title text, created_at timestamptz) on conflict do nothing;
  return c;
end $$;
revoke all on function public.backup_now(text, boolean), public.daily_backup(), public.admin_backup(), public.restore_backup(bigint) from public, anon, authenticated;
grant execute on function public.admin_backup(), public.restore_backup(bigint) to authenticated;
-- Jadual: select cron.schedule('sandaran-harian', '37 20 * * *', 'select public.daily_backup()');  (4:37 pagi waktu Malaysia)
