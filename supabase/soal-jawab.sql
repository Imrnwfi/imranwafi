-- Jalankan selepas sandaran.sql. Soalan penonton untuk setiap app; hanya soalan yang sudah dijawab keluar di laman.
create table if not exists public.questions (id bigint generated always as identity primary key, app_id text not null references public.apps(id) on delete cascade, body text not null check (char_length(body) between 5 and 200), answer text not null default '' check (char_length(answer) <= 800), status text not null default 'menunggu' check (status in ('menunggu','tunjuk')), visitor text, net text, created_at timestamptz not null default now(), check (status = 'menunggu' or answer <> ''));
create index if not exists questions_app on public.questions (app_id, status);
alter table public.questions enable row level security;
drop policy if exists "baca jawapan" on public.questions;
drop policy if exists "admin urus soalan" on public.questions;
create policy "baca jawapan" on public.questions for select using (status = 'tunjuk' or (select public.is_admin()));
create policy "admin urus soalan" on public.questions for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.questions from anon, authenticated;
grant select (id, app_id, body, answer, status, created_at) on public.questions to anon, authenticated;
grant insert (app_id, body, answer, status), update (body, answer, status), delete on public.questions to authenticated;

create or replace function public.ask_question(aid text, question text, visitor text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q text := btrim(regexp_replace(coalesce(question,''), '\s+', ' ', 'g')); v text := left(visitor, 40); n text; r bigint;
begin
  if char_length(q) not between 5 and 200 or v is null or char_length(v) < 8 or not exists (select 1 from public.apps where id = aid and published) then return jsonb_build_object('state','salah'); end if;
  if q ~* '(https?:|www\.|[<>]|\S@\S)' then return jsonb_build_object('state','link'); end if;
  if regexp_replace(q, '[\s().+-]', '', 'g') ~ '\d{8,}' then return jsonb_build_object('state','nombor'); end if;
  begin n := md5(split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for',''), ',', 1)); exception when others then n := ''; end;
  if (select count(*) from public.questions x where x.visitor = v and x.created_at > now() - interval '1 day') >= 5
    or (select count(*) from public.questions x where x.net = n and x.created_at > now() - interval '1 day') >= 15
    or (select count(*) from public.questions x where x.status = 'menunggu') >= 500 then return jsonb_build_object('state','had'); end if;
  insert into public.questions (app_id, body, visitor, net) values (aid, q, v, n) returning id into r;
  return jsonb_build_object('state','ok','id',r);
end $$;
revoke all on function public.ask_question(text, text, text) from public, anon, authenticated;
grant execute on function public.ask_question(text, text, text) to anon, authenticated;

-- Sandaran turut simpan dan pulihkan soal jawab.
create or replace function public.backup_now(note text, with_stats boolean) returns bigint
language plpgsql security definer set search_path = '' as $$
declare r bigint;
begin
  insert into public.backups (note, apps, data) select backup_now.note, (select count(*) from public.apps), jsonb_build_object(
    'apps', coalesce((select jsonb_agg(to_jsonb(a) order by a.sort, a.id) from public.apps a), '[]'),
    'settings', (select s.data from public.settings s where s.id = 1),
    'video_links', coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from public.video_links v), '[]'),
    'questions', coalesce((select jsonb_agg(to_jsonb(t) - 'visitor' - 'net' order by t.id) from public.questions t), '[]'),
    'requests', coalesce((select jsonb_agg(to_jsonb(q) order by q.id) from public.requests q), '[]'),
    'stats', case when with_stats then coalesce((select jsonb_agg(x) from (select (e.at at time zone 'Asia/Kuala_Lumpur')::date as d, e.action, e.app, e.place, e.source, e.device, e.country, e.via, count(*)::int as n from public.events e where e.at > now() - interval '400 days' group by 1,2,3,4,5,6,7,8) x), '[]') end) returning id into r;
  delete from public.backups b where b.at < now() - interval '60 days' or (b.at < now() - interval '30 days' and extract(isodow from b.at at time zone 'Asia/Kuala_Lumpur') <> 1);
  return r;
end $$;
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
  insert into public.questions (id, app_id, body, answer, status, created_at) overriding system value
    select t.id, t.app_id, t.body, t.answer, t.status, t.created_at from jsonb_to_recordset(coalesce(d->'questions', '[]')) as t(id bigint, app_id text, body text, answer text, status text, created_at timestamptz)
    where exists (select 1 from public.apps a where a.id = t.app_id) on conflict do nothing;
  return c;
end $$;
