-- Jalankan selepas link-video.sql.
-- Tindakan "both": satu butang yang menyalin kod dan membuka app.
create or replace function public.track(e jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := left(e->>'visitor', 40); c text; k text := e->>'via';
begin
  if v is null or coalesce(e->>'action','') not in
    ('view','detail','copy','both','link','share','video_youtube','video_tiktok','youtube','tiktok','telegram','whatsapp','collab') then return; end if;
  if e->>'app' is not null and not exists (select 1 from public.apps where id = e->>'app') then return; end if;
  if (select count(*) from public.events where visitor = v and at > now() - interval '1 minute') >= 40 then return; end if;
  if k is not null and not exists (select 1 from public.video_links where code = k) then k := null; end if;
  begin c := upper(current_setting('request.headers', true)::json->>'cf-ipcountry'); exception when others then c := null; end;
  insert into public.events (action, app, place, source, device, country, visitor, via)
  values (e->>'action', e->>'app', left(e->>'place',20), left(e->>'source',20), left(e->>'device',20), left(c,2), v, k);
end $$;
-- Tarikh app ditambah, untuk susunan "Baru".
alter table public.apps add column if not exists created_at timestamptz not null default now();

-- Susunan "Paling laku": kedudukan sahaja, tanpa jumlah klik. Kosong sehingga ada 10 klik daripada 3 app dalam 30 hari.
create or replace function public.app_rank() returns table (app text, place int)
language sql stable security definer set search_path = '' as $$
  with c as (select e.app, count(distinct e.visitor || '|' || (e.at at time zone 'Asia/Kuala_Lumpur')::date) as n, count(*) as k from public.events e join public.apps a on a.id = e.app and a.published
    where e.at > now() - interval '30 days' and e.action in ('copy','link','both','detail') group by 1)
  select c.app, (row_number() over (order by c.n desc, c.app))::int from c where (select sum(k) from c) >= 10 and (select count(*) from c) >= 3 order by 2 $$;
revoke all on function public.track(jsonb), public.app_rank() from public, anon, authenticated;
grant execute on function public.track(jsonb), public.app_rank() to anon, authenticated;
