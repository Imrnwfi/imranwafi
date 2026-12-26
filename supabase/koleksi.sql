-- Koleksi: senarai app mengikut fungsi, setiap satu ada halaman sendiri (imranwafi.my/tabung).
create table if not exists public.collections (
  id text primary key check (id ~ '^k[a-z0-9]{1,15}$'), sort int not null default 0, published boolean not null default false,
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object')
);
alter table public.collections enable row level security;
revoke all on public.collections from anon, authenticated;
grant select on public.collections to anon, authenticated;
grant insert, update, delete on public.collections to authenticated;
drop policy if exists "baca koleksi" on public.collections;
create policy "baca koleksi" on public.collections for select using (published or (select public.is_admin()));
drop policy if exists "admin urus koleksi" on public.collections;
create policy "admin urus koleksi" on public.collections for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Klik: terima juga app luar yang ada dalam koleksi, dan kedudukan "k:<id koleksi>" hanya jika koleksi itu wujud.
create or replace function public.track(e jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := left(e->>'visitor', 40); c text; k text := e->>'via'; p text := left(e->>'place', 20);
begin
  if v is null or coalesce(e->>'action','') not in
    ('view','detail','copy','both','link','share','video_youtube','video_tiktok','youtube','tiktok','telegram','whatsapp','collab') then return; end if;
  if e->>'app' is not null and not exists (select 1 from public.apps where id = e->>'app')
    and not exists (select 1 from public.collections q where q.data->'items' @> jsonb_build_array(jsonb_build_object('id', e->>'app'))) then return; end if;
  if (select count(*) from public.events where visitor = v and at > now() - interval '1 minute') >= 40 then return; end if;
  if k is not null and not exists (select 1 from public.video_links where code = k) then k := null; end if;
  if p like 'k:%' and not exists (select 1 from public.collections where id = substr(p, 3)) then p := null; end if;
  begin c := upper(current_setting('request.headers', true)::json->>'cf-ipcountry'); exception when others then c := null; end;
  insert into public.events (action, app, place, source, device, country, visitor, via)
  values (e->>'action', e->>'app', p, left(e->>'source',20), left(e->>'device',20), left(c,2), v, k);
end $$;

-- Sandaran harian turut menyimpan koleksi.
create or replace function public.backup_now(note text, with_stats boolean) returns bigint
language plpgsql security definer set search_path = '' as $$
declare r bigint;
begin
  insert into public.backups (note, apps, data) select backup_now.note, (select count(*) from public.apps), jsonb_build_object(
    'apps', coalesce((select jsonb_agg(to_jsonb(a) order by a.sort, a.id) from public.apps a), '[]'),
    'collections', coalesce((select jsonb_agg(to_jsonb(k) order by k.sort, k.id) from public.collections k), '[]'),
    'settings', (select s.data from public.settings s where s.id = 1),
    'video_links', coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from public.video_links v), '[]'),
    'questions', coalesce((select jsonb_agg(to_jsonb(t) - 'visitor' - 'net' order by t.id) from public.questions t), '[]'),
    'requests', coalesce((select jsonb_agg(to_jsonb(q) order by q.id) from public.requests q), '[]'),
    'stats', case when with_stats then coalesce((select jsonb_agg(x) from (select (e.at at time zone 'Asia/Kuala_Lumpur')::date as d, e.action, e.app, e.place, e.source, e.device, e.country, e.via, count(*)::int as n from public.events e where e.at > now() - interval '400 days' group by 1,2,3,4,5,6,7,8) x), '[]') end) returning id into r;
  delete from public.backups b where b.at < now() - interval '60 days' or (b.at < now() - interval '30 days' and extract(isodow from b.at at time zone 'Asia/Kuala_Lumpur') <> 1);
  return r;
end $$;

create or replace function public.restore_backup(bid bigint) returns integer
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
  insert into public.collections (id, sort, published, data)
    select x.id, x.sort, x.published, x.data from jsonb_to_recordset(coalesce(d->'collections', '[]')) as x(id text, sort int, published boolean, data jsonb)
    on conflict (id) do update set sort = excluded.sort, published = excluded.published, data = excluded.data;
  if d->'settings' is not null and d->'settings' <> 'null' then insert into public.settings (id, data) values (1, d->'settings') on conflict (id) do update set data = excluded.data; end if;
  insert into public.video_links (id, app_id, platform, title, created_at) overriding system value
    select v.id, v.app_id, v.platform, v.title, v.created_at from jsonb_to_recordset(d->'video_links') as v(id bigint, app_id text, platform text, title text, created_at timestamptz) on conflict do nothing;
  insert into public.questions (id, app_id, body, answer, status, created_at) overriding system value
    select t.id, t.app_id, t.body, t.answer, t.status, t.created_at from jsonb_to_recordset(coalesce(d->'questions', '[]')) as t(id bigint, app_id text, body text, answer text, status text, created_at timestamptz)
    where exists (select 1 from public.apps a where a.id = t.app_id) on conflict do nothing;
  return c;
end $$;
revoke all on function public.track(jsonb), public.backup_now(text, boolean), public.restore_backup(bigint) from public, anon, authenticated;
grant execute on function public.track(jsonb) to anon, authenticated;
grant execute on function public.restore_backup(bigint) to authenticated;
